# TalkyGrow 리디자인 v2 인수인계

2026-12-31 기준. 은진님이 고른 D안(매거진·스프링 노트)의 기준 문서다. 색과 글꼴은 `CLAUDE.md`의 예전 디자인 규칙(코발트, Pretendard 하나, 로고 이미지)보다 **이 문서가 우선한다**. 저장 데이터, ID, 로직 규칙은 `CLAUDE.md`를 그대로 따른다.

## 지금 누가 무엇을 하나

| 영역 | 담당 | 상태 |
| --- | --- | --- |
| `index.html`, `redesign.css`, `sw.js`, `assets/v2/` | Claude (리디자인 작업) | **작업 중. 다른 에이전트는 고치지 않는다** |
| `docs/redesign-v2/` 시안 | Claude | 올림 |
| 새 화면 시안, 아이디어 | 다른 UI 에이전트 | `docs/redesign-v2/proposals/`에 파일로 올린다 |
| `main` | QA 자동 루프 | 리디자인을 넣지 않는다. 라이브 앱이 바로 바뀐다 |

코드를 꼭 고쳐야 하면 `redesign-v2`에서 새 브랜치(`redesign-v2-<이름>`)를 파서 PR로 보낸다. `main`과 `redesign-v2`에 직접 push하지 않는다.

## 파일

- `screens/*.png`: 화면 이미지(2배 크기). 먼저 이것을 본다
- `screens/*.html`: 같은 화면의 HTML. 정확한 크기, 색, 간격은 여기서 읽는다. 시안이라 앱 기능은 없다
- `assets/`: 그림. 토키 표정 4단계 `face1~4.png`, 전신 `full1.png`·`full4.png`, SeeReal 상자 `cereal.png`, 그릇 `bowl.png`, 당근, 채찍. `member-*.png`는 저해상도 임시본이라 앱에 쓰지 않는다

| 번호 | 화면 | 앱 위치 |
| --- | --- | --- |
| 01 | 홈(오늘 아직) | `#vToday` |
| 02 | 오늘 스터디 펼침 | `#homeChk` |
| 03 | WARM UP | `#session.thinking` |
| 04 | ON AIR | `#session` |
| 05 | 저장 완료 | `#saved` |
| 06 | 홈(오늘 완료) | `#todayDone` |
| 07 | 당근밭 | `#vWords` |
| 08 | 피드 데일리 퀘스트 | `#vFeed`, `data-fd="quest"` |
| 09 | 피드 시리얼로그 | `#vFeed`, `data-fd="sr"` |
| 10 | 마이 | `#vMy` |
| 11 | 시그니처 정리 | 색, 버튼, 귀, 눈 |
| 12 | 토키 표정 4단계 | `EVA_SRC` 자리 |

## 디자인 규칙

| 이름 | 값 | 쓰는 곳 |
| --- | --- | --- |
| 귀 핑크 | `#F7CBD0`, 진한 것 `#F7A9B3` | 첫 페이지 종이, 켜진 탭 |
| 당근 | `#FF7A2F` | **말하기와 당근에만** |
| 잉크 | `#111827` | 글자, 선, 보조 버튼 |
| 밭 민트 | `#BFE0D3` | 기록 페이지, 당근밭 |
| 새싹 라임 | `#C4F075` | 완료, 형광펜 |
| 우유 | `#FFFDF6` | 카드 |

- 코발트는 쓰지 않는다
- 글꼴: 영어는 Lexend, 큰 한글 제목은 Black Han Sans, 본문은 앱에서 Pretendard(시안은 Noto Sans KR), 로고는 `assets/v2/logo.svg`(은진님 확정 A안: 귀가 `o`에 붙은 한 색 글자)
- 카드는 1.2~1.5px 잉크 선에 모서리 12~20px. 큰 그림자와 그라데이션은 쓰지 않는다
- 시그니처 4개: 당근 모양 말하기 버튼(화살표 없음), 한쪽 접힌 토끼 귀(로고의 o, 켜진 탭), 당근이 꽂히는 이번 주 구멍 7개, 반쯤 감긴 눈
- 토키는 늘 시크하다. 신나도 눈은 반쯤 감고 있다
- 스프링은 페이지가 바뀌는 곳에만 쓴다
- 문구는 반말. `님`, `Hot Topic`은 쓰지 않는다. 화면의 앱 이름은 `TalkyGrow`

## 건드리면 안 되는 것

- localStorage `tgdaily-v1`, IndexedDB `tgdaily`, 세션 필드, `kind:'seereal'`, 백업의 `app:'TalkyGrow Daily'`
- 요소 ID와 함수 이름, 질문과 아이템의 순서와 id
- `.sheet` 바로 아래의 `#secDay`, `#todayDone`, `#srNext`, `#srEntry`, `#secGarden`
- 확인: `tests/nocert-test.html` 18/18, 폭 360과 390에서 가로 넘침 0

## 앱에 적용한 방법

- `index.html`을 손으로 고치지 않는다. `tools/redesign-v2.py`가 색, 글꼴, 그림 경로를 바꾸고 `redesign.css`와 `redesign.js`를 연결한다
- `main`이 바뀌면: `git merge origin/main`에서 `index.html`은 main 것을 고른 뒤 `python3 tools/redesign-v2.py`를 돌린다
- `redesign.css`는 모양만, `redesign.js`는 새 요소(로고, 스터디 우표, 이번 주 구멍)만 그린다. 앱 데이터는 `window.TGV2`로 읽기만 한다
- 적용한 화면 이미지: `app/main-screens.png`, `app/new-screens-1.png`, `app/new-screens-2.png`

## 남은 일

- 코스튬: 줄무늬 파자마, 새틴 파자마는 끝. 다음은 은진님 확인을 받은 뒤 샤워가운, 한복, 회색 후드집업, 우주비행사, 바리스타(시안은 있음). 새 옷은 `costumes.js`에 `v2`, `colors`, `V(...)`를 쓰고 그림은 `assets/v2/cos/`에 730×900 틀로 넣는다. 그리는 도구는 `tools/costumes/`
- 로그인: 서버(`config.js`) 연결 뒤 실제 Apple·Google 로그인 확인. 그다음 자동 로그인 끄기, Face ID 잠금
- 수료증, 도장 책, 수집 도감, 주간 리포트, 스튜디오 퀴즈는 색과 글꼴만 바뀌었다. 화면별 확인이 남았다
- 실제 아이폰과 안드로이드에서 확인하지 않았다

## 샵 다음 할 일 (은진님 계획)

- 배경: 기본은 계정마다 무작위 한 색(`st.shop.stampBg`). 새 배경을 그려 샵에서 판다. 예전 배경 아이템(`bg-*`)은 새 그림체가 아니라 숨겨 뒀고 산 기록은 남아 있다
- 유학: 토키를 유럽으로 보내고 돌아오는 기능. 지금은 안내만 있다
- 코스튬: 옷 색은 옷마다 어울리는 색과 개수로 정한다(5색 고정 아님, 은진님)
- 코스튬은 모두 남녀공용으로 그린다. 프릴, 레이스처럼 한쪽 성별로 보이는 장식은 쓰지 않는다 (은진님)

## 출시 전 확인

- `SeeReal`은 같은 이름의 한국 앱이 있다. 은진님이 쓰기로 정했고, 유료 전에 변리사 확인이 필요하다
- 시안의 멤버 사진은 예시다. 상업적으로 쓰려면 동의가 필요하다
