// 주간 백업 ②: Supabase Storage 파일을 모두 내려받는다 (.github/workflows/backup.yml이 부른다).
// 사용: SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node tools/backup-storage.mjs <받을 폴더>
// 빼는 버킷: tts-cache (읽어주기 음성은 다시 만들 수 있어서). SKIP_BUCKETS=a,b 로 더 뺄 수 있다.
// 의존성 없음 (Node 18+ fetch). 키는 환경변수로만 받고 화면에 찍지 않는다.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, normalize } from 'node:path';

const URL0 = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const OUT = process.argv[2];
const SKIP = new Set(['tts-cache', ...(process.env.SKIP_BUCKETS || '').split(',').map((s) => s.trim()).filter(Boolean)]);
if (!URL0 || !KEY || !OUT) { console.error('SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, 받을 폴더가 필요해요'); process.exit(2); }

const H = { Authorization: `Bearer ${KEY}`, apikey: KEY };
async function api(path, init = {}) {
  for (let i = 0; ; i++) {
    const r = await fetch(URL0 + '/storage/v1' + path, { ...init, headers: { ...H, ...(init.headers || {}) } });
    if (r.ok) return r;
    if (i < 2 && (r.status === 429 || r.status >= 500)) { await new Promise((ok) => setTimeout(ok, 1000 * (i + 1))); continue; }
    throw new Error(`${init.method || 'GET'} ${path} → ${r.status}`);
  }
}

// 폴더를 따라 내려가며 파일 경로를 모은다 (id가 없으면 폴더)
async function listAll(bucket, prefix = '') {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const r = await api(`/object/list/${encodeURIComponent(bucket)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } }),
    });
    const items = await r.json();
    for (const it of items) {
      const p = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id == null) out.push(...(await listAll(bucket, p)));
      else out.push(p);
    }
    if (items.length < 1000) break;
  }
  return out;
}

const safe = (p) => { const n = normalize(p).replace(/^(\.\.(\/|\\|$))+/, ''); if (n.startsWith('/') || n.includes('..')) throw new Error('bad path ' + p); return n; };

const buckets = (await (await api('/bucket')).json()).map((b) => b.id).filter((id) => !SKIP.has(id));
const summary = {};
for (const b of buckets) {
  const files = await listAll(b);
  let bytes = 0, i = 0;
  // 4개씩 동시에
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < files.length) {
      const f = files[i++];
      const r = await api(`/object/${encodeURIComponent(b)}/${f.split('/').map(encodeURIComponent).join('/')}`);
      const buf = Buffer.from(await r.arrayBuffer());
      const dest = join(OUT, safe(b), safe(f));
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, buf);
      bytes += buf.length;
    }
  }));
  summary[b] = { files: files.length, mb: +(bytes / 1048576).toFixed(1) };
}
await writeFile(join(OUT, 'storage-summary.json'), JSON.stringify({ at: new Date().toISOString(), skipped: [...SKIP], buckets: summary }, null, 2));
console.log(JSON.stringify(summary));
