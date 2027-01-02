// 5인 베타 서버 모듈 (2026-12-20). index.html이 v179부터 불러온다(tts.js 다음, sync.js 앞).
// 서버: supabase/migrations/20261220000000_beta_core.sql (표·RLS·RPC) + Edge Function cron.
// 원칙
//  - 지금처럼 기기(localStorage·IndexedDB)가 원본이고, 서버는 같은 기록을 올려 두는 사본이다. 서버가 안 되면 앱은 그대로 돈다.
//  - 실패는 모두 Error에 {reason}을 붙여 던진다: off offline auth sr_limit closed rest_limit already_done not_in_group no_challenge failed
//  - 익명 계정은 ai.js와 같은 것을 쓴다(같은 storageKey). 날짜·당근·24시간 만료는 서버가 정한다.
//  - 받아쓰기 글자를 서버에 올리기 전에 privacy.html을 고친다(CLAUDE.md).
(() => {
  const cfg = () => window.TG_CONFIG || {};
  const ready = () => { const c = cfg(); return !!(c.supabaseUrl && c.supabaseAnonKey && c.serverEnabled !== false); };
  const DEBUG = typeof location !== 'undefined' && /[?&](debug|demo)\b/.test(location.search);
  const SB_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  const SIGN_TTL = 3600; // 서명 URL 1시간
  const MAX_AUDIO = 6 * 1024 * 1024; // 녹음 파일 상한 (버킷 제한과 같게)
  const KNOWN = ['sr_limit', 'closed', 'rest_limit', 'already_done', 'not_in_group', 'no_challenge', 'auth',
    'guild_not_found', 'guild_full', 'guild_limit', 'not_owner', 'not_member', 'cap_below_members', 'talk_limit',
    'backup_limit', 'bad_path', 'banned', 'blocked', 'report_limit', 'not_found', 'own',
    'free_limit', 'sr_too_long', 'sr_silent', 'pro_only', 'not_enough', 'not_in_shop', 'not_owned', 'owned',
    'club_not_found', 'club_full', 'kicked', 'too_early', 'garden_full', 'pouch_full', 'duplicate', 'not_used', 'already_harvested', 'bad_status', 'bad_input'];
  const fail = (reason, extra) => Object.assign(new Error(reason), { reason }, extra || {});
  // PostgREST 오류 → reason (RPC·트리거가 raise exception 'sr_limit'처럼 이유를 그대로 던진다)
  const reasonOf = (err) => {
    if (!err) return 'failed';
    if (err.reason) return err.reason;
    const m = String(err.message || err);
    const hit = KNOWN.find((k) => m === k || m.startsWith(k + ' ') || m.includes('"' + k + '"'));
    if (hit) return hit;
    if (/fetch|network|Load failed|NetworkError|ECONNRESET|socket hang up/i.test(m)) return 'offline';
    if (err.status === 401 || err.code === 'PGRST301') return 'auth';
    return 'failed';
  };
  const must = ({ data, error, status }) => { if (error) throw fail(reasonOf(error), { cause: error, status }); return data; };
  // 잠깐 끊긴 것(오프라인·시간 초과·서버 5xx·429)만 다시 시도한다. 한도·권한·마감 같은 이유는 바로 던진다.
  // 다시 해도 안전한 일(같은 행 upsert, 같은 경로 업로드, 읽기)에만 쓴다 — 서버가 client_id로 중복을 막는다.
  const transient = (e) => !!e && (e.reason === 'offline' || [408, 425, 429, 500, 502, 503, 504].includes(Number(e.status || (e.cause && e.cause.status)))
    || /timeout|timed out|temporar|upstream|503|502|504/i.test(String((e.cause && e.cause.message) || e.message || '')));
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  async function retry(fn, tries = 3) {
    for (let i = 0; ; i++) {
      try { return await fn(); } catch (e) {
        if (i >= tries - 1 || !transient(e) || (typeof navigator !== 'undefined' && navigator.onLine === false)) throw e;
        await sleep(400 * 3 ** i + Math.random() * 250);
      }
    }
  }

  // ── 클라이언트·세션: ai.js가 켜져 있으면 그것을, 아니면 같은 설정으로 직접 ──
  let own = null, ownSess = null, injected = null;
  function client() {
    if (injected) return Promise.resolve(injected);
    if (!ready()) return Promise.reject(fail('off'));
    if (window.TGAUTH && window.TGAUTH.ready()) return window.TGAUTH.client();
    if (window.TGAI && window.TGAI.client && window.TGAI.ready && window.TGAI.ready()) return window.TGAI.client();
    return own || (own = import(SB_URL).then((m) => m.createClient(cfg().supabaseUrl, cfg().supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: DEBUG ? 'tgdaily-ai-debug' : 'tgdaily-ai' },
    })).catch((e) => { own = null; throw fail('offline', { cause: e }); }));
  }
  async function session() {
    if (injected) { const r = await injected.auth.getSession(); return r.data.session; }
    if (window.TGAUTH && window.TGAUTH.ready()) return window.TGAUTH.session();
    if (window.TGAI && window.TGAI.session && window.TGAI.ready && window.TGAI.ready()) return window.TGAI.session();
    return ownSess || (ownSess = (async () => {
      const sb = await client();
      let { data } = await sb.auth.getSession();
      if (!data.session) {
        const r = await sb.auth.signInAnonymously();
        if (r.error || !r.data.session) throw fail('auth', { cause: r.error });
        data = r.data;
      }
      return data.session;
    })().catch((e) => { ownSess = null; throw e.reason ? e : fail('offline', { cause: e }); }));
  }
  async function ctx() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw fail('offline');
    const s = await session();
    if (!s || !s.user) throw fail('auth');
    return { sb: await client(), uid: s.user.id };
  }
  const rpc = async (name, args) => { const { sb } = await ctx(); return must(await sb.rpc(name, args || {})); };
  const rpcSafe = (name, args) => retry(() => rpc(name, args)); // 읽기·같은 값으로 다시 해도 되는 RPC

  // ── 앱 세션 → 서버 행 (index.html의 세션 형식 그대로 받는다) ──
  const extOf = (mime, fb) => (/webm/.test(mime) ? 'webm' : /mp4|m4a|aac/.test(mime) ? 'm4a' : /mpeg|mp3/.test(mime) ? 'mp3' : /ogg/.test(mime) ? 'ogg'
    : /webp/.test(mime) ? 'webp' : /jpe?g/.test(mime) ? 'jpg' : /png/.test(mime) ? 'png' : fb);
  const wordsOf = (t) => ((t || '').match(/[A-Za-z']+/g) || []).length;
  const modeOf = (m) => (m >= 180 ? 180 : m >= 120 ? 120 : m >= 90 ? 90 : 60);
  const lastTake = (s) => (s.takes && s.takes.length ? s.takes[s.takes.length - 1] : {});
  function talkRow(s, uid, take) {
    const t = take || lastTake(s);
    return {
      user_id: uid, client_id: String(s.id), qid: Number.isInteger(s.qid) ? s.qid : null,
      question: s.q ? String(s.q).slice(0, 300) : null, category: s.c ? String(s.c).slice(0, 40) : null,
      mode: modeOf(s.mode || 60), secs: Math.max(0, Math.min(400, Math.round((t.secs || 0) * 10) / 10)),
      words: Math.min(2000, s.words != null ? s.words : wordsOf(t.text)),
      transcript: t.text ? String(t.text).slice(0, 6000) : null,
      corrected: t.ai && t.ai.text === t.text ? { corrected: t.ai.corrected, translations: t.ai.translations || [], items: t.ai.items, phrases: t.ai.phrases, praise: t.ai.praise } : null,
      topic: s.topicType === 'journal' ? 'free' : 'topic',            // 자유 주제(오늘 내 얘기)는 무료 주 1회 — 서버가 센다
      ko_translation: koOf(t),
      confirmed_at: t.ts ? new Date(t.ts).toISOString() : null,
    };
  }
  // 한국어 번역 문단: coach 결과(translation) 또는 AI 교정의 문장별 번역을 이어 붙인 것
  function koOf(t) {
    const tr = t && t.ai ? (t.ai.translation || (Array.isArray(t.ai.translations) ? t.ai.translations.map((x) => x && x.ko).filter(Boolean).join(' ') : '')) : '';
    return tr ? String(tr).slice(0, 3000) : null;
  }
  function srRow(s, uid, opts) {
    const t = lastTake(s);
    return {
      user_id: uid, client_id: String(s.id),
      transcript: t.text ? String(t.text).slice(0, 2000) : null,
      corrected: t.ai && t.ai.corrected ? String(t.ai.corrected).slice(0, 2000) : null,
      phrases: t.ai && t.ai.phrases ? t.ai.phrases : null,
      words: Math.min(600, s.words != null ? s.words : wordsOf(t.text)),
      voice: s.srVoice === 'mine' ? 'mine' : 'ai', src: s.srSrc === 'live' ? 'live' : 'gallery',
      category: s.srCat ? String(s.srCat).slice(0, 20) : null,
      visibility: ['public', 'group', 'private'].includes(opts && opts.visibility) ? opts.visibility : 'public',
      secs: Math.max(0, Math.min(30.5, Math.round((t.secs || 0) * 10) / 10)), // 최대 30초 · 녹음인데 말소리가 없으면 서버가 sr_silent
      ko_translation: koOf(t),
      confirmed_at: t.ts ? new Date(t.ts).toISOString() : null,
    };
  }
  async function upload(sb, bucket, path, blob) {
    must(await sb.storage.from(bucket).upload(path, blob, { upsert: true, contentType: blob.type || undefined }));
    return path;
  }
  async function signed(sb, bucket, paths) {
    const list = [...new Set(paths.filter(Boolean))];
    if (!list.length) return {};
    const data = must(await sb.storage.from(bucket).createSignedUrls(list, SIGN_TTL));
    const out = {};
    (data || []).forEach((x) => { if (x && x.path && x.signedUrl) out[x.path] = x.signedUrl; });
    return out;
  }
  async function nicknames(sb, ids) {
    const list = [...new Set(ids)];
    if (!list.length) return {};
    const rows = must(await sb.from('profiles').select('user_id,nickname').in('user_id', list));
    const m = {}; (rows || []).forEach((r) => { m[r.user_id] = r.nickname; }); return m;
  }

  // ── 프로필 ──
  const profile = {
    async get() { const { sb, uid } = await ctx(); const r = must(await sb.from('profiles').select('nickname,motto').eq('user_id', uid).limit(1)); return r && r[0] || null; },
    async save({ nickname, motto } = {}) {
      const { sb, uid } = await ctx();
      const row = {};
      if (nickname != null) row.nickname = String(nickname).trim().slice(0, 20) || '나';
      if (motto != null) row.motto = String(motto).slice(0, 48) || null;
      // upsert는 쓸 수 없다: 사용자는 user_id를 고칠 권한이 없어서 서버가 거절한다 (plans.sql). 고치고, 줄이 없으면 만든다
      const put = () => retry(async () => must(await sb.from('profiles').update({ ...row, updated_at: new Date().toISOString() }).eq('user_id', uid).select('user_id')));
      if ((await put() || []).length) return true;
      const { error } = await sb.from('profiles').insert({ user_id: uid, ...row });
      if (error) { if (String(error.code) !== '23505') throw fail(reasonOf(error), { cause: error }); await put(); }
      return true;
    },
  };

  // ── 데일리 1분 말하기 ──
  const talks = {
    // 저장 직후(openSaved 뒤) 부른다. 같은 세션을 다시 올려도 한 행. {id, certified, day}
    async save(s, { share = false, uploadAudio = true, take, force = false, fix = '' } = {}) { // fix: 화면에서 확정한 교정본. 피드에는 이 글이 보인다
      if (!s || s.kind === 'seereal' || s.kind === 'photo') throw fail('failed', { detail: 'not a daily talk' });
      const { sb, uid } = await ctx();
      const t = take || lastTake(s), row = talkRow(s, uid, t);
      row.shared = !!share;
      if (fix) row.corrected = { ...(row.corrected || {}), corrected: String(fix).slice(0, 6000) };
      // 단어 수·날짜·당근은 서버가 받아쓰기와 시각으로 정한다. 같은 세션은 몇 번 올려도 한 행(user_id, client_id)
      if (uploadAudio && t.blob) {
        if (t.blob.size > MAX_AUDIO) throw fail('too_big');
        const path = `${uid}/${s.id}.${extOf(t.mime || t.blob.type || '', 'webm')}`;
        // 이미 같은 경로가 걸린 행이 있으면(지난번 업로드는 됐는데 응답이 끊긴 경우) 파일을 다시 올리지 않는다.
        // 2차 도전처럼 테이크가 바뀌면 force로 다시 올린다
        const had = force ? null : must(await retry(async () => sb.from('daily_talks').select('audio_path,secs').eq('user_id', uid).eq('client_id', String(s.id)).limit(1)));
        const same = had && had[0] && had[0].audio_path === path && Number(had[0].secs) === row.secs;
        row.audio_path = same ? path : await retry(() => upload(sb, 'talk-audio', path, t.blob));
      }
      const r = await retry(async () => must(await sb.from('daily_talks').upsert(row, { onConflict: 'user_id,client_id' }).select('id,certified,day').single()));
      return { id: r.id, certified: r.certified, day: r.day };
    },
    async share(clientId, on = true) { const { sb, uid } = await ctx(); const r = must(await retry(async () => sb.from('daily_talks').update({ shared: !!on }).eq('user_id', uid).eq('client_id', String(clientId)).select('id'))); return !!(r && r.length); }, // 서버에 그 답이 없으면 false
    async remove(clientId) {
      const { sb, uid } = await ctx();
      const r = must(await sb.from('daily_talks').delete().eq('user_id', uid).eq('client_id', String(clientId)).select('audio_path'));
      const paths = (r || []).map((x) => x.audio_path).filter(Boolean);
      if (paths.length) await sb.storage.from('talk-audio').remove(paths);
      return true;
    },
    // 공유된 말하기 피드 (날짜 하나 또는 최근). 숨김·차단은 서버가 뺀다. [{id, userId, nickname, question, qid, transcript, corrected, day, audioUrl, mine}]
    async feed({ day = null, qid = null, question = null, limit = 30 } = {}) {
      const { sb, uid } = await ctx();
      let q = sb.from('daily_talks').select('id,user_id,day,qid,question,transcript,corrected,audio_path,created_at')
        .eq('shared', true).order('created_at', { ascending: false }).limit(Math.min(100, limit));
      if (day) q = q.eq('day', day);
      if (Number.isInteger(qid)) q = q.eq('qid', qid); else if (question) q = q.eq('question', String(question).slice(0, 300));
      const rows = must(await retry(async () => q)) || [];
      const names = await nicknames(sb, rows.map((x) => x.user_id));
      return rows.map((x) => ({ id: x.id, userId: x.user_id, nickname: names[x.user_id] || '멤버', question: x.question, qid: x.qid,
        transcript: x.transcript, corrected: x.corrected, day: x.day, at: Date.parse(x.created_at), audioUrl: null, mine: x.user_id === uid })); // 목소리는 나누지 않는다 (은진님 2027-01-01)
    },
    // 같은 질문 멤버 답변 (shared=true만). [{userId, nickname, transcript, corrected, day, audioUrl, mine}]
    async sameQuestion(qid, { limit = 20 } = {}) {
      const { sb, uid } = await ctx();
      const rows = must(await sb.from('daily_talks').select('user_id,day,transcript,corrected,audio_path,created_at')
        .eq('qid', qid).eq('shared', true).order('created_at', { ascending: false }).limit(limit)) || [];
      const names = await nicknames(sb, rows.map((x) => x.user_id));
      return rows.map((x) => ({ userId: x.user_id, nickname: names[x.user_id] || '멤버', transcript: x.transcript, corrected: x.corrected,
        day: x.day, audioUrl: null, mine: x.user_id === uid })); // 목소리는 나누지 않는다 (은진님 2027-01-01)
    },
  };

  // ── 시리얼로그 (24시간) ──
  const shapeSr = (x, names, urls, uid) => ({
    id: x.id, clientId: x.client_id, userId: x.user_id, nickname: names[x.user_id] || '멤버', mine: x.user_id === uid,
    photoUrl: urls[x.photo_path] || null, audioUrl: urls[x.audio_path] || null,
    transcript: x.transcript, corrected: x.corrected, phrases: x.phrases, voice: x.voice, category: x.category, secs: Number(x.secs) || 0,
    createdAt: Date.parse(x.created_at), expiresAt: Date.parse(x.expires_at), expired: !!x.purged_at || Date.parse(x.expires_at) <= Date.now(),
  });
  const SR_COLS = 'id,client_id,user_id,photo_path,audio_path,transcript,corrected,phrases,voice,category,secs,created_at,expires_at,purged_at';
  const seereal = {
    // openSrSaved 뒤에 부른다. 하루 5장이 넘으면 reason 'sr_limit'. {id, expiresAt}
    async save(s, opts = {}) {
      if (!s || s.kind !== 'seereal') throw fail('failed', { detail: 'not a seereal session' });
      const { sb, uid } = await ctx();
      const find = async () => {
        const had = must(await sb.from('seereal_logs').select('id,expires_at').eq('user_id', uid).eq('client_id', String(s.id)).limit(1));
        return had && had[0] ? { id: had[0].id, expiresAt: Date.parse(had[0].expires_at), existed: true } : null;
      };
      const was = await retry(find);
      if (was) return was;
      const row = srRow(s, uid, opts), t = lastTake(s);
      if (s.photo) row.photo_path = await retry(() => upload(sb, 'seereal', `${uid}/${s.id}.${extOf(s.photo.type || '', 'webp')}`, s.photo));
      if (row.voice === 'mine' && t.blob) row.audio_path = await retry(() => upload(sb, 'seereal', `${uid}/${s.id}-voice.${extOf(t.mime || t.blob.type || '', 'webm')}`, t.blob));
      try {
        // 응답이 끊겨 다시 보내도 한 행: 이미 있으면 아무것도 안 하고(ON CONFLICT DO NOTHING) 있던 행을 돌려준다.
        // 서버 트리거는 같은 client_id 재시도를 하루 5장 한도에 세지 않는다.
        await retry(async () => must(await sb.from('seereal_logs').upsert(row, { onConflict: 'user_id,client_id', ignoreDuplicates: true })));
        const got = await retry(find);
        if (!got) throw fail('failed', { detail: 'seereal row missing after insert' });
        return { ...got, existed: false };
      } catch (e) {
        // 서버가 확실히 거절했을 때(한도·경로)만 방금 올린 파일을 치운다. 네트워크 오류면 행이 이미 생겼을 수 있어 두고,
        // 다음 시도가 같은 client_id로 이어 간다 (주인 없는 파일은 서버 정리가 하루 뒤 지운다)
        const p = [row.photo_path, row.audio_path].filter(Boolean);
        if (p.length && (e.reason === 'sr_limit' || e.reason === 'bad_path')) await sb.storage.from('seereal').remove(p).catch(() => {});
        throw e;
      }
    },
    // 24시간 안의 시리얼로그. scope 'all'(전체 공개) | 'group'(이번 주 내 챌린지 그룹)
    async feed({ scope = 'all', limit = 40 } = {}) {
      const { sb, uid } = await ctx();
      let q = sb.from('seereal_logs').select(SR_COLS).is('purged_at', null).gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false }).limit(Math.min(100, limit));
      if (scope === 'group') {
        const b = await challenge.board();
        q = q.in('user_id', (b.members || []).map((m) => m.userId));
      }
      const rows = must(await q) || [];
      const [names, urls] = await Promise.all([nicknames(sb, rows.map((x) => x.user_id)),
        signed(sb, 'seereal', rows.flatMap((x) => [x.photo_path, x.audio_path]))]);
      return rows.map((x) => shapeSr(x, names, urls, uid));
    },
    // 내 시리얼로그. includeExpired면 만료돼 정리된 기록(사진 없음)까지 — 히스토리·당근 확인용
    async mine({ includeExpired = false, limit = 60 } = {}) {
      const { sb, uid } = await ctx();
      let q = sb.from('seereal_logs').select(SR_COLS).eq('user_id', uid).order('created_at', { ascending: false }).limit(limit);
      if (!includeExpired) q = q.is('purged_at', null).gt('expires_at', new Date().toISOString());
      const rows = must(await q) || [];
      const urls = await signed(sb, 'seereal', rows.flatMap((x) => [x.photo_path, x.audio_path]));
      return rows.map((x) => shapeSr(x, { [uid]: '나' }, urls, uid));
    },
    // 직접 지우기(앱의 delSeereal과 같음): 그 장의 당근도 빠진다
    async remove(clientId) {
      const { sb, uid } = await ctx();
      const r = must(await sb.from('seereal_logs').delete().eq('user_id', uid).eq('client_id', String(clientId)).select('photo_path,audio_path'));
      const p = (r || []).flatMap((x) => [x.photo_path, x.audio_path]).filter(Boolean);
      if (p.length) await sb.storage.from('seereal').remove(p);
      return true;
    },
  };

  // ── 당근 (서버 장부, 영구) ──
  const carrots = {
    balance: () => rpcSafe('my_carrots'), // {total, spent, balance, byKind:{daily,seereal,bonus,quest,…}}
    stats: () => rpcSafe('my_stats'),     // 서버가 센 {current, best, total, today, carrots} — 앱 계산과 비교용
    async history({ limit = 100 } = {}) {
      const { sb, uid } = await ctx();
      return must(await sb.from('carrot_ledger').select('day,kind,amount,label,created_at').eq('user_id', uid)
        .order('created_at', { ascending: false }).limit(limit)) || [];
    },
  };

  // ── 주간 랜덤 챌린지 ──
  const challenge = {
    status: () => rpcSafe('challenge_status'),            // {phase:'open'|'closed'|'matched', nextWeek, deadline, matchAt, reserved, nextGroup, currentGroup}
    reserve: (on = true, mode = 'random') => rpc('challenge_reserve', { p_on: !!on, p_mode: mode }), // 마감 뒤 reason 'closed'
    board: () => rpcSafe('challenge_board'),              // {week, day, mode:'random'|'solo'|'none', restUsed, restMax, members:[…]}
    rest: (on = true) => rpc('challenge_rest', { p_on: !!on }), // {resting, used, max}
    poke: (userId) => rpc('poke', { p_to: userId }),  // true(찔렀음) | false(오늘 이미)
    // 오늘 나를 찌른 사람 id
    async pokes(day) {
      const { sb, uid } = await ctx();
      return (must(await sb.from('nudges').select('from_user').eq('to_user', uid).eq('day', day)) || []).map((r) => r.from_user);
    },
    // 그 주 내 그룹의 다른 사람 [{userId, nickname}]. 내 그룹만 읽힌다(RLS)
    async people(week) {
      const { sb, uid } = await ctx();
      const ids = (must(await sb.from('challenge_members').select('user_id').eq('week', week)) || []).map((r) => r.user_id).filter((x) => x !== uid);
      if (!ids.length) return [];
      const n = {}; (must(await sb.from('profiles').select('user_id,nickname').in('user_id', ids)) || []).forEach((r) => { n[r.user_id] = r.nickname; });
      return ids.map((x) => ({ userId: x, nickname: n[x] || '친구' }));
    },
  };

  // ── 길드 (고정 방, 초대 코드) ──
  // ── 토끼굴 원서읽기 (club.js). 서버: 20270101000000_book_clubs.sql. 날짜·권한·길이는 서버가 정한다 ──
  const club = {
    get: (id = null) => rpcSafe('club_get', { p_club: id }),               // {club, role, plan, members, entries} · 방이 없으면 null
    peek: (code) => rpcSafe('club_peek', { p_code: String(code || '') }),  // 초대 장 · club_not_found
    join: (code) => rpcSafe('club_join', { p_code: String(code || '') }),  // → 방 id · club_not_found | club_full | kicked
    // 녹음을 먼저 올리고 글을 올린다. 중간에 끊겨도 다시 부르면 된다(같은 날은 한 행). old: 지금 걸려 있는 녹음 경로 → {created_at, audio_path}
    // share: '같은 방 멤버가 들을 수 있어'를 보고 한 녹음만 r- 이름으로 올린다. 서버는 그 이름만 멤버에게 들려준다 (20270102000000)
    async save(id, day, e, { blob = null, old = null, share = false } = {}) {
      const { sb, uid } = await ctx();
      let path = e.audio_path || null;
      if (blob) {
        if (blob.size > MAX_AUDIO) throw fail('too_big');
        const type = String(blob.type || 'audio/webm').split(';')[0]; // 버킷은 코덱 표시 없는 형식만 안다
        path = `${uid}/${id}/${share ? 'r-' : ''}${day}-${Date.now()}.${extOf(type, 'webm')}`;
        await retry(() => upload(sb, 'club-audio', path, new Blob([blob], { type })));
      }
      const row = { pages: e.pages, exprs: e.exprs, sentence: e.sentence, sentence_ko: e.sentence_ko, thought: e.thought || '', audio_path: path, audio_secs: path ? e.audio_secs || 0 : 0 };
      const at = await rpcSafe('club_entry_save', { p_club: id, p_day: day, p_entry: row });
      if (old && old !== path) sb.storage.from('club-audio').remove([old]).catch(() => {});
      return { created_at: Number(at), audio_path: path };
    },
    async audioUrl(path) { const { sb } = await ctx(); return (await signed(sb, 'club-audio', [path]))[path] || null; }, // 올린 사람. 같이 듣기가 켜지면 같은 방도
    hear: () => rpcSafe('club_hear').then((v) => v === true, () => false), // 같이 듣기가 켜졌나. 서버에 없으면 꺼짐
    clap: (id, userId, day, on) => rpcSafe('club_clap', { p_club: id, p_user: userId, p_day: day, p_on: !!on }),
    plan: (id, rows) => rpcSafe('club_plan_save', { p_club: id, p_plan: rows }), // 방장만 (not_owner)
    update: (id, patch) => rpcSafe('club_update', { p_club: id, p_patch: patch }),
    kick: (id, userId) => rpcSafe('club_kick', { p_club: id, p_user: userId }),
  };
  const guild = {
    mine: () => rpc('guild_mine'),                                           // [{id,name,type,grade,cap,rules,intro,code,isOwner,count}]
    create: ({ name, type = 'OPIc', grade = null, cap = 6, rules = null, intro = null } = {}) =>
      rpc('guild_create', { p_name: name, p_type: type, p_grade: grade, p_cap: cap, p_rules: rules, p_intro: intro }), // → {…, code}
    join: (code) => rpc('guild_join', { p_code: code }),                     // guild_not_found | guild_full | guild_limit
    leave: (id) => rpc('guild_leave', { p_guild: id }),                      // {left, deleted}
    update: (id, patch) => rpc('guild_update', { p_guild: id, p_patch: patch }), // 방장만 (not_owner, cap_below_members)
    newCode: (id) => rpc('guild_new_code', { p_guild: id }),
    kick: (id, userId) => rpc('guild_kick', { p_guild: id, p_user: userId }),
    remove: (id) => rpc('guild_delete', { p_guild: id }),
    board: (id) => rpc('guild_board', { p_guild: id }),                      // {guild, day, week, members:[{userId,me,role,nickname,done,srAlive,resting,weekDone,pokedByMe}]}
  };

  // ── 서버 받아쓰기 (Edge Function stt) ──
  // 아이폰 Safari처럼 브라우저 받아쓰기가 비거나 짧게 끊기는 기기에서, 녹음이 끝난 뒤 녹음 파일로 받아쓴다.
  // stt.transcribe(blob, {secs, question}) → {text, segments, words, secs, model}. 실패하면 {reason}:
  //   off offline auth limit(오늘 20분 다 씀) month busy stt too_big bad_type timeout
  // 녹음은 서버에 저장되지 않는다. 오늘 한도나 서버 오류 뒤에는 잠깐 서버를 건너뛰고(바로 reason을 던진다) 앱은 직접 입력으로 넘어간다.
  let sttDownUntil = 0, sttDownWhy = '';
  const stt = {
    ready: () => ready() && cfg().sttEnabled !== false,
    async transcribe(blob, { secs = 0, question = '' } = {}) {
      if (!stt.ready()) throw fail('off');
      if (!blob || !blob.size) throw fail('bad_input');
      if (blob.size > MAX_AUDIO) throw fail('too_big');
      if (Date.now() < sttDownUntil) throw fail(sttDownWhy);
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw fail('offline');
      const call = async (fresh) => {
        const s = fresh && window.TGAUTH && window.TGAUTH.ready() ? await window.TGAUTH.session(true) : await session();
        if (!s || !s.access_token) throw fail('auth');
        const f = new FormData();
        const type = (blob.type || 'audio/webm').split(';')[0];
        f.append('audio', blob.type ? blob : new Blob([blob], { type }), 'talk.' + extOf(type, 'webm'));
        f.append('secs', String(Math.round(Number(secs) || 0)));
        if (question) f.append('question', String(question).slice(0, 300));
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 35000);
        try {
          return await fetch(cfg().supabaseUrl.replace(/\/$/, '') + '/functions/v1/stt', {
            method: 'POST', body: f, signal: ctl.signal,
            headers: { Authorization: 'Bearer ' + s.access_token, apikey: cfg().supabaseAnonKey },
          });
        } catch (e) { throw fail(e && e.name === 'AbortError' ? 'timeout' : 'offline'); }
        finally { clearTimeout(timer); }
      };
      let r = await call(false);
      if (r.status === 401) r = await call(true);
      let j = {};
      try { j = await r.json(); } catch (e) {}
      if (!r.ok) {
        const why = j.reason || (r.status === 401 ? 'auth' : 'stt');
        if (why === 'limit' || why === 'month') { sttDownUntil = Date.now() + 3600e3; sttDownWhy = why; }
        else if (why === 'busy' || why === 'stt') { sttDownUntil = Date.now() + 60e3; sttDownWhy = why; }
        throw fail(why, { status: r.status });
      }
      return { text: String(j.text || ''), segments: Array.isArray(j.segments) ? j.segments : [], words: j.words || 0, secs: j.secs || 0, model: j.model || '' };
    },
    today: () => rpcSafe('my_stt_today'), // {used, cap} (초)
  };

  // ── 신고 · 차단 (앱스토어 필수) ──
  // kind: 'seereal' | 'talk' | 'profile' | 'guild', id: 서버 행 id (프로필은 user id). reason: spam abuse sexual hate privacy self_harm other
  const REASONS = ['spam', 'abuse', 'sexual', 'hate', 'privacy', 'self_harm', 'other'];
  const safety = {
    REASONS,
    report: (kind, id, reason = 'other', note = '') =>
      rpc('report', { p_kind: kind, p_target: String(id), p_reason: REASONS.includes(reason) ? reason : 'other', p_note: note ? String(note).slice(0, 300) : null }), // {reported, hidden}
    block: (userId, on = true) => rpc('block_user', { p_user: userId, p_on: !!on }),
    blocks: () => rpcSafe('my_blocks'), // [{userId, nickname, at}]
  };

  // ── 반응 · 친구 페이지 · 뱃지 ──
  const social = {
    react: (kind, id, emoji = 'clap', on = true) => rpc('react', { p_kind: kind, p_target: id, p_emoji: emoji, p_on: !!on }), // {clap, fire, mine}
    reactions: (kind, ids) => (ids && ids.length ? rpcSafe('reaction_counts', { p_kind: kind, p_targets: ids.slice(0, 100) }) : Promise.resolve({})),
    member: (userId) => rpcSafe('member_summary', { p_user: userId }), // {nickname, motto, current, best, total, today, monthDays, srAlive, shared}
    async badges(userId) {
      const { sb, uid } = await ctx();
      return must(await retry(async () => sb.from('user_badges').select('id,kind,cohort,title,en,serial,exam_type,grade,issued_on')
        .eq('user_id', userId || uid).order('issued_on', { ascending: false }))) || [];
    },
  };

  // ── 요금제 (무료/PRO) ──
  // plan.get() → {plan:'free'|'pro', pro, proUntil, prepSec, freeTopic:{used,limit,left,weekStart}, seereal:{used,limit,left,maxSecs}, ai:{usedToday,perDay}, whisperStt}
  // plan.setPrep(0|10|30|45) → 준비 시간 저장. 자유 주제·시리얼로그 한도는 저장할 때 서버가 막는다(reason: free_limit · sr_limit · sr_too_long · sr_silent)
  const plan = {
    get: () => rpcSafe('my_entitlements', { p_free_ai: cfg().freePerDay || 1, p_pro_ai: cfg().proPerDay || 20 }),
    setPrep: (sec) => rpc('set_prep_sec', { p_sec: Number(sec) }),
    async entries({ mode = null, limit = 50 } = {}) { // 내 기록 한 표 (Today's Topic · 자유 주제 · 시리얼로그)
      const { sb } = await ctx();
      let q = sb.from('entries').select('id,mode,duration_sec,word_count,original_text,corrected_text,ko_translation,photo_path,audio_path,question,day,confirmed_at,created_at,client_id').order('created_at', { ascending: false }).limit(Math.min(200, limit));
      if (mode) q = q.eq('mode', mode);
      return must(await retry(async () => q)) || [];
    },
  };

  // ── 옷장 상점 (진열은 날마다 KST 0시에 바뀐다 · 무료 6칸 · PRO 12칸 + 1칸 30% 할인) ──
  // shop.list() → {day, resetsAt, pro, carrots, equipped, slots:[{slot,itemId,kind,series,name,basePrice,price,discount,sold}], owned:[{itemId,kind,series,name,acquiredAt}]}
  // shop.buy(id) → {ok, itemId, price, carrots}  실패 reason: not_enough · not_in_shop · owned
  // shop.equip(id) → {ok, equipped}            실패 reason: not_owned
  const shop = {
    list: () => rpcSafe('shop_list'),
    buy: (itemId) => rpc('shop_buy', { p_item: String(itemId) }),
    equip: (itemId) => rpc('shop_equip', { p_item: String(itemId) }),
  };

  // ── 표현 당근밭 (밭 12칸 · 씨앗 주머니 무료 5 / PRO 15 · 수확한 표현은 평생 도감) ──
  // 상태: queued(주머니) → saved(심음) → practiced(연습) → used(말하기·시리얼로그·AI 교정 원문에 나오면 서버가 자동으로) → harvested(수확, 🥕+1 · 하루 3개까지)
  // expr.list() → {max:12, active:[{id,text,ko,source,status,slot,…}], queued:[…(오래된 순)], pouchUsed, pouchCap:5|15, mastered:[…], harvestCarrotsToday, harvestCarrotCap}
  // expr.add({text, ko, source:'topic'|'free'|'seereal'}) → 표현 1개 + {queued:false|true, pouchUsed, pouchCap}
  //   밭이 차면 주머니로(queued:true). 실패 reason: pouch_full(주머니까지 참) · duplicate · bad_input
  // expr.remove(id) → {ok, slot, promotedExpression}  saved·practiced·queued만 (실패: bad_status · not_found). 밭에서 뽑으면 주머니 씨앗이 그 칸으로
  // expr.markPracticed(id) → 표현 1개
  // expr.harvest(id) → {ok, carrot:0|1, carrots, expression, promotedExpression}   used일 때만 (실패: not_used · already_harvested · not_found)
  // expr.importLocal(st.words) → 기존 단어장 이관 (계정당 한 번): {already, imported, queued, left, skipped}
  const expr = {
    list: () => rpcSafe('expr_list'),
    add: ({ text, ko = null, source = 'topic' } = {}) => rpc('expr_add', { p_text: String(text || ''), p_ko: ko, p_source: source }),
    remove: (id) => rpc('expr_remove', { p_id: id }),
    markPracticed: (id) => rpc('expr_practice', { p_id: id }),
    harvest: (id) => rpc('expr_harvest', { p_id: id }),
    // 기존 단어장(st.words) 한 번 이관: 최근 담은 순으로 보내면 서버가 빈 칸만큼(최대 12) saved로 심는다. 계정당 한 번
    // → {already, imported:[밭에 심은 것], queued:[주머니에 담은 것], left:[{text,ko}] (주머니까지 차서 못 들어간 것 · 앱 단어장엔 그대로), skipped}
    importLocal(words) {
      const list = Object.values(words || {}).filter((w) => w && typeof w.en === 'string' && w.en.trim())
        .sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0)).slice(0, 200)
        .map((w) => ({ text: w.en.trim().slice(0, 120), ko: typeof w.ko === 'string' ? w.ko.slice(0, 120) : null }));
      return rpc('expr_import', { p_items: list });
    },
  };

  // ── 주간 통계 (월~일) ──
  // stats.weekly(week?) → {weekStart, streakDays, lastTopicDate, weekDays:[bool×7], wordsThisWeek, longestSec, newExpressions, topicCounts:[7], freeCounts:[7], seerealCounts:[7]}
  // week: 그 주 아무 날짜 'YYYY-MM-DD' (없으면 이번 주)
  const stats = {
    weekly: (week) => rpcSafe('my_week_stats', week ? { p_week: String(week) } : {}),
  };

  window.TGAPI = {
    ready, session: () => session().then((s) => ({ userId: s.user.id })),
    profile, talks, seereal, carrots, challenge, guild, club, stt, safety, social, plan, shop, stats, expr,
    correct: (input) => (window.TGAI ? window.TGAI.ask(input) : Promise.reject(fail('off'))),
    _test: { reasonOf, talkRow, srRow, extOf, transient, retry, inject(sb) { injected = sb; }, sttReset() { sttDownUntil = 0; } },
  };
})();
