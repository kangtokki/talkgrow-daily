// Claude 호출 한 번 (coach). 거절·잘림이면 null, 바쁘면 Busy
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { Busy } from '../correct/core.ts';
import { SCHEMA, SYSTEM, userMessage, type Input } from './prompt.ts';

export async function callCoach(client: Anthropic, model: string, maxTokens: number, input: Input): Promise<string | null> {
  try {
    const msg = await client.messages.create({
      model,
      max_tokens: maxTokens,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA[input.mode] } },
      system: SYSTEM[input.mode],
      messages: [{ role: 'user', content: userMessage(input) }],
    });
    if (msg.stop_reason !== 'end_turn') return null;
    return msg.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && e.status === 529)) throw new Busy();
    throw e;
  }
}
