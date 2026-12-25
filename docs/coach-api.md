# coach API: 교정+번역 한 번 · 번역 · 한 줄 요청 재교정

Edge Function `coach`. 코드 `supabase/functions/coach/`, 횟수 표 `supabase/migrations/20261227000000_coach.sql`.
글자와 결과는 서버에 저장하지 않고, 횟수만 남긴다.

## 호출

```
POST https://<프로젝트>.supabase.co/functions/v1/coach
Authorization: Bearer <로그인 세션 access_token (익명 계정도 됨)>
apikey: <config.js supabaseAnonKey>
Content-Type: application/json
```

앱에서는 직접 fetch하지 말고 `ai.js`의 함수를 쓴다(세션·재시도·시간 제한 18초가 들어 있다).

```js
const r = await TGAI.coach('feedback',  { originalText, question, tone });
const r = await TGAI.coach('translate', { originalText });
const r = await TGAI.coach('revise',    { originalText, correctedText, userRequest, tone });
const used = await TGAI.coachToday();   // {translate: 3, revise: 1}
```

CORS 허용 주소: `https://kangtokki.github.io`, `http://localhost:8000`, `capacitor://localhost`, `https://localhost`. 더 필요하면 `EXTRA_ORIGINS` 비밀값에 쉼표로.

## 요청

| 필드 | feedback | translate | revise | 설명 |
| --- | --- | --- | --- | --- |
| `mode` | 필수 | 필수 | 필수 | `'feedback'` · `'translate'` · `'revise'` |
| `originalText` | 필수 | 필수 | 필수 | 말한 원문(받아쓰기). 2500자까지 |
| `correctedText` | | | 필수 | 지금 화면의 교정본 |
| `userRequest` | | | 필수 | 한 줄 요청. 200자까지 (예: `좀 더 친근하게`, `출근 얘기 추가`) |
| `tone` | 선택 | | 선택 | `default` `easy`(더 쉽게) `native`(원어민스럽게) `friendly`(친근하게) `polite`(공손하게) |
| `question` | 선택 | | 선택 | 오늘의 질문 (교정 맥락용) |

## 응답 (200)

```json
{
  "ok": true,
  "mode": "feedback",
  "kind": "free",
  "result": {
    "corrected": "Yesterday I went to work and it was really boring.",
    "changes": [
      { "from": "go", "to": "went", "why": "어제 일이라 과거형이에요." },
      { "from": "I'm very", "to": "it was really", "why": "상황이 지루했다는 뜻이에요." }
    ],
    "diff": [
      { "op": "eq",  "text": "Yesterday I " },
      { "op": "del", "text": "go " },
      { "op": "ins", "text": "went " },
      { "op": "eq",  "text": "to work and " },
      { "op": "del", "text": "I'm very " },
      { "op": "ins", "text": "it was really " },
      { "op": "eq",  "text": "boring." }
    ],
    "translation": "어제 회사에 갔는데 정말 지루했어."
  }
}
```

- `translate`는 `result: { "translation": "..." }`만.
- `revise`는 feedback과 같은 모양 + `"note": "출근길 얘기를 한 문장 더했어요"` (무엇을 바꿨는지 한 줄). `changes`·`diff`는 **원문(originalText) ↔ 새 교정본** 기준.
- `kind`(`free`·`bonus`)는 feedback에만 붙는다.

### 화면에 그리는 법

- **파란 변경 표시**: `diff`에서 `op`가 `eq`·`ins`인 조각을 차례로 이으면 교정본 전체가 된다. `ins`만 파랗게(코발트) 칠한다. `del`은 원문 보기에서 취소선으로 쓰거나 무시한다. 띄어쓰기는 `text` 안에 들어 있어서 그대로 이으면 된다. **글자는 `textContent`로 넣는다.**
- **번역**: `translation`은 번호·줄바꿈 없는 한국어 문단 하나(친근한 반말 구어체). 교정본 아래 잔잔한 회색 한 칸.
- **바뀐 곳 카드**: `changes`의 `from` → `to` + `why`. `from`이 빈 글자면 "추가된 표현"으로.

## 실패

| HTTP | `reason` | 뜻 · 앱에서 |
| --- | --- | --- |
| 400 | `bad_input` `bad_mode` `too_long` `request_too_long` | 입력 확인 (요청은 200자, 원문은 2500자) |
| 401 | `auth` | 세션 만료. `TGAI.coach`가 한 번 새로 받아 다시 보낸다 |
| 403 | `origin` | 허용 안 된 주소 |
| 429 | `limit` | 오늘 횟수를 다 씀 → "내일 다시" |
| 503 | `busy` | 서비스 하루 상한이거나 AI가 바쁨 → 잠시 뒤 |
| 502 | `ai` | 결과가 깨짐 (한 번 다시 시도한 뒤). 횟수는 돌려준다 |
| — | `offline` `timeout` `off` | 앱 쪽: 인터넷 없음 · 18초 넘음 · 서버 설정 없음 |

실패하면 서버가 잡은 횟수를 돌려주므로 차감되지 않는다.

## 횟수

| mode | 횟수 | 기본값 (비밀값으로 바꿈) |
| --- | --- | --- |
| feedback | AI 교정과 **같은 횟수**(`ai_usage`, `correct`와 공유) — 교정+번역이 한 번에 1회 | 무료 `FREE_PER_DAY`=1 · PRO `PRO_PER_DAY`=20, 서비스 하루 `DAILY_CAP`=2000 |
| translate | `coach_usage` 'translate' | 한 사람 하루 `TRANSLATE_PER_DAY`=30 |
| revise | `coach_usage` 'revise' | 한 사람 하루 `REVISE_PER_DAY`=10 |
| translate+revise | 서비스 전체 하루 | `COACH_DAY_CAP`=5000 |

## 배포 (서버 연결할 때)

```bash
supabase db push                       # 20261227000000_coach.sql 포함
supabase functions deploy coach        # ANTHROPIC_API_KEY는 correct와 같은 비밀값을 쓴다
```

API 키는 `supabase secrets`에만 둔다. 앱·GitHub·채팅에 붙이지 않는다.
모델은 `AI_MODEL`(기본 `claude-haiku-5-5`). 요청 한 번 비용은 교정 한 번과 비슷하다(번역은 더 싸다).


## 당근밭 자동 사용 (2026-12-25)

`feedback` 응답에 `usedExpressions: [{id, text}]`가 붙는다. 원문(`originalText`)에 심어 둔 표현이 들어 있어서 이번에 `used`로 바뀐 것들이다(없으면 `[]`). `TGAI.coach('feedback', …)` 결과에도 같은 이름으로 붙는다. 자세한 것은 `docs/expressions-api.md`.

활용형 인정(2026-12-25): feedback은 밭에 심긴 표현을 `<saved_expressions>`로 AI에 함께 보내고, AI가 고른 것 중 서버 활용형 검사(`usesExpression`)를 통과한 것만 used로 올린다. 응답 모양은 그대로(`usedExpressions: [{id, text}]`).
