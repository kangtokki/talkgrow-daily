# 베타 서버 (2026-12-20 · 10명 실사용 대비)

`index.html`은 아직 건드리지 않았다. 서버(Supabase)와 클라이언트 모듈 `api.js`만 준비돼 있고, 화면 연결은 다음 단계다.

## 파일

| 파일 | 내용 |
| --- | --- |
| `supabase/migrations/20261220000000_beta_core.sql` | 프로필, 데일리 말하기, 시리얼로그(24시간), 당근 장부(영구), 주간 랜덤 챌린지, Storage 버킷·정책, pg_cron |
| `supabase/migrations/20261225000000_hardening.sql` | 출시 전 보강: 익명 계정 읽기 차단, 파일 경로 자기 폴더만, 서버 단어 수·지난 날 고정, 당근 중복 방어, 전원 퀘스트, `my_stats()`, 정리 함수, 정리 크론 |
| `supabase/migrations/20261226000000_stt.sql` | 서버 받아쓰기 사용량 `stt_usage`(초), `stt_reserve`/`stt_refund`(service role만), `my_stt_today()` |
| `supabase/migrations/20261226100000_moderation.sql` | 신고 `reports`·`report()`(3명이면 자동 숨김), 차단 `blocks`·`block_user()`·`my_blocks()`(서로 안 보임·콕 금지), 숨김 `hidden_at`, 이용 정지 `user_bans`, 운영자 `mod_queue`·`mod_action`·`mod_ban` |
| `supabase/migrations/20261226200000_social_reads.sql` | 반응 `reactions`·`react()`·`reaction_counts()`, 친구 영어 페이지 `member_summary()` |
| `supabase/migrations/20261226400000_cert25.sql` | 인증 기준을 앱(v199)과 같게: 1분 이상 + 25단어. 한글 어절은 한 단어로 센다 |
| `supabase/migrations/20261226500000_match_blocks.sql` | 주간 랜덤 매칭에서 서로 차단한 사람을 다른 그룹으로 |
| `supabase/migrations/20261226600000_consent_export.sql` | 약관·만 14세 동의 기록(`profiles.terms_ver`·`terms_at`·`age14`, `accept_terms()`, 사용자가 직접 못 바꿈), 내 데이터 내려받기 `my_export()` |
| `terms.html` | 이용약관 초안 (무관용 UGC 조항, 만 14세, 신고·차단 24시간, 계정 삭제·내 데이터). 바꾸면 `auth.js` `TERMS_VER`도 올린다 → 로그인한 사람에게 다시 동의 화면 |
| `supabase/migrations/20261231100000_expr_pouch.sql` | 당근밭 씨앗 주머니(`queued`, 무료 5·PRO 15, `pouch_full`), 수확·뽑기 때 가장 오래된 씨앗 자동 파종(`promotedExpression`), 이관 넘침도 주머니로 |
| `supabase/migrations/20261231000000_expr_import.sql` | 기존 단어장 → 당근밭 한 번 이관 `expr_import()` (빈 칸만큼, 계정당 한 번) |
| `supabase/migrations/20261230000000_expressions.sql` | 표현 당근밭(`expressions`, 활성 12칸·수확 도감, `expr_add/remove/practice/harvest/list`, 받아쓰기·coach 자동 used 판정, 수확 🥕 하루 3개), 옷장 상품 확정 가격, `my_export`에 아이템·표현. 정리는 `docs/expressions-api.md` |
| `supabase/migrations/20261229000000_wardrobe.sql` | 옷장 상점(`shop_items`·`user_items`, 일일 진열 무료 6·PRO 12, `shop_buy`·`shop_equip`), `profiles.carrots`·`equipped_set`·`streak_days`, 시리얼로그 당근 하루 첫 장만, `my_week_stats()`. 정리는 `docs/wardrobe-api.md` |
| `supabase/migrations/20261228000000_plans.sql` | 무료/PRO: `profiles` 요금제·사용량 칸(사용자 수정 불가), 자유 주제 주 1회·시리얼로그 3/5장·30초·무음 차단, `subscriptions`, `my_entitlements()`, 읽기용 뷰 `entries`. 정리는 `docs/plans-api.md` |
| `supabase/migrations/20261226300000_ops.sql` | 운영 `ops_usage()`·`ops_alert_once()`, 수료 뱃지 표 `user_badges`·`ops_issue_cohort()` |
| `supabase/functions/coach/` · `supabase/migrations/20261227000000_coach.sql` | 교정+번역 한 번(`feedback`) · 번역(`translate`) · 한 줄 요청 재교정(`revise`). 호출 URL·응답 형식은 `docs/coach-api.md` |
| `supabase/functions/stt/` | 서버 받아쓰기 Edge Function (OpenAI `gpt-4o-mini-transcribe`, 예비 `whisper-1`). 녹음은 저장 안 함 |
| `docs/ops.md` | 운영자 SQL 모음: 신고 처리, 정지, 사용량, 수료 뱃지 발급 |
| `docs/ui-handoff-server.md` | UI 에이전트용 연결 메모: 아이폰 서버 받아쓰기, 신고·차단 메뉴, 반응·친구 페이지를 화면에 붙이는 법 |
| `supabase/functions/cron/` | 정기 작업 Edge Function: `cleanup`(= `expire` + `orphans` + `usage`) · `expire`(만료 시리얼로그 공개 사본 정리) · `orphans`(주인 없는 파일) · `usage`(사용량·신고 경고 웹후크) · `match` · `settle` |
| `supabase/functions/correct/` | AI 교정 (수정 요청 06, 그대로) |
| `supabase/migrations/20261221000000_accounts_sync.sql` | 로그인 기록 이어 가기: `user_state`(앱 상태), `session_backups`(세션), Storage `backup`, 남용 상한, `beta_stats()`, 계정 삭제용 파일 목록 |
| `supabase/migrations/20261222000000_guilds.sql` | 길드 = 고정 방: `guilds`·`guild_members`, 초대 코드, 방장 권한, 길드 보드, 길드원끼리 콕·시리얼로그 공개 |
| `docs/user-badges.md` | v170 기수·수료 뱃지 + 시험 성적 인증 `user_badges` 표 초안, RLS, 증빙 Storage, 운영자 발급 SQL, 앱 연결(`TGAPI.badges`) 계획 |
| `supabase/functions/account/` | 계정 삭제 Edge Function (앱스토어 규칙) |
| `auth.js` | 로그인 `window.TGAUTH` — Apple/Google, 익명 계정에 붙여 같은 id로 이어 가기, 자체 로그인 시트 |
| `sync.js` | 기기 ↔ 서버 기록 동기화 `window.TGSYNC` (녹음·사진 포함) |
| `api.js` | 브라우저 모듈 `window.TGAPI` (index.html에는 아직 안 붙임) |
| `ai.js` | `window.TGAI`에 `client`·`session`만 더 내보낸다 (api.js가 같은 익명 계정을 쓰도록) |
| `tests/sql/` | `run.sh` + `shim.sql`(로컬 Supabase 흉내) + `beta_core_test.sql` (53개 확인) |
| `tests/api.test.mjs`, `tests/auth.test.mjs`, `tests/sync.test.mjs` | 모듈 테스트 (`node --test`, sync는 `npm i --no-save fake-indexeddb`) |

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

## 길드 = 고정 방

- 랜덤 챌린지는 매주 일요일 밤에 다시 섞인다. **길드는 멤버가 고정**이라 모임 멤버끼리 계속 같이 간다.
- 방장이 만들면 6자리 초대 코드(헷갈리는 0·O·1·I 없음)가 나온다 → 카톡으로 코드를 보내고, 받은 사람이 입력하면 들어온다(대소문자·띄어쓰기 상관없음).
- 정원 2~20명(앱 길드 만들기의 정원 슬라이더와 같음), 한 사람은 길드 3개까지. 정원이 차면 `guild_full`.
- 방장만: 이름·유형·등급·정원·규칙·소개 수정(지금 인원보다 정원을 줄일 수는 없음), 초대 코드 새로 만들기(예전 코드는 바로 막힘), 내보내기, 길드 지우기.
- 방장이 나가거나 계정을 지우면 가장 먼저 들어온 멤버가 방장이 된다. 마지막 사람이 나가면 길드가 지워진다.
- 길드 보드: 멤버별 오늘 1분 인증·살아 있는 시리얼로그·쉬는 중·이번 주 인증 수·내가 콕 찔렀는지(랜덤 챌린지 보드와 같은 모양).
- 길드원끼리는 콕 찌르기가 되고, 시리얼로그를 `group` 공개로 올리면 이번 주 챌린지 그룹 + 같은 길드원에게 보인다.
- 길드 안 보이스룸(실시간 음성)은 아직 없다(WebRTC 서버가 필요해서 다음 단계).

## 로그인 (Apple / Google)

- **로그인해야만 쓴다.** `auth.js`를 불러오고 `config.js`에 서버 주소가 있으면, 앱을 열 때 `TGAUTH.gate()`가 첫 화면 위에 로그인 화면(로고·토끼·`Talk More, Grow More.`·Apple/Google 버튼·개인정보 처리방침 한 줄, 닫기 없음)을 덮는다. 저장된 정식 로그인이 있으면 오프라인이어도 바로 통과. 서버 주소가 비어 있으면 게이트 없이 지금처럼 기기에서만 동작한다.
- 이미 익명 계정(AI 교정)이 있으면 Apple/Google을 그 계정에 붙인다(`linkIdentity`) → user id가 그대로라 서버에 쌓인 것(AI 횟수·당근·챌린지)이 이어진다. 이 기기 기록은 로그인 직후 서버로 올라간다.
- 그 Apple/Google이 이미 다른 기기에서 만든 계정이면 서버가 `identity_already_exists`로 돌려보내고, `auth.js`가 그 계정으로 로그인으로 바꾼다.
- 로그인 직후 `TGSYNC.afterLogin()`: 서버 세션을 내려받아 이 기기와 **합집합**으로 합치고, 이 기기 것을 올리고, 바뀐 게 있으면 한 번 새로고침.
- 앱 상태(지갑·샵·단어장 등 `tgdaily-v1`)는 한 덩어리라 합칠 수 없어 하나를 고른다: 이 기기에 기록이 없으면 서버 것, 다른 기기가 나중에 더 많은 기록으로 올렸으면 서버 것, 아니면 이 기기 것. 당근·연속은 세션에서 다시 계산되므로 세션이 합쳐지면 같이 맞춰진다.
- 로그인한 뒤에는 앱을 열 때 합치고, 5분마다·화면을 떠날 때 올린다. 다른 기기가 더 많은 기록으로 올린 상태는 덮어쓰지 않는다.
- 로그아웃: 이 기기 기록은 남는다(선택하면 지움). 계정 삭제: 서버 기록·파일·계정 모두 삭제(Edge Function `account`).
- 리다이렉트는 PKCE(`?code=`)라서 앱의 `#home` 해시 주소와 섞이지 않는다. 돌아오면 원래 보던 화면 해시로 돌아간다.

### 운영자 준비 (한 번)

1. **Google**: Google Cloud Console → API 및 서비스 → OAuth 동의 화면(외부, 앱 이름 TalkyGrow) → 사용자 인증 정보 → OAuth 클라이언트 ID(웹 애플리케이션). 승인된 리디렉션 URI에 `https://<ref>.supabase.co/auth/v1/callback`. 테스트 중에는 동의 화면을 "테스트" 상태로 두고 10명의 Gmail을 테스트 사용자로 추가하면 심사 없이 된다.
2. **Apple** (Apple Developer 계정 필요): Identifiers에서 Services ID 만들기 → Sign in with Apple 켜고 도메인 `<ref>.supabase.co`, Return URL `https://<ref>.supabase.co/auth/v1/callback` → Keys에서 Sign in with Apple 키(.p8) 만들기 → Supabase가 안내하는 대로 client secret을 만든다. **Apple client secret은 6개월마다 다시 만들어야 한다**(달력에 적어 두기).
3. **Supabase 대시보드** → Authentication
   - Providers: Google·Apple 켜고 위 값 넣기, **Anonymous sign-ins 켜기**
   - URL Configuration: Site URL `https://kangtokki.github.io/talkgrow-daily/`, Redirect URLs에 같은 주소(+ `http://localhost:8000/`)
   - **Manual linking 켜기** (익명 → Apple/Google 연결에 필요)
4. 비밀값(.p8, Google secret)은 대시보드에만 넣는다. 채팅·GitHub에 붙이지 않는다.

### 주의

- 아이폰 **홈 화면에 추가한 앱**(PWA)에서 Google/Apple 로그인을 하면 Safari로 넘어갔다가 앱이 아닌 Safari 쪽에 로그인이 남는 경우가 있다. 10명 테스트 전에 운영자 폰에서 꼭 한 번 확인하고, 문제가 있으면 처음 로그인은 Safari 탭에서 하도록 안내한다(로그인 뒤 기록은 서버에 있으니 앱에서 다시 로그인하면 그대로 내려온다).
- Capacitor 앱(ios/)은 OAuth가 앱으로 돌아오게 딥 링크 작업이 더 필요하다(앱 단계에서).

## 10명 실사용 대비

- **상한**: 하루 말하기 60개(`talk_limit`), 시리얼로그 하루 5장, 세션 백업 5000개(`backup_limit`), 앱 상태 1MB, 세션 메타 256KB, 파일 15MB(backup)·10MB(talk-audio·seereal), AI 교정 1인 하루 무료 1회 + 서비스 하루 상한(`DAILY_CAP`).
- **부하 확인(로컬 Postgres 16)**: 10명이 동시에 보드·당근·시리얼로그 읽기 80% + 백업·상태 쓰기 20%를 20초 동안 → 약 1,700건/초, 평균 6ms, 실패 0. 10명 실사용은 초당 1건도 안 되는 양이라 무료 플랜 공유 CPU에서도 여유가 크다.
- **무료 플랜 한계**: DB 500MB, 파일 1GB, **1주일 동안 활동이 없으면 일시정지**, **자동 백업 없음**. 녹음 1분이 대략 0.2~0.5MB라 10명이 하루 1~2개씩이면 한 달 100~300MB → 파일 1GB는 몇 달 안에 찬다. 실사용이 길어지거나 백업이 필요하면 Pro로 올린다.
- **현황 보기**: SQL 편집기에서 `select beta_stats();` (사용자 수, 오늘·이번 주 말한 사람, 시리얼로그, 백업, 파일 수, 챌린지 인원).
- **자동 정리**: 시리얼로그 파일은 `cron expire`가 지운다. 사용자가 지운 세션은 `sync.js`가 서버 백업에서도 지운다.

## 배포 (운영자)

```bash
supabase link --project-ref <ref>
supabase db push                                   # 마이그레이션 5개
supabase secrets set CRON_SECRET=<긴 임의 문자열>     # 채팅·GitHub에 붙이지 않는다
supabase functions deploy cron --no-verify-jwt
supabase functions deploy account
supabase functions deploy correct
supabase secrets set GOOGLE_TTS_KEY=<키>            # 읽어주기용(Google Cloud, Text-to-Speech API만 허용한 키). 채팅·GitHub에 붙이지 않는다
supabase functions deploy tts-proxy
supabase secrets set OPENAI_API_KEY=<키>            # 서버 받아쓰기용(OpenAI). 채팅·GitHub에 붙이지 않는다
supabase functions deploy stt
supabase secrets set ALERT_WEBHOOK_URL=<Slack·Discord 웹후크 주소>   # 선택: 사용량·신고 경고
```

- **서버 받아쓰기 `stt`** (2026-12-21): 아이폰은 브라우저 받아쓰기가 자주 비어서, 녹음이 끝난 뒤 녹음 파일로 받아쓴다. 기본 `gpt-4o-mini-transcribe`(1분 약 $0.003), 실패하면 `whisper-1`. 한 사람 하루 20분(`STT_USER_SECS`=1200), 서비스 하루 25시간(`STT_DAY_SECS`=90000), 이번 달 1만 분(`STT_MONTH_SECS`=600000 ≈ $30). 길이는 앱이 보낸 초와 파일 크기(128kbps 기준) 중 큰 값으로 센다. 조용한 녹음에서 모델이 지어내는 "Thank you for watching" 같은 말은 버린다. 질문과 "한국어 단어는 한글로" 안내를 힌트로 보낸다. 앱 끄기: `config.js` `sttEnabled:false`.
- **신고·차단** (앱스토어 UGC 필수): 신고는 하루 20건, 같은 글은 한 건. 서로 다른 3명이 신고하면 운영자 확인 전까지 자동 숨김. 운영자는 24시간 안에 `docs/ops.md`대로 처리한다(`usage` 경고가 12시간 넘은 신고를 알려 준다). 차단은 양쪽 모두 글·시리얼로그·프로필·반응·뱃지가 안 보이고 콕도 막힌다. 주간 랜덤 매칭도 차단한 사람끼리는 같은 그룹에 넣지 않는다(`20261226500000_match_blocks.sql`: 무작위로 다시 섞거나 그룹을 하나 늘려 2명 이상 유지, 정말 안 되면 남는 사람만 혼자 그룹).

- **읽어주기 `tts-proxy`** (v176): 기본은 Google Cloud Text-to-Speech WaveNet(무료 월 400만 자), 목소리 여자 `en-US-Wavenet-F` / 남자 `en-US-Wavenet-D`. 서비스 전체 이번 달 새 글자가 `TTS_MONTH_CHARS`(기본 380만)를 넘으면 429 `month` → 앱은 그달 기기 목소리. OpenAI로 바꾸려면 `TTS_PROVIDER=openai` + `OPENAI_API_KEY`. Google 키 만들기: Google Cloud 콘솔 → 새 프로젝트 → Text-to-Speech API 사용 → 결제 계정 연결(무료 한도 안이면 0원) → 사용자 인증 정보 → API 키 → 'API 제한'에서 Cloud Text-to-Speech API만 선택.
- **이전 설명(OpenAI)**: 같은 문장(모델·목소리·문장 SHA-256)은 비공개 버킷 `tts-cache`에서 꺼내 과금 없음. 새로 만든 글자만 `tts_usage`에 세고 한 사람 하루 2만 자(`TTS_USER_CHARS`), 서비스 하루 30만 자(`TTS_DAY_CHARS`)가 넘으면 앱은 기기 목소리로 읽는다. 바꾸려면 `supabase secrets set TTS_MODEL=tts-1 TTS_VOICE_M=onyx` 처럼. 앱은 `config.js` `ttsEnabled:false`로 끈다.

- pg_cron이 켜진 프로젝트면 매칭·정산은 마이그레이션이 자동으로 예약한다(`cron.job`에 `tg-challenge-match`, `tg-challenge-settle`). 꺼져 있으면 대시보드 → Integrations → Cron에서 켜고 `db push`를 다시 하거나, 아래 `cron` 함수를 같은 시각에 부른다.
- 파일 정리(`cleanup`): 대시보드 → Integrations에서 **pg_cron·pg_net**을 켜고, Project Settings → Vault에 비밀값 두 개를 넣은 뒤 `supabase db push`를 다시 하면 마이그레이션이 30분마다(`tg-cleanup`) 알아서 부른다.
  - `tg_functions_url` = `https://<ref>.supabase.co/functions/v1`
  - `tg_cron_secret` = `CRON_SECRET`과 같은 값
  - 비밀값은 Vault에만 둔다. 저장소에는 없다. 손으로 부르려면 `POST …/functions/v1/cron`, 머리 `x-cron-secret`, 몸 `{"task":"cleanup"}`.
- 서버에 받아쓰기·사진을 저장하게 되므로 **앱에서 켜기 전에 `privacy.html`을 고친다.**
- `config.js`에 `serverEnabled:false`를 넣으면 `TGAPI.ready()`가, `authEnabled:false`를 넣으면 `TGAUTH.ready()`가 false(비상 스위치, 없으면 켜짐).
- index.html 연결: `config.js` 다음에 `<script src="auth.js" defer></script><script src="sync.js" defer></script><script src="api.js" defer></script>`, 마이 → 설정에 `로그인 · 계정` 줄(`TGAUTH.openSheet()`), `sw.js` `FILES`에 세 파일.

## 시리얼로그 보관 (v176)

24시간이 지나면 다른 사람에게는 안 보인다(RLS `tg_sr_visible`, Storage 공개 읽기도 같은 함수). 내 기록(달력)은 기기 IndexedDB와 백업(`backup` 버킷 · `session_backups`)에 그대로 남는다.

2026-12-21부터 `cron expire`가 **공개 사본**(`seereal` 버킷 파일·행의 글)을 지운다. 단 `seereal_expired_batch`가 "내 백업이 이미 있거나 만료 7일이 지난 것"만 넘기므로 백업이 늦은 사용자의 히스토리도 잃지 않는다. 지우기 싫으면 비밀값 `SR_PURGE=0`. 행과 당근 장부는 남는다.

## 보안·중복 방어 (20261225000000_hardening.sql)

- **익명 계정**(AI 교정용)은 다른 사람의 프로필·공유 말하기·시리얼로그·파일을 못 본다(`tg_is_member()` = 로그인했고 `is_anonymous`가 아님).
- **파일 경로**: `daily_talks.audio_path`, `seereal_logs.photo_path/audio_path`, `session_backups.files[].path`는 `<내 user_id>/…`만 받는다(`bad_path`). 남의 비공개 파일을 내 시리얼로그 사진으로 걸어 공개 읽기로 빼 가는 길을 막는다.
- **말하기**: 단어 수는 서버가 받아쓰기에서 센다(보낸 `words`는 무시). 지난 날 기록은 공유·AI 교정만 바뀐다. +2는 2분 모드이면서 실제 60초 넘게 말했을 때만.
- **시리얼로그**: 같은 `client_id` 재전송은 한도에 안 세고 한 행(`upsert … ignoreDuplicates`). 동시에 올려도 하루 5장(advisory lock). 내 목소리 보너스는 녹음 파일이 실제로 있을 때만, 지우면 빠진다. 올린 뒤 `voice`·`purged_at`는 못 바꾼다.
- **전원 퀘스트 🥕+2**: `challenge_settle`이 그룹(솔로 제외)에서 쉬기 누른 사람을 빼고 2명 이상 모두 인증했으면 인증한 사람마다 `quest:<날짜>`로 한 번 준다.
- **`my_stats()`** → `{current, best, total, today, carrots}`: 서버가 센 연속·인증일·당근. `TGAPI.carrots.stats()`.
- 사용자가 직접 부르던 `tg_done`·`tg_rest_used`·`tg_guild_json`은 거뒀다(남의 인증 여부 조회 차단). 장부·챌린지·길드 표는 RPC·트리거만 쓴다.

## 동기화 실패 복구 (sync.js)

- 세션마다 따로 올린다. 하나가 실패해도 나머지는 올라가고, 실패한 것은 1분 → 2분 → … 최대 6시간 뒤 다시(서버가 거절한 것은 3번째부터 하루 뒤). `TGSYNC.status().pending`, `TGSYNC.retryNow()`.
- 전체가 실패하면 30초 → 1분 → … 최대 15분 간격으로 다시, 인터넷이 돌아오면(`online`) 바로.
- **서버 백업 지우기 안전장치**: 이 계정으로 한 번도 내려받지 않았거나, 기기에 기록이 0개이거나, 한 번에 5개 넘게·20% 넘게 사라졌으면 서버 백업을 지우지 않고 `needPull`만 켠다(브라우저가 저장소를 비운 경우 다음 pull이 되살린다).
- `TGAPI`의 업로드·upsert·읽기는 잠깐 끊긴 오류(오프라인·429·5xx·시간 초과)만 3번까지 다시 한다. 한도·권한 오류는 바로 돌려준다.

## 자동 백업

월·목 새벽 3시에 GitHub Actions가 DB + Storage를 받아 암호화해 90일 보관한다(`.github/workflows/backup.yml`, `tools/backup-storage.mjs`). 설정·복구는 `docs/backup.md`.

## 테스트

```bash
# Postgres 16이 있으면 (로컬 Supabase 없이)
PGHOST=... PGPORT=... PGUSER=postgres bash tests/sql/run.sh   # → ALL BETA CORE TESTS PASSED
node --test tests/api.test.mjs tests/auth.test.mjs
npm i --no-save fake-indexeddb && node --test tests/sync.test.mjs
deno test supabase/functions/cron/core_test.ts supabase/functions/account/core_test.ts supabase/functions/correct/core_test.ts supabase/functions/tts-proxy/core_test.ts supabase/functions/stt/core_test.ts supabase/functions/coach/core_test.ts
```

## index.html에 붙일 인터페이스

### 로그인 `window.TGAUTH`

```js
TGAUTH.ready() → boolean
TGAUTH.user() → Promise<{id, guest, provider:'apple'|'google'|null, providers, email, name} | null>
TGAUTH.gate() → Promise<boolean>  // 앱을 열 때 자동. 로그인 안 했으면 전체 화면 로그인을 덮는다
TGAUTH.openSheet() → 내 계정 시트 (지금 백업, 로그아웃, 계정 삭제) — 마이 → 설정에서 연다
TGAUTH.signIn('apple'|'google')        // 페이지가 넘어갔다가 돌아온다
TGAUTH.signOut({clearLocal?})
TGAUTH.deleteAccount({clearLocal?})
TGAUTH.onChange((event, user) => …)    // 'LOGIN' | 'SIGNED_IN' | 'SIGNED_OUT' | 'USER_UPDATED' | 'ERROR'
```

### 동기화 `window.TGSYNC` (로그인했을 때만 동작, 실패는 조용히)

```js
TGSYNC.push() → Promise<{uploaded, deleted, sessions}>
TGSYNC.pull() → Promise<{restored, server, local, state:'server'|'local'}>
TGSYNC.afterLogin() → pull + push + 필요하면 새로고침 (auth.js가 부른다)
TGSYNC.status() → {uid, lastPush, lastPull, backedUp, needPull}
```

### 길드 `TGAPI.guild`

```js
TGAPI.guild.mine() → Promise<[{id, name, type, grade, cap, rules, intro, code, isOwner, count, ownerId, createdAt}]>
TGAPI.guild.create({name, type?, grade?, cap?, rules?, intro?}) → Promise<{…, code}>   // guild_limit
TGAPI.guild.join(code) → Promise<{…}>                    // guild_not_found | guild_full | guild_limit
TGAPI.guild.leave(id) → Promise<{left, deleted}>
TGAPI.guild.update(id, {name?, type?, grade?, cap?, rules?, intro?}) → Promise<{…}>   // 방장만: not_owner | cap_below_members
TGAPI.guild.newCode(id) → Promise<string>
TGAPI.guild.kick(id, userId) → Promise<boolean>
TGAPI.guild.remove(id) → Promise<true>
TGAPI.guild.board(id) → Promise<{guild, day, week, members:[{userId, me, role, nickname, done, srAlive, resting, weekDone, pokedByMe}]}>
```

### 서버 기능 `window.TGAPI`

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


## 기수 · 수료 뱃지 `user_badges` (v170 화면 선반영)

- 앱 화면에는 2026-12-20 v170에서 **기수 · 수료 뱃지**(마이 `#cohortMy`, 친구 페이지 `#memPage` `renderCohortList()`, 수료증 모달 `#certDlg`)와 **말하기 시험 4종 성적 인증**(OPIc · 토익스피킹 · IELTS · TOEFL, `#badgeDlg`)을 붙였다. 데이터는 아직 `st.cohorts`·`st.examBadge`(기기).
- 서버 표 초안·RLS·증빙 버킷·운영자 발급 SQL·`TGAPI.badges` 예정 모양은 **`docs/user-badges.md`** 에 있다. 마이그레이션으로 넣을 때 `supabase/migrations/`에 추가하고 이 표의 파일 목록을 갱신한다.
