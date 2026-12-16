# TalkGrow Daily

매일 랜덤 질문 하나에 영어로 1분 또는 3분 말하고 녹음하는 스피킹 습관 앱이다. 연습한 날마다 당근을 받아 토끼가 Lv.1 Rookie에서 Lv.10 Golden Mic까지 자란다. 연속 보너스, 방패, 당근 샵, 표현 카드로 매일 오게 만든다 (스피치 무대 콘셉트. 아기 버니 같은 유치한 이름은 쓰지 않는다, 운영자 요청).

- 운영자: EJ (영어 회화 모임 TalkyGrow 운영. 슬로건 "Talk More, Grow More.")
- 사용자: 영어 회화와 오픽을 준비하는 한국인 직장인. 1단계는 본인, 2단계는 TalkGrow 멤버 약 100명
- 배포: GitHub Pages, https://kangtokki.github.io/talkgrow-daily/
- 저장소: https://github.com/kangtokki/talkgrow-daily (main 브랜치 루트가 그대로 배포된다)

## 파일 구조

| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체. HTML, CSS, JS가 한 파일에 있다 (빌드 없음) |
| `questions.js` | 질문 목록 `window.QUESTIONS`, 샵에서 여는 질문팩 `window.PACKS`, 힌트 키워드 `window.HINTS`, 사진 일기 도움 질문 `window.PHOTO_PROMPTS`, 시즌 이벤트 질문 `window.EVENTS`(질문팩 뒤에 붙어 번호가 안 바뀐다) |
| `items.js` | 당근 샵 아이템 `window.ITEMS` (모자, 안경, 목도리, 장갑, 소품, 펫, 방석, 배경, 스킨)와 학습 아이템 `window.LEARN`. 몸에 입는 칸(모자·안경·목도리·장갑·소품)은 `img` 그림이 있어야 입힌다(없으면 "준비 중"). 배경은 `scene`이면 CSS 장면. 예전 SVG 옷은 `retired`로 남아 있다(id 보존) |
| `costumes.js` | 코스튬 세트 21종 `window.COSTUMES` `{id, file, name, desc, price, limited, month, group, parts:{hat,outfit,prop}}`. 단품 id는 `<세트>:hat|outfit|prop`, 세트 가격 = 안 가진 단품 합 × 0.9 (파일 머리말 참고). `group:'sport'`는 샵에서 스포츠 묶음 |
| `assets/rabbit/` | 토끼 이미지. `base.webp` 기본 토끼, `cos-*.webp` 코스튬 세트 (높이 900px, 배경 투명). 단품 그림은 `parts/<세트>-<hat|outfit|prop>.webp` (생기면 costumes.js `ready:true`). `raw/`는 원본이라 커밋하지 않는다 |
| `assets/voice/` | 미리 만든 읽어주기 MP3 `f/`, `m/`과 `index.json` (`tools/make-voice.mjs`가 만든다. 없으면 앱이 다음 방법으로 읽는다) |
| `tools/` | 운영자용 Node 도구. `make-voice.mjs` (Kokoro로 MP3 생성). 앱에는 빌드 도구가 없고 이 폴더만 npm을 쓴다 |
| `tests/coach-samples.txt` | 코치 "끝나지 않은 문장" 검사 샘플. `?debug=1`에서 `tgDebug.coachSamples()` |
| `cards.js` | 표현 카드 60장 `window.CARDS`, 테마 `window.CARD_SETS` |
| `sw.js` | 오프라인 캐시용 서비스 워커. 맨 위 `VERSION` 문자열이 캐시 이름. 목소리 MP3는 따로 `tgdaily-voice` 캐시(버전을 올려도 안 지운다, Range 요청은 206) |
| `manifest.webmanifest` | 홈 화면 설치 정보 (이름, 색, 아이콘) |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | 앱 아이콘 |
| `logo-full.png`, `logo-wordmark.png`, `logo-tagline.png` | 모임 로고 이미지. 전체 로고(헤더 왼쪽 위), 워드마크(Plus 카드), 슬로건(지금은 화면에서 안 씀, 예비) |
| `docs/` | 기획서(`next-update-plan.md`), 수정 요청(`update-request-02.md`, `03`, `04`). 캐릭터 참고 시안(`docs/rabbit-3d/` 등, `reference/`)은 `.gitignore`에 있다 |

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
  - localStorage 키는 `tgdaily-v1`이다. 질문 순서, 오늘의 질문, 답변 시간, 목소리 설정, 그리고 보상 필드 `wallet`(쓴 당근, 보너스), `shop`(보유·착용 아이템과 코스튬 단품, 방패, 방패로 지킨 날, 질문팩, 힌트·질문권), `claimed`(받은 마일스톤 — 장기 보상은 `'L7'`처럼, 주간, 세트, `perfectWeeks`, `dex`, `events`), `cards`(모은 카드, 받을 카드), 장기 보상 `titles`, `stamps`(`{'2026-12':'gold'}`), `themes`, `theme`, `coupons`, 화면 설정 `ui.calView`가 들어 있다. 새 필드는 `normSt()`가 기본값을 채운다.
  - 한 번만 도는 변환: `migrate03`(SVG 옷 환불), `migrate04`(통째로 산 코스튬 → 그 세트의 단품 모두, 입던 코스튬 → 단품 모두 착용, `equipped.costume`은 비움), `st.longInit`(처음 열 때 지난 기록으로 넘은 장기 마일스톤을 한 번에 주고 "지난 기록으로 받은 보상" 카드).
  - 아이템·카드·질문팩 id와 질문 순서를 바꾸지 않는다. 새 것은 끝에 붙인다.
  - IndexedDB는 DB `tgdaily`, store `sessions`다.
  - 세션 형식: `{id, date:'YYYY-MM-DD', ts, qid, c, q, mode:60|180, takes:[{blob, mime, secs, text, segments, ts}]}`. 사진 일기는 `kind:'photo', photo(Blob), prompts:[3], c/q:'Photo Journal', qid:null`. `mode`는 답변 시간이라 사진 여부는 `kind`로 구분한다
  - 이 이름이나 형식을 바꾸면 기존 기록, 연속 기록, 당근이 사라진다. 바꿔야 하면 기존 데이터를 변환하는 코드를 같이 넣는다.
- **날짜는 로컬 날짜를 쓴다.** `key(new Date())` 함수를 쓰고, `toISOString()`은 쓰지 않는다. UTC로 바뀌어 한국 시간 오전 9시 전 기록이 전날로 잡힌다.
- **화면 문구는 한국어, 질문과 영어 예문은 미국 영어로 쓴다.** 읽어주기는 `sayUS()`를 쓴다. en-US 목소리만 고르고, 사용자가 여자/남자 목소리를 선택할 수 있다.
- **사용자나 받아쓰기에서 온 텍스트는 `textContent`로 넣는다.** `innerHTML`에 넣지 않는다.
- **질문 추가는 `questions.js`만 고친다.** 기존 질문 순서를 바꾸면 "이미 나온 질문" 기록이 어긋나므로, 새 질문은 카테고리 끝에 붙인다.
- **디자인 토큰은 `:root` 변수를 쓴다.** 라이트와 다크 모드 둘 다 `light-dark()`로 정의되어 있다.
- **브랜드는 TalkyGrow 모임 정체성을 따른다.** 원본은 운영자의 모임 로고와 스피치 콘테스트 포스터다.
  - 로고: TalkyGrow 글자는 폰트로 흉내 내지 말고 로고 이미지를 쓴다 (운영자 요청). 헤더 왼쪽 위는 `logo-full.png` (`--lh`: PC 92px, 태블릿 76px, 폰 60px, 헤더 위아래 12px). 흰 배경 PNG라 밝은 모드는 `mix-blend-mode:multiply`로 배경에 녹이고, 다크 모드는 크림색 둥근 타일 위에 올린다. 색은 분홍 `--talky`, 초록 `--grow`, 올리브 `--olive`. 연두 라디오 그림(`#radio` 심볼, 듣기 버튼과 푸터)
  - 포스터: 코발트 블루 `--blue`(오늘의 질문 카드, 녹음 화면, 완료 카드), 머스터드 `--sun`(주 버튼, 스티커, 수평 띠). 토마토 `--tomato`는 경고(연습 필요, 녹음 끝 10초, 밤 9시 이후 위험 배너)에만
  - 색은 역할 하나씩: 코발트 `--blue` 메인(주요 버튼, 선택 상태), 머스터드 `--sun` 보상 포인트(화면당 1~2곳), 당근 오렌지는 당근에만, 분홍·초록은 로고에만. 나머지는 중립색
  - 딱딱한 그림자 `--sh`(4px 4px 0)는 주 버튼(`.btn.pri`)과 히어로 카드(오늘의 질문 `.qhero`, 완료 `.cele`)에만. 일반 카드(내 토끼, 연속 등)는 1.5px `--line` 테두리, 그림자 없음
  - **당근과 연속을 섞지 않는다.** 당근은 돈: 항상 "당근 N개" 또는 "🥕 N", 주황 동전 칩. 연속은 날짜: 항상 "N일 연속" 또는 "🔥 N일", 진한 잉크 칩. 단위 없는 숫자만 쓰지 않는다. 아이콘은 SVG가 아니라 🥕 🔥 이모지 (`flameSvg(n)`은 불꽃 단계에 따라 크기·색 필터를 바꾼 🔥를 돌려준다)
  - 이모지 글꼴은 `.emo` 클래스 (`"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"`)
  - 별 스티커는 화면당 1개. 모서리는 카드 20px, 버튼 14px, 칩 999px
  - 영어 대문자 제목은 `.en` 클래스
  - 별 모양 스티커는 `.burst` + `#burst` 심볼, 슬로건 띠는 `.band` (수평, 화면 끝까지, 움직이지 않음. 폭에 따라 폰 1문구, 태블릿 2문구, PC 3문구)
- **탭 3개와 주소**: 헤더는 한 줄 grid `[로고] [탭] [🔥 연속 · 🥕 당근 · 날짜]`, 높이 = 로고 + 위아래 12px. 탭은 오늘 `#today`(`#vToday`), 샵 `#shop`(`#vShop`), 기록 `#records`(`#vRec`). `go(tab, anchor)`로 옮기고 `route()`가 주소를 읽는다. 예전 주소 `#dex #secCal #secHist #secRoad #top`도 맞는 탭으로 연다 (`ROUTES`). PC는 위 탭(밑줄 3px), 폰(~719px)은 아래 탭바. 1100px부터 헤더도 320px 첫 열이라 첫 탭이 가운데 열 왼쪽 선과 맞는다
- **오늘 탭 레이아웃**: 위험 배너(PC 48px 한 줄) → 질문/사진 일기 전환 `.pmode` → 오늘의 질문 `.qhero`(`#qq` 질문 UI 또는 `#pj` 사진 고르기) → `.cols` grid 하나에 `#pastGot`(처음 한 번), `#rabbitCard`, `#streakCard`(다음 목표 `#sgoal`, 주간 점 7칸 `#wkm`, 시즌 이벤트 `#evt`, 방패), `#homeCal`, `#homeHist` → `.lower` 성장 로드맵, Plus. 폰 1열(연속 → 토끼 → 캘린더 → 기록), 720px 2열(캘린더·기록은 한 줄 전체), 1100px 3열(1fr 1fr 1.2fr, 기록은 한 줄 전체 3칸)
- **카드 정렬 (수정 요청 04 9장)**: 홈 카드 3개는 `.hcard` 같은 틀. 제목 줄 `.ctl` 28px, 큰 숫자 줄 `.hbig` 44px, 맨 아래 `.cfoot`은 `margin-top:auto`. 캘린더 칸 `.d`는 높이 고정 40px(기록 탭 PC 48px), 원은 `::before`/`::after`로 그린다
- **기록 탭 (13장)**: `.rgrid` PC는 왼쪽 440px 캘린더 카드 `.rcal`(일·주·월 `.cvseg`, `st.ui.calView`), 오른쪽 선택한 날 `#secDay`와 목록 `#secHist`. 태블릿 캘린더 위(최대 560), 폰 캘린더 → 상세 → 목록. 그 아래 사진 일기, 도장 책 `#secStamp`, 수집 도감 `#secBook`, 카드 도감 `#secDex`. 날짜 선택 `pickDay(k)`(미래 안 됨, 처음은 오늘 또는 최근 연습한 날 `recDefault()`), 상세 `dayDetail(el,k,nav)`는 왼쪽 질문 말풍선(토끼 아바타, 영어 카테고리, 🔊, 사진) + 오른쪽 답변 말풍선(미니 플레이어, 받아쓰기, 코치 요약 칩) + 자세히 보기(`openDone`). 주 보기 `renderWeekView()`는 월요일 시작, 그 달 첫 월요일이 든 주가 1주차. 목록은 같은 날 묶음 `.hgrp`, 휴지통은 카드 안 오른쪽 위 32px
- **완료 화면 (13.5)**: 위층 `.dup`(축하 `#cele` + 질문·재생·테이크), 아래층 `.dpanes` 스크립트 | 코치 같은 높이(`max-height:min(70vh,640px)`, 스크립트 통계는 sticky), 맨 아래 `.acts` 한 줄. 폰은 `.dtabs` 탭(처음 코치), 코치 항목을 누르면 스크립트 탭으로 넘어가 문장이 깜빡인다(`flashSentence`)
- **내 토끼 카드**: 흰 카드, 토끼(카드 폭 70%, 크림 원 배경), 레벨 칩 하나(이름 + Lv), 진행 바와 한 줄, 옷장·샵 버튼. 보유 당근은 헤더에만, 카드 도감은 기록 탭에만. 글씨는 20/15/13 세 가지
- **토끼 그림은 `rabbitView({level, costume, mood, outfit, still, badge, label, scene})` 함수 한 곳에서 이미지로 그린다** (수정 요청 03). 지금 입은 옷으로 그릴 때는 `myRabbit(level, opts)`. 종이공예 스타일 흰 토끼 `assets/rabbit/base.webp`. 코스튬 옷 단품(`equipped.outfit`)이 `ready`면 "옷만 입은 토끼" 그림 + 모자·소품 단품을 겹치고, 단품 그림이 없는 세트는 세트 그림 `cos-*.webp` 하나로 그린다. `scene:true`면 `sceneBg()` 배경 장면(하늘, 땅, 이모지 장식 `SCENE_DECO`, 발밑 그림자)까지 그린다(내 토끼 카드, 샵 미리보기). 레벨이 오르면 Lv.1 80% → Lv.10 100%로 커지고(`--rs`), Lv.10은 금빛(`GOLD` filter, 코스튬이면 금빛 그림자). 스킨(털 색)은 기본 토끼에만 `SKIN` filter. 다른 캐릭터(몰랑이, 미피 등)와 닮게 만들지 않는다.
  - **상황 말풍선** `MOOD`: 이미지 얼굴은 안 바뀌니 머리 옆 이모지로. 녹음 🎧, 당근 받음 🥕, 레벨업 ✨, 밤 9시 이후 💤, 연속 끊김 💧 (`homeMood()`)
  - **`ANCHORS`**: 이모지 아이템이 붙는 자리 `{x, y, size, rotate}` (토끼 이미지 상자 기준 %, size는 이미지 높이 대비 %). 캐릭터 이미지를 바꾸면 이 숫자만 새 그림에 맞춘다. 레이어(아래부터): 배경 → 방석 → 펫 → 토끼 → 목도리 → 장갑 → 안경 → 모자 → 소품. 코스튬을 입으면 모자·안경·목도리·장갑은 숨기고 펫·방석·배경·소품은 보인다
  - **움직임** (CSS, `prefers-reduced-motion`이면 끔, `.still`이면 끔): 숨쉬기 `rvbreathe`(scaleY 1.015, 3초, 발밑 기준), 누르면 좌우 흔들기 `bunnyWave()`(±4°, 0.6초), 당근을 받거나 사면 점프 `bunnyJump()`, 펫 통통. `@keyframes` 이름이 겹치면 나중 것이 이긴다
  - 어두운 모드에서는 토끼 뒤에 밝은 크림색 원을 둔다 (흰 토끼가 묻히지 않게)

## 핵심 로직 위치 (index.html 스크립트)

- **`STAGES`**: 10레벨과 필요한 누적 당근 (0, 5, 12, 25, 45, 70, 100, 140, 190, 250), 해금 내용 `un`. 250 이후 100개마다 별 (`starsOf`)
- **`econ()`**: 당근 장부. 저장하지 않고 세션 기록에서 매번 계산한다. 하루 기본(1분 +1, 3분 +2) + 연속 보너스(`streakBonus`) + 재도전 +1은 그날 한 번만. 연속 마일스톤 당근(`MILE_CARROT`), 주간 미션(월~일 5일, +10), `st.wallet.bonus`를 더한다. `xp`(누적, 레벨용, 안 줄어듦)와 `wallet`(누적 − 쓴 당근)을 돌려준다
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
- **흐름**: `startFlow()` → `prep()`(15초 생각) → `record()`(MediaRecorder 녹음과 받아쓰기) → `finish()` → (마일스톤이면 `celebrate()`) → `openDone()`. 사진 일기 모드(`pmode==='p'`)는 사진이 없으면 고르기부터, `shrinkPhoto`가 긴 변 1080px webp로 줄인다
- **받아쓰기**: 브라우저 SpeechRecognition(en-US)을 쓴다. 녹음하는 동안에는 화면에 보여 주지 않는다 (말하는 데 집중, 운영자 요청). 끝나면 완료 화면 스크립트 칸에 보여 주고, 칸은 내용 길이만큼 늘어난다(`fitTx`). 안드로이드 Chrome에서는 잘 되고, 아이폰은 안 될 수 있다. 안 되면 사용자가 직접 입력한다.
- **마이크**: `getMic()`이 한 번 연 마이크를 다시 쓴다. 녹음마다 새로 요청하면 "허용"을 매번 묻기 때문이다. 페이지를 닫을 때, 녹음 중이 아닌데 60초 넘게 다른 화면에 있을 때, 오른쪽 아래 🎙(`#micOn`)을 누를 때 끈다. 허용 전이면 처음 한 번 브라우저별 안내 `openMicGuide()`(`MIC_GUIDE`, 푸터 "마이크 허용 방법")
- **읽어주기 순서 `sayUS()`**: ① 미리 만든 MP3 (`assets/voice/index.json`의 `vhash(문장)`) ② 사용자가 켠 Kokoro(⚙ "더 자연스러운 목소리 받기", CDN `kokoro-js`, WASM q8 약 90MB, af_heart/am_michael) ③ 브라우저 목소리. MP3는 운영자가 `cd tools && npm install && node make-voice.mjs`로 만든다(Node 필요)
- **브라우저 목소리**: `voiceFor(g)`가 고른다. 순서: 직접 고른 목소리(`st.voiceName`, ⚙ `openVoicePicker()`) → 원하는 성별(`MALE`/`FEMALE` 이름 목록, `sexOf()`)에서 음질 점수 `vq()`가 가장 좋은 것 → 남자 목소리가 없으면 가장 좋은 목소리를 pitch 0.75로 (처음 한 번 안내, `st.lowVoiceNoted`). 효과음 음성만 `BADV`로 빼고, Fred·Reed·Eddy 같은 예전 음성은 점수만 낮다 (예전에는 이걸 다 빼서 남자 버튼이 여자 목소리로 나왔다). 목록은 `voiceschanged`와 버튼 누를 때마다 다시 읽는다
- **기록 삭제**: 지난 기록 옆 휴지통 버튼 → `delSession()` → `idb.del()`
- **피드백**: `coach()`가 받아쓰기 글자를 기기 안에서 규칙으로 분석한다 (말한 양, 군말, 표현 다양성, 연결어, 끝나지 않은 문장 `checkSentences()`(받아쓰기 구간 `segments`로 문장을 나누고 CDN compromise로 주어·동사 확인, 스크립트에 물결 밑줄), 자주 틀리는 문법 `FIXES`, 구어체 `CASUAL`과 줄임말 `CONTR`, 재도전 미션). `polish()`가 고친 표현을 모두 반영한 "다듬은 버전"을 만든다. `renderCoach()`가 완료 화면에 그린다. 더 자세한 피드백은 프롬프트를 복사해 아무 AI 채팅에나 붙여넣는다 (`#copyFb`). 멤버들이 Claude를 쓰지 않으므로 특정 AI 서비스 링크나 이름을 버튼에 넣지 않는다 (운영자 요청)

## 테스트 체크리스트

수정 후 최소한 아래를 확인한다.

1. 홈 화면이 콘솔 오류 없이 뜨는가
2. 녹음 시작 → 15초 → 녹음 → 끝내기 → 완료 화면이 나오는가
3. 완료 화면에서 재생, 스크립트, 코치 피드백, 피드백 복사가 되는가
4. 캘린더 O 표시, N일 연속, 당근 수, 토끼 단계(크기, 말풍선)가 맞게 바뀌는가. 오늘 안 했으면 남은 시간이 배너·칩·연속 카드에 보이는가
5. 폭 360px 폰 화면에서 가로 스크롤이 생기지 않는가 (오늘, 샵, 기록 탭 모두). PC 1440px에서 로고·탭·칩이 세로 가운데에 맞는가
6. 다크 모드에서 글자가 잘 보이는가
7. 연속, 방패, 샵, 카드가 바뀐 경우: `?debug=1` 테스트 모드에서 확인한다. 샵은 코스튬 세트·단품과 이모지 아이템의 사기·입기·벗기·입어보기, 새로고침 뒤 유지, 예전에 산 아이템이 그대로인지(SVG 옷은 한 번만 환불, 통째 코스튬은 단품으로 한 번만 변환). 장기 보상은 마일스톤 축하, 방패, 도장 책, 수집 도감
9. 기록 탭: 일·주·월 전환과 저장, 날짜 누르면 상세가 바뀌는지, 미래 날짜는 못 누르는지. 완료 화면 스크립트 | 코치 높이, 폰 탭
10. 사진 일기: 사진 고르기 → 녹음 → 캘린더 썸네일, 기록 탭 사진 모음
8. 읽어주기: 여자/남자 버튼이 다른 목소리로 읽는가, ⚙에서 고른 목소리가 쓰이는가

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

## 다음 업데이트 기획

보상 체계(연속 보너스, 10레벨, 방패, 당근 샵, 표현 카드), PC 반응형 레이아웃, 폰트 통일, 토끼 리디자인 계획은 `docs/next-update-plan.md`에 있다. 1~7단계는 구현을 마쳤다 (2026-12). 8단계(로그인, 클라우드, 구독)는 서버가 생긴 뒤에 한다.

`docs/update-request-02.md`(헤더 로고, 탭 3개, 오늘의 질문 히어로, 내 토끼 카드, 당근·연속 구분, 이모지 샵, 토끼 움직임)도 모두 반영했다 (2026-12-15). 

`docs/update-request-03.md`(새 토끼 이미지, 코스튬 15종, 영어 카테고리, 불꽃 남은 시간, 띠 고정, 남녀 목소리)도 모두 반영했다 (2026-12-16).

`docs/update-request-04.md`(로고, 카드 정렬, 주간 개근, 배경 장면, 아이템 어울림, 마이크 한 번, 자연스러운 목소리, 끝나지 않은 문장, 사진 일기, 코스튬 단품·세트와 스포츠 6종, 기록 탭, 장기 보상)도 모두 반영했다 (2026-12-16, v31~v42). 남은 운영자 몫: 단품·착용 아이템 그림(`parts/`, `items.js img`), 목소리 MP3 생성, 시즌 이벤트 코스튬 그림(`EVENT_COS`), 친구 기능은 2단계 로드맵(`next-update-plan.md` 10).
