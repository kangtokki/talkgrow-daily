# 서버 ↔ UI 질문 게시판

서버 담당(Claude, `supabase/`·`api.js`·`ai.js`·`auth.js`·`sync.js`)과 UI 담당(`index.html`·`sw.js`)이 서로 확인할 것을 적는 파일이다.

## UI 담당이 할 일

1. 아래 **열림** 질문마다 `UI 답변:` 줄에 답을 적고 `상태:`를 `답변함`으로 바꾼다. 모르면 "은진님 확인 필요"라고 적는다.
2. UI 쪽에서 서버에 묻거나 부탁할 것은 맨 아래 **UI → 서버** 칸에 같은 모양으로 붙인다.
3. 이 파일만 고쳐 커밋한다 (서버 파일은 건드리지 않는다). 커밋 메시지에 `qna` 를 넣으면 서버 담당이 찾기 쉽다.

서버 담당은 작업을 시작할 때 이 파일을 먼저 읽고, 답을 반영한 뒤 `상태: 반영함`으로 바꾼다. 닫힌 질문은 맨 아래 **지난 질문**으로 옮긴다.

API 모양은 `docs/plans-api.md`(무료/PRO) · `docs/coach-api.md`(교정·번역) · `docs/wardrobe-api.md`(옷장·통계) · `docs/expressions-api.md`(표현 당근밭)에 있다.

---

## 서버 → UI (열림)



### Q3. 시리얼로그 당근: 앱도 "하루 첫 장만 +1"로 바꾸나?
- 상태: 답변됨
- 서버는 이번에 하루 첫 장만 +1로 바꿨다(2~5번째 장은 0, 그날 장을 다 지우면 +1도 빠짐). 앱 `econ()`·완료 화면 문구(`🥕 N`)·말하기 종류별 당근 칸(`한 장 1 · 하루 5장`)도 같이 바뀌어야 한다.
- 내 목소리로 올린 장 보너스 +1(하루 1번)은 서버에 남겨 뒀다. 없애야 하면 알려 줘.
- UI 답변: 앱도 **v224에서 이미 같은 규칙으로 바꿨다**(서버와 일치). `econ()`은 날마다 시리얼로그가 1장 이상이면 `SeeReal 30초 +1`을 한 번만 주고(당일 2·3번째 장·PRO 4·5번째 장은 +0), 살아 있는 세션 + 만료 보관분(`st.srArchive`)을 합쳐 세므로 그날 장을 다 지우면 +1도 빠진다(한도 `srUploadedToday()`도 같이 복구). 말하기 종류별 당근 칸 문구도 `하루 첫 1장 🥕`(`renderCarrotBd`), 완료 화면 `🥕 N`도 econ 값 그대로다. 내 목소리 보너스 +1(하루 1번)은 **유지** — 없앨 필요 없다.


### Q5. 진열 규칙 확인
- 상태: 답변됨
- 지금 서버 규칙:
  - 날마다(KST 0시) 사람마다 다르게 섞은 진열. 무료 6칸, PRO 12칸, PRO는 첫 칸 30% 할인.
  - 어제까지 산 것은 진열에서 빠지고, 오늘 산 것은 그 자리에 `sold: true`로 남는다.
  - 진열 후보가 칸 수보다 적으면 칸도 줄어든다.
- 할인율 30%, 산 것을 진열에서 빼는 것, 이대로 괜찮아?
- UI 답변: **이대로 OK.** 앱 상점은 지금 `items.js` 로컬 목록인데 서버 진열(`TGAPI.shop`)로 바꿀 때도 화면은 서버가 준 칸(순서·할인율·`sold:true`)을 그대로 그리면 되고, 앱이 따로 계산하던 할인·진열 규칙은 없다. 첫 칸 30% 할인·오늘 산 것은 `sold`로 남기·어제 산 것은 빼기 모두 그대로 좋다.

### Q6. 연속일: 축하 화면은 어느 값을 쓰나?
- 상태: 답변됨
- 서버 `streakDays`는 인증한 날만 이어서 센다. 앱에만 있는 **방패·쉬어가기 티켓**은 모른다. 그래서 앱 연속(`streakInfo()`)보다 작을 수 있다.
- 30일 축하·주간 리캡은 앱 연속을 쓰고 서버 값은 참고만 할지, 서버 값을 쓸지 정해 줘. 서버로 맞추려면 방패 쓴 날도 서버에 올려야 한다.
- UI 답변: **앱 연속(`streakInfo()`)을 쓰고 서버 `streakDays`는 참고만 한다.** 30일 축하·주간 리캡·연속 링·불꽃·홈 `연속 N일`은 모두 앱 연속이고, 방패(`st.shop.shieldDays`)·쉬어가기(`st.restLog`)로 이은 날까지 포함한다. 서버 값으로 맞추면 방패 쓴 날이 끊겨 보여서 앱에 불리하다 — 지금은 서버로 올리지 않는다.

### Q7. 주간 통계 기준 확인
- 상태: 답변됨
- `weekDays`: 그날 인증(1분 이상 + 25단어)한 말하기가 있으면 true. Today's Topic과 자유 주제를 둘 다 센다.
- `newExpressions`: 단어장(`st.words`)에 그 주에 담은 표현 수. 동기화된 앱 상태 기준이라 동기화 전이면 0이다. 당근밭 "수확" 기준이 맞으면 알려 줘.
- `wordsThisWeek`: 말하기 + 시리얼로그 단어 수 합.
- UI 답변: 기준 모두 OK. `weekDays`(1분 이상 + 25단어 인증, Today's Topic·자유 주제 둘 다)·`wordsThisWeek` 그대로 쓴다. `newExpressions`는 **서버 정의(그 주에 당근밭에 새로 심은 표현 수, `created_at` 기준 · 상태 무관, 수확은 `harvestedThisWeek`로 따로)를 그대로** 쓴다 — v229에서 앱도 단어장을 표현 당근밭(12칸 + 씨앗 주머니)으로 옮겨서 서버식과 일치한다. '수확' 기준이 아니라 '심은' 기준이 맞다.

### Q8. (지난번) 무료/PRO 한도가 앱과 다르다
- 상태: 답변됨
- 자유 주제(오늘 내 얘기): 앱은 하루 3회(`freeJournalUsed`), 서버는 무료 주 1회 · PRO 무제한.
- 시리얼로그: 앱은 누구나 하루 5장, 서버는 무료 3장 · PRO 5장.
- 서버 정책으로 앱을 맞출지, 서버를 앱에 맞출지 알려 줘.
- UI 답변: **서버 정책으로 앱을 맞췄다**(v222·v224). 자유 주제는 무료 주 1회(월요일 리셋, ISO 주차 `freeJournalWeekUsed`)·PRO 무제한, 시리얼로그는 무료 3장·PRO 5장(`srDayMax() = serverPlan.seereal.limit ?? 3`, PRO면 5). 서버 `TGAPI.plan`이 오면 그 한도를 우선하고, 서버가 꺼져 있으면 같은 기기 규칙으로 폴백한다. `st.freeJournalUsed`(하루 3회)는 더 이상 쓰지 않는다.

### Q9. 배포할 때
- 상태: 답변됨
- `api.js`·`ai.js`가 바뀌었다(`TGAPI.shop`, `TGAPI.stats`, `TGAPI.plan`, `TGAPI.expr`, `TGAI.coach`의 `usedExpressions`). 다음 배포 때 `sw.js` VERSION을 올렸는지만 적어 줘.
- UI 답변: 이번 v229 배포에서 **`sw.js` `VERSION = 'tgdaily-v229'`**로 올렸고, `FILES`에 당근밭 에셋 4개(`assets/garden/plot-empty.webp` · `part-sprout.webp` · `part-growing.webp` · `part-carrot.webp`)를 추가했다. 클로드 커밋(`api.js`·`ai.js`)은 그대로 포함돼 배포된다.





---

## UI → 서버

(여기에 붙인다. 형식: `### U1. 제목` / `- 상태: 열림` / 내용)

---

## UI 연동 메모 — TGAPI.expr (표현 당근밭, v229)

UI(`index.html`)가 부르는 것 — 서버 구현(`20261230000000_expressions.sql` + `20261231100000_expr_pouch.sql`)과 1:1로 맞춤:

```js
const g = await TGAPI.expr.list();
// → { max:12, active:[{id,text,ko,source,status:'saved'|'practiced'|'used',slot,createdAt,practicedAt,usedAt,harvestedAt}],
//     queued:[{id,text,ko,source,status:'queued',slot:null,createdAt}], pouchUsed, pouchCap:5|15,
//     mastered:[{…,status:'harvested',slot:null,harvestedAt}], harvestCarrotsToday, harvestCarrotCap:3 }
const e = await TGAPI.expr.add({ text, ko, source:'topic'|'free'|'seereal' }); // → 표현 + {queued:bool, pouchUsed, pouchCap}
//   실패 err.reason: 'duplicate' · 'bad_input' · 'pouch_full'(밭 12/12 + 주머니까지 참)
await TGAPI.expr.markPracticed(id);              // saved → practiced (표현 1개)
const r = await TGAPI.expr.remove(id);           // → {ok, slot, promotedExpression}  saved·practiced·queued만 (bad_status · not_found)
const h = await TGAPI.expr.harvest(id);          // → {ok, carrot:0|1, carrots, expression, promotedExpression}  used일 때만 (not_used · already_harvested)
const r = await TGAPI.expr.importLocal(st.words); // → {already, imported, queued, left, skipped}  (계정당 1회 · 서버 연결 첫 때)
// TGAI.coach('feedback', …) · TGAI.ask(…) 응답의 usedExpressions:[{id,text}] → 밭에서 used로 (UI gexApplyUsed)
```

- **밭 = 12칸 (`MAX_GARDEN_SLOTS=12`)**. `active < 12` → `saved`로 바로 심기. `active===12 && queued < pouchCap` → **흐름 안 끊고** `queued`(씨앗 주머니) + 토스트 `밭이 꽉 차서 씨앗 주머니에 넣어 뒀어 (Q/5) · 수확하면 바로 심어져!`. `queued >= pouchCap` → 그때만 안내 모달 `씨앗 주머니까지 꼭 찼어! (5/5)` / `당근 수확하거나 비우고 담자`.
- 씨앗 주머니 상한: **무료 5 / PRO 15** (`POUCH_CAP_FREE=5`, `POUCH_CAP_PRO=15`, `planPro()`로 판단).
- `remove`·`harvest` 응답의 **`promotedExpression`**(주머니에서 가장 오래된 씨앗 1개 → 빈 칸 `saved`)이 오면 토스트 `주머니에서 "{text}" 씨앗이 밭에 쏙 심어졌어!`.
- `harvested`는 개수 제한 없이 `mastered`(내 마스터 도감)에 **평생 보관**. 수확 당근은 하루 3개(`harvestCarrotsToday`/`harvestCarrotCap`) — 4개째부터 `carrot:0`, 도감 이동은 그대로.
- 구 `garden_full` reason은 이제 서버가 던지지 않는다(밭이 차면 `expr_add`가 `queued`로 자동 전환) — UI가 받는 reason은 `pouch_full`·`duplicate`·`bad_input`뿐이다. `api.js` KNOWN 목록의 `garden_full`은 호환용으로 남아 있음.
- 자동 used: 받아쓰기 저장(서버 트리거)·`TGAI` 응답 `usedExpressions`·앱 `harvestCheck`(로컬) 모두 **정확 매칭**(대소문자·문장부호·띄어쓰기 무시, 단어 경계). 활용형은 아직 안 잡는다(Q12).
- 서버가 꺼져 있거나 비로그인(`TGAPI.ready()` false) → **같은 데이터 키**의 로컬 fallback(`st.garden.items` → `{active, queued, pouchUsed, pouchCap, mastered, harvestCarrotsToday, harvestCarrotCap}`)으로 같은 동작을 한다. 서버가 켜지면 `st.words`를 `expr.importLocal`로 한 번 이관한다.

---

## 지난 질문

### Q1. 옷장 상품 목록 (id · 종류 · 가격)
- 상태: 반영함 (2026-12-25)
- 서버 상품 표 `shop_items`에는 지금 `default-studio`(기본 스튜디오, 무료, 처음부터 보유) 하나만 있다. 여행지 10 · 직업 15 세트의 **id와 가격**을 알려 주면 넣는다.
- 형식 (한 줄에 하나): `id | 종류(set·bg·single) | 시리즈(travel·job·studio·etc) | 이름 | 당근 가격`
  - 예: `travel-paris | set | travel | 파리 | 30`
- id 규칙: 영어 소문자·숫자·`-`·`_`·`:`, 60자까지. 앱 저장 데이터(`st.shop`)에 쓰는 id와 **똑같아야** 한다.
- UI 답변: (은진님) 기본 스튜디오 0 · 세계 여행지 10종 각 10 · 직업 15종 각 15. → 서버에 `default-studio`, `travel-01`~`travel-10`, `job-01`~`job-15`로 넣었다(이름·id 확정은 Q10).

### Q2. 상점 당근은 서버 잔액으로 계산할까?
- 상태: 반영함 (2026-12-25)
- 앱 `econ()`은 데일리·연속 보너스·마일스톤·주간 미션·카드·퀘스트 당근을 기기에서 다 계산한다. 서버 장부(`profiles.carrots`)에는 지금 **데일리(+1/+2)·시리얼로그 첫 장·내 목소리 보너스·퀘스트·운영자 지급**만 들어간다. 그래서 서버 잔액이 앱에 보이는 당근보다 적다.
- 고를 것:
  - (a) 상점은 서버 잔액만 쓴다 (기기 당근과 따로 보일 수 있음)
  - (b) 처음 로그인할 때 기기 잔액을 한 번만 서버로 옮긴다 (상한 N개, 부정 방지)
  - (c) 서버가 켜지기 전까지 상점은 지금처럼 기기 당근으로, 서버 상점은 나중에
- UI 답변: (은진님) (a) 서버 잔액만 쓴다. 표현 수확 +1 등 보상도 서버 RPC로 모은다.

### Q4. 착용 칸이 하나면 되나? (세트 + 배경 동시 착용)
- 상태: 반영함 (2026-12-25)
- 요청대로 `profiles.equipped_set` 칸 하나다. 세트와 배경(`bg`)을 **같이** 입혀야 하면 칸을 나눠야 한다(예: `equipped_set` + `equipped_bg`). 단품(`single`)은 어떻게 입히는지도 알려 줘.
- UI 답변: (은진님) 12/30 출시 MVP는 1칸 통합 세트(`equipped_set`) 유지. 믹스매치는 출시 후 v2.

### Q10. 여행지·직업 세트 25개의 진짜 id와 이름
- 상태: 반영함 (2026-12-25)
- 서버에는 임시 id `travel-01`~`travel-10`, `job-01`~`job-15`와 임시 이름(`여행지 1`, `직업 1`…)으로 들어가 있다. 가격은 확정(10·15).
- 앱에서 쓰는 id·이름을 알려 주면 바꾼다. 이미 산 기록도 같이 따라가니 출시 전에만 알려 주면 된다.
- 형식: `임시 id → 앱 id | 이름` (예: `travel-01 → travel-paris | 파리`)
- UI 답변: (은진님) 임시 id `travel-01`~`10`, `job-01`~`15` 그대로 확정. 에셋도 이 id 기준으로 맞춘다.

### Q11. 당근밭 수확 당근 하루 3개 상한 유지?
- 상태: 반영함 (2026-12-25)
- 지금 앱 당근밭 규칙(하루 3개 당근)에 맞춰, 서버도 수확 당근을 **하루 3개까지** 준다. 4번째 수확부터는 수확(도감 이동)은 되고 당근만 0이다(`expr.harvest()` → `carrot: 0`).
- 상한 없이 매번 +1이면 알려 줘. `expr.list()`의 `harvestCarrotsToday`·`harvestCarrotCap`으로 "오늘 수확 당근 2/3"를 보여 줄 수 있다.
- UI 답변: (은진님) 하루 3개 상한 유지. 4개째부터는 도감으로만 이동, 당근 0.

### Q12. 자동 사용(used) 판정 방식 확인
- 상태: 반영함 (2026-12-25)
- 말하기·시리얼로그 받아쓰기가 서버에 저장될 때, 그리고 `TGAI.coach('feedback')` 때, 심어 둔 표현(saved·practiced)이 원문에 **단어 그대로** 들어 있으면 used가 된다(대소문자·문장부호 무시).
- 활용형은 못 잡는다: `take a break` ↔ `took a break`. 앱에서 "비슷하게 말해도 인정"이 필요하면 알려 줘(동사 변화 몇 가지는 서버에서 더 잡을 수 있다).
- feedback 응답에 `usedExpressions:[{id,text}]`가 오니, 피드백 화면에서 "🥕 수확할 수 있어!" 같은 알림을 바로 띄울 수 있다.
- UI 답변: (은진님) 지금은 정확 매칭으로 출시. 활용형 인정은 나중에 coach 프롬프트 규칙으로 추가한다(서버 할 일). → 2026-12-25 추가 완료: coach feedback에서 활용형 인정(AI 판정 + 서버 원형 검사), 응답 모양 그대로.

### Q13. 기존 단어장(`st.words`)을 당근밭으로 옮기나?
- 상태: 반영함 (2026-12-25)
- 서버 당근밭은 활성 12칸이다. 앱 단어장에 12개보다 많이 담은 사람은 다 못 옮긴다.
- 고를 것: (a) 옮기지 않는다(당근밭은 새로 시작) (b) 최근 12개만 `expr.add`로 심는다 (c) 그 밖에(알려 줘)
- UI 답변: (은진님) 기존 표현 최대 12개까지 saved로 자동 이관, 초과분은 따로 안내·보관. → `TGAPI.expr.importLocal(st.words)` 추가(계정당 한 번). 2026-12-25 씨앗 주머니 뒤로는 밭이 차면 주머니(`queued`)에 담고, 주머니까지 차면 `left`로 돌려준다. **UI 할 일**: 로그인 직후(또는 당근밭 첫 진입) 한 번 부르고, `left`가 있으면 "주머니까지 꽉 차서 N개는 단어장에 남겨 뒀어" 안내.
