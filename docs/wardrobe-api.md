# 옷장 상점 · 당근 잔액 · 연속일 · 주간 통계

마이그레이션: `supabase/migrations/20261229000000_wardrobe.sql` · 테스트: `tests/sql/zzzzzzzz_wardrobe_test.sql`
UI와 확인할 것: `docs/handoff/server-ui-qna.md`

## 표

```sql
-- profiles (추가 칸, 모두 서버만 바꾼다)
carrots int not null default 0,                      -- 당근 장부(carrot_ledger) 합계 캐시
equipped_set text not null default 'default-studio', -- 착용 세트/배경 (다른 멤버도 읽기 가능)
streak_days int not null default 0,                  -- 마지막 인증일까지 이어진 날 수
last_topic_date date                                 -- 마지막 인증일 (KST)

create table shop_items (            -- 상품 목록 (운영자가 SQL로 넣는다)
  item_id text primary key,          -- 앱 id와 같게
  kind text check (kind in ('set','bg','single')),
  series text check (series in ('studio','travel','job','etc')),
  name text, price int,
  always boolean default false,      -- 처음부터 보유 (default-studio)
  active boolean default true, sort int default 0, created_at timestamptz);

create table user_items (            -- 보유
  user_id uuid, item_id text references shop_items,
  kind text, source text check (source in ('buy','grant')),
  price_paid int, acquired_day date, acquired_at timestamptz,
  primary key (user_id, item_id));
```

상품 (2026-12-25 확정 가격): 기본 스튜디오 `default-studio` 0 · 여행지 `travel-01`~`travel-10` 각 10 · 직업 `job-01`~`job-15` 각 15. id·이름은 임시(Q10). 이름 바꾸기: `update shop_items set item_id = 'travel-paris', name = '파리' where item_id = 'travel-01';` (산 기록이 따라간다)

상품 넣기 (운영자, SQL Editor):

```sql
insert into shop_items (item_id, kind, series, name, price, sort) values
  ('travel-paris', 'set', 'travel', '파리', 30, 1),
  ('job-chef', 'set', 'job', '셰프', 40, 11)
on conflict (item_id) do update set name = excluded.name, price = excluded.price, active = true;
-- 선물: select grant_item('<user id>', 'job-chef');
```

## 규칙

- **상점 잔액은 서버 장부만** 쓴다(은진님 확정, Q2). 착용은 1칸 통합 세트(Q4).
- **당근 장부가 원본**이다. `profiles.carrots`는 트리거가 맞추는 읽기용 합계다. 구매는 장부에 `spend` 한 줄(−가격)과 `user_items` 한 줄을 한 트랜잭션에 쓴다. 두 번 눌러도(동시에) 한 번만 빠진다.
- **시리얼로그 당근**: 하루 첫 장만 +1, 2~5번째 장은 0. 그날 장을 다 지우면 +1도 빠진다. 내 목소리 보너스 +1(하루 1번)은 그대로다.
- **데일리 당근**: 지금과 같다(1분 +1, 60초 넘게 말한 2분 +2, 하루 한 줄).
- **연속일**: 인증한 날(1분 이상 + 25단어, Today's Topic·자유 주제 모두)을 이어서 센다. 오늘·어제 인증이 없으면 0이다. 방패·쉬어가기는 앱에만 있어 빠진다.
- **진열**: 날마다 KST 0시에 바뀌고, 사람마다 다르다. 무료 6칸, PRO 12칸, PRO는 첫 칸 30% 할인. 어제까지 산 것은 빠지고, 오늘 산 것은 `sold`로 남는다. 칸 수와 할인율은 `tg_shop_slots()`의 상수다.

## RLS · 권한

| 대상 | 사용자 | 서버(트리거·RPC·service_role) |
| --- | --- | --- |
| `profiles.carrots`·`streak_days`·`last_topic_date` | 직접 못 읽고 못 씀 (`shop_list`·`my_week_stats`로 읽음) | 트리거가 갱신 |
| `profiles.equipped_set` | 누구나 읽기, 직접 쓰기 불가 (`shop_equip`으로) | |
| `shop_items` | 읽기 | 쓰기 |
| `user_items` | 내 것만 읽기, 쓰기 불가 | `shop_buy`·`grant_item` |
| `carrot_ledger` | 내 것만 읽기, 쓰기 불가 | 트리거·`shop_buy` |

구매는 Edge Function 대신 **DB 함수(RPC) 하나**로 했다. 로그인한 사용자 id로만 돌고, 잔액 확인·차감·등록이 한 트랜잭션이라 중간에 끊겨도 반만 처리되지 않는다. 배포할 함수도 하나 줄어든다. service_role 키가 필요 없어서 키가 샐 위험도 없다.

## 프론트에서 부르는 것

```js
const s = await TGAPI.shop.list();
await TGAPI.shop.buy('travel-paris');     // 실패 reason: not_enough · not_in_shop · owned
await TGAPI.shop.equip('travel-paris');   // 실패 reason: not_owned
const w = await TGAPI.stats.weekly();     // 이번 주. 지난주: TGAPI.stats.weekly('2026-12-15')
```

`shop.list()`:

```json
{
  "day": "2026-12-25", "resetsAt": "2026-12-25T15:00:00+00:00", "pro": false,
  "carrots": 42, "equipped": "default-studio",
  "slots": [
    { "slot": 1, "itemId": "travel-paris", "kind": "set", "series": "travel", "name": "파리",
      "basePrice": 30, "price": 30, "discount": 0, "sold": false }
  ],
  "owned": [ { "itemId": "default-studio", "kind": "set", "series": "studio", "name": "기본 스튜디오", "acquiredAt": null } ]
}
```

PRO면 `slots` 12개, 첫 칸은 `"discount": 30, "price": 21`.

`shop.buy()` → `{ "ok": true, "itemId": "travel-paris", "price": 30, "carrots": 12 }`
`shop.equip()` → `{ "ok": true, "equipped": "travel-paris" }`

`stats.weekly()`:

```json
{
  "weekStart": "2026-12-21", "streakDays": 5, "lastTopicDate": "2026-12-25",
  "weekDays": [true, true, false, true, true, false, false],
  "wordsThisWeek": 412, "longestSec": 118, "newExpressions": 6,
  "topicCounts": [1, 1, 0, 1, 1, 0, 0],
  "freeCounts": [0, 1, 0, 0, 0, 0, 0],
  "seerealCounts": [2, 0, 0, 3, 1, 0, 0]
}
```

배열은 월~일 순서 7칸이다. `streakDays`는 지금 기준 값이라, 지난주를 물어도 오늘의 연속이 나온다.
