# 5인 베타 서버 (2026-12-20)

`index.html`은 아직 건드리지 않았다. 서버(Supabase)와 클라이언트 모듈 `api.js`만 준비돼 있고, 화면 연결은 다음 단계다.

## 파일

| 파일 | 내용 |
| --- | --- |
| `supabase/migrations/20261220000000_beta_core.sql` | 프로필, 데일리 말하기, 시리얼로그(24시간), 당근 장부(영구), 주간 랜덤 챌린지, Storage 버킷·정책, pg_cron |
| `supabase/functions/cron/` | 정기 작업 Edge Function: `expire`(시리얼로그 파일 정리) · `match` · `settle` |
| `supabase/functions/correct/` | AI 교정 (수정 요청 06, 그대로) |
| `api.js` | 브라우저 모듈 `window.TGAPI` (index.html에는 아직 안 붙임) |
| `ai.js` | `window.TGAI`에 `client`·`session`만 더 내보낸다 (api.js가 같은 익명 계정을 쓰도록) |
| `tests/sql/` | `run.sh` + `shim.sql`(로컬 Supabase 흉내) + `beta_core_test.sql` (53개 확인) |
| `tests/api.test.mjs` | api.js 단위 테스트 (`node --test`) |

## 규칙 (서버가 정한다)

- **시간**: 모두 한국 시간. `day`·`created_at`은 서버 트리거가 넣는다(클라이언트가 지난 날짜로 인증을 만들 수 없다).
- **데일리 인증**: `mode >= 60` 이고 `words >= 15` → `certified`. 그날 인증 중 가장 긴 것 기준 하루 한 줄 당근(1분 +1, 2분 이상 +2).
- **시리얼로그**: 하루 5장(`sr_limit`), 장마다 🥕+1, 내 목소리 첫 장 보너스 +1. `expires_at = created_at + 24시간`.
  - 남에게는 24시간 안·정리 전·공개 범위(`public` 전체 / `group` 이번 주 챌린지 그룹 / `private`)일 때만 보인다. 파일도 같은 조건(Storage 정책).
  - 만료되면 `cron expire`가 Storage 파일을 지우고 행의 사진·녹음·글만 비운다(`purged_at`). **행과 당근 장부는 남는다.**
  - 사용자가 직접 지운 장만 당근이 빠진다(앱의 `delSeereal`과 같은 규칙).
- **당근 장부 `carrot_ledger`**: 클라이언트는 읽기만. `ref_key`로 같은 보상 중복 없음. 연속·주간·전원 퀘스트 보너스는 아직 앱 계산(`econ()`)이고, 서버로 옮길 때 `kind:'streak'|'quest'`로 넣는다.
- **주간 랜덤 챌린지**
  - 예약: 다음 주 월요일 기준, **일요일 20:00 KST 마감** (`challenge_reserve`, 마감 뒤 `closed`).
  - 매칭: **일요일 22:00 KST** `challenge_match()` — random 예약자를 섞어 `ceil(n/5)` 그룹으로 고르게(각 2~5명). 1명뿐이거나 `solo`로 예약하면 솔로 그룹(0명 매칭). 여러 번 불러도 중복 없음.
  - 하루 정산: **매일 00:05 KST** `challenge_settle()` — 어제 인증 → `done`, 안 했으면 그 주 쉬기(`rest`+`auto`) 2번 안에서 `auto`, 다 썼으면 `fail`.
  - 쉬기 `challenge_rest` (인증한 날은 `already_done`, 3번째는 `rest_limit`), 콕 `poke` (같은 그룹·안 한 사람·하루 1번).

## 배포 (운영자)

```bash
supabase link --project-ref <ref>
supabase db push                                   # 두 마이그레이션
supabase secrets set CRON_SECRET=<긴 임의 문자열>     # 채팅·GitHub에 붙이지 않는다
supabase functions deploy cron --no-verify-jwt
```

- pg_cron이 켜진 프로젝트면 매칭·정산은 마이그레이션이 자동으로 예약한다(`cron.job`에 `tg-challenge-match`, `tg-challenge-settle`). 꺼져 있으면 대시보드 → Integrations → Cron에서 켜고 `db push`를 다시 하거나, 아래 `cron` 함수를 같은 시각에 부른다.
- 시리얼로그 파일 정리: 대시보드 Cron에서 10분마다 `POST https://<ref>.supabase.co/functions/v1/cron`, 머리 `x-cron-secret: <CRON_SECRET>`, 몸 `{"task":"expire"}`.
- 서버에 받아쓰기·사진을 저장하게 되므로 **앱에서 켜기 전에 `privacy.html`을 고친다.**
- `config.js`에 `serverEnabled:false`를 넣으면 `TGAPI.ready()`가 false(비상 스위치, 없으면 켜짐).

## 테스트

```bash
# Postgres 16이 있으면 (로컬 Supabase 없이)
PGHOST=... PGPORT=... PGUSER=postgres bash tests/sql/run.sh   # → ALL BETA CORE TESTS PASSED
node --test tests/api.test.mjs
deno test supabase/functions/cron/core_test.ts supabase/functions/correct/core_test.ts
```

## index.html에 붙일 인터페이스 (`window.TGAPI`)

실패는 모두 `Error`에 `reason`: `off offline auth sr_limit closed rest_limit already_done not_in_group no_challenge failed`. 서버가 꺼져 있어도 앱은 지금처럼 기기 기록으로 돈다 — 호출은 `.catch()`로 감싼다.

```js
TGAPI.ready() → boolean
TGAPI.session() → Promise<{userId}>

TGAPI.profile.get() → Promise<{nickname, motto} | null>
TGAPI.profile.save({nickname?, motto?}) → Promise<true>            // saveNick() 뒤

TGAPI.talks.save(session, {share?, uploadAudio?, take?}) → Promise<{id, certified, day}>  // openSaved() 뒤, 같은 세션 재호출 안전
TGAPI.talks.share(clientId, on?) → Promise<true>                   // #savedShare
TGAPI.talks.remove(clientId) → Promise<true>                       // delAttempt/delSession
TGAPI.talks.sameQuestion(qid, {limit?}) → Promise<[{userId, nickname, transcript, corrected, day, audioUrl, mine}]>

TGAPI.seereal.save(session, {visibility?:'public'|'group'|'private'}) → Promise<{id, expiresAt, existed}>  // openSrSaved() 뒤
TGAPI.seereal.feed({scope?:'all'|'group', limit?}) → Promise<[{id, clientId, userId, nickname, mine, photoUrl, audioUrl, transcript, corrected, phrases, voice, category, createdAt, expiresAt, expired}]>
TGAPI.seereal.mine({includeExpired?, limit?}) → Promise<[…같은 모양]>
TGAPI.seereal.remove(clientId) → Promise<true>                     // delSeereal

TGAPI.carrots.balance() → Promise<{total, spent, balance, byKind}>
TGAPI.carrots.history({limit?}) → Promise<[{day, kind, amount, label, created_at}]>

TGAPI.challenge.status() → Promise<{phase:'open'|'closed'|'matched', nextWeek, deadline, matchAt, reserved, nextGroup, currentGroup}>  // chPhase() 대체
TGAPI.challenge.reserve(on?, mode?:'random'|'solo') → Promise<{week, reserved, deadline, matchAt}>                                   // toggleChallengeReserve()
TGAPI.challenge.board() → Promise<{week, day, mode:'random'|'solo'|'none', restUsed, restMax, members:[{userId, me, nickname, done, srAlive, resting, weekDone, pokedByMe}]}>  // boardMembers() 대체
TGAPI.challenge.rest(on?) → Promise<{resting, used, max}>          // setRest()
TGAPI.challenge.poke(userId) → Promise<boolean>                    // setNudge()

TGAPI.correct(input) → TGAI.ask(input)                              // 그대로
```

## 남은 결정

- 로그인: 지금은 익명 계정이라 폰을 바꾸면 기록을 못 옮긴다. 5인 베타 전에 이메일 매직 링크나 Apple/Google 로그인을 붙일지.
- 같은 질문 답변·친구 페이지의 공개 범위(지금은 `shared`를 켠 말하기만, 시리얼로그는 기본 `public`).
- 연속·방패·샵 구매를 서버 장부로 옮기는 시점(지금은 앱 계산).
