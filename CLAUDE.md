# TalkGrow Daily

매일 랜덤 질문 하나에 영어로 1분 또는 3분 말하고 녹음하는 스피킹 습관 앱이다. 연습한 날마다 당근을 받아 토끼가 Lv.1 Rookie에서 Lv.10 Golden Mic까지 자란다. 연속 보너스, 방패, 당근 샵, 표현 카드로 매일 오게 만든다 (스피치 무대 콘셉트. 아기 버니 같은 유치한 이름은 쓰지 않는다, 운영자 요청).

- 운영자: EJ (영어 회화 모임 TalkyGrow 운영. 슬로건 "Talk More, Grow More.")
- 사용자: 영어 회화와 오픽을 준비하는 한국인 직장인. 1단계는 본인, 2단계는 TalkGrow 멤버 약 100명
- 배포: GitHub Pages, https://kangtokki.github.io/talkgrow-daily/
- 저장소: https://github.com/kangtokki/talkgrow-daily (main 브랜치 루트가 그대로 배포된다)

> **`redesign-v2` 브랜치**: 색·글꼴·로고 규칙은 아래 예전 규칙(코발트, Pretendard 하나, 로고 이미지)보다 `docs/redesign-v2/HANDOFF.md`가 우선한다.

## 파일 구조

| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체. HTML, CSS, JS가 한 파일에 있다 (빌드 없음) |
| `social.js` | 함께 말하기 피드 예시 데이터. `window.SOCIAL_MEMBERS`(친구 4명의 연속·총 말하기·오늘 인증·음성 일기·사진 + `badge` 인증 배지, `cohorts` 기수·수료 뱃지(v170), `target` 시험 목표, `seereal` 오늘의 순간 30초), `window.SOCIAL_SHARED`(같은 질문 5개 × 멤버 3명 답변, 날짜로 돌아가며 하나), `window.SOCIAL_GUILDS`(길드 2종: 원서읽기 3기 · 오픽 챌린지 — 소개·규칙·정원·멤버). 서버가 생기면 API로 바꾼다. 사진은 `assets/social/*.webp`
| `docs/user-badges.md` | v170 `user_badges` 표 초안(기수·수료 뱃지 + 시험 성적 인증), RLS, 증빙 Storage, 운영자 발급 SQL, `TGAPI.badges` 예정 모양. v199에서 🏅 뱃지(습관·시험)·🏆 트로피(기수·원팀·히든)·📜 공식 수료증 3단 카탈로그 추가 |
| `questions.js` | 질문 목록 `window.QUESTIONS`, 샵에서 여는 질문팩 `window.PACKS`, 힌트 키워드 `window.HINTS`, 사진 일기 도움 질문 `window.PHOTO_PROMPTS`, 시즌 이벤트 질문 `window.EVENTS`(질문팩 뒤에 붙어 번호가 안 바뀐다) |
| `items.js` | 당근 샵 아이템 `window.ITEMS` (모자, 안경, 목도리, 장갑, 소품, 펫, 방석, 배경, 스킨)와 학습 아이템 `window.LEARN`. 몸에 입는 칸(모자·안경·목도리·장갑·소품)은 `img` 그림이 있어야 입힌다(없으면 "준비 중"). 배경은 `scene`이면 CSS 장면. 예전 SVG 옷은 `retired`로 남아 있다(id 보존) |
| `costumes.js` | 코스튬 세트 21종 `window.COSTUMES` `{id, file, name, desc, price, limited, month, group, parts:{hat,outfit,prop}}`. 단품 id는 `<세트>:hat|outfit|prop`, 세트 가격 = 안 가진 단품 합 × 0.9 (파일 머리말 참고). `group:'sport'`는 샵에서 스포츠 묶음 |
| `assets/rabbit/` | 토끼 이미지. `base.webp` 기본 토끼(당근 패턴 팬티, v157), `base-open.webp` 귀 편 버전(생각 중), `base-listen.webp` 귀 쫑긋 버전(듣는 중), `face/body.webp` 타이머 얼굴 스티커 몸통(같은 당근 패턴 팬티)·`earL`/`earR`/`earUp`, `cos-*.webp` 코스튬 세트 (높이 900px, 배경 투명). `eva-1..4.webp` v199 에바식 4단계 행복 토끼(얼굴 중심 상반신, 말하기 화면 히어로) — v204에서 흰배경 원본 4장을 900×1479(@3x·4x) 초고해상도 컷아웃으로 교체, v205에서 바깥 순백(d≤4)만 지우는 strict 플러드로 다시 떠 목·귀 밑 크림을 100% 보존(투명 WebP q92, 경계 커버리지 매팅 알파·림 디컨태미네이션·흰 헤일로 0, 4장 모두 같은 박스·바닥선·중심 정렬). 단품 그림은 `parts/<세트>-<hat|outfit|prop>.webp` (생기면 costumes.js `ready:true`). `raw/`는 원본이라 커밋하지 않는다 |
| `assets/voice/` | 미리 만든 읽어주기 MP3 `f/`, `m/`과 `index.json` (`tools/make-voice.mjs` ①이 만든다. 없으면 앱이 다음 방법으로 읽는다). v81부터 피드·SeeReal·주간 리포트 문장은 `social/f/`, `social/m/`, `social/index.json` (같은 도구 ②) |
| `tools/` | 운영자용 Node 도구. `make-voice.mjs` (Kokoro로 MP3 생성). 앱에는 빌드 도구가 없고 이 폴더만 npm을 쓴다 |
| `tests/coach-samples.txt` | 코치 "끝나지 않은 문장" 검사 샘플. `?debug=1`에서 `tgDebug.coachSamples()` |
| `cards.js` | 표현 카드 60장 `window.CARDS`, 테마 `window.CARD_SETS` |
| `coach-rules.js` | 문법·표현 교정 규칙 `window.COACH_RULES` `{re, fix, ko, skip?}` 33개. index.html의 `FIXES`가 이것을 읽는다. 규칙 추가는 이 파일 끝에 |
| `banners.js` | 배너 테마 `window.BANNERS` — 클린 스튜디오(무료) · 뉴욕 센트럴 파크 🥕8 · 런던 템즈강 🥕12 · LA 산타모니카 🥕16 · 시드니 하버 🥕20. `{id,name,emoji,price,g1,g2,art(SVG)}` |
| `assets/rabbit/seereal.png` | SeeReal 시그니처 — v133부터 시리얼 볼+숟가락+SeeReal 시리얼 박스 아이콘(투명 PNG 512, `downloads/seereal-v3-spoon-icon.png`). 홈 `#srEntry`·피드 SeeReal 헤더에 쓴다 (v132까지의 `assets/seereal-bunny.png`는 삭제) |
| `phrases.js` | 추천 표현 `window.PHRASES` (기본 카테고리 7개 × 10, `{en, ko, pos, kind, ex}`), 질문팩·이벤트 → 기본 카테고리 `PHRASE_MAP`, 카테고리 → 카드 테마 `PHRASE_CARDS`. 북마크 id는 `ph-` + 영어(소문자, 하이픈) |
| `config.js` | 서버 설정 `window.TG_CONFIG = {supabaseUrl, supabaseAnonKey, aiEnabled, freePerDay}`. 공개 값만(anon key는 공개 키). `aiEnabled:false`면 AI 버튼이 모두 숨는다(비상 스위치). 주소·키가 비어 있어도 숨는다 |
| `ai.js` | 서버 AI 교정 `window.TGAI = {ready, warm, remaining, ask, day}`. Supabase JS는 CDN에서 처음 필요할 때 불러오고 익명 로그인. `ask()`는 15초 제한, 실패는 `{reason}`(limit, busy, ai, offline, timeout, auth, off) |
| `supabase/` | 서버(수정 요청 06). `migrations/`에 `ai_usage` 표(RLS: 본인 행 읽기만), `ai_reserve`/`ai_refund`(service role만). `functions/correct/`: `index.ts`(서버), `core.ts`(로그인 확인, 입력 검사, 횟수 자리 잡기·돌려주기, 검사·재시도, CORS), `prompt.ts`(지시문, JSON 형식), `ai.ts`(Claude 호출), `core_test.ts`(`deno test`), `try_samples.ts`(실제 AI로 `tests/ai-samples.txt` 확인). 비밀값은 `supabase secrets`에만 |
| `privacy.html` | 개인정보 처리방침 (마이 → 설정에서 연다). 서버에 정보를 저장하게 되면 먼저 고친다 |
| `capacitor.config.json`, `package.json`, `ios/`, `tools/sync-www.sh` | 앱(Capacitor) 껍데기 (수정 요청 07 1단계). 웹 파일을 `www/`로 복사해 감싼다. 웹 코드는 `isApp()`일 때만 기기 음성 인식을 쓴다 |
| `sw.js` | 오프라인 캐시용 서비스 워커. 맨 위 `VERSION` 문자열이 캐시 이름. 목소리 MP3는 따로 `tgdaily-voice` 캐시(버전을 올려도 안 지운다, Range 요청은 206) |
| `manifest.webmanifest` | 홈 화면 설치 정보 (이름, 색, 아이콘) |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | 앱 아이콘 (v133부터 2탄 1번 '당근 이퀄라이저' `downloads/appicon-v2/raw/icon-01.png`에서 생성. iOS `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`도 같은 원본 1024) |
| `assets/brand-logo.png` | 홈 코발트 헤더 왼쪽 위 로고 락업 (v133). 스쿼클 당근 이퀄라이저 아이콘(버터 크림 스티커 링 + 잉크 테두리 + 하드 쉐도우) + `Talky` 화이트·`Grow` 라임 워드마크. 높이 49px로 표시 (693×196, 4x) |
| `assets/rabbit/seereal.png` | SeeReal v3 아이콘 (512×512 RGBA) — 홈 `#srEntry` 42×42px·`.sleo` 38px 칩 |
| `logo-full.png`, `logo-wordmark.png`, `logo-tagline.png` | 모임 로고 이미지. 전체 로고(말하기 카드·privacy), 워드마크(지금은 화면에서 안 씀), 슬로건(지금은 안 씀, 예비) |
| `docs/changelog.md` | 버전별 변경 기록(v67~). 새 버전 기록은 여기 끝에 붙인다 |
| `docs/` | 기획서(`next-update-plan.md`, 2단계 설계 메모 8장), 수정 요청(`update-request-02.md`~`07`). 캐릭터 참고 시안(`docs/rabbit-3d/` 등, `reference/`)은 `.gitignore`에 있다 |

## 로컬에서 실행

```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

마이크는 `localhost`나 `https`에서만 동작한다. 파일을 더블클릭해서 `file://`로 열면 녹음이 안 된다.

폰에서 테스트하려면 배포 주소를 쓴다. 같은 와이파이의 `http://<맥 IP>:8000`은 https가 아니라서 마이크가 막힌다.

## 배포

```bash
git add -A
git commit -m "변경 내용"
git push
```

push 후 1~2분이면 GitHub Pages에 반영된다.

## 수정 규칙

- **빌드 도구를 넣지 않는다.** React, npm, 번들러 없이 순수 HTML/CSS/JS를 유지한다. 외부 라이브러리는 CDN 링크로만 쓴다. 글씨체는 Pretendard 하나뿐이다 (CDN). 큰 제목·숫자는 900, 영어 대문자 제목(`.en`)은 800 + 자간 0.02em. TalkyGrow 로고 글자는 폰트가 아니라 이미지다.
- **배포 전에 `sw.js`의 `VERSION`을 올린다.** 예: `tgdaily-v6` → `tgdaily-v7`. 안 올리면 설치된 폰에서 예전 화면이 계속 보인다.
- **저장 데이터 호환을 지킨다.**
  - localStorage 키는 `tgdaily-v1`이다. 질문 순서, 오늘의 질문, 답변 시간, 목소리 설정, 그리고 보상 필드 `wallet`(쓴 당근, 보너스), `shop`(보유·착용 아이템과 코스튬 단품, 방패, 방패로 지킨 날, 질문팩, 힌트·질문권), `claimed`(받은 마일스톤 — 장기 보상은 `'L7'`처럼, 주간, 세트, `perfectWeeks`, `dex`, `events`), `cards`(모은 카드, 받을 카드), 장기 보상 `titles`, `stamps`(`{'2026-12':'gold'}`), `themes`, `theme`, `coupons`, 화면 설정 `ui.calView`·`ui.folds`(홈 접는 카드)·`ui.fbView`(교정본/원본)·v219의 `ui.gardenView`(당근밭 캘린더/목록 보기), 그리고 수정 요청 05의 `profile`(`{name}`, 20자), `notes`·`notesSeen`·`noteEvent`(알림함), `words`(단어장 `{id:{en,ko,pos,kind,ex,src,ts,seen,known}}`), `notify`(`{on,time}`), `feedWaitlist`, 수정 요청 06의 `aiConsent`(AI 교정 동의), 함께 말하기 `social`(`follow` 친구 id 배열, `nudges` 날짜별 콕 찌른 친구, `reactions` 글마다 내가 누른 👏/🔥, `shared` 피드에 공유한 세션 id), v74의 `exam`(`{type,grade,date}` 시험 목표·D-Day), `examBadge`(`{type,grade,ts,shot}` 인증 배지), `ui.srPeek`(SeeReal 미리보기 잠금 해제), v95의 `restWeeks`(`{week,used,days}` 주간 쉬어가기 티켓), `banner`(`{owned:[],on}` 배너 테마), `profile.motto`(영어 좌우명 48자), `social.challenge`(`{on}` 주간 5인 챌린지 모드), v92의 `guild`(`{name,grade,cap,rules:{daily,room,pick},intro,joined,ts}` 내가 만든 OPIc 길드, 없으면 `null`), v168의 `guilds`(`{길드id:{joined,ts}}` 참여 중인 길드 — 고정 2종), v169의 `joinedAt`(`'YYYY-MM-DD'` 앱을 처음 시작한 날 — 이전 날짜는 달력에서 채찍 없이 흐린 숫자), v170의 `cohorts`(`[{id,kind:'cohort',cohort,title,en,date,serial,note?}]` 기수·수료 뱃지 — `?debug=1`은 `COHORT_DEMO` 3개로 채움), v218의 `freeJournalUsed`(오늘 내 얘기 무료 3회 사용 횟수)와 `today.freeTalk`·`today.freeMemo`(그날 자유 말하기 모드·메모)가 들어 있다. 새 필드는 `normSt()`가 기본값을 채운다. v92에서 `seerealDraft`(사진만 먼저 담아두기)는 없애고 `normSt()`가 지운다.
  - 한 번만 도는 변환: `migrate03`(SVG 옷 환불), `migrate04`(통째로 산 코스튬 → 그 세트의 단품 모두, 입던 코스튬 → 단품 모두 착용, `equipped.costume`은 비움), `st.longInit`(처음 열 때 지난 기록으로 넘은 장기 마일스톤을 한 번에 주고 "지난 기록으로 받은 보상" 카드).
  - 아이템·카드·질문팩 id와 질문 순서를 바꾸지 않는다. 새 것은 끝에 붙인다.
  - IndexedDB는 DB `tgdaily`, store `sessions`다.
  - 세션 형식: `{id, date:'YYYY-MM-DD', ts, qid, c, q, mode:60|180|30, takes:[{blob, mime, secs, text, segments, ts}], target?}`. v218 자유 말하기는 `topicType:'journal'`, `memo`(선택 메모), `qid:null`, `c/q:'오늘 내 얘기'`/메모(또는 `오늘 하고 싶은 얘기`)다. `target`은 "🎯 써볼 표현" 미션 `{en,ko}`(v74). SeeReal은 `kind:'seereal'`, `mode:30`, `photo`(Blob), `c/q:'SeeReal'` 사진 일기는 `kind:'photo', photo(Blob), prompts:[1]`(2026-12-17 v72부터 한 개, 그 전 기록은 3개), `c/q:'Photo Journal', qid:null`. AI 교정을 받은 테이크에는 `ai:{text, corrected, items:[{me,fix,ko}], phrases:[{en,ko,pos,kind,ex,why}], praise, ts}`(보낸 글자 `text`가 지금 원본과 같을 때만 보여 준다). `mode`는 답변 시간이라 사진 여부는 `kind`로 구분한다. v96부터 받아쓰기가 **15단어 미만**이면 `noCert:true`·`words:N`을 남기고 `econ()`·`doneDays()`·`streakInfo()`·`tryRevive()`가 이 기록을 인증에서 뺀다(피드백·녹음은 저장). 받아쓰기가 아예 없을 때는 마이크에 말소리가 들렸는지(`heardVoice`)로 판단한다
  - 이 이름이나 형식을 바꾸면 기존 기록, 연속 기록, 당근이 사라진다. 바꿔야 하면 기존 데이터를 변환하는 코드를 같이 넣는다.
- **날짜는 로컬 날짜를 쓴다.** `key(new Date())` 함수를 쓰고, `toISOString()`은 쓰지 않는다. UTC로 바뀌어 한국 시간 오전 9시 전 기록이 전날로 잡힌다.
- **화면 문구는 한국어, 질문과 영어 예문은 미국 영어로 쓴다.** 읽어주기는 `sayUS()`를 쓴다. en-US 목소리만 고르고, 사용자가 여자/남자 목소리를 선택할 수 있다.
- **사용자나 받아쓰기에서 온 텍스트는 `textContent`로 넣는다.** `innerHTML`에 넣지 않는다.
- **질문 추가는 `questions.js`만 고친다.** 기존 질문 순서를 바꾸면 "이미 나온 질문" 기록이 어긋나므로, 새 질문은 카테고리 끝에 붙인다.
- **디자인 토큰은 `:root` 변수를 쓴다.** 값은 `light-dark()`로 정의되어 있지만, 2026-12-17부터 앱은 기기 다크 모드를 따라가지 않는다(`:root{color-scheme:light}`). 그래서 항상 앞의 라이트 값만 쓰인다. 다크 모드를 되살리려면 `color-scheme`을 `light dark`로 되돌린다.
- **브랜드는 TalkyGrow 모임 정체성을 따른다.** 원본은 운영자의 모임 로고와 스피치 콘테스트 포스터다.
  - 로고: TalkyGrow 글자는 폰트로 흉내 내지 말고 로고 이미지를 쓴다 (운영자 요청). 홈 머리는 딥 코발트 밴드 `.prof` 안의 브랜드 바 `.brandbar`다: 왼쪽에 `assets/brand-logo.png`(v133 — 스쿼클 당근 이퀄라이저 아이콘 + `TalkyGrow` 워드마크 락업, 높이 49px, 흰 종이 칩 없이 밴드 위에 바로 얹는다)를 두고, 오른쪽에 흰 원형 알림 벨. (v132까지는 `assets/logo-lockup.png` 두 마리 토끼 로고를 흰 칩에 얹었다 — v133에서 교체·파일 삭제). 그 아래 줄 `.prow`가 토끼 프로필(`#pAv`)·이름·연속·당근이다. 말하기 카드처럼 큰 자리에는 `logo-full.png`를 흰 라운드 칩에 얹는다. 흰 배경 PNG라 `mix-blend-mode:multiply`로 배경에 녹인다(밝은 화면 하나만 쓴다). 색은 분홍 `--talky`, 초록 `--grow`, 올리브 `--olive`. 연두 라디오 그림(`#radio` 심볼, 듣기 버튼과 푸터)
  - 포스터: 코발트 블루 `--blue`(오늘의 질문 카드, 녹음 화면, 완료 카드), 머스터드 `--sun`(주 버튼, 스티커, 수평 띠). 토마토 `--tomato`는 경고(연습 필요, 녹음 끝 10초, 밤 9시 이후 위험 배너)에만
  - 색은 역할 하나씩: 코발트 `--blue` 메인(주요 버튼, 선택 상태), 머스터드 `--sun` 보상 포인트(화면당 1~2곳), 당근 오렌지는 당근에만, 분홍·초록은 로고에만. 나머지는 중립색
  - 그림자는 소프트하게만: 주요 버튼은 `--blue-sh`(0 8px 20px rgba(36,83,214,.24)), 카드는 `--card-sh`(1px 2px + 8px 22px, 아주 옅게). 딱딱한 그림자(`4px 4px 0`)와 두꺼운 잉크 테두리는 쓰지 않는다
  - **당근과 연속을 섞지 않는다.** 당근은 돈: 항상 "당근 N개" 또는 "🥕 N", 주황 동전 칩. 연속은 날짜: 스터디 인증·챌린지·피드 카드에서는 v127부터 자체 불꽃 SVG + 숫자만(`#tgi-flame` + `14`, '일' 없음). 다른 화면의 `flameSvg(n)`은 예전처럼 불꽃 단계 이모지. v127부터 스터디 인증·챌린지·SeeReal 미업로드 카드의 시스템 이모지는 자체 SVG 아이콘(`#tgi-*` 심볼, `TGI(name)` 헬퍼)으로 쓴다
  - 이모지 글꼴은 `.emo` 클래스 (`"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"`)
  - 별 스티커는 화면당 1개. 모서리는 카드 20px, 버튼 14px, 칩 999px
  - 영어 대문자 제목은 `.en` 클래스
  - 별 모양 스티커는 `.burst` + `#burst` 심볼, 슬로건 띠는 `.band` (수평, 화면 끝까지, 움직이지 않음. 폭에 따라 폰 1문구, 태블릿 2문구, PC 3문구)
- **탭 4개와 주소 (수정 요청 05 1장)**: 홈 `#home`(`#vToday`) · 단어장 `#words`(`#vWords`, 새 카드 배지 `.dexn`) · 피드 `#feed`(`#vFeed`) · 마이 `#my`(`#vMy`). 샵은 마이 안의 화면 `#my/shop`(`#vShop`, 위에 "‹ 마이"). `VIEWS`, `NAV_OF`(샵 → 마이 탭 밑줄), `ALIAS`, `ROUTES`. 예전 주소 `#today #records → #home`, `#shop → #my/shop`, `#dex → #words`(표현 카드 필터)로 열고 주소도 바꾼다(`CANON`, replaceState). `go(tab, anchor)`. 화면 폭과 상관없이 늘 폰 한 화면이다(흰 앱 셸 `.app.main` 가운데 430px, 바깥은 옅은 회색, 아래 탭바 고정). 위 탭(`.topnav`)과 슬로건 띠(`.band`)는 리뉴얼에서 없앴다
- **홈 (2장, 2026-12-17 리뉴얼)**: 밝은 프로필 머리 `.prof`(`#F7F7F8` 바탕, 이름 `#1E1E1E`, 보조 글자 `#6B7280`; 은진님 요청 "배경 밝게" 2026-12-17로 진한 `#1E1E1E` 머리를 밝게 바꿨다. 토끼 얼굴 `#pAv`, 이름, 그 아래 한 줄 `#pSub` "총 N회" + `.tchip` 연속 `#chipStreak`·당근 `#chipCarrot`(배경 없는 글자), 알림 🔔 `#bell`/`#bellBox`는 `st.notes`, `addNote()`). Night Stage 테마면 머리만 `#F3EFFF`
  → 흰 시트 `.sheet`(머리에 24px 둥글게 겹침) 안에 **고른 날 `#secDay`**(맨 위: 날짜, 상태, 남은 시간 `#sdLeft`, 오늘 안 했으면 `#todayBox` 질문 카드 + 1분/3분 + 코발트 "말하기 시작", 한 날이면 `dayDetail(el,k,nav,true)` + "피드백 보기 ›", 오늘 했으면 "🎙 한 번 더 말하기") + **달력 `#secCal`**(날짜 아래, `#secDay+#secCal`이 위 구분선을 그린다: 월 `#cvLabel`·주·일 `#cvMenu`, 한 날은 숫자 아래 🥕 당근 도장, 오늘은 코발트 링, 고른 날 `.sel`은 코발트 원) + **`.quickrow`**(사진 일기 `#pjGo`, 지난 기록 → 마이). 홈에는 이 셋만 둔다: 토끼·연속·로드맵·지난 기록·Plus·설정은 모두 마이 탭으로 옮겼다(접는 카드 `details.fold`는 없앴다). **시트 순서는 오늘 완료 여부에 따라 바뀐다(v92, `homeOrder()`)**: 오늘 아직 안 했으면 `#secDay`(오늘의 질문) → `#srHome` → `#secCal`, 오늘 했으면 `#secCal` → `#secDay`(오늘 기록 카드) → `#srHome`. 달력 날짜를 누르면 `pickDay(k,true)`가 스크롤되어 `#secDay`가 화면에 들어온다
  처음 고른 날은 항상 오늘(`recDefault`). 폰 360×740 첫 화면에 머리·오늘의 질문·1분/3분·시작 버튼이 다 들어가고 달력은 그 아래로 이어진다. v203 홈 다이어트로 숨겼던 홈 문구·라벨은 v204에서 전부 복원했다(은진님 #6975·#6986): `.prof .storystat`(`총 N회`)·`#cat`(`DAILY LIFE`)·오늘 `#sdState`(`미완료`)·`#startNote`(`10초 생각한 뒤 자동으로 녹음돼`)·`#shqChip` `같은 질문 멤버 답변 N개 보기`·시리얼로그 부제(v202 원문) 모두 v202 그대로이고, 여백·간격(`#secDay` 패딩 22px 20px 18px, `#start` 60px·17px 등)만 v203 넓은 여백을 유지한다
- **v203 시그니처 온보딩 · 마이크 안내 · 어제 막힌 표현**: 첫 방문(`st.onboardingSeen`이 false)이면 `#onboarding`을 먼저 띄운다 — 코발트 × 웜 크림, `eva-4.webp` 히어로, `TALK MORE, GROW MORE.`, `MY Story` 알약, `오늘 1분 말하고, 당근 하나 챙겨`, `바로 1분 말하기`(`onboardingStart` → `startFlow(false)`), `이미 계정이 있어`(`onboardingLogin` → `TGAUTH.openSheet`/홈). 기존 사용자는 `normSt`가 `true`로 시작, `?onboarding=1`로 강제, 마이 푸터 `온보딩 다시 보기`(`#onbReplay`). `startFlow`의 마이크 실패가 `NotAllowedError`/`PermissionDeniedError`/`NotFoundError`면 한 컷 모달 `#micDeniedDlg`(`마이크 권한이 꺼져 있어` · `iPhone 설정 › Safari › 마이크 › 허용` · `[닫기]` `[다시 시도]`). `#session` 생각 화면 `#kwBox` 맨 위 `#kwRecall` 칩 `어제 막힌 표현: …` — 최근 14일 지난 날 세션 텍스트(`koMixParts`)나 `st.words`의 `komix` 표현 중 1개만 골라 보여 주고 탭하면 `cur.kw`에 키워드로 담긴다(`blockedRecall`, `renderRecallChip`)
- **저장 완료 화면 (3장)**: `section#saved` `openSaved(s, before)`. 녹음 직후 `openDone(s,true)`가 여기로 온다. 토끼, "말하기 저장 완료!", 🔥 연속 카운트업과 🥕 +N 칩, 선물·새 카드·레벨업·다음 목표, 아래 고정 "피드백 보기" `#savedGo` → `openDone(s,false)` 와 "피드에 공유하기" `#savedShare`(v73, `st.social.shared`). 닫으면 `playFx()`
- **피드백 화면 (4장)**: `section#done`. 위 ✕ + "오늘의 말하기", 탭 `.ftabs` 문법·표현 `#fGram` / 추천 표현 `#fPhr`(`fTab`). 문법·표현: 날짜 + 교정본/원본 토글(`setFv`, `st.ui.fbView`), 질문 접기, 재생·테이크, 교정본 `#fCorr`(교정한 부분 굵게, 듣기), 원본 `#script`, me/코치 비교 `#fbList`(`correctText(text,segs)` → `{sents, items:[{me,coach,why}], plain}`, 규칙은 `coach-rules.js` + `CASUAL`, 반복·군말 빼기, 대문자, 끝나지 않은 문장은 예시로 이어 붙여 표시), 자세한 코치 `details#coach`, 다시/저장, 복사 `#copyFb`. v200: 교정본 아래 톤 다시 고르기 필 `.ftones#toneRow` — `[더 쉽게]` `[더 원민이스럽게]`(다시 누르면 기본 교정본) `[직접 수정 후 다시 피드백]`(`#fixEditDlg`, 교정본을 미리 채운 편집창 → 고친 문장으로 다시 피드백, `tk.tone`·`tk.toneFix`·`tk.toneItems`에 저장). 내 녹음 플레이어 `#myPlayer`는 실제 음량 음파(Waveform) 막대 + 드래그 탐색(리뷰 `#revBar`·달력 `miniPlayer`도 같음). v201: 속도는 양쪽 모두 `◀ 1.0x ▶` 스테퍼(0.5·0.75·1.0·1.25·1.5·1.75·2.0x, 기본 1.0x, 양끝 비활성). 음파 막대는 높이 52px·`touch-action:none`, 탐색은 끝 `dur-0.08` 클램프·메타데이터 전 대기·iOS Web Audio(`AudioBufferSourceNode`) 폴백. `#done`의 긴 안내문(`wvhint`·`txNote`·`fnote`·SHADOWING·스크립트 부제·톤 라벨)은 빼고 `2차 도전하기`로 줄였다. v202: 교정본 따라 말하기 `#cakeRows` 각 문장 행에 1초 쉐도잉 마이크 `.ckmic`(🎤)를 `🔁` 왼쪽에 두고 `[▶] [문장] [🎤] [🔁]` 4열 그리드(34px / ≤360px 32px). 탭하면 기기 `SpeechRecognition`(en-US, interim)만으로 그 문장 내용어 65% 이상을 맞추면 라임 `✓` 통과(7초 무음·다시 탭이면 종료), 말한 단어는 라임으로 점등. **서버 저장 0**(오디오 업로드·영속화 없음). 통과한 문장이 1개 이상이면 하단 `▶ 전체 듣기` 옆에 작은 칩 `따라 말하기 N/3`(`#corrShad`). SR 미지원 브라우저는 토스트 한 줄. 아래 고정 "말하기 카드로 저장" `#cardSave`. v203: 원본 보기(`setFv('orig')`)에서 원문 아래 `#origKo`("전체 한국어 해석" · "내 말 전체 해석")에 문장별 잔잔한 회색 한국어 해석(`origKoLines`/`renderOrigKo`, 기기 번역 + AI 번역 폴백)을 보여 준다
- **서버 AI 교정 (수정 요청 06)**: 피드백 화면 테이크 아래 `#aiBox` `renderAI()`. 버튼 "AI 코치 교정 받기 · 오늘 N회 남음" → 처음 한 번 동의 창 `#aiDlg`(`st.aiConsent`) → 생각하는 토끼(최대 15초) → 결과를 `tk.ai`에 저장하고 교정본(`renderFixAI`), me/AI 코치 비교, 추천 표현(`renderPhr`, `why` 한 줄), 말하기 카드를 AI 결과로 바꾼다. 다시 열면 서버를 부르지 않는다. 테이크마다 한 번. 다 쓰면 웹은 "내일 다시" + 복사 링크, 앱은 "광고 보고 1회 더 받기" 자리(`watchAdForAI`, 아직 안내만). 실패·오프라인·503이면 한 줄 안내 후 기기 안 코치, 횟수 차감 없음. 서버 `correct`: JWT 확인 → `ai_reserve`(무료 먼저, 다음 bonus, 서비스 하루 상한 `DAILY_CAP`) → Claude(`claude-haiku-5-5`, structured outputs JSON, effort low, temperature 없음: Haiku 5.5는 temperature를 받지 않는다) → 검사, 깨지면 1번 더 → 실패면 `ai_refund`. 마이 → 설정 "AI 코치" 칸(`renderAiRow`)
- **추천 표현 (4.2)**: `renderPhr()` → `pickPhrases(s,text)`: 세션 카테고리(`phraseCat`, 사진은 사진 일기)에서 받아쓰기에 이미 쓴 것을 빼고, 안 담은 것 먼저, 세션 id 시드로 섞어 4개 + 그 테마 표현 카드 1장. 카드 `wordCard()`: 품사 칩(`--pos-v/n/a/r`), 종류 칩, 영어, 한국어, 예문 🔊, 🔖 `toggleWord()`
- **단어장 탭 (5장)**: `renderWords()`. 검색(영·한), 필터(전체·동사·명사·형용사·숙어·표현 카드), 정렬(최근 저장순 / 가나다). 가진 표현 카드는 자동으로 들어온다(`wordsAll`, 🔖 없음). 표현 카드 필터에서만 카드 도감 `#secDex`가 보인다. "오늘 복습" `openReview()`: 담은 것 중 덜 맞힌 5개, 한국어 → 눌러서 영어(읽어주기), 맞혔어요/모르겠어요가 `seen`·`known`에 쌓인다
- **피드 탭 = 함께 말하기 (2026-12-17 은진님, v73)**: 은진님이 "멤버들하고 친구 맺으면 누가 했고 누가 안 했는지 한눈에 보이게"라며 피드 자리 화면을 실제 기능으로 바꿔 달라고 했다. 데이터는 `social.js`(`window.SOCIAL_MEMBERS`: 민지·현우·수진·태호, 각자 연속·총 말하기·오늘 인증 여부·음성 일기 2개·사진 3장). 내 기록은 예시가 아니라 `sessions`와 `streakInfo()`에서 실시간으로 그린다.
  - **오늘 스터디 인증 보드 `#chkBoard`**: `renderCheckin()` → `boardMembers()`(나 + 친구 4명, 오늘 한 사람 먼저) + `N/M명 완료` + 진행 바 + `N시간 N분 남음`(`socLeft()`) + 한 줄 상태. 멤버 칸 `chkCell()`(v127): **전신 토끼 아치 프레임** 위에 3단계 상태 링 — 미완료=그레이스케일+점선, 데일리 질문만 완료=**망고 골드 링(`#F9B43A`) + ✓**, 질문+SeeReal(30초 셋로그) 완료=**당근 오렌지 링 + 글로우 + 당근 배지**. 쉬어가기·잠수는 회색 링 + 달 아이콘. 아래에는 이름·자체 불꽃 SVG+연속 숫자·성적 배지만. 멤버를 탭하면 `openSrView(id)`가 그 멤버의 오늘 SeeReal 뷰어(`#srView`)를 연다(사진·30초 스크립트·듣기·표현 / 미업로드면 콕 찌르기). 콕 찌르기(`setNudge`) 버튼 `pokeBtn()`은 SeeReal 미업로드 카드·뷰어에 있다.
  - **홈 친구 필 `#friendPill`**: 머리 프로필 아래 `👥 친구 3/5명 오늘 완료`(`renderFriendPill()`), 누르면 피드 탭.
  - **피드 카드 `feedCard()`·`mineCard()`**: 추천/친구 탭(`data-fd` rec/fol, 친구 = `st.social.follow`), 머리에 얼굴·이름·🔥 연속·시각, 질문, 답변 4줄, 작은 폴라로이드 사진(`.fthumb`), 2모드 플레이어 `playerEl()`(`🎧 민지 음성`/`✨ 교정 음성`, Web Speech API `sayTxt()` — 남자/여자 목소리 다르게, 교정 음성은 내가 고른 목소리, 내 카드는 내 녹음 Blob을 그대로 재생), 표현 줍기 `exprRows()`(`+ 담기` → `toggleWord`로 `st.words`에 저장, id는 `phId`), 반응 `👏/🔥`, `🎙️ 나도 이 주제로 말하기`(`feedTopic`을 세우고 `startFlow(false)` — 녹음 화면 질문이 그 주제로 바뀐다).
  - **피드 공유**: 저장 완료 화면의 `#savedShare` "피드에 공유하기" → `st.social.shared[sessionId]`, 피드 맨 위에 내 카드, 인증 보드의 내 상태는 실제 기록이라 자동으로 ✅.
  - **친구 영어 페이지 `#memPage`**: `openMember(id)`/`renderMember()`. 얼굴, 이름, 🔥 연속, 3칸 통계(연속·총 말하기·이번 달), 팔로우/친구 토글, 이번 달 잔디(`.grass`, 나는 실제 `doneDays()`), 사진 일기 3열(`assets/social/*.webp`), 음성 일기(누르면 읽어 주고 표현을 단어장에 담는다). `me`는 내 실제 기록으로 같은 화면.
- **마이 탭 (7장, 2026-12-17 리뉴얼)**: 밝은 회색 바탕에 제목 "마이페이지" + 카드 묶음. `renderMy()`가 `#myTop`에 프로필 카드(토끼 64px, 이름 ✏ 20자 `textContent`, 레벨·칭호, 코발트 "내 토끼 꾸미기" → 샵) + 내 기록(총 연습일, 최고 연속, 말한 시간, 말하기 횟수, 당근, 단어장 수, 도장 책·수집 도감 바로가기)를 그린다. 그 아래 섹션 `.mysec` 순서: 내 토끼(`#rabbitCard`, 샵 가기·옷장·꾸미기) → 연속 기록·주간 미션·방패(`#streakCard`) → 성장 로드맵 `#secRoad` → 사진 일기 `#secPhoto`(사진이 있을 때만) → 지난 기록 `#secHist` → 설정 `#mySet`(목소리, 알림, AI 코치, 백업, 개인정보 처리방침, 버전) → 멤버십·개인정보 `#secMember`(💎 Plus 멤버십 & 개인정보 안내 `#plusDlg`: Free/Plus 표 + 사진·녹음이 어디에 있는지, v81) → TalkyGrow Plus `#secPlus` → 월별 도장 `#secStamp` → 수집 도감 `#secBook`. 로그아웃·차단·문의는 아직 없다. `#chipStreak`를 누르면 마이 탭의 연속 카드로 간다
- **데이터 백업**: `exportBackup()`이 `data.json`(localStorage 상태 전체 + 세션 메타) + `audio/<id>-<n>.<ext>` + `photos/<id>.<ext>`를 압축 없는 zip으로 만든다(`makeZip`, CRC32 직접 계산, 라이브러리 없음). 폰은 공유 시트, PC는 내려받기. `importBackup()`은 이 앱이 만든 zip만 읽고(`readZip`), 세션은 합치고 상태는 백업 것으로 바꾼 뒤 새로고침
- **말하기 카드 = 인스타 스토리 (v203)**: `drawTalkCard(s)` → `makeTalkCard(s)` **1080×1920 (9:16)** canvas. 웜 크림 `#FAF5E8` 바탕 + 상단 코발트 스티커 패널(`MY STORY` 라임 알약 · 날짜 · `eva-4.webp` 토끼 · `🔥 N일 연속` 스티커), 아래 흰 카드에 `TODAY'S TOPIC`/`PHOTO JOURNAL` 킥 · 오늘의 질문 900 52px · 교정 하이라이트 한 줄(라임 마커, `hlRanges`), 바닥에 `icon-carrot-eq.png` + `TalkyGrow Daily` 배지 + `TALK MORE, GROW MORE.`. `#cardSave` → 미리보기 `#storyDlg` + `talkygrow-story-YYYY-MM-DD.png` PNG 저장, 모바일 `navigator.share({files})` 지원 시 공유(`#storyShare`)
- **사진 일기 = 인스타 감성 (2026-12-17, v72에서 작게)**: 고른 사진 미리보기 `#pjShow`는 흰 폴라로이드 마테 `.pjmatt`(`max-width:230px` 가운데 정렬, 패딩 8/8/14, 얇은 테두리 `rgba(26,24,16,.06)`에 `0 1px 2px` + `0 12px 26px -16px` 그림자, 모서리 5) 안에 `4:5` 크롭(`object-fit:cover`)으로 넣고, 마테 아래 캡션 `.pjstamp`에 날짜만(`DEC 17`) 9px·자간 .2em·연한 회색으로 단다. 큰 네모 사진이 아니라 손에 쥔 미니 폴라로이드처럼 보이게 하는 것이 은진님 요청. "다른 사진" `#pjChange`는 프레임 아래 가운데의 밑줄 글씨. 도움 질문 `#pjq`은 `PHOTO_PROMPTS`의 한 개(사진 이야기를 청하는 질문)만 가운데 한 줄로 보여 주고, 누르면 `sayUS`로 읽어 준다(예전 기록의 prompts 3개는 그대로 나온다). 피드백의 이날 사진 `#dphoto`도 같은 마테(흰 10/10/16 테두리). 마이의 3열 그리드 `#pgrid`는 인스타 프로필처럼 `gap:3px`·1:1 타일·모서리 2px·왼쪽 아래 작은 흰 날짜 알약, 누르면 `scale(.97)`.
- **카드 정렬 (수정 요청 04 9장)**: 홈 카드 3개는 `.hcard` 같은 틀. 제목 줄 `.ctl` 28px, 큰 숫자 줄 `.hbig` 44px, 맨 아래 `.cfoot`은 `margin-top:auto`. 캘린더 칸 `.d`는 높이 고정 40px(기록 탭 PC 48px), 원은 `::before`/`::after`로 그린다
- **예전 기록 탭과 완료 화면(수정 요청 04 13장)**은 수정 요청 05에서 홈 달력·고른 날과 피드백 화면으로 바뀌었다. `pickDay(k)`, `dayDetail()`, `renderWeekView()`(월요일 시작), 사진 모음 `#secPhoto`, 도장 책 `#secStamp`, 수집 도감 `#secBook`은 그대로 쓴다
- **오리지널 브랜드 복원 (2026-12-17 v67)**: 은진님이 "레퍼런스 카피 느낌"이라며 초기 버전(커밋 `2a0a345`)의 파랑·노랑을 다시 세우라고 했다. 리뉴얼의 흰 바탕 `#FFFFFF`·포인트 주황 `#FF5A1F`는 **쓰지 않는다**. 팔레트는 웜 크림 바탕 `#FBF7EE`, 흰 카드·시트 `#FFFFFF`, 웜 선크 `#F4EFE2`, 웜 테두리 `#E6DFCE`, 웜 잉크 `#1A1810`, 뮤트 `#6C6752`. 코발트 `--blue` `#2453D6`(hover `--blue-d` `#173DA9`, 옅은 `--bluesoft` `#EEF2FF`)가 메인: 주 버튼(`말하기 시작` `#start`, `내 토끼 꾸미기` `.mydeco`, `말하기 카드로 저장` `#cardSave`, `#savedGo`, `#feedWait`, `.aigo`, `.btn.pri`), 고른 날 원(`.md.sel`), 오늘 링, 활성 탭, `.seg`/`.fv`/`.takes`/`.slotc`/`.wchips` 선택, `코치` 배지(`.tag.co`), 교정 부분 `.cfix`, 진행 바, 로드맵 현재 단계. 머스터드 `--sun` `#F9B43A`(옅은 `--sunlite` `#FFF0CC`, 글자 `--suntx` `#8A5500`)는 보상 포인트로 화면당 1~2곳: 헤더 연속 칩, 남은 시간 칩 `.sdleft`, 달력의 연습한 날 점, 미션 카드 버튼, 레벨업·보상 칩. 리뉴얼 스타일은 `index.html` 끝 `<style>`(RENEW) 한 덩어리에 모았고, 그 위에 옛 규칙이 겹쳐도 되도록 뒤에 둔다. 그 블록에서 `:root` 토큰을 다시 정의하니 색을 바꿀 때는 그쪽을 고친다. **녹음 화면 `#session`만 웜 잉크 `#1A1810` 바탕 + 머스터드 링**이고 나머지는 모두 밝은 화면이다. 피드백 화면은 밑줄 탭(문법·철자/추천표현) + 교정본/원본 알약 토글 + 교정 부분 코발트 글자에 머스터드 형광펜(`.cfix`) + me/코치 비교 카드(`.fme`는 종이색, `.fco`는 `--bluesoft` 패널에 코발트 글자, 태그는 절대 위치) + 품사 색 배지(`.pos.v/n/a/r`)다
- **내 토끼 카드**: 흰 카드, 토끼(카드 폭 70%, 크림 원 배경), 레벨 칩 하나(이름 + Lv), 진행 바와 한 줄, 옷장·샵 버튼. 보유 당근은 헤더에만, 카드 도감은 단어장 탭에만. 글씨는 20/15/13 세 가지
- **토끼 그림은 `rabbitView({level, costume, mood, outfit, still, badge, label, scene})` 함수 한 곳에서 이미지로 그린다** (수정 요청 03). 지금 입은 옷으로 그릴 때는 `myRabbit(level, opts)`. 종이공예 스타일 흰 토끼 `assets/rabbit/base.webp`. 코스튬 옷 단품(`equipped.outfit`)이 `ready`면 "옷만 입은 토끼" 그림 + 모자·소품 단품을 겹치고, 단품 그림이 없는 세트는 세트 그림 `cos-*.webp` 하나로 그린다. `scene:true`면 `sceneBg()` 배경 장면(하늘, 땅, 이모지 장식 `SCENE_DECO`, 발밑 그림자)까지 그린다(내 토끼 카드, 샵 미리보기). 레벨이 오르면 Lv.1 80% → Lv.10 100%로 커지고(`--rs`), Lv.10은 금빛(`GOLD` filter, 코스튬이면 금빛 그림자). 스킨(털 색)은 기본 토끼에만 `SKIN` filter. 다른 캐릭터(몰랑이, 미피 등)와 닮게 만들지 않는다.
  - **상황 말풍선** `MOOD`: 이미지 얼굴은 안 바뀌니 머리 옆 이모지로. 녹음 🎧, 당근 받음 🥕, 레벨업 ✨, 밤 9시 이후 💤, 연속 끊김 💧 (`homeMood()`)
  - **`ANCHORS`**: 이모지 아이템이 붙는 자리 `{x, y, size, rotate}` (토끼 이미지 상자 기준 %, size는 이미지 높이 대비 %). 캐릭터 이미지를 바꾸면 이 숫자만 새 그림에 맞춘다. 레이어(아래부터): 배경 → 방석 → 펫 → 토끼 → 목도리 → 장갑 → 안경 → 모자 → 소품. 코스튬을 입으면 모자·안경·목도리·장갑은 숨기고 펫·방석·배경·소품은 보인다
  - **움직임** (CSS, `prefers-reduced-motion`이면 끔, `.still`이면 끔): 숨쉬기 `rvbreathe`(scaleY 1.015, 3초, 발밑 기준), 누르면 좌우 흔들기 `bunnyWave()`(±4°, 0.6초), 당근을 받거나 사면 점프 `bunnyJump()`, 펫 통통. `@keyframes` 이름이 겹치면 나중 것이 이긴다
  - 토끼 뒤 크림색 원(`.rv::before`)은 라이트 값이 투명이라 지금 화면에서는 안 보인다

## 핵심 로직 위치 (index.html 스크립트)

- **`STAGES`**: 10레벨과 필요한 누적 당근 (0, 5, 12, 25, 45, 70, 100, 140, 190, 250), 해금 내용 `un`. 250 이후 100개마다 별 (`starsOf`)
- **`econ()`**: 당근 장부. 저장하지 않고 세션 기록에서 매번 계산한다. 하루 기본(1분 +1, 2분 +2) + 연속 보너스(`streakBonus`) — 그날 한 번만. v250(Q-081)에서 재도전 보너스 +1은 제거. 연속 마일스톤 당근(`MILE_CARROT`), 주간 미션(월~일 5일, +10), `st.wallet.bonus`를 더한다. `xp`(누적, 레벨용, 안 줄어듦)와 `wallet`(누적 − 쓴 당근)을 돌려준다
- **`streakInfo()`**: 녹음한 날과 방패로 지킨 날(`st.shop.shieldDays`)을 이어진 날로 센다. 방패 날은 당근과 총 연습일에는 안 들어간다
- **`claimRewards()`**: 당근이 아닌 보상을 한 번만 지급 (`st.claimed`): 방패, 카드, 한정 아이템, 레벨 해금, 장기 마일스톤 `MILE_LONG`(7 Week Warrior+방패 1, 30 테마색, 50 방패 1, 100 Century Bunny+금색 불꽃+방패 2, 150 별빛 언덕, 365 One Year Speaker+왕관+1년 회고, 500 황금 당근 요정, 730 Two Year Legend+액자), 월별 도장(10/20/25일, 금이면 쿠폰), 시즌 이벤트 코스튬(`EVENT_COS`에 id를 넣으면 15일 연습한 사람에게), 도감 5/10/20개 🥕 +10. 당근 마일스톤 `MILE_CARROT`은 값을 줄이지 않는다
- **장기 보상 화면**: 마일스톤 날은 완료 화면 전에 `celebrate()` 1.5초(움직임 줄이기면 생략). 칭호는 내 토끼 카드 `#rTitle`, 테마색은 `st.theme` → `:root[data-theme]`. 시즌 이벤트는 1·4·7·10월에 `eventNow()`, 그 달 `draw()`가 반쯤 이벤트 질문에서 뽑는다
- **`guardStreak()`**: 빈 날을 방패(`st.shop.shields`, 최대 2, 샵 15🥕, 연속 3·7·50·100일 보상)로 메운다. 얼리기 ❄는 방패와 하나로 합쳤다: `normSt()`가 예전 `freezes`를 방패 개수에, `frozenDays`를 `shieldDays`에 더하고 두 필드를 지운다 (최대 2를 넘어도 잃지 않음)
- **`guardStreak()`**: 앱을 열 때 어제까지 빈 날을 방패로 자동으로 메운다. 모자라면 `st.broken`에 적고, 그날 3분 답변이면 `tryRevive()`로 되살린다 (한 달 1번, 빈 날 3일 이하). 기록을 다 읽은 뒤(`loaded`)에만 동작
- **연속 강조**: `renderPath()` 연속 경로, `flameSvg(n)` 불꽃 단계, `tomorrowMsg(n)` 내일 숫자 + 보상 문구, `renderAlert()` 오늘 안 했을 때 배너. `tickLeft()`가 자정까지 남은 시간(`N시간 M분`, 초 없음)을 배너·헤더 연속 칩 아래·연속 카드에 1분마다 같이 바꾼다. 밤 9시 이후 빨강. 배너의 지금 말하기는 생각 시간 없이 바로 녹음(`startFlow(false,true)`)
- **헤더 칩**: `renderChips()`. 당근 칩을 누르면 샵, 연속 칩을 누르면 연속 카드로. 녹음 후 완료 화면을 닫으면 `playFx()`가 "+N 🥕" 동전을 당근 칩으로 날리고(칩 짤랑), 연속 숫자를 카운트업, 토끼 점프
- **당근 샵** (샵 탭): `renderShop()`. 레벨 2에 열린다. 맨 위 **Costumes** 칸(`costumeSection()`, 탭 세트 / 모자 / 옷·소품, 썸네일 `loading=lazy`). 세트 카드는 단품 합계 취소선 + 세트 가격 + "10% 할인", 가진 단품은 "보유한 모자 제외", 다 가지면 "세트 완성"(한 번에 입기). 단품 탭은 `ready` 단품만. 금 도장 쿠폰이 있으면 `month` 한정 세트가 50%(`payPrice`). 그 아래 이모지 아이템. 슬롯은 레벨마다 열린다(`SLOTS`: 모자, 안경, 목도리, 장갑, 소품, 펫, 방석, 배경, 스킨. 옷 칸은 코스튬이 대신). 카드를 누르거나 입어보기를 누르면 사지 않아도 입어 본다(`tryOn`, 코스튬은 `tryOn.costume`, 샵을 나가면 원래대로). 버튼은 사기/입기/벗기, 모자라면 "🥕 N개 더 필요". 연속 한정은 팔지 않고 "🔥 30일 연속 보상"처럼 얻는 법을 보여 준다. `month`가 있는 것은 그 달에만 판다(이미 산 사람은 계속 입음). "가진 것만 보기"가 옷장. 착용 코스튬은 `st.shop.equipped.costume`. 당근으로만 사고, 실제 돈 결제 UI는 없다
- **예전 SVG 옷 환불** `migrate03()`: 한 번만(`st.migrated03`). 산 SVG 모자·안경·옷·소품은 가격만큼 `st.wallet.bonus`에 `'아이템 교체 환불'`로 돌려주고 토스트로 알린다. 14일 비니는 같은 id의 🧢 캡, 골드 마이크를 가진 사람은 `cos-astronaut`를 받는다. 100일 보상 코스튬은 다음에 만든다
- **카테고리 표시**: `catEn(c)`이 `CAT_EN`/`PACK_EN`으로 영어 이름을 돌려준다. `questions.js`의 한국어 키는 기록에 저장되므로 바꾸지 않는다
- **표현 카드**: 녹음을 끝낼 때마다 1장(하루 3장, `cardsOnFinish`). 등급 80/18/2%(Lv.7부터 레어 확률 업). 가진 카드 표현을 받아쓰기에서 찾으면(`cardRe`) 코치에 배지와 하루 1번 당근 +1. 도감 `openDex()`에서 받은 카드 열기, 중복 교환, 세트 완성 보상
- **예전 데이터 변환**: `migrateCarrots()`가 처음 한 번 예전 계산법과 비교해 줄어들면 차이를 보너스로 넣는다
- **흐름**: `startFlow()` → `prep()`(15초 생각) → `record()`(MediaRecorder 녹음과 받아쓰기) → `finish()` → (마일스톤이면 `celebrate()`) → 저장 완료 `openSaved()` → 피드백 `openDone()`. 사진 일기 모드(`pmode==='p'`)는 사진이 없으면 고르기부터, `shrinkPhoto`가 긴 변 1080px webp로 줄인다
- **받아쓰기**: 브라우저 SpeechRecognition(en-US)을 쓴다. 녹음하는 동안에는 화면에 보여 주지 않는다 (말하는 데 집중, 운영자 요청). 끝나면 완료 화면 스크립트 칸에 보여 주고, 칸은 내용 길이만큼 늘어난다(`fitTx`). 안드로이드 Chrome에서는 잘 되고, 아이폰은 안 될 수 있다. 안 되면 사용자가 직접 입력한다.
- **마이크**: `getMic()`이 한 번 연 마이크를 다시 쓴다. 녹음마다 새로 요청하면 "허용"을 매번 묻기 때문이다. 페이지를 닫을 때, 녹음 중이 아닌데 60초 넘게 다른 화면에 있을 때, 오른쪽 아래 🎙(`#micOn`)을 누를 때 끈다. 허용 전이면 처음 한 번 브라우저별 안내 `openMicGuide()`(`MIC_GUIDE`, 푸터 "마이크 허용 방법")
- **읽어주기 순서 `sayUS()`**: ① 미리 만든 MP3 (`assets/voice/index.json`의 `vhash(문장)`) ② 피드·SeeReal·리포트 MP3(`assets/voice/social/index.json`, v81) ③ 사용자가 켠 Kokoro(⚙ "더 자연스러운 목소리 받기", CDN `kokoro-js`, WASM q8 약 90MB, af_heart/am_michael) ④ 브라우저 목소리. MP3는 운영자가 `cd tools && npm install && node make-voice.mjs`로 만든다(Node 필요). 피드·SeeReal은 `socSay(문장, 성별, done)`가 같은 순서로 읽고, 플레이어 진행 바 길이도 `social/index.json`의 초를 쓴다
- **브라우저 목소리**: `voiceFor(g)`가 고른다. 순서: 직접 고른 목소리(`st.voiceName`, ⚙ `openVoicePicker()`) → 원하는 성별(`MALE`/`FEMALE` 이름 목록, `sexOf()`)에서 음질 점수 `vq()`가 가장 좋은 것 → 남자 목소리가 없으면 가장 좋은 목소리를 pitch 0.75로 (처음 한 번 안내, `st.lowVoiceNoted`). 효과음 음성만 `BADV`로 빼고, Fred·Reed·Eddy 같은 예전 음성은 점수만 낮다 (예전에는 이걸 다 빼서 남자 버튼이 여자 목소리로 나왔다). 목록은 `voiceschanged`와 버튼 누를 때마다 다시 읽는다
- **기록 삭제**: 지난 기록 옆 휴지통 버튼 → `delSession()` → `idb.del()`
- **피드백**: `coach()`가 받아쓰기 글자를 기기 안에서 규칙으로 분석한다 (말한 양, 군말, 표현 다양성, 연결어, 끝나지 않은 문장 `checkSentences()`(받아쓰기 구간 `segments`로 문장을 나누고 CDN compromise로 주어·동사 확인, 스크립트에 물결 밑줄), 자주 틀리는 문법 `FIXES`(`coach-rules.js`), 구어체 `CASUAL`과 줄임말 `CONTR`, 재도전 미션). `polish()`가 고친 표현을 모두 반영한 "다듬은 버전"을 만든다. `renderCoach()`가 완료 화면에 그린다. 더 자세한 피드백은 프롬프트를 복사해 아무 AI 채팅에나 붙여넣는다 (`#copyFb`). 멤버들이 Claude를 쓰지 않으므로 특정 AI 서비스 링크나 이름을 버튼에 넣지 않는다 (운영자 요청)
- **교정본 `correctText()`의 v81 똑똑한 처리**: ① 단어만 나열했거나("coffee, subway, tired") 알파벳만 말했거나("I, E") 8단어 이하인데 동사가 없으면 `isFragmented()`가 잡아 `fragSentence()`가 쉬운 틀로 문장을 만들고 "단어 위주로 말씀하셔서 자연스러운 문장으로 이어 드렸어요"를 붙인다 ② 비속어(f-word, shit, damn…)는 `softRude()`가 부드러운 회화 표현으로 바꾸고 "비속어/거친 표현이 들어가 있어 자연스러운 회화 표현으로 다듬었어요" ③ 한국어 단어는 `KO_EN`으로 영어로 바꿔 "한국어로 말한 단어는 영어 단어로 바꿔 드렸어요". 문법 규칙은 `coach-rules.js` 끝에 v81로 시제 어긋남(yesterday … I go → went), 소리 기준 a/an(a university), so much fun을 더했다
- **빈칸 복습 `blankPractice()`**: 교정 항목이 있으면 피드백 아래에 "🧩 틀린 부분 빈칸 복습" 카드를 붙인다. 고친 부분을 `_____` 버튼으로 가리고, 누르면 정답이 드러난다. 🔊 문장 듣기, 🎙 이 문장으로 말하기(`speakExpr`)가 붙는다 (v81, 은진님 리뷰 asdfq13 요청)

## 테스트 체크리스트

수정 후 최소한 아래를 확인한다.

1. 홈 화면이 콘솔 오류 없이 뜨는가
2. 녹음 시작 → 15초 → 녹음 → 끝내기 → 저장 완료 화면 → "피드백 보기" → 피드백 화면이 나오는가
3. 피드백 화면에서 재생, 교정본/원본 토글, me/코치 비교, 코치 피드백, 피드백 복사, 추천 표현 탭, 말하기 카드 저장이 되는가
4. 캘린더 O 표시, N일 연속, 당근 수, 토끼 단계(크기, 말풍선)가 맞게 바뀌는가. 오늘 안 했으면 남은 시간이 배너·칩·연속 카드에 보이는가
5. 폭 360px 폰 화면에서 가로 스크롤이 생기지 않는가 (홈, 단어장, 피드, 마이, 샵 모두). 폰 360×740 홈 첫 화면에 머리·오늘의 질문·1분/3분·말하기 시작이 다 보이고 달력이 그 아래로 이어지는가(2026-12-17 순서 변경). PC 1440px에서 로고·탭·칩이 세로 가운데에 맞는가
6. 기기 다크 모드(iOS 다크 모드)여도 화면이 밝게 뜨고 글자가 잘 보이는가 (`color-scheme:light`, 머리 `#F7F7F8` + 글자 `#1E1E1E`)
7. 연속, 방패, 샵, 카드가 바뀐 경우: `?debug=1` 테스트 모드에서 확인한다. 샵은 코스튬 세트·단품과 이모지 아이템의 사기·입기·벗기·입어보기, 새로고침 뒤 유지, 예전에 산 아이템이 그대로인지(SVG 옷은 한 번만 환불, 통째 코스튬은 단품으로 한 번만 변환). 장기 보상은 마일스톤 축하, 방패, 도장 책, 수집 도감
9. 홈 달력: 월·주·일 전환과 저장, 날짜 누르면 고른 날이 바뀌는지, 미래 날짜는 못 누르는지, 예전 주소(`#today #records #shop #dex`)
10. 사진 일기: 사진 고르기(작은 폴라로이드·질문 1개) → 녹음 → 달력 썸네일, 홈 사진 일기 접는 카드
10-1. 함께 말하기: 피드의 오늘 인증 보드(완료/미완료, 콕 찌르기 토스트·되돌리기), 추천/친구 탭, 카드 재생(민지 음성·교정 음성), + 담기 → 단어장, 반응, 친구 영어 페이지(잔디·사진·음성 일기·팔로우 토글), 홈 친구 필 → 피드. 녹음 저장 뒤 "피드에 공유하기"로 내 카드가 맨 위에 생기는지
12. AI 교정(`config.js`가 채워진 경우): 버튼 → 동의 → 결과, 다시 열어도 서버 호출 없음, 2회째 "내일 다시", `aiEnabled:false`면 숨김, 서버가 꺼져도 기본 코치. `git grep -n "sk-"` 결과에 API 키가 없어야 한다 (수정 요청 06 5장의 키 검사). 서버 코드는 `deno test supabase/functions/correct/core_test.ts`
11. 단어장: 🔖 담기·빼기, 검색·필터·정렬, 오늘 복습. 마이: 이름 바꾸기, 알림 스위치, 백업 내보내기 → 가져오기(녹음·사진까지)
8. 읽어주기: 여자/남자 버튼이 다른 목소리로 읽는가, ⚙에서 고른 목소리가 쓰이는가
13. v74: 홈 `💬 같은 질문 멤버 답변 3개 보기` → 피드에 같은 질문 배너+3명 카드, 표현 `🎙` → 녹음 화면 `🎯 오늘 써볼 표현` 배너 → 저장. 홈·피드 SeeReal 카드의 남은 시간이 1초마다 줄어드는가, `📸 찍고 30초 말하기` → 사진 → 30초 녹음 → `SeeReal 올렸어요!` → 피드 잠금이 풀리는가. `👀 미리보기`로 잠금/해제 두 상태가 다 보이는가. 마이 `🎯 시험 목표 & D-Day`에서 오늘 날짜를 넣으면 홈에 축하 배너와 `D-DAY` 알약이 뜨는가, `🏅 내 성적 인증` 후 이름 옆 배지가 붙는가. 피드 `🏆 길드` 탭의 D-Day 목록·보이스룸 `입장하기`의 1분 타이머가 도는가. `📊 주간 내 문장 리포트`의 통계·TOP 3·문장 카드 `듣기`/`다시 말하기`가 되는가. 네 화면 모두 콘솔 오류 0, 360px 가로 스크롤 없음

Playwright가 있으면 `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream` 옵션으로 가짜 마이크를 써서 녹음 흐름까지 자동 테스트할 수 있다.

**테스트 모드 `?debug=1`**: 주소 끝에 붙이면 실제 기록과 다른 저장소(`tgdaily-debug`)를 쓰고, 왼쪽 아래에 버튼이 뜬다 (방패 +1, 당근 +100, 연속 N일 만들기, 어제 건너뛰기, 오늘 기록 지우기, 전체 초기화). `?debug=1#poses`는 10레벨 × 말풍선 6가지를 한 화면에 보여준다. 콘솔에서 `tgDebug.streak(n)`, `tgDebug.dropDay(n)`도 쓸 수 있다.

## 로드맵

- **1단계 (지금)**: 개인 사용. 기록은 기기 브라우저에만 저장된다.
- **2단계**: TalkGrow 멤버 100명 배포.
  - 로그인과 클라우드 저장 (Supabase 등)
  - 서버 받아쓰기 (Whisper 등)
  - Claude API로 앱 안에서 바로 피드백, 1인당 하루 횟수 제한
- **3단계**: Capacitor로 감싸서 앱스토어와 구글 플레이에 출시. 개인정보 처리방침 필요.
- **수익화 후보**: TalkGrow Plus 화면에 소개만 되어 있고 결제는 없다.
  - AI 코치 피드백
  - 발음 점수
  - 클라우드 백업
  - 실제 결제는 2단계 서버가 생긴 뒤에 붙인다. 그 전에는 결제가 되는 것처럼 보이는 UI를 만들지 않는다.

## 현재 상태 요약 (v209 기준, 최신 v236)

버전별 자세한 기록은 `docs/changelog.md`에 있다. 새 버전을 배포하면 **CLAUDE.md에는 길게 쓰지 말고** `docs/changelog.md` 끝에 기록을 붙이고, 아래 요약 중 바뀐 줄만 고친다.

- **v236**: 온보딩 `이미 계정이 있어`가 서버 미연결(`config.js` 비어 있음)일 때도 `TGAUTH.openSheet()`의 '로그인 준비 중' 시트를 연다(온보딩은 그대로 남김) · 피드 표현 버튼 `+ 당근밭에 심기`/`당근밭에 심음` · 오픈 베타 전 핵심 루프·전 탭·신규 유저·API 500 폴백 E2E 검수

- **탭 4개**: 홈 · 당근밭(`#words`, 예전 단어장) · 피드 · 마이. 샵은 `#my/shop`
- **색**: 딥 코발트 `#1E4EE8` 메인 · Warm Cream 바탕 `#FAF5E8` · 일렉트릭 라임 `#D7F75B`(인증·주 CTA 강조) · 당근 오렌지 `#FF7A2F`. 라벤더 없음(v132). 카드·버튼은 1.5~2.5px 잉크 `#111827` 테두리 + `0 3px 0` 하드 섀도 스티커 질감(v200에서 전 화면 토큰 통일). 아이콘은 시스템 이모지 대신 자체 `#tgi-*` SVG(`TGI(name)`)
- **글꼴**: 영문·숫자 Plus Jakarta Sans, 한글 Pretendard, 녹음 화면 라벨 Unbounded(`assets/fonts/`)
- **v203 상용화 패키지**: 시그니처 온보딩(`#onboarding`·`st.onboardingSeen`·`?onboarding=1`·마이 `온보딩 다시 보기`) · 홈 여백(넓은 패딩; 문구·라벨은 v204에서 v202 그대로 복원) · iOS 마이크 권한 한 컷 모달(`#micDeniedDlg`) · 어제 막힌 표현 재소환 칩(`#kwRecall`) · `#done` 원본 `전체 한국어 해석`(`#origKo`) · 인스타 스토리 카드 1080×1920(`drawTalkCard`, `#storyDlg`, `talkygrow-story-YYYY-MM-DD.png`)
- **v204**: `assets/rabbit/eva-1..4.webp` 900×1479 초고해상도 컷아웃(흰 배경·헤일로 제거, SDF 서브픽셀 알파·림 RGB 디컨태미네이션) · 홈 문구·라벨 복원(`총 N회`·`DAILY LIFE`·`미완료`·`10초 생각한 뒤 자동으로 녹음돼`·`같은 질문 멤버 답변 N개 보기`·시리얼로그 부제)
- **v205**: `assets/rabbit/eva-1..4.webp` 재컷아웃(바깥 순백 strict 플러드 — v204의 22px 침투로 파먹힌 목·크림 칼라와 왼쪽 귀 밑 탭 제거, 목·귀 밑 100% 보존) · `#session` **`#happyMeter`(토끼 행복지수 알약) 완전 제거** — eva-1→2→3→4 표정 전환만 유지
- **v206**: `assets/rabbit/eva-1..4.webp` 귀 외곽 재정리(노이즈성 흰 프린지 플러드 `d<26` 트림 + 베지 얼굴 엣지에 맞춘 로우폴리 직선 폴리곤 재컷 — 왼쪽 귀 꼭대기 돌기·오른쪽 귀 톱니 0, 목·칼라·귀 안쪽 베벨 보존, 900×1479 정렬 유지) · `#session #tPill` **검은 막대(.tbar) 제거 → 알약 배경 자체가 차오르는 2단계 네온 게이지**(0:00→1:00 네온 라임 #C8FF00, 1:00→2:00 두 번째 네온 당근 오렌지 #FF8A1F `#tFill2` 가 라임 위로 겹쳐 차오름; 캡션 `최소 1분 · 최대 2분` → `1분 달성! 최대 2분까지 가능`, 생각 10초 카운트다운은 연코발트/토마토 틴트로 유지) · **데일리 말하기 당근 보상 확정: 60~119초 🥕1 · 120초 이상(2:00 완주) 🥕2** (`baseOfSess` — 실제 `takes[].secs` 기준) · 피드 데일리 퀘스트 **날짜 고르기 `#dayPickDlg` 당근·채찍 캘린더**(말한 날=당근·시작일 이후 미인증 지난 날=채찍·시작 전/미래=흐린 숫자·오늘=라임 원, 하단 범례 `당근 내가 말한 날 / 채찍 미인증`) · 피드 `<`/`>` 날짜 스테퍼 하루씩 이동 유지보강(클릭 시점 `feedDayShift` 재계산, 기록 없는 날 제목에 날짜 `12월 19일 (토) · 남긴 질문이 없어` 표시 + `#tCap` 밀림 방지)
- **v207**: `#session` **타이머 알약 `#tPill`을 토끼 턱 바로 아래로 끌어올려** (`top:calc(var(--rh) * .879)`, 알약 윗선 = 이미지 y≈1299/1479) 목·칼라 끝선이 알약 뒤로 숨는다(턱·입·볼터치 가림 0, 칼라 하단 노출 0, `eva-1..4` 공통) · 토끼 오른쪽 옆 **실시간 단어 수 칩 `#wChip`** — 목표 전 `12 / 25 단어`(반투명 화이트 유리) → 25단어 달성 시 네온 라임 칩 `✓ 25+` + 미니 팝(`wChipPop`) · 목표 상수 `WORD_TARGET=25` 하나로 칩·인증 컷·`#wordCutDlg`·`#min1Dlg` 문구 연결 · 짧은 화면(`@media (max-height:760px)`) 생각 화면 여백 압축(360×740·344×720 세로 넘침 0) · `?debug=1` 퀘스트 훅 `v207Words(n,secs,ext)`·`v207State()`·`v207Target()` · 피드 `날짜 고르기` 캘린더 `#dayPickDlg` 세로 2단 셀(윗줄 숫자 14px·아랫줄 당근/채찍/방패 아이콘 21~23px, 겹치던 흰 숫자 배지 `.dnum` 제거, done=연라임 카드·miss=차분한 회색+채찍, today=라임 알약+링·sel=코발트 링, 전 셀 높이 56px 고정)
- **v208**: `#session` 토끼 오른쪽 옆 **실시간 단어 수 원형 링 게이지 `#wChip`(1안 PRO)** — v207 반투명 알약을 교체. 오른쪽 음파(`.teq.r`) 중심선과 수직 정렬(x 중심 일치), `#tPill` 위 12px(360 11·344 8.6). 진행 중(`0~24`): 반투명 유리 원(48px, `rgba(17,24,39,.42)`+blur, 흰 1px 테두리) + 트랙 `rgba(255,255,255,.22)` 위 네온 라임 `#BDF500` 아크(`min(1, N/WORD_TARGET)`, 12시 시작·round cap, `stroke-dashoffset`) + 중앙 숫자 · `/25` (단어 수가 늘 때 미니 팝 `wRingBump`) → 달성(`25+`): 라임 `#BDF500` 솔리드 스티커 원(`#111827` 3.2px 인셋 테두리 + `0 3px 0` 하드 섀도우 + 라임 글로우) + 체크 ✓ + 하단 `25+` 다크 필(`bottom:-5px`), `wChipPop` 팝. 360은 44px·344는 40px(스케일 .86), 사진 모드(`#sph`)에서는 숨김. `?debug=1` `v208State()`(아크 `arcOffset`·`num`·`goal`·`plus`·`chk`·`chipBox` 등) 추가, `v207State()`의 `text`는 `12 /25`·`✓ 25+`로 갱신
- **v209**: **앱 전반 용어 통일 `Today's Topic` / `TODAY'S TOPIC`** — `투데이 토픽`·`Today Topic`·`Today's Question`·`오늘의 질문` 등 혼재 표현을 화면 카피 전반에서 `Today's Topic`(대문자 헤더는 `TODAY'S TOPIC`)으로 통일(내부 키·저장 데이터는 그대로). `말하기 종류별 당근` 3칸: 부제 `Today's Topic · 시리얼로그 · 추가 콘텐츠`, 1칸 `Today's Topic`(1분 +1 · 2분 +2) / 2칸 `시리얼로그`(한 장 1 · 하루 5장) / 3칸 `추가 콘텐츠`(`표현 미션·OPIc 등`, 내부 `bd.opic` 통은 OPIc 외 추가 콘텐츠 합산용, `CARROT_LBL`은 `추가 콘텐츠 (표현 미션)`). `#session.thinking`(WARM UP)에서 `#wChip` 완전히 숨김(`opacity:0; visibility:hidden`, 녹음 ON AIR 시작 시 페이드 인), WARM UP 타이머 캡션 `준비 · 곧 시작해요`. 홈 메인 질문 카드 라디오·⇄ 버튼 줄 왼쪽에 코발트 스티커 배지 `TODAY'S TOPIC`(`#topicRow`/`#topicLabel`, 사진 일기 모드·지난 날에는 숨김), 라디오(TTS) 아이콘 `opacity:1`로 또렷하게(`#secDay .sdh .qbtns .ib .radio`). 344px에서도 말하기 종류별 당근 헤더가 한 줄에 들어가도록 조정
- **인증(연속·총 연습일)**: 그날 `mode>=60`인 데일리 말하기(1분 이상) 1회 + 받아쓰기 25단어 이상(koMix 한국어 구간의 영어 환산 포함, v199; v207부터 `WORD_TARGET=25` 상수 하나로 관리; 25단어 미만이면 화면 중앙 `조금만 더! 최소 25단어 이상 말해야 오늘 인증이 돼` + `[다시 말하기]`). SeeReal·사진은 인증이 아니다(당근만, SeeReal 8·사진 15단어 컷). 시작일(`userStartDay()`) 이전은 `시작 전`, 이후 놓친 날은 채찍
- **데일리 말하기**: 생각 10초 → 1분(녹음 중 `+1분 더`로 최대 2분; 버튼 `🥕2` 칩은 2분 완주 보상 안내 — 당근 차감 없음). v200: `1:00` 도달 시 자동 종료 대신 녹음을 잠깐 멈추고 중앙 선택 모달 `#min1Dlg` — `1분 채웠어! 계속 말할래?` + `[+1분 더 말하기 🥕2]`(2:00까지 재개) / `[오늘은 여기까지]`. **v206 당근 보상: 60~119초 🥕1, 120초 이상(2:00 완주) 🥕2** (`baseOfSess`, 실제 `takes[].secs` 기준; 옛 기록은 mode로 호환). v206 `#tPill`은 검은 막대 없이 알약 배경이 차오르는 2단계 네온 게이지(라임 #C8FF00 → 당근 오렌지 #FF8A1F), 캡션 `최소 1분 · 최대 2분` / `1분 달성! 최대 2분까지 가능`(v209 WARM UP 캡션 `준비 · 곧 시작해요`). v207: `#tPill`이 토끼 턱 아래(y≈1299/1479)로 올라와 목·칼라 끝선을 뒤로 숨기고, 토끼 오른쪽 옆 실시간 단어 수 칩 `#wChip`(v208에서 1안 PRO 원형 링 게이지로 교체 — 유리 원 + 라임 아크 `12 /25` → 달성 시 라임 스티커 ✓ + `25+` 필; 목표 `WORD_TARGET=25` 하나로 링·인증 컷·안내 문구가 함께 바뀜). 녹음 화면은 **에바식 4단계 토끼**(`assets/rabbit/eva-1..4.webp`, 얼굴 중심 상반신; 행복지수 미터는 v205에서 제거). 8.5초 무음이면 중앙 노란 힌트, 15초 무음이면 자동 일시정지 중앙 모달(`[다시 시작하기]`/`[이어 말하기]`, 글쓰기 대체 없음; 아이콘은 eva 이미지). 녹음 중 음량 샘플 → 음파 막대(`waveBuckets`·`waveFor`·`wavePaint`·`waveSeek`; 없으면 오디오 디코딩, 디버그는 고정 모양)로 리뷰·피드백·달력 플레이어를 드래그 탐색. 녹음 뒤 받아쓰기 확인·수정(`#review`) → `피드백 받기`(광고 3초) → Cake식 교정·문장별 한국어 번역·2차 도전. v201: `#review`는 `[X] 내 말 확인` 한 줄 헤더(제목 바·부제·예시 박스 없음), 큰 자동 확장 `#revTx`(min-height 220px, 200단어까지 내부 스크롤 없음), 음파 + `◀ 1.0x ▶`, 큰 `피드백 받기` 하나 + `다시 말하기 · 그냥 올리기` 텍스트 링크
- **시리얼로그(SeeReal)**: 15초 시작, `+15초 더`로 30초. 글로 쓰기 가능(5단어+, 일기용 보조). 최소 8단어. 하루 5장, 장마다 당근 1. 친구 피드에는 24시간만, 내 달력에는 계속 보관. 오늘 내 것을 올려야 남의 것이 보인다(미리보기 없음). 임시저장 `kind:'srdraft'`(5장, 7일). v200 완료 화면 카피: 1~4장 `오늘의 시리얼 N스푼 부었어! 🥣`, 5장 `우유까지 싹 비웠어! 🥛 오늘 5스푼 완식`. 보상 배지·칩은 `🥕 N`(플러스 없이)
- **스터디·챌린지**: 1~5인 스쿼드 보드(라임 = 1분 인증, 시리얼로그 아이콘 뱃지, 미인증은 회색·콕). 다음 주 챌린지 예약은 월요일 0시~일요일 밤 8시, 그 전까지 취소 가능, 밤 10시 랜덤 매칭(2~5명). 예약 안 하면 그 주는 자동 혼자 하기, 매칭된 주는 혼자 하기 불가. 매일 1분, 쉬기 없음(주 7일, v282-r65. 서버 `beta_core`·`hardening`은 아직 주 2번 쉬기를 센다)
- **길드**: 원서읽기 3기 · 오픽 챌린지 2종만(`SOCIAL_GUILDS`), 길드 개설·보이스룸은 출시 예정
- **당근밭**: 씨앗(주움) → 새싹(연습) → 수확(실제 말하기에서 씀, 하루 3개 당근). 사전 `dict.js` + `dict/*.js` 묶음(검색할 때만 불러옴) + 영영·위키낱말사전 조회
- **학습자 QA 루프 `docs/qa-inbox.md`**: 새 커밋이 올라오면 학습자 흐름(온보딩 → 홈 → WARM UP/ON AIR → 인증 → 교정·번역 → 시리얼로그 → 당근밭 → 캘린더 → 피드·마이·설정)을 `tools/qa-walk.mjs`로 돌리고 스크린샷을 보고 `[OPEN]`으로 기록한다. 백엔드/구조 이슈는 고치고 `[FIXED]`. 자동 커밋은 `[qa-auto]`로 시작(`qa:` 기록·`fix:` 수정), `fix:`는 하루(KST) 최대 10회 — 차면 멈추고 은진님 확인. 규칙 전문은 그 파일 머리말. UI 담당도 작업 시작 때 `[OPEN]`을 본다
- **서버 ↔ UI 질문 게시판 `docs/handoff/server-ui-qna.md`**: 작업을 시작할 때 먼저 열어 `상태: 열림`인 질문에 답을 적는다(UI 담당은 `UI 답변:` 줄, 서버에 물을 것은 `UI → 서버` 칸). 서버 API는 `docs/plans-api.md`·`docs/coach-api.md`·`docs/wardrobe-api.md`·`docs/expressions-api.md`
- **서버**: 코드만 있고 아직 연결 안 함(`config.js` 비어 있음). 로그인·동기화(`auth.js`·`api.js`·`sync.js`), AI 교정 `correct`, 읽어주기 `tts-proxy`(Google WaveNet), 자동 백업 워크플로. 자세한 것은 `docs/beta-server.md`
