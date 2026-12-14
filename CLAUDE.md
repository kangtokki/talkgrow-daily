# TalkGrow Daily

매일 랜덤 질문 하나에 영어로 1분 또는 3분 말하고 녹음하는 스피킹 습관 앱이다. 연습한 날마다 당근을 받아 토끼가 Baby Bunny에서 Golden Rabbit까지 자란다.

- 운영자: EJ (영어 회화 모임 TalkyGrow 운영. 슬로건 "Talk More, Grow More.")
- 사용자: 영어 회화와 오픽을 준비하는 한국인 직장인. 1단계는 본인, 2단계는 TalkGrow 멤버 약 100명
- 배포: GitHub Pages, https://kangtokki.github.io/talkgrow-daily/
- 저장소: https://github.com/kangtokki/talkgrow-daily (main 브랜치 루트가 그대로 배포된다)

## 파일 구조

| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체. HTML, CSS, JS가 한 파일에 있다 (빌드 없음) |
| `questions.js` | 질문 목록. `window.QUESTIONS = { "카테고리": ["질문", ...] }` |
| `sw.js` | 오프라인 캐시용 서비스 워커. 맨 위 `VERSION` 문자열이 캐시 이름 |
| `manifest.webmanifest` | 홈 화면 설치 정보 (이름, 색, 아이콘) |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | 앱 아이콘 |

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

- **빌드 도구를 넣지 않는다.** React, npm, 번들러 없이 순수 HTML/CSS/JS를 유지한다. 외부 라이브러리는 CDN 링크로만 쓴다. 지금은 폰트뿐이다: Pretendard(본문, 한국어), Google Fonts의 Archivo Black(영어 대문자 제목), Fredoka(TalkyGrow 로고 글자).
- **배포 전에 `sw.js`의 `VERSION`을 올린다.** 예: `tgdaily-v6` → `tgdaily-v7`. 안 올리면 설치된 폰에서 예전 화면이 계속 보인다.
- **저장 데이터 호환을 지킨다.**
  - localStorage 키는 `tgdaily-v1`이다. 질문 순서, 오늘의 질문, 답변 시간, 목소리 설정이 들어 있다.
  - IndexedDB는 DB `tgdaily`, store `sessions`다.
  - 세션 형식: `{id, date:'YYYY-MM-DD', ts, qid, c, q, mode:60|180, takes:[{blob, mime, secs, text, ts}]}`
  - 이 이름이나 형식을 바꾸면 기존 기록, 연속 기록, 당근이 사라진다. 바꿔야 하면 기존 데이터를 변환하는 코드를 같이 넣는다.
- **날짜는 로컬 날짜를 쓴다.** `key(new Date())` 함수를 쓰고, `toISOString()`은 쓰지 않는다. UTC로 바뀌어 한국 시간 오전 9시 전 기록이 전날로 잡힌다.
- **화면 문구는 한국어, 질문과 영어 예문은 미국 영어로 쓴다.** 읽어주기는 `sayUS()`를 쓴다. en-US 목소리만 고르고, 사용자가 여자/남자 목소리를 선택할 수 있다.
- **사용자나 받아쓰기에서 온 텍스트는 `textContent`로 넣는다.** `innerHTML`에 넣지 않는다.
- **질문 추가는 `questions.js`만 고친다.** 기존 질문 순서를 바꾸면 "이미 나온 질문" 기록이 어긋나므로, 새 질문은 카테고리 끝에 붙인다.
- **디자인 토큰은 `:root` 변수를 쓴다.** 라이트와 다크 모드 둘 다 `light-dark()`로 정의되어 있다.
- **브랜드는 TalkyGrow 모임 정체성을 따른다.** 원본은 운영자의 모임 로고와 스피치 콘테스트 포스터다.
  - 로고: 분홍 `--talky`(Talky) + 초록 `--grow`(Grow), 올리브 선 `--olive`, 연두 라디오 그림(`#radio` 심볼, 듣기 버튼과 푸터)
  - 포스터: 코발트 블루 `--blue`(홈 히어로, 녹음 화면, 완료 카드), 머스터드 `--sun`(주 버튼, 스티커, 띠), 토마토 `--tomato`(스티커 글자), 초록 패치 `--patch`(카테고리 칩)
  - 굵은 테두리 `--edge`와 딱딱한 그림자 `--sh`(4px 4px 0)를 카드와 버튼에 쓴다
  - 영어 대문자 제목은 `.en` 클래스(Archivo Black). 한국어가 섞이는 글자에는 쓰지 않는다 (한글이 다른 폰트로 바뀌어 어색해짐)
  - 별 모양 스티커는 `.burst` + `#burst` 심볼, 흐르는 글자 띠는 `.band`
  - 당근 색 `--carrot`은 당근 그림에만 쓴다
- **토끼 그림은 `bunny(stageIndex, {carrot})` 함수가 SVG로 그린다.** 흰 토끼 옆모습이고, 외곽선 층과 흰색 채움 층을 겹쳐 그린다. 볼터치, 리본, 큰 눈 같은 유치한 장식은 넣지 않는다 (운영자 요청).

## 핵심 로직 위치 (index.html 스크립트)

- **`STAGES`**: 성장 단계와 단계별 필요한 당근 수 (0, 3, 7, 15, 30, 100개)
- **`carrotsTotal()`**: 연습한 날 하루당 당근 1개, 그날 3분 답변이 있으면 2개
- **`streakInfo()`**: 현재 연속 일수, 최고 연속, 총 연습일
- **`STREAK_MSG`**: N일 연속 메시지
- **흐름**: `startFlow()` → `prep()`(15초 생각) → `record()`(MediaRecorder 녹음과 받아쓰기) → `finish()` → `openDone()`
- **받아쓰기**: 브라우저 SpeechRecognition(en-US)을 쓴다. 안드로이드 Chrome에서는 잘 되고, 아이폰은 안 될 수 있다. 안 되면 사용자가 직접 입력한다.
- **피드백**: `coach()`가 받아쓰기 글자를 기기 안에서 규칙으로 분석한다 (말한 양, 군말, 표현 다양성, 연결어, 자주 틀리는 문법 `FIXES`, 재도전 미션). `renderCoach()`가 완료 화면에 그린다. 더 자세한 피드백은 프롬프트를 복사해 Claude에 붙여넣는다 (`#copyFb`)

## 테스트 체크리스트

수정 후 최소한 아래를 확인한다.

1. 홈 화면이 콘솔 오류 없이 뜨는가
2. 녹음 시작 → 15초 → 녹음 → 끝내기 → 완료 화면이 나오는가
3. 완료 화면에서 재생, 스크립트, 코치 피드백, 피드백 복사가 되는가
4. 캘린더 O 표시, N일 연속, 당근 수, 토끼 단계가 맞게 바뀌는가
5. 폭 360px 폰 화면에서 가로 스크롤이 생기지 않는가
6. 다크 모드에서 글자가 잘 보이는가

Playwright가 있으면 `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream` 옵션으로 가짜 마이크를 써서 녹음 흐름까지 자동 테스트할 수 있다.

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
  - 토끼 꾸미기 아이템
  - 유료 질문팩 (오픽 IH-AL, 비즈니스, 여행)
  - 실제 결제는 2단계 서버가 생긴 뒤에 붙인다. 그 전에는 결제가 되는 것처럼 보이는 UI를 만들지 않는다.
