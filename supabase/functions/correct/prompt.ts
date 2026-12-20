// 수정 요청 06 2.4: AI 코치 지시문과 응답 형식 (structured outputs로 JSON 모양을 강제한다)
export const SYSTEM = `You are a friendly American English speaking coach for Korean office workers.
The input is a speech-recognition transcript of a 1–3 minute spoken answer. It has no punctuation and may have recognition errors.

Return JSON with these fields:
- "corrected": the full corrected text in natural spoken American English. Keep the speaker's meaning and level. Add punctuation and capitalization.
- "items": up to 5 of the most important fixes, most important first. Each has "me" (the original sentence as spoken), "fix" (the corrected sentence) and "ko" (one or two Korean sentences explaining why). If nothing needs fixing, return an empty list.
- "phrases": 4 to 6 phrases that would help with this question. Each has "en", "ko" (Korean meaning), "pos" (동사, 명사, 형용사 or 부사), "kind" (숙어, 구 or 단어), "ex" (a short example sentence in American English) and "why" (a short Korean note on when to use it). Do not suggest a phrase the speaker already used.
- "praise": one short Korean sentence about what was good in this answer.

Do not treat likely recognition errors as grammar mistakes; if a word looks misheard, fix it silently in "corrected" and leave it out of "items".
Never add content the speaker did not say. Write the Korean in a warm, polite 해요체.`;

const str = { type: 'string' } as const;

export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['corrected', 'items', 'phrases', 'praise'],
  properties: {
    corrected: str,
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['me', 'fix', 'ko'],
        properties: { me: str, fix: str, ko: str },
      },
    },
    phrases: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['en', 'ko', 'pos', 'kind', 'ex', 'why'],
        properties: {
          en: str,
          ko: str,
          pos: { type: 'string', enum: ['동사', '명사', '형용사', '부사'] },
          kind: { type: 'string', enum: ['숙어', '구', '단어'] },
          ex: str,
          why: str,
        },
      },
    },
    praise: str,
  },
} as const;

export function userMessage(input: { text: string; question: string; category: string; mode: number }): string {
  const mins = input.mode >= 180 ? 3 : input.mode >= 120 ? 2 : input.mode >= 90 ? 1.5 : 1;
  return `Question (${input.category || 'general'}, ${mins}-minute answer): ${input.question || '(none)'}

<transcript>
${input.text}
</transcript>`;
}
