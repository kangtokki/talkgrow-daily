# 무료 / PRO 권한 · 기록 · 구독 (결제 연동 전)

마이그레이션: `supabase/migrations/20261228000000_plans.sql` · 테스트: `tests/sql/zzzzzzz_plans_test.sql`
교정·번역·한 줄 요청 API는 `docs/coach-api.md`.

## 정책 (앱 v222와 같다)

| 기능 | 무료 | PRO | 막히면 (`reason`) |
| --- | --- | --- | --- |
| Today's Topic | 무제한 | 무제한 | — |
| 자유 주제(오늘 내 얘기) | 주 1회 (월요일 0시 KST 리셋) | 무제한 | `free_limit` |
| 시리얼로그 | 하루 3장 | 하루 5장 | `sr_limit` |
| 시리얼로그 길이 · 무음 | 최대 30초 · 녹음인데 말소리 없음 차단 (한 줄 OK) | 같음 | `sr_too_long` · `sr_silent` |
| 서버 받아쓰기(Whisper 한·영) | 안 됨 → 기기 영어 받아쓰기 | 됨 | HTTP 403 `pro_only` |
| AI 교정(feedback·correct) | 하루 `FREE_PER_DAY`(1) | 하루 `PRO_PER_DAY`(20) | 429 `limit` |
| 번역 · 한 줄 요청 | 하루 30 · 10 | 같음 | 429 `limit` |
| 준비 시간 | 0 · 10(기본) · 30 · 45초 | 같음 | `bad_input` |

PRO 인정: `profiles.plan = 'pro'` **그리고** `pro_until > now()`. 구독이 끝나거나 기간이 지나면 자동으로 무료.

## 스키마 요약

```sql
-- profiles (추가 칸)
plan text not null default 'free' check (plan in ('free','pro')),
pro_until timestamptz,
free_topic_week_used int not null default 0,  free_topic_week_start date,   -- 월요일 KST 리셋
seereal_today_used  int not null default 0,  seereal_today_date   date,     -- 날짜 KST 리셋
prep_sec int not null default 10 check (prep_sec in (0,10,30,45)),
ai_daily_count int not null default 0,       ai_count_date date

-- 기록: 원래 표 두 개에 칸 추가 + 읽기용 뷰 entries
daily_talks  + topic ('topic'|'free'), ko_translation, confirmed_at
seereal_logs + secs (0~30), ko_translation, confirmed_at
view entries (security_invoker, 본인 것만):
  id, user_id, mode ('topic'|'free'|'seereal'), duration_sec, word_count,
  original_text, corrected_text, ko_translation, photo_path, audio_path,
  question, day, confirmed_at, created_at, client_id

-- 구독 틀 (토스·포트원·애플·구글 인앱)
subscriptions (user_id, provider, external_id, status, current_period_end, updated_at, created_at)
  status: active | trialing | past_due | canceled | expired
  → 바뀔 때마다 profiles.plan·pro_until 자동 계산 (active·trialing 중 가장 늦은 끝)
```

`entries`를 새 표로 따로 만들지 않은 이유: 앱 동기화(`api.js`·`sync.js`)·당근·연속·인증·피드가 이미 `daily_talks`·`seereal_logs`를 쓴다. 표를 하나 더 두면 같은 기록이 두 곳에 생겨 어긋난다. 그래서 요청한 칸 이름 그대로 **읽기 전용 뷰**로 묶었다. 쓰기는 지금처럼 `TGAPI.talks.save` · `TGAPI.seereal.save`.

## RLS · 권한 요약

| 표 | 본인 | 다른 멤버 | 앱이 못 하는 것 |
| --- | --- | --- | --- |
| `profiles` | 닉네임·좌우명·준비 시간 수정 | 닉네임·좌우명만 (차단 사이면 안 보임) | `plan`·`pro_until`·사용량 칸 읽기·쓰기 (컬럼 권한 + 트리거 이중) |
| `daily_talks` | 읽기·쓰기·지우기 | 공유한 것만 읽기 | 지난 날 내용·종류(topic) 바꾸기, 한도 넘기기 |
| `seereal_logs` | 읽기·쓰기·지우기 | 24시간·멤버·차단 아님일 때만 | 4·6번째 장, 30초 넘기기, 무음 올리기 |
| Storage `seereal` | 내 폴더(`<uid>/`)만 올리기·지우기 | 24시간 동안 피드용 읽기 (비공개 버킷, 서명 URL) | 남의 폴더에 쓰기 |
| `entries` 뷰 | 읽기 | — | 쓰기 (원래 표로) |
| `subscriptions` | 읽기 | — | 만들기·바꾸기 (service_role·결제 웹훅만) |

시리얼로그 사진은 비공개 버킷이지만, 피드 기능 때문에 같은 그룹·멤버가 24시간 동안 서명 URL로 볼 수 있다. "본인만"으로 완전히 막으면 시리얼로그 피드가 안 보인다.

## 프론트에서 부르는 것

```js
const e = await TGAPI.plan.get();          // RPC my_entitlements
await TGAPI.plan.setPrep(30);              // RPC set_prep_sec
const list = await TGAPI.plan.entries({ mode: 'seereal' });  // view entries
await TGAI.coach('feedback', { originalText });              // docs/coach-api.md
await TGAPI.stt.transcribe(blob, { secs, question });        // PRO만, 무료는 reason 'pro_only'
```

`TGAPI.plan.get()` 응답:

```json
{
  "plan": "free", "pro": false, "proUntil": null, "prepSec": 10,
  "freeTopic": { "used": 1, "limit": 1, "left": 0, "weekStart": "2026-12-21" },
  "seereal":   { "used": 2, "limit": 3, "left": 1, "maxSecs": 30 },
  "ai":        { "usedToday": 1, "perDay": 1 },
  "whisperStt": false
}
```

PRO면 `"plan":"pro"`, `freeTopic.limit`·`left`는 `null`(무제한), `seereal.limit` 5, `ai.perDay` 20, `whisperStt` true.

저장할 때 한도에 걸리면 `TGAPI.talks.save` / `TGAPI.seereal.save`가 `{reason}` 오류를 던진다: `free_limit` → "자유 주제는 무료로 주 1회야 · PRO는 무제한", `sr_limit` → "오늘 시리얼로그 다 올렸어"(무료면 PRO 안내), `sr_too_long`, `sr_silent`.

Edge Function 주소 (모두 `POST`, `Authorization: Bearer <세션>`, `apikey: <anon>`):

| 함수 | 주소 | 문서 |
| --- | --- | --- |
| 교정·번역·한 줄 요청 | `https://pkmfegmympabvzxrokzw.supabase.co/functions/v1/coach` | `docs/coach-api.md` |
| (기존) AI 교정 | `…/functions/v1/correct` | `ai.js` `TGAI.ask` |
| 서버 받아쓰기 | `…/functions/v1/stt` | `api.js` `TGAPI.stt` |

CORS: `https://kangtokki.github.io`, `http://localhost:8000`, `capacitor://localhost`, `https://localhost` (+ `EXTRA_ORIGINS`). API 키는 `supabase secrets`에만.

## 결제 붙일 때 (나중)

결제 웹훅(Edge Function, service_role)이 `subscriptions`에 `upsert (provider, external_id)` 하면 끝. `profiles.plan`·`pro_until`은 트리거가 맞춘다. 수동 PRO(테스트·운영자 선물):

```sql
insert into subscriptions (user_id, provider, external_id, status, current_period_end)
values ('<user id>', 'manual', 'gift-2026-12', 'active', now() + interval '30 days');
```

## 배포 (서버를 켤 때)

```bash
supabase link --project-ref pkmfegmympabvzxrokzw
supabase db push                                   # 20261228000000_plans.sql 포함 전부
supabase functions deploy correct coach stt         # PRO_PER_DAY는 선택(기본 20)
```
