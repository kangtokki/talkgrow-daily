// TalkyGrow Daily 읽어주기 MP3 만들기 (수정 요청 04 7.1, v81 확장)
// 앱 빌드 도구가 아니라, 운영자가 맥에서 가끔 한 번 돌리는 생성 도구다. 앱은 만들어진 MP3만 재생한다.
//
// 처음 한 번 (Node가 없으면 https://nodejs.org 에서 LTS 설치):
//   cd tools
//   npm install
// 실행 (처음에는 모델 약 90MB를 받느라 몇 분 걸린다):
//   node make-voice.mjs            새 문장만 만든다 (이미 있는 파일은 건너뜀)
//   node make-voice.mjs --sample   목소리 후보 4개(af_heart, af_bella, am_michael, am_fenrir) 샘플을 tools/samples/에 만든다
//   node make-voice.mjs --f af_bella --m am_fenrir --all   다른 목소리로 전부 다시 만든다
//
// 만드는 문장:
//   ① 질문·카드용: questions.js 질문 전체(질문팩, 시즌 이벤트 포함), 사진 저널 도움 질문(PHOTO_PROMPTS), 표현 카드 "표현. 예문", 앱 고정 문구
//      → assets/voice/f|m/<hash>.mp3, assets/voice/index.json {hash: 초}
//   ② 피드·SeeReal·주간 리포트용 (v81): social.js의 멤버 말하기·질문·SeeReal 원본/교정,
//      같은 질문 멤버 답변, 주간 리포트 예시 문장(SAMPLE_SENTENCES의 교정문), SeeReal 질문
//      → assets/voice/social/f|m/<hash>.mp3, assets/voice/social/index.json {hash: 초}
// <hash>는 문장 글자로 만든 짧은 해시라서 질문 순서가 바뀌어도 맞는다. index.html의 vhash()와 같은 계산이어야 한다.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'voice');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const VOICES = { f: opt('f', 'af_heart'), m: opt('m', 'am_michael') };
const ALL = args.includes('--all');
const ONLY = opt('only', ''); // base | social (한 묶음만 만들 때)
const LIMIT = +opt('limit', 0) || Infinity;
// --part 1/2 처럼 나눠 두 프로세스로 동시에 만들 때 (느린 기계에서 시간을 반으로)
const PART = (() => { const m = /^(\d+)\/(\d+)$/.exec(opt('part', '')); return m ? [+m[1], +m[2]] : [1, 1]; })();

// index.html의 vhash()와 똑같아야 한다 (FNV-1a 32bit, 공백 정리 후, 36진수)
export const vhash = (t) => { t = String(t).replace(/\s+/g, ' ').trim(); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };

// 앱 데이터 파일(window.X = ...)을 그대로 읽는다
const load = (f) => { const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx); return ctx.window; };
const Q = load('questions.js'), C = load('cards.js'), S = load('social.js');
// 앱 안에서 sayUS()로 읽는 고정 영어 문구. index.html에서 바꾸면 여기도 바꾼다
const FIXED = ["Hi! I'll read your questions."];
const norm = (t) => String(t).replace(/\s+/g, ' ').trim();
const texts = [...new Set([
  ...Object.values(Q.QUESTIONS || {}).flat(),
  ...Object.values(Q.PACKS || {}).flatMap((p) => p.qs || []),
  ...Object.values(Q.EVENTS || {}).flatMap((p) => p.qs || []),
  ...(Q.PHOTO_PROMPTS || []),
  ...(C.CARDS || []).map((c) => c.en + '. ' + c.ex),
  ...FIXED,
].map(norm).filter(Boolean))];

// ② 피드·SeeReal·주간 리포트 문장 (v81). index.html의 SAMPLE_SENTENCES와 SR_PROMPT를 그대로 옮겨 적는다
const SAMPLE_SENTENCES = [
  'I really like walking along the river after work.',
  'Yesterday I went to the market and bought some fruit.',
  'I want to speak English more confidently.',
  'It was so much fun, and I really enjoyed it.',
];
const SR_PROMPT = 'Right now, what can you see? Describe it and say how you feel.';
const socialTexts = [...new Set([
  SR_PROMPT,
  ...SAMPLE_SENTENCES,
  ...(S.SOCIAL_MEMBERS || []).flatMap((m) => [
    ...(m.seereal ? [m.seereal.text, m.seereal.fix] : []),
    ...(m.entries || []).flatMap((e) => [e.q, e.text, e.fix]),
  ]),
  ...(S.SOCIAL_SHARED || []).flatMap((sq) => [
    sq.q,
    ...Object.values(sq.answers || {}).flatMap((a) => [a.text, a.fix]),
  ]),
].map(norm).filter(Boolean))];

const { KokoroTTS } = await import('kokoro-js');
const { Mp3Encoder } = await import('@breezystack/lamejs');

// Float32 → 64kbps 모노 MP3
function toMp3(samples, rate) {
  const enc = new Mp3Encoder(1, rate, 64), pcm = new Int16Array(samples.length), out = [];
  for (let i = 0; i < samples.length; i++) { const s = Math.max(-1, Math.min(1, samples[i])); pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
  for (let i = 0; i < pcm.length; i += 1152) { const b = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (b.length) out.push(Buffer.from(b)); }
  const e = enc.flush(); if (e.length) out.push(Buffer.from(e));
  return Buffer.concat(out);
}

console.log('모델 불러오는 중 (처음에는 몇 분 걸려요)…');
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: opt('dtype', 'q8'), device: 'cpu' });

if (args.includes('--sample')) {
  const dir = path.join(ROOT, 'tools', 'samples'); fs.mkdirSync(dir, { recursive: true });
  const line = texts[0] || 'How would your close friends describe you in three words?';
  for (const v of ['af_heart', 'af_bella', 'am_michael', 'am_fenrir']) {
    const a = await tts.generate(line, { voice: v });
    fs.writeFileSync(path.join(dir, v + '.mp3'), toMp3(a.audio, a.sampling_rate));
    console.log('샘플', v);
  }
  console.log('tools/samples/ 에서 들어 보고, 고른 목소리로 --f, --m 을 붙여 다시 실행하세요.');
  process.exit(0);
}

// 한 묶음을 만든다. south: 결과 폴더 ('' 이면 assets/voice/f|m, 'social'이면 assets/voice/social/f|m)
async function build(list, sub, label) {
  const dir = sub ? path.join(OUT, sub) : OUT;
  // --part 로 나눠 돌리면 각자 자기 파일에 적고, 끝난 뒤 합친다 (동시에 같은 파일을 쓰면 잃어버린다)
  const idxFile = path.join(dir, PART[1] > 1 ? `index.p${PART[0]}.json` : 'index.json'); // index.p*.json은 합친 뒤 지운다 (커밋하지 않는다)
  const idx = Object.assign({}, ...['index.json', path.basename(idxFile)].map((f) => {
    const q = path.join(dir, f);
    return fs.existsSync(q) && !ALL ? JSON.parse(fs.readFileSync(q, 'utf8')) : {};
  }));
  for (const g of ['f', 'm']) fs.mkdirSync(path.join(dir, g), { recursive: true });
  let made = 0, skip = 0;
  for (const [ti, t] of list.entries()) {
    if (made >= LIMIT) break;
    if (PART[1] > 1 && ti % PART[1] !== PART[0] - 1) continue;
    const h = vhash(t);
    const files = ['f', 'm'].map((g) => path.join(dir, g, h + '.mp3'));
    if (!ALL && idx[h] && files.every((f) => fs.existsSync(f))) { skip++; continue; }
    let secs = 0;
    for (const [g, f] of [['f', files[0]], ['m', files[1]]]) {
      if (!ALL && fs.existsSync(f)) continue; // 한쪽 목소리만 없는 경우 그 목소리만 만든다
      const a = await tts.generate(t, { voice: VOICES[g] });
      fs.writeFileSync(f, toMp3(a.audio, a.sampling_rate));
      secs = Math.max(secs, a.audio.length / a.sampling_rate);
    }
    idx[h] = Math.round(secs * 10) / 10; made++;
    console.log(`[${label}] ${made}. ${t}`);
    if (made % 10 === 0) fs.writeFileSync(idxFile, JSON.stringify(idx));
  }
  fs.writeFileSync(idxFile, JSON.stringify(idx));
  console.log(`[${label}] 새로 만든 문장 ${made}개, 이미 있던 문장 ${skip}개`);
  return made;
}

let total = 0;
if (ONLY !== 'social') total += await build(texts, '', '질문·카드');
if (ONLY !== 'base') total += await build(socialTexts, 'social', '피드·SeeReal·리포트');
console.log(`끝! 새로 만든 문장 ${total}개. 앱을 배포(커밋, push)하면 읽어주기가 이 목소리로 바뀌어요.`);
