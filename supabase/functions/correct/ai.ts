// AI 호출 한 번 (Claude / Gemini). index.ts(서버)와 try_samples.ts(운영자 확인용)가 같이 쓴다
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { Busy, type Input } from './core.ts';
import { SCHEMA, SYSTEM, userMessage } from './prompt.ts';

// Gemini responseSchema는 additionalProperties를 지원하지 않으므로 재귀적으로 제거한다
function toGeminiSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(toGeminiSchema);
  if (!node || typeof node !== 'object') return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
    if (k === 'additionalProperties') continue;
    out[k] = toGeminiSchema(v);
  }
  return out;
}

const GEMINI_SCHEMA = toGeminiSchema(SCHEMA);

// Gemini REST API 호출. 거절·잘림이면 null, 429/503이면 Busy를 던진다
export async function callGemini(apiKey: string, model: string, maxTokens: number, input: Input): Promise<string | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 12_000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ac.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: 'user', parts: [{ text: userMessage(input) }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: maxTokens,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_SCHEMA,
        },
      }),
    });
    if (res.status === 429 || res.status === 503) throw new Busy();
    if (!res.ok) return null;
    const data = await res.json();
    const cand = data?.candidates?.[0];
    if (!cand || cand.finishReason !== 'STOP') return null;
    const parts = Array.isArray(cand.content?.parts) ? cand.content.parts : [];
    const text = parts.map((p: { text?: string }) => (typeof p?.text === 'string' ? p.text : '')).join('');
    return text || null;
  } catch (e) {
    if (e instanceof Busy) throw e;
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// AI가 돌려준 JSON 글자. 거절이나 잘림이면 null, 바쁘면 Busy를 던진다
export async function callClaude(client: Anthropic, model: string, maxTokens: number, input: Input): Promise<string | null> {
  try {
    const msg = await client.messages.create({
      model,
      max_tokens: maxTokens,
      // Claude Haiku 5.5는 temperature를 받지 않는다(400). 짧은 교정이라 effort를 낮춘다
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: 'user', content: userMessage(input) }],
    });
    if (msg.stop_reason !== 'end_turn') return null; // refusal, max_tokens 등
    return msg.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && e.status === 529)) throw new Busy();
    throw e;
  }
}
