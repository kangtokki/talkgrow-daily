# 표현 당근밭

마이그레이션: `supabase/migrations/20261230000000_expressions.sql` · 테스트: `tests/sql/zzzzzzzzz_expressions_test.sql`
UI와 확인할 것: `docs/handoff/server-ui-qna.md` (Q11~Q13)

## 표

```sql
create table expressions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  text text not null,                -- 영어 표현 (120자)
  ko text,                           -- 한국어 뜻 (120자)
  source text default 'topic',       -- 'topic' | 'free' | 'seereal'
  status text default 'saved',       -- 'saved' | 'practiced' | 'used' | 'harvested'
  slot smallint,                     -- 0..11, harvested면 null
  used_ref text,                     -- 어디서 썼는지: coach · talk:<client_id> · sr:<client_id>
  created_at, practiced_at, used_at, harvested_at timestamptz,
  check ((status = 'harvested') = (slot is null))
);
-- 같은 사람 안에서 칸 번호 하나에 하나, 활성 표현은 같은 글자 하나
create unique index expressions_slot on expressions (user_id, slot) where slot is not null;
create unique index expressions_active_text on expressions (user_id, tg_expr_norm(text)) where status <> 'harvested';
```

## 규칙 (서버가 강제)

| 규칙 | 어기면 |
| --- | --- |
| 활성(심은) 표현은 한 사람 12칸까지. 새 표현은 가장 앞의 빈 칸에 들어간다 | `garden_full` |
| 같은 표현(대소문자·문장부호 무시)은 동시에 두 번 못 심는다. 수확한 뒤에는 다시 심을 수 있다 | `duplicate` |
| 수확한 표현은 개수 제한 없이 평생 남는다(마스터 도감) | — |
| `harvest`는 `used`일 때만. harvested로 바꾸고 칸을 비우고 🥕 +1을 한 트랜잭션에 한다 | `not_used` |
| 두 번 눌러도 한 번만 처리된다 | `already_harvested` |
| 수확 당근은 하루 3개까지. 넘으면 수확은 되고 `carrot: 0` (Q11) | — |
| `remove`는 `saved`·`practiced`만. 당근 변화 없음 | `bad_status` |
| 남의 표현이나 없는 id | `not_found` |

**자동 사용(used) 판정.** 심어 둔 표현(saved·practiced)이 아래 글에 **그대로** 들어 있으면 서버가 `used`로 바꾼다. 비교할 때 대소문자, 문장부호, 띄어쓰기는 무시하고 단어 경계로 맞춘다.
- `daily_talks` 받아쓰기가 저장되거나 고쳐질 때(트리거)
- `seereal_logs` 받아쓰기가 저장될 때
- `TGAI.coach('feedback')`를 부를 때. 응답의 `usedExpressions`에 이번에 바뀐 표현이 온다.

활용형은 못 잡는다. 예를 들어 `take a break`를 심고 `took a break`라고 말하면 다른 표현으로 본다(Q12).

앱이 표에 직접 쓰거나 used를 직접 붙일 수는 없다. 모든 쓰기는 아래 RPC로만 한다.

## 프론트에서 부르는 것

```js
const g = await TGAPI.expr.list();
const e = await TGAPI.expr.add({ text: 'call it a day', ko: '오늘은 여기까지 하다', source: 'topic' });
await TGAPI.expr.markPracticed(e.id);
await TGAPI.expr.remove(e.id);             // saved·practiced만
const h = await TGAPI.expr.harvest(e.id);  // used일 때만
const fb = await TGAI.coach('feedback', { originalText }); // fb.usedExpressions = [{id, text}]
```

실패하면 `err.reason`이 위 표의 값이다(`garden_full` 등). PostgREST 오류를 `api.js`가 reason으로 바꿔 준다.

`expr.list()`:

```json
{
  "max": 12,
  "active": [
    { "id": "…", "text": "call it a day", "ko": "오늘은 여기까지 하다", "source": "topic",
      "status": "used", "slot": 0, "createdAt": "…", "practicedAt": "…", "usedAt": "…", "harvestedAt": null }
  ],
  "mastered": [ { "id": "…", "text": "take a break", "status": "harvested", "slot": null, "harvestedAt": "…" } ],
  "harvestCarrotsToday": 1, "harvestCarrotCap": 3
}
```

- `expr.add()`, `expr.markPracticed()` → 표현 1개 (위 `active` 항목과 같은 모양)
- `expr.remove()` → `{ "ok": true, "slot": 5 }`
- `expr.harvest()` → `{ "ok": true, "carrot": 1, "carrots": 43, "expression": { …, "status": "harvested", "slot": null } }`

주간 통계 `TGAPI.stats.weekly()`의 `newExpressions`는 이제 그 주에 당근밭에 심은 표현 수다. `harvestedThisWeek`(그 주에 수확한 수)도 새로 생겼다.
