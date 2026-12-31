# 받아쓰기 확인 · 쉐도잉 & 온보딩 화면 시안 — `dictation-shadowing`, `onboarding`

D안(매거진·스프링 노트) 기준으로 **받아쓰기 확인(`#review`) → 쉐도잉 연습(`#shadowSheet`)** 과 **온보딩(`#onboarding` → `#levelDlg`)** 화면을 다시 그린 제안 시안이다. 기능·ID·저장 데이터는 하나도 바꾸지 않고 **모양과 배치만** 제안한다. `feedback-correction.html`·`screens/*.html`과 같은 방식(Google Fonts 링크 + `artboard` + 인라인 SVG, JS 없음)이다.

| 파일 | 내용 |
| --- | --- |
| `dictation-shadowing.html` | 정적 시안. 세로 아트보드 한 장에 **1 받아쓰기 확인(상단) + 2 쉐도잉 연습(하단)** 을 위아래로 놓아 두 상태를 한눈에 비교한다. `../assets/carrot.png` 상대 경로 |
| `dictation-shadowing.png` | Playwright Chromium `390×844` DSF 2, `full_page=True` 캡처 (`780×3820`) |
| `onboarding.html` | 정적 시안. **1 첫 화면 + 2 실력·목표 고르기 + 이번 주 약속 미리보기** 세로 아트보드. `../assets/full1.png`, `../assets/carrot.png` 상대 경로 |
| `onboarding.png` | Playwright Chromium `390×844` DSF 2, `full_page=True` 캡처 (`780×3760`) |

두 아트보드 모두 민트(`#BFE0D3`) 바탕 위에 핑크(`#F7CBD0`) 종이 화면을 얹고, 화면 사이사이는 `05-saved.html`·`feedback-correction.html`과 같은 스프링 코일(`#1B1B1D`·`#4B4B55`·`#D9D6E0`)로 나눈다. 민트 바탕의 캡션(`1`, `2`)은 시안 설명용이고 앱에는 들어가지 않는다.

---

## 1. 받아쓰기 확인(`#review`) → 기존 ID·함수 매핑 (모두 무변경)

| 시안 요소 | 기존 DOM ID / 선택자 | 연결 함수·데이터 (기존 그대로) | 시각 제안 |
| --- | --- | --- | --- |
| 상단 스프링 코일 | (장식, 신규 DOM 없음) | `05-saved.html`의 코일 패턴 그대로 | `#review` 맨 위에 추가 제안 |
| 닫기 X | `#revX` | `reviewClose` (녹음 버리기) | 44×44 우유 버튼, 12px 모서리 |
| 제목 `내 말 확인` | `#review .rvtitle` | 기존 헤더(`<h2 class="rvtitle">`) | Black Han Sans 22px, 중앙 |
| (숨김) 주제 배지 | `#revMode` | journal 주제일 때만 표시 | 시안은 숨김 상태 그대로 |
| 재생 버튼 | `#revPlay`, `#revPlayIcon` | `setRevIcon(p)`, 재생/일시정지 | 잉크 원형 46px + 흰 재생 삼각형 |
| 파형·탐색 바 | `#revBar` (`.rvbar.wv`, `role="slider"`, `aria-valuenow`), `#revCur`, `#revDur` | `waveMount`/`wavePaint`/`waveSeek`, `revCount()`, `fmt()` | 우유 카드 안 잉크 파형 막대(들은 데까지 진한 잉크) + `0:22` / `1:04` Lexend 700 |
| 재생 속도 | `#revSpeed`, `#revSpdDown`, `#revSpdVal`, `#revSpdUp` | `revSpeedCtl` | 우유 테두리 스텝퍼 `◀ 1.0x ▶` (앱 그대로) |
| `내 말 들어보기` 라벨 | (장식 라벨, 새 ID 없음) | — | 파형 위 11px 800 라벨(시각 제안) |
| 오늘 인증 조건 칩 2개 | (새 시각 요소, ID 없음) | 기존 조건값 `WORD_TARGET=25`·`CERT_SEC=60`, 단어 수는 `revCount()`가 세는 `#revTx` 단어 수, 시간은 녹음 길이(`#revDur`/`p.secs`) | 라임 `#C4F075` 칩 `✓ 50단어 · 25단어+`, `✓ 1:04 · 60초+`. 새 저장 필드 없음(기존 값으로 계산) |
| 받아쓴 내용 | `#revTx` (`<textarea>`) | `revCount()`, `fitRevTx()`, `commitPending($('#revTx').value)` | 흰 입력칸 18px 모서리 + 1.4px 잉크 선, Lexend 500 16.5px/1.62, 끝에 커서. 시안은 `div[role="textbox"]`로 정적 재현 |
| 단어 수 | `#revCount` | `revCount()` → `"N단어"` | 오른쪽 위 12.5px 800 |
| `번역 보기` 토글 | `#revKoToggle` (`aria-expanded`, `aria-controls="revKo"`), `#revKo`, `#revKoText` | `setRevKo(!revKoOpen)`, `renderRevKo()` | 스위치형 알약(켜짐: 라임) + 핑크 번역 박스. 시안은 켜진 상태로 그림 |
| 안내 문구 | `#review .rvlead` | 고정 문구 그대로 | `녹음을 들으며 잘못 들은 부분을 고친 뒤, 교정을 받아 봐` |
| `다시 말하기` | `#revAgain` (`.rvlink.again`) | `reviewAgain` | 우유 + 1.4px 잉크 테두리 56px **보조 잉크 버튼** |
| `교정 받기` | `#revFb` → `.rvfmt` | `reviewFeedback` → AI 동의 `#aiDlg` → `#aiYes` | 잉크 채운 주 버튼 56px + 라임 체크. (앱 라벨은 `교정 받기`, brief 표기 `교정받기`와 같은 버튼) |
| `교정 없이 저장` | `#revPost` (`.rvlink.post`) | `reviewPost` | 아래 글자 링크 13px |

## 2. 쉐도잉 연습(`#shadowSheet`) → 기존 ID·함수 매핑 (모두 무변경)

| 시안 요소 | 기존 DOM ID / 선택자 | 연결 함수·데이터 (기존 그대로) | 시각 제안 |
| --- | --- | --- | --- |
| 상단 스프링 코일 | (장식) | `05-saved.html` 코일 패턴 | `#shadowSheet` 맨 위 |
| 닫기 X | `#shClose` | 쉐도잉 시트 닫기 | 44×44 우유 버튼 |
| 제목 `쉐도잉 연습` | `#shT` (`.shhp` 헤드폰 아이콘) | 기존 헤더 | Black Han Sans 22px + 헤드폰 SVG |
| 속도 `0.8x / 1.0x / 1.2x` | `#cakeSpeed`, `#cakeSpdDown`, `#cakeSpdVal`, `#cakeSpdUp` | `cakeSpeedCtl`, `cakeState.rate` | 앱은 `◀ 1.0x ▶` 스텝퍼 → 시안은 3단 칩(같은 배속 값, 고른 칩 잉크) |
| `전체 듣기` | `#corrSay`, `#corrSayT` | `cakePlayAll()` | 우유 버튼 44px + 재생 아이콘 |
| 따라 말하기 진행 | `#corrShad` (`.ckshad`) | `shadowChip()` → `따라 말하기 <b>p</b>/n` | 라임 알약 `따라 말하기 2/4` |
| 카드 머리 | `#shCard .ckhead` | 고정 문구 `어려운 문장만 골라 따라 말해 봐` | 섹션 제목(Black Han Sans 20px) |
| 문장 카드 목록 | `#shCard`, `#cakeRows`, `.ckrow[data-i]` | `renderCake(plain, phrases, kos)` → `cakeSents(plain)` | 문장마다 우유 카드 한 장(1.5px 잉크, 18px 모서리). 앱은 `#shCard` 한 카드 안 `.ckrow` |
| 문장 영문 | `.cksent` (`.w[data-c]`, `mark.dhl`) | `hlRanges(s, phrases)`, `cakeWord(el, ci)` | Lexend 700 16.5px/1.48, 바뀐 구절은 라임 형광펜(`mark.dhl`) |
| 문장 뜻 | `.ckko` (`lang="ko"`) | `koTranslations(plain, null)` / AI 번역 `klines[i]` | 13px 600, 잉크 78% |
| 듣기 | `.ckplay` | `cakePlay(i, false)` | `▶ 듣기` 우유 버튼 36px |
| 반복 | `.ckloop` (`aria-pressed`) | `cakeState.loop` (Set) | 36px 아이콘 버튼, 켜짐 라임 (`1` 반복 아이콘) |
| 따라 말하기 마이크 | `.ckmic` (`.ic-mic`, `.ic-chk`, `.ic-x`, `.cknum`, `data-i`, `aria-pressed`) | `shadowTap(i)`, `shadowPaint(i)`, `shadowCountPaint(i)`, `shadowFlash(i)` | **당근 `#FF7A2F` 원형 50px + 잉크 마이크(시그니처)**. 완주한 문장은 **새싹 라임 `#C4F075` 원형 + 잉크 체크 + 완주 횟수**. 지금 따라 말하는 문장은 잉크 링(outline 2.5px) |
| 4회 연습 도트 | (새 시각 요소, ID 없음) | 기존 `shadowState.counts[i]`(문장별 완주 횟수) 읽기만 | 카드 오른쪽 아래 점 4개 + `2/4`. 4칸이 차면 그 문장 4회 연습 완료. 새 저장 필드 없음 |
| 핵심 청크 심기 | `.ckcar` (`aria-pressed`, `data-sent`) | `openChunkSheet(i, s, klines[i])` → `#shChunkDlg`, `isShadowPlanted(s)` | 우유 `🥕 심기` / 심으면 라임 `🥕 ✓ 심음` |
| 음성 안내 | (장식) | 코드 주석의 원칙: 음성은 어디에도 업로드·저장하지 않음 | 카드 아래 12px 문구 |
| (범위 밖) | `#shChunkDlg`, `#corrSay` 길게 누르기, `#done` 하단 `#shadowGo` | 기존 그대로 | 손대지 않음 |

## 3. 온보딩(`#onboarding` → `#levelDlg`) → 기존 ID·함수 매핑 (모두 무변경)

### 1 첫 화면 (`#onboarding`)

| 시안 요소 | 기존 DOM ID / 선택자 | 연결 함수·데이터 (기존 그대로) | 시각 제안 |
| --- | --- | --- | --- |
| 상단 코일 | (장식) | `05-saved.html` 코일 패턴 | 첫 화면 맨 위 |
| 로고 `TalkyGrow` | `.onb-brand` (redesign.js `logo()` → `.v2logo` + `.v2o` 귀) | `once()` | Bricolage Grotesque 800 24px, `o` 위 한쪽 접힌 토끼 귀 SVG(11-signature와 같은 패스) |
| 날짜 도장 | `#onbDate` (`.onb-date`) | `toLocaleDateString('en-US',{month:'short',day:'numeric'})` → `DEC 31` | Caveat Brush 17px, 1.5px 잉크 타원, -6° |
| 헤드라인 | `#onbHead` (`.onb-head`, `.onb-lime`) | 기존 문구 `TALK MORE, GROW MORE.` | Lexend 800 `clamp(38px,11.7vw,46px)`, `GROW MORE.` 라임 형광펜 |
| 토키 | `#onboarding .onb-bun img` | 앱은 `assets/rabbit/eva-4.webp` → D안 자산 `../assets/full1.png` | 반쯤 감긴 눈의 시크한 전신 토키 222px |
| 민트 시트 + 코일 | `.onb-sheet`, `.onb-sheet::before` (redesign.css) | — | 민트 `#BFE0D3` 시트, 위에 코일 |
| `MY Story` 알약 | `.onb-pill` | 고정 문구 | 라임 알약 12px |
| 부제 | `.onb-sub` | `오늘 1분 말하고, 당근 하나 챙겨` | 15px 800 |
| `바로 1분 말하기` | `#onbStart` (`.onb-cta`) | `onboardingStart()` → (프로필 없으면) `openLevelDlg({mode:'onboarding'})` | **당근 모양 말하기 버튼**(11-signature SVG 그대로, 화살표 없음) + Black Han Sans 25px |
| `이미 계정이 있어` | `#onbLogin` (`.onb-secondary`) | `onboardingLogin()` | 글자 링크 14px |

### 2 실력·목표 고르기 + 이번 주 약속 (`#levelDlg`)

| 시안 요소 | 기존 DOM ID / 선택자 | 연결 함수·데이터 (기존 그대로) | 시각 제안 |
| --- | --- | --- | --- |
| 닫기 X | `#levelX` | `closeLevelDlg()` | 44×44 우유 버튼 |
| 제목 | `#levelT` | 고정 문구 `내 스피킹 레벨 · 목표` | Black Han Sans 22px, 중앙 |
| 리드 문구 | `#levelLead` | `openLevelDlg({mode:'onboarding'})` 문구 그대로 | 12.5px 600 가운데 |
| 현재 실력 4칸 | `#lvCur` + `LV_CUR` 4개 (`.lvopt[data-v]`, `aria-pressed`) — `starter` 입문 / `low_mid` 초중급 / `mid` 중급 / `high` 중상·고급 | `lvPaintDlg()` → `lvDraft.currentLevel` → `saveLevelProfile(draft, skipped)` | 2×2 카드(라벨 + 앱 설명 그대로), 고른 칸은 라임 + 잉크 체크. 질문 옆 `초급 → 고급 · 4단계` 스케일 힌트 |
| 목표 4칸 | `#lvTgt` + `LV_TGT` 4개 — `speak1min` / `daily_travel` / `native_nuance` / `exam_score` | `lvDraft.targetLevel` | 2×2 칩, 고른 칸 라임 + 잉크 체크 |
| 시험 점수 접힘 | `#lvScoreFold`, `#lvScoreSum` (`<details>`) | `#lvScoreChips`·`#lvScore`는 접힌 안(앱 그대로) | 접힌 한 줄 + `선택` 알약 + 쉐브론 |
| `이번 주 약속` 미리보기 | (새 시각 카드, ID 없음) | 홈의 이번 주 구멍 7개와 같은 읽기 전용 데이터 — `redesign.js week()` / `#v2Week` (`doneDays()`, `todayKey()`) | 38px 펀치 구멍 7개(월~일), 월요일에 `carrot.png` 하나. 라임 알약 `하루 1분 · 당근 7개` + 한 줄 설명 |
| `저장하고 시작` | `#lvSave` | `saveLevelProfile(lvDraft, false)` → `finishOnboardingStart()` | 잉크 주 버튼 56px + 라임 체크 |
| `나중에 설정할게` | `#lvSkip` | `saveLevelProfile(lvDraft, true)` → 종료 | 글자 링크 13px |

> **레벨 라벨 안내** — brief의 `초급 / 중급 / 고급` 3단 표기는 앱의 실제 `LV_CUR`(4단계: 입문 · 초중급 · 중급 · 중상·고급)에 맞춰 **앱 라벨 4개 그대로** 그렸다(값 `starter` / `low_mid` / `mid` / `high` 무변경). 스케일 범위는 질문 옆 `초급 → 고급 · 4단계` 힌트로 표시했다.

### 시안이 기존과 다른 점 (시각만)

1. **받아쓰기 확인** — 재생 바 위에 `내 말 들어보기` 라벨, 그 아래 오늘 인증 조건 라임 칩(`25단어+ · 60초+`), `번역`을 `번역 보기` 스위치 알약으로. 값과 문구는 앱 그대로이고 새 저장 필드가 없다.
2. **쉐도잉** — 속도를 `◀ 1.0x ▶` 스텝퍼 대신 `0.8x / 1.0x / 1.2x` 3단 칩으로, 문장을 카드마다 분리(앱은 `#shCard` 한 카드 안 `.ckrow`), 문장별 완주 횟수를 4칸 도트(`2/4`)로 보여 준다. 마이크 원은 앱처럼 당근 오렌지, 완주하면 라임 원 + 체크 + 횟수.
3. **온보딩** — 첫 화면은 앱 `#onboarding` 그대로에 D안 자산(`full1.png`)·코일·로고 귀를 적용. 두 번째 화면은 `#levelDlg`에 **이번 주 약속 미리보기 카드**를 더해 `저장하고 시작` 전에 보여 주는 제안. 시험 점수는 접힌 상태로만 그렸다.
4. 두 아트보드 모두 민트 바탕의 섹션 캡션(`1`, `2`)과 스프링 코일로 상태를 구분한다(앱에는 캡션 없음).

## 저장 데이터·ID·함수 무변경 확인

- localStorage `tgdaily-v1`, IndexedDB `tgdaily`, 세션 필드, `kind:'seereal'`, 백업 `app:'TalkyGrow Daily'` — 변경 없음.
- `st.levelProfile` (`{currentLevel, targetLevel, score, profileSet}`)와 값(`starter` / `low_mid` / `mid` / `high`), `LV_TGT` 4개 값, `st.onboardingSeen` — 변경 없음.
- `WORD_TARGET=25`, `CERT_SEC=60`, `shadowState.counts` / `shadowState.passed`(메모리 상태) — 그대로 읽기만.
- 새 요소 ID, 새 저장 필드, 새 이벤트 없음. 두 시안 HTML은 JS가 없는 정적 파일이며 기존 ID를 이름만 빌려 매핑표에 적었다.
- `index.html`, `redesign.css`, `sw.js`, `assets/v2/` 수정 없음. `docs/redesign-v2/proposals/`에 5개 파일(`dictation-shadowing.html`, `dictation-shadowing.png`, `onboarding.html`, `onboarding.png`, 이 README)만 추가.

## HANDOFF.md 체크리스트

- [x] **코발트 없음** — 계산된 색 전수 검사: 팔레트(`#F7CBD0`, `#F7A9B3`, `#FF7A2F`, `#111827`, `#BFE0D3`, `#C4F075`, `#FFFDF6`)와 반투명 잉크(`rgba(17,24,39,.26~.86)`), `#fff`, 코일 색(`#1B1B1D`, `#4B4B55`, `#D9D6E0`), 11-signature 시그니처 SVG의 색(귀 안쪽 `#F59AA5`, 당근 잎 `#3E9B4F`·`#63BE68`, 당근 음영 `#EE5F17`·`#FFB887`)뿐. 파랑 계열 0건(잉크 `#111827`은 어두운 무채색 계열).
- [x] **당근 오렌지 `#FF7A2F`는 말하기와 당근에만** — 받아쓰기 확인 0곳, 쉐도잉 따라 말하기 마이크 2개, 온보딩 `바로 1분 말하기` 당근 버튼 1개 + 약속 구멍의 당근(`carrot.png`). 교정 받기·저장하고 시작은 잉크 버튼.
- [x] **글꼴** — 영어 `Lexend`(500/600/700/800), 큰 한글 제목 `Black Han Sans`(400, `font-synthesis:none`), 본문 `Noto Sans KR`(500/700/800/900), 로고 `Bricolage Grotesque` 800, 날짜 도장 `Caveat Brush` 400(앱 `redesign.css` `.v2stamp`/`.onb-date`와 같은 글꼴). 모두 로드 확인.
- [x] **카드** — 1.2~1.5px 잉크 선, 모서리 10~18px. `box-shadow` 0건. 그라데이션은 라임 형광펜(`mark.dhl`, 온보딩 `.hl`) 1종뿐(앱 `redesign.css`와 같은 기법).
- [x] **시그니처** — 당근 모양 말하기 버튼(`바로 1분 말하기`, 화살표 없음)·한쪽 접힌 토끼 귀(로고 `o`)·당근 꽂히는 구멍 7개(이번 주 약속)·반쯤 감긴 눈(`full1.png`) 4개 모두 있음. 쉐도잉 따라 말하기는 당근 원형 마이크.
- [x] **문구** — 반말, `님`·`Hot Topic` 없음. 앱 이름 `TalkyGrow`(로고), `Today's Topic` 같은 앱 라벨은 쓰지 않음(이 화면들에 없음).
- [x] **기존 기능 1:1** — 받아쓰기 확인의 재생·탐색·속도·편집·번역·다시 말하기·교정 받기·교정 없이 저장, 쉐도잉의 전체 듣기·속도·문장별 듣기/반복/따라 말하기/심기, 온보딩의 시작·로그인·레벨/목표 선택·시험 점수 접힘·저장/건너뛰기가 모두 기존 컨트롤에 매핑됨. 새 기능·새 스타일 로직 없음.

## 검수 결과 (Playwright Chromium, 2026-12-31)

| 항목 | `dictation-shadowing` | `onboarding` |
| --- | --- | --- |
| `390×844` DSF 2, `full_page=True` PNG | `780×3820` (아트보드 390×1910 CSS px) | `780×3760` (아트보드 390×1880 CSS px) |
| `390×844` `scrollWidth - innerWidth` | `0` | `0` |
| `360×740` `scrollWidth - innerWidth` | `0` (아트보드 360×2001) | `0` (아트보드 360×1882) |
| 360에서 아트보드 밖으로 나간 요소 / 칸을 넘은 글자 | 0 / 0 | 0 / 0 |
| 콘솔 오류 | 0 | 0 |
| 이미지 로드 | `../assets/carrot.png` 4개 OK | `../assets/full1.png`, `../assets/carrot.png` OK |
| 파랑(코발트) 색 | 0 | 0 |
| `box-shadow` | 0 | 0 |
| 그라데이션 | 라임 형광펜 1종 | 라임 형광펜 1종 |
| 금지 문구(`님`, `Hot Topic`) | 0 | 0 |

- 글꼴 로드: `dictation-shadowing` — Black Han Sans 400, Lexend 500/700/800, Noto Sans KR 500/700/800/900. `onboarding` — Black Han Sans 400, Bricolage Grotesque 800, Caveat Brush 400, Lexend 800, Noto Sans KR 500/700/800/900.
- 스크린샷을 눈으로 검수(390 전체 + 4구간 확대, 360 전체): 글자 겹침·잘림 없음, 폰트 폴백 없음, 코발트 잔재 없음, 그림자 없음.
- 고친 뒤 반영한 것: 쉐도잉 카드 제목을 앱 실제 문구(`어려운 문장만 골라 따라 말해 봐`)로 바꾸고 진행 알약을 아래 줄로 내려 360에서도 한 줄에 들어가게 함. 받아쓰기 재생 바에 `내 말 들어보기` 라벨을 추가하고 파형 높이를 줄여 라벨과 겹치지 않게 함.
