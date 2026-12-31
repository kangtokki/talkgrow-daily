# 피드백(교정본) 화면 시안 — `feedback-correction`

D안(매거진·스프링 노트) 기준으로 **피드백(교정본)** 화면(`#done`, 1단계)을 다시 그린 제안 시안이다. 기능·ID·저장 데이터는 하나도 바꾸지 않고 **모양과 배치만** 제안한다.

- `feedback-correction.html` — 정적 시안(JS 없음). `../assets/face1.png` 상대 경로 사용, `screens/*.html`과 같은 방식(Google Fonts 링크 + `artboard` + 인라인 SVG).
- `feedback-correction.png` — Playwright Chromium `390×844` DSF 2, `full_page=True` 캡처 (`780×3638`).

## 시안 구성 → 기존 앱 ID·함수 매핑 (모두 무변경)

| 시안 요소 | 기존 DOM ID / 선택자 | 연결 함수·데이터 (기존 그대로) | 시각 제안 |
| --- | --- | --- | --- |
| 상단 스프링 코일 | (장식, 신규 DOM 없음) | `05-saved.html`의 코일 패턴 그대로 | `#done`에는 아직 없음 → 페이지 맨 위에 추가 제안 |
| 닫기 X | `#doneClose` | 닫기 핸들러 | 44×44 우유 버튼, 12px 모서리 |
| 제목 `Today's Topic` + 날짜 | `#doneT`, `#doneTLbl`, `#doneTSub`, `#doneDate` | 기존 헤더 | 중앙 정렬, Lexend 800 17px / 날짜 12px |
| 날짜 이동 `‹ ›` | `#doneNav`, `#donePrev`, `#doneNext` | 이전·다음 기록 이동 | 우유 2칸 버튼 그룹(44px) |
| 이날의 질문 | `#done .fq`, `#dq` | 기존 질문 펼침 | 핑크 종이 위에 `이날의 질문` 알약 + 질문 한 줄 |
| `원본 | 교정본` 탭 | `#fvTabs`, `#fvOrig`, `#fvCorr` (`data-fv="orig"/"corr"`, `role="tab"`, `aria-selected`) | `setFv()` | 폴더 탭: 켜진 `교정본`은 우유 카드와 이어지고, 꺼진 `원본`은 진한 귀 핑크 `#F7A9B3` |
| 교정본 카드·본문 | `#corrCard`, `#corrText` (`.tline`, `mark.dhl`) | `renderFixCore()`, `renderFixAI()`, `hlPaint()`, `hlMark()`, `corrWhyAssign()` | 바뀐 곳은 새싹 라임 `#C4F075` 형광펜(앱 `redesign.css`의 `linear-gradient` 하이라이트와 같은 기법) |
| 복사 | `#copyCorr` | `copyDoneText($('#corrText').textContent, …)` | 우유 36px 버튼 |
| 글자 수 | `#corrLen` | `"N단어 · N자"` | 12px, 왼쪽 |
| 형광펜 안내 | `#corrCard .corhint` | redesign-v2 문구 그대로 `형광펜 칠한 곳을 누르면 바뀐 이유가 보여` | 오른쪽, 12px |
| `번역 보기` 토글 | `#corrKoWrap`, `#corrKoToggle` (`aria-expanded`, `aria-controls="corrKo"`), `#corrKo`, `#corrKoText` | `setDoneKo('corr', …)` | 스위치형 알약(켜짐: 라임) + 핑크 번역 박스. 시안은 켜진 상태로 그림 |
| `고친 곳` 카드 | `#corrFixBox`, `#corrFixN`, `#corrFixList` | `renderCorrCompare(text)` → `corrFixItemsOf(ds, tk, cur)` (최대 4개) → `bfxList(items)` | 우유 카드, 머리말 `고친 곳` + `3곳 · 내 말 → 코치` |
| 고친 곳 각 항목 | `.bfx` `.bfxrow` `.bfm`(s) `.bfar`(→) `.bff` `mark.dhl`, `.bfxwhy`, `.bfxact` `button.fixseed` | `fixSeedRow(it)` → `toggleWord({id, en, ko, pos:'', kind:'교정', ex, src:'fix'})`, `gexBookmarked()`, `gexThen()` | 내 말(취소선) → 코치(라임 형광펜) 비교 + 한 줄 이유 + `+ 당근밭에 심기`(`aria-pressed`, 심은 것은 라임 `✓ 당근밭에 심음`) |
| `오늘 써 볼 표현` · 한 단계 올려 말하기 | `#levelUpCard` (`.lu-t` `한 단계 올려 말하기 · N개 표현`, `.lu-badge`, `.lu-row` `.lu-from`→`.lu-to`, `.lu-ko`, `.lu-ex` `mark.lu-hl`, `.lu-why`, `button.lu-add`) | `renderLevelUp(text)` → `levelUpTips(corr)` / AI `upgrades` / `levelProfile()`, `lvTierLabel()`; `lu-add` → `tryAddExpression({…, src:'phrase'})` + `gexBookmarked()` | 앱에서는 `details` 접힘이지만 시안은 **칩**으로 바로 보이게: 제목은 당근밭의 `오늘 써 볼 표현`, 라임 알약 `한 단계 올려 말하기 · 2개 표현`, 표현은 라임 칩, 각 `+ 당근밭에 심기` |
| 토키 캐릭터 | (장식) `../assets/face1.png` | `11-signature`의 반쯤 감긴 눈 | `오늘 써 볼 표현` 카드 오른쪽 위에서 훔쳐보는 얼굴 66px |
| 하단 액션 `교정본 확정` | `#confirmBar`, `#confirmBtn`, `#pastConfirmBtn` | 확정 전 `#confirmBtn`(`확정하고 저장`) → 확정 후 라벨 `확정된 교정본`(비활성), 지난 기록은 `#pastConfirmBtn`(`교정본 확정`) | brief에 맞춰 주 버튼 라벨을 `교정본 확정`으로 표기. 잉크 버튼 + 라임 체크 |
| 하단 액션 `쉐도잉` | `#shadowGo` | `openShadowSheet()` | 당근 `#FF7A2F` 버튼(말하기 동작), 헤드폰 아이콘 |
| (확정 후 2단계 — 시안 범위 밖) | `#doneStep2`, `#doneRewards`, `#shadowBtn`, `#retryBtn`, `#doneFinish`, `#doneAgainEdit`, `#cardSave` | 기존 그대로 | 손대지 않음 |
| (쉐도잉 시트 — 시안 범위 밖) | `#shadowSheet`, `#corrSay`, `#corrShad`, `#cakeRows` | 기존 그대로 | 손대지 않음 |

### 시안이 기존과 다른 점 (시각만)

1. 상단 스프링 코일(페이지 전환)과 핑크 종이 `#F7CBD0` 배경 — 앱 `redesign.css`가 이미 `#done`을 핑크로 칠하고 있어 그 위에 코일만 더했다.
2. `원본 | 교정본`을 폴더 탭으로, `번역`을 스위치형 `번역 보기` 알약으로 바꿨다.
3. `고친 곳`을 카드로 승격하고 한 줄 이유(`.bfxwhy`)와 `+ 당근밭에 심기`(`fixseed`)를 바로 보이게 했다(앱에 이미 있는 `corrFixBox` 그대로).
4. 접혀 있던 `levelUpCard`를 라임 칩으로 펼쳐 `오늘 써 볼 표현` 카드로 보여 준다. 담기는 데이터·심기 동작은 `lu-add`와 동일(`src:'phrase'`).
5. 하단 바는 `교정본 확정`(잉크) + `쉐도잉`(당근 오렌지). 정적 아트보드라 바를 페이지 맨 끝에 그렸고, 앱에서는 기존 `.confirmbar`가 화면 아래에 고정된다.

## 저장 데이터·ID·함수 무변경 확인

- localStorage `tgdaily-v1`, IndexedDB `tgdaily`, 세션 필드, `kind:'seereal'`, 백업 `app:'TalkyGrow Daily'` — 변경 없음.
- 새 요소 ID, 새 저장 필드, 새 이벤트 없음. 시안 HTML은 JS가 없는 정적 파일이며 기존 ID를 이름만 빌려 매핑표에 적었다.
- `src:'fix'`(고친 곳 심기)·`src:'phrase'`(한 단계 올려 말하기 심기)·`kind:'교정'` 값 그대로.
- `index.html`, `redesign.css`, `sw.js`, `assets/v2/` 수정 없음. `docs/redesign-v2/proposals/` 3개 파일만 추가.

## HANDOFF.md 체크리스트

- [x] **코발트 없음** — 계산된 색 전수 검사: 팔레트(`#F7CBD0`, `#F7A9B3`, `#FF7A2F`, `#111827`, `#C4F075`, `#FFFDF6`, body 바깥 `#BFE0D3`)와 그 반투명 잉크(`rgba(17,24,39,.55~.86)`), `#fff`, `05-saved.html`과 같은 코일 색(`#1B1B1D`, `#4B4B55`, `#D9D6E0`)뿐. 파랑 계열 0건.
- [x] **당근 오렌지 `#FF7A2F`는 말하기에만** — `쉐도잉` 버튼 한 곳. 당근밭에 심기 버튼·칩·강조에는 쓰지 않음.
- [x] **글꼴** — 영어 `Lexend`(500/600/700/800), 큰 한글 제목 `Black Han Sans`(400, `font-synthesis:none`), 본문 `Noto Sans KR`(500/700/800/900). 모두 로드 확인, 폴백 없음.
- [x] **카드** — 1.5px 잉크 선, 모서리 18px(탭 14px, 버튼 10~15px). `box-shadow` 0건. 그라데이션은 `mark.dhl` 라임 형광펜 1종(앱 `redesign.css`와 같은 기법)뿐.
- [x] **시그니처** — 반쯤 감긴 눈: `face1.png`(한쪽 접힌 귀 포함). 당근 오렌지 말하기 버튼: `쉐도잉`(화살표 아이콘 없음). 스프링: 페이지 맨 위 코일. 주간 구멍 7개는 이 화면에 해당 요소가 없어 넣지 않음.
- [x] **문구** — 반말, `님`·`Hot Topic` 없음. 앱 이름이 필요한 곳은 없고 `Today's Topic`은 앱과 같은 라벨.
- [x] **기존 기능 1:1** — 탭 전환·형광펜 이유 보기·복사·번역·고친 곳 심기·한 단계 올려 말하기 심기·확정·쉐도잉이 모두 기존 컨트롤에 매핑됨. 새 스타일/새 기능 없음.

## 검수 결과 (Playwright Chromium, 2026-12-31)

- `390×844` DSF 2, `full_page=True` → `780×3638` (`artboard` 390×1819 CSS px). `scrollWidth - innerWidth = 0` (가로 넘침 0px).
- `360×740` → `scrollWidth - innerWidth = 0`, 아트보드 360×1892 CSS px. 아트보드 밖으로 나간 요소 0개, 자기 칸을 넘은 글자 0개.
- 콘솔 오류 0건. `../assets/face1.png` 로드 성공.
- 스크린샷을 눈으로 검수(390 전체 + 4구간 확대, 360 전체): 글자 겹침·잘림 없음, 폰트 폴백 없음, 코발트 잔재 없음, 그림자 없음.
- 고친 뒤 반영한 것: 하단 바를 `position:sticky`에서 정적 흐름으로 바꿔 `full_page` 캡처에서 내용을 덮지 않게 함. 안내 문구를 앱 실제 문구(`형광펜 칠한 곳을…`, `더 원어민처럼 들려`)와 맞춤. 취소선 글자 대비를 0.64~0.68로 올림.
