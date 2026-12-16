// Claude 호출 한 번. index.ts(서버)와 try_samples.ts(운영자 확인용)가 같이 쓴다
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { Busy, type Input } from './core.ts';
import { SCHEMA, SYSTEM, userMessage } from './prompt.ts';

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
