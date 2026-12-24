# TalkGrow Daily 변경 기록

CLAUDE.md에서 옮긴 버전별 기록이다(v67~v198, 수정 요청 02~07 반영 내역 포함). 지금 동작의 요약은 CLAUDE.md "현재 상태 요약"을 보고, 왜 그렇게 됐는지·옛 이름이 궁금할 때 이 문서를 찾는다. 새 버전 기록은 이 파일 끝에 붙인다.

## 4대 차별화 기능 (v74, 2026-12-17 은진님 "전체 다")

은진님이 아이디어를 내고(같은 질문 답변 비교, 시리얼/SeeReal, 오픽 D-Day·길드·AL 인증, 주간 내 문장) "전체 다" 넣으라고 했다. 네 가지 모두 위 탭 구조 안에 들어간다.

- **① 같은 질문 답변 + 표현으로 바로 말하기**: 홈 질문 카드 아래 `💬 같은 질문 멤버 답변 3개 보기`(`#shqChip`) → 피드가 `feedQ`로 걸러져 같은 질문 배너(`renderSharedList`)와 멤버 3명 카드 + `🎙 이 질문으로 나도 말하기`를 보여 준다. 같은 질문은 `social.js SOCIAL_SHARED`를 날짜(`dnum(todayKey())`)로 돌린 것 — 하루에 한 질문을 세 명이 답한 예시다. 내가 그 질문으로 말하면 내 카드가 맨 위에 같이 붙는다. 피드·친구 페이지·단어장·주간 리포트의 모든 표현에는 `🎙`(`speakExpr`)가 붙어, 누르면 그 표현을 `srTarget`으로 들고 녹음 화면으로 간다. 녹음 화면 위 `#sTarget` 배너(`🎯 오늘 써볼 표현: "look forward to" — ~을 기대하다`)와 `#shint` 미션이 그 표현을 쓰라고 알려 준다. 세션에는 `target:{en,ko}`로 남는다(입력→출력 루프).
- **② SeeReal(시리얼) 30초 타임 드롭**: 홈 `#srHome`·피드 `#srFeed`. 자정까지 남은 시간이 1초마다 흐른다(`srLeftTxt`, `#srClock`/`#srClockF`). `📸 찍고 30초 말하기`(`srGo`) → 사진 고르기 시트 `#srPick`(📸 지금 찍기 LIVE · 🖼️ 앨범에서 고르기 GALLERY 두 가지뿐, v92에서 '사진만 먼저 담아두기' 제거) → `shrinkPhoto` → 폴라로이드 `#srPre` → `30초 말하기 시작` → `startFlow(false,true,'seereal')`로 30초 녹음 → `openSrSaved`(사진·스크립트·연속·당근, `SeeReal 피드 보기`). 저장은 `sessions`에 `kind:'seereal'`로 들어가 오늘 인증·연속에도 들어간다(`econ`이 `sr`로 구분, 그날 SeeReal만 있으면 'SeeReal 30초'). 피드 카드는 폴라로이드+파형(`.srbars`)+원본/교정 토글+키 표현이다. **블러 잠금**: 오늘 내 SeeReal이 없으면 카드가 `filter:blur`되고 `🔒 오늘 내 SeeReal을 올리면 친구들의 진짜 일상을 볼 수 있어요` + `📸 지금 올리기`가 덮인다. 옆의 `👀 미리보기`(`st.ui.srPeek`)로 잠금/해제 두 상태를 폰에서 바로 확인할 수 있다.
- **③ 시험 D-Day · 길드 · AL 배지**: 마이 `#secExam`의 세 줄(`#examRows`) — `🎯 시험 목표 & D-Day`(`#examDlg`: OPIc·TOEIC Speaking·IELTS, 등급, 날짜) / `🏅 내 성적 인증`(`#badgeDlg`: 캡처 올리기 + 등급 선택, 지금은 데모 인증) / `📊 주간 내 문장 리포트`. D-Day는 홈·피드의 `🎯 OPIc AL · D-14` 알약(`#examPill`/`#examPillF`)으로 뜨고, **당일이면** 홈에 색종이가 떨어지는 축하 배너 `#ddayBanner`(`🎉 오늘이 바로 OPIc 시험날!` + `🏅 시험 후 성적 인증하기`)가 나온다. 배지(`badgeEl`, v92부터 짧은 pill 칩 — OPIc `AL`·`IH`·`IM3`, TOEIC Speaking `200`, IELTS `8.0`, 점 색으로 시험 구분, title/aria-label에 긴 이름)는 피드·친구 페이지·길드·마이 이름 옆에 붙는다. 피드 세 번째 탭 `🏆 길드`는 `renderGuild`: 내가 만든 길드(`guildMine`, `st.guild`, 1/6명·규칙·나가기/수정) → 길드 보이스룸, 그 아래 예시 길드(히어로·다크 카드 `🎙️ 실시간 영어 수다방`·길드원 D-Day). 보이스룸은 서버(WebRTC) 전이라 안내 + **1분 쉐도잉 타이머**(듣기·시작·다시)만 실제로 동작한다. 길드원 D-Day는 `social.js`의 `dday`(오늘부터 며칠) 예시 값이다.
- **④ 주간 내 문장 리포트**: 마이 세 줄 · 단어장 `📊 주간 리포트` 칩(`#wReport`) → `#wkDlg`. 이번 주(월~일) 말하기 횟수·분·단어, **자주 막힌 원인 TOP 3**(이번 주 테이크에 `correctText`를 돌려 `why`를 `CAUSE_RULES`로 묶어 센다). 이번 주 기록이 없으면 예시 값·예시 문장으로 채우고 `예시`라고 밝힌다. 문장 카드는 `내가 말한 표현`(회색) vs `내 의도를 살린 문장`(코발트) + `🔊 듣기`(sayUS) + `🎙️ 내 것으로 다시 말하기`(`speakExpr`).


## 다음 업데이트 기획

보상 체계(연속 보너스, 10레벨, 방패, 당근 샵, 표현 카드), PC 반응형 레이아웃, 폰트 통일, 토끼 리디자인 계획은 `docs/next-update-plan.md`에 있다. 1~7단계는 구현을 마쳤다 (2026-12). 8단계(로그인, 클라우드, 구독)는 서버가 생긴 뒤에 한다.

`docs/update-request-02.md`(헤더 로고, 탭 3개, 오늘의 질문 히어로, 내 토끼 카드, 당근·연속 구분, 이모지 샵, 토끼 움직임)도 모두 반영했다 (2026-12-15). 

`docs/update-request-03.md`(새 토끼 이미지, 코스튬 15종, 영어 카테고리, 불꽃 남은 시간, 띠 고정, 남녀 목소리)도 모두 반영했다 (2026-12-16).

`docs/update-request-06.md`(서버 AI 교정: Supabase 익명 계정, `ai_usage`, Edge Function `correct`, 피드백 화면 연결, 동의 창, 광고 자리, 개인정보 처리방침)는 코드까지 마쳤다 (2026-12-17, v55~v60). 서버 배포(`supabase link`, `db push`, `secrets set`, `functions deploy`)와 `config.js` 값 채우기는 운영자 몫.

`docs/update-request-05.md`(탭 4개 홈·단어장·피드·마이, 프로필 머리와 달력 홈, 저장 완료 화면, 피드백 화면과 `coach-rules.js`, 추천 표현 `phrases.js`와 단어장, 마이·백업·`privacy.html`, 말하기 카드, 피드 자리)도 모두 반영했다 (2026-12-17, v46~v53). 수정 요청 07(앱)은 1단계(Capacitor 껍데기, `ios/`)까지만 했다 (v44~v45).

`docs/update-request-04.md`(로고, 카드 정렬, 주간 개근, 배경 장면, 아이템 어울림, 마이크 한 번, 자연스러운 목소리, 끝나지 않은 문장, 사진 일기, 코스튬 단품·세트와 스포츠 6종, 기록 탭, 장기 보상)도 모두 반영했다 (2026-12-16, v31~v42). 남은 운영자 몫: 단품·착용 아이템 그림(`parts/`, `items.js img`), 목소리 MP3 생성, 시즌 이벤트 코스튬 그림(`EVENT_COS`), 친구 기능은 2단계 로드맵(`next-update-plan.md` 10).

2026-12-17 v67~v68: 리뉴얼(v64~v66)에서 잃었던 은진님 오리지널 코발트 블루 + 머스터드 옐로우 + 웜 크림 브랜드를 되살리고(`index.html` 끝 RENEW 블록의 토큰·버튼·달력·피드백), 홈 머리에 `assets/logo-lockup.png` 브랜드 바를 다시 넣었다. 사진 일기(폴라로이드 마테·인스타 3열 그리드)와 1080×1350 말하기 카드를 인스타 에디토리얼 감성으로 다시 그렸다.

v68: 말하기 카드에서 연속 칩과 날짜를 같은 줄 오른쪽으로 옮겨 사진 프레임과 겹치지 않게 하고, 사진 카드 사진을 조금 넓게(1.9:1) 잡아 답변 3줄까지 보이게 했다. 피드백 재생 버튼·탭 밑줄은 코발트, 이날 사진은 1:1 마테.

v70~v71: 콘솔 오류 두 개를 고쳤다. 피드 부제가 `.feedtabs [aria-selected=true]`가 비면 null.dataset에서 멈추던 것(없으면 '추천'을 기본으로), 그리고 `fTab()`이 `.ftabs button` 전체를 잡아 피드 탭 표시까지 지우던 것(`[data-ft]`만). 말하기 카드 머리는 킥(왼) + 날짜·연속 칩(오른) 한 줄.

v72: 은진님이 사진 일기 화면을 보고 두 가지를 고쳐 달라고 했다. ① 큰 네모 사진이 밋밋해 보인다 → `#pjShow` 폴라로이드를 `max-width:230px` 미니 프레임으로 줄이고(패딩 8/8/14, 얇은 테두리, 부드러운 그림자, 4:5), 캡션은 날짜만 연하게, "다른 사진"은 프레임 아래 밑줄 글씨로 옮겼다. ② 도움 질문 3개는 투머치 → `questions.js PHOTO_PROMPTS`를 "What's the story behind this photo?" 한 개로 줄이고 `#pjq`은 가운데 한 줄만 보여 준다(누르면 읽어 주기). 세션의 `prompts`도 1개로 저장하며, 예전 기록의 3개는 그대로 보인다.

v92~v93 (2026-12-17, 은진님 "토키그로우 실사용 피드백 개편"): ① SeeReal을 두 버튼으로 단순화 — `#srPick`에서 `💾 사진만 먼저 담아두기`(`st.seerealDraft`, `#srKeep`, `.srkeep`, `srDraft()`, `openSrDraft()`)를 모두 없애고 **📸 지금 찍기(LIVE · 🥕+1) / 🖼️ 앨범에서 고르기(GALLERY)** 만 남겼다. ② 홈 순서를 오늘 완료 여부로 바꿨다(`homeOrder()`): 오늘 했으면 달력 → 오늘 기록 → SeeReal, 아직이면 질문 → SeeReal → 달력. ③ 달력 완료 표시를 머스터드 점에서 **🥕 당근 도장**으로 바꾸고(`.md.done::before` = 이모지, 숫자 위·당근 아래), 고른 날 + 완료는 파란 원 대신 머스터드 원(`.md.sel.done`), 달력 아래 `🥕 연습한 날` 범례, 주간 미션 `·wkd .on i`도 🥕. ④ **OPIc 길드 직접 개설**: 길드 탭 `guildEmpty()`의 `🏆 길드 만들기` → `#guildDlg`(이름 20자·목표 등급 AL~IL·정원 range 2~20·매일 1분 인증/표현 줍기 체크·주간 보이스룸 0~3회·한 줄 소개 40자). `st.guild`에 저장하고 `guildMine()`이 `1/6명` 정원 바·슬롯·규칙·`길드 나가기/참여하기`·`✏️ 설정 수정`·삭제를 그린다. 예시 길드원·보이스룸은 `social.js` 그대로 아래에 "예시"로 남긴다. ⑤ 성적 배지를 짧은 칩으로(`badgeEl`: OPIc `AL`/`IH`/`IM3`, TOEIC Speaking `200`, IELTS `8.0`, 메달 이모지·금색 그라데이션 제거, 타입별 점 색). ⑥ `😴 오늘 쉬어가기`를 누른 사람은 전원 퀘스트 🥕+2에서 제외 — `questState().meWin = win && 내가 쉬지 않고 오늘 인증`일 때만 `grantQuest()`가 지급하고, 안내 문구도 "인증한 사람만 받아요"로 바꿨다. ⑦ **마이 → 시험 준비 정렬 깨짐의 원인은 클래스 충돌**: 값 칸이 `.rv`(토끼 `rabbitView`의 `width:100%;height:100%;container-type:size`)를 같이 받아 244px를 차지해 `.rt`가 0px로 줄고 글자가 세로로 깨졌다. 값을 `.rxv`로 바꾸고 `.rt`에 `flex-wrap`·`min-width:0`을 줘서 고쳤다. ⑧ 자가 점검에서 고친 것: `renderCheckin`의 `me` TDZ 오류(화면 빈 보드), 피드로 바로 들어오면 기록 로드 뒤 다시 그리지 않던 것(`idb.all()` 콜백에서 `renderFeed()`), 홈 기록 카드 토끼 얼굴이 뭉개지던 것(`.qb .av img` object-fit), 단어장 카드 `써보기`/북마크 사이 빈틈(`.pcard .bm{margin-left:0}`), Plus 표의 한글 중간 줄바꿈(`word-break:keep-all`), 길드 만들기 시트의 반쪽짜리 버튼·기본 range 슬라이더.

v81 (2026-12-17): 은진님이 실사용 후 준 피드백 7가지를 한 번에 넣었다. ① 피드·SeeReal·같은 질문 답변·주간 리포트 예시 문장을 Kokoro(`af_heart`/`am_michael`) MP3로 미리 만들어(`assets/voice/social/`) 기기 TTS 대신 재생(`sayUS()`·`socSay()`) ② API 키가 없어도 단어 나열·비속어·알파벳 입력을 문장으로 이어 주는 규칙(`correctText()`) ③ 오늘 스터디 인증 보드에 전원 퀘스트 진행 바(`🎯 전원 퀘스트 N/M명 완료`, 전원이면 `🎉 🥕+2` 실제 지급)와 `😴 오늘 쉬어가기` 토글(쉬는 사람은 인원에서 빠짐), 피드 탭을 **내 스터디 방 / 전체 피드 / 길드** 2단 구조로 ④ SeeReal 사진을 카메라(LIVE, 🥕+1)와 앨범(GALLERY) 둘 다에서 고르고, `💾 사진만 먼저 담아두기`(`st.seerealDraft`, 이동 중에 사진만 담고 나중에 30초) ⑤ 단어장 `🃏 카드 복습`(몰라요/알아요), `모르는 단어만` 필터, 단어별 `✏️ 메모`(`w.memo`) ⑥ 피드백 `🧩 빈칸 채워 말하기` ⑦ 마이 `💎 Plus 멤버십 & 개인정보` 안내 시트. 저장 형식은 더하기만 했다(`st.restToday`, `st.social.quest`, `st.social.srLive`, `st.seerealDraft`, 세션 `srSrc`).

v82~v90 (2026-12-17): v81을 실사용 흐름으로 다시 걸어 보며 다듬었다. 비속어 안내가 문장에 붙지 않던 것(문장 전에 이미 다듬어서 증거가 사라졌다 → `gwhy`로 문장마다 이유를 붙임), 오늘 인증 보드의 완료 숫자가 두 번 나오던 것, 친구 필 문구(`오늘 N/M명 인증`), 홈 SeeReal의 같은 동작 버튼 두 개, 담아 둔 사진이 없을 때 버튼 비활성, Plus 안내와 겹치던 옛 Plus 카드를 "질문팩"으로 분리, 단어장 메모 버튼 위치. **클래스 이름 충돌**로 퀘스트 줄이 대화 말풍선 규칙(`.qb` = `display:grid;40px 1fr`)을 받아 글자가 세로로 깨지던 것을 `qdesc`/`qbadge`/`qico`로 바꿔 고쳤다 — 새 클래스는 기존 이름과 겹치지 않는지 꼭 확인한다. 빈칸 복습은 문장마다 가장 짧은 교정 어구를 골라 뒤쪽에 넣고, SeeReal 사진 고르기 시트는 제목/설명을 `.spt`로 묶어 두 줄로 보이게 했다. 예시 데이터는 오늘 전원 인증(`social.js` taeho `done:true`)으로 바꿔 5/5 퀘스트 달성을 확인할 수 있게 했고, `?debug=1` 테스트 패널에 "오늘 인증 만들기"(`tgDebug.streak(1,true)`)를 넣었다. 모바일 확인용 `tests/mobile-390.html`(390·360 iframe, `#feed` 등 해시로 탭 지정)도 추가했다.

v75~v80 (2026-12-17): v74 검증에서 나온 것들을 고쳤다. SeeReal 잠금 문구가 단어 중간에서 끊기던 것(word-break:keep-all), 보이스룸 쉐도잉 타이머 0:60 → 1:00, 길드에서 내 줄을 맨 위로 두고 시험 날짜가 없으면 `D-Day 설정`을 눌러 바로 설정, 🎙 목표 표현은 `startFlow` 맨 앞에서 소비(마이크 실패 뒤 다음 녹음에 남지 않게), 피드 순서를 보드 → 탭 → SeeReal → 카드로 바꾸고 길드 탭에서는 보드·SeeReal을 접음, 잠금 카드 줄은 252px 티저로, SeeReal 카드의 원본/교정 토글이 빈 칸으로만 남던 것(버튼을 카드에 붙이지 않았다), 보이스룸 접속자 얼굴은 28px에서 이름 첫 글자 칩, 성적 배지를 피드 카드·친구 영어 페이지·오늘 인증 보드에도.

v74 (2026-12-17): 은진님이 낸 네 가지 차별화 아이디어를 "전체 다" 넣었다 — 같은 질문 멤버 답변 비교와 표현으로 바로 말하기(🎙 → 목표 표현 미션), SeeReal 30초 타임 드롭과 안 올리면 피드 블러 잠금(+미리보기), 시험 D-Day 당일 축하·오픽 길드·실시간 보이스룸 UI·성적 인증 배지, 주간 "내가 말하고 싶었던 문장들" 리포트. 저장 형식은 더하기만 했다(`exam`, `examBadge`, `ui.srPeek`, 세션 `kind:'seereal'`·`target`). `social.js`에 `SOCIAL_SHARED`·`SOCIAL_GUILD`·멤버 `badge`/`target`/`seereal` 예시 데이터.

v73: 은진님이 말하기 중심 소셜 앱으로 차별화해 달라며(친구끼리 누가 했고 안 했는지 한눈에 보이게) 피드 자리 화면을 실제 기능으로 바꿨다. 오늘 스터디 인증 보드(나 포함 5명, 완료/미완료/콕 찌르기, 진행 바, 남은 시간), 홈 친구 필, 추천/친구 탭 피드 카드(2모드 음성·표현 담기·반응·같은 주제로 말하기), 저장 완료 화면의 피드 공유, 친구 영어 페이지(잔디·사진 3열·음성 일기). 사진은 `assets/social/`(coffee·rain·river·night·breakfast·street). 친구 데이터는 아직 `social.js` 예시이고, 서버가 생기면 이 파일을 API로 바꾼다.


## v95~v98 (2026-12-17~18, 은진님 추가 피드백 전면 고도화)

은진님이 "베이지 탈피·폰트 통일·홈 5명 인증 펼치기·주 2회 쉬어가기·오늘 기록에 녹음+피드백·영문 닉네임·토끼 전신·배지 정렬·실시간 피드 요약·읽히는 SeeReal" 10가지를 요청하고, 이어서 생각/말하기 토끼 연출·15단어 인증 기준·토끼 반말 톤·배너/좌우명·SeeReal 시리얼 토끼·종류별 당근·5인 챌린지/혼자 모드·100명 필터까지 16가지로 늘려 "일괄 적용 후 실제 사용자처럼 끝까지 써 보고 다듬어 최종 배포"하라고 했다.

### 디자인
- **쿨 미스트 팔레트**: 베이지(`#FBF7EE`/`#F1EBDC`)를 버리고 페이지 `#F4F6FA`, 카드 `#FFFFFF`, 보더 `#E4E8F1`, 선크 `#EEF2F8`, 잉크 `#151B26`, 뮤트 `#6A7385`. 시그니처(코발트 `#2453D6`, 머스터드 `#F9B43A`, 당근 `#FF6B35`)는 유지. 두 `:root` 블록과 RENEW 블록, 하드코딩된 웜 색을 모두 바꿨다.
- **타이포**: 영문/숫자는 Plus Jakarta Sans(Google Fonts), 한글은 Pretendard. `--font:"Plus Jakarta Sans",Pretendard,…`를 body·버튼·입력에 적용(라틴은 Jakarta, 한글은 Pretendard로 자동 폴백). 숫자는 `font-variant-numeric:tabular-nums`.
- **전신 토끼**: 아바타를 얼굴 크롭(`width:190%` + translate)에서 `object-fit:contain`으로. 보드 54×62, 피드 42×47, SeeReal 이름칩 22×24, 친구 페이지 96×108, 홈 프로필 `.pav` 50×54 — 라운드 카드 + 연한 하늘 배경.

### 홈
- **인라인 인증 보드**: `#friendPill`을 누르면 피드로 가지 않고 `.prof` 안 `#homeChk`가 펼쳐진다(다시 누르거나 ✕로 접힘, `st.ui.homeChk` 기억). 미완료면 주황 압박 배너(누르면 바로 1분 말하기 시작).
- **오늘 기록 리캡**: 오늘(또는 고른 날) 기록 카드에 질문 줄 + `recapPanel()` — 녹음 재생기, 내가 말한 문장, AI/규칙 교정 요약, `피드백 ›`. `▴/▾`로 접고 편다.
- **실시간 피드 요약 카드** `#liveFeed`: 스터디원 아바타 3 + `방금 N님이 사진과 30초 영어를 올렸어요` + 사진 썸네일/파형 + 피드로 이동. `homeOrder()`에서 달력 아래 마지막.
- **주간 쉬어가기 티켓**: `restWeek()`/`restTickets()`/`setRest()`, 월~일 2장. v119부터 한 줄(`🎟️ 남은 티켓 N/2` + 작은 `😴 오늘 쉬어가기` 알약 버튼)과 짧은 안내 한 줄. 0장이면 버튼 비활성 `🎟️ 티켓 소진` + "광고·Plus 충전 준비 중". 되돌리면 티켓 환급.

### 피드
- **멤버 닉네임 영문화**: Jun·Junini·Tei·Heewoo(예전 id minji/hyunwook/sujin/taeho는 `normSt()`가 새 id로 옮김). 긴 이름은 한 줄 말줄임.
- **배지 정렬(v119)**: 인증 보드 5칸은 `grid-template-rows:58px 15px 16px 14px`(아바타 `avw` 52×58 · 이름 · 연속일/쉬어가기 · 성적 배지) 고정. 배지는 맨 아래 줄에만(없으면 빈 `bslot`) — 가로선이 절대 안 깨진다.
- **읽히는 SeeReal/피드 카드**: 사진 중심 + `hlSentence()`가 고른 **핵심 1문장 형광펜**(`mark`), 전체 스크립트는 `전체 문장 보기` 토글. `listenRow()`(🎧 원음/✨ 교정음 토글 + 파형), `pickExprOne()`(✨ + 단어장 줍기 · 🎙️ 이 표현으로 말하기). 반응·주제 말하기는 그대로.
- **챌린지 모드**: `social.challenge.on`(기본 ON). 피드 상단 `cmode` 바에서 `혼자 하기`↔`참여하기`. OFF면 보드 대신 `solo` 카드(내 기록만 + 티켓), `questState()`는 보상 없음. 잠수(2일+) 멤버는 `idle` 값으로 분모에서 빠지고 `💤 잠수` 배지.
- **100명 대비 필터**: 전체 피드 `최신순 / 인기 표현순(👏+🔥) / SeeReal만`.

### 말하기 화면
- **생각하는 토끼**: `#session.thinking` — `.rv-in` 고개 까딱(`thinkTilt`), 머리 위 `?`(`.bunq`, `qfloat`), 링은 잔잔하게.
- **경청하는 토끼**: `#session.recording` — `--lvl`(마이크 레벨)에 따라 몸이 살짝 뛰고(`listenBob`) 링 주변 음파가 커진다. 레벨은 `startMeter()`가 매 프레임 `--lvl`로 넣는다.
- **무음 넛지**: 5초 조용하면 `#sNudge` — "👂 귀 쫑긋! 아직 안 들려~ 가볍게 한 마디만 먼저 꺼내 봐!".
- **15단어 인증 기준**: `finish()`가 받아쓰기 단어 수를 세어 15개 미만이면 `noCert` → `openShortSaved()`(0~4 "🐰 3문장(15단어) 이상 들려주면 당근 줄게. 다시 가자!", 5~14 "🥕 15단어만 넘기면 오늘 당근 바로 챙겨줄게!" + `다시 가자!`/`교정 피드백 보기`). 토끼 말투는 친근한 반말.

### 마이 · 친구
- **배너 5종 + 영어 좌우명**: `#secBanner`에서 좌우명 저장, 배너 썸네일에서 열기/입기. 홈 프로필 아래와 친구 영어 페이지 상단에 배너+좌우명. 친구 예시는 Jun 뉴욕, Junini 런던, Tei LA, Heewoo 시드니.
- **말하기 종류별 당근 3칸**: `econ().bd = {topic,seereal,opic,bonus}` — 투데이 토픽(1분+1·3분+2), SeeReal(30초+1·카메라+1), OPIc(3분·🎯 표현 미션 +1), 연속·주간 보너스는 따로 표시. `#secCarrot`.
- **SeeReal 시리얼 토끼**: 생성한 `assets/seereal-bunny.png`를 홈·피드 SeeReal 헤더 아이콘으로(번개 ⚡ 대체).

### 테스트 도구
`?debug=1` 패널에 `생각 화면`·`말하기 화면`·`짧은 녹음 화면`·`쉬어가기 0/2·1/2·2/2` 추가. `tests/mobile-390.html?debug=1#feed`처럼 debug를 넘기면 390·360 iframe이 테스트 저장소로 열린다.

### v99~v100 추가 반영 (2026-12-18)
- **시간 표기**: `koWhen()`이 `오늘 07:42`·`어제 21:30`·`12월 15일 22:40`을 `오늘 오전 7시 42분`처럼 바꾼다. 피드·SeeReal·친구 페이지·길드에 적용.
- **피드 구분**: Today Topic 카드는 사진을 넣지 않고(사진은 SeeReal만) `Today Topic` 태그 + 형광펜 1문장 + 듣기/표현 줍기. 목록 위에 `Today Topic` 섹션 머리. 전체 피드는 최신순/인기 표현순/SeeReal만 필터.
- **인증 규칙**: Today Topic·SeeReal·OPIc 중 하나만 해도 오늘 인증(유효 세션이면 모두 `econ`에 들어간다). 종류별 당근은 `econ().bd`로 따로 집계(투데이/SeeReal/OPIc/보너스).
- **길드 확장**: `GUILD_TYPES`(OPIc·TOEIC Speaking·IELTS·Free)에서 목표 유형을 골라 개설. `st.guild.type`, 등급 목록은 유형별.
- **배너·좌우명 위치**: 홈 큰 배너는 없애고 `#brandMotto`로 로고 옆 한 줄. 배너 카드(`bannerEl`)는 마이 `#secBanner`와 친구 영어 페이지 상단에만.
- **캘린더(v118)**: 인증한 날은 숫자를 `span.dn`으로 감싼 **당근 동그라미**(주황 원 `#FF6B35` + 흰 숫자 + 위쪽 초록 잎 2장, `.dn::before/::after`). 오늘 미완료는 코발트 1.8px 테두리 원, 오늘 완료는 당근 동그라미 + 흰 간격 + 은은한 오렌지 링. 고른 날은 칸 배경만 `--sunk`. 숫자 아래 🥕 이모지 슬롯과 `🥕 인증한 날 · 오늘은 진한 원` 범례는 없앴다(캘린더만 깔끔하게). 사진 일기가 있는 날은 동그라미 오른쪽 아래 14px 사진 배지.
- **인증 보드(v119)**: 5인 보드 상태를 테두리로만 구분한다. 완료 `#F9B43A` 3px 링 + 연한 노랑 배경, 미완료 `outline:2px dashed #CBD3E2` + `grayscale/opacity`, 쉬어가기 회색 실선 + 코너 `😴`(`avtag`). 셀은 아바타(`avw`)·이름·`🔥 N일`·배지 4줄 고정, 토큰·티켓 줄은 한 줄로 축소. 콕 찌르기는 친구 페이지로 이동.
- **SeeReal 사진**: 4:5 세로 비율로 통일(`.srph`, `.pgrid2 .pt`). 친구 페이지 사진을 누르면 `#photoView`로 크게 본다. SeeReal 아이콘은 `assets/seereal-bunny.png`(320px, 투명) 38px 칩.
- **용어**: 화면의 `음성 일기` → `Today Topic`, `사진 일기` → `SeeReal`(저장 형식 `kind:'photo'`는 그대로).

### v120 상용화 힙·컨셉츄얼 리디자인 (2026-12-18)
레퍼런스: 듀오링고(택타일 CTA·큰 여백), 케이크(스트릭 마일스톤 바·풀스크린 학습), 랭플릭스(몰입 사진 카드·미니멀 원형 컨트롤). 기존 기능·팔레트·토끼·당근·길드·티켓은 그대로.
- **탈박스**: `v120` 스타일 블록(마지막 `<style>` 안)에서 `.card`·`.fcard`·`.chk`의 1px 테두리를 없애고 `--card-sh2` 그림자만 남겼다. 반경 `--r:22px`, 홈 히어로는 `--card-sh3`.
- **에디토리얼 홈**: `#secDay .qcard`를 흰 서피스 + 22px 여백으로, 질문은 `Plus Jakarta Sans` 28px/800/-0.038em(`.qtext.long` 23px). 카테고리는 10px 대문자 킥커. 시간 선택은 회색 트랙 + 흰 알약. `#start`는 아래 4px 입체 립(`--lip:#173DA9`) + `translateY(3px)` 눌림.
- **케이크식 스트릭 바**: 홈 `#msHome`(`renderMilestone()`). 다음 마일스톤(3·7·14·21·30·50·100)까지 `cur / goal`과 진행률을 보여 주고, 보상(당근·선물)을 한 줄로 적는다. `homeOrder()` 순서에 `#msHome`을 넣어 히어로 바로 아래에 온다.
- **랭플릭스식 SeeReal 카드**: `srCard()`가 사진(4:5) 아래 `::before` 블러 + `::after` 어두운 그라데이션 위에 핵심 1문장과 표현 하이라이트(`markPhrase()`, 흰 알약 + 당근 글자)를 올린다. 사진을 누르면 재생/정지(`.srplay`). `srCtl()`의 원형 5버튼: **0.8×(느리게)** · **반복(loop)** · **원음/교정** · **+ 줍기** · **🎙️ 쉐도잉**. `srSpeak()`이 `socAudio.playbackRate=0.8`(MP3) 또는 TTS `rate`로 실제 배속을 바꾸고, loop면 340ms 뒤 다시 읽는다. `See more lines`를 누르면 전체 스크립트·표현 줍기가 열린다.
- **표현 연습 스튜디오**: `#studio`(풀스크린). 단어장 `카드 복습` → `openStudioWords()`, 피드백 `빈칸 복습`(`blankPractice()`의 런처) → `openStudioQuiz()`. 상단 `01 / 05` + 진행 바 + `✕`, 중앙 큰 영문, 빈칸 퀴즈는 보기 칩 3개 + `확인`(정답 초록·오답 빨강), 단어는 예문 + 파형 + `다시 / 따라 말하기(MediaRecorder) / 알아요`. 끝나면 `N/총` 요약.
- **정리**: 하단 탭은 떠 있는 글래스 알약 바(현재 탭 코발트), 퀵 버튼·같은 질문·SeeReal 버튼의 이모지를 라인 SVG로, 프로필 아바타는 크림 배경(흰 토끼가 보이게).
- **검증 도구**: `tests/smoke.html` — 앱을 srcdoc으로 띄워 홈·피드·단어장·스튜디오·마이를 차례로 열고 콘솔 오류 수를 보여 준다.


## v126 (2026-12-19, 은진님 실기기 캡처 2장 피드백)

- **홈 집중 리디자인**: 홈에서 `#srHome`(SeeReal 미리보기)·`#liveFeed`(실시간 피드 요약)·`.quickrow`(SeeReal·지난 기록 버튼)·`#examPill`을 뺐다. 머리는 로고/알림 벨 + 컴팩트한 `🔥 오늘 스터디 N/M` 알약(`#friendPill`) + 🥕 배지(`#chipCarrot`)만 남기고, 히어로(오늘의 질문 · 1분/3분 · 말하기 시작 · 같은 질문 멤버 답변 N개 보기) 아래에 월간 당근 캘린더만 둔다. 피드·SeeReal·단어장·마이는 하단 탭으로 간다. 프로필(`#pAv`·`#pName`·`#pSub`·`#chipStreak`)은 JS 호환을 위해 `.hprof`(숨김) 안에 남겨 두었다. `#pjGo` 핸들러는 요소가 없으면 건너뛴다.
- **오늘 스터디 인증 리디자인**: 홈에서 알약을 누르면 펼쳐지는 카드(`renderHomeChk`)를 타이틀(`오늘 스터디 인증 4/5`) + 진행 바 + 컴팩트 상태 칩(`🔥 1명 남음 · 지금 말하기` / `✅ 나 인증 완료` / `😴 쉬어가는 날`) + 5명 스토리형 원형 링(`chkCell` — 완료는 골드 그라데이션 링 + ✓, 미완료는 회색 점선 링 + 모노톤, 쉬어가기는 회색 링 + 😴) + 하단(`⏱ 남은 시간` · `피드에서 전체 보기 ›` · 컴팩트 티켓/쉬어가기 칩)으로 정리했다. `ticketEl()`의 장문 안내(`tkhint`)는 없애고 title·aria-label로 옮겼다. 피드 보드 `#chkBoard`도 같은 링 스타일을 쓴다.
- **3일 챌린지 이동**: `#msHome`(케이크식 스트릭 마일스톤 바, `renderMilestone`)을 홈 본문에서 빼고 `renderHomeChk`가 만드는 스터디 인증 카드 안쪽 맨 아래에만 붙인다. 알약이 접혀 있으면 홈에 보이지 않는다.
- **같은 질문 멤버 답변 버그 수정**: 예전 `sharedToday()`는 날짜로 돌아가는 예시 질문(SOCIAL_SHARED)을 보여 줘서 지금 Today's Question과 다른 주제의 답이 떴다. 이제 `sameQuestionData(cur)`가 현재 질문(`QS[st.today.qid]`)과 질문 id(`qid`) 또는 질문 텍스트(`qKey`)가 같은 SOCIAL_SHARED 답변 + 멤버 entries + 내 기록만 모으고, 칩 문구(`같은 질문 멤버 답변 N개 보기`)와 목록 카드 수(멤버+내 답변)가 항상 같다. `renderShqChip()`이 홈을 그릴 때마다(`renderRec` 끝) 개수를 다시 센다. `draw()`는 아직 안 나온 질문 중 멤버 답변 예시가 있는 질문을 먼저 뽑는다. `social.js`에 질문 10·112의 예시 답변을 추가했다(`qid` 필드).
- **관절 분리형 SVG 토끼 `#bunny-rig`**: 타이머 링 트랙의 4컷 스프라이트(`run-sheet.webp`)를 크림 토끼 + 파란 스트라이프 당근 팬티 벡터 SVG로 교체. `head`·`ear-left`·`ear-right`·`eyes`·`torso`·`carrot-panties`·`arm-left`·`arm-right`·`leg-left`·`leg-right` 그룹으로 나눠 CSS로 움직인다. `#session.thinking`은 고개 갸웃·귀 쫑긋·눈 깜빡임, `#session.recording`은 팔·다리 교차 달리기·귀 탄력·몸통 바운스. `tick()`은 `requestAnimationFrame`으로 돌아 링·토끼가 60fps로 움직이고, 생각 중에는 토끼가 링 위(12시)에 앉아 있고 녹음 중에만 진행률을 따라 달린다. `prefers-reduced-motion`이면 멈춘다.


## v127 (2026-12-19, 은진님 실기기 캡처 2장 피드백)

- **자체 SVG 아이콘**: 시스템(아이폰) 이모지를 스터디 인증(홈 드로어·피드 `#chkBoard`)·이번 주 5인 챌린지·3일 챌린지·SeeReal 미업로드/콕 찌르기 카드에서 빼고, 앱 톤(코발트·당근 오렌지·망고·크림)의 자체 SVG 심볼 `#tgi-flame/target/carrot/moon/ticket/clock/flag/shield/hourglass/poke/check/spark/lock/eye/cam/leaf`로 교체했다. HTML 안의 `<svg><symbol>`에 두고 JS 헬퍼 `TGI(name)`로 쓴다. 홈 머리 '오늘 스터디' 알약의 🔥도 `#tgi-flame`으로 바꿨다.
- **전신 토끼 아치 프레임**: `chkCell`의 아바타를 얼굴 원형 크롭(`height:178%`)에서 아치형 프레임(58×82, `object-fit:contain; object-position:50% 100%`)으로 바꿔 귀~팬티/발까지 전신이 보인다. 배경·의상 차이가 그대로 드러난다.
- **3단계 상태 링 + 탭 → SeeReal 뷰어**: 미완료=그레이스케일+점선 / 데일리 질문만 완료=망고 골드 링+✓ / 질문+SeeReal 완료=당근 오렌지 링+글로우(`carrotGlow`)+당근 배지. `chkSrDone(m)`이 내 것은 `srToday()`, 친구는 `m.seereal`로 판단한다. 아바타·이름을 누르면 `openSrView(id)` → `#srView` 다이얼로그에 오늘 SeeReal 사진·30초 스크립트·교정본·핵심 표현·듣기(`socSay`)를 띄운다. SeeReal이 없으면(Heewoo·나) 미스터리 다크 카드 + 콕 찌르기(친구) 또는 '30초 셋로그 올리기'(나)가 나온다.
- **미니멀 텍스트**: 스트릭 표기는 자체 불꽃 SVG+숫자만('일' 제거, 피드 카드·친구 페이지 포함). 스터디 인증·5인 챌린지·3일 챌린지의 장문 설명(`1분만 말하면 인증 완료…`, `월~일 · 도전하는 5명만 매칭…`, `🥕 +2는 오늘 인증한 사람만…`, 3일 챌린지 안내문)을 지웠다. 전원 퀘스트는 `🎯 전원 퀘스트 +2` 한 줄, 3일 챌린지는 목표 보상 칩(방패 +1)과 남은 날 수만.
- **SeeReal 미업로드·콕 찌르기 카드**: `srWaitCard`를 다크 글래스/미스터리 블러 카드(코발트·당근 블롭 + 글래스 모래시계 `#tgi-hourglass`)로 다시 그렸다. 흰 글씨 이름 + 전신 토끼 미니 아치 + 자체 불꽃 스트릭, 아래 당근 오렌지 스티커형 `콕 찌르기`(`.pokeb`, 누르면 눌림·찌름 상태). SeeReal 피드 머리의 미리보기/잠그기, 잠금 오버레이도 `#tgi-eye/lock/cam`으로 바꿨다.
- **캘린더 당근과 채찍**: `CARROT_SVG`를 날씬하고 살짝 휘어진 아날로그 일러스트 당근(손그림 윤곽·잎맥·하이라이트·줄무늬)으로 교체하고, 오늘 이전의 기록 없는 날에 `.md.miss` + `WHIP_SVG`(손잡이 + 감긴 채찍)를 넣었다. 미래 날짜는 빈 칸, 오늘은 링(미완료)/당근(완료) 그대로.
- **하단 탭 바 가림 수정**: `.app.main` 아래 여백을 `safe-area + 128px`로 키우고 `#vFeed`에 56px, `#feedList` scroll-margin을 줘서 `같은 질문 · 지금 나의 질문` 시트의 `이 질문으로 나도 말하기` 버튼이 탭 바에 가리지 않는다.


## v128 (2026-12-19, 시그니처 컬러 확정 · 클레이 당근/채찍 · 주간 랜덤 챌린지 · SeeReal 3장 · 피드백 광고 게이트)

- **시그니처 컬러 — 딥 코발트 × 버터 크림 × 일렉트릭 라임 · 소프트 라일락** (mix-opt5 베이스 + mix-opt2 넓고 큰 레이아웃): 마지막 v128 스타일 블록의 `:root`가 최종 토큰이다. `--bg:#FAF3E0`(버터 크림), `--surface:#FFFFFF`, `--sunk:#F6EFDE`, `--ink:#111827`, `--blue:#2453D6`(딥 코발트), `--lime:#C8FF3D`(`--sun`도 라임), `--lilac:#E9DBFF`/`--lilacsoft:#F3EBFF`(`--bluesoft`도 라일락 틴트), `--carrot:#FF7A2F`. 라임 위 글자는 항상 잉크 블랙 `#111827`. 상단 `.prof`는 딥 코발트 라운드 밴드(흰 로고 칩·흰 벨·흰 `오늘 스터디` 알약 + 라임 `4/5` 배지 + 라일락 `🥕` 배지). 홈 시트는 투명, `#secDay`·`.hcal`이 각각 화이트 카드. 하단 탭은 화이트 글래스 + 활성 탭 라일락 알약 + 라임 점. 앱 셸 밖 배경 `#F1E6CC`.
- **타이포·여백 확대**: `#secDay` 패딩 20px, `.qtext` 30px(긴 질문 25px, 코발트), 날짜/상태/남은 시간 알약, 1분/3분 세그 42px, `#start` 62px·19px, `.hcal` 셀 높이 54px.
- **3D 매트 클레이 당근·채찍 캘린더**: `downloads/cw-opt3-ceramic.png`에서 배경을 지우고 분리한 투명 PNG `assets/calendar/carrot-clay.png`, `assets/calendar/whip-clay.png`(256px). 캘린더 `renderCal()`·주간 리듬 `renderMember()`가 `CARROT_IMG`/`WHIP_IMG`를 쓰고 날짜 숫자는 오른쪽 아래 `.dnum` 흰 배지로 겹쳐 읽는다. 오늘은 `TODAY` 라임 스티커 + 라임 원(미완료)·라임 링(완료). `CARROT_SVG`/`WHIP_SVG`는 없앴다.
- **3일 챌린지 삭제 · 주간 랜덤 챌린지**: `renderMilestone()`·`#msHome`·`.ms*` CSS를 완전히 지웠다. `이번 주 5인 챌린지`는 **주간 랜덤 챌린지**(참여 인원 2~5명 랜덤 매칭)로 바꾸고 `renderChkMode`/`renderHomeChk`/`renderSolo`를 정비. 이번 주 카드와 홈 인증 드로어에 규칙(`월요일 시작 · 주 5회 인증 · 2일 티켓 휴식` / `(예약해야 월요일 랜덤 매칭) · 참여 인원 2~5명 랜덤 매칭`)과 **`다음 주 챌린지 참가 예약`↔`다음 주 챌린지 예약 완료`** 토글(`challengeReserveRow()`, `toggleChallengeReserve()`, `st.social.challenge.reserve={week,on}`)을 추가.
- **홈 ↔ SeeReal · 하루 최대 3장 · 음성 선택**: 홈 오늘 카드 아래 `#srEntry`(`SeeReal 0/3 ›`)가 피드 `#srFeed`로 이동. `SR_MAX=3`, `srTodayAll()`/`srCount()`. 피드는 `N/3` 배지와 내 오늘 3칸 슬롯(`.srmslots`), 1~2장이면 `한 장 더 올리기`, 3장이면 한도 완료. 다만 당근(`econ()`)은 하루 1회 지급 그대로. 업로드 전 `#srPre`의 `.srvoice` 토글 `✨ AI 음성(기본)` / `🎙 내 목소리 (+🥕1)` — 세션 `srVoice:'ai'|'mine'`, 내 목소리로 그날 첫 1장을 올리면 `st.social.srVoiceBonus[날짜]`와 보너스 +1.
- **교정본 메인 피드**: `scriptToggle()`은 이제 `원문 보기 ▾`만(원문 텍스트 토글). `feedCard`/`mineCard`/`srCard` 메인 문장은 `fix`(교정본) 기준으로 `hlSentence`·`markPhrase`를 그리고, `listenRow`는 교정본이 있으면 기본 모드 `c`(`✨ 교정본`)다.
- **피드백 광고 게이트**: 데일리 1분/3분(`kind!=='seereal'`, `mode 60|180`, 오늘 세션)을 마치고 `#done`의 상세 교정 피드백을 볼 때 `#fbGate`가 보인다(`#done.fb-locked` 클래스가 `#fCorr`·`#dpanes`·`#fbList`·`#coach`·`#aiBox`·`#copyFb`·`#fPhr` 탭을 숨김). 버튼 `🎬 광고 보고 피드백 무료 열기`(`openFbAd()` → `#fbAdDlg` 3초 카운트다운 → `fbUnlockNow`) / `💎 Plus는 광고 없이 바로 보기`(`unlockFbPlus()`). 해제된 세션 id는 `st.ui.fbUnlocked[id]`에 저장한다.
- **남은 이모지 SVG화**: 홈 상단 `🥕` 배지(`#chipCarrot`), 1분/3분 당근 아이콘, 피드 `길드` 탭(`#tgi-trophy`)을 자체 SVG로 바꿨다.
- `sw.js` `VERSION = 'tgdaily-v128'`, `FILES`에 `assets/calendar/*.png` 추가. `tests/smoke.html` 홈/피드 확인 항목 갱신.


## v129 (2026-12-19, 귀여운 플랫 일러스트 당근·채찍 캘린더 · IMG_0777 스티커 질감)

- **캘린더 일러스트**: v128의 클레이 PNG(`assets/calendar/carrot-clay.png`·`whip-clay.png`, 삭제) 대신 인라인 SVG 심볼 `#cal-carrot`(오렌지 몸통 + 초록 잎 3갈래, 둥근 플랫 일러스트)과 `#cal-whip`(갈색 손잡이 + 슬레이트 블루 링·술 + 작은 반짝이)을 스프라이트 `<svg>`에 정의. `CARROT_IMG`/`WHIP_IMG`가 `<svg class="cdg|wdg" viewBox="0 0 64 64"><use href="#cal-…"/></svg>`를 반환한다(배경 투명·무거운 원 테두리 없음). 홈 월간 캘린더 `.mcal .md.done/.miss .dn .cdg/.wdg` 40px, 마이·친구 주간 리듬 `.wkrd.done .cdg` 36px · `.wkrd.miss .wdg` 34px. 주간 리듬도 지난 미인증일(방패 제외·오늘·미래 제외)에 `.miss` 채찍을 보여 준다. 날짜 숫자 `.dnum`은 오른쪽 아래 17px 흰 배지(10px)로 아이콘 모서리만 살짝 겹치게 정리.
- **IMG_0777 스티커 질감**(색은 v128 그대로): `.prof`·`#secDay`·`.hcal`·`.srentry`에 `border:1.5px solid #111827;box-shadow:0 3px 0 #111827`. 상단 `.homebar .fpill`·`.hcarrot`는 `border-radius:999px` + 같은 잉크 테두리·하드 쉐도우. `#secDay .shq` 위 구분선은 1.5px 잉크. `.qcard .qtext`(질문)는 코발트 → `#111827`.
- **1분/3분 세그먼트**: `.qside .seg`를 왼쪽 정렬 컴팩트 알약(`display:inline-flex;justify-self:start;border-radius:999px;background:var(--lilacsoft);border:1.5px solid #111827`). 선택 쪽만 `#fff` 알약 + 1.5px 잉크 테두리 + `0 2px 0 #111827` + 작은 스톱워치 `#tgi-timer`(`.stopw`, 선택 시에만 표시). 보상 `🥕 N`은 그대로 둔다.
- **알약 CTA**: `#start`·`.btn.pri`·`.cta`·`#savedGo`·`#cardSave`·`.aibox .aigo`·`#session .btn.pri`·`.fbg-ad`·`.studio .st-cta`를 `border-radius:999px;border:2px solid #111827;box-shadow:0 3px 0 #111827`, `:active`는 `translateY(2px)` + `0 1px 0 #111827`.
- `sw.js` `VERSION = 'tgdaily-v129'`, `FILES`에서 클레이 PNG 제거. 캘린더 아이콘은 인라인 SVG라 추가 네트워크 요청 없음.

## v130 (2026-12-19, 은진님 "가로 크기 더 넓혀줘 오늘의 문장 한눈에 안보여" · "당근에 날짜 없애줘")

- **홈 가로 폭 확대**: `.app.main` 좌우 여백 14→10px, `.prof` 좌우 마진 4px→0(카드와 같은 폭)에 패딩 16px 12px 18px, `#secDay` 패딩 20px→`18px 14px 16px`, `.hcal` 패딩 `16px 8px 12px`, `.srentry` 패딩 `9px 12px 9px 9px`. `.tabbar` 폭 `calc(100% - 20px)`·max-width 410px로 카드와 정렬, `.feedtabs` 좌우 마진 -10px.
- **오늘의 질문 한눈에**: `.qcard .qtext` `font-size:clamp(20px,calc(6.6vw - 3.2px),25px); line-height:1.24; letter-spacing:-.04em` — 430px에서 25px·2줄, 360px까지 2줄(20.5px). `.qtext.long`은 `clamp(18px,calc(5.6vw - 2.6px),22px)`. 넓은 화면(≥720px)은 `.qtext` 28px / `.long` 25px.
- **넓은 화면 셸 여유**: `@media (min-width:720px){.app.main{max-width:500px!important;padding-left:16px;padding-right:16px}.tabbar{max-width:468px}}`, `@media (min-width:1100px){.app.main{max-width:560px!important}.tabbar{max-width:528px}}`, `#secDay` 패딩 20px 18px 18px.
- **당근·채찍 위 날짜 숫자 배지 제거**: `renderCal()`(홈 월간)·`renderMember()`(마이/친구 주간 리듬)의 `.md.done`/`.md.miss`/`.wkrd.done`/`.wkrd.miss`에서 `.dnum` span을 더 이상 넣지 않는다. 기록 없는 날·오늘 숫자는 그대로.
- `sw.js` `VERSION = 'tgdaily-v130'`.

## v131 (2026-12-19, 은진님이 고른 3번 '쨍한 플랫 듀오톤' 당근·채찍)

- **캘린더 당근·채찍 PNG 에셋**: `downloads/cw-vivid-3-carrot.png`·`cw-vivid-3-whip.png`를 256px 최적화 투명 RGBA PNG로 저장 → `assets/calendar/carrot-vivid.png`(43KB), `assets/calendar/whip-vivid.png`(54KB). 굵은 잉크 외곽선의 쨍한 플랫 듀오톤 일러스트.
- **`CARROT_IMG`/`WHIP_IMG`**: 인라인 SVG(`#cal-carrot`/`#cal-whip`, 삭제) 대신 `<img class="cdg" src="assets/calendar/carrot-vivid.png" alt="" aria-hidden="true" draggable="false">`, `<img class="wdg" src="assets/calendar/whip-vivid.png" ...>`를 반환. 홈 월간 캘린더(`renderCal`)와 마이/친구 주간 리듬(`renderMember`)이 그대로 이 상수를 쓴다.
- **크기**: 홈 월간 `.mcal .md.done/.miss .dn img.cdg/.wdg` 40px, 주간 리듬 `.wkrd.done .dn img.cdg` 36px · `.wkrd.miss .dn img.wdg` 34px. `.mcal .md .dn img`(사진 일기 배지) 규칙이 PNG 아이콘에 닿지 않도록 `border:0;border-radius:0;object-fit:contain;box-shadow:none;background:none`과 중립 드롭섀도를 명시. v130대로 날짜 숫자 `.dnum` 배지는 넣지 않는다.
- `sw.js` `VERSION = 'tgdaily-v131'`, `FILES`에 `./assets/calendar/carrot-vivid.png`, `./assets/calendar/whip-vivid.png` 추가.

## v132 (2026-12-19, 은진님 "라벤더 색깔까지 있으니까 부산스러워. 당근 갯수 세는 것도 라벤더 배경색 강조하지 말고 몇 개인지만 깔끔하게")

- **라벤더/라일락 틴트 제거**: v128에서 넣었던 소프트 라일락 계열을 전부 코발트 틴트·웜 뉴트럴 크림으로 교체. `:root` 토큰은 `--bluesoft:#E8EFFC`(연한 코발트 틴트), `--lilac:#F3ECE0`·`--lilacsoft:#F3ECE0`(웜 크림), `--lilaxtx:#565048`(뉴트럴 잉크). 하드코딩 색도 함께 정리(`#F1E9FF`·`#EFE4FF`→`#E8EFFC`, `#D9C9FF`·`#DDD0FF`·`#E6DAFF`·`#E5D7FF`·`#E6D6FF`→`#C6D5FA`, `#E0D2FF`→`#E6DCC6`, `#E9DBFF`·`#F3EBFF`→`#F3ECE0`, `#4B2E86`·`#3B2568`→`#565048`, `#EFE6FF`→`#E8EFFC`, `#F4F0FF`·`#9A93A8`→`#F6EFDE`·`#8C8576`, 아이콘 심볼 `#E4D6FF`→`#E8EFFC`).
- **상단 당근 개수 알약**(`.homebar .hcarrot b`): 숫자 뒤 라벤더 알약 배경 제거. 흰 알약(잉크 테두리) 안에 🥕 아이콘 + `59` 숫자만. (`background:transparent;color:#111827;padding:0`)
- **홈 칩 정리**: `· 미완료`(`#secDay .sdst`) · `WHAT IF`(`.qcard .lbl`) → 웜 크림 `#F3ECE0` + 뉴트럴 글자 `#565048`. `1분/3분` 토글 바깥(`.qside .seg`) → `#F3ECE0`. `SeeReal 0/3`(`.srentry .sre-cnt`) → `#F3ECE0` 알약 + 코발트 숫자(가득 찬 상태는 라임 유지).
- **하단 탭 바 활성 탭**: 라벤더 → 연한 코발트 틴트 `#E8EFFC` + `inset 0 0 0 1px #D5E1FB` (코발트 아이콘·라임 점 유지).
- **기타**: `.fbg-ic`·`.fbg-plus`·`.cmode .pill` → `#F3ECE0`(Plus 버튼 글자는 `#565048`→`#111827`), `.calnav button:hover`·`.bell:hover` → 크림. 딥 코발트 헤더/CTA · 버터 크림 바탕 `#FAF3E0` · 화이트 카드 · 라임 포인트 · 당근 오렌지 · 잉크 블랙 테두리는 그대로.
- `sw.js` `VERSION = 'tgdaily-v132'`.

## v133 (2026-12-19, 은진님 승인 "응" — 2탄 1번 당근 이퀄라이저 앱 아이콘·헤더 로고)

- **앱 아이콘 교체**: `downloads/appicon-v2/raw/icon-01.png`(1024×1024, 코발트 바탕 + 오렌지 5줄 당근 이퀄라이저 + 라임 잎)를 `icon-512.png`· `icon-192.png`·`apple-touch-icon.png`(180)로 LANCZOS 축소해 교체. `manifest.webmanifest`의 아이콘 경로(`icon-192.png`, `icon-512.png`, maskable 포함)와 `index.html`의 `<link rel="icon">`·`<link rel="apple-touch-icon">`는 기존 경로 그대로라 내용만 바뀐다. iOS 네이티브 아이콘 `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`도 Capacitor 기본 자리표시자에서 같은 원본 1024로 교체.
- **홈 헤더 로고 락업**: 두 마리 토끼 `assets/logo-lockup.png`(삭제) 흰 칩을 내리고 `assets/brand-logo.png`(693×196, 4x)로 교체. 구성: icon-01을 중심 700px로 크롭한 스쿼클 표시(초타원 n=5) + 잉크 `#111827` 2.25px 테두리 + 버터 크림 `#FAF3E0` 3px 스티커 링 + `0 3px 0` 하드 잉크 쉐도우 + Plus Jakarta Sans 800 워드마크 `Talky` 화이트·`Grow` 라임 `#C8FF3D`(-0.025em). `.brand`의 흰 배경·패딩·그림자를 없애고 `.brand img{height:49px}`·`.brandbar{min-height:49px}`. `index.html`의 `img src`만 교체.
- **SeeReal v3 아이콘 교체**(추가 승인): `downloads/seereal-v3-spoon-icon.png`(512×512 투명 PNG, 시리얼 볼+숟가락+SeeReal 시리얼 박스)를 `assets/rabbit/seereal.png`로 복사. `index.html`의 `assets/seereal-bunny.png` 3곳(`renderSrEntry` 홈 `#srEntry`, `renderSeeReal` `#srHome`, `renderSeeRealFeed` `#srFeed`)을 `assets/rabbit/seereal.png`로 교체하고 홈 `.srentry .sre-ic img`를 `42px×42px; object-fit:contain`으로 변경. `assets/seereal-bunny.png`는 삭제.
- `sw.js` `VERSION = 'tgdaily-v133'`, `FILES`에 `./apple-touch-icon.png`·`./assets/brand-logo.png`·`./assets/rabbit/seereal.png` 추가, `./assets/logo-lockup.png`·`./assets/seereal-bunny.png` 제거.

## v140 (2026-12-19): 전 탭 홈 시그니처 UI 통일 · 당근 히스토리 · 삭제 · 피드백 UX 개편
- **상단 내 토끼 스토리 링**: 홈 코발트 헤더의 앱 아이콘(`assets/brand-logo.png` 사용) 대신 현재 코스튬/팬티가 반영된 내 토끼 아바타(`#storyAv`)를 원형 스토리 링(`#storyRing`)에 둔다. 옆에는 `TalkyGrow` 워드마크 텍스트(`.brandwm`)와 `SeeReal` 라벨. 미인증: 라임 점선 링 + `+` 배지(`#storyPlus`), 오늘 SeeReal 1장+: 당근 오렌지 글로우 링. 탭/450ms 롱프레스(`pointerdown`)로 SeeReal 실행: 0장은 탭·롱프레스 모두 사진 고르기(`srGo`), 1장+는 탭→`openSrView('me')`(하단 `+ 한 장 더 올리기`·`삭제`), 롱프레스/`+`→새 SeeReal 추가. `renderStoryRing()`은 `renderHome()`에서 호출.
- **당근 히스토리**: 상단 `.hcarrot` → 샵(`#shopTabs`)에 `히스토리` 탭 추가. 적립은 `econ().parts`(세션·wallet.bonus에서 자동 도출), 차감·구매·되돌리기는 새 필드 `st.carrotLog`(`logCarrot(amt,label)`)에 기록해 `carrotHistory()`가 합쳐 최신순 표시. `spend()`·질문 되돌리기·배너 구매가 기록. 기록 전 `wallet.spent` 잔액은 `이전 샵 구매 합계` 한 줄로 보정. 샵이 Lv.2 미만으로 잠겨 있어도 탭은 보이고 히스토리를 볼 수 있다.
- **삭제**: `tgConfirm()` 앱 톤 확인 모달(`#cfmDlg`). 날짜 상세·오늘 카드 각 시도 `삭제`(`delAttempt` — take가 남으면 take만 빼고 마지막 take면 세션 삭제, 번호 재정렬), SeeReal `삭제`(`delSeereal` — 날짜 상세 `srg-dtop`, 내 SeeReal 뷰어 `srvdel`).
- **피드백 광고 UX**: `#saved`의 `[피드백 보기]`를 누르면 `openDone` 후 `openFbAd()` 3초 게이트가 자동 실행되어 교정 피드백이 열린다. `[그냥 올리기]`(`justPost`)는 피드에 공유하고 닫는다. `#fbGate`도 `[피드백 보기]`/`[그냥 올리기]` 두 버튼(광고 문구 제거).
- **받아쓰기 없음·짧음 → 다시 시도**: `finish()`에서 15단어 미만이면 세션을 저장하지 않고 `openNoSpeech()` 전면 안내(빈 발화: "인식된 문장이 없어. 영어로 한 번 더 말해 볼래?", 1~14단어: 너무 짧아 변형 + N/15단어 미터). 데일리·SeeReal·사진 일기 공통, `다시 말하기`는 같은 모드로 재시도.
- **완료 후 홈**: 오늘 완료 시 `dayDetail`이 `.att-today` 카드(1차 시도 완료 배지 + 단어·길이 + 삭제 + 미니 플레이어 + `[내 답변 보러 가기]` + `[한 번 더 도전]`→`startFlow(false)`)를 보여 주고 바로 아래 `같은 질문 멤버 답변 N개 보기` 버튼을 유지한다.
- **추천 표현 매칭**: `phrases.js`에 `PHRASE_TOPICS`(food·cook·coffee·phone·friends·weekend·trip·work·morning·weather·health·hobby·home·family·shopping·media·study)와 `PHRASE_TOPIC_RULES` 추가. `pickPhrases()`가 질문에서 첫 주제를 골라 주제 표현 4개(사용한 것 제외, 북마크 안 한 것 먼저) + 카드 1장을 반환.
- **전 탭 UI 통일**: v140 스타일 블록에서 피드·단어장·마이·샵·완료/피드백·다이얼로그의 카드/버튼/칩/빈 상태/모달을 홈 시그니처(잉크 1.5px 테두리 + `0 3px 0 #111827`, 버터 크림, 코발트/라임/당근, `#tgi-*`, 3번 당근 `carrot-vivid.png`)로 통일. 피드 `혼자 하기` 버튼은 `.sw` 토글 스위치의 고정 48px 폭을 덮어써서 글자 잘림이 없도록 `width:auto`로 수정. 주요 이모지(🎧/✨/🎙️/📊/🥕/🔥 등)를 자체 SVG·당근 이미지로 교체.
- `sw.js` `VERSION = 'tgdaily-v140'`. `?debug=1` QA 도우미 `tgDebug.finishQa·qaSeeReal·qaCarrot`.

## v141 (2026-12-19, 은진님 "내 토끼가 전신 나와야하는데!")

- **상단 스토리 링 전신 토끼 아치 프레임**: 원형 54×54 링 안에서 얼굴만 보이던 크롭(`transform:translateY(-12%) scale(1.7)`)을 없애고, 세로 살짝 긴 아치 링 **48×54**(`border-radius:24px 24px 17px 17px`, 점선 2.5px 라임 / 완료 3px 당근 오렌지, 헤더 높이 54px 그대로)로 바꿨다. `.storyav` 안(`border-radius:20px 20px 13px 13px`)에서 `.storyav .rv-fig{height:91%;bottom:2%;font-size:91cqh}`로 전신 토끼를 레벨 크기와 무관하게 꽉 채워 귀 끝부터 발·팬티/코스튬까지 아치 곡선에 잘리지 않고 다 보인다(아치 안 실루엣 100% 유지 확인). `.storyplus`는 `right:-6px;bottom:-3px;width:20px;height:20px`. `@media (min-width:720px)`는 54×60 아치(`border-radius:27px 27px 19px 19px`, `.storyav` 22px 22px 14px 14px). 코스튬·기본 팬티는 `renderStoryRing()`이 `myRabbit(...,{still:true})`로 그대로 그려 샵에서 입기/벗기 후 홈으로 오면 즉시 반영된다.
- `sw.js` `VERSION = 'tgdaily-v141'`.

## v142 (2026-12-19, 은진님 — 시리얼로그 핀터레스트 2열 그리드 · 전체 공개 · 읽음 표시 · 헤더 닉네임 · 홈 정리)

- **시리얼로그(SeeReal Log) 전체 공개 피드**: 피드의 SeeReal 가로 캐러셀(`srcard`·`srWaitCard`)을 핀터레스트 2열 Masonry(`.srgrid{column-count:2}` · `.srtile`)로 교체했다. 헤더는 시리얼 로고 + `시리얼로그` + `SeeReal Log` 배지 + 남은 시간 + 미리보기/잠그기. 안내 한 줄은 `.srlogguide` — "시리얼로그는 **진짜(Real)** 내 일상을 보고(**See**) **30초 영어**로 남기는 기록". 카테고리 칩 `전체·일상·카페·여행·작업·OPIc`(`srCat`, `.srchips` 가로 스크롤). `social.js`의 `window.SOCIAL_SEEREAL_LOG`에 글로벌 유저 12명(Mina·Leo·Sora·Noah·Yuna·Alex·Hana·Theo·Riko·Chloe·Jay·Nari) + 기존 멤버 3명(Jun·Junini·Tei의 `seereal.src`) = 15장. 사진은 `assets/seereal/*.webp`(720px, 4:5/3:4/9:16/1:1 비율 변주 `ar`: p45·p34·p916·p11).
- **읽음/안 읽음**: 안 읽음 타일은 일렉트릭 라임 `#C8FF3D` `● NEW` 배지 + 코발트 2.5px/잉크 테두리, 읽음 타일은 도트 없이 얇은 테두리·채도를 낮춘다. 읽음 상태는 `st.srRead = {cardId: ts}`(localStorage `tgdaily-v1`, `normSt()`가 기본값 채움). 타일을 탭하면 모달이 열리고 **닫으면**(✕·ESC·배경 클릭·따라 말하기) `srMarkRead()`로 읽음 처리 후 피드를 다시 그린다. 헤더 아래 `안 읽은 N개` 칩.
- **몰입형 30초 플레이어 `#srPlayer`**: 랭플릭스식 풀스크린 다크 모달(430px · 100dvh). 사진 히어로 + 이름/연속/배지/길이 + 큰 재생 버튼 + 진행 바/시간, 오늘의 한 문장(표현 하이라이트) + 원문 보기, 표현 목록 `+ 담기`, 하단 5버튼 **0.8× · 반복 · 원음/교정 · + 표현 줍기 · 따라 말하기**(`srpCtl` — 0.8배속은 audio.playbackRate/TTS rate, 반복은 실제 재생 반복, 따라 말하기는 `speakExpr`로 녹음 흐름).
- **잠금 상태**: 오늘 내 시리얼로그 미업로드 + 미리보기 전이면 `.srgridwrap.locked` — 2열 그리드가 블러 실루엣으로 비치고 그 위에 `+ 오늘의 순간 남기기`(srGo)와 미리보기 버튼.
- **피드 정리**: 피드 탭의 `오늘 스터디 인증` 보드(`#chkBoard`)와 그 안의 전원 퀘스트 카드를 뺐다 — 피드 진입 시 주간 랜덤 챌린지 → 내 스터디 방/전체 피드/길드 → 시리얼로그 그리드. 시리얼로그는 전체 피드 탭에서도 보이고 길드 탭만 숨긴다. 전체 피드 필터 문구 `SeeReal만` → `시리얼로그만`.
- **홈 오늘 스터디 드로어로 이동 (v142 추가)**: 피드에서 빼낸 `오늘 스터디 인증`·`전원 퀘스트`를 홈 상단 `오늘 스터디` 알약을 누르면 열리는 토글 드로어(`#homeChk`, `renderHomeChk`, 기본 닫힘)로 옮겼다. 제목 `오늘 스터디 인증 4/5명 완료`, 라임 진행 막대(`#homeChk .sch-status .chkbar`), `전원 퀘스트 🥕 +2` 배지(달성/나 제외 상태), 5인 토끼 아바타(미인증 멤버 탭 → SeeReal 뷰어의 콕 찌르기), `남은 시간` + `1분 말하고 인증 ›` CTA, `티켓 · 오늘 쉬어가기`, 다음 주 예약. 전원 퀘스트 🥕 +2 지급(`grantQuest`)은 `renderHome()`에서도 확인한다(피드 보드가 없어져 `renderCheckin`이 돌지 않기 때문에).
- **홈 헤더 닉네임**: 스토리 링 옆 `TalkyGrow` 워드마크 → 내 닉네임(`#brandName` = `st.profile.name||'나'`, 마이에서 이름을 바꾸면 즉시 반영). 그 아래 부제는 `시리얼로그 남기기`(0장) / `오늘 시리얼로그 · N장`(1장+, 분수 없음). 홈 `#srEntry` 카드 제목도 `시리얼로그 SeeReal Log` + 안내 한 줄.
- **홈 순서**: `homeOrder()`가 `#srEntry`를 달력 바로 위로 옮긴다 — 아직 안 했으면 `#secDay → #srEntry → #secCal`, 오늘 완료했으면 `#srEntry → #secCal → #secDay`(오늘 완료 시 달력이 먼저 오는 규칙 유지).
- `sw.js` `VERSION = 'tgdaily-v142'`.

## v143 (2026-12-19, 타이머 화면 — 은진님 시안 확정)

- **대표 토끼 얼굴 + 이름표 타이머**: 링·만화 토끼·"Let's Think!/Start!" 팝업을 숨기고(`#session .mid`, `#sTrigger`, `#meter` display:none) `#tFig`를 쓴다. 토끼는 `assets/rabbit/face/`의 `body.webp`(머리·몸통) + `earL.webp` + `earR.webp`(접힌 귀) + `earUp.webp`(왼귀를 뒤집어 만든 펴진 오른귀) 네 장을 겹치고, 흰 스티커 테두리는 이미지에 들어 있다. 시간은 얼굴 아래 흰 알약 `.tpill`(`#tClock`, 진행 `#tFill` — 생각 연코발트, 녹음 라임). `tick(sec,done,isRec,el0)`가 `#clock`과 함께 갱신한다.
- **라벨·제목**: `showTrig()`가 이제 팝업 대신 `#phase`(WARM UP / ON AIR, `.live`)와 제목 `#sHead`(`Plan your talk.` / `Talk it out.`)를 바꾼다. 글꼴 Unbounded 800/900은 `assets/fonts/`에 직접 둔다(오프라인 캐시).
- **키워드**: 생각 15초에 `#kwBox`에서 영어·한국어 키워드를 6개까지 적는다(`kwForm`, 칩을 누르면 빠짐). 입력칸에 포커스가 있으면 생각 타이머가 멈추고 나가면 이어진다(`kwPause`). 녹음 중에는 `#kwStrip`에 보이고, 받아쓰기에 나온 영어 키워드는 라임으로 지운다(`kwMark()`, 0.5초마다). 세션에 `kw:[문자열]`로 저장한다(없으면 필드 없음). SeeReal은 키워드 칸을 띄우지 않고, 사진 화면은 토끼 없이 알약만 보인다.
- **귀 반응**: `startMeter()`가 3초 넘게 조용하면 `#session.silent`(접힌 귀가 펴지며 두 귀 길어짐 + `!`), 소리가 나면 `.talking`(`--lvl`만큼 귀 움찔 + 양옆 음파 막대 `.teq`). 생각 중에는 귀가 천천히 까딱인다.

## v144 (2026-12-19, 은진님 "시리얼을 아무리 올려도 Today's quest를 성공해야만 해")

- **인증 규칙**: `QUEST_FROM='2026-12-19'`부터 오늘 인증·연속·총 연습일·주간 미션은 데일리 질문(Today's Quest, `kind`가 `seereal`·`photo`가 아닌 세션)이 있어야 한다. `econ()`이 그날 `ask`가 없으면 `rec`에서 빼고(`srOnly`) 당근만 `SeeReal 30초 🥕+1`로 따로 준다. `doneDays()`도 같은 기준(`certSess`). 그 전 기록은 예전 규칙(아무 종류 하나면 인증) 그대로라 지난 연속·당근은 안 바뀐다.
- **스터디 인증 칸**: 기존 포맷 유지(퀘스트+SeeReal 오렌지 링+당근, 퀘스트만 라임 링+✓, 미완료 점선, 쉬어가기 달). 새 상태 `sronly`(SeeReal만): 흐린 토끼 + 연한 오렌지 점선 + 왼쪽 위 시리얼 **누끼 스티커**(`.srcut`, `assets/rabbit/seereal.png`에 흰 외곽선 drop-shadow) + 아래 `퀘스트 남음`. 완료 수에는 안 들어간다.
- SeeReal 저장 화면에서 오늘 아직 인증 전이면 `.srqhint` "오늘 인증은 Today's Quest까지 해야 완료돼".

## v145 (2026-12-19, 은진님 승인 — 퀘스트 = 영어로 1분 말하기)

- **오늘의 퀘스트 = 영어로 1분 이상 말하기.** 모드는 상관없다(데일리 질문 1분·3분, OPIc, 앞으로 생길 리그전 등 `mode>=60`인 말하기). SeeReal·사진(30초)은 덤이라 인증이 아니다(당근 +1만). `certSess()`에 `mode>=60` 조건. 새 말하기 모드를 만들 때 60초 이상이고 `kind`가 `seereal`/`photo`가 아니면 자동으로 인증된다.
- 화면 문구 "Today's Quest"/"데일리 질문" → "1분 말하기": 인증 칸 SeeReal만 상태 아래 `말하기 남음`, 접근성 라벨, SeeReal 저장 화면 안내 "오늘의 퀘스트는 영어로 1분 말하기야. SeeReal은 덤!".

## v146 (2026-12-20, 은진님 — 닉네임 · 시리얼로그 사진 시트 · SeeReal 장마다 당근 · 잠수 · 챌린지 일정)

- **닉네임**: 마이 → 설정 맨 위 `닉네임` 칸(`#nickForm`/`#nickIn`, 20자, `saveNick()`). 저장하면 홈 머리 `#brandName`·스터디 방 이름이 바로 바뀐다(프로필 카드 ✏도 `saveNick` 사용). 홈 머리 부제 `#storySub`는 0장이면 숨기고(`시리얼로그 남기기` 문구 삭제), 1장 이상이면 `오늘 시리얼로그 · N장`.
- **시리얼로그 사진 시트 `#srPick` 리디자인**: 코발트 히어로(시리얼 로고 `assets/rabbit/seereal.png` 스티커 · `SEE · REAL · 30 SEC` 라임 킥 · `시리얼(SeeReal)로그` 제목) + 버터 크림 본문 3줄(`너의 오늘을 30초로 들려줘` / `친구들이랑 영어로 일상을 나눠 봐` / `한 장 올릴 때마다 당근 1개! · 하루 5장까지`) + 스티커 버튼 2개(라임 `지금 찍기` `#tgi-cam`, 흰색 `앨범에서 고르기` 새 심볼 `#tgi-image`) + 흰 원형 ✕(`.srpx`, `data-x`). 시스템 이모지·LIVE 보너스 문구 없음.
- **SeeReal 당근**: `SR_FROM='2026-12-20'`(`SR_MAX=5`와 함께 `QUEST_FROM` 아래로 옮김)부터 카메라·앨범 상관없이 SeeReal 한 장마다 `SeeReal 30초` 🥕+1, 하루 최대 5장(`econ()`의 `srN`). 카메라 보너스(`st.social.srLive`)는 더 주지 않고 예전 것은 `wallet.bonus`에 그대로. 내 목소리 보너스는 하루 1번 "보너스 당근 1개 더"로 문구 정리. 저장 화면의 새 당근 줄은 같은 줄이 여러 번 생겨도 보이게 `newParts()`로 센다. 인증 규칙은 v145 그대로(1분 이상 말하기만 인증).
- **잠수 → v148에서 쉬기로 되돌림**(화면 문구만, 저장 필드 `restWeeks`·`restToday` 그대로): `잠수 N/2`, `오늘 잠수`, `잠수 중 · 다시 참여`, `잠수 소진`. 인증 칸 쉬는 사람은 `잠수 중`, 2일+ 무응답 예시 멤버(`idle`)는 `연락 두절`, 전원 퀘스트 배지 `나 제외` → `잠수 중`(달 아이콘), 상태 `잠수 중 · 꿀잠`. `setRest()`가 `w.left`(없는 값)를 보던 버그를 `restTickets().left`로 고쳤다.
- **놓친 날 처리 `autoDive()`**: 기록을 다 읽은 뒤(`loaded`) 챌린지 모드에서 어제가 미인증이면 그 주 잠수가 남았을 때 자동으로 1번 쓰고 토스트 `어제는 잠수권으로 쉬었어`, 없으면 `실패`로 적는다. 새 필드(더하기만): `st.restLog`(`{날짜:'me'|'auto'}` — 주가 바뀌어도 지난주 사용 수를 안다, `restTickets()`는 `restWeeks.used`와 이것 중 큰 값), `st.social.dive`(`{날짜:'auto'|'rest'|'fail'}`). 한 번도 인증 안 한 새 사용자는 건너뛴다. 연속·방패(`guardStreak`)와는 별개.
- **홈 스터디 드로어 콕**: `renderHomeChk()`의 아직 안 한 멤버 칸 아래 `콕` 버튼(`pokeBtn(m,'pokemini',true)` — 하루 1번, 취소 없음, `st.social.nudges`). 칸은 5줄 grid(`#homeChk .chkm`), 버튼 없는 칸은 `.pkslot`.
- **주간 랜덤 챌린지 일정**: `chPhase()` — 일요일 20시(로컬) 전 `open`(예약 토글), 20~22시 `closed`(`이번 주 예약 마감 · 밤 10시 매칭` / 예약했으면 `예약 완료 · 밤 10시 매칭`), 22시~ `matched`(예약했으면 `ensureMatch()`가 social.js 멤버 1~4명을 랜덤으로 골라 `st.social.challenge.match={week,members,ts}` 저장 → `매칭 완료 · 월요일 시작` + `나 + 이름들 · N명`). 월요일부터 `weekMatch()`가 있으면 `boardMembers()`가 매칭된 멤버만 보여 준다. 규칙 문구 `월요일 시작 · 주 5회 인증 · 잠수 2번` / `일요일 밤 8시까지 예약 → 밤 10시 랜덤 매칭 · 2~5명`.
- **피드 상태 바 `renderChkMode()`**: `● 랜덤 챌린지 진행 중` + `N명 · 이번 주 M/5 · 잠수 L/2` + 주 5칸 라임 체크(`.cmweek`, `weekDone()`) / 혼자면 `● 혼자 모드 진행 중` + `압박 없이 내 기록만 · 이번 주 N일 말했어`.
- `?debug=1` 패널: `잠수 0/2·1/2·2/2`, `예약 마감(일 20시)`·`매칭(일 22시)`(`tgDebug.chPhase('closed'|'matched'|null)`), `어제 놓침 처리`(`tgDebug.autoDive()`).
- `sw.js` `VERSION = 'tgdaily-v146'`.

## v147 (2026-12-20, 은진님 "질문이 긴 경우 띄어쓰기가 애매해")

- **오늘의 질문 띄어쓰기**: 홈 `.qcard .qtext`의 자간을 `-.04em` → `-.022em`(긴 질문 `.long`은 `-.018em`)으로 덜 좁히고 `word-spacing:.14em`(`.long` `.16em`)을 더해 단어 사이가 붙어 보이지 않게 했다(마지막 `<style>` 블록, 글자 크기는 그대로).
- `sw.js` `VERSION = 'tgdaily-v147'`.

## v148 (2026-12-20, 은진님 "잠수 말고 쉬는 걸로 바꿔줘")

- v146의 `잠수` 화면 문구를 모두 쉬기로 되돌렸다(저장 필드·함수 이름은 그대로): `쉬기 N/2`, `오늘 쉬기`, `쉬는 중 · 다시 참여`, `쉬기 소진`, 인증 칸·전원 퀘스트 배지 `쉬는 중`, 규칙 `월요일 시작 · 주 5회 인증 · 쉬기 2번`, 피드 상태 바 `쉬기 L/2`, 놓친 날 토스트 `어제는 쉬는 날로 처리했어`. 2일+ 무응답 예시 멤버는 `연락 두절` 그대로.
- `sw.js` `VERSION = 'tgdaily-v148'`.

## v149 (2026-12-20, 은진님 문구 요청)

- 챌린지 규칙 문구(`challengeReserveRow()`의 `.chrule`)를 `월요일 시작 · 최소 주 5회 인증 · 최대 쉬기 2번 가능`으로 바꿨다. 360px에서 한 줄.
- `sw.js` `VERSION = 'tgdaily-v149'`.

## v150 (2026-12-20, 은진님 모아서 "일단 고쳐")

- **질문 바꾸기 창 `#rerollDlg`**: 머리의 `닫기` 버튼을 뺐다(아래 `취소`로 닫는다, 배경 클릭도 닫힘).
- **녹음 화면 라벨**: `record()`의 `#phase`를 `녹음 중` → `ON AIR`(`.live`, WARM UP과 같은 스타일). debug 미리보기도 `WARM UP`/`ON AIR`.
- **피드 상태 바 이번 주 칸**: `.cmweek` 위에 `이번 주 인증 · M/5 · 5칸 채우면 성공` 줄(`.cmweekl`), 빈칸에는 1~5 번호.
- **시리얼로그 타일 `srTile(c,peekOnly)`**: 카테고리 칩(`SR_CATS`/`srCat`는 남아 있지만 안 그림)과 타일의 카테고리·연속·초(`.srdur`)·`NEW` 알약을 뺐다. 사진 위에는 이름 칩(`.srwho2`, 반투명 알약)과 안 읽음 라임 점(`.srdot`)만, 사진 아래 흰 띠에 **핵심 문장 한 줄**(`.srline`, 말줄임, 표현은 라임 `mark`; 표현이 뒤쪽이면 앞을 `…`로 줄여 형광펜이 보이게).
- **내 스터디 방**: 시리얼로그 그리드는 `boardMembers()` 멤버 것만 + 아래 `전체 시리얼로그 보기 ›`(`.srmore` → 전체 피드 탭). 전체 피드는 15장 모두.
- **잠금·살짝 보기**: `seeRealLocked()` = 오늘 내 SeeReal 없음(미리보기로는 안 풀린다). `seeRealPeek()`(`st.ui.srPeek`)면 맨 위 `SR_PEEK=4`장만 사진 썸네일(문장은 `내 시리얼로그를 올리면 보여`, 눌러도 플레이어 대신 `openSrLockTip()` 안내), 나머지는 블러 + 잠금 카드. 잠금 카드 버튼 두 개(`오늘의 순간 남기기` / `살짝 미리보기`)는 `.srlockbtns` 안에서 같은 폭(최대 260px)·높이 46px로 가운데 정렬. 헤더 버튼은 잠겨 있을 때만 `살짝 보기`/`미리보기 닫기`.
- `sw.js` `VERSION = 'tgdaily-v150'`.

## v151 (2026-12-20, 은진님 "시리얼로그 블록 정렬 맞춰줘")

- 홈에서 `#srEntry`(시리얼로그 카드) 바로 아래 달력 `#secCal`이 간격 없이 붙어 있던 것을 고쳤다. 원인은 예전 `#secCal{margin-top:0}`이 `.hcal{margin-top:14px}`를 이긴 것. `.sheet>` 안의 `#secDay`·`#srEntry`·`#secCal`이 어떤 순서로 와도 사이 간격은 14px(마지막 `<style>` 블록, `!important`).
- `sw.js` `VERSION = 'tgdaily-v151'`.

## v152 (2026-12-20, 은진님 — 피드를 데일리 퀘스트 · 시리얼로그 · 길드로 나누기)

- **피드 큰 탭**: `.feedtabs`가 `data-fd` `quest`(데일리 퀘스트) · `sr`(시리얼로그) · `guild`(길드). 상태는 `feedTab`, 예전 `feedMode`는 이제 **보기 범위**(`room` 내 스터디 방 / `all` 전체)로만 쓰고 탭 아래 알약 토글 `#feedScope`(`renderFeedScope()`, 길드·같은 질문 보기에서는 숨김)로 바꾼다.
  - 데일리 퀘스트: 랜덤 챌린지 상태 바 `#chkMode` + Today Topic 카드(`#feedList`). 전체 범위면 `전체 데일리 퀘스트` 안내 + 최신순/인기 표현순(`시리얼로그만` 필터는 뺐다).
  - 시리얼로그: `#srFeed`만(잠금·살짝 보기·내 슬롯). 범위 토글이 스터디 방 멤버 것만 / 전체 15장. `전체 시리얼로그 보기 ›`는 범위를 전체로 바꾼다.
  - 길드: `renderGuild()` 그대로.
- **바로가기**: `openFeedTab(t,scope)`가 탭을 고르고 맨 위로 연다. 홈 `#srEntry`·SeeReal 저장 화면 `SeeReal 피드 보기`·뷰어·5장 다 올렸을 때는 시리얼로그 탭, 실시간 피드 카드는 데일리 퀘스트 탭. **같은 질문 멤버 답변 보기**(`openShqSheet`)는 피드 끝으로 스크롤하지 않고 데일리 퀘스트 탭 맨 위에 같은 질문 배너 + 답변을 연다. 아래 버튼은 `데일리 퀘스트 전체 보기`.
- **시리얼로그 사진 시트 제목**: `시리얼(SeeReal)로그` → `시리얼로그` + 뒤에 라임 칩 `SeeReal Log`.
- `sw.js` `VERSION = 'tgdaily-v152'`.

## v153 (2026-12-20, 은진님 — 시리얼로그 탭 정렬 · 처음엔 가림 · 데일리 퀘스트에 그날 질문 + 멤버 답변)

- **시리얼로그 탭 정렬**: `.srgrid`를 `column-count` 대신 두 줄 grid(`.srcol` 두 개)로 바꾸고, `masonry()`가 사진 비율(`AR_H`)로 키를 어림해 낮은 쪽 줄에 넣는다 — 양쪽 폭이 같고 맨 위가 맞는다. 잠금 카드 `.srlockin`은 그리드 폭 그대로, `전체 시리얼로그 보기 ›`는 높이 48px에 글자 세로 가운데.
- **처음엔 가림**: `st.ui.srPeek`는 더 이상 저장되지 않는다 — `normSt()`가 앱을 열 때마다 `false`로, 시리얼로그 탭에 새로 들어올 때도 `false`. 살짝 보기 장수는 카드 수에 따라 `5장 이상 4 · 3~4장 2 · 그 밖 1`(나머지는 늘 잠김).
- **데일리 퀘스트 탭**: 챌린지 바 아래 맨 위에 **오늘의 질문 · 멤버 답변**(`renderSharedList(box,true)` — 닫기·전체 보기 버튼 없는 inline 판, 내가 오늘 1분 말하기 전에는 블러 잠금) → 그 아래 `다른 질문 기록`(같은 질문 카드와 겹치는 것은 뺀다). 홈 `같은 질문 멤버 답변 보기`는 예전처럼 챌린지 바 없이 같은 질문 배너 화면(`feedQ`).
- `currentQuestion()`은 `st.today`가 아직 없으면 `null`, `sharedFeed()`도 빈 값을 돌려준다(피드로 바로 열 때 오류 방지).
- `sw.js` `VERSION = 'tgdaily-v153'`.

## v154 (2026-12-20, 은진님 — 질문 카드 날짜 이동 · 문구 · 연속 칩 정리)

- **질문 카드 머리**: `같은 질문 · 지금 나의 질문` 문구를 없애고 `‹ 12월 20일 (일) [오늘] ›` 날짜 이동(`dayNav()`) + `오늘의 질문`/`그날의 질문`(`.shkick`) + 질문. 닫기 ✕(같은 질문 화면에서만)는 오른쪽 위 절대 위치.
- **날짜별 질문 `feedDay`**: `feedDays()` = 내가 데일리 말하기를 한 지난 날 + 오늘. `dayQuestion(k)`는 오늘이면 오늘의 질문, 지난 날이면 그날 내 첫 데일리 세션의 질문. `sharedFeed()`가 그 날 질문으로 멤버 답변을 모은다. **잠금은 오늘만**(오늘 아직 안 말했으면) — 지난 날은 내가 한 날만 넘겨지니 늘 열려 있다(오늘 못 해도 어제 한 날 답변은 볼 수 있다). 아래 `다른 질문 기록`도 그날 질문과 겹치는 카드는 뺀다.
- **연속 칩**: 피드 카드·친구 페이지 이름 옆 불꽃 칩(`.fs`)의 라임 배경을 빼고 불꽃 아이콘 + 숫자만.
- `sw.js` `VERSION = 'tgdaily-v154'`.

## v155 (2026-12-20)

- 질문 카드 라벨(`.shkick`)을 `오늘의 질문`/`그날의 질문` → `Today's Question`/`That Day's Question`.
- `sw.js` `VERSION = 'tgdaily-v155'`.

## v156 (2026-12-20, 은진님 "이것도 홈 화면처럼 질문이 강조되게")

- 피드 데일리 퀘스트 질문 카드(`.shban`)의 질문 `.shq2`를 홈 `.qcard .qtext`와 같은 스타일로(Plus Jakarta Sans 800, `clamp(20px,6.6vw-3.2px,25px)`, 넓은 화면 28px, 자간 -.022em·단어 간격 .14em). 라벨 `.shkick`(`Today's Question`)은 홈 카테고리 칩처럼 작은 크림 알약 대문자.
- `sw.js` `VERSION = 'tgdaily-v156'`.
## v157 (2026-12-20, 은진님 — 새 당근 패턴 팬티 토끼 · 귀 3단 상태 · 4인 슬림 스터디 보드 (IMG_0841))

- **기본 토끼 교체**: `attachments/2026-12-20/IMG_0826`(당근 패턴 팬티 토끼, 한쪽 접힌 귀)에서 크림 배경·그림자·워터마크를 제거한 투명 컷아웃(461×900 RGBA WebP)으로 `assets/rabbit/base.webp`를 교체했다. 실루엣은 v142 base.webp의 알파를 형상 사전으로 쓰고 경계를 이미지 그래디언트에 스냅(4x 래스터 안티에일리어스)해 만들었다.
- **타이머 얼굴 몸통도 새 옷으로**: v143 타이머 화면의 `assets/rabbit/face/body.webp`는 이전 base를 30px 여백 + 흰 스티커 테두리/다크 외곽선으로 감싼 그림이다. 같은 스티커 외곽선·실루엣은 유지하고 몸통 안쪽만 새 base 픽셀로 바꿔 당근 패턴 팬티로 맞췄다(귀 `earL`/`earR`/`earUp`은 그대로 — 생각 중 까딱/조용하면 귀 펴짐/말하면 귀 움찔이 이 귀들로 이미 동작).
- **귀 상태 2종 (`base-open.webp` · `base-listen.webp`)**: `IMG_0832` 3단(기본 한쪽 접힌 귀 / 귀 편 Both Ears Unfolded / 귀 쫑긋 Listening)에서 머리를 잘라 새 기본 토끼 몸에 합성(눈 위치 정렬, CUT=576 아래는 base 유지, 가로세로 461×900 동일). `rabbitView({ears})`의 `RABBIT_EARS`가 갈아 끼운다 — 생각 중(prep)=`open`, 녹음(듣는 중)=`listen`. v143부터 세션 화면은 `#tFig` 얼굴 리그를 쓰므로 기존 `#miniBunny`는 숨김 상태지만 상태에 맞춰 같이 바꿔 둔다. `sw.js` `FILES`에 두 파일 추가.
- **기본 스터디 멤버 5명 → 4명 (IMG_0841)**: `social.js` `SOCIAL_MEMBERS`에서 Heewoo를 빼고 `normSt()` 기본 `IDS`를 `['jun','junini','tei']`로 바꿨다(저장된 follow에 heewoo가 있어도 filter로 정리). 홈 오늘 스터디 드로어·알약은 나+3명 = `4/4명 완료` 기준. 랜덤 챌린지 `2~5명 랜덤 매칭` 문구와 `SOCIAL_GUILD`(OPIc 길드)의 Heewoo 항목은 별도 데이터라 유지.
- **인증 보드 상태 통일 (IMG_0841)**: `chkCell()` 상태를 `todo`(흑백 토끼+점선) / `done`(컬러 토끼+**라임 링 1종** + 라임 ✓) / `done srdone`(같은 라임 링 + ✓ + `assets/rabbit/seereal.png` **시리얼 미니 배지** 하나를 top-right) / `sronly`(SeeReal만 — 점선+시리얼 누끼 스티커+`말하기 남음`, v144 그대로) / `rest`(회색+달)로 정리. 기존 망고 골드·당근 오렌지 2색 구분과 당근 배지는 없앴다. (상태 클래스 이름 `sr`는 전역 스크린리더 전용 `.sr{position:absolute;width:1px;height:1px}`와 충돌하므로 `srdone`을 쓴다.)
- **보드 세로 슬림화**: `.chkrow` 4열(매칭 인원이 다르면 `renderHomeChk`가 `gridTemplateColumns`를 인원수로 지정), `#homeChk .chkm` 행 `64px 15px 14px 13px 27px`(아바타 46×64 아치, ≤380px에선 42×56). 콕 버튼 줄은 26px 유지.
- 주의: 이 v157은 v143~v156(타이머 화면·Today's Quest 인증·4인/시리얼로그 개편) 위에 새로 얹은 버전이다. `sw.js` `VERSION = 'tgdaily-v157'`.

## v158~v159 (2026-12-20, 은진님 — 3분 무료 연속 되살리기 제거 · 답변 시간 1분/2분 선택)

- **무료 3분 연속 되살리기 완전 제거**: `reviveState()`·`tryRevive()`·`REVIVE_GAP`·`st.broken`·`revivedMonth`를 지우고, 홈 `#alert`의 `N일 연속이 끊겼어 / 3분으로 되살리기 / 다시 시작` 배너, 샵 연속 보호 탭의 `되살리기 챌린지` 문단, 저장 화면의 `연속 되살리기 성공` 보상 칩, `.alert.lost` CSS를 없앴다. `guardStreak()`는 이제 방패가 모자라면 끊김 기록을 남기지 않고 그대로 연속이 끊긴다. 연속 방패(`SHIELD_MAX=2`, `SHIELD_PRICE=15`)와 주간 미션 티켓 2장은 그대로다.
- **답변 시간은 홈에서 고르지 않고 항상 1분으로 시작**: 홈 질문 카드의 `1분/2분` 선택 알약(`.seg`)을 완전히 없애고 `normSt()`가 `st.mode=60`으로 고정한다. 녹음 중(`phase==='rec'`, SeeReal 제외, `cur.mode===60`)에만 `#extBtn` **`+1분 더 (🥕 +1)`** 알약이 보이고, 누르면 `cur.mode`가 120으로 바뀌며 `tickExtend(60)`로 남은 시간·링 전체 길이를 60초 늘리고 `#clockSub`를 `2분 답변 (연장됨)`으로, 토스트 `🔥 +1분 연장! 완주하면 당근 +2`를 띄운 뒤 버튼을 숨긴다(최대 2분). `testFinish`·debug `speaking('rec')`도 `#extBtn`을 보여 준다.
- **당근**: 1분(`mode=60`)→`base=1`, 2분(`mode=120`, 연장 포함)→`base=2`. `econ()`은 `baseOfMode`로 60→1, 90·120·180→2를 주고 `rec.mode`로 정확한 라벨(`1분/1분 30초/2분/3분 답변`)을 남긴다. `lenLabel`·`modeLabel`·`renderAlert`·`copyFb`·`coach()`·월간 요약·주간 목록·`fbGateApplies`·`modeOf` 모두 60/120 기준으로 갱신하고, IndexedDB의 옛 180·90 기록도 라벨·당근이 깨지지 않게 호환한다. `ai.js`·Supabase `correct` 함수 `mode` 전달과 `privacy.html` 문구도 1분/2분으로 맞췄다.
- `sw.js` `VERSION = 'tgdaily-v159'`.

## v160 (2026-12-20, 은진님 — 5인 스터디 보드 복원 · 3단계 상태 구분 · 시리얼로그/프로필 탭 분리 · 홈 내 토끼 미니미 히어로)

- **5인 스터디 보드 복원**: `social.js` `SOCIAL_MEMBERS`에 Heewoo를 되살리고 `normSt()` 기본 `IDS`를 `['jun','junini','tei','heewoo']`로 되돌렸다. v157에서 4인으로 줄며 `follow`에서 빠진 기존 사용자에게는 `st.migrate160`으로 Heewoo를 한 번만 다시 넣는다. 홈 머리 알약 `오늘 스터디 N/5`, 보드 `.chkrow` 5열(`gap:5px`, 아바타 46×64, ≤344px 40×56). `renderHomeChk`의 멤버 줄은 `repeat(인원수)` 그대로.
- **3단계 상태 구분 + 범례**: `chkCell()` — 미인증 `.todo` = 회색 점선 링 + 흑백 토끼 + `미인증` 라벨 / 1분 인증 완료 `.done` = 라임 링 + 라임 ✓ / 시리얼로그까지 `.srdone` = 당근 오렌지 링(바깥 오렌지 2px 더블 링) + 오렌지 ✓ + 시리얼 미니 배지(버튼). SeeReal만 올림 `.sronly`는 그대로(점선 + 시리얼 스티커 + `말하기 남음`). 홈 드로어 멤버 줄 아래 `.chklegend` 한 줄(`미인증 · 1분 인증 완료 · 시리얼로그까지`).
- **탭 대상 분리**: 아바타(링)·시리얼 미니 배지(`.srmini`) = 오늘 시리얼로그가 있으면 시리얼로그(`openSrPlayer(id)` → `#srPlayer`, 내 것은 `openSrView('me')` → `#srView`), 없으면 그 사람 프로필 `openMember(id)`. 이름(`.nmbtn`) = 항상 프로필. `#srView` 상단 아바타·이름(`.srvname`)과 `#srPlayer` 작성자(`.srpprof`)를 탭하면 `openMember()`로 이동(멤버 id가 있을 때).
- **홈 내 토끼 미니미 히어로**: 홈 헤더 `.prof`를 그리드로 재배치(`.brandbar`/`.homebar`는 `display:contents`, `grid-template-areas:"story name carrot bell" "story bar bar wardrobe"`). 아치형 토끼 스토리 링 48×54 → **76×94**, `renderStoryRing()`이 `myRabbit(lv,{still:true,ears:'open'})`로 현재 레벨·코스튬/팬티·귀 편 토끼를 그리고 라임 레벨 칩 `#storyLv`(`Lv.N Name`)을 보여 준다. 탭 = 옷장(`go('shop')` / `#my/shop`), 꾹 누르기 = 시리얼로그 추가, `+` = 시리얼로그 추가. 오른쪽 위 당근 알약(`#chipCarrot`을 `.brandbar`로 이동) + 알림 벨, 아래 줄 `오늘 스터디` 알약 + 라임 `옷장 ›` 버튼(`#wardrobeBtn`, `go('shop')`). ≤379px·≤339px에서 알약을 컴팩트하게 줄여 가로 넘침을 없앴다.
- `sw.js` `VERSION = 'tgdaily-v160'`.

## v161 (2026-12-20, 은진님 — 시리얼로그 24시간 유효·만료)

- **24시간 TTL**: `SR_TTL_MS = 24*60*60*1000`. `srStamp(item)`가 시각(ms)을 확정한다 — `ts`/`createdAt`(숫자 또는 숫자 문자열) 우선, 없으면 예시 멤버의 `hoursAgo`(지금 기준 상대 시각) → `Date.now()-hoursAgo*3600000`, 내 세션은 `takes[0].ts`·`s`+타임스탬프 id·`date`(그날 23:59:59, 미래면 지금) 순으로 채운다. `isSrAlive(item, now=Date.now())`는 `0 <= now-ts < SR_TTL_MS`일 때만 true. `srLeftLabel(ts)`는 `23시간 남음`·`3시간 20분 남음`·`42분 남음` 문구.
- **내 시리얼로그 만료 정리**: `pruneExpiredSr()`가 `kind:'seereal'` 세션 중 24시간이 지난 것을 `sessions`와 IndexedDB(`idb.del`)에서 지우고, `ts` 없는 예전 기록은 `srStamp` 값으로 채워 `persist`한다. 앱 로드(`idb.all()` 직후)·`renderHome()`·1초 인터벌에서 실행하며, 1초 인터벌은 `[data-srleft]` 남은 시간 문구도 갱신한다(열려 있던 플레이어가 만료됐으면 닫고 토스트).
- **유효한 내 것만 세기**: `srTodayAll()`/`srToday()`/`srCount()`는 24시간 안에 든 내 시리얼로그만 센다(날짜 무관) → 홈 스터디 보드 `나`(`.srdone`/`.sronly`), 헤더 `시리얼로그 N장`(`#storySub`), `#srEntry` 카드, `#srView('me')`, `#srFeed` 내 슬롯·잠금 해제(`seeRealLocked()`), `liveLatest()`에 반영. 하루 5장 한도(`SR_MAX`)는 올린 날짜 기준 `srUploadedToday()`로 따로 센다(`srGo`, 저장 화면, 뷰어 `+ 한 장 더 올리기`, 피드 슬롯).
- **남은 시간 표시**: `#srEntry` 부제(`24시간 유효 · 23시간 59분 남음` / 0장이면 `… · 24시간 유효`), `#srFeed` 내 슬롯 줄(`.srleft`), `#srView` 사진 왼쪽 위(`.srvleft`), `#srPlayer` 상단 바(`.srpleft`)에 `⏳ N시간 M분 남음`을 살짝. 각 슬롯 `title`/`aria-label`에도 남은 시간.
- **다른 멤버 24시간 창**: `social.js`의 `SOCIAL_MEMBERS[].seereal`(Jun 2.5h·Junini 5h·Tei 8h)과 `SOCIAL_SEEREAL_LOG` 12명 모두 `hoursAgo`(0.5~15h)로 지금 기준 상대 시각을 가져 늘 24시간 안에 살아 있다. `srLogAll(includeExpired)`는 `ts`를 확정해 기본적으로 `isSrAlive`인 것만 돌려주고, `srLogById(id, true)`로 만료된 것도 찾을 수 있다. `chkSrDone(m)`·`srMemberData`·`liveLatest()`·`openSrView`·`openSrPlayer`가 만료를 거른다 → 만료된 멤버는 피드 그리드에서 빠지고, 5인 보드에서 `.srdone`(오렌지 링·시리얼 배지)이 아니라 1분 인증만 했으면 `.done`, 아니면 `.todo`로 보이며, `openSrPlayer(id)`/`openSrView(id)`를 불러도 열리지 않고 `24시간이 지나 만료된 시리얼로그야` 토스트.
- **QA**: `tgDebug.srState()`(ttl·유효 내 것·로그·전체 세션), `tgDebug.addSr(hours,id,legacyDate)`(몇 시간 전 시리얼로그 추가 · date만 있는 예전 기록), `tgDebug.setMemberSrAge(id,hours)`, `tgDebug.setLogSrAge(id,hours)`.
- `sw.js` `VERSION = 'tgdaily-v161'`.

## v162 (2026-12-20, 은진님 — 만료된 시리얼로그 당근·히스토리 보존)

- **만료 보관 `st.srArchive`**: `normSt()`가 `st.srArchive=[]` 기본값을 채운다. `srArchiveAdd(s)`는 만료 세션의 `{id, date, ts, carrots:1, label:'SeeReal 30초'}`를 `id` 기준 중복 없이 `st.srArchive`에 넣는다. `pruneExpiredSr()`가 만료된 `kind:'seereal'` 세션을 `sessions`·IndexedDB에서 지우기 전에 `!s.noCert`인 세션을 보관하고, 하나라도 보관하면 `saveSt()`로 저장한다. 사용자가 직접 지우는 `delSeereal()`은 보관하지 않는다(당근도 함께 빠짐).
- **`econ()`에 보관분 합산**: 살아 있는 시리얼로그와 겹치지 않게 `id`로 거른(`liveSr`) 뒤 날짜별 `srArchN`에 더한다. `SR_FROM`(2026-12-20) 이후는 살아 있는 세션 수 `srN` + `srArchN`을 합쳐 `min(SR_MAX, 합)`만큼 `SeeReal 30초` +1(`seereal` 카테고리) — 만료 전과 당근 총량·`말하기 종류별 당근`·`당근 히스토리`(`SeeReal 올리기`)·누적 당근·레벨이 똑같이 유지된다. `SR_FROM` 이전 만료분은 그날 데일리 답변(`rec`)도 살아 있는 시리얼로그(`srOnly`)도 없을 때만 하루 1개를 유지(만료 전 규칙 그대로). 보관분은 `rec`·연속·인증(`doneDays`)에는 넣지 않는다.
- **QA**: `tgDebug.srState()`에 `archive`(현재 `st.srArchive`) 추가.
- `sw.js` `VERSION = 'tgdaily-v162'`.

## v163 (2026-12-20, 은진님 — 1~5인 반응형 스쿼드 보드 · 통합 헤더 · 단일 상태 알약 · 실제 토끼)

- **통합 스쿼드 카드 `squadNodes()`**: 홈 `#homeChk` 드로어(와 `renderCheckin()`의 `#chkBoard`)가 같은 카드(`.hchk.schk.sqcard n{1..5}`)를 쓴다. 헤더 `.sqhead` 한 줄에 `🎯 전원 퀘스트`(1명이면 `🎯 혼자 완주 모드`) + `N/M 완료` 알약(`.sqcnt`) + `🥕 +2` 알약(`.sqcarrot`, 달성 시 노랑) + 접기 `✕`, 그 아래 라임 진행 막대 `.sqprog`. 예전에 따로 떠 있던 `.quest` 박스·겹친 이중 원형 배지(`.chk-ok`·`.srmini`·`.srcut`)·하단 3점 범례(`.chklegend`)·`.chkm` 칸은 홈 보드에서 완전히 뺐다.
- **실토끼 렌더러**: 나는 `myRabbit(stageOf(carrotsTotal()),{still:true})`(장착 코스튬까지 그대로), 다른 멤버는 `avHTML()`의 `assets/rabbit/base.webp`. 새로 그린 만화 토끼는 없다.
- **단일 상태 알약 `sqCell()`** — 상태 클래스는 전역 `.sr`/`.rest`와 부딪히지 않게 `q-todo`·`q-done`·`q-srdone`·`q-sronly`·`q-rest`, 알약은 `p-ok`·`p-sr`·`p-wait`·`p-poke`·`p-rest`로 접두어를 붙였다:
  - 미인증(`q-todo`): 흑백 토끼 + 점선 발판. 내 칸은 회색 알약 `대기`, 다른 멤버 칸은 오렌지 `콕 찌르기` 버튼(눌리면 `찌름 ✓`, 하루 1번 토스트).
  - 1분 인증(`q-done`): 풀컬러 토끼 + 라임 발판·글로우 + 라임 알약 `인증 ✓`.
  - 시리얼로그까지(`q-srdone`): 풀컬러 토끼 + 당근 오렌지 발판·글로우 + 오렌지 알약 `시리얼로그 ▶` → 탭하면 `openMemberSeeReal()`(`#srPlayer`/`#srView`). 아바타(링)도 같은 동작, 이름(`.sqnm`)은 `openMember()`로 프로필.
  - 시리얼로그만(`q-sronly`): 오렌지 점선 발판 + `시리얼로그 ▶`(aria/title에 `1분 말하기 남음`). 쉬는 중/연락 두절(`q-rest`)은 회색 발판 + 달 배지 + `쉬는 중`/`연락 두절`.
- **인원별 레이아웃 (`sqCount()` = 1~5)**: 1명은 빈 칸 대신 2열 솔로 히어로 `.sqsolo`(왼쪽 큰 실토끼·이름·`대기`, 오른쪽 `이번 주 매칭 인원이 없어 혼자 완주 모드야! 주 5일 채우면 🥕 +2` + 코발트 CTA `1분 말하고 인증 ›`), 2명은 큰 발판 2개 + 가운데 `1:1 듀오` 배지(`.sqduo`), 3명 `repeat(3,1fr)`, 4명 `repeat(4,1fr)`, 5명 `repeat(5,1fr)` 슬림 한 줄. 375px·320px에서도 가로 넘침 0·글자 잘림 0(≤380px·≤344px에서 토끼·알약 글자를 줄임).
- **디버그 스위처**: `?debug=1`일 때만 드로어 안에 `1명~5명` 칩 바(`.sqdbg`)가 보이고 `tgDebug.setSquadSize(n)`(=`st.dbgSquad`, `boardMembers()`가 앞의 n-1명만 세움)으로 1~5인을 바로 바꿔 볼 수 있다. 평소(비디버그)에는 숨김.
- `sw.js` `VERSION = 'tgdaily-v163'`.

## v164 (2026-12-20, 은진님 — 라임 인증 통일 + 인스타형 시리얼로그 사진 버블)

- **라임 = 오늘 1분 말하기 인증 하나만**: `sqCell()`의 `q-done`과 `q-srdone`은 **똑같이** 풀컬러 토끼 + 라임 발판·글로우 + 라임 알약 `인증 ✓`(`p-ok`, span). `q-todo`와 `q-sronly`는 **똑같이** 흑백 토끼 + 회색 점선 발판 + `대기`(나)/`콕 찌르기`(다른 멤버, `p-poke`). v163의 당근 오렌지 발판·오렌지 `시리얼로그 ▶` 알약(`p-sr`)은 없앴다 — "라임 포디움 오렌지 포디움 헷갈린다"는 피드백 반영.
- **인스타 스토리/노트 사진 버블 `.sqig`**: 시리얼로그를 올린(살아 있는 SeeReal) 멤버의 `.sqavw` 안, 토끼 오른쪽 위에 실제 시리얼로그 사진 썸네일 버튼을 띄운다. `sqSrPhoto(m)` = 내 것은 `srToday().photo`의 blob URL(`photoUrl`), 멤버는 `seereal.src || 'assets/social/'+seereal.photo+'.webp'`. 사진 URL이 없으면 코발트 배경 + 카메라 아이콘(`.sqigcam`) 미리보기.
- **사진 버블 스타일**: IG 그라디언트 링(`conic-gradient` 노랑→주황→핑크→퍼플) 2px + 흰 테두리 1.5px + 잉크 1.5px 외곽, 오른쪽 아래 ▶ 재생 배지(잉크 원 + 흰 테두리). 크기는 `calc(var(--avh) * .44)`로 1~5인·미디어쿼리(`--avh`)에 자동 스케일(375px 5인 23px, 2인 46px, 1인 56px). 위치 `top: var(--sry,-4px)`, `right: max(3px, calc(50% - var(--pw)/2 - var(--sro,6px)))`로 좁은 화면에서도 칸 밖으로 넘치지 않게 클램프. 완료 글로우도 `width:min(100%, calc(var(--pw) + 16px))`로 320px에서 넘침 없게 했다.
- **탭 동작**: 사진 버블(`.sqig`)과 아바타(`.sqav`)는 `openMemberSeeReal(m)`(오늘 시리얼로그 있으면 → `#srPlayer`/`#srView`, 없으면 프로필), 이름(`.sqnm`)은 `openMember()`로 프로필. `인증 ✓` 알약은 상태 표시 전용(span).
- **검증**: 로컬 390/375/344/320에서 1~5인 가로 넘침 0·글자 잘림 0·콘솔/페이지/4xx 에러 0. `sronly`에서 빈 사진 URL→카메라 미리보기, 내 SeeReal(`tgDebug.qaSeeReal()`)에서 blob 사진 버블→`#srView`, `srdone`에서 버블/아바타 탭→`#srPlayer`, 이름 탭→`#memPage` 확인.
- `sw.js` `VERSION = 'tgdaily-v164'`.

## v165 (2026-12-20, 은진님 — 시리얼로그 사진 버블 대신 시리얼로그 아이콘 뱃지)

- **시리얼로그 아이콘 뱃지 `.sqig`**: v164의 인스타형 사진 썸네일 버블·IG 그라디언트 링(`conic-gradient`)을 없앴다. 시리얼로그를 올린(살아 있는 SeeReal) 멤버의 `.sqavw` 안, 토끼 오른쪽 위에 **시리얼로그 아이콘**(`assets/rabbit/seereal.png` — `#srEntry`·SeeReal 카드에 쓰는 시리얼 박스+그릇 아이콘)을 흰 스티커 뱃지로 띄운다. v164에서만 쓰이던 사진 URL 헬퍼 `sqSrPhoto()`와 카메라 미리보기(`.sqigcam`)는 삭제.
- **뱃지 스타일**: 흰 배경(`#fff`), 잉크 테두리 1.5px `#141824`, `border-radius:30%`, 하드 오프셋 그림자 `2px 2px 0 #141824`, 안쪽 `.sqigi`에 아이콘 `object-fit:contain`, 오른쪽 아래 ▶ 재생 배지(`.sqigplay` 잉크 원 + 흰 테두리 1.5px). 크기 `calc(var(--avh) * .48)`로 1~5인·미디어쿼리(`--avh`)에 자동 스케일(390px 5인 27px·2인 54px·1인 61px, 375px 5인 25px). 위치 `top: var(--sry,-5px)`, `right: max(3px, calc(50% - var(--pw)/2 - var(--sro,6px)))` 클램프 그대로.
- **라임 포디움 통일 유지**: v164 그대로 `q-done`·`q-srdone`은 같은 라임 발판·글로우·`인증 ✓`, `q-todo`·`q-sronly`는 같은 흑백·회색 점선 발판·`대기`/`콕 찌르기`. 시리얼로그 유무는 뱃지가 말한다.
- **탭 동작**: 뱃지(`.sqig`)·아바타(`.sqav`) → `openMemberSeeReal(m)`(`#srPlayer`/`#srView`), 이름(`.sqnm`) → `openMember()`.
- **검증**: 로컬 390/375/344/320에서 1~5인 가로 넘침 0·글자 잘림 0·뱃지/▶ 칸 안 포함·콘솔/페이지/4xx 에러 0. `srdone` 뱃지 탭→`#srPlayer`, 이름 탭→`#memPage`, 아바타 탭→`#srPlayer`, `sronly`·내 SeeReal(`tgDebug.qaSeeReal()`) 뱃지 탭→`#srView` 확인.
- `sw.js` `VERSION = 'tgdaily-v165'`.

## v166 (2026-12-20, 은진님 "보이스룸 나중에 출시 예정이라고 하자")

- **보이스룸 = 나중에 출시 예정**: 길드 탭의 보이스룸 카드(`guildVoice()`·예시 `실시간 영어 수다방`)에서 빨간 `LIVE` 점과 가짜 `N명 접속 중`·접속자 칩을 빼고 크림 알약 `.gsoon` `나중에 출시 예정`을 단다. 버튼은 `🎧 1분 쉐도잉 해 보기`(`openRoom`), `#roomDlg`도 같은 알약 + `실시간 음성 대화 방은 나중에 출시 예정이야. 지금은 1분 쉐도잉으로 입을 풀어 봐.`(쉐도잉 타이머는 그대로). 길드 만들기 `주간 보이스룸 · 출시 예정`, 규칙 줄 `보이스룸 주 N회 · 나중에 출시 예정`, 빈 길드 안내 `보이스룸(출시 예정)`.
- 서버 쪽 길드(고정 방, 초대 코드)는 `supabase/migrations/20261222000000_guilds.sql`·`TGAPI.guild`에 있다(`docs/beta-server.md`). 화면은 아직 `social.js` 예시.
- `sw.js` `VERSION = 'tgdaily-v166'`.

## v167 (2026-12-20, 은진님 — 전원 퀘스트 커스텀 타깃 SVG + 상태를 색으로만)

- **커스텀 TalkyGrow 타깃 SVG `#tgi-sqtarget`**: 헤더 `.sqico`의 시스템 `🎯`를 자체 SVG로 교체 — `#141824` 잉크 테두리, `#D8F878` 라임 바깥 원, `#1A39B8` 코발트 안쪽 원, `#FF6B2C` 당근 오렌지 중앙 점·다트. `squadNodes()`가 `TGI('sqtarget')`를 쓰고 `.sqico`는 21px.
- **'인증 ✓'·'대기' 글자 알약 제거 — 색으로만 말한다**: `sqCell()`의 `.sqst` 상태 줄에 글자 없이
  - 인증(`q-done`·`q-srdone`): 풀컬러 토끼 + 라임 발판·글로우 + **라임 ✓ 동그라미 `.sqok`**(`--ck` 크기, `#C8FF3D` 배경·잉크 테두리·✓ 아이콘, 글자 없음, aria-label만).
  - 미인증(`q-todo`·`q-sronly`): 흑백 토끼 + 회색 점선 발판 + **회색 이름**(`#8A91A0`). 나는 **작은 회색 점 `.sqdot`**, 다른 멤버는 작은 **`콕` 버튼 `.sqpoke`**(손가락 아이콘 + `콕`, 누르면 당근 오렌지 테두리 `✓ 찌름`, 하루 1번 토스트 — 예전 '콕 찌르기' 알약에서 축소).
  - 쉬는 중/연락 두절(`q-rest`)은 기존 `쉬는 중`/`연락 두절` 태그(`.sqpill.p-rest`) 그대로.
  - v165 시리얼로그 아이콘 뱃지 `.sqig`(시리얼 박스+그릇 + ▶)와 탭 동작(뱃지·아바타 → `openMemberSeeReal`, 이름 → `openMember`)은 그대로.
- **크기 변수 `--ck`**: 5인 17px·4인 19px·3인 21px·2인 24px·1인 26px (≤380px 16/18/20/22/24, ≤344px 5인 15px) — 1~5인·320~390px 모두 가로 넘침 0·잘림 0.
- **검증**: 로컬 390/375/344/320에서 1~5인 `docW==winW`, 글자 잘림 0, 콘솔/페이지/4xx 에러 0. `q-done`/`q-srdone`은 `.sqok` 라임 ✓만(셀 텍스트에 '인증' 없음), `q-todo`/`q-sronly`는 `.sqdot`/`.sqpoke`·회색 이름·점선 발판·흑백 필터, 콕 클릭 → `찌름`(aria-pressed true), `sronly`·`srdone` 뱃지 탭 → `#srPlayer`, 내 SeeReal(`tgDebug.qaSeeReal()`) 뱃지 탭 → `#srView`, 이름 탭 → `#memPage` 확인.
- `sw.js` `VERSION = 'tgdaily-v167'`.

## v168 (2026-12-20, 은진님 — 길드 탭에 길드 2종만 · 길드 개설은 곧 오픈 예정)

- **길드 탭 = 길드 2종만**: `social.js`의 `window.SOCIAL_GUILD`(OPIc AL 도전반 11명 D-Day·보이스룸 예시)를 `window.SOCIAL_GUILDS`로 바꿨다 — **원서읽기 3기**(BOOK CLUB · 3RD)와 **오픽 챌린지**(OPIC CHALLENGE) 두 개. `renderGuild()`는 `guildCard(g)` 두 장(`.g2card.book` 코발트 히어로 / `.g2card.opic` 잉크 히어로 — 아이콘 타일·킥커·이름·소개·`.g2meta` 칩·`.g2rules` 3줄·멤버 아바타 3개·`N명 참여 중 · 정원 N명`·`참여하기`)만 그리고, 그 아래 `곧 오픈 예정 | 길드 개설 기능은 곧 오픈 예정이야`(`.g2soon`) 안내와 `guildVoice()`(길드 보이스룸 · 나중에 출시 예정 · 1분 쉐도잉)를 붙인다.
- **길드 만들기는 숨김**: 길드 탭에서 `guildEmpty()`(🏆 길드 만들기)·예시 `OPIc AL 도전반` 히어로·`길드원 D-Day` 카드를 뺐다. `#guildDlg`·`openGuild()`·`guildRuleList()` 코드는 나중에 다시 열 때를 위해 남겨 두되 화면에서는 부르지 않는다(`st.guild` 저장값도 그대로 둔다).
- **참여하기/나가기**: `st.guilds`(`{길드id:{joined,ts}}`)에 기기에 저장. 참여하면 히어로 오른쪽 라임 `✓ 참여 중` 알약(`.g2on`), 아바타 맨 앞 오렌지 `나` 칩, `4명 참여 중`, 버튼 `나가기`(`.g2join.leave`)로 바뀐다. 토스트 `원서읽기 3기에 참여했어요` / `…에서 나왔어요 · 언제든 다시 참여할 수 있어요`.
- **새 자체 아이콘 `#tgi-book`**: 원서읽기 책 아이콘(코발트 외곽·하늘색 페이지·오렌지 책갈피). 오픽 챌린지는 `#tgi-target`. 보이스룸 버튼 `🎧` → `TGI('headphones')`, `#roomT` 제목은 `길드 보이스룸`.
- **피드 헤더·꼬리**: 길드 탭 `#feedHeadSub` = `같이 읽고 말하는 길드`, 길드 탭에서는 `.fend`(친구의 표현을 담고…) 안내를 숨긴다.
- `sw.js` `VERSION = 'tgdaily-v168'`.

## v169 (2026-12-20, 은진님 — 신규 유저 달력 첫날 이전 채찍 제거)

- **가입일 `st.joinedAt` · 시작일 `userStartDay()`**: `normSt()`가 `st.joinedAt`이 없거나 형식이 틀리면 `todayKey()`로 채운다. `userStartDay()`는 `st.joinedAt`(오늘이면 오늘)과 실제 `sessions`의 가장 이른 `date` 중 빠른 날을 돌려준다. 세션을 다 읽은 뒤 `syncJoinedAt()`이 기존 사용자의 첫 기록이 가입일보다 이르면 `st.joinedAt`을 그 날로 맞춘다 → 기존 사용자는 지난 기록과 놓친 날(채찍)이 그대로 유지된다.
- **시작일 이전 날짜 = 시작 전(prejoin)**: `renderCal()`의 월간 달력은 `kk < startDay`인 과거 날짜에 `.miss`(채찍 `whip-vivid.png`)·당근을 붙이지 않고 `.prejoin` 흐린 숫자만 보여 준다. 해당 칸은 `disabled`로 눌리지 않는다. `kk >= startDay && kk < today`는 기존 그대로 완료(당근)·방패·놓침(채찍) 규칙이다.
- **주간 리듬·주간 보기·날짜 상태**: 마이/내 영어 페이지 `renderMember()`의 이번 주 말하기 리듬은 내 칸(`d.me`)이 `startDay`보다 이르면 `.wkrd.prejoin`(채찍 없음, 흐린 숫자, title `시작 전`)으로 그린다. `renderWeekView()`는 시작 전 날짜를 `시작 전`으로 표시하고 클릭을 막는다. `renderRec()` 상태 칩은 `시작 전`, `dayDetail()`은 세션이 없는 시작 전 날짜에 `이날은 아직 TalkyGrow를 시작하기 전이야`를 보여 준다(기존 `이날은 쉬었어`와 구분).
- **디버그/데모**: `?debug=1`은 `seedDemo17()`의 12월 17일 기록으로 `startDay = 12월 17일`이 되어 16일 이전은 시작 전, 17일은 당근, 18~19일은 채찍으로 정상 표시된다.
- **검증**: 로컬 클린 브라우저(가입 당일 12월 20일)에서 `done:0`, `miss:0`, 채찍 이미지 0, 시작 전 19칸, 콘솔/페이지/4xx 에러 0. `?debug=1`은 당근 1·채찍 2·시작 전 16칸·에러 0. 기존 상태(`joinedAt` 없음 + 12월 10·12일 세션) 마이그레이션은 `joinedAt=12월 10일`, 시작 전 9칸·완료 2칸·채찍 8칸으로 확인.
- `sw.js` `VERSION = 'tgdaily-v169'`.

## v170 (2026-12-20, 은진님 — 남은 이모지 SVG 통일 · 말하기 시험 4종 · 기수/수료 뱃지 + 수료증)

- **남은 시스템 이모지 → 자체 `#tgi-*` SVG**: `index.html`·`social.js`에 남아 있던 UI 이모지를 전부 TalkyGrow 자체 SVG로 바꿨다. 기존 `tgi-*` 심볼 색을 v170 팔레트로 통일(Cobalt `#1A39B8`, Lime `#D8F878`, Carrot Orange `#FF6B2C`, Ink `#141824` 외곽선)하고 새 심볼 30개를 추가했다 — `tgi-medal/-silver/-bronze`, `tgi-gem`, `tgi-chart`, `tgi-bookmark`, `tgi-cards`, `tgi-bolt`, `tgi-sparkle`, `tgi-gear`, `tgi-gift`, `tgi-globe`, `tgi-chat`, `tgi-calendar`, `tgi-sprout`, `tgi-zzz`, `tgi-drop`, `tgi-star`, `tgi-sun`, `tgi-snow`, `tgi-snowman`, `tgi-blossom`, `tgi-shell`, `tgi-parasol`, `tgi-maple`, `tgi-balloon`, `tgi-clap`, `tgi-think`, `tgi-tv`, `tgi-unlock`. `mkH(tag,cls,html)` 헬퍼를 추가해 인라인 SVG가 들어가는 버튼·라벨에 쓴다.
  - 모달 제목: `🏅 내 성적 인증` → `tgi-medal`, `🎯 시험 목표 & D-Day` → `tgi-target`, `⚡ SeeReal · 오늘의 순간` → `tgi-bolt`, `🃏 카드 복습` → `tgi-cards`, `💎 Plus 멤버십 & 개인정보` → `tgi-gem`, `📊 주간 내 문장 리포트` → `tgi-chart`, `🏆 OPIc 길드 만들기` → `tgi-trophy`, `🔖` 안내 → `tgi-bookmark`, `🎙 내 목소리`/`✨ AI 음성`/`🔊 질문 듣기` → `tgi-mic`/`tgi-sparkle`/`tgi-volume`, `🔒` → `tgi-lock`.
  - 홈·단어장·피드·샵·마이: 당근 `🥕`·불꽃 `🔥`·당근 모양 문구는 `TGI('carrot')`/`TGI('flame')`로, `⏳`은 `tgi-hourglass`, `📷`은 `tgi-cam`, `✏`은 `tgi-pen`, `⚙`은 `tgi-gear`, `🎁`은 `tgi-gift`, `🎉`은 `tgi-party`, `🛡`은 `tgi-shield`(문구), `🔓`은 `tgi-unlock`, `👏` 리액션은 `tgi-clap`, `📺`은 `tgi-tv`, `🤔`은 `tgi-think`, `🌙`은 `tgi-moon`, `🌱`은 `tgi-sprout` 등으로 바꿨다. `MOOD`(토끼 말풍선)·`SCENE_DECO`(장면 배경)·`STAMP`(월별 도장)·`flameSvg()`도 SVG로 그린다. 토스트·알림·기록 문구의 이모지는 글자만 남겼다(“당근 +2” 등).
  - 범위 밖 데이터 파일(`items.js` 아이템 그림 이모지, `banners.js` 배너 이모지, `questions.js` 시즌 이벤트 이모지)은 그대로 둔다.
- **말하기 시험 4종으로 확대**: `EXAM_GRADES` — `OPIc ['AL','IH','IM3','IM2','IM1']`, `TOEIC Speaking ['AL(200)','IH(180)','IM3(160)','IM2(150)','IM1(140)']`, `IELTS ['8.5','8.0','7.5','7.0','6.5','6.0']`(Speaking), `TOEFL ['30 · 110+','28 · 105+','26 · 100+','24 · 95+','22 · 90+','20 · 80+']`(Speaking · Total). `EXAM_LABEL`(표시 이름: `토익스피킹 (TOEIC Speaking)`, `IELTS Speaking`, `TOEFL iBT`)·`EXAM_HINT`(등급 범위 안내)와 `fillExamSel()`을 추가해 `#examDlg`·`#badgeDlg` 드롭다운에 한국어 이름을 보여 준다. `#exHint`·`#bHint`에 선택한 시험의 점수 범위를 표시.
  - `badgeShort()`: TOEFL은 Speaking 숫자(`28`)만. `badgeFull()`: `TOEFL Speaking 28 · Total 105+` / `IELTS Speaking 8.0`. `badgeEl()`은 TOEFL 점 색(`.toefl`)을 더한다.
  - `#badgeDlg`: 시험·등급 선택 + 성적 캡처 업로드/미리보기(`#bImg`) 유지, **배지 미리보기**(`#bPrev`, `syncBadgePrev()`) 추가 — 고른 시험·등급으로 `badgeEl()`을 바로 그려 보여 준다. 문구를 말하기 시험 4종 기준으로 고쳤다.
  - 마이 시험 준비 부제: `시험 목표 & D-Day` 줄에 `OPIc · 토익스피킹 · IELTS · TOEFL 날짜와 목표`.
- **기수 · 수료 뱃지 + 수료증(`#certDlg`)**:
  - `st.cohorts`(정규화는 `normSt()`)에 `[{id,kind:'cohort',cohort,title,en,date,serial,note?}]` 저장. `?debug=1`은 `COHORT_DEMO` — `원서읽기 1기 수료`(2026-08-30, TG-BC1-042) · `원서읽기 2기 수료`(2026-10-25, TG-BC2-038) · `오픽 챌린지 완주`(2026-11-29, TG-OC1-017)로 채운다. 일반 사용자는 빈 배열에서 시작(빈 안내 문구).
  - 마이 → `시험 준비` 섹션 안 `#examRows` 바로 아래 `#cohortMy`(`.card.cohcard`), 친구 영어 페이지 `#memPage`의 헤더 바로 아래 `.memcard.cohmem`. 둘 다 `renderCohortList(el, list, owner)` — 메달 타일(`.cohic` 라임) + 제목 + `BOOK CLUB · 1ST · 2026.08.30` + `수료증 ›` 버튼(`.cohb`).
  - 탭하면 `openCert(b, owner)` → `#certDlg`(`.certdlg`): 크림 수료증 카드(`.cert`, 코발트·라임·오렌지 띠, 잉크 테두리 하드 섀도), 메달 씰, 제목, `수료자 이름`, 완주 문구, `수료일`(한글 날짜)·`수료 번호`(serial), `TalkyGrow` 서명. 닫기는 `data-x="certDlg"`.
  - `social.js` `SOCIAL_MEMBERS`에 `cohorts` 예시 추가(jun 3개, junini 2개, tei 2개, heewoo 0개).
- **서버 연결 문서**: `docs/user-badges.md` — `user_badges` 표(기수 `cohort`·`title`·`en`·`serial` + 시험 `exam_type`·`grade`·`evidence_path`), unique 인덱스, RLS(본인 읽기, 쓰기는 service role만), `tg_badges_of()` 공개 칸 RPC, 비공개 `badge-evidence` 버킷, 운영자 발급 SQL(수료증 일괄 insert / 시험 인증 upsert / revoked), `TGAPI.badges` 예정 모양. `docs/beta-server.md` 파일 표에도 연결.
- `sw.js` `VERSION = 'tgdaily-v170'`.

## v171 (2026-12-20, 은진님 — 서버 읽어주기 tts-proxy)

- **Edge Function `supabase/functions/tts-proxy/`** (`core.ts`·`index.ts`·`core_test.ts`): POST `{text, voice:'f'|'m'}` → `audio/mpeg`. 로그인(JWT, 익명 포함) 확인 → 영어 600자 이하 검사 → 캐시 `tts-cache/<model>/<voice>/<hash2>/<sha256>.mp3`(모델·목소리·지시문·띄어쓰기 정리한 문장) → 없으면 `tts_reserve`로 글자 수를 잡고 OpenAI `/v1/audio/speech`(`TTS_MODEL` 기본 `gpt-4o-mini-tts` + 지시문, 실패하면 `TTS_FALLBACK_MODEL` 기본 `tts-1`; 429·5xx는 예비로 안 넘어가고 503) → 저장 후 돌려준다. 실패하면 `tts_refund`. 목소리 `TTS_VOICE_F` nova / `TTS_VOICE_M` alloy. 비밀값 `OPENAI_API_KEY`는 `supabase secrets`에만. 응답 머리 `x-tts-cache: hit|miss`.
- **마이그레이션 `20261223000000_tts.sql`**: `tts_usage(user_id, day, chars, calls)`(RLS 본인 읽기), `tts_reserve(user, day, chars, user_cap, day_cap)` → `ok|limit|busy`, `tts_refund`(service role만), 비공개 버킷 `tts-cache`(정책 없음 → 함수만 읽고 씀). 캐시에서 꺼낸 것은 세지 않는다. 테스트 `tests/sql/zzz_tts_test.sql`.
- **앱 `tts.js`** `window.TGTTS = {ready, get(text,g) → blob URL}`: 토큰은 `TGAUTH` → `TGAI`(둘 다 없으면 꺼짐). 한 번 받은 음성은 Cache `tgdaily-voice`(키 `__tts/<g>/<sha>.mp3`, sw가 안 지움)와 메모리에 담아 다시 부르지 않는다. 실패하면 1분(오늘 상한이면 1시간) 동안 서버를 건너뛴다. `config.js ttsEnabled:false`면 끔.
- **index.html 연결 `ttsTry(audioEl,text,g,{btn,done,rate,fallback})`**: `sayUS()` = 미리 만든 MP3 → **서버 TTS** → Kokoro(켠 사람) → 기기 목소리. `socSay()`(피드 교정 음성)·`srSpeak()`(시리얼로그, 0.8× 배속 유지)도 social MP3 → 서버 TTS → `sayTxt`/`srTTS`. 미리 만든 MP3는 무료·즉시라 그대로 먼저 쓴다. `socStop()`·시리얼로그 플레이어 `stop`이 `sayTok++`해서 늦게 도착한 서버 음성은 재생하지 않는다.
- `privacy.html` 4-1-1 읽어주기 항목 추가. `sw.js` `VERSION = 'tgdaily-v171'`, `FILES`에 `./tts.js`.

## v172 (2026-12-20, 은진님 — 녹음·받아쓰기 수정·Cake식 교정·2차 재도전 전면 개편 + 헤더 정렬 + 실기기 버그 수정)

- **홈 코발트 헤더 정렬 (`#5514`)**: `#chipCarrot`과 `#bell`을 `.hdrtools`(`display:flex; align-items:center; justify-content:flex-end; gap:8px`)로 묶고 `.prof` 그리드를 `"story name tools tools" / "story bar bar wardrobe"`로 바꿨다. 당근 알약·벨·옷장 버튼의 오른쪽 끝이 같은 x(390px에서 367px)에 붙고 두 버튼의 세로 중심이 같다(≤379px에선 38px·gap 6px).
- **녹음 화면 `+1분 더` (`#5505`)**: `extReset()`(녹음 시작마다 버튼을 `+1분 더 (🥕 +1)` 라임 스티커로 초기화) · `extendRecording()`은 이제 버튼을 숨기지 않고 비활성 `최대 2분 적용됨`으로 바꾼다(최대 2:00·당근 +2). `#session`에 `height:100dvh;max-height:100dvh;overflow-y:auto`를 줘 iPhone Safari 동적 툴바에서도 버튼이 화면 안에 들어온다. 링 아래 문구는 `1분 답변 · 당근 +1`. `tgDebug.speaking('rec')`도 `extReset()`을 부른다.
- **받아쓰기 확인 & 수정 게이트 (`#review`, Step 1 — NEW)**: `finish()`는 이제 저장하지 않고 `cur._pending={blob,mime,secs,text,segments}`로 담아 두고 `openTranscriptReview(cur)`를 연다(SeeReal 30초는 기존 `openSrSaved` 그대로, 15단어 미만은 기존 `openNoSpeech` 그대로). 화면은 Butter Cream `#FAF5E6` · Ink `#141824` 2px 테두리 + 하드 섀도.
  - **내 목소리 바로 듣기**: `revAudio`(blob URL) 재생/일시정지·진행 바(`#revBar`)·시간, 속도 알약 `0.75x / 1.0x / 1.25x`(`.rvspeed button[data-rr]`, `revAudio.playbackRate`).
  - **받아쓴 내용**: `#revTx` textarea에 STT 원문을 채우고 자유롭게 수정(단어 수 `#revCount`).
  - **3버튼**: `다시 말하기`(`#revAgain` → 이번 녹음 버리고 같은 질문으로 `startFlow(true)` 즉시 재녹음) · `그냥 올리기`(`#revPost` → 수정한 글로 `commitPending()` 저장·당근/카드/연속 보상 후 `justPost()`로 홈 복귀) · `피드백 받기`(`#revFb` → 저장 후 `openDone()` + 3초 광고 게이트 `openFbAd()` → 교정 코치 실행).
  - `commitPending(text)`가 테이크 저장·`cardsOnFinish`·`claimRewards`·`econ()` 보상 기준(`before`)을 담당. `reviewClose()`(✕, 녹음 버리기).
- **피드백 화면 전면 개편 (`#done`, Step 2)**: Butter Cream 바탕 + 잉크 2px 테두리·하드 오프셋 섀도 스티커 스타일(코발트 탭 알약·흰 카드·라임 강조). 제목 옆에 당근 이퀄라이저 아이콘.
  - **`[코치]` 글자 잘림 수정 (`IMG_7880·7881`)**: `.fme`/`.fco`를 `display:flex; align-items:flex-start; gap:8px`로, `.tag`는 `position:static; flex-shrink:0`, 본문은 `.ftx`(`flex:1; min-width:0; word-break:break-word; overflow-wrap:anywhere`)로 감쌌다. `ME`·`코치`·`AI 코치` 배지가 글자를 덮지 않는다.
  - **`음성 저장` 버튼 제거** (`#save` 삭제, 오디오는 앱에 저장됨). 옛 `#again`·`.acts` 줄도 없애고 하단 고정 `.ffoot`가 주 CTA를 맡는다.
  - **Cake식 교정 따라 말하기 (`#fCorr.cake`)**: `renderCake(plain)`이 교정본을 문장별 `.ckrow`로 나눈다(단어 조각은 `.w[data-c]`). 각 문장에 ▶(`.ckplay`) + 🔁 단일 문장 반복 토글(`.ckloop`, `aria-pressed`) · 상단 속도 알약 `.ckspeed[data-cr=0.75|1|1.25]` · 하단 `전체 듣기`(`#corrSay` → `cakePlayAll`).
  - **실시간 라임 하이라이트**: `cakeStep()`이 `speechSynthesis`(기기 목소리, `rate=선택 속도`)로 읽으며 `onboundary`에서 현재 단어(`.w.on`, 잉크 반전)를, 재생 중인 문장은 `.ckrow.on`으로 Electric Lime `#D8F878` 배경을 칠한다. `onstart`가 없으면(목소리 없는 기기) 예상 발화 시간(`est`)만큼 문장 단위로 라임을 유지하는 폴백. `onboundary` 미지원 기기는 문장 단위 하이라이트만. 반복 토글이 켜진 문장은 끝나면 300ms 뒤 다시 읽는다.
  - `#corrText`는 화면에서만 `.sr`로 숨기고(기존 교정본 텍스트·단어 수 로직 그대로) `setFv('orig'/'corr')`가 `#fCorr`·`#dpanes`를 토글한다.
  - **시도 탭·성장**: `renderTakes()`가 `1차 · 24단어` / `2차 · 30단어` 알약 + `#tGrowth`(`1차 24 → 2차 30 (+6단어)`)를 보여 준다(2차 이상일 때).
  - **말하기 카드 로고 (`IMG_7883`)**: `makeTalkCard`의 두 마리 토끼 `logo-full.png` 자리를 당근 이퀄라이저 아이콘 `assets/brand/icon-carrot-eq.png`(brand-logo 아이콘 타일 256×256 크롭) + `TalkyGrow` 워드마크(잉크 `Talky` · 잉크 외곽선 라임 `Grow`)로 교체. `sw.js FILES`에 `./assets/brand/icon-carrot-eq.png` 추가.
- **2차 도전 + 힌트 메모 (Step 3)**: 피드백 하단 주 CTA `방금 고친 문장으로 2차 도전하기`(`#retryBtn` → `startRetry()`; 코치 미션 버튼도 같은 흐름). `retryHints()`가 직전 교정에서 고친 핵심 표현 1~2개(`correctText().items[].coach`의 `mark` 조각 또는 AI `items[].fix`)를 뽑아 `cur.hintMemo`에 싣고, 같은 질문으로 `startFlow(true)` 재녹음을 시작한다. 녹음 화면에는 `#hintMemo`(라임 칩, 녹음기 바로 위)가 떠 있고, 2차 녹음도 같은 세션에 붙어 `1차 N단어 → 2차 M단어` 성장이 탭에 보인다.
- **QA 도우미**: `tgDebug.revState()` · `tgDebug.cakeState()` · `tgDebug.makeCard()` · `tgDebug.qaFinals(arr)` · `tgDebug.qaStop()` 추가, `finishQa()`가 `reviewVisible·revText·revWords·revSpeed`를 돌려준다. `tests/nocert-test.html` 9/9 통과(빈·짧은 발화 경로 그대로).
- **검증(로컬 390/375/360/344/320)**: 헤더 세로 중심 일치·오른쪽 끝 0px 오차, `+1분 더` 보임/클릭→`최대 2분 적용됨`·120초, 받아쓰기 수정→3버튼, 3초 광고 후 피드백, `.fco` 간격 8px·겹침 없음·잘림 없음, `음성 저장`·`다시 말하기` 없음, 문장 ▶/🔁/속도/라임 하이라이트, 2차 도전 힌트 2칩(`It was so much fun`, `I stayed home`)→`2차 · 30단어`·`+6단어`, 가로 넘침 0, 페이지 오류 0.
- `sw.js` `VERSION = 'tgdaily-v172'` (v171 tts-proxy 커밋 위에 얹음).
## v173 (2026-12-20, 은진님 — 서버 자동 백업 + 녹음 화면 상용화 폴리싱: 라임 원형 무대 토끼 · 깨끗한 타이머 · 흰 스티커 +1분 더)

### 서버 자동 백업

- **`.github/workflows/backup.yml`** `server-backup`: 매주 월·목 03:07(KST, cron `7 18 * * 0,3` UTC) + 수동 실행. PostgreSQL 17 `pg_dump -Fc -n public -n auth -n storage` → `tools/backup-storage.mjs`(Storage 버킷 전부, `tts-cache` 제외, `SKIP_BUCKETS`로 더 제외) → tar → `openssl enc -aes-256-cbc -pbkdf2 -iter 200000`(`BACKUP_PASSPHRASE`) → 아티팩트 `talkgrow-backup-YYYY-MM-DD` 90일. 저장소가 공개라 백업은 저장소 파일로 두지 않고 암호화한 아티팩트만. secrets `SUPABASE_DB_URL`(Session pooler)·`SUPABASE_URL`·`SUPABASE_SERVICE_ROLE_KEY`·`BACKUP_PASSPHRASE`, 없으면 건너뜀. 주 2회 접속이라 무료 플랜 일시 중지도 막는다. 설정·복구 `docs/backup.md`.

### 녹음 화면 상용화 폴리싱 (IMG_0848 · IMG_0849)

- **녹음 화면 토끼 (`IMG_0848`)**: v143 얼굴 스티커 4겹(`face/body·earL·earR·earUp`)은 귀와 머리 사이에 찢어진 검정/흰 테두리 이음새가 보였다. 녹음 화면에서는 `face/` 그림과 `.tpr/.tin` 을 쓰지 않고(`#session .tpr,#session .tglow{display:none}`), 깨끗한 통짜 토끼 **`assets/rabbit/base-listen.webp`** 를 새 **`.rstg` Electric Lime(`#D8F878`) 원형 무대**(지름 `--rs:226px`, border `2.5px #141824`, `box-shadow:0 5px 0 #141824`, `overflow:hidden`, 위쪽 은은한 하이라이트 `::after`) 안에 넣는다. `#session .rstg-bun`(width 162px, top 11px)이 원 안에 꼭 맞게 들어가고, 생각 중엔 `rbThink`(좌우 갸웃), 녹음 중엔 `rbTalk`(`--lvl` 만큼 살짝 들썩), 3초 조용하면 `.silent` 로 멈추고 살짝 기울인다. 괄호·뱃지 없음. 양옆 라임 이퀄라이저 `.teq` 는 원 바깥을 좌우 대칭으로 감싼다(`left/right: calc(50% - var(--rs)/2 - 61px)`, 막대 7px·간격 4px, `--lvl` 높이). ≤360px `--rs:202px`, ≤344px `--rs:186px`, 높이 ≤720px 은 기존처럼 0.86배.
- **1:00 타이머 알약 (`IMG_0848` 왼쪽 라임 조각)**: 원인은 `#tFill` 이 알약 왼쪽 둥근 모서리에 잘려 초반 몇 퍼센트에서 초록 조각으로 보이던 것. v173은 `#tFill` 을 알약 안쪽 아래 둥근 진행 막대(`left:13px; bottom:5px; height:4px; border-radius:999px; max-width:calc(100% - 26px)`, 생각 중 `#E8EFFC` · 녹음 중 `#D8F878`)로 바꾸고, `tick()` 에서 진행률 `prog > 0.025` 일 때만 `opacity:1` 로 보여 준다. 알약은 204×68(≤360px 190×64), `top: calc(8px + var(--rs) - 24px)` 로 원무대 아래에 20px 겹쳐 얹는다. 사진 모드(`.sph:not([hidden])~.tfig`)에서는 원무대·이퀄라이저를 숨기고 알약만 `top:8px`.
- **`+1분 더` (`IMG_0849`) — 괄호 제거 · 흰 스티커 알약**: `+1분 더 ( 🥕 +1 )` 괄호와 여분 공백을 없앴다. 이제 **흰색(`#fff`) 스티커 알약**(2px `#141824` 테두리 + `0 3px 0 #141824`, min-height 44px, 좌우 padding `3px 4px 3px 15px`) 안에 왼쪽 `tgi-timer` 아이콘 + `+1분 더` 잉크 굵은 글씨, 오른쪽에 **크림색(`#FFF1BF`) 당근 보상 미니 칩**(`carrot-vivid.png` 17px + `+1`, 30px 높이, 1.5px 잉크 테두리)을 붙인다. `extReset()`·초기 HTML·`aria-label` 모두 새 마크업(`+1분 더 말하기, 당근 +1`)으로 맞췄다.
- **탭 후 완료 상태**: `extendRecording()` 은 `cur.mode=120; cur.extended=true; tickExtend(60)`(1:00→2:00) 뒤 버튼을 `.done` 반투명 잉크 알약(`rgba(20,24,36,.34)`, 흰 테두리 없이 옅은 `rgba(255,255,255,.24)`)으로 바꾸고 **라임 `✓` 원(`.extchk`) + `2분 연장됨` + 흐린 `+2` 칩**을 보여 준다(`aria-label="2분 연장됨, 당근 +2"`). `#clockSub` 도 `2분 답변 · 연장됨`(괄호 없음). 배경·테두리·글자색 전환은 `.25s ease`.
- **주 CTA 위계**: `끝내기`(`#session .btn.pri`) 를 화면의 유일한 Electric Lime(`#D8F878`) 알약 CTA 로 유지(2px 잉크 테두리·`0 4px 0 #141824`·58px), 녹음 화면의 라임 액센트(`.phase.live`, `.shl em`, `.teq i`, 타이머 진행 막대)도 `#D8F878` 로 통일.
- **검증**: 로컬 390/375/360/344/320/430 — 가로 넘침 0, `+1분 더` 괄호 없음·흰 배경·클릭 시 `2분 연장됨 | +2`·`1:00 → 2:00`, 원무대·이퀄라이저 좌우 대칭, 콘솔·페이지·HTTP 오류 0.

- `sw.js` `VERSION = 'tgdaily-v173'` (서버 자동 백업 + 앱 화면 변경 함께).
## v174 (2026-12-20, 은진님 — 녹음 화면 마이키워드·여백 밸런스 정리)

- **`MY KEYWORDS` (`#kwStrip`, 녹음 화면)**: 은진님 `#5647` "마이키워드 부분 너무 넓은데". 원인은 (1) 칩이 14px / `6px 12px` 로 커 한 줄이 350px 를 꽉 채웠고 (2) `.sact{margin-top:auto}` 가 `끝내기` 를 화면 맨 아래로 밀어 키워드와 버튼 사이에 ~198px 빈 코발트 공간이 생긴 것. v174 는 키워드 줄을 **작은 유리 알약 블록** 하나로 묶는다 — `#session .kwstrip` 은 `width:fit-content;max-width:100%;margin:12px auto 0;padding:24px 12px 10px;border-radius:20px;background:rgba(255,255,255,.10);border:1.5px solid rgba(255,255,255,.18)`(내용 폭에 맞춰 줄어듦, 4개 기준 284px), `MY KEYWORDS` 라벨은 `position:absolute;top:9px` 로 블록 위 가운데 고정(`font:800 9.5px/1 "Unbounded"`, `letter-spacing:.14em`; 라벨이 flex 흐름에 있으면 Chrome 이 max-content 를 350px 로 잡아 블록이 안 줄어드므로 절대 위치). 칩은 `font:700 12px/1.2;padding:5px 11px;gap:6px`, `rgba(255,255,255,.15)` / `1.5px rgba(255,255,255,.32)`. 발화한 키워드는 `.done` 라임(`#D8F878`) + 잉크 글자. ≤340px 에서는 좌우 padding 8px 로 4개가 한 줄 유지(276px). 생각 화면 '내 키워드' 카드(`.kwbox .kwchips .kc`)도 같은 12px / `5px 11px` 로 통일.
- **세로 리듬 (`#session`)**: `#session .sact` 의 `margin-top:auto;padding-top:10px` 를 풀고 `margin-top:14px;margin-bottom:auto;padding-top:0`, `#session .stop{margin-bottom:auto}` 로 바꿔 남는 세로 공간을 헤더 아래와 버튼 아래에 반씩 나눈다. 이제 제목·질문·토끼 무대·MY KEYWORDS 블록·`+1분 더`·`끝내기` 가 한 덩어리로 모이고(390×844: 90px 위 / ~76px 아래 여백), 375×812·430×932·344×720·375×667 잘림 없음, 360×640 생각 화면은 v173 대비 32px 줄어 한 화면에 들어온다. `+1분 더`(44px)·`끝내기`(58px)·토끼 무대 크기는 그대로.
- **검증**: 로컬 390/375/430/360/344/320 — 가로 넘침 0, 키워드 4개 284px 한 줄, 6개 + 2차 도전 힌트 메모 함께도 390×844 에 들어감(sact 651~788), `+1분 더` 클릭 → `2분 연장됨 +2` 중앙 정렬, 콘솔·페이지·HTTP 오류 0. 320×568 은 v173 처럼 세로가 길어 하단 일부가 잘리되 v173(619px)보다 12px 짧아짐(607px).
- `sw.js` `VERSION = 'tgdaily-v174'`.
## v175 (2026-12-20, 은진님 — 녹음 화면 원형 무대 토끼 얼라인 조정)

- **녹음 화면 토끼 (은진님 `#5677` "토끼 이미지 원 안에 나오게 좀 더 얼라인 조정 좀")**: v173 의 `#session .rstg-bun`(width 162px, top 11px)은 귀 끝이 라임 원 위쪽 곡면에 걸려 3~7px 잘리고 얼굴 아래가 `1:00` 알약 뒤로 너무 내려가 있었다. v175 는 `width:136px`(v174 대비 84%) · `top:30px` · `left:calc(50% - 3px)`(얼굴 중심 이미지 x=220/461 을 원 중심에) 로 조정 — 양 귀 끝이 원 안쪽으로 14px 여유(녹음 들썩임 `rbTalk` 최대에서도 ~5px), 귀 위 여백 27px, 턱은 알약 뒤로 자연스럽게 감기고 코·입은 알약 위 가운데에 또렷하게. 생각 중 갸웃(`rbThink` ±1.7°)에도 12px 여유. ≤360px `width:122px;top:27px`, ≤344px `width:112px;top:25px` 로 무대 지름(202/186px)에 비례.
- **검증**: 로컬 430/390/375/360/344/320 — 가로 넘침 0, 콘솔·페이지·HTTP 오류 0, 무대·토끼 위치 정상. 라이브 390×844 동일(스크린샷 `downloads/talkgrow-v47-rec-rabbit-fit.png`).
- `sw.js` `VERSION = 'tgdaily-v175'`.

## v176 (2026-12-20, 은진님 — 레벨 칩 제거·알림 팝오버·시리얼로그 엄격 블라인드·시리얼로그 새 사진·녹음 화면 히어로 토끼·디버그 pill)

- **홈 코발트 헤더 (`#5689`, `#5700`)**: `.brandtx`의 `Lv.N 단계` 칩(`#storyLv`)을 완전히 빼고 **`🔥 N일 연속 · 총 N회`** 라임/잉크 알약(`#storyStat` — `TGI('flame')` + `#storyStreak` + `#storyTotal`)으로 바꿨다. `renderStoryRing()`이 `streakInfo().cur`와 `sessions.filter(s=>s.takes&&s.takes.length).length`를 넣는다. `나 · 🥕 · 🔔 · 오늘 스터디 4/5 · 옷장 ›` 정렬은 그대로.
- **🔔 알림 팝오버 (`#5689`, `#bellBox.nbell`)**: Butter Cream `#FAF5E6` + `2px solid #141824` + `0 4px 0 #141824` + `border-radius:18px`. 헤더 `알림` + `모두 읽음`(`.nb-read`) + `✕`(`.nb-x`). `liveNotifs()`가 실제 상태로 만든 공부·소셜 알림 — `{이름}님이 나를 콕 찔렀어!`(오늘 내가 아직 말하기 전 + 인증한 멤버가 있을 때), `멤버 N명이 오늘 질문에 답변을 올렸어`(→ 같은 질문 답변 열기), `오늘 스터디 4/5 · 한 명만 더 하면 🥕 +2!`(전원 완료 시 완료 알림), `시리얼로그 24시간 내 N장 올라왔어`(→ 시리얼로그 탭) — 과 `st.notes` 보상 소식(최근 30개, 예전 `Lv.N 해금 · ...` 로그는 `NOTE_SKIP`로 빼고 `claimRewards()`에서도 더 이상 `got.push` 안 함). 비어 있으면 `아직 새 알림이 없어`(`.nb-empty`). `bellUnread()`로 벨 점 표시(`st.notifSeen`).
- **같은 질문 멤버 답변 (`#5720`)**: `feedCard(x,noSay)`·`mineCard(x,noSay)`에서 `noSay`가 true(같은 질문 목록)면 카드 안 `.fqmin`(`Today Topic` + 질문 줄)을 넣지 않는다. 일반 피드의 "다른 질문 기록" 카드에는 그대로 둔다.
- **시리얼로그(SeeReal Log) (`#5725`, `#5730`, `#5738`)**: 헤더의 `미리보기/미리보기 닫기`(`.srpeek`)와 잠금 카드의 `살짝 미리보기`(`#srPeekMini`)를 완전히 제거(`seeRealPeek`·`SR_PEEK`·`openSrLockTip` 삭제). 오늘 내 시리얼로그가 없으면 다른 멤버 타일 전체를 `blur(9px) saturate(.78)`로 가리고(`pointer-events:none`) 타일 아래 반복 문구 `내 시리얼로그를 올리면 보여`(`.srline`)도 없앤다(`.srtile.blind`). 잠금 카드 하나 — `오늘 내 시리얼로그를 남기면 모두의 진짜 일상이 열려` + CTA **`내 시리얼로그 남기고 열기`**(`srlockcta`). 업로드하면 전부 열린다. 헤더는 `.srlogh` 한 줄 정렬(아이콘 34px · `시리얼로그` 18px + `SeeReal Log` 알약 · `#srClockF` 타이머 알약, `flex-wrap:nowrap`, ≤379px 축소)로 오른쪽 넘침·줄바꿈 없음. 안내 문구는 `보다(See)`로 붙여 쓴다(`mark.tight`).
- **시리얼로그 새 예시 사진 (`#5794`)**: 은진님이 보낸 6장을 720px webp로 `assets/seereal/`에 넣고 예시를 교체 — `jun-cooking-apples.webp`(Jun 사과 팬케이크·계란 휘핑·iPad), `junini-brooklyn-tea.webp`(Junini *A Tree Grows in Brooklyn*·차), `tei-great-day.webp`(Tei `HAVE A GREAT DAY` 노란 간판·파란 하늘), `heewoo-car-latte.webp`(Heewoo 차 안 아이스 라떼 — Heewoo `seereal` 새로 생김), `mina-monopoly-night.webp`(Mina 모노폴리 게임 밤), `chloe-night-mug.webp`(Chloe 밤 독서·고양이 머그). `social.js` `SOCIAL_MEMBERS` 4명 + `SOCIAL_SEEREAL_LOG` 2명(전체 6장, 중복 없음)으로 구성하고 각각 30초 자연스러운 영어 원문/교정본/표현 2개를 넣었다. 쓰지 않게 된 예전 `assets/seereal/*.webp` 15장은 삭제.
- **녹음 화면 (`#5762`, `#5773`)**: Electric Lime 원형 무대(`.rstg` 배경·테두리·그림자)를 DOM에서 빼고 `base-listen.webp`만 코발트 바탕 위에 직접 — `--rw:190px`(높이 371px, ≤360px 166px, ≤344px 148px), `left:50%` + `translateX(-50%)`로 정중앙(390·375px 에서 중심 오차 0px), `drop-shadow(0 10px 16px rgba(8,22,68,.30))`. 양옆 라임 이퀄라이저 `.teq`는 `--lvl`에 반응해 그대로 두고 `--rw` 기준 좌우 대칭으로 토끼 옆에 붙인다. `1:00` 알약은 `top:calc(var(--rh) - 12px)`로 발끝 아래에 11px만 겹쳐 바로 아래에 온다. `#kwStrip`은 키워드가 0개이거나 녹음 중이 아니면 `hidden` + `display:none`(`#session .kwstrip[hidden]{display:none!important}`)으로 박스 자체가 안 보인다(무대 CSS의 `display:flex`가 `hidden`을 이기던 문제 수정).
- **?debug=1 테스트 패널 (`#5751`)**: 거대한 `.dbg` 패널은 기본 접힘 — 작은 **`🛠️ 테스트`** 알약(`.dbgpill`, 왼쪽 아래 탭 바 위, 높이 32px)만 떠 있고, 누르면 패널이 펼쳐지며 헤더의 `접기 ✕`(`.dbgx`)로 다시 접는다(`pnl.hidden=true` 기본, `.dbgw .dbg[hidden]{display:none!important}`). 녹음 화면(`#session`)에서는 탭 바가 없어 `body:has(#session:not([hidden])) .dbgw{bottom:... + 4px}`로 내려 끝내기 버튼을 가리지 않는다.
- **검증(로컬 Playwright 390×844 · 375×812 · 360×640, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0(홈·알림·같은 질문·시리얼로그 잠금/해제·녹음), 알림 스타일 `rgb(250,245,230)`·`2px solid rgb(20,24,36)`·`rgb(20,24,36) 0 4px 0`·`18px`, 같은 질문 카드 `.fqmin` 0개(다른 질문 카드 8/8 유지), 시리얼로그 잠금 타일 4개 모두 `.blind`(문장 없음·`미리보기` 버튼 없음) → 업로드 후 6장 해제, 시리얼로그 헤더 한 줄(높이 24.75~27px)·`clockRight` ≤ 카드 안쪽 오른쪽, 녹음 화면 `.rstg` DOM 없음·토끼 중심=화면 중심, `.teq` 좌우 대칭 opacity 1, 키워드 0개 실제 플로우에서 `#kwStrip` display none·높이 0, 디버그 pill 접힘/펼침/접기·끝내기 버튼 비겹침. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` 9/9. 스크린샷: `downloads/talkgrow-v48-home-notif.png` · `talkgrow-v48-shared-clean.png` · `talkgrow-v48-seereal-blind.png` · `talkgrow-v48-seereal-photos.png` · `talkgrow-v48-rec-eva.png`.
- `sw.js` `VERSION = 'tgdaily-v176'`.

## v177 (2026-12-20, 은진님 — 무료 상용화 정리: 녹음 음질 · Google 읽어주기 · 광고 묶음 · 시리얼로그 내 기록 보관)

- **녹음 음질 `REC_BPS=32000`**: `MediaRecorder`(녹음·스튜디오 따라 말하기)에 `audioBitsPerSecond:32000`(말소리용, 1분 약 0.24MB). 지원 안 하는 브라우저는 예전 방식으로 다시 만든다. 받아쓰기는 녹음 파일과 따로라 영향 없음.
- **읽어주기 = Google Cloud TTS WaveNet**: `tts-proxy`의 기본 공급자를 `TTS_PROVIDER=google`(`GOOGLE_TTS_KEY`, 목소리 `en-US-Wavenet-F`/`en-US-Wavenet-D`, 캐시 모델명 `google-wavenet`)로 바꿨다. OpenAI는 `TTS_PROVIDER=openai`일 때만. 마이그레이션 `20261224000000_tts_month.sql`: `tts_reserve(…, p_month_cap)` 6인자판 — 서비스 전체 이번 달 새 글자가 `TTS_MONTH_CHARS`(기본 3,800,000)를 넘으면 `'month'` → 함수는 429 `{reason:'month'}`, `tts.js`는 6시간 동안 서버를 건너뛴다(기기 목소리). 캐시된 문장은 계속 나온다.
- **교정본 자연 음성 = 광고 묶음**: 피드백 Cake 플레이어 `cakeStep()`은 `cakeServerOk()`(서버 켜짐 + 이 세션 `st.ui.fbUnlocked[id]`, 즉 광고를 보고 연 피드백)일 때만 `TGTTS.get()` → `cakeAudio`로 재생(속도 `playbackRate`, 단어 하이라이트는 재생 위치 비율). 실패·한도·광고 전이면 기존 `speechSynthesis` 그대로. `cakeWord()`는 그 위치 앞의 마지막 단어를 칠한다.
- **시리얼로그 내 기록 보관**: `pruneExpiredSr()`는 더 이상 지우지 않는다 — 24시간이 지나면 친구 피드·스터디 보드·`srTodayAll()`에서만 빠지고(`isSrAlive`), 세션·사진·녹음은 내 달력 날짜 기록(`dayDetail` `srg-dtop`)에 남는다. 돌려주는 값은 새로 만료된 개수(`srExpiredSeen`)라 1초 인터벌이 한 번만 다시 그린다. 내 `openSrView('me')`는 만료 안내 없이 평소처럼 연다. 예전(v161~v176)에 지워진 것의 당근은 `st.srArchive` 그대로. 서버 `cron` `expire`는 기본으로 아무것도 지우지 않고(`kept:true`), `SR_PURGE=1`일 때만 예전처럼 파일 삭제 — 다른 사람 읽기는 이미 RLS `tg_sr_visible`(24시간)이 막는다.
- `privacy.html`(Google TTS, 시리얼로그 내 기록 보관), `docs/beta-server.md`(Google 키 만드는 법, 시리얼로그 보관) 갱신. 테스트: tts-proxy 7/7, cron 5/5, SQL 전체 통과(이번 달 상한 포함), 브라우저(광고 후 서버 음성 1회·광고 전 기기 목소리, 30시간 지난 시리얼로그 보존·오늘 개수 0, 녹음 32kbps, 4탭 오류 0).
- `sw.js` `VERSION = 'tgdaily-v177'`.

## v178 (2026-12-20, 은진님 — 원형 화살표 정중앙 · 홈 🔥 연속 알약 · 시리얼로그 음성 배지·자동재생 · 알림 읽음 영속화 · 날짜 하루씩 이동)

- **원형 `›` 화살표 정중앙 (`IMG_0867`)**: 피드 멤버 카드 `.fcard .go`(내 카드 `mineCard`도 동일하게 추가)와 날짜 스테퍼 `.shdayb`, SeeReal 사진 시트 `.spa`의 글리프 `›`/`‹`를 중앙 `viewBox 0 0 24 24` SVG 셰브런으로 교체. 버튼은 `display:inline-flex; align-items:center; justify-content:center; padding:0; line-height:1`. 390px에서 버튼 중심과 SVG 중심 오차 `dx=0 · dy=0`(28×28 버튼에 15×15 SVG, 34×34에 17×17).
- **홈 코발트 헤더 (`#5871`, `IMG_0869`)**: 연속을 컴팩트한 `🔥 {N}` 알약으로 만들어 `.hdrtools` 안 `🥕 {당근}` 왼쪽, `🔔` 옆에 정렬(`#chipStreak` — 기존 숨은 칩을 헤더 도구 줄로 이동). 화면 글자는 불꽃 SVG + 숫자만, `일 연속`·남은 시간(`#chipLeft`)은 넣지 않는다(스크린리더 `aria-label`·`title`에만 연속 일수). 이름 아래 `#storyStat`은 불꽃·`일 연속 ·`을 빼고 `총 {total}회`만 남긴다. 390/375/360/344/320px 가로 넘침 0, 도구 알약 사이 8px(≤344px 5px) 정렬.
- **시리얼로그 카드 (`#5859`, `IMG_0868`)**: 사진 오른쪽 위에 라임/잉크 스티커 음성 배지 `.srvoicebadge` — 재생 삼각형 + 미니 사운드웨이브 + `0:28` 형식 길이. 아래 흰 띠 `.srline`은 잘린 문장 대신 **핵심 표현만** 형광 라임 `mark`로 또렷하게(단어 경계 유지, 말줄임 없음). 표현이 없는 카드만 단어 경계에서 안전하게 자른 한 줄. 잠금 타일에는 배지·문장을 그리지 않는다.
- **시리얼로그 자동재생 + 라이브 자막 (`#5859`)**: 타일 `onclick` → `openSrPlayer(id)` 안에서 `dlg.showModal()` 직후 `srpCtl()._play()`를 **같은 탭 제스처 안에 동기 호출**. 큰 재생 버튼은 즉시 일시정지 아이콘 `.on`으로 바뀌고 진행 바·시간·단어 라이브 자막이 움직인다. 사진 위 `.srpsub`는 지금 말하는 5단어 창을 보여 주고 현재 단어 `.now`가 라임으로 빛난다. 하단 0.8×·반복·원음/교정·표현 줍기·따라 말하기 그대로, 반복 시 진행 바·자막도 처음부터 다시 달린다.
- **알림 읽음 영속화 (`#5882`)**: `st.notifRead`에 알림별 고유 id(`poke:날짜:멤버`, `answers:날짜:N`, `study:날짜:진행`, `sr:날짜:N`, `note:ts:내용`)를 저장. `#bell`을 열면 현재 알림을 모두 읽음으로 저장하고 `#bellDot`을 즉시 숨기고, 새로고침해도 같은 id면 점이 다시 뜨지 않는다. 새 id(새 답변 수·새 스터디 상태·새 메모 등)가 생길 때만 다시 점이 켜진다. 처음 연 목록은 안 읽음 행 `.unread`(크림 `#FFF8DC` + 주황 점 `.nb-udot`)과 읽음 행 `.read`(흰 배경)를 구분하고, 행을 누르면 그 행이 즉시 읽음(흰 배경·점 제거)으로 바뀐다. `모두 읽음`은 전부 읽음 처리 후 다시 그린다.
- **피드 데일리 퀘스트 날짜 스테퍼 (`#5893`, `IMG_0871`→`IMG_0872`)**: `feedDayKey`·`feedDayShift`로 달력 하루씩 이동 — `12/20 → 12/19 (토) → 12/18 (금) → 12/17 (목)`, 오늘 이후·시작일 이전은 비활성. 기록이 없는 날도 날짜 카드를 유지하며 `이 날에 남긴 질문이 없어`를 보여 주고, 과거 날짜에 내 답변이 없으면 질문 바로 아래 `미완료 · 이 날은 내가 말하지 않았어` 배지(`.shdaymiss`)를 띄운다. 기록이 있는 날은 그날 내 질문과 답변(없으면 `이 질문으로 말한 멤버는 없었어`)을 그대로 보여 준다.
- **검증(로컬 Playwright 390×844 · 375·360·344·320 헤더)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0. 홈 헤더 `#storyStat`=`총 N회`(불꽃·연속 없음), `#chipStreak` 화면 글자 숫자만, 도구 줄 순서 🔥→🥕→🔔. `.go`·`.shdayb` 중심 오차 0px. 시리얼로그 6장 배지 `0:30·0:26·0:27·0:29·0:28·0:28`와 표현 캡션 6개 모두 깨끗. 타일 실제 클릭 → 150ms 안에 `#srPlayer.open`·`.srpbig.on`·`.srpsub.on`, `speechSynthesis.speak`가 클릭 제스처 안(`gesture:true`)에서 호출, 3초 뒤 자막 현재 단어·진행 바 이동, 일시정지/재개/0.8× 동작. 알림: 처음 열기 크림 5행·점 숨김 → 다시 열기 흰 5행 → 새로고침 뒤에도 점 숨김 → 오늘 기록 지워 새 id 생기면 점 다시 표시. 날짜: 20→19→18→17(빈 날 `미완료 · 이 날은 내가 말하지 않았어`, 17일 질문) → 18→19→20 복귀. `tests/nocert-test.html` 9/9 통과.
- 라이브 스크린샷: `downloads/talkgrow-v49-home-streak.png` · `downloads/talkgrow-v49-arrow-centered.png` · `downloads/talkgrow-v49-seereal-playable.png` · `downloads/talkgrow-v49-seereal-autoplay.png`.
- `sw.js` `VERSION = 'tgdaily-v178'`.

## v179 (2026-12-20, 은진님 — 로그인·동기화를 앱에 연결)

- **스크립트 연결**: `config.js` 다음 `auth.js → ai.js → tts.js → api.js → sync.js`(모두 defer). `sw.js FILES`에 `auth.js`·`api.js`·`sync.js`. `config.js`의 `supabaseUrl`·`supabaseAnonKey`가 비어 있으면 전부 꺼져서 지금처럼 기기에서만 동작한다(게이트·계정 줄 없음).
- **서버 값이 채워지면**: 앱을 열 때 Apple/Google 로그인 화면(`TGAUTH.gate()`, 닫기 없음). 저장된 정식 로그인이면 오프라인이어도 통과. 로그인 직후·앱을 연 4초 뒤 `TGSYNC.afterLogin()`(서버 기록 내려받아 합치기 → 올리기), 그 뒤 5분마다·화면을 떠날 때 올리기. 익명 계정은 올리지 않는다.
- **덮어쓰기 방지**: 서버 상태를 받아 localStorage에 쓰면 `window.__tgSyncLock=true` → `saveSt()`가 새로고침 전까지 메모리의 예전 상태로 덮어쓰지 않는다. 새로고침은 녹음·받아쓰기 확인 중(`window.tgBusy()` = `#session`/`#review` 열림)이면 끝날 때까지 3초마다 기다린다.
- **마이 → 설정 `로그인·계정` 줄** `#acctRow`(`renderAcctRow()`, 서버 켜졌을 때만): `Google · 이메일 · 백업 오늘 14:20`. 누르면 `TGAUTH.openSheet()`(지금 백업하기·로그아웃·계정 삭제). AI 코치 줄 문구는 `말한 내용(글자)만 AI 교정을 위해 보내요`로 고침(이제 기록은 백업되므로).
- **같이 고친 것**: `ai.js` `requestIdleCallback(warm,1500)` → `{timeout}` 옵션(서버가 켜지면 페이지 오류가 났다), 홈 알림 벨 SVG arc 경로 오류.
- **아직 안 한 것**: 피드·스터디 보드·길드는 여전히 `social.js` 예시다. 내 데일리 말하기·시리얼로그는 `daily_talks`·`seereal_logs`에 올라가지만, 화면이 서버의 다른 멤버 기록을 읽는 것은 다음 단계.
- `sw.js` `VERSION = 'tgdaily-v179'`.

## v180~v181 (2026-12-20)

- **v180 홈 알림 벨**: `#bell` 종 아이콘을 선명한 20×20 라인 SVG(`.bellic`, stroke `#141824` 2.2px)로 다시 그리고, 버튼을 🔥·🥕 칩과 같은 흰 스티커(1.5px 잉크 테두리 + `0 3px 0 #141824`)로.
- **v181 챌린지 예약 마감 안내**: `challengeReserveRow()`가 마감 중(`chPhase()` `closed`/`matched`)이면 버튼 아래 `.chwhen` 한 줄을 붙인다 — 마감 중·예약 안 함: `일요일 밤 8~10시는 예약 마감 시간이야 · 다음 예약은 월요일 0시부터 일요일 밤 8시 전까지 눌러 줘`, 마감 중·예약 함: `오늘 밤 10시에 매칭 결과가 여기에 떠 · 월요일부터 시작`, 10시 이후 예약 안 함: `다음 예약은 월요일 0시에 열려 · 일요일 밤 8시 전까지 눌러 줘`. `toggleChallengeReserve()` 토스트도 같은 내용.
- `sw.js` `VERSION = 'tgdaily-v181'`.
- **v182 (은진님 "월요일부터 예약을 받아!")**: 예약 안내 문구를 `월요일부터 예약을 받아!`로 통일 — 규칙 줄 `월요일부터 일요일 밤 8시까지 예약 → 밤 10시 랜덤 매칭 · 2~5명`, 마감 중 `지금은 예약 마감 · 월요일부터 예약을 받아! 일요일 밤 8시 전까지 눌러 줘`, 10시 이후 `월요일부터 예약을 받아! · 일요일 밤 8시 전까지 눌러 줘`, 토스트도 같게. 예약 열리는 시간(월요일 0시~일요일 20시)은 그대로. `sw.js` `VERSION = 'tgdaily-v182'`.
- **v183 (은진님 "매주 월요일부터 일요일 저녁 8시까지 다음주 챌린지 예약")**: 동작은 원래대로(`chPhase()` 월 0시~일 20시 `open`, 예약 대상 `nextWeekKey()`). 문구에 `다음 주 챌린지`를 넣었다 — 규칙 줄 `매주 월요일~일요일 밤 8시 다음 주 챌린지 예약 → 밤 10시 랜덤 매칭 · 2~5명`, 마감 안내·토스트 `월요일부터 다음 주 챌린지 예약을 받아!`. `sw.js` `VERSION = 'tgdaily-v183'`.

## v184 (2026-12-20, 은진님 — 단어장 → 당근밭: 써먹을 대사를 모으는 곳)

- **이름**: 탭·화면 제목 `단어장` → `당근밭`(주소 `#words`·`st.words` 저장 형식은 그대로). 토스트·aria 문구도 `당근밭에 심었어/뺐어`. 머리글 `.cfhero`: "여기는 실제로 내가 써먹을 대사를 모으는 공간이야. 여기에 모은 표현은 내가 실제로 말할 수 있어야 해."
- **품사 필터·정렬 삭제**: 동사/명사/형용사/숙어/모르는 단어만 칩과 `#wSort`를 없앴다. 대신 3단계 카운터 `#cfStat`(누르면 그 단계만 보기): **씨앗**(주움) → **새싹**(연습: 스튜디오 `stuWordResult`·`🎙 써보기` 세션 `target`·카드 복습 `known`) → **수확**(실제 말하기 받아쓰기에서 씀). `cropOf(w)`. 칩은 `전체 · 표현 카드 도감`만. 최근 주운 순.
- **써먹기 추적 `harvestCheck(s,text)`**: `commitPending()`·SeeReal 저장에서 호출. 심은 표현마다 `phraseRe(en)`(~·-ing·(…)·sb/sth 자리는 빼고, 첫 단어 활용형, be는 am/is/are…)로 받아쓰기를 찾아 `w.uses`·`w.lastUse`를 올리고, 처음이면 `w.harvest` + `st.wallet.bonus` `당근밭 수확 · <표현>` 🥕+1(하루 3개, `HARVEST_DAY_MAX`). 카드 아래 `.cfline`: `수확 · 2번 써먹음 · 마지막 12월 20일` / `아직 안 써먹었어 · 주운 지 N일`(3일 넘으면 주황 `.nudge`). 새 필드는 더하기만(`sprout`, `harvest`, `uses`, `lastUse`).
- **말하기 사전 검색**: 검색창이 이제 사전 전체에서 찾는다(`renderDict` → `dictFind`): `dict.js` `window.TG_DICT`(회화·오픽 표현 301개, `영어|한국어|예문`) + `PHRASES`·`PHRASE_TOPICS`·`CARDS`. 영어·한국어 둘 다, 최대 6개. 사전에 없는 영어 단어 하나면 무료 영영사전 `api.dictionaryapi.dev`로 발음 기호·원어민 MP3·영어 뜻·예문(`webLookup`, 키 없음, 실패하면 안내만). 결과 카드 🔊 발음, 🔖 심기, 🎙 써보기. 내 당근밭 목록도 같은 검색어로 아래에 `내 당근밭에서`. `privacy.html`에 영영사전 전송(단어 하나만) 한 줄.
- 연습 버튼 문구 `카드 복습` → `소리 내 연습하기 · N개`. `sw.js FILES`에 `./dict.js`, `VERSION = 'tgdaily-v184'`.

## v185 (2026-12-20, 은진님 — 당근밭 i 안내 · 큰 사전 한국어 뜻)

- **i 안내 `#cfInfoDlg`**: 3칸 카운터 오른쪽 위 `i` 버튼(`#cfInfoBtn`) → `당근밭은 이렇게 자라` 시트(씨앗 · 주웠어 / 새싹 · 연습했어 / 수확 · 실제로 써먹었어 + "연습을 건너뛰어도 괜찮아. 실제로 말에서 쓰면 씨앗에서 바로 수확돼"). 씨앗 → 수확 바로 가는 것은 의도된 규칙(`harvestCheck`가 `sprout`도 같이 채운다).
- **큰 사전**: 앱 사전에 없는 영어 단어·구(3단어 이하)는 `koLookup()` — 한국어 위키낱말사전 MediaWiki API(`ko.wiktionary.org/w/api.php?action=parse&prop=wikitext&origin=*`, 키 없음·CORS 됨)에서 `== 영어 ==` 절의 `#` 뜻 줄(최대 3개)·품사(`=== 명사 ===`)·예문을 뽑고(`wikiClean`), 없으면 원형(`lemmas`: -ed/-ing/-s/-ies)으로 다시. 동시에 `webLookup()`(Free Dictionary)으로 발음 기호·원어민 MP3·영어 뜻. 카드: 한국어 뜻 → 영어 뜻(`.cfendef`) → 출처(`.cfsrc`). 한국어로만 쳤는데 앱 사전에 없으면 "영어로 치면 큰 사전에서 더 찾아 줘". `sw.js`는 두 사전 요청을 캐시하지 않는다. `privacy.html` 문구 갱신.
- `sw.js` `VERSION = 'tgdaily-v185'`.

## v186 (2026-12-20, 은진님 — 회화 표현 대량 추가 1차)

- **테마별 사전 묶음 `dict/*.js`**: `window.TG_DICT_MORE`에 `영어|한국어|예문` 줄을 덧붙인다(`#` 줄은 묶음 제목). 1차 514개: `opic.js`(오픽 주제·롤플레이·말 이어가기 269), `phrasal.js`(구동사 149), `work.js`(직장 회화 96). `dict.js` 301개·`phrases.js`와 겹치는 표현은 뺐다.
- **필요할 때만 불러오기**: `DICT_PACKS` 목록을 `dictLoad()`가 `<script>`로 넣는다(당근밭 검색창에 처음 포커스하거나 처음 검색할 때). 불러오기 전 검색은 `사전 펼치는 중…` 후 다시 그린다. `dictAll()`은 `TG_DICT`+`TG_DICT_MORE`를 합친다. 앱 첫 화면 용량은 그대로, 서비스 워커가 캐시해서 오프라인도 된다.
- **새 묶음 넣는 법**: `dict/<이름>.js`를 같은 모양으로 만들고 `DICT_PACKS`와 `sw.js FILES` 끝에 붙인다. 이미 있는 영어 표현(대소문자 무시)은 넣지 않는다.
- `sw.js` `VERSION = 'tgdaily-v186'`.

## v187 (2026-12-20, 은진님 — 회화 표현 대량 추가 2차)

- 2차 507개를 `dict/` 묶음 5개로 더했다: `feel.js`(감정·의견·맞장구 129), `idiom.js`(관용 표현 106), `flow.js`(연결어·말 잇기 93), `ask.js`(질문·되묻기·대답·인사 103), `daily.js`(하루 일과·사람·장소·날씨 묘사 76). `DICT_PACKS`와 `sw.js FILES`에 추가. 앞 묶음·`dict.js`·`phrases.js`와 겹치는 것은 뺐다.
- 사전 묶음 합계 1,021개(겹침 0) + `dict.js` 301개. `dict/` 전체 약 92KB, 검색창을 처음 쓸 때만 불러온다.
- `sw.js` `VERSION = 'tgdaily-v187'`.

## v188 (2026-12-20, 은진님 — 회화 표현 대량 추가 3차)

- 3차 416개를 `dict/` 묶음 5개로 더했다: `past.js`(과거 경험·비교·변화·롤플레이 문제 해결 99), `mood.js`(세밀한 감정 79), `drama.js`(미드 구어 표현 91), `life.js`(음식·요리·건강·돈·관계·위로 79), `hobby.js`(취미·공부·자기계발·문화 68). `DICT_PACKS`와 `sw.js FILES`에 추가. 겹치는 것은 뺐다.
- 사전 묶음 합계 1,437개(겹침 0) + `dict.js` 301개. `dict/` 전체 약 136KB, 검색창을 처음 쓸 때만 불러온다.
- `sw.js` `VERSION = 'tgdaily-v188'`.

## v189 (2026-12-21, 은진님 "당근밭에 당근 이모지로")

- 하단 탭 `당근밭` 아이콘을 책갈피 SVG에서 당근 실루엣 SVG(몸통 + 잎 3장, `fill:currentColor`라 다른 탭처럼 회색/선택 시 코발트)로 바꿨다.
- `sw.js` `VERSION = 'tgdaily-v189'`.

## v190 (2026-12-21, 은진님 — 피드 '다른 질문 기록' 없애고 달력으로 날짜 고르기)

- 피드 데일리 퀘스트 탭에서 질문 카드 아래 `다른 질문 기록` 목록과 전체 범위의 `최신순/인기 표현순` 필터를 없앴다. 이제 그날 질문 카드 + 그 질문의 멤버 답변만 보인다.
- 질문 카드의 날짜(`.shdayl`)가 달력 아이콘이 붙은 버튼이 됐다. 누르면 `#dayPickDlg` 월 달력(`openDayPick`·`renderDayPick`)이 열리고, 시작일(`userStartDay()`)~오늘만 고를 수 있다. 내가 데일리 말하기를 한 날은 당근 오렌지 점. 고르면 `feedDay`를 바꾸고 질문 카드로 스크롤한다. 양옆 ‹ › 하루 이동 버튼은 그대로.
- `sw.js` `VERSION = 'tgdaily-v190'`.

## v191 (2026-12-21, 은진님 — 챌린지 중 혼자 하기 금지 · 예약 안 하면 자동 혼자 · 예약 취소 불가)

- `challengeOn()` = 이번 주 매칭(`weekMatch()`)이 있을 때만. 예약을 안 했으면 그 주는 자동으로 혼자 모드다. `st.social.challenge.on` 토글과 `setChallenge()`는 없앴다(저장 필드는 남아도 안 쓴다).
- 피드 상태 바의 `혼자 하기`/`참여하기` 스위치를 없앴다. 챌린지 중이면 `이번 주 고정` 자물쇠 칩(누르면 "챌린지 중에는 혼자 하기로 못 바꿔 · 다음 주 예약을 안 하면 자동으로 혼자 하기야"). 혼자 카드·홈 드로어의 `주간 랜덤 챌린지 참여하기` 버튼은 "이번 주는 혼자 하기야 · 다음 주 챌린지를 예약하면 월요일부터 같이 해" 안내(`.solonote`)로 바꿨다.
- 예약은 취소할 수 없다: 누르면 확인 창(`tgConfirm`, "예약하면 취소할 수 없어…") → 예약 완료. 예약한 뒤 다시 누르면 토스트만. 규칙 줄에 `예약 후 취소 불가 · 예약 안 하면 혼자 하기`.
- `?debug=1`: 처음 열 때 이번 주 매칭(멤버 전원)을 한 번 만들어 보드 예시를 유지(`st.dbgWkSeed`), 패널에 `이번 주 챌린지 중`/`이번 주 혼자`(`tgDebug.weekMatch(on)`).
- `sw.js` `VERSION = 'tgdaily-v191'`.

## v192 (2026-12-21, 은진님 — 시리얼로그 15초 시작·+15초 연장 · 글로 쓰기 · 임시저장 · 챌린지 예약 취소는 일요일 밤 8시 전까지)

- **15초 시작 → +15초 더**: SeeReal 녹음은 `mode:15`로 시작하고, 녹음 중 `#extBtn`이 `+15초 더`(`.srext`, 당근 칩 없음)로 보인다. 누르면 `cur.mode=30`·`tickExtend(15)`·`30초로 연장됨`. 최대 30초, 당근은 길이와 상관없이 한 장에 +1. 최소 받아쓰기는 SeeReal만 8단어(`cur.minW`, `openNoSpeech` 미터도 그 값). `lenLabel`은 `SeeReal 15초/30초` · 글이면 `SeeReal 글`.
- **글로 쓰기** (`#srPre` `.srhow` 말로 하기/글로 쓰기): 대중교통처럼 소리 내기 힘들 때 영어 5단어 이상(`#srTxt`, 280자) → `srPostText()`가 `srHow:'text'`, `takes[0]={blob:null,typed:true,text,secs≈단어/2.3}`로 저장하고 AI 음성이 읽는다. 당근 +1은 같고 `내 목소리` 보너스는 없다.
- **임시저장** (`#srDraftSave`): 사진·방식·쓴 글을 IndexedDB `sessions`에 `kind:'srdraft'`로 둔다(최대 5장, 7일 지나면 앱을 열 때 지움). 로드 때 `sessions`에서 빼서 `srDrafts`에 담고, `sync.js`도 `srdraft`를 올리지 않는다. 시리얼로그 사진 시트 `#srDrafts`에 썸네일(오늘/어제/날짜, 글 배지, ✕ 지우기) → 누르면 그대로 `#srPre`에서 이어서. 올리면 그 임시저장은 지워진다. 홈 `#srEntry`에 `임시저장 N장`.
- **시트 잘림 수정**: `#srPre` `max-height:calc(100dvh - 20px)`·스크롤, 머리 sticky, 사진 폭 축소(높이 760px 이하 150px).
- **챌린지 예약 취소**: v191의 "취소 불가"를 고쳐 **일요일 밤 8시 전(`chPhase()==='open'`)까지는 예약 완료 버튼을 다시 눌러 취소**(확인 창). 마감·매칭 뒤에는 못 바꾸고, 매칭된 주는 혼자 하기 불가 그대로.
- `sw.js` `VERSION = 'tgdaily-v192'`.

## v193 (2026-12-21, 은진님 — 시리얼로그 문구·버튼 정리 · 한영 혼용 받아쓰기 피드백과 당근밭 심기 · 24시간 뒤에도 내 시리얼로그 보관)

- **첫 모달(`#srPick`) 문구**: `SEE · REAL · 15–30 SEC` → `SEE · REAL · DAILY LOG`, 첫 줄 `너의 오늘을 15초나 30초로 들려줘` → **`너의 순간을 영어로 짧게 들려줘`**. 홈 `#srEntry` 설명도 `15~30초` 대신 `짧게 영어로`·`친구 피드에 24시간 보여`로 정리.
- **녹음 전 시트(`#srPre`)**: 질문 `지금 이 순간을 15초 동안 영어로 말해 봐.` → **`지금 이 순간을 영어로 말해 봐.`**. `#srBegin` 버튼은 **한 줄 `말하기 시작`**(흰 마이크 `#tgi-micw`, `white-space:nowrap`, 딥 코발트 `#2453D6` + 잉크 테두리·하드 섀도, 최소 54px). `내 목소리 +🥕1`은 `assets/calendar/carrot-vivid.png` 그대로(작게 13px 보정).
- **받아쓰기 수정창(`#revTx`)**: placeholder·안내에 “막힌 말은 한국어로 적어도 돼요”, 예시 `Hi, I'm not going to the office for a week because 연차가 많이 남았어`. 단어 수 옆에 `· 한국어 N곳` 표시. `#tx` placeholder도 같은 안내.
- **한·영 혼용 코치 (`koMixParts`·`koMixResolve`·`koMixApply`)**:
  - 한국어 구간(`[가-힣]`)을 찾아 자연스러운 영어로 바꾼다. 1순위 `KO_MIX_LIST`(직접 고른 막힘 표현 130여 개, 예: `연차가 많이 남았어` → `I have a lot of vacation days left`), 2순위 말하기 사전(`dictAll()`의 한국어 뜻 매칭), 3순위 낱말 조합(`KO_WORD_TXT`: 명사·동사·형용사·부사 + 조사). 사전 묶음은 필요할 때 `dictLoad()`로 불러 다시 그린다. 서버 AI가 꺼져 있어도 동작한다.
  - `correctText`는 한국어 구간을 바꾼 문장으로 교정본·따라 말하기를 만든다.
  - **피드백 카드(`.fbi.kok`)**: `한국어` 태그로 원문을 보여 주고 `코치` 칸에 영어 표현, 풀이·예문, 한 번에 누르는 **`당근밭에 심기`(`.kokseed`, 라임 스티커, `st.words[id]`에 `src:'komix'`로 저장, 누르면 `당근밭에 심었어`)**, `듣기`(`.koksay`). 헤더는 `막힌 한국어 N개를 자연스러운 영어로 바꿨어요!`(다른 교정도 있으면 `주요 피드백 N개…`).
  - `renderFixAI`: AI 코치 `items`의 `me`에 한글이 있으면 같은 한국어 카드로 보여 주고, 없으면 `koMixParts`로 대신 채운다. `supabase/functions/correct/prompt.ts` SYSTEM에도 한국어 구간을 `corrected`에서 영어로 바꾸고 `items`·`phrases`에 넣으라는 지시를 추가.
  - 달력 `dayAttemptBody`·`recapPanel`에도 한·영 혼용 교정(`한국어 → 영어`)을 교정 포인트에 넣는다.
- **SeeReal 24시간 보관 (확인·보강)**: `pruneExpiredSr`는 v176부터 내 `seereal` 세션을 지우지 않는다(지난 당근만 `srArchive`에 남아 있던 v162 이전 기록 호환). 친구 피드(`srLogAll`)·내 오늘 슬롯(`srTodayAll`)·`openSrView`는 `isSrAlive`(24시간)로 거르지만, 내 달력 날짜 상세(`dayDetail`)는 날짜의 모든 세션을 읽어 사진·받아쓰기·교정·녹음을 그대로 보여 준다. 만료된 내 시리얼로그 묶음에는 `SEEREAL · 내 보관함` 라벨과 `친구들 피드에서는 24시간이 지나 사라졌지만, 내 달력에는 사진과 영어 기록이 그대로 남아 있어` 안내(`.srg-keep`)를 붙였고, 1초 타이머 주석도 실제 동작에 맞게 정리했다.
- **홈 시리얼로그 링 = 시리얼로그 바로가기**: `#storyRing` 탭은 이제 옷장/마이로 가지 않고 항상 시리얼로그로 연다 — 오늘 유효한(`srToday()`) 시리얼로그가 있으면 `openSrView('me')`(오늘의 시리얼로그 보기 · `+ 한 장 더 올리기`), 없으면 `srGo()`(올리기 모달 `#srPick`). 길게 누르기·`+`·`#pAv`도 같은 동작. 말풍선/aria-label도 `오늘 내 시리얼로그 보기`·`시리얼로그 남기기`로 바꿨다.
- **시리얼로그 8단어 기준 달력에도 적용**: `recapPanel`·`dayAttemptBody`의 `noCert` 계산이 `seereal`이면 8단어(`minW`), 그 외 15단어로 v192와 맞춰졌고, 로컬 교정에서는 달력에도 교정본 전체 문장과 한·영 혼용 `한국어 → 영어` 항목을 보여 준다. 만료된 내 SeeReal은 `SEEREAL · 내 보관함`으로 표시된다.
- `sw.js` `VERSION = 'tgdaily-v193'`.

## v194 (2026-12-21, 은진님 — 시리얼로그 예시 사진 교체(라면) · 달력 날짜 상세 `미인증` 표기)

- **달력 날짜 상세 배지 `#sdState`**: 지난 날(시작일 이후)에 1분 데일리 말하기를 하지 않았고 방패로 지키지도 않았으면 `쉼` 대신 **`미인증`**으로 표시한다(`renderRec`). 시리얼로그만 올린 날도 날짜를 열면 `미인증`으로 바로 읽힌다(완료·미완료·시작 전·방패는 그대로).
- **?debug=1 예시 '내 시리얼로그' 사진 교체**: 은진님이 보낸 라면 사진(`attachments/2026-12-21/IMG_0923…jpg`, 콕콕콕 스파게티 + 로제 불닭볶음면)을 720px webp로 줄여 **`assets/seereal/me-ramen.webp`**(720×841, 83KB)로 넣었다. `?debug=1` 데모 훅(`qaSeeReal`·`addSr`·`v193SrPre`·`v193Archive`)이 쓰던 카페 라떼 `assets/social/coffee.webp`를 이 사진으로 바꾸고, 15초 영어 스크립트도 은진님 메시지(`#6240`)대로 바꿨다 — `DBG_SR_IMG`·`DBG_SR`·`dbgSrTake`·`dbgSrBlob`.
  - 내가 말한 문장: `I'm going to eat these at a convenience store. This two ramen mix is really good, so next time I totally recommend other people mix them and eat.`
  - AI 코치 교정: `I'm about to eat these at a convenience store! This two-ramen combo is seriously so good—I totally recommend you try mixing them next time.`
  - 핵심 표현: `combo`(조합) · `totally recommend`(강추하다). 교정 포인트 3개(`be about to` · `combo` · `I totally recommend you try`), 길이 `mode:15`·`secs:15`.
  - `v193Archive` 반환값에 `badge`(`#sdState`) 추가.
- **검증(로컬 Playwright 390×844, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0. `v193Archive` → 12월 20일 상세 배지 `미인증`, `me-ramen.webp`(naturalWidth 720) 표시, 본문에 위 교정문·표현 3개 표시. `v193SrPre` → 시트 사진 720×841. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` 9/9. 라이브: `https://kangtokki.github.io/talkgrow-daily/?debug=1` 390×844 스모크 콘솔·페이지·HTTP 오류 0·넘침 0, 라이브 `sw.js` `tgdaily-v194`, 스크린샷 `downloads/talkgrow-v51-ramen-seereal.png`.
- `sw.js` `VERSION = 'tgdaily-v194'`.
---

## v195 (2026-12-21, 은진님 — 교정본 인라인 하이라이트 · 쉬운 원문→교정 비교)

- **교정본 인라인 하이라이트 (`mark.dhl`)**: 바뀐 구절을 교정문 안에서 일렉트릭 라임(`#E8FF5A`) 둥근 칩 + 잉크색(`#111827`) 굵은 글씨로 바로 보이게 했다. 공용 헬퍼 `hlFlat`·`hlEdge`·`hlRanges`·`hlMark`·`hlPaint`·`bfxList`·`attCorrBlock`을 `koMixCard` 위(v195 블록)에 두고 피드백 화면과 달력 상세가 같이 쓴다.
- **피드백 화면 (`renderFix`·`renderFixAI`·`renderCake`)**: `#cakeRows`의 각 문장 안에서 단어(`.w`)를 `mark.dhl`로 감싼다 — `cakeWord`의 단어별 재생(`.w.on`)과 `▶ 전체 듣기`(`cakePlayAll`)는 그대로 동작하고, 재생 중인 행(`.ckrow.on`)에서는 하이라이트가 흰 칩으로 바뀐다. `#corrText`(sr-only)에도 같은 하이라이트(`<mark class="dhl">`). 하이라이트 구절은 규칙 교정=`c.sents`의 `mark` 조각 + koMix `p.en`, AI=`A.items`의 `fix`(한국어/영어 모두). 한 단어 안에서 경계가 갈리면(예: `good—I`) 토큰을 쪼개 정확한 부분만 칠한다.
- **쉬운 원문→교정 카드**: 피드백 `#fbList`의 `.fbi` 카드(규칙·AI·koMix)는 `ME/한국어 [취소선 원문]` →(`.farrow`) `코치/AI 코치 [라임 하이라이트 교정]` + 1~2줄 이유(`.fwhy`)로 통일. koMix의 `당근밭에 심기`·`듣기` 버튼과 `.fbi.kok` 구조는 유지.
- **달력 날짜 상세·홈 리캡 (`dayAttemptBody`·`recapPanel` → `attCorrBlock`)**: `내 원문` 접기/펼치기 토글(`details.origdet`, 받아쓰기 없을 때만 펼침) 아래, 교정본 전문을 `p.corrhl` 15px로 크게 보여 주고 바뀐 곳에 인라인 하이라이트. 기존의 떠 있던 `.fx` 줄은 `.bfx` 카드(원문 취소선 → 교정 하이라이트 + 짧은 이유)로 바꿨고 `.fixlist` 클래스는 유지(디버그 훅 호환). `me-ramen`(`v193Archive`) AI 데모·규칙 교정·koMix 모두 같은 렌더.
- **?debug=1 QA 훅**: `v195FbAi()`(라면 AI 교정 피드백 열기) · `v195FbRule(text)`(규칙 교정 피드백) · `v195State()` · `v195Cal()`.
- **검증(로컬 Playwright 390×844, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0. `v193Archive` 달력 상세에서 교정문 하이라이트 3곳(`I'm about to eat these`·`This two-ramen combo`·`I totally recommend you try mixing them next time`)과 원문→교정 카드 3장, `내 원문` 토글 열고 닫힘. AI 피드백 화면(라면) `#cakeRows` 하이라이트 3곳 + 카드 3장, 단어별 재생 `.w.on`이 `mark.dhl` 안에서 동작. koMix(`v193Fb`) “I have a lot of vacation days left” 카드·케이크 행 하이라이트, `v193Seed`로 당근밭 심기 정상. 규칙 교정(`Yesterday I go ... I'm very boring. I discuss about ...`) 하이라이트 `Yesterday I went`·`I'm very bored`·`discuss`. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` 9/9.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `d167352`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v195`, 콘솔·페이지·HTTP 오류 0, 홈·피드백·달력 넘침 0, 탭 4개(`words`·`feed`·`my`·`home`) 넘침 0. 달력 상세 `me-ramen` 하이라이트 3곳·원문→교정 카드 3장, AI 피드백 화면 `#cakeRows` 하이라이트 3곳·카드 3장, `cakeWord`가 `mark.dhl` 안에서 `.w.on` 동작, koMix·규칙 교정 하이라이트 확인. 스크린샷 `downloads/talkgrow-v52-diff-feedback.png`·`downloads/talkgrow-v52-diff-calendar.png`.
- `sw.js` `VERSION = 'tgdaily-v195'`.

---

## v196 (2026-12-21, 은진님 — 교정본 문장별 잔잔한 한국어 번역)

- **피드백 화면 `#cakeRows` 문장별 한국어 한 줄**: 영어 문장 행(`.ckrow`)을 `grid`(34px · 1fr · 34px)로 바꿔, `▶`·영어 문장(`.cksent`)·반복 버튼 아래 같은 글자 칸(2열)에 `span.ckko`(lang="ko")를 둔다. **강조 금지** — `12.5px` · `font-weight:400` · `#6B7280` · 줄바꿈 `keep-all` · 배경/알약/굵게/하이라이트 없음. 재생 중(`.ckrow.on`)에도 한국어 줄은 그대로 수수하게 둔다. `cakeWord`의 단어별 재생(`.w.on`), `mark.dhl`, `▶ 전체 듣기`, 반복은 그대로 동작.
- **달력 날짜 상세·홈 리캡 (`attCorrBlock`)**: 교정문 `p.corrhl` 바로 아래에 `p.corrko`(같은 12.5px · 400 · `#6B7280`)로 교정문 전체의 문장별 번역을 이어 붙여 조용히 보여 준다.
- **번역 데이터 (`translations`)**: AI 응답에 `translations: [{en, ko}]`(교정문 문장 순서, `en`은 교정문의 그 문장 그대로)를 추가했다. `renderFixAI`·`attCorrBlock`은 `ai.translations`를 문장 정규화 키로 먼저 매칭하고(길이가 같으면 순서로도), 빠진 문장만 기기 번역으로 채운다. `askAIClick`이 받은 `translations`를 `tk.ai`에 저장하고, `api.js` 베타 서버 사본(`talkRow`)에도 함께 올린다.
- **Supabase Edge Function `correct`**: `prompt.ts` SYSTEM에 `translations` 지시문(앱 말투 친근한 반말, 조용한 자막처럼 자연스러운 뜻)과 SCHEMA(`translations` required, `{en, ko}`)를 추가하고, `core.ts` `Result` 타입·`validate()`는 `translations`를 관대하게 검사한다(없거나 일부 망가져도 교정은 살리고 맞는 항목만 담음, 최대 12개). `core_test.ts`에 GOOD 번역 fixture와 번역 검증 테스트를 넣었다. **서버 배포는 아직 안 함** (`config.js`의 Supabase 주소·키가 비어 있어 앱은 서버를 부르지 않음). 키를 켤 때 `supabase functions deploy correct`로 올리면 된다.
- **기기 안 번역기 (`koSentenceTr`·`koTranslations`)**: AI 번역이 없을 때 규칙 교정·koMix·달력 상세에서도 번역이 자연스럽게 보이도록 `index.html`에 작은 규칙 번역기를 넣었다 — ①손으로 다듬은 문장 `KO_TR_BANK`(라면 데모 2문장: `편의점에서 이것들을 먹으려고 해!` · `이 두 라면 조합이 진짜 최고야—다음에 꼭 섞어서 먹어보길 강추해.`), ②`KO_MIX_LIST`의 영어→한국어(`koTrMixMap`), ③장소·사람·사물·형용사·동사 사전 + 한국어 활용(`koTrConj` · `KO_TR_IRR` 불규칙) + 말틀(과거/현재, `be about to`, `going to`, `want to`, `don't want to`, `with`/`at`/`to`/`about`/`for a week`, `and`/`but`/`because`/`so`/`then`, 시간 표현). 확신이 없으면 빈 문자열을 돌려 **번역 줄 자체를 그리지 않는다**(어색한 자리표시 없음).
- **`me-ramen` 데모 (`DBG_SR`·`dbgSrTake`)**: `translations`에 두 문장 번역을 넣어 `v195FbAi`·`v193Archive` 달력 상세에서 AI 번역이 표시된다.
- **?debug=1 QA 훅**: `v196State()`(케이크 행별 `ko`·스타일·`mark` 여부) · `v196Tr(list)`(기기 번역기 직접 확인) · `v196Cal()`(달력 상세 `p.corrko`).
- **검증(로컬 Playwright 390×844, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 홈·피드백·달력·탭 4개(`words`·`feed`·`my`·`home`) 넘침 0. `v195FbAi` 두 행에 `편의점에서 이것들을 먹으려고 해!`·`이 두 라면 조합이 진짜 최고야—다음에 꼭 섞어서 먹어보길 강추해.`(12.5px·400·rgb(107,114,128)·`mark` 아님·알약 아님), 재생 중 `.w.on`과 `.ckko` 공존. 규칙 교정 `v195FbRule` → `어제 회사에 갔고 정말 지루해.` · `친구랑 그것에 대해 이야기해.`, koMix `v193Fb` → `안녕, 일주일 동안 회사에 안 갈 거야, 왜냐하면 연차가 많이 남았어.`, 달력 `v193Archive` → `p.corrko` 두 문장. `v196Tr` 30문장 표본에서 흔한 말틀은 자연스럽게 번역하고 모르는 문장은 빈 값. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` 9/9.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `74fe432`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v196`, 콘솔·페이지·HTTP 오류 0, 홈·피드백·달력·탭 4개 넘침 0. AI 피드백 화면·규칙 교정·koMix·달력 상세 번역 줄 확인. 스크린샷 `downloads/talkgrow-v53-cake-ko-trans.png`.
- `sw.js` `VERSION = 'tgdaily-v196'`.

---

## v197 (2026-12-21, 은진님 #6395·#6417 — 토끼 누끼 외곽 정리 · 녹음 화면 질문 강조 · 생각/말하기 타이머 구분)

- **토끼 이미지 외곽 누끼 정리 (`assets/rabbit/`)**: `base.webp`·`base-open.webp`·`base-listen.webp`·`cos-*.webp` 24종·`run-sheet.webp`에서 하얀/밝은 매트 잔여물(외곽 1~2px 반투명 헤일로 + alpha 1~8 먼지, 몸통보다 밝은 테두리)을 제거했다. 처리 스크립트는 `/workspace/scratch/bunny/defringe.py`(저장소에는 넣지 않음). 방법: alpha≥0.5 실루엣의 유클리드 거리장(SDF)을 가우시안(σ=0.85px)으로 살짝 매끈하게 → 0.6px 안쪽으로 침식하고 1.05px 폭으로 안티에일리어싱 재구성(낮은 alpha 먼지 자동 제거, 톱니 완화) → 안쪽 2px(RGB 코어)에서 바깥으로 색을 전파해 반투명 테두리 RGB를 몸통 색으로 바꿈(color decontamination). 코어(내부) 픽셀은 원본과 동일, 크기·비율 그대로(24~52KB로 원본보다 작아짐). `face/*.webp`(지금 화면에서 안 씀)·`seereal.png`는 그대로.
- **녹음 화면 질문 강조 (#6417)**: `#session .shl`("Talk it out." / "Plan your talk.")을 30px → 13px·700·letter-spacing .02em·불투명도 .74 아이브로우 태그라인으로 내리고, `#session .sq`(영어 질문)를 19px·800 → `clamp(22px,5.6vw,24px)`·800·line-height 1.32·opacity 1·`text-wrap:balance` 로 키웠다.
- **타이머 알약 (`#tPill`)**: `#tCap`(작은 캡션) + `#tClock` + `.tbar > #tFill` 진행 막대 구조. `tick()`이 단계별로 갱신:
  - **생각(10초)**: `tick(PREP, record)` → 캡션 `생각 시간 · 10초 제한`, 0:10→0:00 카운트다운, 잉크 막대가 100%→0% 로 줄어듦(왼쪽 기준), 마지막 3초(`.tpill.urgent`)는 캡션·숫자·막대가 Tomato `#E2462B` + 은은한 펄스.
  - **말하기(1:00 목표)**: `tick(cur.mode, finish, true)` → 0:00부터 경과 시간이 차오르고(`Math.floor(el)`), 캡션 `말하기 · 목표 1:00`(코발트), 라임 `#D8F878` 막대가 1:00 까지 왼쪽부터 채워짐(`el/60`).
  - **1:00 달성+ (보너스 연장 구간, +1분 더로 2:00)**: `.tpill.done` — 알약 전체가 Electric Lime `#D7F75B`, 라임 글로우(box-shadow 펄스), 캡션 `1분 달성! 계속 말해도 좋아`, 막대는 가득 찬 잉크색.
  - SeeReal(15/30초)은 기존처럼 남은 시간 카운트다운·라임 막대(캡션 `SeeReal 15초`), 사진(SeeReal·사진 일기) 레이아웃은 작은 알약(196×60).
- **녹음 화면 세로 맞춤**: 질문이 커진 만큼 히어로 토끼를 190px→184px(`--rw:184px;--rh:359px`, `.tfig` 높이 `--rh + 48px`), 알약 `top: calc(var(--rh) - 18px)`·216×68, `.sact` margin-top 10px, `.kwbox` margin-top 10px, `≤360px` `--rw:166px/--rh:324px`·`≤344px` `--rw:148px/--rh:289px`. 390×844에서 세로 넘침 0(이전 24px 넘침), 360×740 넘침 78→62px.
- **?debug=1 QA 훅**: `v197State()`(캡션·시계·막대 %·달성/긴급 클래스·pill 색·질문/아이브로우 폰트·세로 넘침).
- **검증(로컬 Playwright 390×844·360×740·344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. 생각 10초: 캡션 `생각 시간 · 10초 제한`·0:07·막대 69.8%(잉크 `rgb(20,24,36)`), 마지막 3초 urgent(토마토 `rgb(226,70,43)`·펄스 링). 말하기: 0:17·29.3%·라임 막대(`rgb(216,248,120)`)·`말하기 · 목표 1:00`, 0:30 50.8%. 연장 후 1:07: `.tpill.done`·배경 `rgb(215,247,91)`·캡션 `1분 달성! 계속 말해도 좋아`·막대 100%. 실제 흐름(가짜 마이크로 시작→바로 말하기→+1분 더)에서도 같은 전환, 취소 정상. 질문 22px·800·lh 29.04px, 아이브로우 13px·700. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 9/9.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `daf308e`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v197`, 콘솔·페이지·HTTP 오류 0, 홈·#session·탭 넘침 0. 생각/말하기(<1:00)/달성(≥1:00) 상태와 토끼 외곽 확인. 스크린샷 `downloads/talkgrow-v54-bunny-clean-edge.png` · `downloads/talkgrow-v54-rec-question-timer.png`.
- `sw.js` `VERSION = 'tgdaily-v197'`.

---

## v198 (2026-12-21, 은진님 #6489 · IMG_0936~0939 — 시리얼로그 UI 통일 · 스토리 넘김 · 글/말 피드백 · 깔끔한 완료 화면)

- **시리얼로그 뷰어 `#srView` UI 통일**: 다크 네이비 모달을 앱 스티커 톤으로 새로 그렸다 — Warm Cream `#FAF5E8` 바탕, Cobalt `#1E4EE8`(스토리 바 완료·주 버튼·킥커), Electric Lime `#D7F75B`(지금 스토리 바·시간 배지·연속 칩), `2.5px solid #111827` 테두리와 하드 오프셋 그림자. 상단은 아바타·이름·🔥 연속 칩·닫기, 사진은 가운데 크게, 아래는 크림 카드 영역(`.srvbody`) 하나만 둔다.
- **중복 텍스트 제거**: 사진 위에 영어 문장을 또 얹던 `.srvov/.srvln` 오버레이를 없앴다. 사진 위에는 스토리 바·남은 시간(`.srvleft`)·길이 배지(`.srvt`)·재생 버튼만, 영어 문장은 사진 아래 `.srvtext` 한 곳에만(있는 표현은 라임 `mark` 강조). `#srViewBox`의 `.srvtext`는 항상 1개이며 사진 내부에는 문장이 없다.
- **인스타 스토리식 사진 넘김**: `srStoryDeck()`이 내 오늘 시리얼로그(`srTodayAll()`, 여러 장) + 오늘 유효한 멤버 시리얼로그를 한 덱으로 묶고, `openSrView(id, sid)`로 시작 위치를 연다. 사진 위에 사진 수만큼 `.srvbar`(완료 Cobalt / 현재 Lime / 예정 반투명)를 두고, 사진 좌 35% `.srvtap.l` → 이전 사진·이전 사람, 우 65% `.srvtap.r` → 다음 사진 → 마지막이면 다음 사람 첫 사진 → 덱 끝이면 닫기. 가운데 `.srvplay`는 `ev.stopPropagation()`으로 재생/일시정지(`socSay`)만 하고 넘기지 않는다. 뷰어 `close` 이벤트에서 `socStop()`. `#srFeed` 내 슬롯 탭은 `openSrView('me', s0.id)`로 그 사진부터 연다.
- **길이 배지 정확히**: `srDurLabel(it)` — 글 업로드(`typed`/`srHow==='text'`)는 `글`, 녹음은 `mode/secs`로 `15초`/`30초`. `30초` 고정 문구를 없앴다(뷰어 배지·킥커, 업로드 대기/홈 카드, 달력 상세 `15초 녹음/30초 녹음/글`, 삭제 확인 문구).
- **올리기 시트(`#srPre`) 2단 선택**: `.srfbseg` — **`그냥 올리기`** vs **`피드백 받고 올리기`**(기본, Cobalt로 켜짐). 말로 하기·글로 쓰기 공통이며 `srFbMode`에 저장된다(시트를 다시 열어도 유지).
- **글·말 모두 피드백 미리보기 `#srFb`**: `srFbCalc(text)`가 기존 규칙 교정 `correctText`(규칙·상투어·군말·반복·한·영 혼용 `koMixParts` 포함)를 돌려 교정문 `fb.plain`, 하이라이트 구절 `fb.hl`, 고친 카드 `fb.items`, 문장별 잔잔한 한국어 번역 `fb.translations`(`koTranslations`, v196)를 만든다. `renderSrFb()`는 문장별 `p.srfb-en`에 v195 인라인 라임 하이라이트(`mark.dhl` 계열)와 바로 아래 `p.srfb-ko`(12.5px·400·`#6B7280`, 강조 없음)를 두고, 고친 곳 카드(`원문 취소선 → 교정 문장 전체, 바뀐 구절만 라임 하이라이트 + 이유`)와 **`원문으로 올리기`**(ghost) / **`교정본으로 올리기`**(Cobalt) 버튼을 보여 준다. 고칠 곳이 없으면 `이대로 올리기` 하나.
  - **글로 쓰기**: `#srBegin`이 `srBeginText()`로 가서 피드백 모드면 `srFbCalc` → `#srFb` 미리보기 → 선택한 문장으로 `srPostText(txt)`(저장되는 `take.text`가 최종 선택 문장, `typed:true`). X로 닫으면 `showSrPre()`로 시트 복귀(입력 유지).
  - **말로 하기**: 피드백 모드면 녹음이 끝났을 때 바로 저장하지 않고 `#review`(받아쓰기 확인 & 수정)를 먼저 연다. `#revFb` → `commitPending` 뒤 `srOpenFbTalk(r)`이 `#srFb` 미리보기를 띄우고, `교정본으로 올리기`면 `take.text`를 교정문으로 바꿔 저장 후 `openSrSaved`. `그냥 올리기`(`#revPost`)·X 닫기는 원문 그대로 `openSrSaved`. `srFbMode==='plain'`이면 녹음 후 곧장 완료 화면(기존과 같음).
- **깔끔한 SeeReal 완료 화면 (`openSrSaved` → `#saved.seereal-done`)**: 오렌지 잔소리(`오늘의 퀘스트는 영어로 1분…`), `0일 연속` 칩, `SeeReal 30초 🥕 +1` 중복 알약·보상 칩·카드 줄을 모두 뺐다. 위에서부터 `SEEREAL LOG` → 헤더 **`SeeReal 올렸어!`** → 살짝 기울인 폴라로이드 스티커 사진 + 캡션(`SEEREAL · 15초 · DEC 21` / `SEEREAL · 글 · DEC 21`, 실제 길이/종류) → 올린 영어 문장 한 줄(`.srdone-tx`) → 배지 하나(말하기는 `🥕 +gain`, 글은 **`글쓰기 완료`**) → 주 CTA **`SeeReal 피드 보기`** + 보조 **`+ 한 장 더 올리기`**(5장 다 찼으면 `홈으로`). `claimRewards()`는 계속 호출해 보상 상태는 반영하되 화면에는 띄우지 않는다. `#saved`의 `seereal-done` 클래스는 `openSaved`·`openNoSpeech`·`closeSaved`에서 지운다.
- **?debug=1 QA 훅**: `v198SrMulti()`(내 시리얼로그 3장: 15초·30초·글 → 뷰어 열기) · `v198Viewer()`(상태·배지·킥커·문장 1개·탭 비율·스타일) · `v198Step(dir)` · `v198WriteFb(text)` · `v198PostFix(useFix)` · `v198Done()` · `v198TalkFb(text)` · `v198Sheet(how,fb)` · `v198SetMode(how,fb)` · `v198OpenView(id,sid)` · `v198CloseDlgs()` · `v198Last()` · `v198CleanTalk()`.
- **검증(로컬 Playwright 390×844, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 홈·피드·단어장·마이 넘침 0. 뷰어: 내 3장에서 바 3개(현재 1·완료 0→1→2), 배지 `15초`→`30초`→`글`, 사진 안 문장 없음(`photoClean:true`, `.srvtext` 1개), 실좌표 탭으로 좌 35%(15% 지점) 이전·우 65%(80% 지점) 다음, 마지막에서 다음 사람 → 덱 끝에서 닫힘, 재생 버튼 클릭은 이동 없이 재생만(`.srvplay.on`, speech 호출 1), 배경 `rgb(250,245,232)`·테두리 `rgb(17,24,39)`. 글로 쓰기: 기본 문장은 마침표만 보정, `Yesterday I go to the cafe and I'm very boring.`이 든 문장은 라임 하이라이트(`Yesterday I went`, `I'm very bored`)·한국어 `어제 카페에 갔고 정말 지루해.`(12.5px·400)·고친 카드 1개, `교정본으로 올리기` 후 저장 문장이 교정문, 완료 화면 `SeeReal 올렸어!`·캡션 `SEEREAL · 글 · DEC 21`·`글쓰기 완료`·`SeeReal 피드 보기`/`+ 한 장 더 올리기`·연속/오늘의 퀘스트/30초 문구 0·넘침 0. 말로 하기: `finishQa(kind:'seereal')` → `#review` 열림 → `#revFb` → `#srFb` → `교정본으로 올리기` → `SeeReal 올렸어!`·`🥕 +1`·캡션 30초. 시트: `#srPre` 문구에 `30초` 없음, 2단 버튼 폭 147px씩(넘침 0). `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 9/9.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `67653e9`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v198`, 콘솔·페이지·HTTP 오류 0, 홈·뷰어·피드백·완료·탭 4개(`home`·`feed`·`words`·`my`) 넘침 0. 뷰어: 3장 바 3개·`15초`→`30초`→`글`·실좌표 탭(80% 다음, 15% 이전)·재생 버튼은 이동 없이 재생만, 문장 1개·사진 깨끗·배경 `rgb(250,245,232)`·테두리 `rgb(17,24,39)`. 글: `Yesterday I go to the cafe and I'm very boring.` 라임 하이라이트 2곳(`Yesterday I went`, `I'm very bored`)·한국어 번역 `어제 카페에 갔고 정말 지루해.`(12.5px·400·`rgb(107,114,128)`)·고친 카드 `Yesterday I go to the cafe and I'm very boring. → Yesterday I went to the cafe and I'm very bored.`·`교정본으로 올리기` 뒤 저장 문장이 교정문, 완료 화면 `SeeReal 올렸어!`·`SEEREAL · 글 · DEC 21`·`글쓰기 완료`·`SeeReal 피드 보기`·`+ 한 장 더 올리기`·연속/오늘의 퀘스트/30초 문구 0. 말하기 데모: 완료 화면 `SEEREAL · 15초 · DEC 21`·`🥕 +1`·`홈으로`. 시트 2단 버튼(`그냥 올리기`/`피드백 받고 올리기`)·`30초` 문구 0. 스크린샷 `downloads/talkgrow-v55-seereal-viewer.png`·`downloads/talkgrow-v55-seereal-write-fb.png`·`downloads/talkgrow-v55-seereal-done.png`.
- `sw.js` `VERSION = 'tgdaily-v198'`.

---

## v199 (2026-12-21, 은진님 #6441·#6448·#6533·#6538 · IMG_0940 — 에바식 4단계 행복 토끼 · 중앙 팝업 · 15초 무음 일시정지 · 25단어 인증 컷)

- **에바식 4단계 행복 토끼 (`assets/rabbit/eva-1..4.webp`, 480×789)**: 은진님이 뽑아 준 `IMG_0940`(가로 4컷 상반신 토끼)을 4장으로 잘라 480×789 동일 프레임으로 맞췄다. 흰 배경 + 회색 그림자를 노란기((r+g)/2−b) 분리로 bg에서 빼고(바닥 밴드는 더 엄격한 20 컷 + opening r=2 + closing r=1로 그림자 잔여물 제거), v197의 SDF 매트(σ0.85·침식 0.6px·램프 1.05px) + 코어 RGB 전파(color decontamination)를 적용해 코발트 위 흰 헤일로가 없다(외곽 반투명 픽셀 3090~3134개 중 흰색 헤일로 0개). 처리 스크립트는 `/workspace/scratch/bunny/eva_cut.py`(저장소에 넣지 않음).
- **`#session` 히어로 토끼 교체**: 기존 전신 `base-listen.webp` 대신 `<img id="evaBun" class="rstg-bun eva-bun">`이 얼굴 중심 상반신으로 크게 뜬다. 크기·위치는 v197 그대로(`--rw:226px;--rh:371px`, ≤360px 197/324, ≤344px 176/289 → 390×844 세로 넘침 0 유지). `<link rel="preload">` 4장 + JS `new Image()` 프리로드·`decode()`로 표정 교체가 끊기지 않는다. SeeReal·사진(`#sph`) 화면에서는 `.rstg-bun`과 함께 `#happyMeter`도 숨김.
- **토끼 행복지수 미터 (`#happyMeter`)**: 타이머 알약 위 크림 스티커 `토끼 행복지수 💛 N%` + 진행 막대. `tick()`의 매 프레임이 `finals+interim`의 `certWordCount`(koMix 포함)와 경과 시간으로 `evaSync(el)` → 4단계: **0~10단어 `eva-1` 20% / 11~25 `eva-2` 55% / 26~45 `eva-3` 85% / 46+ 또는 ≥1:00 `eva-4` 100%**(`.full` 라임 배경). 단계가 바뀔 때 💛 칸이 살짝 튀는 팝 애니메이션. 생각(10초) 화면은 `eva-1` 20%로 시작.
- **화면 중앙 팝업**: 녹음 화면이 열려 있으면(`body:has(#session:not([hidden]))`) 일반 `#toast`도 아래 구석이 아니라 화면 가운데 스티커(크림 바탕·잉크 2.5px 테두리·하드 섀도, `top:62%`)로 뜬다. 얼굴(눈·입·턱, eva 기준 y≈293~466)과 `끝내기` 버튼(y≈718)을 가리지 않는 자리다. 예전 v96의 5초 하단 넛지(`#sNudge` 표시)는 제거(요소·CSS는 남겨 둠).
- **2단계 무음/소음 감지 (데일리 1분 말하기)**: `silCheck(now)`가 `phase==='rec'`·데일리(비 SeeReal·비 사진)에서만 `certWordCount`가 늘지 않은 시간을 잰다.
  - **8.5초 연속 새 영어 단어 0**: 화면 중앙 노란 스티커 `어? 영어가 안 들려! 한 단어부터 편하게 이어가 볼래?`(6.5초 뒤 자동 숨김, 단어가 들리면 즉시 숨김).
  - **15초 연속 0**: 자동 일시정지 — `MediaRecorder.pause()`, 타이머 정지(시계 그대로), SR·미터 정지, `phase='pause'`, `#session.silpause`, 화면 중앙 모달 **`15초 동안 말이 멈췄어! 숨 고르고 다시 시작할까?`** + **`[다시 시작하기]`**(처음부터 0:00 재시작: 기존 녹음 폐기 후 `record()` 재호출·단어/표정 초기화) / **`[이어 말하기]`**(paused 지점부터 녹음·타이머 재개). 글쓰기 대체 버튼 없음(#6448).
  - 진짜 MediaRecorder로 일시정지→이어 말하기(rec.state `paused`→`recording`, 0:02 이어서)→다시 시작하기(0:00·finals 0·eva-1)까지 로컬·라이브 가짜 마이크로 확인.
- **최소 25단어 인증 컷 (데일리 1분 말하기)**: `certWordCount(text)` = 영어 단어 + koMix 한국어 구간의 영어 환산 단어 수(`koSegments`+`koMixResolve`, 예: `연차가 많이 남았어` = 8단어 `I have a lot of vacation days left`). 데일리 모드는 `minW=25`(SeeReal 8·사진 15는 그대로)이고 `cur.certWords`를 함께 저장한다. 마치기(1:00 종료·직접 끝내기)에서 25단어 미만이면 말하기 화면 위 화면 중앙 모달 **`조금만 더! 최소 25단어 이상 말해야 오늘 인증이 돼`** + `지금 N단어 · 25단어부터 오늘 인증` + 단어 미터 + **`[다시 말하기]`**(→ `retryNoSpeech` → 10초 생각부터 새 시도) / **`그만두기`**. 25단어 이상이면 그대로 받아쓰기 확인(`#review`)으로 넘어간다. 저장·당근·연속은 전처럼 미달 시 반영 0.
- **`docs/user-badges.md` 3단 카탈로그**: `🏅 뱃지(습관 & 시험)` — 🔥 연속 불꽃(3·7·14·30·100일), 🗣️ 누적 말하기(1·10·50·100회), 📸 시리얼로그(1·7회), 🌱 당근밭 표현(1·30개), 🎤 공식 스펙(OPIc·토스·IELTS·TOEFL) / `🏆 트로피` — 📚 기수 완주(원서읽기 1·2·3기·오픽 챌린지, 운영자 수여), 🎯 원팀 트로피(스쿼드 전원 100% 인증), ☀️/🌙 히든(미라클 모닝: 오전 8시 전 5회, 심야 토커: 밤 11시 후 5회) / `📜 공식 수료증` — 원서읽기 1·2·3기, 오픽 챌린지, 30일 완주. id·조건·발급 방식 표와 `user_badges.kind`를 `('badge','trophy','certificate','cohort','exam')`으로 넓히고 `badge_id`(또는 note)로 구분하라는 메모를 넣어 클로드 백엔드가 같은 이름으로 붙게 했다.
- **`?debug=1` QA 훅**: `v199Eva(words,elapsed)` · `v199EvaState()` · `v199EvaAll()`(9개 행: 0/10/11/25/26/45/46/≥1:00/100단어) · `v199State()` · `v199Rec(secs)` · `v199SetSil(secs)` · `v199Silence(secs)` · `v199SilState()` · `v199SilWord()` · `v199SilTap('resume'|'again')` · `v199WordCutState()` · `v199WordCut(words)` · `v199WordCutMix(n)` · `v199WordCutTap('retry'|'quit')`. `testFinish()` 결과에 `certWords`·`minW`·`wordCut`·`wordCutOpen`·`wordCutText`·`wordCutSub`·`fillPct`·`review`를 추가했고 `testRetry()`는 중앙 모달의 `[다시 말하기]`를 누른다.
- **`tests/nocert-test.html` v199로 갱신(11/11 PASS)**: 빈 받아쓰기 0단어 / 8단어(예전 15단어 통과 길이) / 2단어 → 중앙 안내·저장 안 함·미터 %, 24단어 → 96%로 막힘, 딱 25단어 → 통과(받아쓰기 확인 열림), koMix만 `연차가 많이 남았어` → 영어 0·certWords 8, koMix 3문장 포함 → 통과, `[다시 말하기]` 클릭 → 새 시도 1회.
- **검증(로컬 Playwright 390×844·360×740·344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 390×844 `overflowY 0`(360×740 19px, 344×720 0). `v199EvaAll`: 0·10→eva-1 20% / 11·25→eva-2 55% / 26·45→eva-3 85% / 46·≥1:00→eva-4 100%(full). `v199Silence(9)` → 중앙 힌트, `v199Silence(15)` → 중앙 모달+일시정지, 이어 말하기·다시 시작하기 동작. `v199WordCut(8/24)` → 모달(지금 8/24단어, 32%/96%), 25 → 모달 없이 `#review`. 가짜 마이크 실제 녹음 흐름(생각→녹음→12단어→9초 힌트→새 단어로 힌트 숨김→16초 일시정지(rec paused)→이어 말하기(recording)→다시 일시정지→다시 시작하기(0:00·finals 0)→26단어→끝내기→#review→4단어→끝내기→25단어 모달→다시 말하기→새 생각 화면) 확인. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 2026-12-21, 앱 커밋 `ca8a111`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v199`, index에 eva preload·`#happyMeter`·v199 훅. eva 4장 모두 라이브 로드 480×789, 코발트(#1E4EE8) 캔버스 합성에서 외곽 반투명 픽셀 3121/3134/3057/3069개 중 흰 헤일로 0개. 행복지수 9행 전부 규칙대로(0·10 20% eva-1 → 11·25 55% eva-2 → 26·45 85% eva-3 → 46·≥1:00 100% eva-4, `.full` true, `overflowY 0`). 중앙 힌트 box y489~558(얼굴 턱 466 아래·끝내기 718 위) `clearsFace true`·`clearsBtn true`, 15초 모달 카드 318×205 중앙·버튼 `다시 시작하기`/`이어 말하기`, 이어 말하기·다시 시작하기 동작. 25단어 컷: 8단어 모달(지금 8단어), koMix 8단어 인정, 24단어 96% 막힘, 25단어 통과(`#review` 열림). 실기기 흐름(가짜 마이크): 생각 eva-1 20% → 12단어 eva-2 55% → 9초 힌트 → 16초 일시정지(rec paused) → 이어 말하기(recording·0:02) → 다시 시작하기(0:00·finals 0) → 26단어 eva-3 85% → 끝내기 → `#review` → 4단어 끝내기 → 25단어 모달 → 그만두기. 페이지·콘솔·HTTP 오류 0, 홈·세션 가로 넘침 0. (QA 전용 `testFinish()`로 25단어 통과를 돌릴 때만 가짜 빈 녹음 blob의 `<audio>`에서 range 경고 2개가 뜨는데 실제 녹음 흐름에는 없다.) 스크린샷 `downloads/talkgrow-v56-eva-bunny-happy.png` · `downloads/talkgrow-v56-center-pause.png`.
- `sw.js` `VERSION = 'tgdaily-v199'`(`FILES`에 eva-1..4 추가).

---

## v200 (2026-12-21, 은진님 #6619·#6648·#6696·#6513 — 1분 선택 팝업 · 음파 드래그 탐색 · 피드백 톤/직접 수정 재피드백 · '시리얼 부었어!' 카피 · 전 탭 UI 통일)

- **1:00 도달 선택 모달 (`#min1Dlg`)**: 데일리 1분 말하기가 `1:00`이 되면 바로 끊지 않고 녹음을 잠깐 멈춘 뒤 중앙 모달을 띄운다(에바 100% 토끼 `eva-4.webp`, `1:00 달성!` 킥). 제목 `1분 채웠어! 계속 말할래?`, 지금 단어 수 안내(25단어 이상 `지금 N단어 · 여기서 마쳐도 오늘 인증 돼` / 미만 `지금 N단어 · 25단어부터 오늘 인증`).
  - **`[+1분 더 말하기 🥕1]`**: 녹음을 이어서 최대 `2:00`까지 재개(`cur.mode=120`, `extended`). `#extBtn`은 `2분 연장됨 🥕2`로 바뀌고 타이머는 1:00부터 이어진다.
  - **`[오늘은 여기까지]`**: 녹음을 끝내고 기존 흐름(`finish()` → 받아쓰기 확인 `#review`, 25단어 미만이면 중앙 25단어 컷 모달)으로 넘어간다. 녹음 중 `+1분 더`를 먼저 누른 경우엔 기존처럼 2:00에 자동 종료.
  - 중앙 모달(`#silPauseDlg`·`#wordCutDlg`)의 OS 이모지 `🐰💤`/`🐰🥕`를 각각 `eva-1.webp`/`eva-2.webp`로, 행복지수 `💛`를 자체 SVG 하트로 바꿨다.
- **실제 음량 음파(Waveform) 막대 + 드래그 탐색**: 녹음 중 `startMeter()`가 80ms마다 모은 RMS 음량(`recAmp`)을 `waveBuckets()`로 56칸으로 줄여 테이크에 `wave`로 저장한다. 테이크에 `wave`가 없으면 `waveFor()`가 blob을 `decodeAudioData()`해 구간별 RMS로 다시 뽑고, 디버그·무음처럼 읽을 수 없으면 같은 테이크면 늘 같은 말소리 모양으로 대체한다.
  - `#review`(받아쓰기 확인 `#revBar`)·`#done` 피드백 플레이어(`#bar`)·달력/리캡 `miniPlayer`(30칸) 모두 음파 막대로 교체. 말한 곳은 높고 쉰 곳은 낮게 보인다.
  - 마우스·터치 포인터로 누르거나 좌우로 끌면 그 비율의 초로 바로 이동(`waveSeek` → `audio.currentTime = ratio × duration`). 이미 들은 막대는 Cobalt `#1E4EE8`, 지금 위치 막대는 Electric Lime `#D7F75B` + 잉크 테두리. 키보드 ←/→(5%)·Home/End도 된다.
- **피드백 톤 다시 고르기 + 직접 수정 후 다시 피드백 (`#toneRow`)**: 피드백 화면 교정본(`#fCorr`) 아래에 작은 필 3개.
  - **`[더 쉽게]`**: 어려운 단어를 쉬운 말로(`sufficient→enough`, `discuss it→talk about it`, `approximately→about` 등) 바꾸고 17단어 넘는 긴 문장은 `, and/but/so/because/then`에서 두 문장으로 끊는다.
  - **`[더 원어민스럽게]`**: `very→so`, `I discuss it→talked about it`, `were about ~ together→spent about ~ together`, `with my friend→with a friend`, `went to the office→went to work` + 기존 `CASUAL`·`CONTR`·`FIXES` 규칙까지 적용.
  - 다시 누르면 기본 교정본으로 돌아오고, **`[직접 수정 후 다시 피드백]`**은 교정본이 미리 채워진 `#fixEditDlg` 편집창을 연다. 고친 문장으로 `#corrText`·따라 말하기 `#cakeRows`·한국어 번역·`#fbList`(문장별 `교정본 → 내 수정`)와 하이라이트를 다시 그린다. 원본 `#tx`는 건드리지 않고, 원본을 고치면 톤 상태가 풀린다. 지금은 기기 안 규칙 코치라 무제한 무료(서버 AI를 켜면 1차+수정 1회 무료 후 광고 예정, #6648).
- **시리얼로그 '시리얼 부었어!' 카피 + `🥕 N` 표기 + `keep-all` 줄바꿈**:
  - SeeReal 완료(`#saved.seereal-done`) 제목: 오늘 1~4장 `오늘의 시리얼 N스푼 부었어! 🥣`, 5장(하루 최대) `우유까지 싹 비웠어! 🥛 오늘 5스푼 완식`. 킥은 `SEEREAL LOG · CEREAL`.
  - 보상 배지·칩·버튼의 `🥕 +N`을 **`🥕 N`**으로 통일(`#saved` 연속·보상 칩, SeeReal 완료 배지, `#srPre` 내 목소리 `🥕1`, `#extBtn` `🥕1`/`🥕2`, 1분 모달 `🥕1`).
  - 홈 시리얼로그 진입 카드·피드 시리얼로그 헤더·안내문·마이의 말하기 종류별 당근 설명에서 오래된 `30초` 문구를 `15초부터 30초까지`/`15~30초 영어`/`한 장 1 · 하루 5장`으로 정리.
  - 한국어 문구 블록에 `word-break: keep-all; text-wrap: balance` 적용(5장까지·버튼·모달·카드 설명 등에서 단어가 중간에서 끊기지 않게).
- **전 탭 UI 통일**: 전 화면 하드코딩 색을 v198/v199 스티커 토큰으로 통일 — `#2453D6→#1E4EE8`(Cobalt), `#FAF3E0`/`#FAF5E6→#FAF5E8`(Warm Cream), `#C8FF3D`/`#D8F878→#D7F75B`(Electric Lime), `#141824→#111827`(Ink). `#review`·`#done`·`#saved.seereal-done`·`.cmod-card`의 카드 테두리를 `2.5px solid #111827`로 맞추고, 전 화면(홈·당근밭·피드·마이·샵·#review·#done·#saved·#srPre·#srFb·#srView 등)을 390×844에서 모두 확인.
- **`?debug=1` QA 훅**: `v200Min1(words,withRec)` · `v200Min1State()` · `v200Min1Tap('more'|'done')` · `v200WaveWav()` · `v200WaveDemo()` · `v200ReviewDemo()` · `v200Wave(sel)` · `v200Tone('easy'|'native'|'none',text)` · `v200CustomFix(text)` · `v200ToneState()` · `v200Cereal(n)` · `v200CerealState()`.
- **검증(로컬 Playwright 390×844, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 홈·당근밭·피드·마이·샵·모달 가로 넘침 0.
  - 1:00 모달: 30단어 → `지금 30단어 · 여기서 마쳐도 오늘 인증 돼`, 8단어 → `지금 8단어 · 25단어부터 오늘 인증`; `[+1분 더 말하기]` → `mode 120`·`extended`·`2분 연장됨 2`, `[오늘은 여기까지]`(8단어) → 25단어 컷 모달, (30단어) → `#review`.
  - 실제 MediaRecorder(가짜 마이크) 흐름: `1:00`에 `rec.state=paused` + 모달(eva-4 480px) → `[+1분 더 말하기]` → `recording`·`2분 답변 · 연장됨`·시계 1:00→1:02 → 끝내기 → `#review`(1:03, 26단어, 음파 56칸) / `[오늘은 여기까지]` → 일시정지 녹음기 정상 종료(`inactive`) → 25단어 컷.
  - 음파: 2초 WAV(앞 0.6초·뒤 0.8초 큰 소리, 중간 0.6초 무음) 디코딩 → 막대 높이 99~100 / 6~12 / 99~100, 25% 드래그 → `currentTime 0.5s`·`on` 14칸·lime 현재 막대 1칸, 50% → 28칸.
  - 톤: 오류 문장으로 `[더 쉽게]` → `sufficient→enough`·`discuss it→talk about it`·`we were about ~ together→we spent ~`·긴 문장 끊기(4곳), `[더 원어민스럽게]` → `very bored→so bored`·`I discuss it→I talked about it`·`spoke about`·`a friend`·`work`(5곳), 다시 누르면 기본(3곳), 직접 수정 → `#fixEditDlg` 미리 채워짐·`교정본→내 수정` 3장·하이라이트 3곳, `#tx` 원본 유지. 톤 필 3개가 390px 한 줄(x 18~329).
  - 시리얼: 1·4스푼 `오늘의 시리얼 N스푼 부었어! 🥣`, 5스푼 `우유까지 싹 비웠어! 🥛 오늘 5스푼 완식`·CTA `홈으로`, 배지 `1`(플러스 없음), `keep-all`·`balance` 적용. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `9b06d8b`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v200`, index에 v200 기능·훅 확인. 콘솔·페이지·HTTP 오류 0, 홈·당근밭·피드·마이·샵·#srView·#srPre·15초 무음 모달·25단어 컷 모달·#done·#saved 넘침 0. 1분 모달(30단어 → `여기서 마쳐도 오늘 인증 돼`, 8단어 → `25단어부터 오늘 인증`)·`+1분 더 말하기 🥕1` → `2분 연장됨 2`·mode 120, 8단어 마치기 → 25단어 컷, 음파 데모 56칸(12~100)·55% 드래그 → `on` 30칸·lime 현재 막대 1칸, 톤 필 3개 한 줄·직접 수정 모달 열림, 시리얼 1스푼 `오늘의 시리얼 1스푼 부었어! 🥣`·5스푼 `우유까지 싹 비웠어! 🥛 오늘 5스푼 완식`·배지 `1`, 15초 무음 모달 eva-1(480px) 확인. 스크린샷 `downloads/talkgrow-v57-1min-modal.png` · `downloads/talkgrow-v57-waveform-feedback.png` · `downloads/talkgrow-v57-cereal-done.png`.
- `sw.js` `VERSION = 'tgdaily-v200'`.

---

## v201 (2026-12-21, 은진님 #6781 · #6793 · #6825 — 받아쓰기 화면 클린 재설계 · 자동 확장 · 안전한 음파/재생 · ◀ 1.0x ▶ 속도 스테퍼)

- **`#review`(받아쓰기 확인) 클린 재설계 (#6825)**: 위쪽 제목 바 `"받아쓰기 확인 & 수정"`·STEP 킥·`"받아쓰기가 맞나요?"` 부제 벽·`#revNote` 안내문·`wvhint`·`rvaudio-t` 라벨을 모두 뺐다. 한 줄 헤더는 **`[X] 내 말 확인`**(`#revX` 38px + `.rvtitle` 25px, 같은 줄) 하나만 두고, 바로 아래 음파 카드 → 큰 받아쓰기 박스 → 주 CTA 순서다.
- **`연차가 많이 남았어` 고정 예시 박스 삭제 (#6781)**: `#review`의 `.rvkoex`(`예 | Hi, I'm not going to the office… [연차가 많이 남았어]`)를 없애고 placeholder도 `받아쓴 내용을 고쳐 줘`로 줄였다. `#review` 안 어디에도 그 예시 문구가 없다. 대신 문법 교정 규칙·koMix(`#done`·홈)는 그대로다.
- **`#revTx` 자동 확장 (#6781 · #6793)**: `min-height:220px`, `resize:none`, 열릴 때·입력할 때·화면 크기 바뀔 때 `fitRevTx()`가 `scrollHeight+4px`로 높이를 맞춘다. 상한 `2000px`(사실상 없음)라 82단어 답변이 390px에서 352px, 200단어도 844px 안에 전부 보이고 내부 스크롤(`overflow:hidden`)이 생기지 않는다. 82단어 기준 390×844 한 화면에 CTA까지 들어온다(CTA bottom 706px).
- **하단 CTA 위계 (#6793 · #6825)**: `피드백 받기`(`#revFb`) 하나만 Cobalt `#1E4EE8` 풀폭 58px 큰 버튼. 그 아래 `다시 말하기`(`#revAgain`) · `그냥 올리기`(`#revPost`)는 테두리 없는 작은 회색 텍스트 링크(13px, `·` 구분)로 내려 시선이 첫 CTA에 쏠린다.
- **`#done` 안내문 정리 (#6825)**: 음파 아래 `wvhint`, 스크립트 부제 `"고쳐 쓰면 바로 다시 분석해요"`, `#txNote`, 하단 긴 `.fnote`, `#fCorr`의 `SHADOWING` 킥, 톤 줄의 `"마음에 안 들면"` 라벨을 뺐다. 2차 도전 버튼 문구는 `2차 도전하기`로 짧게 줄였다.
- **`◀ 1.0x ▶` 속도 스테퍼 (#6781)**: `#review`(`#revSpeed`)와 `#done` 교정본 따라 말하기(`#cakeSpeed`)의 3버튼 알약을 양옆 화살표 + 라임 값 스테퍼로 교체. 단계 `[0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0]`·기본 `1.0x`, `◀`는 0.5x에서 `▶`는 2.0x에서 `disabled`. `#review`를 열 때마다 1.0x로 초기화되고, 재생 중 바꾸면 새 배속으로 이어 재생한다. 실제 재생은 `<audio>.playbackRate`(또는 Web Audio 폴백 `playbackRate`)에 반영된다.
- **음파 막대·iOS Safari 재생 안정화 (#6781)**:
  - `#revBar`·`#bar`는 높이 52px(최소 52px)·`touch-action:none`, 드래그 중 `.dragging` 배경/링 피드백. `pointermove`마다 시각 재생 위치·시간은 즉시 갱신하고, `audio.currentTime` 반영은 `requestAnimationFrame`으로 안전하게 합쳐 `pointerup`에서 마지막 값을 확정한다.
  - 탐색 위치는 `[0, max(0, dur-0.08)]`로 클램프(`clampSeekTime`) — 1:00 끝으로 끌어도 `MediaError`가 나지 않는다. `readyState<1`이면 비율만 저장해 두고 `loadedmetadata`/`canplay`/`durationchange`에서 적용(`flushPendingSeek`). 키보드 `End`도 같은 클램프.
  - `initSeekAudio()`가 `preload='auto'`·`playsinline`을 적용하고 `error.code===1`(중단된 로드)은 무시, 실제 실패면 `_nativeBroken`으로 표시. 재생 버튼은 `playerPaused/startPlayer`를 쓰고 `AbortError`(빠른 일시정지·탐색)는 토스트 없이 버린다. `<audio>`가 실패하면 Web Audio 폴백(`AudioBufferSourceNode` 디코딩·재생·일시정지·탐색·배속, `warmPlayAC()`로 iOS 제스처 안에서 AudioContext 준비)으로 이어 재생한다. 둘 다 실패할 때만 `재생할 수 없어요`를 띄운다. 빈 소스는 `src=''` 대신 `removeAttribute('src')` + `load()`로 정리한다.
- **`?debug=1` QA 훅**: `v201Wav(secs)` · `v201Review(text,secs)` · `v201Done(secs)` · `v201Speed('rev'|'cake','prev'|'next',n)` · `v201BreakNative(which,on)` · `v201PrepFallback(which)` · `v201State()`(헤더·예시문구·안내문·`revTx` 높이/스크롤·스테퍼·`revBtns`·음파 높이·`revAudio`/`audio` 상태·`doneHints`·넘침).
- **검증(로컬 Playwright 390×844 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0. `#review`: 상단 제목 바 없음·헤더 `내 말 확인`·`.rvkoex`/`연차가 많이 남았어` 없음·`rvnote`/`wvhint` 없음, 82단어 `#revTx` scrollHeight==clientHeight(390px 352, 360px 407, 344px 434)·`overflow:hidden`, 200단어 842px 스크롤 없음. CTA `피드백 받기` 358×58 Cobalt, `다시 말하기`/`그냥 올리기` 68×38 투명 링크. 스테퍼 `1.0x`→`0.75x`→`0.5x`(◀ disabled)→`2.0x`(▶ disabled)→`1.25x`, `revAudio.playbackRate`·`cakeState.rate` 일치. 음파 52px·`touch-action:none`, 100% 드래그 → `currentTime 59.92`(60초 − 0.08)·`error 0`·키보드 End 동일, 재생 중 99% 드래그·연속 재생/일시정지 5회 → 토스트 0·오류 0. Web Audio 강제 폴백: `wa:true`·재생 시간 진행·일시정지·99% 탐색 59.4·0.5x 배속 정상, 오류 0. `#done`: `cakeSpeed` 기본 1.0x·양끝 disabled·rate 일치, `#bar` 100% 드래그 19.92/20. `doneHints` 전부 false. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `61b62ef`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v201`·v201 훅 7개 확인. 콘솔·페이지·HTTP 오류 0, `#review` 넘침 0·내부 스크롤 없음(`scrollHeight 844 == clientHeight 844`, CTA 아래 `다시 말하기·그냥 올리기` bottom 753px). `#review` 헤더 `내 말 확인`·상단 제목 바/킥/부제/예시 박스/안내문 없음, 82단어 `#revTx` 352/352px(`overflow:hidden`), `피드백 받기` 358×58 Cobalt + `다시 말하기`/`그냥 올리기` 68×38 텍스트 링크, 스테퍼 `1.0x`→`0.5x`(◀ disabled)→`2.0x`(▶ disabled)→`1.25x`(rate 일치), 음파 52px·`touch-action:none`·100% 드래그 → `59.92s`(60−0.08)·`error 0`·End `59.958s`(재생 중)·`error 0`, 재생 중 99% 드래그 + 연속 토글 5회 → `재생할 수 없어요` 토스트 0, Web Audio 폴백 `wa:true`·재생 0.45s 진행·일시정지 정상. `#done` `doneHints` 6종 모두 false, `#cakeSpeed` `1.0x`↔`0.5x`↔`2.0x` rate 일치, `#bar` 52px·100% 드래그·연속 토글 오류/토스트 0. 스크린샷 `downloads/talkgrow-v58-review-clean.png` · `downloads/talkgrow-v58-speed-stepper.png`.
- `sw.js` `VERSION = 'tgdaily-v201'`.

---

## v202 (2026-12-21, 은진님 #6885 — 1초 문장 쉐도잉 마이크 · 서버 저장 0)

- **문장별 1초 쉐도잉 마이크 `.ckmic`**: `#done`의 교정본 따라 말하기 `#cakeRows` 각 문장 행이 `[▶] [문장] [🎤] [🔁]` 4열 그리드(34px, ≤360px 32px·5px 간격, 한국어 한 줄은 2~4열 아래로)로 바뀌고, `🔁` 왼쪽에 자체 SVG 마이크 스티커 버튼이 붙는다.
  - 탭하면 그 문장만 기기 `SpeechRecognition`/`webkitSpeechRecognition`(en-US, interimResults, continuous, maxAlternatives 3)으로 듣기 시작한다. **오디오 업로드·서버 저장 0** — 음성은 브라우저 안에서 단어 매칭에만 쓰고 어디에도 남기지 않는다.
  - 듣는 동안: 마이크가 빨강 `#EF4444` + 코발트/레드 링 펄스(`ckmicPulse`), 그 문장의 말한 단어 `.w.sm`가 Electric Lime `#D7F75B` + 잉크 테두리로 실시간 점등.
  - 내용어(기능어 제외) **65% 이상**을 말하고 다음 interim이 오면 자동 통과, 마이크를 다시 탭하거나 7초 무음이면 종료(65% 이상이면 그때도 통과). 통과하면 마이크가 라임 `✓` 원으로 바뀌고(문장 점등은 정리) 그 문장은 `.passed`.
  - 통과한 문장을 다시 탭하면 처음부터 다시 따라 말한다. 재생(▶/전체 듣기)을 시작하면 듣던 인식은 바로 멈춘다. 교정본이 다시 그려지면(톤 변경·직접 수정 등) 통과 상태와 카운터도 초기화.
  - SR 미지원 브라우저는 마이크를 누르면 `이 브라우저에선 음성 인식이 지원되지 않아` 토스트 한 줄. 헤드리스/?debug=1에선 탭으로 완료하는 시뮬레이션(`sim`)을 쓴다.
- **하단 카운터 칩 `#corrShad`**: `▶ 전체 듣기` 옆에 1문장 이상 통과했을 때만 조용히 등장하는 작은 흰 알약 `따라 말하기 N/3`(숫자 코발트). 그동안 `23단어 · 102자`(`#corrLen`)는 오른쪽 끝 유지. 안내 문단은 없다.
- **`?debug=1` QA 훅**: `v202Done(secs)` · `v202ShadowTap(i)` · `v202ShadowWord(i,text)` · `v202ShadowSay(text)`(실제 SR 인스턴스의 `onresult` 핸들러 검증) · `v202ShadowPass(i)` · `v202ShadowStop(i)` · `v202ShadowReset()` · `v202ShadowState()`.
- **검증(로컬 Playwright 390×844 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0. 그리드 390 `34px 192px 34px 34px`, 360 `32px 175px 32px 32px`, 344 `32px 159px 32px 32px`, 행 넘침 0. 탭 → listening(빨강 `rgb(239,68,68)`·`ckmicPulse`), `Today I went` → 내용어 2/5(40%)·단어 점등, `to the park and met` → 4/5 → 통과 ✓(라임 `rgb(215,247,91)`·체크 표시)·칩 `따라 말하기 1/3`, 탭→탭 완료 → `2/3`, `v202ShadowPass(2)` → `3/3`, 통과 문장 다시 탭 → `2/3`로 내려가 다시 듣기, 재생 시작 시 인식 정지. 비헤드리스 UA(실제 SR 경로)에서 인식기 생성·`onresult` 경유 `Today I went`(40%)→`to the park and I met` 통과. 비디버그 페이지에서 SR을 지우고 마이크 탭 → 토스트 `이 브라우저에선 음성 인식이 지원되지 않아`. `tests/smoke.html` 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 앱 커밋 `7b19095`): GitHub Pages build `built`, 라이브 `sw.js` `tgdaily-v202`·v202 훅 8개 확인. 390/360/344 가로 넘침 0·행 넘침 0. 탭→단어 점등(40%)→통과 ✓·`따라 말하기 1/3`→탭→탭 `2/3`→`3/3`, 비디버그 SR 미지원 토스트 표시. 콘솔·페이지·HTTP 오류 0. 스크린샷 `downloads/talkgrow-v59-shadowing-mic.png` · `downloads/talkgrow-v59-shadowing-passed.png`.
- `sw.js` `VERSION = 'tgdaily-v202'`.

---

## v203 (2026-12-21 — 상용화 패키지 완결: 시그니처 온보딩 · 홈 다이어트 · iOS 마이크 안내 · 어제 막힌 표현 재소환 · 원본 전체 한국어 해석 · 인스타 스토리 카드)

- **시그니처 온보딩 첫 화면 `#onboarding`**: 첫 방문(`st.onboardingSeen === false`)이면 코발트 × 웜 크림 온보딩을 먼저 띄운다. 상단 코발트 영역에 `TalkyGrow Daily` 브랜드(당근 이퀄라이저 아이콘)·날짜 `DEC 21`, `TALK MORE,` / `GROW MORE.`(라임) 헤드라인, `assets/rabbit/eva-4.webp` 히어로 토끼(높이 `min(38vh,330px)`). 아래 웜 크림 시트에 라임 `MY Story` 알약 + `오늘 1분 말하고, 당근 하나 챙겨`, 코발트 주 CTA `바로 1분 말하기`(`#onbStart` → 온보딩 닫고 `startFlow(false)`), 보조 링크 `이미 계정이 있어`(`#onbLogin` → `TGAUTH.ready()`면 로그인 시트, 아니면 홈). `st.onboardingSeen`은 localStorage(`tgdaily-v1`)에 저장하고 기존 사용자(지갑 기록 있음)는 `normSt`에서 이미 본 것으로 `true`로 시작한다. `?onboarding=1` 강제 미리보기, 마이 푸터 `온보딩 다시 보기`(`#onbReplay`), `?debug=1` 훅 `v203Onboarding()` / `v203OnboardingTap('start'|'login')` / `v203OnboardingClose()`. 헤드라인 `onb-head` 900 `clamp(42px,12.5vw,56px)`, CTA 62px.
- **홈 다이어트**: 히어로(`오늘의 질문` + `말하기 시작`)에 숨 쉴 공간을 주도록 마이크로 라벨/긴 캡션을 정리했다 — `.prof .storystat`(`총 N회`)·`#cat`(`DAILY LIFE`)·오늘의 `#sdState`(`미완료`)·`#startNote`(`10초 생각한 뒤 자동으로 녹음돼`, 사진 고르기 전에만 노출)를 숨기고, `#shqChip` 문구를 `멤버 답변 N개 보기`(aria-label은 `같은 질문 멤버 답변 N개 보기`), 시리얼로그 부제를 `오늘의 순간을 영어로 남겨` / `오늘 N스푼 부었어 · 남은 시간`으로 줄였다. `#secDay` 패딩 22px 20px 18px, `#secDay #start` 60px·17px, 질문 27.86px(390), 카드 여백 확대. 연속 `🔥 N`·당근 `🥕 N`·알림 벨·5인 스터디 보드(`#friendPill`/`#homeChk`)·SeeReal 링(`#storyRing`)·옷장 버튼·하단 탭바는 그대로.
- **iOS Safari 마이크 권한 안내 `#micDeniedDlg`**: `startFlow`의 `getMic()` 실패가 `NotAllowedError`/`PermissionDeniedError`/`NotFoundError`(메시지 패턴 포함)면 한 컷 모달을 띄운다 — 제목 `마이크 권한이 꺼져 있어`, 단계 `iPhone 설정 › Safari › 마이크 › 허용`, 안내 `설정을 바꾼 뒤 다시 시도해 줘`(NotFoundError면 `마이크가 연결되어 있는지 확인한 뒤 다시 시도해 줘`), 버튼 `[닫기]` `[다시 시도]`. `[다시 시도]`는 실패했던 `startFlow` 호출을 그대로 다시 실행한다(`handleMicError`, `showMicDenied`, `closeMicDenied`). `?debug=1` 훅 `v203MicDenied('denied'|'notfound')` / `v203MicDeniedClose()`.
- **어제 막힌 표현 재소환 `#kwRecall`**: `#session`의 생각 화면 `#kwBox` 맨 위(내 키워드 위)에 칩 `어제 막힌 표현: …` + `+ 키워드 담기`를 최대 1개만 보여 준다. `blockedRecall()`이 최근 14일 중 지난 날 세션 텍스트를 최신순으로 `koMixParts()`에 돌려 `{ko,en,why,ex}`가 있는 막힌 한국어 표현을 찾고, 없으면 최근 지난 날 `st.words`의 `komix` 표현을 본다. 칩을 탭하면 `cur.kw`에 그 표현(20자)을 키워드로 담고(`addRecallKeyword`) 칩이 라임 `✓ 담았어`로 바뀐다. `?debug=1` 훅 `v203RecallSeed(text,daysAgo)` · `v203RecallPrep(text)` · `v203RecallTap()` · `v203RecallState()`.
- **`#done` 원본 전체 한국어 해석 `#origKo` (#6910)**: `원본`(`setFv('orig')`)을 보면 `#dpanes`의 원문 스크립트 아래에 `전체 한국어 해석`(`내 말 전체 해석`) 카드가 붙는다. `origKoLines(tk,text)`가 원문을 `cakeSents`로 나눠 문장별 기기 번역(`koTranslations(text,null)`)을 먼저 쓰고, 빈 문장은 `tk.ai.translations`(AI 번역)로 보충한다. `renderOrigKo()`가 `stats()`마다 갱신하며 행은 차분한 회색(`rgb(107,114,128)`·13px·500·line-height 1.55) 번호 목록이다. `교정본 따라 말하기`(라임 하이라이트·한국어 한 줄·1초 쉐도잉 마이크, v202)는 그대로. `?debug=1` 훅 `v203Done(text)` · `v203OrigKo()` · `v203OrigKoState()` · `v203SetFv('orig'|'corr')`.
- **인스타 스토리 카드 (9:16, 1080×1920)**: `말하기 카드로 저장`(`#cardSave`)이 `drawTalkCard(s)` → `makeTalkCard(s)`로 1080×1920 PNG를 만든다. 웜 크림 `#FAF5E8` 바탕, 상단 코발트 스티커 패널(44..804: `MY STORY` 라임 알약·`DEC 21 · 2026`·`eva-4.webp` 토끼·`🔥 N일 연속` 라임 스티커), 본문 흰 카드(가운데 정렬: `TODAY'S QUESTION`/`PHOTO JOURNAL` 킥·질문 900 52px·교정 하이라이트 한 줄 40px — `hlRanges` 범위를 줄별로 이어 하나의 라임 마커로), 바닥 `TalkyGrow Daily` 배지(`icon-carrot-eq.png` + Talky/Grow/Daily)와 `TALK MORE, GROW MORE.`. `openStoryPreview()`가 미리보기 다이얼로그 `#storyDlg`(1080×1920 이미지, `talkygrow-story-YYYY-MM-DD.png · 1080×1920 · 인스타 스토리(9:16)`, `[PNG 저장]`·`[공유하기]`)를 띄우고, 데스크톱/미지원이면 PNG를 내려받으며 토스트 `인스타 스토리 카드를 저장했어요`, 모바일 `navigator.canShare({files})` + coarse pointer면 `navigator.share({files})`로 바로 공유한다. `?debug=1` 훅 `v203StoryCard()` · `v203CloseStory()`.
- **`?debug=1` QA 훅**: `v203Onboarding()` · `v203OnboardingClose()` · `v203OnboardingTap()` · `v203MicDenied()` · `v203MicDeniedClose()` · `v203Home()` · `v203RecallSeed()` · `v203RecallPrep()` · `v203RecallTap()` · `v203RecallState()` · `v203Done()` · `v203OrigKo()` · `v203OrigKoState()` · `v203SetFv()` · `v203StoryCard()` · `v203CloseStory()`.
- **검증(로컬 Playwright 390×844 · 360×740 · 344×720, ?debug=1, 가짜 마이크)**: 콘솔·페이지·HTTP 오류 0, 가로 넘침 0(홈·온보딩·세션·모달·#done·원본·스토리). 온보딩: 헤드라인 `TALK MORE, GROW MORE.`·부제 `오늘 1분 말하고, 당근 하나 챙겨`·`MY Story`·`바로 1분 말하기`·`이미 계정이 있어`, eva-4 로드(390 195×321, 360 171×281, 344 166×274), CTA 390 346×62·360 316×62·344 300×62, overflowY 0. 일반(비디버그) 첫 방문 자동 표시 → `#onbStart` → 마이크 안내 → `WARM UP` 세션·질문 표시, `st.onboardingSeen:true` 저장, 새로고침 후 미표시, `?onboarding=1` 강제 표시, `이미 계정이 있어` → 온보딩 닫힘·홈, 마이 푸터 `온보딩 다시 보기` → 온보딩 열림. 홈: `storyStatVis/catVis/stateVis/startNoteVis:false`, `#shqChip` `멤버 답변 3개 보기`, 시리얼로그 부제 `오늘의 순간을 영어로 남겨`, 🔥0·🥕2·벨·`#storyRing`·`#friendPill` `오늘 스터디 4/5 ›`·옷장·탭바 모두 표시, `#start` 328×60(390)/298×60(360)/282×60(344). 마이크: 실제 헤드리스 `getUserMedia` 실패(NotFoundError) → 모달 제목 `마이크 권한이 꺼져 있어`·단계 `iPhone 설정 › Safari › 마이크 › 허용`·`[닫기]` `[다시 시도]`, NotAllowedError 주입 → `설정을 바꾼 뒤 다시 시도해 줘`, `[다시 시도]` 재호출. 재소환: 어제 세션 `연차가 많이 남았어` → 칩 `어제 막힌 표현: 연차가 많이 남았어 + 키워드 담기`(390 318×32, Session 390·360·344 overflow 0), 탭 → `cur.kw`에 `연차가 많이 남았어` 추가·칩 `✓ 담았어`·`added:true`. 원본 해석: `v203Done` 원문 → `원본`에서 `#origKo` 표시(390 358×122), 제목 `전체 한국어 해석`·`내 말 전체 해석`, 행 `1.어제 공원에 가고 친구를 만났어.` `2.정말 재밌었어.` `3.오늘 날씨가 정말 좋았어.`, 스타일 `rgb(107,114,128)`·13px·500, `교정본` 전환 시 숨김. 스토리 카드: `w:1080 h:1920`, dataURL `data:image/png;base64,` 356,998자, 267,730바이트, 파일명 `talkygrow-story-2026-12-21.png`, 미리보기 `#storyDlg` 열림·이미지 naturalWidth×naturalHeight 1080×1920, `#cardSave` 클릭 시 PNG 다운로드 `talkygrow-story-2026-12-21.png` + 토스트 `인스타 스토리 카드를 저장했어요`, 데스크톱 `#storyShare` 숨김. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844, 2026-12-21, 앱 커밋 `3e6a791`; GitHub Pages build `built`(816e23b), 라이브 `sw.js` `tgdaily-v203`·v203 훅 확인): 콘솔·페이지·HTTP 오류 0, 390/360/344 가로 넘침 0. 온보딩: `TALK MORE, GROW MORE.`·`오늘 1분 말하고, 당근 하나 챙겨`·`MY Story`·`바로 1분 말하기`·`이미 계정이 있어`, eva-4 로드 195×321, CTA 346×62, overflowY 0. 홈: `storyStatVis/catVis/stateVis/startNoteVis:false`, `멤버 답변 3개 보기`, `오늘의 순간을 영어로 남겨`, 🔥0·🥕2·벨·SeeReal 링·`오늘 스터디 4/5 ›`·옷장·탭바, `#start` 328×60. 마이크 모달: 제목·단계·`[닫기]` `[다시 시도]`·overflow 0. 재소환: `어제 막힌 표현: 연차가 많이 남았어` → 탭 후 `✓ 담았어`·kw에 추가. 원본 해석: 3행 회색 번역·`rgb(107,114,128)`·13px·500. 스토리: 1080×1920·dataURL `data:image/png;base64,` 356,998자·267,730바이트·미리보기 natural 1080×1920, raw PNG `downloads/talkygrow-story-2026-12-21.png` 생성. 360·344에서도 홈·온보딩·원본·스토리 넘침 0·오류 0. 스크린샷 `downloads/talkgrow-v60-onboarding.png` · `downloads/talkgrow-v60-home-clean.png` · `downloads/talkgrow-v60-story-card.png`(`downloads/talkgrow-v59-shadowing-mic.png` 유지).
- `sw.js` `VERSION = 'tgdaily-v203'`.

## v204 (2026-12-22, 은진님 요청 — 🐰 고해상도 순백 토끼 4종 칼누끼 교체 · #6975·#6986 홈 문구·라벨 복원)

- **에바 4단계 토끼 고해상도 컷아웃 (`assets/rabbit/eva-1..4.webp`, 480×789 → 900×1479)**: 은진님이 순백 배경으로 새로 올려 준 4장(`eva-1` BF8ABBA1 · `eva-2` 3E254BC2 · `eva-3` CEDFCCC1 · `eva-4` 6CDA6503; 1024×1024 3장 + 512×512 1장)을 @3x·4x 레티나용 초고해상도 투명 WebP(q92, method 6, `exact=True`)로 다시 떴다. `eva-2`만 Lanczos 2배 업스케일 후 처리.
  - **배경 제거(헤일로 0)**: `d = 255 − min(R,G,B)`(흰 거리)로 경계 안내 플러드 — 흰 배경(d≤4)에서 시작해, 곱게 번지는 흰 글로우 띠는 경사(<8/px)가 약하면 통과하고 진짜 색 경계(경사≥8/px)에서 멈춘다(최대 침투 22px, 밝은 볼·귀 안쪽 면으로 넘쳐 들어가지 않게). opening r=3 + 최대 연결 성분으로 남은 경계 능선까지 정리.
  - **서브픽셀 SDF 알파**: 실루엣의 부호 있는 거리장(σ1.2)을 출력 해상도로 워프한 뒤 출력 픽셀에서 1.15px 램프로 알파 생성 → 계단 없이 매끈하고 각진 귀 대각선이 날카롭다.
  - **RGB 디컨태미네이션**: 불투명 코어(3px 안쪽)의 색을 림 밴드와 외곽 전체로 전파해 채웠다 — 흰 매트가 섞인 가장자리 픽셀이 하나도 남지 않는다(합성 시 흰 프린지 0).
  - **4장 정렬**: 토끼 바운딩박스 높이를 1388px로 균일 스케일(bbox 비율대로 폭만 809~861px), 바닥선 y=1429 · 가로 중심 x=449 · 캔버스 900×1479(기존 480:789 비율 유지 — 온보딩 히어로 195×321·세션 --rw 226/--rh 371 레이아웃 그대로). `eva-1 → eva-2 → eva-3 → eva-4` 표정이 바뀌어도 위치가 튀지 않는다.
  - 처리 스크립트는 `/workspace/scratch/eva_v204/make_eva_hd.py`(저장소에 넣지 않음).
- **홈 문구·라벨 복원 (#6975·#6986)**: v203 '홈 다이어트'에서 숨기거나 줄였던 `#home` 문구를 v202(`7b19095`) 그대로 되돌리고, 넓은 여백 CSS는 유지했다.
  - `.prof .storystat` **`총 N회`** 복원(v203 `.prof .storystat{display:none!important}` 삭제, `.prof .brandtx{align-self:center}` 오버라이드 삭제).
  - `#cat` **`DAILY LIFE`** 복원(v203 `#secDay #cat{display:none!important}` 삭제).
  - 오늘 `#sdState` **`미완료`** 복원(`renderRec`의 `stt.hidden=!!(isT&&!done)` 삭제).
  - `#startNote` **`10초 생각한 뒤 자동으로 녹음돼`** 복원(HTML `hidden` 삭제, `renderPMode`는 v202처럼 사진 모드가 아니면 이 문구를 표시 — 사진 모드 문구 `사진을 고르면 1분 또는 2분 동안 그 사진 이야기를 해`는 그대로).
  - `#shqChip` **`같은 질문 멤버 답변 N개 보기`** 복원(aria-label도 같은 문구).
  - 시리얼로그 부제 복원: `진짜 내 일상을 영어로 짧게 남기는 기록 · 15초부터 30초까지` / `오늘 5스푼 완식 · 오늘 5장 모두 올렸어 · ${left}` / `오늘 ${day}스푼 부었어 · 친구 피드에 24시간 · ${left}`.
  - 유지: `#secDay{padding:22px 20px 18px}`·`.sdh` 10px·`.qtext` 여백·`.qside` 14px·`#start` 60px/17px·`.shq` 46px·`.srentry` 패딩·`.sre-sub` 11px 등 v203 여백·간격. 신규 기능(온보딩·iOS 마이크 모달·어제 막힌 표현 재소환·원본 전체 한국어 해석·인스타 스토리 카드·1초 쉐도잉 마이크)은 그대로.
- **검증(로컬 Playwright 390×844 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. eva 4장 모두 900×1479 로드, 캔버스 합성에서 외곽 반투명 픽셀 6508/6529/6442/6779개 중 흰 헤일로(RGB≥250) 0개. 온보딩 eva-4 195×321 로드, `#session` `v199Eva(50,60)` → eva-4 `100%`·`.full` true·bunBox 228×375·overflow 0·overflowY 0. 홈: `storyStatVis/catVis/stateVis/startNoteVis` 모두 true, `DAILY LIFE`·`미완료`·`10초 생각한 뒤 자동으로 녹음돼`·`같은 질문 멤버 답변 3개 보기`·`진짜 내 일상을 영어로 짧게 남기는 기록 · 15초부터 30초까지`·`총 10회`, hero 370×344·`#start` 328×60·`#secDay` 패딩 `22px 20px 18px`·가로 넘침 0. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-22, 앱 커밋 `3754b21`; GitHub Pages build `built`(3754b21), 라이브 `sw.js` `tgdaily-v204`): 콘솔·페이지·HTTP 오류 0. eva 4장 모두 라이브 로드 900×1479, 캔버스 합성에서 외곽 반투명 픽셀 6508/6529/6442/6779개 중 흰 헤일로(RGB≥250) 0개. 온보딩: eva-4 900×1479 로드·195×321, `TALK MORE, GROW MORE.`·`오늘 1분 말하고, 당근 하나 챙겨`·`바로 1분 말하기`, 가로 넘침 0. `#session` `v199Eva(50,60)` → eva-4 `100%`·`.full` true·bunBox 227×373·`토끼 행복지수 100%`·overflow 0·overflowY 0. 홈: `storyStatVis/catVis/stateVis/startNoteVis` 모두 true — `총 10회`·`DAILY LIFE`·`미완료`·`10초 생각한 뒤 자동으로 녹음돼`·`같은 질문 멤버 답변 3개 보기`·`진짜 내 일상을 영어로 짧게 남기는 기록 · 15초부터 30초까지`, hero 370×344·`#start` 328×60·`#secDay` 패딩 `22px 20px 18px`·가로 넘침 0. 360×740·344×720도 홈·세션 가로 넘침 0(360 세로 19px, v203과 동일). 스크린샷 `downloads/talkgrow-v61-eva-hd.png` · `downloads/talkgrow-v61-onboarding-hd.png` · `downloads/talkgrow-v61-home-live.png`.
- `sw.js` `VERSION = 'tgdaily-v204'`.

## v205 (2026-12-22, 은진님 #7054 · IMG_0954 — 에바 토끼 목·귀 파먹힘 긴급 복구 · `#happyMeter` 제거)

- **`assets/rabbit/eva-1..4.webp` 재컷아웃(900×1479)**: v204의 가장자리 안내 플러드를 폐기하고 **바깥 순백만 지우는 strict 플러드**로 다시 떴다.
  - `pure = min(R,G,B) ≥ 251 AND max-min ≤ 4` → 이미지 테두리(네 모서리)에 연결된 4-연결 성분만 배경(외곽), `fg = ~외곽` → 최대 연결 성분 → 모든 구멍 채움. **opening·erosion·침투 없음** — 목·크림 칼라, 귀 밑, 밝은 귀 안쪽 베벨까지 실루엣 100% 보존(v204는 경사<8/px 구간을 최대 22px 파고들어 칼라·왼쪽 귀 밑을 2,000~8,000px씩 파먹었고, 왼쪽 귀 밑에 튀어나온 탭이 남았다).
  - **커버리지 매팅 알파**: `p = a·c + (1−a)·255` → `a = <255−p, 255−c> / |255−c|²` (c = 실루엣 안쪽 rim(3px, 512px 원본인 eva-2는 5px)에서 바깥으로 확산한 불투명 코어 색). 밝은 면(칼라 d≈20)과 어두운 면(귀 안쪽 d≈150) 모두에서 50% 커버리지 등고선이 실제 실루엣에 놓인다.
  - **림 RGB 디컨태미네이션**(코어 밖은 확산된 안쪽 색으로 채움 → 흰 매트 잔여 0) + **경사 정규화 부호 거리장**(σ1.0) → 출력 해상도에서 **1.25px 서브픽셀 페더**. 4장 정렬은 v204와 동일(토끼 높이 1388px · 바닥선 y=1429 · 가로 중심 x=450 · 900×1479 · WebP q92 method 6 exact).
  - 처리 스크립트는 `/workspace/scratch/eva_v205/make_eva_hd.py`(저장소에 넣지 않음). 검수용 합성 시트 `downloads/eva-v205-check.png`(#1E4EE8 위 4장 + 귀 밑·칼라 확대)에서 목·칼라 100% 무결점, 귀 밑 탭/노치 0, 흰 헤일로 0 확인.
- **`#session` `#happyMeter`(토끼 행복지수 알약) 완전 제거 (IMG_0954)**: `#session`의 `.hmet#happyMeter`(`토끼 행복지수 20/55/85/100%` + 하트 + 프로그레스 바) 마크업·CSS 블록(`@media ≤360px` 포함)·`EVA_PCT`·`evaPaint`의 미터 갱신/팝 애니메이션을 모두 삭제했다. 이제 말하기 화면에는 4단계 표정 토끼(`eva-1 → eva-2 → eva-3 → eva-4`, 단어 11·26·46개 또는 경과 60초 임계에서 `#evaBun.src` 교체, 미리 디코드해 둠)만 보이고 알약은 표시되지 않는다. 타이머 알약(`#tPill`)·`+1분 더` 등 나머지 레이아웃은 그대로.
- **검증(로컬 Playwright 390×844 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. `#happyMeter`/`.hmet`/`#happyPct`/`#happyFill` DOM 0개, `v199Eva(0,0) → (11,10) → (26,30) → (46,50) → (60,60)`에서 `stage 1~4`·`src` eva-1→2→3→4·모두 900×1479 로드·`pct/meterText/meterBox` null·bunBox 226×371·overflow 0·overflowY 0. 온보딩 `v203Onboarding()`: eva-4 195×321·overflow 0. 캔버스 합성 검사: 외곽 반투명 5402/6533/5371/5519개 중 흰 헤일로(≥245) 0/6(/1.2px 반올림 픽셀)/0/2개. 360×740·344×720 가로 넘침 0. `tests/smoke.html` 앱 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11. 스크린샷(로컬) `downloads/talkgrow-v62-onboarding-fixed.png` · `downloads/talkgrow-v62-eva-fixed.png`.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-22, 앱 커밋 `d372302`; GitHub Pages build `built`(d372302), 라이브 `sw.js` `tgdaily-v205`): 콘솔·페이지·HTTP 오류 0. eva 4장 모두 라이브 900×1479 로드, 캔버스 합성 외곽 반투명 5402/6533/5371/5519개 중 흰 헤일로(≥245) 0/6/0/2개. `#happyMeter`/`.hmet`/`#happyPct`/`#happyFill` DOM 0개, `v199Eva(0,0)→(11,10)→(26,30)→(46,50)→(60,60)`에서 `stage 1~4`·`src` eva-1→2→3→4·900×1479·`pct/meterText` null·bunBox 226×371·overflow 0·overflowY 0. 온보딩: eva-4 900×1479·195×321·`TALK MORE, GROW MORE.`·overflow 0. `#session` `v199Eva(50,60)` → eva-4 `recording`·bunBox 228×375·overflow 0·overflowY 0(행복지수 알약 없음). 360×740·344×720 가로 넘침 0(360 세로 19px, v204와 동일). 스크린샷 `downloads/talkgrow-v62-onboarding-fixed.png` · `downloads/talkgrow-v62-eva-fixed.png` · 검수 시트 `downloads/eva-v205-check.png`.
- `sw.js` `VERSION = 'tgdaily-v205'`.

## v206 (2026-12-22, 은진님 IMG_0957~0961 · 당근 보상 규칙 확정 — 에바 귀 직선 정리 · #tPill 2단계 네온 차오르기 · 보상 60~119초 🥕1 / 2:00 완주 🥕2 · 피드 날짜 고르기 당근·채찍 캘린더 · 날짜 하루씩 이동)

- **`assets/rabbit/eva-1..4.webp` 귀 바깥 하얀 프린지/돌기 제거 · 로우폴리 직선 컷 (IMG_0957)**: v205 strict 순백 플러드가 귀 바깥 경사면의 거의 흰 픽셀(`d=255−min(RGB)` 5~20: 안티앨리어싱·압축된 밝은 미색·프린지)을 떼지 못해 왼쪽 귀 꼭대기 돌기와 오른쪽 귀 왼쪽 경사면의 흰 계단이 남았다.
  - v205 매팅(목·칼라·귀 안쪽 베벨 100% 보존)은 그대로 두고, **귀 체인(외곽 교차점 J′ → 귀 꼭대기 → 계곡 모서리 V′)에서만** 노이즈성 흰 프린지를 정리했다. ① `d<26`(가우시안 σ0.8) 가벼운 문턱으로 바깥에서 플러드 → 실루엣이 아니라 프린지로 이어진 부분만 통과 → "beige 얼굴" 코어(몸통 연결 최대 성분)의 시작점을 귀 체인 법선 방향으로 추적해 트림 목표점 Q 생성(메디안+가우시안 스무딩; eva-2는 512px 원본 2배 업스케일 노이즈라 더 큰 커널). ② RDP + 준평행 세그먼트 병합 + 세그먼트별 로버스트 TLS 직선 피팅 → 직선 교점을 꼭짓점으로 하는 **로우폴리 폴리곤**(eva-1 L 11·R 12 / eva-2 L 13·R 14 / eva-3 L 11·R 13 / eva-4 L 10·R 14 꼭짓점; 최대 트림 3.0·18.0 / 4.0·19.5 / 4.5·21.0 / 7.5·10.0 source px — 넓은 하얀 베벨이 있던 오른쪽 귀 왼쪽 경사면이 가장 깊게). ③ 새 실루엣 폴리곤(피팅 체인 + 나머지 원본 콘투어)을 4× 슈퍼샘플 래스터 + 정밀 거리변환으로 소스 해상도 SDF로 만들고, v205와 같은 아핀으로 워프한 `alpha_new`를 귀 체인 캡슐 가중치(최대 트림+4px 안쪽 1 → +8px 페더, 체인 양끝 8px 테이퍼)로 블렌드. ④ RGB는 v205 디컨태미네이션 색 그대로 + 새 가장자리의 부분 알파 픽셀은 가장 가까운 불투명 속색으로 채움. 정렬·캔버스는 v205와 동일(900×1479, 높이 1388px 스케일, 바닥선 y=1429, 중심 x=450, WebP q92 method 6 exact).
  - **검증**: `downloads/eva-v206-ears-check.png`(#1E4EE8 위 4장 귀 확대 + 전신) 육안 확인 — 왼쪽 귀 꼭대기 돌기 0·오른쪽 귀 바깥 톱니 0·목/칼라 노치 0. 알파 차이는 귀 체인 주변에만(아래 y≥560 RGB diff 0, 머리 꼭대기·몸통 불변), 외곽 반투명 픽셀 중 흰색(≥248) 0개(5737/6254/5728/5875개 중 0). 처리 스크립트는 `/workspace/scratch/eva_v206/make_eva_hd_v206.py`(저장소에 넣지 않음).
- **`#session #tPill` 검은 막대 제거 → 2단계 네온 차오르기 게이지 (IMG_0958)**: 하단 검은 진행 막대(`.tbar`/`#tFill` 검정)를 완전히 없애고, 알약(`216×68`, 흰→연회색 유리 바탕) **배경 자체가 왼쪽→오른쪽으로 네온 컬러로 차오른다**.
  - 0:00→1:00 **네온 라임 `#C8FF00`**(그라데이션 `#BDF500→#C8FF00→#D6FF4A`, `#tFill`) · 1:00 달성 시 라임 꽉 참 + 라임 네온 글로우(`.tpill.done`). 1:00→2:00 추가 구간(`cur.extended`, 1:00.4초 이후)은 **두 번째 네온 당근 오렌지 `#FF8A1F`**(`#FF7A1F→#FF8A1F→#FFA33D`, `#tFill2`)가 라임 위로 겹쳐 왼쪽부터 차오르고(`.tpill.bonus` 오렌지 글로우) 2:00에 꽉 찬다.
  - 캡션: 1분 전 `최소 1분 · 최대 2분` / 1:00~2:00 `1분 달성! 최대 2분까지 가능` / 생각 10초는 기존 `생각 시간 · 10초 제한` 그대로 — 줄어드는 카운트다운 틴트를 연코발트(`#E3EBFF→#D6E2FF`)·마지막 3초 토마토 틴트(`#FFD9CE→#FFC9BC`)로 통일(검은 막대 없음). SeeReal(15/30초)은 1단계 라임 차오름 유지. `#happyMeter`는 v205 삭제 상태 유지.
  - **WCAG 대비**: 잉크 글씨 `#111827` on 라임 13.7~15.4:1 · on 오렌지 6.8~8.9:1 · on 흰 바탕 17.7:1(모두 AA/AAA), 생각 캡션 `#3B4A66` on 흰/연코발트 6.9~8.9:1, 마지막 3초 `#B02610` on 토마토 틴트 4.6~5.1:1.
- **데일리 말하기 당근 보상 규칙 확정: 60~119초 🥕1 · 120초 이상(2:00 완주) 🥕2**: `econ()`의 `rec[d].base`를 모드가 아닌 **실제 녹음 `takes[].secs` 최댓값** 기준 `baseOfSess()`로 계산한다(120초 이상 2, 그 외 1, secs가 없는 옛 기록만 `baseOfMode` 호환). 1분에서 끊으면(오늘은 여기까지/끝내기) 🥕1, 2:00 완주면 🥕2.
  - **"+1분 더"는 당근을 차감하지 않는다**(차감은 `spend()` — 샵·방패·힌트 등 구매에만 쓰임). 버튼의 🥕 칩은 "완주 시 받을 총량" 안내로 통일: `+1분 더 🥕2`(원래 🥕1) · 연장 후 `2분 연장됨 🥕2` · 1:00 모달 `[+1분 더 말하기 🥕2]`, 모달 안내 `지금 N단어 · 여기서 마치면 🥕1 · 2:00 완주하면 🥕2`, 연장 토스트 `2분 완주하면 당근 2개!`, 녹음 하단 `1분 완주 🥕1 · 2분 완주 🥕2` / 연장 후 `2분 완주 🥕2 · 연장됨`. 당근 히스토리 라벨은 2개면 `2분 답변`, 1개면 `1분 답변`.
- **피드 데일리 퀘스트 `날짜 고르기` `#dayPickDlg` → 당근·채찍 캘린더 (IMG_0960)**: 작은 주황 점(`• 내가 말한 날`) 대신 홈 달력과 같은 에셋(`assets/calendar/carrot-vivid.png`·`whip-vivid.png`)으로 셀을 다시 그렸다 — 말한 날(`doneDays()`) = **당근**(흰 숫자 배지) · 시작일 이후 미인증 지난 날 = **채찍** · 방패로 지킨 날 = 방패 아이콘 · 오늘(미인증) = 라임 원 숫자(완료면 라임 링) · 시작 전(`kk<userStartDay()`)·미래 = 흐린 숫자(비활성). 고른 날은 코발트 링(`.sel`), 하단 범례 `🥕 내가 말한 날 · 🪢 미인증`, 요일 색(일 빨강·토 파랑).
- **피드 `<` / `>` 날짜 스테퍼 하루씩 이동 보강 (IMG_0961)**: `dayNav()`의 화살표는 클릭 시점에 `feedDayShift(±1)`을 다시 계산해 현재 날짜에서 하루만 이동(22→21→20→19→18→17; 기록 있는 날만 건너뛰던 v154 이전 동작 금지, v178 보장 유지·보강). 기록 없는 날은 배너 제목에 날짜를 크게 넣어 한눈에 바뀐 걸 알 수 있게 `12월 19일 (토) · 남긴 질문이 없어` + 기존 `미완료 · 이 날은 내가 말하지 않았어`, 날짜 알약에 팝 모션(`shdayPop`, reduced-motion 시 끔).
- **`?debug=1` QA 훅**: `v206Pill(secs, ext)` · `v206Feed()` · `v206FeedPrev()` · `v206FeedNext()` · `v206Pick(open)` · `v206PickDay(day)` · `v206Reward(secs)`(임시 세션으로 econ() 실제 당근 증가량 측정) · `v197State()`에 `fill2Pct`·`fill2Px`·`tbar`·`fillImg`·`fill2Img` 추가.
- **검증(로컬 Playwright 390×844 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. `#tPill`: `tbar` none, prep `fillPct 95.8→(0:03)23.8`·`urgent` `#B02610`, 0:30 `fillPct 50.4` 라임(`rgb(189,245,0)→rgb(214,255,74)` 누름)·캡션 `최소 1분 · 최대 2분`, 1:00 `.done` `fillPct 100`/`fill2Pct 0`·라임 글로우·캡션 `1분 달성! 최대 2분까지 가능`, 1:30 `.done bonus` `fill2Pct 50.4` 오렌지 글로우, 1:00 미연장 → `#min1Dlg` open·`지금 30단어 · 여기서 마치면 🥕1 · 2:00 완주하면 🥕2`·`+1분 더 말하기 2`, `#min1More` 클릭 → `2분 완주 🥕2 · 연장됨`·`.done bonus`, `#happyMeter` 0개, overflow 0·overflowY 0. 보상 `v206Reward`: 60→base 1·xp +1(`1분 답변:1`) · 90→1·+1 · 119→1·+1 · 120→2·+2(`2분 답변:2`) · 150→2·+2. 피드: `<`로 `12월 22일(화) 오늘 → 21(월) → 20(일) → 19(토) → 18(금) → 17(목)` 한 칸씩, 19·18·20 배너 `12월 20일 (일) · 남긴 질문이 없어` + `미완료 · 이 날은 내가 말하지 않았어`, 17에서 `<` 비활성. 날짜 고르기: 17·21 = carrot-vivid.png(`dpd done`), 18·19·20 = whip-vivid.png(`dpd miss`, 20 `sel`), 22 `today` 라임 원, 1~16 `prejoin`·23~31 `fut` 비활성, 범례 `내가 말한 날 미인증`, 다이얼로그 가로 넘침 0, 19일 선택 → `12월 19일 (토)` 배너로 이동. 온보딩: eva-4 900×1479·195×321·overflow 0. eva 4장 900×1479 로드. 360×740·344×720 홈·피드·세션 가로 넘침 0. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11. 스크린샷: `downloads/eva-v206-ears-check.png` · `downloads/talkgrow-v63-tpill-30s.png` · `downloads/talkgrow-v63-tpill-60s.png` · `downloads/talkgrow-v63-tpill-90s.png` · `downloads/talkgrow-v63-feed-cal.png` · `downloads/talkgrow-v63-onboarding.png`(및 closeup·modal·19일 화면).
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-22, 앱 커밋 `2e9c894`; GitHub Pages build `built`(2e9c894), 라이브 `sw.js` `tgdaily-v206`): 콘솔·페이지·HTTP 오류 0. eva 4장 라이브 로드 900×1479, 캔버스 합성 외곽 반투명 5737/6254/5728/5875개 중 흰(≥248) 0/0/0/0개. `#tPill`: `tbar` 없음, prep `fillPct 60.8→(0:02)19.8`·`urgent` `#B02610`, 0:30 `fillPct 50.3`·캡션 `최소 1분 · 최대 2분`, 1:00 `.done` `fillPct 100`/`fill2Pct 0`·라임 글로우·캡션 `1분 달성! 최대 2분까지 가능`, 1:30 `.done bonus` `fill2Pct 50.3`(오렌지) , 1:00 미연장 모달 `지금 30단어 · 여기서 마치면 🥕1 · 2:00 완주하면 🥕2`·`+1분 더 말하기 2`, `#min1More` → `2분 완주 🥕2 · 연장됨`, `#happyMeter` 0개, overflow 0. 보상 `v206Reward`: 60→1·+1 · 90→1·+1 · 119→1·+1 · 120→2·+2 · 150→2·+2. 피드 `<` `22(화) 오늘 → 21(월) → 20(일) → 19(토) → 18(금) → 17(목)` 한 칸씩·19/18/20 배너 `12월 N일 (…) · 남긴 질문이 없어`·`미완료 · 이 날은 내가 말하지 않았어`·17에서 `<` 비활성. 날짜 고르기: 17·21 carrot-vivid.png(`done`)·18·19·20 whip-vivid.png(`miss`)·22 `today` 라임 원·1~16/23~31 비활성, 범례 `내가 말한 날 미인증`, 19일 선택 → `12월 19일 (토)` 배너, 다이얼로그 넘침 0. 온보딩 eva-4 900×1479·195×321. 360·344 홈·피드·세션 가로 넘침 0. 스크린샷(라이브) `downloads/eva-v206-ears-check.png` · `downloads/talkgrow-v63-tpill-30s.png` · `downloads/talkgrow-v63-tpill-60s.png` · `downloads/talkgrow-v63-tpill-90s.png` · `downloads/talkgrow-v63-feed-cal.png` · `downloads/talkgrow-v63-onboarding.png` · `downloads/talkgrow-v63-feed-19.png`.
- `sw.js` `VERSION = 'tgdaily-v206'`.

## v207 (2026-12-22, 은진님 IMG_0962 — 🐰 에바 토끼 목선 가림 · 토끼 옆 실시간 단어 수 칩)

- **기존 기준 확인**: 데일리 1분 인증 최소 단어 컷은 코드에서 **25단어**(`cur.minW = daily ? 25 : …`, `cur.noCert = daily ? certW < 25 : …`, `#wordCutDlg` `최소 25단어`, `#min1Dlg` `25단어부터 오늘 인증`)로 확인했다. 이제 이 값은 **`WORD_TARGET = 25` 상수 하나**(`index.html` v199 블록)로 관리하고 칩·인증 컷·`#wordCutDlg`·`#min1Dlg` 문구가 모두 이 상수를 따른다 — 나중에 숫자를 바꿀 때 한 곳만 고치면 된다.
- **목선 가림 — `#session #tPill`을 토끼 턱 아래로 끌어올림 (IMG_0962)**: 지금까지 알약 윗선이 `calc(var(--rh) - 18px)`(이미지 y≈1406/1479)이라 토끼 목·칼라의 평평하게 잘린 끝선(y≈1400~1428)이 알약 위로 드러나 "목이 끊긴" 것처럼 보였다. 알약 윗선을 **이미지 y≈1299/1479**(턱이 끝나는 목 잘록한 지점 y≈1253 바로 아래)로 올려 **토끼가 타이머 알약 뒤에서 쏙 올라온 무대 뒤 캐릭터**처럼 보이게 했다.
  - `#session .tpill{top:calc(var(--rh) * .879)}` · `#session.thinking .tpill`도 같음(같은 공식이라 390 216×68·360 204×66·344(스케일 .86)에서 모두 알약 윗선 = 이미지 y 1299~1301). `#session .tfig` 높이 `calc(var(--rh) + 48px)` → `calc(var(--rh) + 22px)`로 줄여 알약 뒤 빈 공간을 정리했다(아래 `MY KEYWORDS`·버튼 묶음이 26px 올라온다).
  - 알약은 `z-index:3` > 토끼 `z-index:1` 그대로 — 겹침으로 가린다. 턱·입·볼터치(y<1253) 가림 0 (픽셀 검사), 칼라·목 아래(y≥1300)가 알약 밖으로 드러나는 픽셀 0, 알약 윗선보다 아래에서 알약 바깥에 노출된 토끼 픽셀 0 (`eva-1..4` 4장 모두, 390·360·344 전부).
  - `#sq` 질문·`#sHead`·주변 요소는 그대로. 사진 시리얼로그(`#sph` 표시) 화면은 기존 `tfig` 90px·알약 top 8px 유지(더 높은 특이도 규칙).
- **토끼 오른쪽 옆 실시간 단어 수 칩 `#wChip`**: 오른쪽 음파 아래·토끼 볼/목 옆 코발트 여백에 떠 있는 반투명 유리 미니 알약(높이 26px, `background:rgba(255,255,255,.14)`, `border:1.5px solid rgba(255,255,255,.44)`, `backdrop-filter:blur(8px)`, 흰 글씨 800 10.5px + 숫자 900 13px Unbounded, `pointer-events:none`).
  - 목표 전: **`12 / 25 단어`** (실시간 — `certWordCount(finals + interim)`, 한국어 섞어 말한 구간의 영어 환산 포함). 생각 화면에서는 `0 / 25 단어`.
  - 목표 달성(≥25): **네온 라임 `#C8FF00` 칩 + 잉크 `#111827` 테두리·`0 2px 0 #111827` 스티커 그림자 + `✓ 25+`** 로 바뀌며 미니 팝 애니메이션(`wChipPop .36s`, scale .76→1.16→1, `prefers-reduced-motion` 시 끔). 42단어처럼 초과해도 `✓ 25+`.
  - 매 프레임 `tick()` → `evaSync()`에서 단어 수가 바뀔 때만 DOM을 갱신(`wordChipSync`) — 표정(`eva-1..4`) 전환과 같은 단어 수를 읽는다. 새 세션 시작(`evaReset`) 때 0으로 되돌리고 `done`/`pop` 제거.
  - 위치: `.tfig` 기준 `right:-14px; top:calc(var(--rh) * .879 - 40px)` — 알약 위 14px(360은 16px). 토끼 그래픽과 겹치는 픽셀 0 (9·12·24·25·42단어와 `eva-1..4`, 390·360·344 모두), 가로 넘침 0. 사진 시리얼로그(`#sph`)에서는 숨김.
  - 색 대비: 흰 글씨 on 유리(코발트 위 합성 ≈ `4.8:1`), 잉크 글씨 on 라임(≈ `15:1`).
- **짧은 화면 여백 압축 (`@media (max-height:760px)`)**: 360×740 생각 화면에서 키워드 상자 때문에 생기던 세로 넘침(v206 기준 39px)을 없앴다 — `#session` 위/아래 패딩 14→8·24→14, `.shl` 10→2, `.sq` 8→2, `.tfig` 2→0, `.kwbox` 10→6, `.sact` 10→4. 가장 긴 질문(80자, 3줄)에서도 360×740·344×720 생각/녹음 모두 `scrollHeight === clientHeight`(넘침 0). 390×844는 이 규칙이 적용되지 않아 그대로.
- **`?debug=1` QA 훅**: `v207Words(words=0, secs=30, ext=false)`(녹음 화면을 띄우고 finals를 N단어로 채워 `evaSync` — 미달 12 / 달성 25 / 초과 42 검증) · `v207State()`(chip text·class·style·box, pill/bun box, overflow) · `v207Target()`(`WORD_TARGET`). 기존 `v199EvaState()`·`v206Pill()`·`v206Reward()` 등은 그대로.
- **검증(로컬 Playwright 390×844 DSF3 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. `#wChip`: prep `0 / 25 단어` 유리칩, 0단어 `0 / 25 단어`, 12단어 `12 / 25 단어`(bg `rgba(255,255,255,.14)`·흰 글씨, `done` 없음), 24단어 `24 / 25 단어`, **25단어 → `✓ 25+` · `.done.pop` · bg `rgb(200,255,0)` · 글씨 `rgb(17,24,39)` · `wChipPop` 실행**, 42단어 → `✓ 25+` 유지. 25단어에서 `eva-2`, 42단어에서 `eva-4`로 표정 전환(기존 규칙 유지). 390: chipBox 12단어 81×26(x 299..379)·24단어 86×26·달성 56×26, pillBox 216×68, `pillTopSourceY 1298.6`. 360: chip 76×24, pill 204×66, `pillTopSourceY 1301`. 344: chip 65×21(스케일 .86), pill 175.4×56.8, `pillTopSourceY 1299`. 세 화면 모두 `belowPillExposed 0 · collarExposed 0 · faceCovered 0 · inChip 0 · overflow 0 · overflowY 0`. 사진 모드: `tfig 90 · pillTop 8 · chip display:none`. 가장 긴 질문(80자)에서 360×740 prep/rec overflowY 0. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` **PASS 11/11**(24단어 → 미인증, 딱 25단어 → 통과·minW 25, wordCutText `조금만 더! 최소 25단어 이상 말해야 오늘 인증이 돼`). 스크린샷(로컬) `downloads/talkgrow-v64-eva-tucked-12w.png` · `downloads/talkgrow-v64-eva-tucked-28w.png`.
- **피드 `날짜 고르기` 캘린더 `#dayPickDlg` 가독성 개선 (IMG_0964)**: v206에서는 날짜 숫자가 당근·채찍 아이콘 오른쪽 아래 흰 숫자 배지(`.dnum`)로 겹쳐 아이콘을 가리고, 한 달이 전부 당근이면 빽빽하고 어지러웠다. 셀(`.dpd`)을 **세로 2단(flex column)** 구조로 다시 만들었다.
  - 윗줄 `.dpn` = **날짜 숫자**(14px·800, `tabular-nums`, 그리드 행이 흔들리지 않는 같은 높이), 아랫줄 `.dpi` = **당근 `carrot-vivid.png` 23px / 채찍 `whip-vivid.png` 21px / 방패 SVG 20px** 아이콘을 중앙 정렬. 겹치던 흰 숫자 배지(`.dnum`)는 완전히 제거.
  - 상태 구분: **`done` = 연라임 카드(`#F1FFCC`·테두리 `#D5EF82`) + 잉크 900 숫자 + 선명한 당근**, **`miss` = 흰 카드(`#FFFDF8`·테두리 `#EEE6D6`) + 차분한 회색(`#7B7466`) 숫자 + 살짝 작은 채찍(0.9)**, `shield` = 연코발트 카드 `#EEF4FF` + 방패, `prejoin`·`fut` = 배경·테두리 없이 흐린 숫자. 0.1초 만에 구분되고, 한 달 30~31칸이 전부 당근이어도 줄이 흔들리지 않는다.
  - `today` = 숫자에 라임 알약(`#C8FF00`·잉크 1.5px 테두리) + 셀에 라임 링(`0 0 0 2px #C8FF00`), `sel` = 코발트 링(`0 0 0 2.5px #1E4EE8`), `today.sel` = 코발트 링 + 바깥 라임 링 — 어느 조합에서도 숫자·아이콘 모두 보인다.
  - 그리드: `gap:5px 2px`, **모든 셀 높이 56px 고정**(`min-height:56px;height:56px`), 셀 최대 46px, 요일 머리 `.dpw` 패딩 2/5. 다이얼로그 실측: 390×844·360×740·344×720 모두 다이얼로그 510.5px(내부 `client 509 = scroll 509`), 가로·세로 넘침 0. 날짜 셀 31개 전부 높이 56, 숫자·아이콘 겹침 0, 셀끼리 겹침 0, 셀 밖으로 나간 숫자/아이콘 0. 일반 상태(17·20·21 당근, 18·19 미인증, 22 오늘·선택)와 **1일~22일 전부 당근 스트레스 테스트**(`tgDebug.streak(22,true)`) 모두 확인 — 22칸 모두 `dpd done` + `carrot-vivid.png`, 5행 동일 높이. `v206Pick()`·`v206PickDay()` 훅을 새 DOM(`.dpn`/`.dpi`)에 맞게 갱신하고 `v206Pick()`에 다이얼로그 `height:{client,scroll}` 추가.
  - 스크린샷(로컬) `downloads/talkgrow-v64-feed-cal-clean.png` · `downloads/talkgrow-v64-feed-cal-allcarrot.png`.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-22, 앱 커밋 `dd3fcb7`; GitHub Pages build `built`(dd3fcb7), 라이브 `sw.js` `tgdaily-v207`): 콘솔·페이지·HTTP 오류 0. `#wChip` 라이브 동작: prep `0 / 25 단어`(유리칩·overflow 0·overflowY 0), 12단어 `12 / 25 단어`(bg `rgba(255,255,255,.14)`·흰 글씨, chipBox 81×26·x 299..379), 25단어 → `✓ 25+`·`.done.pop`·bg `rgb(200,255,0)`·글씨 `rgb(17,24,39)`·`wChipPop` 실행, 28단어(1:00·eva-4·`.tpill.done`·캡션 `1분 달성! 최대 2분까지 가능`) → `✓ 25+`, 42단어 → `✓ 25+`. `v207Words` 훅·`v207State`·`v207Target` 25 확인. 목선 가림(캔버스 알파 검사): 390 eva-1..4 모두 `pillTopSourceY 1298.6 · belowPillExposed 0 · collarExposed 0 · faceCovered 0 · inChip 0`, 12단어·28단어 모두 동일. pillBox 216×68. 사진 모드 `tfH 90 · pillTop 8 · chip display:none`. 360×740: `pillTopSourceY 1301 · belowPillExposed 0 · faceCovered 0 · inChip 0`, chip 76×24, pill 204×66, overflow 0·overflowY 0, 가장 긴 질문(3줄 83px) prep overflowY 0. 344×720: `pillTopSourceY 1299 · belowPillExposed 0 · faceCovered 0 · inChip 0`, chip 65×21, pill 175.4×56.8, overflow 0·overflowY 0, 가장 긴 질문 prep overflowY 0. 날짜 고르기 라이브: 다이얼로그 390·360·344 모두 `509/509`(넘침 0), 셀 31개 전부 높이 56·5행·숫자/아이콘 겹침 0·셀 겹침 0·셀 밖 이탈 0. 일반 상태 17·20·21 `dpd done`+`carrot-vivid.png`, 18·19 `dpd miss`+`whip-vivid.png`, 22 `dpd today sel`, 범례 `내가 말한 날 미인증`. 전부 당근 스트레스(`streak(22,true)`): 1~22 모두 `dpd done`+`carrot-vivid.png`, 22 `dpd done today sel`, 23~31 `fut`, 셀 높이 56·오버플로 0. 스크린샷(라이브) `downloads/talkgrow-v64-eva-tucked-12w.png` · `downloads/talkgrow-v64-eva-tucked-28w.png` · `downloads/talkgrow-v64-feed-cal-clean.png` · `downloads/talkgrow-v64-feed-cal-allcarrot.png`.
- `sw.js` `VERSION = 'tgdaily-v207'`.

## v208 (2026-12-22, 은진님 — 1안 PRO 원형 링 적용: `#wChip`을 애플워치식 원형 링 게이지로 전면 교체)

- **기존 기준 확인**: 은진님이 `downloads/word-opt1-pro-compare.png`(`word-opt1-pro-12.png`·`word-opt1-pro-25.png`) 시안을 보고 **"✅ 1안 PRO로 v208 바로 반영 (추천)"**을 선택했다. v207의 `#wChip` 반투명 유리 알약(`12 / 25 단어` → `✓ 25+`)을 토끼 오른쪽 볼 옆 원형 링 게이지로 교체했다. `WORD_TARGET=25` 상수, `#tPill` 목선 가림(`top:calc(var(--rh) * .879)`), 2단계 네온 타이머, 60~119초 🥕1·2:00 완주 🥕2, `#dayPickDlg` 2단 캘린더 등 v207의 나머지는 그대로다.
- **위치·정렬**: `.tfig` 기준 `right:calc(50% - var(--rw)/2 - 54.5px)`(오른쪽 음파 `.teq.r`의 가로 중심선과 x 중심 일치, 실측 dx 0.0px) · `top:calc(var(--rh) * .879 - 60px)` — 타이머 알약 위 12px(360 11px, 344 8.6px). 390×844에서 구 `#wChip`(알약)보다 20px 위의 48×48 원. `#tPill`·토끼 얼굴·볼터치·칼라와 겹치지 않는다(링 박스 안 토끼 알파 픽셀 0, 토끼 오른쪽 가장자리와 19.1px 여백; 360 17.1px·344 10.6px).
- **진행 중(0~24) — 유리 원 + 네온 라임 아크**: 48px 원(`rgba(17,24,39,.42)` + `backdrop-filter:blur(6px)`, inset 1px `rgba(255,255,255,.16)` 테두리, `0 3px 10px rgba(8,22,68,.28)` 그림자). SVG viewBox 48, `r=18`, `stroke-width 4.2` — 트랙 `rgba(255,255,255,.22)` 위로 **네온 라임 `#BDF500`** 아크가 `min(1, N/WORD_TARGET)` 비율만큼 12시(`rotate(-90deg)`)에서 시계방향으로 `stroke-linecap:round`(둘레 113.1, `stroke-dashoffset=113.1*(1-ratio)`, `transition .28s`). 중앙: 흰색 800 15.5px 숫자(`12`) + 아래 800 6.5px `rgba(255,255,255,.72)` `/25` — 한글 `단어` 글자 제거. 단어 수가 늘 때마다 미니 팝 `wRingBump`(.2s, scale 1.09), `prefers-reduced-motion`이면 끔. 실측 arcOffset: 0→113.1, 9→72.38(36%), 12→58.81(48%), 24→4.52(96%).
- **달성(25+) — 라임 스티커 + 체크 + `25+` 필**: `.wring.done` → 배경 `#BDF500` 솔리드 원, `inset 0 0 0 3.2px #111827` 테두리 + `0 3px 0 #111827` 하드 섀도우 + 라임 글로우(`0 0 0 6px rgba(189,245,0,.22)`, `0 0 16px 5px rgba(189,245,0,.30)`). 중앙에 굵은 잉크 체크 ✓ SVG(22px, 24 viewBox, stroke 4.4) — `#wCur`·`/25`·아크는 숨김. 원 하단에 겹쳐 올라오는 다크 필(`#111827` 배경 · `#BDF500` 글씨 `25+`, min-width 30px·높이 13px, `bottom:-5px`, 800 7px) — 실측 `25+` 필 바닥과 `#tPill` 윗선 사이 7px. 첫 달성 순간 `wChipPop`(.36s, .76→1.16→1) 팝. 25·42단어 모두 `done` 유지, 표정은 기존 규칙대로 `eva-4`.
- **반응형**: ≤360px 44×44(`right:…-51px`, `top:rh*.879-55px`, 숫자 14.5px, 체크 20px) · ≤344px `right:…-47.5px`, `top:rh*.879-54px`(tfig scale .86 → 화면 37.8px). 사진 시리얼로그(`#sph`) 화면에서는 `display:none`.
- **`?debug=1` QA 훅**: `v208State()` 추가 — `done`·`num`·`goal`·`plus`·`plusDisplay`·`chkDisplay`·`arcOffset`·`arcColor`·`trkColor`·`chipBox`·`plusBox`·`chkBox`·`chipStyle` 등. `v207State()`의 `text`는 `12 /25`·`✓ 25+`로 갱신, `chipStyle`은 `shadow`·`radius` 추가. `v207Words()`·`v207Target()` 그대로.
- **검증(로컬 Playwright 390×844 DSF3 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. prep `0 /25`·arcOffset 113.1·유리 원. 0→9→12→24→25→42: 12단어 `12 /25`·arc 48%·`wRingBump`·`eva-2`, 24단어 96%, 25단어 → `.done.pop`·`wChipPop`·`25+` 필 flex·체크 block·`eva-4`, 42단어 유지. done→새 세션 reset 시 유리 원·`0 /25`·arcOffset 113.1 복귀. `dxCenter 0.0`(390·360·344), `gapRingPill 12 / 11 / 8.6`, `gapPlusPill 7 / 6 / 5.2`, `inRing 0`(eva-1..4 모두), `gapBunnyRing 19.1 / 17.1 / 10.6`, `overflow 0 · overflowY 0`. 사진 모드 `ring display:none`. `tests/smoke.html` 앱 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11(24단어 미인증·25단어 통과·`WORD_TARGET` 문구 유지). 비교 시트 `scratch/eva_v208/compare_sheet.png`.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-22, 앱 커밋 `cc5dd52`; GitHub Pages build `built`(cc5dd52), 라이브 `sw.js` `tgdaily-v208`): 콘솔·페이지·HTTP 오류 0. prep `0 /25`·arcOffset 113.1, 12단어 `12 /25`·arc 48%·`wRingBump`·`eva-2`·캡션 `최소 1분 · 최대 2분`, 25단어 `.done.pop`·`wChipPop`·`plusBox 30×13`·`chkBox 22×22`·`eva-4`·캡션 `1분 달성! 최대 2분까지 가능`, 24단어 96%·42단어 `✓ 25+` 유지, 9·0단어 arc 36%·0. `dxCenter 0.0`(390·360·344), `gapRingPill 12/11/8.6`, `gapPlusPill 7/6/5.2`, `inRing 0`(eva-1..4), `gapBunnyRing 19.1/17.1/10.6`, `overflow 0·overflowY 0`. 사진 모드 `ring display:none`. `WORD_TARGET` 25·`#wordCutT` 문구 유지. 스크린샷(라이브) `downloads/talkgrow-v65-wring-12.png` · `downloads/talkgrow-v65-wring-25.png`.
- `sw.js` `VERSION = 'tgdaily-v208'`.

## v209 (2026-12-23, 은진님 — Today's Topic 용어 통일 · 말하기 종류별 당근 3칸 개편 · WARM UP 정리 · 홈 TODAY'S TOPIC 라벨)

- **용어 통일 — `Today's Topic` / `TODAY'S TOPIC`** (은진님 "앱전반적으로 Today's Question 용어 통일해줘 어떨땐 투데이토픽", 이어 "Today's Question 대신 Today's Topic으로 정정"). 화면에 보이는 카피 전반에서 `투데이 토픽`·`투데이토픽`·`TODAY TOPIC`·`Today Topic`·`Today's Topic`(다른 곳)·`Today's Question`·`TODAY'S QUESTION`·`오늘의 질문`(라벨)을 `Today's Topic`(대문자 헤더 스타일은 `TODAY'S TOPIC`)으로 통일했다. 내부 변수·저장 키(`feedTopic`, `bd.topic/seereal/opic`, `st.…`)·CSS 클래스는 그대로라 기존 저장 데이터와 호환된다.
  - 홈 말하기 모드 버튼 `Today's Question` → `Today's Topic` · `#ask` aria-label `오늘의 질문` → `Today's Topic` · Photo Journal 뒤로가기 `오늘의 질문으로` → `Today's Topic으로`
  - 마이 `말하기 종류별 당근` 부제 `투데이 토픽 · SeeReal · OPIc` → `Today's Topic · 시리얼로그 · 추가 콘텐츠`
  - 피드 카드 태그 `.mtag` `Today Topic` → `Today's Topic` · 내 카드 kick `modeOf` 기본값 → `Today's Topic` · 내 영어 페이지 태그 `오늘의 질문` → `Today's Topic` · 섹션 제목 `Today Topic` → `Today's Topic` · 빈 문구 `아직 공유한 Today's Topic 답변이 없어요`
  - 홈 지난 기록 상세 라벨 `TODAY'S QUESTION` → `TODAY'S TOPIC`(빈 질문 fallback 도 `Today's Topic`) · 질문 카드 `.shkick` `Today's Question`/`That Day's Question` → `Today's Topic`/`That Day's Topic`
  - 인스타 스토리 카드(`drawTalkCard`) 킥 `TODAY'S QUESTION` → `TODAY'S TOPIC` · Photo Journal 모드 aria-label `Today's Topic`
  - 당근 샵 질문팩 설명 `오늘의 질문에 섞여 나와요` → `Today's Topic에 섞여 나와요`
  - `CARROT_LBL['OPIc 표현 미션']` → `추가 콘텐츠 (표현 미션)` (내역 키 `'OPIc 표현 미션'`은 저장 호환을 위해 유지)
- **`말하기 종류별 당근` 3칸 카드 개편 (IMG_0985)**: `renderCarrotBd()` — 1칸 `Today's Topic`(1분 +1 · 2분 +2) / 2칸 `시리얼로그`(한 장 1 · 하루 5장) / 3칸 `추가 콘텐츠`(표현 미션·OPIc 등). 내부 집계 키 `econ().bd = {topic, seereal, opic, bonus}`는 유지하고 `bd.opic` 통이 OPIc 표현 미션 외 추가 콘텐츠 보상도 합산하는 자리라는 주석을 달았다. 3칸 이름·부제 모두 1줄 유지(`word-break:keep-all` 추가): 390·360·344px에서 카드 폭 110.7/100.7/95.3px, `Today's Topic` 67.3px·`표현 미션·OPIc 등` 56.9px로 넘침 0. 344px에서 헤더 부제가 두 줄로 쪼개지지 않도록 `#vMy .sech h3{white-space:nowrap;flex:none}`, `#vMy .sech small{word-break:keep-all}`, ≤350px 부제 11px로 조정.
- **WARM UP(prep) 정리**: `#session.thinking`일 때 `#wChip`(원형 단어 링)을 완전히 숨김 — `#session .wring{opacity:1;visibility:visible;transition:…opacity .22s ease,visibility 0s}` · `#session.thinking .wring{opacity:0;visibility:hidden;transition:opacity .22s ease,visibility 0s linear .22s}`. 녹음(ON AIR) 시작 시 페이드 인(opacity 0→1). WARM UP 타이머 캡션 `생각 시간 · 10초 제한` → `준비 · 곧 시작해요`(`#tCap` 기본값·`tick()` 캡션 모두). `v208State().chipStyle`에 `opacity`·`visibility` 추가.
- **홈 메인 질문 카드 TODAY'S TOPIC 배지 (IMG_0988)**: 라디오·⇄ 버튼 줄 왼쪽이 비어 있던 자리에 `#topicRow`(flex 100% 줄) → `#topicLabel` **`TODAY'S TOPIC`** 코발트 스티커 배지(`#1E4EE8` 바탕 · 흰색 900 11px · letter-spacing .08em · 1.5px `#111827` 테두리 · `0 2px 0 #111827` 하드 섀도우 · 라임 `#C8FF00` 점)를 추가해 버튼과 한 줄에 좌우 균형을 맞췄다. `syncQHead()`가 `#topicRow`도 함께 숨긴다(Photo Journal 모드·지난 날·오늘 완료 상태에서는 안 보임). 홈 카드에서만 `#secDay .sdh .qbtns .ib .radio{opacity:1}`로 전역 `.ib .radio{opacity:.5}`(라디오 아이콘이 흐려 보이던 원인)을 덮어 ⇄ 버튼과 같은 선명한 스티커 톤으로 바꿨다. 비활성(`.ib:disabled`)은 기존대로 흐리게 유지.
- **검증(로컬 Playwright 390×844 DSF3 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0. 홈 `#topicLabel` `TODAY'S TOPIC`(136.5×26.3, 코발트 `rgb(30,78,232)`·흰 글씨·`0 2px 0 rgb(17,24,39)`, 버튼과 같은 줄 세로 차이 0.01px, 오른쪽 버튼과 같은 줄, `overflow 0`) · 라디오 `.radio` opacity 1 · ⇄ opacity 1 · 첫 라인부터 질문까지 정상. Photo Journal 모드에서 `#topicRow`·`#cat`·`#qbtns` hidden, 오늘 완료 상태에서도 `#topicRow` hidden. `말하기 종류별 당근`: 390·360·344 모두 카드 이름·부제 1줄(`nOverflow 0`, `sOverflow 0`), 헤더 h3 한 줄(25.5px), 344px 부제 11px로 한 줄(16.5px), 넘침 0. WARM UP: `tCap '준비 · 곧 시작해요'` · `#wChip` opacity 0·visibility hidden(400ms 뒤에도 0/hidden) · overflow 0 · overflowY 0, 녹음(ON AIR): `#wChip` 링 opacity 1·visibility visible·`12`·arcOffset 58.81·캡션 `최소 1분 · 최대 2분`·overflow 0. 화면 텍스트에 `Today's Question`·`Today Topic`·`투데이 토픽`·`TODAY'S QUESTION`·`오늘의 토픽` 0건. `tests/smoke.html` 앱 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3 · 360×740 · 344×720, 2026-12-23, 앱 커밋 `b32b15d`; GitHub Pages build `built`(b32b15d), 라이브 `sw.js` `tgdaily-v209`, 캐시 `["tgdaily-v209"]`): 콘솔·페이지·HTTP 오류 0. 홈 `TODAY'S TOPIC` 배지 + 라디오 opacity 1 + ⇄ 버튼 같은 줄·`overflow 0`(390·360·344), `#sdh` 텍스트 `DAILY LIFE 미완료 16:13 TODAY'S TOPIC`. 마이 3칸(`Today's Topic` / `시리얼로그` / `추가 콘텐츠`, 부제 `Today's Topic · 시리얼로그 · 추가 콘텐츠`) 390·360·344 모두 한 줄·넘침 0. 피드 질문 카드 kick `Today's Topic`. WARM UP `tCap '준비 · 곧 시작해요'`·`#wChip` opacity 0·visibility hidden·overflow 0·overflowY 0, ON AIR `#wChip` opacity 1·visible·`12`·arcOffset 58.81, 360·344 동일. 스크린샷(라이브) `downloads/talkgrow-v66-home-todays-q.png` · `downloads/talkgrow-v66-carrot-3cards.png` · `downloads/talkgrow-v66-warmup-clean.png` · `downloads/talkgrow-v66-wchip-onair.png`.
- `sw.js` `VERSION = 'tgdaily-v209'`.

## v210 (2026-12-23, 은진님 — 홈 카드 상단 위계 정리 · 과학적 색감·명암비·테두리 폴리싱 · `말하기 종류별 당근` 전면 리디자인)

- **홈 카드 `#secDay` 상단 위계 재배치** ("today's topic이 카테고리 위에 올라오는게 나을 것 같지않니 같이 바꿔줘"): `#secDay .sdh`의 자식 순서를 `#topicRow` → `#sdDate` → `#cat` → `#sdState` → `#sdLeft`로 바꿨다. 이제 **1줄(맨 위)** = 왼쪽 `• TODAY'S TOPIC` 코발트 스티커 배지(`#topicLabel`, 라임 점) + 오른쪽 라디오(TTS)·`⇄` 버튼(`#qbtns`), **2줄** = 카테고리(`DAILY LIFE`) · `• 미완료` · `⏳ HH:MM` 칩, **3줄** = 질문 문장(`#qtext`). `#secDay .sdh .qrow{flex:0 0 100%;margin-bottom:2px}`(줄 사이 10.8px). `syncQHead()`의 Photo Journal / 오늘 완료 / 지난 날 숨김 조건과 `#secDay .sdh .qbtns .ib .radio{opacity:1}`은 그대로 보존.
- **① 서브 카드 위 뮤트 글씨 명암비 개선**: 라이트 모드 `--mute`를 `#757063`(`--sunk #F6EFDE` 위 4.31:1)에서 **`#5F5A4E`**(5.99:1 · WCAG AA 4.5:1 통과)로 소폭 어둡게 조정했다(`:root` 3곳 — v2 블록·v128 블록 포함). 다크 모드 `#ABA294`는 유지. 화면 확인: `#srEntry .sre-sub` 등 computed `rgb(95, 90, 78)`.
- **② 오렌지 배경 위 흰 글씨 점검·교정**: 앱 전역 CSS와 상태별 라이브 DOM(홈·피드·시리얼로그 탭·당근밭·마이·샵·WARM UP/ON AIR·날짜 고르기·오늘 스터디 드로어·주간 캘린더·완료 화면) 스캔에서 오렌지 배경 + 흰 글씨(2.6~2.9:1 AA 미달)가 남아 있던 곳을 `#111827` 잉크 글씨(≈6.8:1+)로 교정했다:
  - `.sdst.ok`(완료 칩 base), `.tag.co`(교정 태그 base), `#done .fco .tag.co`(교정 후 태그 `#FF6B2C`), `.pokeb`(콕 찌르기 버튼 · 오렌지 그라데이션 `#FF8C4A→#F2561D`), `.pokemini`(오늘 스터디 드로어 콕), `.g2av.me`(길드 '나' 아바타), `.studio .st-act.rec i`(단어 학습 녹음 아이콘), `.gsav`(목표 저장 ✓), `.md.done` / `.mcal .md.done .dn` / `.wkrd.done .dn`(달력 완료일 — v130부터 당근 이미지로 대체돼 날짜 숫자는 보이지 않지만 흰 글씨 규칙·진한 text-shadow 정리).
  - 별도 상태라 유지: `.pokeb.on`(이미 찔렀을 때 어두운 유리 위 흰 글씨), `.srvwait .pokeb`(파랑 오버라이드 + 흰 글씨). `.chkm .chk-ok`은 이미 라임 + 잉크(v133~).
  - 수정 후 전 상태 스캔: 오렌지 배경 + 밝은 글씨 **0건**. 타이머 오렌지(`#tFill2`) 위 글씨는 원래부터 잉크 `#111827`(6.8~8.9:1).
- **③ 형광 라임 `#BDF500` 사용 범위 정제**: 네온 라임은 작은 포인트(원형 링 아크 `.wring-arc` · 달성 스티커 `.wring.done` · `#secDay .sdh .qtag::before` 6px 점 · 날짜 고르기 오늘 `.dpd.today`/`.dpn` · 글로우)와 타이머 `#tFill`(`#BDF500→#C8FF00→#D6FF4A`)에만 유지했다. 넓은 면적 버튼 중 가장 큰 `#session .btn.pri`(WARM UP `바로 녹음 시작` / ON AIR `끝내기`, 350×58)를 새 소프트 라임 토큰 `--lime-soft:#C4F075`로 한 단계 낮춰 잔상 피로를 줄였다(잉크 글씨 13.7:1). `ON AIR` 필·파형 EQ·`옷장`·`.pack.free` 등 나머지 큰 라임 면은 이미 소프트 라임 `#D7F75B`(`--lime`). 타이머 네온과 `✓ 25+` 스티커는 그대로.
- **④ 내부 서브 박스 검은 테두리 다이어트**: `내 기록` 6칸(`#vMy .mystats .stats div`)의 `1.5px solid #111827` + `0 2px 0 #111827` 하드 섀도를 **`1.5px solid light-dark(#E2D8C3,#344166)`** · 그림자 없음 · `#FBF6EA` 배경 · radius 14px로 완화했다. 메인 외곽 카드(`.card`, `#vMy .mystats`, `#vMy .carrotbd`)와 주요 CTA의 잉크 테두리는 유지.
- **`말하기 종류별 당근` 전면 리디자인 (IMG_0990 — "여기 UI 별로야 1분+1 이런 코멘트도 정말 별로고")**: 3칸 박스 감옥·암호 부제·`+0` 보너스 줄을 없애고 흰 카드 안을 4요소로 재구성했다.
  - **헤더**: 왼쪽 `말하기 종류별 당근` + 오른쪽 **총합 배지 `총 🥕 N`**(`#carrotBdTotal`). 중복 부제 `Today's Topic · 시리얼로그 · 추가 콘텐츠` 삭제.
  - **비율 바 `.cbstack`**: 높이 10px 둥근 트랙 `#EFE6D2` 위에 `Today's Topic`(코발트 `#2453d6`) · `시리얼로그`(당근 오렌지 `#FF7A2F`) · `추가 콘텐츠`(소프트 라임 `#b8ef80`) 세그먼트가 비율만큼 차오른다(`transition width .6s`, reduced-motion 시 즉시). 전부 0이면 옅은 트랙만.
  - **3열 `.cbcols`**: 각 열의 박스(border/background)를 완전히 제거하고 얇은 세로 구분선 `1px solid #EFE6D2`로만 구분. 열마다 3요소만 — 작은 컬러 점 + 아이콘(`.cbi`: mic SVG / 시리얼로그 이미지 / target SVG), 굵은 숫자 24px Unbounded 800(`.cnt`), 라벨(`.n`: `Today's Topic` / `시리얼로그` / `추가 콘텐츠`). `1분 +1 · 2분 +2` · `한 장 1 · 하루 5장` · `표현 미션·OPIc 등` 부제 전부 삭제.
  - **하단 보너스**: `bonus>0`일 때만 `🔥 연속·주간 보너스 +N` 한 줄(`cbfoot`), 0이면 DOM에 아예 없음.
  - 내부 집계 키 `econ().bd = {topic, seereal, opic, bonus}`와 저장 호환은 그대로.
- **`?debug=1` QA 훅**: `v210State()` — 홈 위계(`kids`·`rowB`·`tagB`·`hqB`·`rrB`·`catB`·`sttB`·`leftB`·`qB`·`rowOnTop`·`sameLineTagBtns`·`chipsSameLine`·`gapRowToChips`·`qBelowChips`·`sdhText`) + 말하기 종류별 당근(`total`·`stack.segs`·`cols`·`foot`·`overflow`).
- **검증(로컬 Playwright 390×844 DSF3 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0. 홈: kids `topicRow, cat, sdState, sdLeft` · rowOnTop true · sameLineTagBtns true · chipsSameLine true · gapRowToChips 10.8 · qBelowChips true · overflow 0 · `sdhText` `TODAY'S TOPIC DAILY LIFE 미완료 15:49`, 390 tag 136.5×26.3 / 버튼 36×36 두 개. Photo Journal: rowHidden·catHidden·qbtnsHidden true, sdh 30px `미완료 15:49`. 지난 날(12/17): `12월 17일 목요일 완료`(sdh 35px · kids `sdDate, sdState`). 오늘 완료: `완료` 라임 칩(`rgb(215,247,91)` / `rgb(17,24,39)`), rowHidden·catHidden true. `--mute` `#5F5A4E` · computed `rgb(95, 90, 78)`. 말하기 종류별 당근: 390 `총 3` · 1세그먼트 336px 코발트 `rgb(36,83,214)`(100%) · 열 112px씩 `3/0/0` · 구분선 1px · `small` 0개 · 보너스 `연속·주간 보너스 +2`; 360 306px·102px 열, 344 290px·96.7px 열, 라벨 넘침 0, overflow 0. 혼합 비율(Today's Topic 1 + 시리얼로그 3): 25% 코발트 83.5px + 75% 오렌지 250.5px. 전부 0(`dropDay`·`clearToday`): 세그먼트 0 · 트랙만 `rgb(239,230,210)`(10px) · `총 0` · 열 `0/0/0` · 보너스 줄 없음. 내 기록 칸 border `1px rgb(226,216,195)`(spec `1.5px light-dark`) · shadow none · bg `rgb(251,246,234)`. WARM UP `준비 · 곧 시작해요` · `#wChip` opacity 0·hidden · overflow 0·overflowY 0, ON AIR `12` · arcOffset 58.81 · overflow 0·overflowY 0 · `#sBtn` bg `rgb(196,240,117)`(`#C4F075`) · color `rgb(17,24,39)`. 오렌지 스캔 전 상태 0건. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3 · 360×740 · 344×720, 2026-12-23, 앱 커밋 `244eee7`; GitHub Pages build `built`(244eee7), 라이브 `sw.js` `tgdaily-v210`, 캐시 `["tgdaily-v210"]`): 콘솔·페이지·HTTP 오류 0. 홈: kids `topicRow, cat, sdState, sdLeft` · rowOnTop true · sameLineTagBtns true · chipsSameLine true · gapRowToChips 10.8 · qBelowChips true · overflow 0 · `sdhText` `TODAY'S TOPIC DAILY LIFE 미완료 15:46` · 라디오 opacity 1 · ⇄ opacity 1 · `--mute #5F5A4E` · `.sre-sub rgb(95, 90, 78)`. 마이: `총 2` · 비율 바 336px 코발트 100%(10px 트랙 `rgb(239,230,210)`) · 열 `2/0/0` · 구분선 1px · `small` 0개 · 보너스 0이라 footer 없음 · `내 기록` 칸 border `1px rgb(226,216,195)` · shadow none · bg `rgb(251,246,234)` · overflow 0. 360·344: 홈 위계 동일 · 열 `2/0/0` 넘침 0 · overflow 0. WARM UP `준비 · 곧 시작해요` · `#wChip` opacity 0·hidden, ON AIR `최소 1분 · 최대 2분` · `12` · arcOffset 58.81 · `#sBtn` bg `rgb(196,240,117)` · color `rgb(17,24,39)` · overflow 0·overflowY 0. 스크린샷(라이브) `downloads/talkgrow-v67-home-hierarchy.png` · `downloads/talkgrow-v67-my-borders.png` · `downloads/talkgrow-v67-onair-lime.png`(1170×2532).
- `sw.js` `VERSION = 'tgdaily-v210'`.

## v211 (2026-12-23, 은진님 IMG_0991 — `말하기 종류별 당근` 라벨 아래 미니 보상 칩: 실제 당근 아이콘 개수로 표시)

- **사용자 확정 지시 (IMG_0991)**: "이것도 당근으로 갯수 표현해줘 1분 당근하나 2분 당근 두개 추가컨텐츠는 플러스 알파". v210의 `말하기 종류별 당근`(헤더 `말하기 종류별 당근` + `총 🥕 N`, 비율 바 `.cbstack`, 테두리 없는 3열 + `1px #EFE6D2` 세로 구분선, 컬러 점+아이콘, 굵은 숫자 `2 / 0 / 0`, 라벨 `Today's Topic / 시리얼로그 / 추가 콘텐츠`, 보너스 `0` 숨김)은 그대로 두고, 각 열 라벨 바로 아래에 연한 베이지/크림 미니 보상 칩을 추가했다.
- **미니 보상 칩 `.cbrw` / `.cbrc` (실제 앱 당근 이미지 `assets/calendar/carrot-vivid.png`)**:
  - **Today's Topic**: 두 줄 칩 `1분 🥕` · `2분 🥕🥕` (1분=1개, 2분=2개 대비가 또렷한 세로 두 줄).
  - **시리얼로그**: 한 줄 칩 `1장 🥕` — `최대 5장` 같은 부가 문구 없이 간결하게.
  - **추가 콘텐츠**: 한 줄 칩 `🥕 + α` — `+ α`만 오렌지 강조(`#B4470F` 900)해 "상황에 따라 더 받는다"는 느낌.
  - v209의 `1분+1·2분+2` 같은 암호 텍스트는 쓰지 않고 **시간/단위 + 당근 아이콘 개수**로만 표현. 칩은 `background:#FBF4E4` · `inset 0 0 0 1px #EFE6D2` · radius 999px · padding 3px 8px · 10.5px 800 `#565048`, 당근 13×13px(≤360px: 10px·padding 3px 6px·당근 12px). 칩마다 `role="img"` + `aria-label`(예: `1분 말하면 당근 1개`, `당근 1개와 상황에 따라 더 받는 추가 보상`).
- **3열 수평 정렬**: `.cbt`를 4행 그리드 `22px auto auto minmax(41px,1fr)`로 바꿔(아이콘 22px · 숫자 · 라벨 · 보상 칩) 세 열의 숫자·라벨·보상 칩 영역이 같은 y에서 시작한다. `.cbrw`는 `min-height:41px; align-content:center`라 한 줄 칩(시리얼로그·추가 콘텐츠)은 두 줄 칩과 같은 높이 영역 안에서 세로 가운데 정렬. 라벨 `.n`에 `line-height:1.25`.
- **`?debug=1` QA 훅**: `v211State()` — 열별 `label`·`count`·`cntB`/`labelB`/`rwB`·칩(`text`·`aria`·`carrots`·`nOverflow`·`box`·`bg`·`font`·`color`)·당근 이미지 수/로드 여부/박스·`colOverflow`/`rwOverflow`/`labelOverflow` + `alignCnt`/`alignLabel`/`alignRw`·`gapLabelToRw`·`cardH`·`cardOverflow`·`overflow`. 기존 `v210State()`는 클래스·구조가 그대로라 계속 동작한다.
- **검증(로컬 Playwright 390×844 DSF3 · 360×740 · 344×720, ?debug=1)**: 콘솔·페이지·HTTP 오류 0. 390: `alignCnt·alignLabel·alignRw` 모두 true(`cnt.y 634.2` · `label.y 664.6` · `rw.y 684` · gap 5px) · `cardH 172.8` · 카드 텍스트 `2 Today's Topic 1분 2분 0 시리얼로그 1장 0 추가 콘텐츠 + α` · 헤더 `말하기 종류별 당근 총 2` · 칩 4개(1분 44.6×19 · 2분 62.6×19 · 1장 44.6×19 · + α 47.4×19) · 당근 이미지 5개(3+1+1) 전부 로드 · 모든 열/칩/라벨 넘침 0 · 카드 넘침 0 · 페이지 overflow 0. 360·344: 같은 정렬 true, 칩 38.6×18 · 54.6×18 · 38.6×18 · 41.4×18(10px·당근 12px), 넘침 0 · overflow 0. 혼합 비율(1/3/0 + 보너스 +4): `총 4` · 보너스 줄 유지 · 정렬 true · 넘침 0. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11. 스크린샷(로컬) `scratch/eva_v211/v211_my_390.png` · `v211_my_344.png`.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3 · 360×740 · 344×720, 2026-12-23, 앱 커밋 `1c879b9`; GitHub Pages build `built`(1c879b9), 라이브 `sw.js` `tgdaily-v211`, 캐시 `["tgdaily-v211"]`): 콘솔·페이지·HTTP 오류 0. 390: `alignCnt·alignLabel·alignRw` true · `cardH 172.8` · `gapLabelToRw 5` · 텍스트 `2 Today's Topic 1분 2분 0 시리얼로그 1장 0 추가 콘텐츠 + α` · 헤더 `총 2` · 칩 44.6×19/62.6×19/44.6×19/47.4×19 · 당근 5개 로드(3+1+1) · `v210State` 열 `2/0/0` · 비율 바 336px 코발트 100% · `small` 0개 · `foot` 없음 · 카드/페이지 overflow 0. 360·344: 정렬 true · 칩 38.6×18/54.6×18/38.6×18/41.4×18(10px) · overflow 0. 스크린샷(라이브) `downloads/talkgrow-v68-carrot-icons.png`(1170×2532, 마이 화면 `말하기 종류별 당근` 카드).
- `sw.js` `VERSION = 'tgdaily-v211'`.

## v212 (2026-12-24, 은진님 IMG_0997 — `1:00 달성!` 모달 문구 `2:00 완주하면` → `2분 완주하면`)

- **사용자 요청 (IMG_0997)**: `1:00 달성!` 모달에서 "지금 79단어, 여기서 맞추면 당근 1, 200 완주하면 2, 이렇게 되는데 200이 아니라 2분 완주하면 당근 2, 이렇게 수정을 해 줘." 모바일 글씨에서 `2:00`이 `200`처럼 보이던 문제.
- **`min1Reached()` `#min1Sub` 문구 한 곳**: 25단어 이상일 때 `지금 ${w}단어 · 여기서 마치면 🥕1 · 2:00 완주하면 🥕2` → **`지금 ${w}단어 · 여기서 마치면 🥕1 · 2분 완주하면 🥕2`**. 25단어 미만 문구(`지금 ${w}단어 · 25단어부터 오늘 인증`)와 버튼(`+1분 더 말하기 🥕2` · `오늘은 여기까지`), 다른 화면·로직은 그대로다.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-24, 앱 커밋 `91a9f19`; GitHub Pages build `built`(91a9f19), 라이브 `sw.js` `tgdaily-v212`, 캐시 `["tgdaily-v212"]`): 콘솔·페이지·HTTP 4xx/5xx 오류 0. `tgDebug.v200Min1(79)` → `#min1Dlg` open · 제목 `1분 채웠어! 계속 말할래?` · kick `1:00 달성!` · **`#min1Sub` `지금 79단어 · 여기서 마치면 🥕1 · 2분 완주하면 🥕2`** · 버튼 `+1분 더 말하기 2` / `오늘은 여기까지` · 카드 332×451 · overflow 0. `v200Min1(12)` → `지금 12단어 · 25단어부터 오늘 인증`. 라이브 `index.html`에 `2:00 완주하면 🥕2` 0건. 스크린샷(라이브) `downloads/talkgrow-v69-min1-modal.png`(1170×2532).
- `sw.js` `VERSION = 'tgdaily-v212'`.

## v213 (2026-12-24, 은진님 IMG_0998 · IMG_0999 + 4번째 요청 — 따라 말하기 순서 하이라이트 · 조기 PASS 버그 수정 · 1문장 반복 ON 아이콘)

- **① 따라 말하기 순서 하이라이트 (IMG_0998)**: `"If I"`라고 말했을 때 문장 뒤쪽의 `I`까지 전부 형광 표시되던 문제.
  - `shadowState.cursor` 추가(`shadowStart`·`shadowReset`에서 0으로 초기화). `shadowHeard(i,heard,reset)`를 **순서 매칭**으로 바꿨다 — 입력 단어 `sp`를 앞에서부터 순회하며 현재 `cursor`부터 앞으로 `SHADOW_LOOK = 3`토큰 안에서 처음 일치하는 토큰 하나만 `matched.add(j)`하고 `cursor = j+1`로 전진. 중간에 한두 단어를 놓쳐도(예: `"If I had move"`에서 `to` 누락) 건너뛰고 이어진다.
  - `reset=true`면 `matched`·`cursor`를 0부터 다시 계산한다(누적 transcript를 처음부터 재읽는 SR 콜백용). `reset`이 false/생략이면 기존 `cursor`에서 이어 가 기존 디버그·테스트 호출과 하위 호환.
  - `rec.onresult`는 **1순위 transcript(`res[0].transcript`)만** 이어 붙여 `shadowHeard(i,heard,true)`로 넘긴다 — 2·3순위 alternative가 같은 말을 중복으로 쌓아 순서를 흐리지 않게 했다.
- **② 조기 PASS 버그 수정 (IMG_0999)**: `"If I had to move tomorrow"`까지만 말했는데 체크 표시가 뜨던 문제. 기능어를 뺀 내용어가 `move·tomorrow·bring` 3개뿐이라 2/3=66.7% ≥ 기존 `SHADOW_PASS=0.65`로 통과되던 것.
  - 상수 재정의: `SHADOW_PASS = 0.85`(내용어) · `SHADOW_FULL = 0.70`(전체 토큰, 자동 통과) · `SHADOW_FULL_STOP = 0.75`(전체 토큰, 종료 판정). `shadowTotal()`·`shadowLastHit()`·`shadowCanPass()` 추가.
  - **말하는 도중 자동 PASS(`shadowHeard`)**: `shadowCanPass()` = 마지막 내용어(또는 마지막 토큰) 매칭 + 내용어 비율 ≥ 0.85 + 전체 토큰 비율 ≥ 0.70, 모두 만족할 때만 `shadowPass()`.
  - **말하기 종료(`shadowStop(true)` — 7초 무음·마이크 재탭·SR onend)**: `sim`이거나 (내용어 ≥ 0.85 AND 전체 ≥ 0.75)일 때만 통과. 그 미만이면 멈춰도 통과하지 않고 `.sm`을 지운다.
- **③ 1문장 반복 버튼 `button.ckloop` Repeat 1 아이콘 (4번째 요청)**: OFF는 기존 반복 화살표, ON(`aria-pressed="true"`)이면 YouTube·Spotify식 **가운데에 굵은 `1`이 들어간 '한 문장 반복' 아이콘**으로 바뀐다(`.lp0`/`.lp1` 그룹을 CSS `display`로 토글, 숫자 `.lp1n`은 stroke 2.6). 켜지면 `aria-label`은 `N번 문장 반복 중 (탭하여 끄기)`, `title`은 `한 문장 반복 중 · 탭하여 끄기`로 갱신(`syncLb()`). 문장별 속도 버튼은 넣지 않고 기존 상단 `◀ 1.0x ▶` 유지.
- **`?debug=1` QA 훅**: `v213ShadowSetup(text)`(문장 하나짜리 피드백 화면 열기) · `v213ShadowStart(i)` · `v213ShadowHeard(i,text,reset=true)` · `v202ShadowWord(i,text,reset)`. `v202ShadowState()`에 `cursor`·`total`·`lastHit`·`matchedIdx`·`consts`와 행별 `smIdx`·`loop`(pressed·label·title·lp0/lp1 display) 추가.
- **검증(로컬 + 라이브 Playwright 390×844 DSF3, ?debug=1, 문장 `If I had to move tomorrow I would bring.`)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0. 상수 `pass 0.85 · full 0.70 · fullStop 0.75 · look 3`. **A** `shadowHeard(0,'If I',true)` → `.sm` = `If`(0), `I`(1)만 · 뒤쪽 `I`(6) 미하이라이트 · cursor 2 · passed 0. **B** `'If I had to move tomorrow I'` → 0~6 하이라이트 · 내용어 2/3(0.67) · passed 0. **C** `'If I had move'` → `to`(3) 건너뛰고 `move`(4)까지 [0,1,2,4] · passed 0. **D** `'If I'`(reset 없이) 두 번 연속 → [0,1] 유지, 뒤쪽 `I` 미점등. **E** `'If I had to move tomorrow'` → [0..5]만 하이라이트 · `I would bring` 미하이라이트 · ratio 0.67 · total 0.67 · lastHit false · **passed 0**. **E2** 같은 상태에서 실제 SR 경로(sim=false) `shadowStop(true)` → passed 0 · row passed false. **E3** `rec.onend()` → passed 0. **E4** `'If had to move tomorrow I would bring'`(기능어 1개 누락, 전체 8/9=0.89) → passed 1. **F** `'If I had to move tomorrow I would bring'` → ratio 1 · total 1 · lastHit true → **passed 1** · `.ckmic.passed` · 칩 `따라 말하기 1/1`. **G** fake SpeechRecognition `rec.onresult` — 1·2순위 alternatives를 함께 넣어도 1순위만 반영해 `If I` → [0,1]; 누적 결과 3콜백(`If I` → `had to move` → `tomorrow I`) → [0..6] 유지·passed 0; `would bring` 추가 → passed 1. **H** 반복 버튼 OFF `pressed false · lp0 inline · lp1 none · label 1번 문장 반복 재생`(34×34) → 클릭 ON `pressed true · lp0 none · lp1 block · lp1n stroke 2.6 · label 1번 문장 반복 중 (탭하여 끄기) · overflow 0` → 다시 클릭 OFF 복귀. 360 폭 버튼 32×32에서도 동일. `tests/smoke.html` 앱 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11. 스크린샷(라이브) `downloads/talkgrow-v69-shadow-seq.png`(`If I`만 형광) · `downloads/talkgrow-v69-loop-on.png` · 아이콘 확대 `scratch/eva_v213/loop_{off,on}_btn_big.png`.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-24, 앱 커밋 `2629e29`; GitHub Pages build `built`(2629e29), 라이브 `sw.js` `tgdaily-v213`, 캐시 `["tgdaily-v213"]`): 콘솔·페이지·HTTP 오류 0. A~H 전 항목 로컬과 동일 결과(A [0,1]·passed 0, B [0..6]·passed 0, C [0,1,2,4], D [0,1], E passed 0·ratio 0.67·total 0.67, E2/E3 passed 0, E4/F/G3 passed 1, G1 [0,1], G2 [0..6]·passed 0, H OFF→ON→OFF 토글·label·`lp0/lp1` display). v212 모달 재확인 `지금 79단어 · 여기서 마치면 🥕1 · 2분 완주하면 🥕2`. 스크린샷(라이브) `downloads/talkgrow-v69-shadow-seq.png` · `downloads/talkgrow-v69-loop-on.png`.
- `sw.js` `VERSION = 'tgdaily-v213'`.

## v214 (2026-12-24, 은진님 IMG_1001 + 음성 — 오늘의 말하기 심플 리디자인 · 쉐도잉 연습 분리 시트 · 🥕 당근밭 담기 · 하단 겹침 제거 · AI 교정 구어체 기본)

- **요청(은진님 확정)**: 버튼 이름 **`🔥 쉐도잉 연습`**. 받아쓰기 검토 → (`그냥 올리기` 광고 없음 / `AI 코치 피드백 받기` 광고) → **`교정본 | 원본` 2탭**만, 교정본은 원본과 달라진 부분을 형광으로 → 마음에 안 들면 수정 후 다시 피드백(광고) · 복사 → 최종 저장/업로드 → `쉐도잉 연습`은 별도 화면에서 문장별 발음 공부, 어려운 문장은 **당근밭에 담기**. AI 피드백은 **구어체가 기본**. `IMG_1001`의 하단 `[2차 도전하기]` 고정 버튼이 `교정본 따라 말하기` 문장을 반쯤 가리던 버그 해결.
- **A. 상단 `문법·철자 | 추천표현` 탭 제거 → `[교정본 | 원본]` 2탭**: `#done .ftabs`·`#fGram`·`#fPhr`·`fTab()` 삭제. 상단 세그먼트는 `[교정본 | 원본]`(`.fv.fvtabs`, 390 기준 각 175px·선택 코발트) 하나뿐. `교정본` 탭(`#fCorr`→`#corrCard`)은 큰 교정문에 바뀐 부분만 `mark.dhl` 형광, 오른쪽 위 **`복사`**(`#copyCorr`) → `navigator.clipboard.writeText` + `execCommand('copy')` 폴백, 토스트 `교정본 복사 완료!`. `원본` 탭(`#dpanes`→`#origCard`)은 내가 말한 그대로(편집 가능 `#tx` + 단어/분당단어/군말 통계)와 **`복사`**(`#copyOrig`, 토스트 `원본 복사 완료!`), 아래 `#origKo`(전체 한국어 해석). `#corrText`의 sr 전용 클래스 제거해 눈에 보이게. 기존 문법 카드(`#fbList`·`#fbH`·`#coach`·`#copyFb`)는 `<details class="card fbmore" id="fbMore">` **`고친 곳 자세히 보기`** 접힘으로 조용히 보존(기본 닫힘, `renderFix`/`renderFixAI` 로직·AI 데이터는 그대로).
- **B. 단계적 액션 · 겹침 제거**:
  - `#review` 액션 정리 — 안내 한 줄(`받아쓰기가 맞는지 먼저 확인해 줘`) + `#revFb` **`AI 코치 피드백 받기` + 라임 `광고` 배지**(누르면 기존 3초 카운트다운 `#fbAdDlg` 뒤 열림) + `#revPost` **`그냥 올리기` + `광고 없음` 칩**(광고·카운트다운 없이 바로 올림) + `다시 말하기` 링크. `#fbGate` 문구도 `AI 코치 피드백` / `피드백 받기`+`광고` / `그냥 올리기 · 광고 없음`으로 정리.
  - `#done` 하단 액션(`#doneActions`)을 **고정(sticky) 해제 — `position:static`**으로 바꾸고 `.app`에 `padding-bottom: calc(safe-area-inset-bottom + 28px)`, 본문 끝 14px 여백. 위계: **`🔥 쉐도잉 연습` + `N문장` 배지**(라임 대형, `#shadowBtn`/`#shadowN`) → `피드에 올리기`(`#feedPostBtn`, 누르면 `st.social.shared` 기록·`✓ 피드에 올렸어` 토글·토스트 `피드에 올렸어!`) · `말하기 카드로 저장`(`#cardSave`) → `2차 도전하기`(`#retryBtn`) → `마음에 안 들면 다시 받아 봐`(`더 쉽게`·`더 원어민스럽게`·**`수정 후 다시 피드백` + `광고` 배지**, 기존 `#toneRow`·직접 수정 흐름 그대로).
  - 잠금 상태(`#done.fb-locked`)는 `#fbMore`·`#toneRow`·`#doneActions`를 숨기고 `#fbGate`만 보여 준다.
- **C. `쉐도잉 연습` 전용 전체화면 시트 (`#shadowSheet`)**: `#done` 안에 길게 붙어 있던 문장별 따라 말하기(`#cakeRows`·`#cakeSpeed`·`#corrSay`)를 별도 fixed 시트로 분리. 상단: `×` 닫기(`#shClose`) · `🔥 쉐도잉 연습` · 단일 글로벌 **`◀ 1.0x ▶`**(`#cakeSpeed`) · 그 아래 `▶ 전체 듣기`(`#corrSay`) + `따라 말하기 N/M` 칩(`#corrShad`). 문장 카드: `[▶] 문장 [🎤] [🔁1]` + 한국어 해석 한 줄 + **`[🥕 담기/담음]`**. v213의 순서 하이라이트(`cursor`·`SHADOW_LOOK 3`), 조기 PASS 방지(`0.85/0.70/0.75`), Repeat 1 아이콘(`.lp0/.lp1`), 완료 체크·칩은 코드를 바꾸지 않고 그대로 동작한다. `renderCake`는 시트가 닫혀 있어도 문장 배지·행을 갱신하며, 문장이 없으면 `#shadowBtn`을 비활성.
- **D. 어려운 문장 🥕 당근밭 담기**: 각 행 오른쪽 아래 `button.ckcar`(기존 당근 이미지 `assets/calendar/carrot-vivid.png` + `담기`/`담음`, `aria-pressed`, `N번 문장 당근밭에 담기/빼기`). `st.savedSentences = [{en, ko, ts, src}]`(`normSt` 기본값 추가, `saveSt`로 localStorage 저장) — 문장 텍스트(소문자·공백 정규화) 기준 중복 방지, 토글 토스트 `당근밭에 담았어!` / `당근밭에서 뺐어`. 같은 문장이 여러 행이어도 `syncCarrotRows()`로 함께 반영. 당근밭 탭(`#vWords`)에 **`담은 문장 (N)`** 섹션(`#secSavedSent`·`#savedSentList`, 담긴 게 있을 때만) — 문장(영어·한국어 해석), `▶` 듣기(`sayUS`), `삭제`.
- **E. Claude 교정 프롬프트 구어체 기본 (`supabase/functions/correct/prompt.ts`)**: 기존 `"corrected": ... natural spoken American English`에는 말하기체 우선 지침이 없어 보여 **`DEFAULT TONE — natural everyday spoken English (구어체가 기본)`** 문단을 추가했다 — 축약형(I'm, it's, I'd, don't, we're)과 일상 단어, 말할 때 자연스러운 어순을 쓰고, moreover·furthermore·therefore·however·in conclusion·utilize·purchase·numerous·approximately·"I would like to"·"I have a plan to"·"my hobby is" 같은 격식·교과서체·글말을 피한다. 화자가 의도적으로 격식을 쓴 경우(면접 답변 등)만 격식 유지, 이미 자연스러운 구어체는 건드리지 않는다. 스키마·RLS·결제·Edge Function 배포는 실행하지 않음(코드만 수정).
- **`?debug=1` QA 훅**: `v214Setup(text)`(교정본 있는 답변으로 `#done` 열기) · `v214SetupLocked(text)` · `v214UnlockGate()` · `v214SetFv('orig'|'corr')` · `v214OpenShadow()`/`v214CloseShadow()` · `v214ToggleCarrot(i)` · `v214DeleteSaved(i)` · `v214Words()` · `v214State()`(탭·복사 버튼·액션 위치/간격·시트 헤더·행별 `carRect`/`koRect`/`overlapKO`/`smIdx`/`loop`·`savedSentences`·당근밭 섹션·`toast`·`overflow`).
- **검증(로컬 + 라이브 Playwright 390×844 DSF3 · 360×740 · 344×720, ?debug=1, 본문 `Yesterday I go to the office and I'm very boring. I discuss about it with my friend. If I had to move tomorrow I would bring.`)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0. **2탭** — `#done .ftabs` 0개·상단 버튼 2개(`교정본` 코발트 선택 / `원본`)·탭 문구에 `문법·철자`·`추천표현` 없음. **교정본** — 바뀐 곳 `mark.dhl` = `Yesterday I went`, `I'm very bored`, `discuss`(3곳) · `복사` 클립보드 = 교정문, 토스트 `교정본 복사 완료!`. **원본** — `#fCorr` hidden · `#origCard` 358px · 클립보드 = 입력한 원문 그대로, 토스트 `원본 복사 완료!`. **겹침 0** — `#doneActions` `position:static`, 390/360/344에서 40px 간격 스크롤 전 구간에서 하단 액션이 다른 카드와 겹친 경우 0건, 맨 아래에서 `2차 도전하기` 밑변 816≤844(`padding-bottom 28px`, `safe-area`), `overflow 0`(원본 탭·시트·당근밭 포함). **흐름** — `finishQa`→`#review`(`AI 코치 피드백 받기 광고` / `그냥 올리기 광고 없음` / `다시 말하기`) → `#revFb` 클릭 → `#fbAdDlg` 3초 → 잠금 해제된 `#done`(교정본 형광·`🔥 쉐도잉 연습 3문장`) / `#revPost`는 광고 없이 바로 올림. 잠금 상태에서는 `#fbGate`만 보이고 `#doneActions`·`#fbMore`·`#toneRow` 숨김. **쉐도잉 시트** — 헤더 `🔥 쉐도잉 연습 ◀ 1.0x ▶`·`전체 듣기`·행 `order` `ckplay,cksent,[ckko],ckmic,ckloop,ckcar`·`overlapKO false`·`rowOverflow 0`·시트 `scrollWidth=clientWidth`. v213 문장에서 `If I`→`.sm [0,1]`·passed 0 / `If I had to move tomorrow`→`[0..5]`·passed 0·ratio 0.67 / 200stop 시 passed 0 / 전체→passed 1·`micPressed true`·칩 `따라 말하기 1/3` / Repeat 1 ON `lp0 none·lp1 block`·label `3번 문장 반복 중 (탭하여 끄기)`. **🥕 담기** — 누름 → `당근밭에 담았어!`·`savedSentences 1`·행 `담음`·`aria-pressed true`, 다시 누름 → `당근밭에서 뺐어`·0. 당근밭 `담은 문장 (1)` 섹션에 문장·`▶`·`삭제` 표시, 새로고침 후에도 유지, `삭제` → 섹션에서 제거. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-24, 앱 커밋 `cfd52b1`; GitHub Pages build `built`(cfd52b1), 라이브 `sw.js` `tgdaily-v214`, 캐시 `["tgdaily-v214"]`): 콘솔·페이지·HTTP 4xx/5xx 오류 0. 2탭(`교정본`/`원본`) · `ftabs` 0 · `mark.dhl` 3곳(`Yesterday I went`·`I'm very bored`·`discuss`) · 복사 토스트 2종·클립보드 교정문/원문 일치 · `#doneActions` static·겹침 0건·`retryBottom 816≤844` · overflow 0 · 시트 헤더·행 3개(`overlapKO false`·`rowOverflow 0`) · v213 A `[0,1]`·E `[0..5]` passed 0·ratio 0.67·F passed 1 `따라 말하기 1/3` · Repeat 1 ON `lp0 none·lp1 block` · 🥕 담기 `당근밭에 담았어!` · 당근밭 `담은 문장 (1)` 새로고침 유지. 스크린샷(라이브) `downloads/talkgrow-v70-done-simple.png` · `downloads/talkgrow-v70-done-orig.png` · `downloads/talkgrow-v70-shadow-sheet.png` · `downloads/talkgrow-v70-carrot-saved.png`(1170×2532).
- `sw.js` `VERSION = 'tgdaily-v214'`.

## v215 (2026-12-24, 은진님 IMG_1006 · IMG_1007 + 음성 3건 — 2탭 순서 [원본|교정본] · 헤더 Today's Topic · 받아쓰기 글자 크기 축소 · 재피드백 diff 초기 진입 가드)

- **① 상단 2탭 순서 `[ 원본 | 교정본 ]` (IMG_1006, 은진님 "원본이 왼쪽")**: `#done .fv.fvtabs` 버튼 DOM 순서만 바꿨다 — 왼쪽 `#fvOrig`(`원본`, `data-fv="orig"`, `aria-pressed="false"`), 오른쪽 `#fvCorr`(`교정본`, `data-fv="corr"`, `aria-pressed="true"`). 기본 활성 탭(진입 시 교정본 표시)·전환 로직(`setFv`/`data-fv`)·스타일·콘텐츠·복사·쉐도잉 시트·당근밭은 그대로. 같은 `[교정본 | 원본]` 2탭은 앱 안에 이 한 곳뿐.
- **② 헤더 `오늘의 말하기` → `Today's Topic` (v209 용어 통일)**: `#doneT` 문구를 `Today's Topic`으로 변경. `index.html`에 남은 `오늘의 말하기`는 코드 주석 2곳뿐이고 화면에 보이는 다른 곳은 없음.
- **③ 받아쓰기 글자 크기 2px 축소**: `#revTx`(받아쓰기 검토 화면) `17px → 15px` (`line-height 1.6` 유지, 24px) · `#done #tx`(완료 화면 원본) `17px → 15px` (1.65 유지, 24.75px) · `#done #corrText`(교정본, 원본보다 1px 크던 것) `18px → 16px` (1.72 유지, 27.52px). 좌우 균형을 위해 1px 차이는 유지했다.
- **④ 재피드백 diff 초기 진입 가드 (IMG_1007, "피드백 안 눌렀는데 왜 미리 고쳐?")**:
  - **원인**: `renderFix()`가 테이크에 저장된 `tk.tone/tk.toneFix`(v200 "더 쉽게/더 원어민스럽게/직접 수정" 결과, localStorage·IndexedDB `persist(ds)`로 저장)만 보고 `renderToneFix()`를 불러, 이전에 저장된 재피드백 결과(`더 원어민스럽게로 다시 말해 봤어요 · 2곳` — `I will→I'll`, `I would→I'd`)를 완료 화면에 다시 들어오거나 앱을 다시 열 때도 그대로 미리 보여 줬다. 기본 피드백(AI/규칙 교정)과 재피드백이 저장 상태로 섞여 보인 것.
  - **수정**: 실행 중 전용 `toneLive` 플래그(저장 안 함, `loadTake()`에서 `false`로 초기화)를 두고 `setTone()`/`applyFixEdit()`에서 사용자가 버튼을 실제로 눌렀을 때만 `true`로 만든다. `renderFix()`·`renderToneFix()`·`renderToneRow()`·`currentFixText()`는 `toneLive`가 true일 때만 재피드백 diff/표시를 쓴다. `loadTake()`에서 남아 있는 `tk.tone·toneFor·toneFix·toneItems·toneHl`를 `clearToneFix()`로 지우고 `persist(ds)`해, 이전 localStorage/iDB 잔존 상태도 초기 진입 시 제거된다. 같은 버튼 재클릭 OFF(`기본 교정본으로 돌아왔어`)·다른 톤으로 덮어쓰기·직접 수정은 그대로 동작.
  - **`?debug=1` QA 훅**: `v215Tone()` · `v215Reopen()` · `v215Stale(tone)` · `v215Close()`.
- **검증(로컬 + 라이브 Playwright 390×844 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0. 탭 `#fvOrig` x=22 왼쪽 / `#fvCorr` x=197 오른쪽, 기본 교정본 표시(`#fCorr` visible, `#dpanes` hidden), 왼쪽 클릭 → `#dpanes` visible·hint `내가 말한 그대로`, 오른쪽 클릭 → `#fCorr` visible·hint `형광 = 바뀐 부분`. 헤더 `Today's Topic`(149×26, 한 줄, `overflow 0`). 글자 크기 `#revTx 15px/24px` · `#done #tx 15px/24.75px` · `#done #corrText 16px/27.52px`, `overflow 0`. 재피드백 — `v214Setup` 초기 진입 `toneLive false·tone null·tags []·toneBtns 전부 false` → `#toneNative` 클릭 `toneLive true·head 더 원어민스럽게로 다시 말해 봤어요 · 4곳·I'd/I'll/I'm 형광·tag 고치기 전/원어민` → 닫고 재진입 `tone null·head 좋아요! 고칠 곳이 없어요·tags []`(기본 복귀) → 다시 클릭 `4곳`(토글 아님) → 한 번 더 클릭 OFF `기본 복귀` → 저장된 `tk.tone='native'` 강제 주입 후 재진입 `tone null·tags []`(잔존 상태 제거) → `v200Tone('native')` `5곳·더 원어민스럽게`, `v200CustomFix` `3곳·직접 수정한 문장으로 다시 피드백했어요` 정상. `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 DSF3, 2026-12-24, 앱 커밋 `657d756`; GitHub Pages build `built`(657d756), 라이브 `sw.js` `tgdaily-v215`, 캐시 `[\"tgdaily-v215\"]`): 로컬과 동일 결과(탭 순서·헤더·글자 크기·재피드백 A~H 전 항목). 스크린샷(라이브) `downloads/talkgrow-v71-tab-swap-orig.png` · `downloads/talkgrow-v71-tab-swap-corr.png`(1170×2532).
- `sw.js` `VERSION = 'tgdaily-v215'`.

## v216 (2026-12-24, 은진님 IMG_1025 + 음성 4건 — 날짜 표기 한국어 통일 `12월 24일 (목)` · 원본 카드 통계 박스 컴팩트·하단 이동 + 받아쓰기 창 확대 · 안내 문구 교체 · 전체 한국어 해석 연속 문단)

- **요청(은진님)**: 실기기 캡처(IMG_1025 — 왼쪽 `12월 24일 Thursday`, 오른쪽 `내가 말한 그대로`)를 보내고 "미국식으로 쓸 거면 그렇게 쓰든가, 한국어로 쓰든가"라고 물어 선택 카드에서 **`12월 24일 (목) (추천 · 깔끔)`**을 골랐다. 같은 날 음성으로 ① 원본 화면 통계 박스(단어·분당 단어·군말)를 밑으로 빼고 크기를 줄인 뒤 받아쓰기 창을 키워 달라, ② "내가 말한 그대로야 고쳐서 다시 피드백 받을 수도 있어" 대신 "녹음을 들으며 잘못 들은 부분을 고친 뒤, 올리거나 AI 피드백을 받아 보세요"처럼 간단한 안내로 바꿔 달라, ③ `전체 한국어 해석`을 1·2번으로 나누지 말고 원본처럼 이어서 써 달라는 요청이 왔다.
- **① 날짜 표기 한국어 통일**:
  - 완료 화면 날짜 `#doneDate`(openDone, `index.html` 6265): `` `${m}월 ${d}일 ${d.toLocaleDateString('en-US',{weekday:'long'})}` `` → `` `${m}월 ${d}일 (${WD[d.getDay()]})` `` (`12월 24일 Thursday` → `12월 24일 (목)`). 이미 있던 `WD=['일','월','화','수','목','금','토']`(3055줄)를 쓴다.
  - 기록 상세 날짜 `#sdDate`(renderRec, 5009줄): `` `${m}월 ${d}일 ${WDF[sel.getDay()]}` ``(`12월 24일 목요일`) → `` `${m}월 ${d}일 (${WDK[sel.getDay()]})` ``(`12월 24일 (목)`). 더 이상 쓰지 않는 `WDF` 배열 삭제.
  - 앱 안의 다른 날짜 표기(`todayLabel`·`pjdate`·주간/일간 뷰 제목·`dyh`)는 이미 `N월 N일 (요일)` 형식이었고, `DEC 24` 같은 영어 스탬프(`#pjStamp`, 스토리 카드, 시리얼로그 캡션, 온보딩)는 영어 전용 디자인 요소라 그대로 두었다. 화면에 한국어 날짜+영어 요일 혼용은 0건.
- **② 원본 카드 레이아웃(통계 박스 컴팩트 + 하단 이동, 받아쓰기 창 확대)**:
  - `#origCard` 순서를 `원본 헤더 → 받아쓰기 창(.txwrap/#tx) → 통계(.stats)`로 바꿨다(1337~1345줄). 글을 열자마자 내가 말한 원본이 먼저 보인다.
  - 통계 박스 컴팩트(15129~15133줄): 3칸 한 줄 유지, 숫자·라벨을 한 줄에 나란히(`b 19px → 14px`, `span 10.5px → 9.5px`, `padding 7px 9px → 3px 6px`, `border-radius 12px → 10px`, `gap 6px → 5px`, `margin 0 0 8px → 8px 0 0`). 박스 높이 54px → **25px**.
  - 받아쓰기 창 `#done #tx` `min-height 120px → 260px`(15134줄). 내용이 길면 기존 `fitTx()`(scrollHeight+4)로 계속 자동 확장.
  - 받아쓰기 검토 화면 `#revTx` `min-height 220px → 300px`(14030줄) 및 `fitRevTx()` 최소 높이 `Math.max(220,…) → Math.max(300,…)`(6174줄).
- **③ 안내 문구 교체**:
  - 검토 화면 안내 `.rvlead`(1286줄): `받아쓰기가 맞는지 먼저 확인해 줘` → `녹음을 들으며 잘못 들은 부분을 고친 뒤, 올리거나 AI 피드백을 받아 보세요` (`word-break:keep-all`, `line-height:1.45` 15157줄).
  - 원본 카드 하단 `.corhint`(1345줄): `내가 말한 그대로야. 고쳐서 다시 피드백받을 수도 있어` → 같은 안내 문구.
  - 완료 화면 날짜 옆 `#fvHint` 원본 탭 문구(6460줄): `내가 말한 그대로` → `녹음 듣고 고쳐`(짧은 라벨).
- **④ 전체 한국어 해석 연속 문단**(renderOrigKo, 8046줄): 문장마다 `1.` `2.` 번호(`span.oknum`)와 `p.okrow` 분리 출력 → 번호 없이 한 문단으로 공백 연결(`lines.map(l=>l.ko).join(' ')`). 문장 단위 쉐도잉 시트·카드 등은 그대로.
- **검증(로컬 + 라이브 Playwright 390×844 · 360×740 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0(`tests/nocert-test.html` 포함). `#doneDate` `12월 24일 (목)` · 한국어 날짜+영어 요일 혼용 0건. 원본 탭 통계 박스 `y 674`(txwrap 하단 `666`)로 창 아래 이동, 높이 25px, 숫자 14px·라벨 9.5px · `#tx` 높이 264(390)/276(360)px로 긴 글(66단어·329자)이 잘리지 않고 한눈에 표시 · 힌트 `녹음 듣고 고쳐`·`녹음을 들며…` 문구 확인 · `전체 한국어 해석` 1문단(`어제 공원에 가고 친구를 만났어. 정말 재밌었어. 오늘 날씨가 정말 좋았어.`, `.oknum` 0). 검토 화면 안내 한 줄(390 354px 폭·360 324px 폭, 줄바꿈 없음) · `#revTx` 302px로 긴 글 전체 표시 · `AI 코치 피드백 받기` 58px·`그냥 올리기` 50px·`다시 말하기` 38px 버튼이 창 아래에 겹침 없이 배치(390×844 화면 안에 모두 들어옴, 360×740은 71px 스크롤). 가로 넘침 0.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 · 360×740 DSF3, 2026-12-24, 앱 커밋 `7db146f`; GitHub Pages build `built`(7db146f), 라이브 `sw.js` `tgdaily-v216`, 캐시 `["tgdaily-v216"]`): 로컬과 동일 결과. 스크린샷(라이브) `downloads/talkgrow-v72-date-ko.png` · `downloads/talkgrow-v72-review-layout.png` · `downloads/talkgrow-v72-ko-paragraph.png`(1170×2532).
- `sw.js` `VERSION = 'tgdaily-v216'`.

## v217 (2026-12-24, 은진님 음성 + 라벨 정정 — 교정본 확정 2단계 흐름 · 번역 토글 · Inter 폰트 · 피드에 올리기 제거 · 검토 화면 정리)

- **요청(은진님)**: ① `피드에 올리기` 완전 삭제 ② `쉐도잉 연습` 버튼의 `[N문장]`·🔥 정리 → 단색 헤드폰 SVG 라인 아이콘 + `쉐도잉 연습` ③ 영어 본문에 Google Fonts `Inter`(400/500/600/700) 적용 ④ `#review`·`#done`(원본/교정본) 한국어 해석 기본 접힘 + 토글 ⑤ `#review` 버튼 단순화(`AI 코치 피드백 받기 [광고]` → `피드백 받기`, `그냥 올리기 [광고 없음]` → `그냥 올리기`)·광고/광고 없음 배지 삭제 ⑥ `#done`을 **교정본 확인(1단계) → 확정 완료(2단계)** 흐름으로 개편. 진행 중 음성으로 라벨을 짧게 정정해 — "한국어 뜻 보기 화살표보다는 번역, 이렇게" — 토글 라벨은 **`번역`**(열면 `번역 닫기`, 활성 코발트)으로 반영했다.
- **① `피드에 올리기` 완전 삭제**: `#feedPostBtn` 버튼·`syncFeedPostBtn()`·클릭 핸들러·`.dgrid`/`.dbtn.feed` UI를 제거했다. `st.social.shared` 저장 구조와 `normSt` 기본값은 그대로 두었고, `justPost()`의 기존 공유 동작도 유지해 오류 없이 동작한다. `?debug=1` QA 상태의 `feedBtn` 조회도 null-safe로 정리.
- **② `쉐도잉 연습` 버튼 정리**: `#shadowBtn`에서 `🔥`와 `#shadowN`(`N문장` 배지)을 제거했다. 단색 라인 헤드폰 SVG(`.hp`, `stroke:currentColor`, 22px) + `쉐도잉 연습`만 남았고, 라임 그라데이션·하드 섀도·58px 높이는 유지. 쉐도잉 시트 헤더 `#shT`의 `🔥`도 빼고 같은 헤드폰 라인 아이콘(18px)으로 맞췄다. 시트 내부(순서 하이라이트·조기 PASS 방지·Repeat 1·🥕 당근밭 담기·속도 스테퍼)는 손대지 않았으며, `renderCake()`의 `#shadowN` 접근은 null-safe(`if(nb)`)다.
- **③ Inter 폰트 분리**: `<head>`에 `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap` 추가. `#revTx`·`#done #tx`·`#done .orig .txbg`·`#done #corrText`·`#cakeRows .cksent`에 `font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif`, `font-weight:500`, `line-height:1.58`, `letter-spacing:-0.01em`을 적용했다. 한글 UI·해석(`.kokop`, `.okrow`, 버튼 등)은 기존 Pretendard/Plus Jakarta를 유지. 원본 탭의 물결 밑줄(`.txbg`)이 글자와 정렬되도록 `#done .orig .txbg`의 글자 크기도 `17px → 15px`로 `#tx`와 맞췄다.
- **④ 번역 토글 (`번역` / `번역 닫기`)**:
  - `#review` `.rvedit` 카드 안(textarea 바로 아래), `#done` 교정본 탭(`#fbMore` 아래), 원본 탭(`#origCard` 아래)에 작은 알약 토글(`.kotrans`, 32px)을 두었다. 기본은 모두 접힘 — 초기 진입에는 영어만 보인다.
  - 열면 회색 `#6B6559`(`rgb(107,101,89)`) 13.5px/1.62 연속 문단(`.kokop`, 번호 없음)이 아래에 펼쳐지고, 다시 누르면 접힌다. `aria-expanded`와 라벨(`번역` ↔ `번역 닫기`)이 함께 바뀐다.
  - 번역 데이터는 기존 기기 번역/AI 번역(`koTranslations`, `origKoLines`)을 그대로 연결했다. 교정본 탭은 `renderFix`/`renderFixAI`/`renderToneFix`에서 교정문이 바뀔 때마다 `renderCorrKo()`로 갱신하고, 원본 탭은 `renderOrigKo()`를 토글 상태에 맞춰 보인다.
  - `#review`에서 번역이 아직 없으면(기기 번역이 문장을 못 살리면) `번역은 피드백 후 함께 볼 수 있어요`를 회색 빈 상태로 보여 준다. `#revTx`를 고치면 열려 있는 번역이 바로 다시 계산된다.
- **⑤ 검토 화면(`#review`) 버튼 단순화**: `#revFb` `AI 코치 피드백 받기 [광고]` → **`피드백 받기`**, `#revPost` `그냥 올리기 [광고 없음]` → **`그냥 올리기`**, `#revAgain` `다시 말하기` 유지. `.adbadge`/`.rvno` 칩을 DOM에서 제거(`adBadges 0`). 내부 광고 게이트(3초 카운트다운 `#fbAdDlg` → `fbUnlockNow`)는 그대로 연결되어, `피드백 받기` → 게이트 → 잠금 해제된 1단계 확정 화면으로 이어진다.
- **⑥ 교정본 확정 → 완료 2단계 흐름 (`#done`)**:
  - **1단계 · 교정본 확인** (`#doneStep1`): `[ 원본 | 교정본 ]` 2탭·날짜 `12월 24일 (목)` 유지. 교정본의 바뀐 부분 `mark.dhl`은 **파란 글자 `#1E4EE8` + 연한 파란 배경 `#E7EEFF` + 아래 파란 밑줄**으로 바꿨다(쉐도잉 시트의 라임 하이라이트는 그대로). 바로 아래 `원본과 달라진 곳 확인`(기존 `고친 곳 자세히 보기`, 기본 닫힘) → `번역` 토글(기본 접힘) → 접히는 `교정본이 마음에 안 들면`(기본 닫힘).
  - **대안 영역(`#altMore`)**: `복사`는 교정본 카드 헤더에 그대로. `직접 수정·붙여넣기 저장`(`#toneEdit`, 기존 `#fixEditDlg`를 "외부에서 받은 문장이나 내가 고친 문장을 붙여넣으면 교정본으로 저장"으로 바꿔 연결 — 저장 시 토스트 `교정본으로 저장했어`) · `한줄 요청으로 다시 피드백`(`#oneReq` 입력 + `요청` 버튼, Enter 제출) · 기존 `더 쉽게`/`더 원어민스럽게` 칩(`#toneRow`)을 이 안에 정리(광고 배지·`수정 후 다시 피드백` 버튼 제거). 메인 화면 버튼은 늘리지 않았다.
  - **한줄 요청 로컬 해석**(`oneReqTransform`): `더 쉽게/쉽게` → `toneEasy`, `친근/원어민/자연스럽게/캐주얼` → `toneNative`, `~ 추가/넣어/언급`은 출근·친구·주말·날씨·음식·운동·여행·가족·카페·영화·음악·쇼핑·공부·책·강아지·고양이 중 주제를 골라 한 문장을 덧붙인다. 결과는 `tone='request'`, `toneReq=memo`로 저장하고 `"좀 더 친근하게" 한줄 요청을 반영했어요 · N곳`처럼 표시한다. 못 알아들으면 `'…' 요청은 못 알아들었어 · 예: 더 친근하게 · 출근 얘기 추가` 토스트로 안내하고 기존 교정본은 건드리지 않는다.
  - **메인 확정 CTA 하나**: `#confirmBtn` **`이 교정본으로 확정하기`**(코발트, 58px). 누르면 `ds.confirmedAt = Date.now()`를 레코드에 저장하고 `persist(ds)`(IndexedDB)로 남긴 뒤 2단계로 전환한다(`confirmedAt`은 새로고침 뒤에도 유지).
  - **2단계 · 확정 완료** (`#doneStep2`): 라임 체크 배지 + **`오늘 고생했어!`** + **`교정본 저장 완료`** + `여기서 끝내도 괜찮아. 한 번 더 말해 보고 싶으면 아래에서 골라.` 카드. 이어서 ① 메인(라임, 헤드폰 라인 아이콘) **`쉐도잉 연습`** ② 보조(화이트, 파란 마이크 아이콘) **`2차 도전 · 힌트만 보고 말하기`** — `#retryBtn`을 `startRetry()`에 그대로 연결하고 `retryHints()`가 확정한 교정본(쉽게/원어민/직접 수정/한줄 요청 포함)의 수정 표현 **2~3개**(예: `Yesterday I went`, `I'm very bored`, `discuss`)를 힌트 메모로 붙인다. 아래 작은 링크 `교정본 다시 수정하기`(1단계로 복귀) · `말하기 카드로 저장` · `끝내기`, 상단 `<` 닫기.
  - **기존 보존**: v215/v216 재피드백 초기 진입 가드(`toneLive`, `loadTake()`의 `clearToneFix` — `toneReq`도 함께 삭제) 그대로. 재진입 시 기본 피드백으로 돌아오는 것 확인. 쉐도잉 시트 내부 기능·원본 편집·기록 저장·당근/연속 로직 무변경.
  - **잠금 게이트**: 미확정 레코드가 오늘 피드백 게이트 대상이면 1단계 확인 UI(`.fvtabs`, `.fhead`, `#fCorr`, `#dpanes`, `#altMore`, `#confirmBar`, 세 번역 토글)를 숨기고 기존 `#fbGate`만 보여 준다. 게이트 문구의 `형광으로`는 `파란색으로`로 맞췄고, 확정된 레코드(`confirmedAt`)는 게이트 대상에서 제외된다.
- **`?debug=1` QA 훅**: `v217State()`(단계·확정 여부·탭·파란 하이라이트 색·번역 토글 상태/색·접힘 영역 라벨·대안 영역·확정 CTA·2단계 버튼/아이콘 색·Inter 스타일·톤/한줄 요청·overflow) · `v217Confirm()` · `v217AgainEdit()` · `v217Ko(kind,open)` · `v217RevKo(open)` · `v217Req(memo)` · `v217Paste(text)` · `v217OpenAlt(open)` · `v217OpenShadow()`/`v217CloseShadow()` · `v217Close()` · `v217Hints()` · `v217Items()` · `v217OpenId(id)`/`v217Persist(id)`. `v201Review` 테스트 세션에 `takes: []`를 추가해 검토→피드백 흐름 검증이 가능하도록 했다(디버그 훅 한정).
- **검증(로컬 + 라이브 Playwright 390×844 · 360×740 DSF3, ?debug=1, 본문 `Yesterday I go to the office and I'm very boring. I discuss about it with my friend. If I had to move tomorrow I would bring.`)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0(두 뷰포트 모두), 가로 넘침 0(`documentElement`·`#done`·`#review`·`#shadowSheet`). **검토 화면** 버튼 `피드백 받기`(58px)/`그냥 올리기`(50px)/`다시 말하기`(38px, bottom 833<844), `#review .adbadge/.rvno` 0, `#revTx` `Inter 500 15px/23.7px`. **번역 토글** 기본 `번역`·숨김 → 열면 `번역 닫기`·회색 `rgb(107,101,89) 13.5px/21.87px` · 번호 없음, 번역 불가 문장은 `번역은 피드백 후 함께 볼 수 있어요`(`.empty`). **1단계** `step=confirm`·`confirmedAt=null`·`#doneStep1` visible, 탭 x 22/197(360: 22/182), 힌트 `파란색 = 바뀐 부분`, `mark.dhl` 3곳(`Yesterday I went`, `I'm very bored`, `discuss`) `color rgb(30,78,232)`·`bg rgb(231,238,255)`·`fw 700`, `#corrText Inter 500 16px/25.28px`, `원본과 달라진 곳 확인`·`교정본이 마음에 안 들면` 모두 닫힘, `번역` 숨김, `#confirmBtn` `이 교정본으로 확정하기` y 688~746(844 안), `#feedPostBtn` 없음·`#shadowN` 없음, 1단계에 쉐도잉 버튼 없음. **원본 탭** 힌트 `녹음 듣고 고쳐`, `번역` 숨김→열면 회색 문단, `#tx`/`#txbg` 둘 다 `Inter 500 15px/23.7px`. **대안 영역** `직접 수정·붙여넣기 저장`+`한줄 요청으로 다시 피드백` 입력(`예: 좀 더 친근하게 · 출근 얘기 추가`)+`요청`, 칩 2개(`더 쉽게`, `더 원어민스럽게`), `altMore` 펼친 상태에서 `#done.scrollTop=190`이면 번역·대안·확정 버튼 모두 화면 안. **흐름** `더 쉽게` → `더 쉽게로 다시 말해 봤어요 · 4곳`(ON/OFF 토스트 `기본 교정본으로 돌아왔어`), `더 원어민스럽게` → `5곳`; 재진입 `v215Reopen` → `tone null` 가드 유지. `좀 더 친근하게` → `"좀 더 친근하게" 한줄 요청을 반영했어요 · 5곳`, `출근 얘기 추가` → 출근 문장 1곳 추가, `ㅁㄴㅇㄹ` → 못 알아들음 안내(변경 없음), 빈 입력 안내. `v217Paste` → `교정본으로 저장했어`·`tone=custom`·`head 내가 고친 문장을 교정본으로 저장했어요 · 3곳`·다이얼로그 닫힘·부제 `…저장했어 · 눌러서 다시 바꾸기`, 재진입 시 기본 복귀. **확정** `v217Confirm()` → `confirmedAt` 저장·`step2` 표시·`#doneStep1` 숨김, `오늘 고생했어!`/`교정본 저장 완료`/`여기서 끝내도 괜찮아…`, `쉐도잉 연습`(라임, `.hp` stroke `rgb(17,24,39)`, `🔥`·`N문장` 없음)과 `2차 도전 · 힌트만 보고 말하기`(화이트, `.mic` stroke `rgb(30,78,232)`), 링크 `교정본 다시 수정하기`·`말하기 카드로 저장`·`끝내기`, 토스트 `교정본 저장 완료!`. `v217OpenShadow()` 헤더 `쉐도잉 연습 ◀ 1.0x ▶`(🔥 없음)·행 3개·`mark.dhl` 3개·가로 넘침 0, `retryHints()` 3개(`Yesterday I went`, `I'm very bored`, `discuss`)·`#retryBtn` `startRetry` 연결. `교정본 다시 수정하기` → 1단계 복귀 후 재확정 가능, 닫고 다시 열기·새로고침 뒤 IndexedDB에서 `confirmedAt` 유지·재진입 시 2단계 표시. **게이트** 잠금 상태에서 `#fbGate`만 보이고 1단계 UI `display:none`·확정 버튼 숨김, `v214UnlockGate()` 뒤 확정 버튼 표시. **전체 흐름** `#review` `피드백 받기` 클릭 → `#fbAdDlg` 카운트다운 → 잠금 해제된 1단계(`step=confirm`, `confirmBtn vis`)·토스트 `교정 피드백이 열렸어!`. **저장소 테스트**: `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11(라이브 재실행도 PASS 11/11).
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 · 360×740 DSF3, 2026-12-24, 앱 커밋 `7ba0486`; GitHub Pages build `built`(7ba0486), 라이브 `sw.js` `tgdaily-v217`, 캐시 `["tgdaily-v217"]`): 로컬과 동일 결과 — 콘솔·페이지·HTTP 4xx/5xx 오류 0, 검토 버튼/배지 0/Inter, 1단계 파란 변경·`번역` 기본 접힘·확정 CTA·`#feedPostBtn` 없음, 2단계 완료 카드·쉐도잉/2차 도전·`교정본 다시 수정하기`·확정 유지, 톤/한줄 요청/붙여넣기 저장, 쉐도잉 시트, 잠금 게이트, 검토→피드백 흐름 모두 통과. 스크린샷(라이브, 1170×2532) `downloads/talkgrow-v73-review-clean.png` · `downloads/talkgrow-v73-done-confirm.png` · `downloads/talkgrow-v73-done-ko-open.png` · `downloads/talkgrow-v73-done-complete.png`.
- `sw.js` `VERSION = 'tgdaily-v217'`.

## v218 (2026-12-24, ⇄ 팝오버 메뉴 · 오늘 내 얘기(자유 말하기) 모드)

- **요청**: 홈 `Today's Topic` 카드는 글자·버튼을 하나도 늘리지 않고 그대로 두고, 기존 `⇄`(질문 바꾸기) 버튼을 누르면 팝오버 메뉴가 뜨게 했다. ① `다른 질문으로 바꾸기`(기존 ⇄ 동작 그대로) ② `오늘 내 얘기 하기`(자유 말하기 모드, 보조 문구 `질문 대신 내 얘기 해도 돼요 · 무료 N회 남음`, N=`max(0, 3 - freeJournalUsed)`). 진행 중 추가 지시로 보조 문구의 뜻(`Today's Topic` 대신 내 얘기 해도 된다)을 우선했고, `오늘 내 얘기 하기`를 누르면 홈 카드 자체가 `오늘 내 얘기` 상태로 완전히 전환되며 녹음·검토·완료 헤더에도 `오늘 내 얘기`가 자연스럽게 보이게 했다.
- **① ⇄ 팝오버 메뉴(`#swapMenu`)**: `#qbtns` 안에 `role="menu"` 팝오버(흰 카드·잉크 2px 테두리·하드 섀도, 폭 `min(304px, 100vw - 44px)`)를 두었다. 항목 1 `다른 질문으로 바꾸기`(⇄ 아이콘, 보조 `오늘의 질문을 새로 뽑아` / 교환 후 `원래 질문으로 되돌리기 · 당근 1개` / 소진 `오늘은 질문 교환을 다 썼어`), 항목 2 `오늘 내 얘기 하기`(라임 마이크 아이콘, 보조 `질문 대신 내 얘기 해도 돼요 · 무료 N회 남음`, N=0이면 `… · 무료 3회 다 씀`). 바깥 탭(`pointerdown` 캡처)·`Esc`·스크롤(캡처) 시 닫히고 `aria-haspopup="menu"`·`aria-expanded`를 갱신한다. 기존 `⇄` 동작은 `doReroll()`로 옮겨 항목 1에서 그대로 실행된다(확인 모달 `#rerollDlg`·당근 1개 되돌리기·다른 질문권 모두 보존). 질문 교환을 다 쓴 날에도 메뉴는 열려야 하므로 `#reroll`은 `disabled` 대신 `.spent`(흐린 스타일)로 바꿨다.
- **② 오늘 내 얘기(자유 말하기) 모드**: `st.today.freeTalk`·`st.today.freeMemo`(당일 한정, `ensureToday`가 초기화)와 `st.freeJournalUsed`(무료 사용 횟수, `normSt` 기본 0). 홈 카드 전환(`renderFreeHome`) — 배지 `#topicLabel`은 다크 알약 `#111827` + 라임 점 `#C4F075` **`오늘 내 얘기`**(`.qtag.free`), 우측 상단 작은 링크 **`질문으로 돌아가기`**(`#freeBack`, ⇄·듣기 버튼 숨김), 질문 `#qq` 대신 제목 **`오늘 하고 싶은 얘기를 / 자유롭게 말해 보세요`**(2줄 고정) + **`메모(선택): 오늘 회사 회의 얘기, 점심 메뉴...`** 입력(`#freeMemo`, 60자, 비워 두고 시작 가능, Enter로 시작), 메인 버튼 라벨 **`내 얘기 시작`**. `DAILY LIFE`(`#cat`)·`미완료`(`#sdState`)·남은 시간(`#sdLeft`)·`같은 질문 멤버 답변 N개 보기`(`#shqChip`)는 `#secDay.freeTalk`에서 숨겨지고 `질문으로 돌아가기`를 누르면 즉시 원상 복구된다(달력의 지난 날을 보거나 다음 날이 되면 자동 해제).
- **③ 녹음 → 검토 → 피드백/확정 루프**: `startFlow()`가 자유 말하기일 때 `cur={qid:null, c:'오늘 내 얘기', q:memo||'오늘 하고 싶은 얘기', memo, topicType:'journal', mode:60}`으로 만들어 기존 25단어 컷·1분/2분·당근·연속·검토(`#review`)·피드백 게이트·교정본 확정 2단계·쉐도잉·2차 도전 루프를 그대로 탄다. 녹음 화면에는 `#sMode` 배지, 검토 헤더에는 `#revMode` 배지(`오늘 내 얘기`), 완료 헤더 `#doneT`는 `오늘 내 얘기`로 바뀌고 `이날의 질문 보기`→`오늘 얘기 메모 보기`, 메모가 있으면 `q`·`memo`로 보존(`오늘 내 얘기 · <메모>`). 달력 날짜 상세(`dayDetail`)·기록 카드·스토리 카드·멤버 미리보기 라벨도 `오늘 내 얘기`로 표시하고, 자유 말하기 기록에는 `질문 듣기`·`같은 질문 멤버 답변`을 붙이지 않는다.
- **④ 무료 3회 카운트·소진 안내**: 자유 말하기 세션이 저장(`commitPending`)될 때 `freeJournalUsed`를 1 올린다(같은 세션의 2차 도전은 `_freeCounted`로 다시 세지 않음). 3회 소진 후 `오늘 내 얘기 하기`를 누르거나 자유 말하기 모드에서 `내 얘기 시작`을 누르면 녹음하지 않고 `#freeLimitDlg` 안내 모달을 띄운다 — 제목 **`무료 3회를 다 썼어요!`**, 본문 `오늘 내 얘기는 무료로 3번까지 말할 수 있어요.` / **`PRO(월 1,990원)에서 무제한으로 말할 수 있어요.`** / `결제는 곧 열려`, 버튼 **`닫기`** + **`오늘 질문으로 말하기`**(질문 모드로 즉시 복귀).
- **보존**: v217의 교정본 확정 2단계·`번역` 토글·Inter 폰트·`피드에 올리기`/`[N문장]`/🔥 제거·검토 화면 정리, 기존 홈 `Today's Topic` 카드(글자·버튼 그대로)와 ⇄ 확인 모달·질문권·되돌리기 동작 모두 그대로다.
- **`?debug=1` QA 훅**: `v218State()` · `v218OpenSwap()`/`v218CloseSwap()` · `v218EscSwap()`/`v218ScrollClose()`/`v218Outside()` · `v218TapOther()`/`v218TapFree()`/`v218TapBack()` · `v218SetUsed(n)` · `v218Memo(v)` · `v218OpenLimit()`/`v218LimitClose()`/`v218LimitGo()` · `v218MarkRestored()` · `v218Again()` · `v218FreePrep(memo)` · `v218Cancel()` · `v218FreeReview(memo)` · `v218FreeCommit()` · `v218CountedTwice()` · `v218Toast()`.
- **검증(로컬 + 라이브 Playwright 390×844 · 360×740 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 4xx/5xx 오류 0(전 시나리오), 가로 넘침 0. **팝오버** `⇄` 클릭 → 메뉴 열림(390: x 55·w 304·r 359 / 360: x 25·w 304·r 329, 보조 문구 한 줄 `질문 대신 내 얘기 해도 돼요 · 무료 3회 남음`), `Esc`·바깥 탭·스크롤 모두 닫힘, 항목 1 → `정말 질문 바꿀래?` 모달 → `운명에 맡기기` → 질문 변경·토스트 정상, 교환 후 보조 `원래 질문으로 되돌리기 · 당근 1개`, 소진 상태 `.spent`에서 탭 시 기존 토스트. **자유 말하기** 전환 → 배지 `오늘 내 얘기`(bg `rgb(17,24,39)`·점 `rgb(196,240,117)`), `질문으로 돌아가기`·제목 2줄(`23.18px`/360 `23px`)·메모 placeholder·`내 얘기 시작`, `DAILY LIFE`/`미완료`/타이머/같은 질문 칩 모두 숨김(catVis·stateVis·leftVis·shqVis·qqVis false, freeBoxVis true) → `질문으로 돌아가기` → 원상 복구(catVis·stateVis·leftVis·shqVis·qqVis true, `말하기 시작`, 메모는 보존). `내 얘기 시작`을 실제 클릭(가짜 마이크) → 녹음 화면 `#sMode` `오늘 내 얘기`·`#sq` 메모 표시, 검토 `#revMode` `오늘 내 얘기`, 저장 후 `#doneT` `오늘 내 얘기`·`오늘 얘기 메모 보기`·`오늘 내 얘기 · 오늘 회사 회의 얘기`·`topicType=journal`·`memo` 보존, `freeJournalUsed` 1(같은 세션 재커밋 1→1), 팝오버 보조 `무료 2회 남음`, 날짜 상세 라벨 `오늘 내 얘기`·질문 듣기/같은 질문 칩 없음. **소진** `freeJournalUsed=3` → 팝오버 보조 `무료 3회 다 씀` → `오늘 내 얘기 하기` → 모달(`무료 3회를 다 썼어요!` / `PRO(월 1,990원)에서 무제한으로 말할 수 있어요.` / `닫기`, `오늘 질문으로 말하기`), `닫기` 닫힘, 자유 말하기 중 `내 얘기 시작`도 같은 모달(녹음 안 됨), `오늘 질문으로 말하기` → 질문 모드 복귀. 일반 질문 흐름 회귀: 녹음 `#sMode` 숨김·검토 `#revMode` 숨김·완료 `Today's Topic`·`이날의 질문 보기`·`원본/교정본` 탭 유지. **저장소 테스트**: `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11(라이브 재실행도 PASS 11/11).
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 · 360×740 DSF3, 2026-12-24, 앱 커밋 `9586953`; GitHub Pages build `built`(9586953), 라이브 `sw.js` `tgdaily-v218`, 캐시 `["tgdaily-v218"]`): 로컬과 동일 결과(전 항목 통과, 오류 0, 넘침 0). 스크린샷(라이브, 1170×2532) `downloads/talkgrow-v74-swap-popover.png` · `downloads/talkgrow-v74-free-talk-card.png` · `downloads/talkgrow-v74-free-talk-limit.png`.
- `sw.js` `VERSION = 'tgdaily-v218'`.

## v219 (2026-12-24, 은진님 음성 — 당근밭 `[캘린더 | 목록]` 날짜별 질문 타임라인 · `#done` `< >` 날짜 이동 · `원본과 달라진 곳 확인` 삭제 · `교정본이 마음에 안 들면` 폴리싱)

- **요청(은진님)**: Begu처럼 날짜별로 어떤 질문에 어떻게 답했는지 쭉 보이는 목록을 이 앱에도 넣어 달라고 해서, 선택 카드에서 **`당근밭 탭 상단 [캘린더 | 목록] 전환 (추천 · 기록 한곳에)`**을 고르셨다. 이어서 음성으로 ① `#done` 1단계의 `원본과 달라진 곳 확인` 버튼은 교정본의 파란 표시와 겹치니 빼 달라, ② `교정본이 마음에 안 들면`(IMG_1035)의 `저장` 외톨이 줄과 `요청` 버튼 비율을 다듬어 달라, ③ 상세 화면에서 좌우 화살표로 날짜별로 넘겨 보게 해 달라는 요청이 왔다.
- **① 당근밭 내 기록 `[ 캘린더 | 목록 ]` (`#secGarden`)**: `#vWords`의 `pagehead` 아래에 2단 알약 전환(`#gseg`, 흰 트랙·2px 잉크 테두리·하드 섀도, 선택 코발트)을 두었다. 처음에는 `캘린더`, 고른 보기는 `st.ui.gardenView`에 저장된다. 기존 당근밭 내용(담은 문장·표현 도감·사전 검색)은 그 아래 그대로 남아 있다.
  - **캘린더 보기**: 홈 달력과 같은 격자·당근·채찍·방패·TODAY 표시를 `buildMonthGrid()`로 공유해 `#gcalGrid(.mcal)`에 그리고 월 요약(`연습 N일 · 말한 시간 · 2분 답변`)을 붙였다. 선택한 날(`gsel`, 기본 오늘)은 `#gcalDay`에 `12월 24일 (목) 기록 N개` 머리 + 그날 기록 행으로 보이며, 기록이 없으면 `오늘은 아직 기록이 없어. 오늘 질문에 1분만 말해 보면 여기에 모여.` / `이날은 기록이 없어.` / `이 달에는 기록이 없어.` 안내. 월 이동(`#gcalPrev`·`#gcalNext`, 다음 달은 오늘 달에서 비활성) 시 그 달의 가장 최근 기록일을 자동 선택한다.
  - **목록 보기**: 기록이 있는 날짜를 **최신순**(같은 날은 ts 내림차순)으로. 각 행(`.grow`)은 **날짜(`12월 24일 (목)`) + 유형 배지 + 그날의 질문 + 한 줄 미리보기 + 우측 `>`**. 유형 배지는 실제 기록 종류로 — `Today's Topic`(코발트), `오늘 내 얘기`(다크+라임 점), `시리얼로그`(라임), `Photo Journal`(크림). 질문은 Today's Topic은 질문, `오늘 내 얘기`는 메모 제목(없으면 `오늘 하고 싶은 얘기`), 시리얼로그는 SeeReal 질문, 포토 저널은 도움 질문. 미리보기는 저장된 AI 교정본(없으면 원본)을 한 줄 말줄임. 기록이 없으면 `아직 기록이 없어` + `오늘 질문으로 말하기` 빈 상태.
  - **행 탭 → `#done` 바로 열기**: `openDone(s,false,null,마지막 시도,{browse:true})`.
- **② `#done` 날짜 줄 `< >` 이동 (`#donePrev`·`#doneNext`)**: 날짜·힌트 줄(`.fhead`)을 `#doneStep1` 밖으로 올려 **1단계·2단계 모두** 보이게 하고, 우측에 원형 버튼 `<`(이전 기록)·`>`(다음 기록)을 두었다(34×34, 흰 바탕·1.5px 잉크·하드 섀도, 끝이면 흐림 `.3`).
  - 기록이 있는 **날짜** 단위로 이동(`recDatesAsc`/`recMainOn`, 한 날에 여러 기록이면 Today's Topic 등 데일리 기록 우선, 없으면 최신 기록)하며 `aria-label`에 이동할 날짜가 들어간다(`이전 기록 · 12월 23일 (수)` / `다음 기록 없음`).
  - **둘러보기 모드(`doneBrowse`)**: 목록·화살표로 열면 확정된 기록도 1단계(교정본 확인)로 열려 답변을 바로 볼 수 있고, `confirmedAt`은 그대로 유지된다. 확정된 기록의 확정 버튼은 라임 `확정된 교정본 · 완료 화면`으로 바뀌어 2단계로 넘어간다. 반대로 목록 밖(저장 완료·지난 기록)에서 다시 열면 v217대로 확정된 기록은 2단계가 보인다.
  - 화면을 옮길 때마다 `loadTake()`가 v215 재피드백 초기 가드(`toneLive=false`, 잔존 tone 제거)를 그대로 돌려, 이전 기록의 `더 쉽게` 결과가 다음 기록에 남지 않는다. 제목(`#doneTLbl`)은 시리얼로그 `시리얼로그`, 포토 저널 `Photo Journal`, 자유 말하기 `오늘 내 얘기`, 나머지 `Today's Topic`으로 기록 종류를 따라간다.
- **③ `원본과 달라진 곳 확인` 아코디언 삭제**: `<details id="fbMore">`(헤드·바뀐 곳 카드 `#fbList`·`코치 자세히 보기`·`AI 코치에게 더 자세히 받기 (복사)`·빈칸 복습 런처)를 1단계에서 통째로 뺐다. 그 안에 있던 한 줄 헤드 메시지는 교정본 카드 안 `.corrnote#corrNote`로 옮겨 — 다시 피드백 결과(`더 원어민스럽게로 다시 말해 봤어요 · 5곳`, `"좋아요" 한줄 요청을 반영했어요 · 1곳`, `내가 고친 문장을 교정본으로 저장했어요 · 4곳`)와 `좋아요! 고칠 곳이 없어요 · <코치 한마디>`, `AI 코치가 고칠 곳을 못 찾았어요 · <칭찬>`만 보여 주고 평소엔 숨는다. `renderCoach`는 `#cBody`가 없어도 원본 탭의 끝나지 않은 문장 물결 밑줄(`paintTx`)은 계속 갱신한다. AI 복사 프롬프트는 `copyAiPrompt()`로 빼 두어 AI 오류 안내의 `복사해서 AI에게 물어보기`가 계속 동작한다.
- **④ `교정본이 마음에 안 들면` 폴리싱 (IMG_1035)**:
  - `직접 수정·붙여넣기 저장` 설명을 **`외부 문장이나 직접 고친 문장 붙여넣기`**로 줄이고 한 줄 고정(`white-space:nowrap` + 말줄임)으로 외톨이 줄을 없앴다(390·360 모두 1줄, 14.8px/14.2px).
  - `한줄 요청으로 다시 피드백` 입력창과 `요청` 버튼을 **둘 다 46px 높이·999px 알약**으로 맞추고 `요청`은 `min-width 62px`(≤360px 56px), `inline-flex` 가운데 정렬·13.5px 900 코발트로 정돈했다.
  - 아래 `바로 고르기` 라벨을 `한줄 요청으로 다시 피드백` 라벨과 같은 12px/900 잉크로 맞추고, `altrow → 한줄 요청 → 바로 고르기` 간격을 13px로 통일, 칩(`더 쉽게`·`더 원어민스럽게`)은 40px 높이·12.5px로 올렸다.
- **`?debug=1` QA 훅**: `v219State()`(보기·세그먼트·달력 셀·그날/목록 행·`#done` 단계·날짜·화살표 비활성/aria·`fbMore` 없음·`.corrnote`·확정 버튼·`altmore` 높이/줄 수/간격/넘침) · `v219GView('cal'|'list')` · `v219GDay(k)` · `v219GMonth(±1)` · `v219GRow(i)` · `v219GRowClick(sel,i)` · `v219Prev()`/`v219Next()` · `v219OpenAlt(open)` · `v219Close()` · `v219Tone(t)` · `v219Empty(on)` · `v219Seed()`(어제~5일 전 기록 5개 — 오늘 내 얘기·시리얼로그·Photo Journal·Today's Topic·메모 없는 오늘 내 얘기).
- **검증(로컬 + 라이브 Playwright 390×844 · 360×740 DSF3, ?debug=1)**: 콘솔·페이지·HTTP 4xx/5xx 오류 **0**, 가로 넘침 **0**(전 시나리오). **당근밭** 처음에 캘린더(`aria-pressed=true`), `calDone 5`, 선택일 `12월 24일 연습함 · 오늘`·그날 행 `Today's Topic` → `v219GDay('2026-12-23')` → `12월 23일 (수) 기록 1개`·`오늘 내 얘기`·질문 `회사에서 있었던 일` → 이전 달 이동 → `2026년 11월`·`이 달에는 기록이 없어.` → 다시 12월 → 최근 기록일 자동 선택. **목록** 탭 클릭 → `12월 24일(목) Today's Topic` · `12월 23일(수) 오늘 내 얘기` · `12월 22일(화) 시리얼로그` · `12월 21일(월) Photo Journal` · `12월 20일(일) Today's Topic` · `12월 19일(토) 오늘 내 얘기` 순, 모든 행 `>`·`rowOverflow 0`, 빈 상태(`v219Empty(true)`) `아직 기록이 없어 … 오늘 질문으로 말하기`. **행 탭 → `#done`** `step=confirm`·`header Today's Topic`·`doneDate 12월 24일 (목)`·`이전 기록 · 12월 23일 (수)` 활성/`다음 기록 없음` 비활성. **화살표** `#donePrev` → `12월 23일 (수)`·`header 오늘 내 얘기`(prev/next 둘 다 활성) → 끝까지 `12/23 → 12/22 시리얼로그 → 12/21 Photo Journal → 12/20 Today's Topic → 12/19 오늘 내 얘기 → 12/17`(prev 비활성) → `#doneNext`로 `12/17 → 12/19 → … → 12/24`(next 비활성). **`원본과 달라진 곳 확인` 제거** `#fbMore` 없음·`summary`에 문구 0, 교정본 파란 표시 3곳 유지, `.corrnote` `더 원어민스럽게로 다시 말해 봤어요 · 5곳`(다시 누르면 숨김·`기본 교정본으로 돌아왔어`), 한 줄 요청 `"좀 더 친근하게" 한줄 요청을 반영했어요 · 1곳`, 붙여넣기 `내가 고친 문장을 교정본으로 저장했어요 · 4곳`, 고칠 곳 없음 `좋아요! 고칠 곳이 없어요 · …`. **확정** `이 교정본으로 확정하기` → 2단계(날짜+화살표 유지, 힌트 숨김)·`confirmedAt` 저장 → 목록/화살표로 다시 열면 1단계 + 라임 `확정된 교정본 · 완료 화면` → 목록 밖 재진입(`v217OpenId`)은 2단계(v217 유지). 화살표 이동 뒤 `corrNote` 숨김(v215 가드). 잠금 게이트(`fb-locked`)에선 `.fhead` 숨김. **폴리싱** 390: 설명 1줄(168px)·입력 258×46·요청 62×46·`border-radius 999px`·라벨 둘 다 12px `rgb(17,24,39)`·칩 40px·간격 13/13·`overflow 0`, 360: 1줄(152px)·입력 234×46·요청 56×46·간격 13/13·`overflow 0`. 검토→피드백 게이트→`#done`→확정→쉐도잉 시트 흐름 정상. **저장소 테스트**: `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` **PASS 11/11**(로컬·라이브).
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 · 360×740 DSF3, 2026-12-24, 앱 커밋 `8db81c3`; GitHub Pages build `built`(8db81c3), 라이브 `sw.js` `tgdaily-v219`): 로컬과 동일 결과(전 항목 통과, 오류 0, 넘침 0). 스크린샷(라이브, 1170×2532) `downloads/talkgrow-v75-garden-list.png` · `downloads/talkgrow-v75-done-arrows.png` · `downloads/talkgrow-v75-rewrite-polish.png`.
- `sw.js` `VERSION = 'tgdaily-v219'`.


## v220 (2026-12-24, 시리얼로그(SeeReal Log) 3→1 통합 — 2모드 제품 구조)

- **요청**: `오늘 내 얘기` + `Photo Journal` + `시리얼로그`를 하나로 합친 **단일 `시리얼로그 (SeeReal Log)`**로 정리하고, 앱의 모든 말하기를 **`Today's Topic`(코발트 `#1E4EE8`) / `시리얼로그`(라임 `#C4F075`) 딱 2개 모드**로 통일했다. 구 명칭 `오늘 내 얘기`·`Photo Journal`은 UI에서 별도 모드 이름으로 남기지 않고(하위 호환 파싱만 유지), v219 기능(당근밭 `[캘린더|목록]`, `#done` `< >`, 교정본 확정 2단계 등)과 원격 클로드 커밋 `01c9e71`은 그대로 보존했다.
- **① 홈 `⇄` 팝오버(`#swapMenu`)**: 항목 1 `다른 질문으로 바꾸기` 그대로, 항목 2를 **`시리얼로그 쓰기`**로 바꾸고 보조 문구를 **`질문 대신 내 하루·사진 말하기 · 무료 N회 남음`**(0회면 `… · 무료 3회 다 씀`)으로 통일(`freeSubCopy`).
- **② 통합 `시리얼로그` 홈 카드(`#freeTalkBox`·`renderFreeHome`)**: 상단 라임 배지 **`● 시리얼로그`**(`.qtag.free` = `#C4F075` + 다크 점), 우측 **`⇄ 질문으로 돌아가기`**, 제목 2줄 **`오늘 내 하루를 / 자유롭게 남겨 보세요`**, **메모(선택)** 입력(`#freeMemo`), **사진 추가(선택)** 1줄 컨트롤(`#srLogAdd`·`#srLogFile` → `shrinkPhoto` → 44px 썸네일 `#srLogPrev` + `×` `#srLogX`, 안 올려도 시작 가능), **길이** 알약 토글 **`30초` / `1분`**(`#srLen`, 기본 `1분`, `st.today.seerLen` 당일 저장), 메인 CTA **`시리얼로그 시작`**. 홈 하단 **`시리얼로그` 배너(`#srEntry`)**는 오늘 시리얼로그 개수(통합 기준)를 보여 주고, 탭하면 피드가 아니라 **같은 통합 `시리얼로그` 모드**로 들어간다(`enterFreeTalk`).
- **③ 녹음 → 검토 → 확정 → `#done` 라벨 통일**: 통합 모드 세션은 `{c:'시리얼로그', topicType:'journal', memo, mode:30|60, photo?(선택)}`으로 저장된다. `#sMode`·`#revMode`·`#doneT`(아이콘도 `assets/rabbit/seereal.png`)·달력 날짜 상세(`dayDetail`·`gardenRow`)·스토리 카드(`drawTalkCard`)·피드/친구 페이지·`histCard` 모두 **`시리얼로그`**로 표시. 사진이 있는 기록은 `#fhead` 아래 `.dph #dphoto`에 깔끔하게 크게 보이고(없으면 숨김), 없으면 완료 화면도 깔끔하다. **30초** 모드는 카운트다운(`시리얼로그 30초 · 시간이 되면 끝나`)·연장 버튼 없음·최소 8단어 컷으로 SeeReal과 비슷하게 동작하고, **1분** 모드는 기존 25단어 컷·1분/2분·피드백 게이트·2차 도전 루프를 그대로 탄다. 무료 3회 소진 모달 `#freeLimitDlg` 문구는 **`시리얼로그는 무료로 3번까지 남길 수 있어요. PRO(월 1,990원)에서 무제한으로 남길 수 있어요.`**
- **④ 당근밭 `[캘린더 | 목록]` 2종 배지 통일**: `isSrLog()`가 `topicType:'journal'`·`kind:'photo'`·`kind:'seereal'`·구 `c` 값(`오늘 내 얘기`/`Photo Journal`/`SeeReal`)을 모두 **`시리얼로그`**로 매핑하고 `recKindOf`는 **`Today's Topic`(코발트) / `시리얼로그`(라임)** 두 가지만 돌려준다. 사진이 있는 기록은 배지 옆 작은 카메라 표시 **1개**(`.gcam`)만 붙는다. 달력 셀 사진 배지(`photoOn`)와 마이의 `시리얼로그 사진` 모아보기도 사진이 있는 모든 기록을 포함한다. `v220Seed()`(=`v219Seed`) 데모 6개: 통합 시리얼로그(사진 없음) · 통합 시리얼로그+사진(30초) · 레거시 Photo Journal · Today's Topic · 레거시 SeeReal · 통합 시리얼로그(메모 없음).
- **보존**: v219의 `[캘린더|목록]`·날짜별 타임라인·`#done < >`·`교정본이 마음에 안 들면` 폴리싱·확정 2단계·v218 무료 3회 카운트/복원 로직 그대로. 구 `Photo Journal` 별도 화면 진입점은 제거(문구도 `시리얼로그`로).
- **`?debug=1` QA 훅**: `v220State()` · `v220Seed()` · `v220TapFree()` · `v220Len(30|60)` · `v220SetPhoto()`/`v220ClearPhoto()` · `v220Banner()` · `v220Cur()` · `v220StartGate()` · `v220ReviewState()` · `v220FreeReview(memo,{mode,photo})` · `v220FreeCommit()` — v218/v219 훅은 그대로.
- **검증(로컬 + 라이브 Playwright 390×844 · 360×740 DSF3, `?debug=1`)**: 콘솔·페이지·HTTP 4xx/5xx 오류 **0**, 가로 넘침 **0**(전 시나리오). **팝오버** `시리얼로그 쓰기` / `질문 대신 내 하루·사진 말하기 · 무료 3회 남음`(0회 `무료 3회 다 씀`) → 카드 `tag 시리얼로그` `rgb(196,240,117)`·제목 2줄(`titleLines 2`, 390 폭 328 / 360 폭 298 넘침 0)·`사진 추가(선택)`·길이 `1분` 기본 → `30초` 토글(`rgb(196,240,117)`, note `10초 생각한 뒤 30초 동안 녹음돼`) → 실제 파일 선택(`assets/seereal/me-ramen.webp`)으로 썸네일 44px + `× 첨부한 사진 빼기`·`사진 바꾸기`, 빼면 원복 → 메모 `퇴근길 카페` → `#freeLimitDlg` 문구 확인 → `시리얼로그 시작` → (마이크 안내 →) 준비 화면 `#sMode 시리얼로그`·사진 미리보기·memo, 녹음 `0:30` 카운트다운·`시리얼로그 30초 · 시간이 되면 끝나`·연장 버튼 숨김 → 검토 `#revMode 시리얼로그`(라임) → 완료 `#doneT 시리얼로그`·아이콘 `assets/rabbit/seereal.png`·첨부 사진 표시(390 폭 354 / 360 폭 324)·`시리얼로그 · 퇴근길 카페`, 사진 없는 60초 기록은 `dph hidden`·`시리얼로그 · 오늘 하루를 자유롭게`, 무료 카운트 0→1→2. **배너 탭**(질문 모드에서) → 같은 통합 카드(`tag 시리얼로그`, `startLabel 시리얼로그 시작`) 진입·피드 아님. **당근밭 목록** 16행(시드 6 + debug 12/17 예시 10) 모두 배지 **2종**(`Today's Topic rgb(30,78,232)` · `시리얼로그 rgb(196,240,117)`), 사진 있는 행만 `.gcam` 1개, `rowOverflow 0`. 구 데이터 매핑: 레거시 Photo Journal → `시리얼로그`+사진, 레거시 SeeReal → `시리얼로그`+사진, Today's Topic → 사진 숨김. 달력 상세·스토리 카드 라벨 `시리얼로그`. **저장소 테스트**: 로컬 `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` **PASS 11/11**.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 · 360×740 DSF3, 2026-12-24, 앱 커밋 `70feaea`; GitHub Pages build `built`(`70feaea`), 라이브 `sw.js` `tgdaily-v220`, 캐시 `["tgdaily-v220"]`): 로컬과 동일 결과(전 항목 통과, 오류 0, 넘침 0). `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` PASS 11/11(라이브). 스크린샷(라이브, 1170×2532) `downloads/talkgrow-v76-seereal-popover.png` · `downloads/talkgrow-v76-seereal-card.png` · `downloads/talkgrow-v76-garden-2modes.png`.
- `sw.js` `VERSION = 'tgdaily-v220'`.


## v221 (2026-12-25, 은진님 음성 + IMG_1046 — `Today's Topic · 자유 주제`(1~2분 · 큰 사진) vs `시리얼로그`(15~30초 스냅) 2기둥 분리)

- **요청(은진님)**: Today's Topic은 최소 1분·최대 2분인데 v220에서 통합한 시리얼로그(원래 15~30초 스냅)와 섞였다며, ① `⇄` 팝오버에 `다른 질문으로 바꾸기` + **`자유 주제`**(Today's Topic을 자유 주제로 쓰기, 사진 1장 선택, 1~2분)를 두고 ② `퇴근길 카페`처럼 적는 메모창은 귀찮으니 빼고 `오늘 하루를 자유롭게` 제목으로 ③ 사진은 `사진 바꾸기` 없이 크게 1장(사진 보면서 말하기) ④ 시리얼로그는 15~30초 순간 기록 그대로 홈 하단 배너로 독립 — 를 요청했다. 이어 캡처 **IMG_1046**: Today's Topic(당근) + 시리얼로그를 함께 한 날, 달력 당근 타일 우측 상단 동그란 배지에 파란 타이머 토끼 썸네일(0:17)이 잘려 들어가던 것을 **항상 공식 `assets/rabbit/seereal.png` 아이콘**으로 고쳐 달라고 했다.
- **① 2기둥 분리(분류·역할)**: `isSeeReal(s)`=`kind==='seereal'`(15~30초 순간 스냅 = **시리얼로그**, 라임), `isFreeTopic(s)`=`topicType==='journal'`·`kind==='photo'`·옛 `c`(오늘 내 얘기/Photo Journal/시리얼로그)(**Today's Topic · 자유 주제**, 코발트). v220 통합 `isSrLog`/`srLogLen` 제거, `modeOf`·`recKindOf`·`dayDetail`·`dayTalk`·`histCard`·`gardenRow`·`mineCard`·`memberData`·`drawTalkCard` 모두 이 둘로 분기. 옛 기록(오늘 내 얘기·Photo Journal·v220 통합 시리얼로그)은 자유 주제로, 옛 SeeReal(`kind:'seereal'`)은 시리얼로그로 그대로 읽힌다.
  - **`⇄` 팝오버(`#swapMenu`)**: 항목 2를 **`자유 주제로 말하기`**로, 보조 문구 `질문 대신 내 하루 · 사진 선택 · 무료 N회 남음`(0회 `… · 무료 3회 다 씀`, `freeSubCopy`).
  - **홈 하단 `시리얼로그` 배너(`#srEntry`)**: v220의 통합 자유 모드 진입을 되돌려 **v219 복원** — `srCount()`/`srUploadedToday()` 기준 부제(`진짜 내 일상을 영어로 짧게 남기는 기록 · 15초부터 30초까지` / `오늘 N스푼 부었어 · 친구 피드에 24시간 · 남은 시간`), 탭하면 `openFeedTab('sr')` → 시리얼로그 전용 화면(피드 탭 `시리얼로그 SeeReal Log`, 안내 `15~30초 영어로 남기는 기록`) → `내 시리얼로그 남기고 열기` → 사진 선택(`#srPick`) → `SeeReal · 오늘의 순간`(`#srPre`) → **15초 카운트다운 + `+15초 더`(최대 30초)**, 8단어 컷. `#clockSub`·`#tCap` 문구도 `시리얼로그 N초`.
- **② `Today's Topic · 자유 주제` 홈 카드 초미니멀 리디자인(`renderFreeHome`)**:
  - **메모 입력창(`#freeMemo`)·길이 토글(`#srLen`) 완전 제거** — `startFlow` 자유 주제 세션은 `{c:'자유 주제', q:'오늘 하루를 자유롭게', topicType:'journal', mode:st.mode(60)}`로 Today's Topic과 똑같이 10초 생각 → 1분 고정, `+1분 더`로 최대 2분, 25단어 컷·당근 1분+1/2분+2·검토·확정·쉐도잉·2차 도전 루프 동일(`tick`의 v220 `shortLog` 30초 분기 제거, `finish`의 자유 주제 8단어 분기 제거).
  - 상단: **`● TODAY'S TOPIC`** 코발트 배지 + 옆에 작은 **`자유 주제`** 연한 알약(`#freeTag`, `.fttag`, `#F3ECE0`), 우측 **`⇄ 질문으로 돌아가기`**(`#freeBack`). 제목 **`오늘 하루를` / `자유롭게 말해 보세요`**(2줄).
  - **사진 1장(선택)**: 사진 없을 때 **`📷 사진 추가 (선택)`** 버튼 1개(`#srLogAdd`, `.freephotoadd`). 사진을 고르면 버튼은 숨고 카드 안에 **폭 꽉 찬 큰 사진**(`#srLogPrev .freephotowrap`, `width 100%`·`max-height 260px`·`object-fit cover`·`border-radius 16px`·2px 잉크 테두리)과 **우측 상단 원형 `×`**(`#srLogX`, 흰 원 30px)만 남는다 — `사진 바꾸기` 텍스트 버튼 없음, `×`로 빼면 다시 `사진 추가 (선택)`.
  - **녹음 화면(`#sph`) 큰 사진**: 자유 주제에 사진이 있으면 `#sq` 제목을 숨기고 상단에 사진을 크게(`width 100%`·`max-height min(260px,34vh)`·`border-radius 20px`·`cover`) 보여 주며 그 아래 타이머 알약(`최소 1분 · 최대 2분` → `1분 달성! 최대 2분까지 가능`), `+1분 더 · 🥕2`, `끝내기`가 그대로 동작. 녹음·검토 헤더 배지 **`Today's Topic · 자유 주제`**(다크 + 라임 점). 메인 CTA **`말하기 시작`**, 안내 `10초 생각한 뒤 자동으로 녹음돼`.
  - 무료 3회 소진 모달(`#freeLimitDlg`): **`자유 주제는 무료로 3번까지 말할 수 있어요. PRO(월 1,990원)에서 무제한으로 말할 수 있어요.`**
- **③ `당근밭` `목록` 탭 & `#done` 라벨**:
  - 목록(`gardenRow`): 자유 주제 기록 = 코발트 **`Today's Topic`** 배지 + 옆에 작은 **`자유 주제`** 태그(`.gsub`) + 사진 있으면 카메라 아이콘 1개(`.gcam`), 제목 **`오늘 하루를 자유롭게`**. 시리얼로그 기록은 라임 **`시리얼로그`** 배지 유지. 질문 기록은 `Today's Topic`만.
  - `#done`(openDone + `#doneTSub`): 헤더 **`Today's Topic`** + 작은 **`자유 주제`** 알약(자유 주제만), 아이콘 `icon-carrot-eq.png`, 접힘 `자유 주제 보기`·`자유 주제 · 오늘 하루를 자유롭게`, 첨부 사진은 `#dph`에 크게(`max-height 260px`, 폭 354/324). 시리얼로그 기록(`kind:'seereal'`)은 `시리얼로그` + `seereal.png` + `시리얼로그 · 오늘의 순간` 유지. 달력 날짜 상세(`dayDetail`)도 `TODAY'S TOPIC` + `자유 주제` 태그 / `시리얼로그` 라임 라벨.
- **④ 달력 시리얼로그 배지 (IMG_1046)**: `buildMonthGrid()`(홈 달력 `#recMonth`·당근밭 `#gcalGrid` 공용)에 `srOn(k)` 추가 — 시리얼로그를 한 날은 당근 타일 우측 상단 18px 원형 배지에 **항상 `assets/rabbit/seereal.png`**(`img.srb`, `object-fit: cover`·흰 바탕·`2px solid #fff` 테두리, `right:-2px;top:-2px`)를 넣는다. `photoOn(k)`는 시리얼로그를 제외한 사진(자유 주제·옛 Photo Journal)만 잡아 썸네일 배지로 남고 aria는 `· 자유 주제 사진`, 시리얼로그 날은 `· 시리얼로그`. 잘린 토끼·타이머 사진 썸네일이 달력 배지에 나오지 않는다.
- **보존**: v220의 당근밭 `[캘린더|목록]`, `#done` `< >` 날짜 이동, `교정본이 마음에 안 들면` 폴리싱, 교정본 확정 2단계·번역 토글·Inter, 잠금 게이트, 무료 3회 카운트, 원격 클로드 커밋 `01c9e71` 그대로.
- **`?debug=1` QA 훅**: `v221State()` · `v221TapFree()` · `v221SetPhoto()`/`v221ClearPhoto()` · `v221Banner()` · `v221Cal()` · `v221Seed()`(어제~5일 전 6개: 자유 주제+사진 · 시리얼로그 15초 · Today's Topic 질문(같은 날) · 자유 주제 · 시리얼로그 30초 · Today's Topic 질문) · `v220FreeReview`는 v221 자유 주제(메모 없음·mode 60)로 갱신.
- **검증(로컬 + 라이브 Playwright 390×844 · 360×740 DSF3, `?debug=1`)**: 콘솔·페이지·HTTP 4xx/5xx 오류 **0**, 가로 넘침 **0**(전 시나리오). **팝오버** `다른 질문으로 바꾸기` / `자유 주제로 말하기` + `질문 대신 내 하루 · 사진 선택 · 무료 3회 남음`(3회 사용 시 `· 무료 3회 다 씀`), 탭 → 소진 모달 `자유 주제는 무료로 3번까지 말할 수 있어요. PRO(월 1,990원)에서 무제한으로 말할 수 있어요.` → 닫고 0회로 돌리면 자유 주제 진입. **자유 주제 카드** TODAY'S TOPIC(코발트 `rgb(30,78,232)`) + `자유 주제` 알약(`rgb(243,236,224)`) + `⇄ 질문으로 돌아가기`, 제목 2줄(`오늘 하루를`/`자유롭게 말해 보세요`), 메모 input 0·길이 토글 0, `사진 추가 (선택)` → 사진 첨부 시 추가 버튼 숨김 · 큰 사진(390 324×260 / 360 294×260, `object-fit cover`, radius 16px) · 우측 상단 `×`(aria `첨부한 사진 빼기`) · `사진 바꾸기` 0 → `×`로 제거 시 원복. **녹음 화면** 사진 크게(390 350×260 / 360 320×252, radius 20px) · 제목 숨김 · 배지 `Today's Topic · 자유 주제` · 타이머 `최소 1분 · 최대 2분` `0:01` · `+1분 더 🥕2` 표시 · 자유 주제 사진 없는 경우 토끼+제목 `오늘 하루를 자유롭게` 정상. **완료** 자유 주제(사진) 커밋 → `c='자유 주제'`·`q='오늘 하루를 자유롭게'`·`topicType=journal`·`mode 60`·`counted` → `#done` 헤더 `Today's Topic 자유 주제`(sub 표시)·`자유 주제 보기`·`자유 주제 · 오늘 하루를 자유롭게`·사진 크게(354×260 / 324×260), 사진 없는 자유 주제는 `#dph` 숨김. **시리얼로그** 배너 탭 → 피드 `시리얼로그 SeeReal Log`(`15~30초`) · 자유 주제 아님 → `내 시리얼로그 남기고 열기` → `#srPick` → `#srPre`(`SeeReal · 오늘의 순간`) → **15초 카운트다운 `시리얼로그 15초`** · `+15초 더` · 프롬프트 표시. **당근밭 목록** 자유 주제 = `Today's Topic` + `자유 주제`(+사진 카메라) 제목 `오늘 하루를 자유롭게`, 시리얼로그 = 라임 `시리얼로그`, 질문 = `Today's Topic`만, `rowOverflow 0`. **달력** 시리얼로그 날 배지 `assets/rabbit/seereal.png`(`img.srb`, 18×18, `object-fit cover`, 흰 배경, 2px 흰 테두리, `right 2 / top -2` 우측 상단) — 홈·당근밭 동일, 자유 주제 사진 날은 썸네일 배지. **저장소 테스트**: 로컬·라이브 `tests/smoke.html` 콘솔 오류 0, `tests/nocert-test.html` **PASS 11/11**.
- **라이브 검증** (`https://kangtokki.github.io/talkgrow-daily/?debug=1`, 390×844 · 360×740 DSF3, 2026-12-25, 앱 커밋 `4b66fd0`; GitHub Pages build `built`(`4b66fd0`), 라이브 `sw.js` `tgdaily-v221`): 로컬과 동일 결과(전 항목 통과, 오류 0, 넘침 0). 스크린샷(라이브, 1170×2532) `downloads/talkgrow-v77-free-photo-card.png` · `downloads/talkgrow-v77-free-photo-speak.png` · `downloads/talkgrow-v77-garden-roles.png` · `downloads/talkgrow-v77-garden-cal-seereal-badge.png`(달력 시리얼로그 배지) · `downloads/talkgrow-v77-home_cal.png`.
- `sw.js` `VERSION = 'tgdaily-v221'`.
