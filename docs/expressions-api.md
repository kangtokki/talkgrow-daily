# 표현 당근밭

마이그레이션: `supabase/migrations/20261230000000_expressions.sql` · 테스트: `tests/sql/zzzzzzzzz_expressions_test.sql`
확정(2026-12-25): 수확 당근 하루 3개 상한 유지, 정확 매칭으로 출시(활용형은 나중에 coach 규칙으로), 기존 단어장은 한 번 이관.

## 표

```sql
create table expressions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  text text not null,                -- 영어 표현 (120자)
  ko text,                           -- 한국어 뜻 (120자)
  source text default 'topic',       -- 'topic' | 'free' | 'seereal'
  status text default 'saved',       -- 'queued'(주머니) | 'saved' | 'practiced' | 'used' | 'harvested'
  slot smallint,                     -- 0..11, queued·harvested면 null
  used_ref text,                     -- 어디서 썼는지: coach · talk:<client_id> · sr:<client_id>
  created_at, practiced_at, used_at, harvested_at timestamptz,
  check ((status in ('harvested','queued')) = (slot is null))
);
-- 같은 사람 안에서 칸 번호 하나에 하나, 활성 표현은 같은 글자 하나
create unique index expressions_slot on expressions (user_id, slot) where slot is not null;
create unique index expressions_active_text on expressions (user_id, tg_expr_norm(text)) where status <> 'harvested';
```

## 규칙 (서버가 강제)

| 규칙 | 어기면 |
| --- | --- |
| 밭(심은 표현)은 한 사람 12칸까지. 새 표현은 가장 앞의 빈 칸에 들어간다 | — |
| 밭이 차면 **씨앗 주머니**(`queued`, 칸 없음)에 담는다. 무료 5개 · PRO 15개 | `pouch_full` (주머니까지 찼을 때만) |
| 수확·뽑기로 칸이 비면 주머니에서 **가장 오래된 씨앗 1개**를 그 칸에 `saved`로 심는다 | — (응답 `promotedExpression`) |
| 같은 표현(대소문자·문장부호 무시)은 밭·주머니를 통틀어 하나만. 수확한 뒤에는 다시 심을 수 있다 | `duplicate` |
| 수확한 표현은 개수 제한 없이 평생 남는다(마스터 도감) | — |
| `harvest`는 `used`일 때만. harvested로 바꾸고 칸을 비우고 🥕 +1을 한 트랜잭션에 한다 | `not_used` |
| 두 번 눌러도 한 번만 처리된다 | `already_harvested` |
| 수확 당근은 하루 3개까지. 넘으면 수확은 되고 `carrot: 0` (Q11) | — |
| `remove`는 `saved`·`practiced`(밭)와 `queued`(주머니)만. 당근 변화 없음 | `bad_status` |
| 남의 표현이나 없는 id | `not_found` |

**자동 사용(used) 판정.** 밭에 심어 둔 표현(saved·practiced, 주머니 씨앗은 제외)이 아래 글에 **그대로** 들어 있으면 서버가 `used`로 바꾼다. 비교할 때 대소문자, 문장부호, 띄어쓰기는 무시하고 단어 경계로 맞춘다.
- `daily_talks` 받아쓰기가 저장되거나 고쳐질 때(트리거)
- `seereal_logs` 받아쓰기가 저장될 때
- `TGAI.coach('feedback')`를 부를 때. 응답의 `usedExpressions`에 이번에 바뀐 표현이 온다.

**활용형 (coach feedback만, 2026-12-25 Q12).** 받아쓰기 저장 때 트리거는 정확히 같은 말만 잡는다. `TGAI.coach('feedback')` 때는 시제·인칭·조동사·단복수·-ing 활용형도 인정한다(`took a break` → `take a break`, `could use` → `can use`, `looking forward to` → `look forward to`).
- 서버가 밭에 심긴 표현(saved·practiced, 최대 12개)에 번호를 붙여 AI에 같이 보낸다. AI가 원문에서 쓴 것의 번호를 돌려준다.
- 서버가 한 번 더 거른다. 표현의 핵심 단어가 원형 기준으로 **전부** 원문에 있어야 인정한다(불규칙 동사·조동사 표 + 어미 처리, 관사·대명사는 빼고 비교). 그래서 뜻이 달라졌거나 단어 하나만 겹치는 것(`call it a day` ↔ `what a day`)은 제외된다.
- DB 변경은 없다(coach 함수만 바뀜).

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
  "queued": [ { "id": "…", "text": "in a nutshell", "status": "queued", "slot": null, "createdAt": "…" } ],
  "pouchUsed": 1, "pouchCap": 5,
  "mastered": [ { "id": "…", "text": "take a break", "status": "harvested", "slot": null, "harvestedAt": "…" } ],
  "harvestCarrotsToday": 1, "harvestCarrotCap": 3
}
```

- `expr.add()` → 표현 1개 + `{ "queued": false, "pouchUsed": 0, "pouchCap": 5 }`. 밭이 차 있으면 `"status": "queued", "slot": null, "queued": true, "pouchUsed": 1`
- `expr.markPracticed()` → 표현 1개 (위 `active` 항목과 같은 모양)
- `expr.remove()` → `{ "ok": true, "slot": 5, "promotedExpression": { …, "status": "saved", "slot": 5 } | null }`. 주머니 씨앗을 뽑으면 `slot: null`, `promotedExpression: null`
- `expr.harvest()` → `{ "ok": true, "carrot": 1, "carrots": 43, "expression": { …, "status": "harvested", "slot": null }, "promotedExpression": { … } | null }`

### 기존 단어장 이관 (계정당 한 번)

```js
const r = await TGAPI.expr.importLocal(st.words); // 최근 담은 순으로 빈 칸만큼(최대 12) saved로 심는다
// → { already:false, imported:[밭에 심은 것], queued:[주머니에 담은 것], left:[{text, ko}], skipped:2 }
// 두 번째부터는 { already:true, imported:[] } (수확·뽑은 표현이 되살아나지 않게)
```

밭이 차면 주머니에 담고, `left`는 주머니까지 차서 못 들어간 표현이다. 앱 단어장에는 그대로 남아 있으니 "N개는 단어장에 남겨 뒀어" 정도로 안내하면 된다. 중복이거나 빈 글자는 `skipped`로 센다. 마이그레이션은 `20261231000000_expr_import.sql`, 씨앗 주머니는 `20261231100000_expr_pouch.sql`.

주간 통계 `TGAPI.stats.weekly()`의 `newExpressions`는 이제 그 주에 당근밭에 심은 표현 수다. `harvestedThisWeek`(그 주에 수확한 수)도 새로 생겼다.
