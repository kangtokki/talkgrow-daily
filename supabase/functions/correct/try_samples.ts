// 운영자 확인용 (수정 요청 06 5장): tests/ai-samples.txt의 답변 5개를 실제 Claude로 교정해 JSON 형식을 확인한다.
// 서버와 같은 지시문·형식·검사를 쓴다. 횟수(ai_usage)는 건드리지 않는다. 1회 약 0.6원.
// 실행 (저장소 맨 위 폴더에서, 키는 이 터미널에만):
//   read -s ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY
//   deno run --config supabase/functions/correct/deno.json --allow-env --allow-net --allow-read supabase/functions/correct/try_samples.ts
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { callClaude } from './ai.ts';
import { validate } from './core.ts';

const model = Deno.env.get('AI_MODEL') ?? 'claude-haiku-5-5';
const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
const text = await Deno.readTextFile(new URL('../../../tests/ai-samples.txt', import.meta.url));
const samples = text.split(/\n---\n/).map((b) => b.trim()).filter((b) => b && !b.startsWith('#'));
let ok = 0;
for (const [i, b] of samples.entries()) {
  const [qLine, ...rest] = b.split('\n');
  const input = { question: qLine.replace(/^Q:\s*/, ''), category: '', mode: 60, text: rest.join(' ').trim() };
  const t0 = Date.now();
  const raw = await callClaude(client, model, 1500, input);
  const r = validate(raw);
  console.log(`\n#${i + 1} ${r ? 'OK' : 'FAIL'} (${Date.now() - t0}ms) ${input.question}`);
  if (!r) { console.log(raw); continue; }
  ok++;
  console.log('교정본:', r.corrected);
  for (const it of r.items) console.log(`  me: ${it.me}\n  →  ${it.fix}\n     ${it.ko}`);
  console.log('추천:', r.phrases.map((p) => `${p.en}(${p.pos}·${p.kind})`).join(', '));
  console.log('칭찬:', r.praise);
}
console.log(`\n${ok}/${samples.length} 통과`);
