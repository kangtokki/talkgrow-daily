# UI 연결 메모: 서버 기능을 화면에 붙이는 법 (2026-12-21)

서버 쪽 코드(`supabase/`, `api.js`)는 끝났고 테스트도 통과했다. 이 문서는 index.html을 고치는 에이전트가 화면에 붙일 때 쓴다.
서버가 아직 연결 전(`config.js` 비어 있음)이라 아래 함수는 모두 `TGAPI.ready()`가 false다. 꺼져 있을 때 화면이 지금과 똑같이 돌아야 한다.

## 1. 아이폰 서버 받아쓰기 (가장 먼저)

멤버 대부분이 아이폰이다. Safari의 `webkitSpeechRecognition`은 MediaRecorder와 같이 돌면 자주 비거나 첫 문장에서 끊긴다.
그러면 25단어 기준(v199)에 걸려 인증·교정·당근밭 수확이 모두 막힌다.

**붙일 자리**: `finish()`에서 `cur._pending = {blob, mime, secs, text, segments, …}`를 만든 직후, `openTranscriptReview(cur)`(또는 짧은 발화 안내 `openNoSpeech`) 전에.

```js
// 브라우저 받아쓰기가 비었거나 짧으면(데일리 25단어·SeeReal 8단어 미만) 서버로 한 번 더 받아쓴다
const need = cur.kind === 'seereal' ? 8 : 25;
const words = (text.match(/[A-Za-z']+/g) || []).length;
if (words < need && blob && blob.size && window.TGAPI && TGAPI.stt.ready()) {
  showSttBusy();   // #review 안에 "받아쓰는 중…" 한 줄 (최대 35초, 취소 버튼이면 직접 입력)
  try {
    const r = await TGAPI.stt.transcribe(blob, { secs, question: cur.q });
    if ((r.text.match(/[A-Za-z']+/g) || []).length > words) {
      text = r.text; segments = r.segments; cur._pending.text = text; cur._pending.segments = segments;
      cur._pending.stt = r.model;   // 선택: 어디서 받아썼는지
    }
  } catch (e) { /* e.reason: limit(오늘 20분 다 씀) month busy offline timeout … → 지금처럼 직접 입력 안내 */ }
  hideSttBusy();
}
```

- 25단어 판정(`noCert`, `조금만 더!` 모달)은 서버 결과를 넣은 **뒤에** 다시 계산한다. 지금은 녹음 직후 바로 판정하므로 순서를 바꿔야 한다.
- 서버도 같은 기준이다(`20261226400000_cert25.sql`: 1분 이상 + 25단어, 한글 어절은 한 단어로 셈).
- 아이폰이면 처음부터 서버를 쓰는 편이 낫다(`/iPhone|iPad/.test(navigator.userAgent)`일 때 `need = Infinity`처럼). 하루 20분 한도라 1분 말하기 20번까지 된다.
- `e.reason === 'limit'`이면 한 줄: "오늘 서버 받아쓰기를 다 썼어. 받아쓴 내용을 직접 적어 줘".
- SeeReal 15~30초도 같은 방식.
- 녹음 형식: 지금 `['audio/webm;codecs=opus','audio/mp4','audio/webm']` 순서 그대로 괜찮다(서버가 webm·mp4·m4a·ogg·wav를 받는다). 상한 6MB.
- 개인정보 처리방침 `privacy.html` 3장에 이미 넣었다.

## 2. 신고·차단 (앱스토어 심사 필수)

남이 올린 글·사진이 보이는 곳마다 `⋯` 메뉴를 둔다: 피드 카드(`feedCard`), 같은 질문 답변, 시리얼로그 플레이어(`#srPlayer`)·뷰어(`#srView`), 친구 영어 페이지(`#memPage`), 길드 카드.

```js
TGAPI.safety.report(kind, id, reason, note)  // kind: 'talk'|'seereal'|'profile'|'guild', id는 서버 행 id(프로필은 user id)
// reason: spam abuse sexual hate privacy self_harm other → 화면 문구: 스팸·광고 / 욕설·괴롭힘 / 성적인 내용 / 혐오 / 개인정보 노출 / 자해·위험 / 기타
// 결과 {reported, hidden}. 실패 reason: report_limit(하루 20건) own not_found auth
TGAPI.safety.block(userId, true|false)
TGAPI.safety.blocks()                        // [{userId, nickname, at}] → 마이 → 설정 "차단한 멤버"에서 풀기
```

- 신고 직후: "신고했어. 운영자가 24시간 안에 확인할게" + "이 멤버도 차단할까?" 두 번째 질문. 신고한 글은 내 화면에서 바로 뺀다.
- 차단하면 서버가 서로의 글·시리얼로그·프로필·반응·뱃지를 안 주고 콕도 막는다. 화면은 다시 불러오기만 하면 된다.
- 예시 데이터(`social.js`) 멤버에게도 메뉴는 보이게 두고, 서버가 꺼져 있으면 기기에서 숨기기만(`st.social.hidden` 같은 새 필드, `normSt()` 기본값).

## 3. 다른 멤버 기록 (서버를 켤 때 `social.js` 대신)

| 화면 | 함수 |
| --- | --- |
| 데일리 퀘스트 그날 질문 답변 | `TGAPI.talks.feed({day, qid, question})` |
| 같은 질문 답변 | `TGAPI.talks.sameQuestion(qid)` |
| 시리얼로그 그리드 | `TGAPI.seereal.feed({scope:'all'|'group'})` |
| 스터디 보드 | `TGAPI.challenge.board()` |
| 친구 영어 페이지 | `TGAPI.social.member(userId)` → `{nickname, motto, current, best, total, monthDays, srAlive}` |
| 수료 뱃지 | `TGAPI.social.badges(userId)` |
| 👏/🔥 | `TGAPI.social.react(kind, id, 'clap'|'fire', on)`, 여러 개는 `TGAPI.social.reactions(kind, ids)` |

## 4. 녹음 업로드

- `TGAPI.talks.save(s)`는 응답만 끊겼던 재시도에서 같은 녹음을 다시 올리지 않는다. 2차 도전처럼 테이크가 바뀌면 `TGAPI.talks.save(s, {force:true})`.

## 5. 약관 · 내 데이터 (auth.js에 이미 들어 있음)

- 로그인 화면에 `만 14세 이상이고 이용약관과 개인정보 처리방침에 동의해요` 체크가 있다. 체크해야 Apple/Google 버튼이 눌린다. 이미 로그인한 사람은 다음에 앱을 열 때 동의 화면이 한 번 뜬다(`TGAUTH.terms`).
- 계정 시트(`TGAUTH.openSheet()`)에 `내 데이터 내려받기`(`TGAUTH.exportData()`)와 이용약관·개인정보 처리방침 링크가 있다.
- 화면에 붙일 것: 마이 → 설정에 `이용약관` 줄(`terms.html`, 개인정보 처리방침 줄 옆). `sw.js` `FILES`에 `./terms.html`.

## 6. sw.js

api.js가 바뀌었으니 다음 배포 때 `sw.js` `VERSION`을 올린다(그래야 설치된 폰에 반영된다).
