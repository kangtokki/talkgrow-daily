/* TalkyGrow SFX — Web Audio 합성 효과음 (외부 파일 없음, 2026-12-27 은진님 선택)
   고른 조합: start A(시험식 비프) · ok·fail·plant·win D(칼림바)
   SFX.play('start' | 'ok' | 'fail' | 'plant' | 'win')
   SFX.volume(0~1) · SFX.mute(true|false) · SFX.unlock()  (첫 터치에서 자동으로 언락)
   모든 소리는 최고 음량 약 0.2 + 지수 엔벨로프(클릭·클리핑 방지) + 마스터 컴프레서.
   미리듣기·다른 후보: sfx-preview.html */
(function (root) {
  'use strict';
  const PEAK = 0.22;
  let ctx = null, master = null, noiseBuf = null;
  let vol = 0.8, muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 4;
    comp.attack.value = 0.002; comp.release.value = 0.12;
    master = ctx.createGain();
    master.gain.value = muted ? 0 : vol;
    master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function resume(c) {
    if (c.state !== 'suspended') return;
    try { const r = c.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
  }

  // iOS Safari: 사용자 터치 안에서 resume + 무음 버퍼 1번 재생해야 소리가 난다
  function unlock() {
    const c = ensure(); if (!c) return;
    resume(c);
    try { const b = c.createBufferSource(); b.buffer = c.createBuffer(1, 1, 22050); b.connect(c.destination); b.start(0); } catch (e) {}
  }
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) =>
    root.addEventListener && root.addEventListener(ev, unlock, { passive: true }));

  // 엔벨로프: 0에서 시작 → peak까지 빠르게 → 지수 감쇠 (exponential은 0을 못 쓰니 1e-4)
  function env(g, t, peak, attack, dur) {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function osc(type, f, t, dur, peak, attack, out, glideTo, glideTime) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + (glideTime || dur * 0.6));
    env(g.gain, t, peak, attack, dur);
    o.connect(g); g.connect(out || master);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function lp(freq) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = 0.7; f.connect(master); return f; }
  function click(t, f, dur, peak) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2;
    const g = ctx.createGain(); env(g.gain, t, peak, 0.001, dur);
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  // 칼림바: 맑은 금속 건반 (기음 + 높은 배음 + 아주 작은 톡)
  function kalimba(t, f, dur, peak) {
    const out = lp(6500);
    osc('sine', f, t, dur, peak, 0.002, out);
    osc('sine', f * 5.95, t, dur * 0.18, peak * 0.16, 0.001, out);
    click(t, f * 4, 0.006, peak * 0.12);
  }

  const N = { E4: 329.63, A4: 440.0, C6: 1046.5, E6: 1318.51, G6: 1567.98, B6: 1975.53, D7: 2349.32 };
  const SW = 0.012; // 살짝 늦게 들어오는 스윙(엇박 느낌)

  // [소리, 최고 음량 맞춤 비율(오프라인 렌더로 측정, 약 0.2)]
  const SOUNDS = {
    // ON AIR 시작 (150ms): 시험식 비프 — 토익·토플처럼 "삑" 한 번
    start: [(t, p) => { osc('sine', 1000, t, 0.15, p, 0.006, lp(5000)); }, 1.59],
    // 쉐도잉 성공 (~250ms): 칼림바 C6 → G6 깡총
    ok: [(t, p) => { kalimba(t, N.C6, 0.14, p * 0.8); kalimba(t + 0.085 + SW, N.G6, 0.17, p * 0.85); }, 0.65],
    // 쉐도잉 실패 (~180ms): 칼림바 A4 · E4, 토끼 발 콩콩 (혼내지 않게)
    fail: [(t, p) => { kalimba(t, N.A4, 0.08, p * 0.7); kalimba(t + 0.075 + SW, N.E4, 0.1, p * 0.6); }, 0.91],
    // 당근 심기 (~120ms): 칼림바 톡 + 흙에 쏙
    plant: [(t, p) => { kalimba(t, N.E6, 0.06, p * 0.8); osc('sine', 700, t + 0.04, 0.07, p * 0.5, 0.003, lp(3000), 330, 0.05); }, 1.44],
    // 목표·퀘스트 달성 (~450ms): 칼림바 C E G B → D 깡총깡총
    win: [(t, p) => { [N.C6, N.E6, N.G6, N.B6].forEach((f, i) => kalimba(t + i * 0.075 + (i % 2 ? SW : 0), f, 0.12, p * 0.7));
                      kalimba(t + 0.3, N.D7, 0.15, p * 0.6); }, 0.77],
  };

  function play(name) {
    const s = SOUNDS[name]; if (!s || muted) return;
    const c = ensure(); if (!c) return;
    resume(c);
    try { s[0](c.currentTime + 0.012, PEAK * s[1]); } catch (e) { /* 소리 실패는 앱을 멈추지 않는다 */ }
  }

  root.SFX = {
    play, unlock,
    volume(v) { vol = Math.max(0, Math.min(1, +v || 0)); if (master) master.gain.setTargetAtTime(muted ? 0 : vol, ctx.currentTime, 0.02); },
    mute(m) { muted = !!m; if (master) master.gain.setTargetAtTime(muted ? 0 : vol, ctx.currentTime, 0.02); },
    isMuted: () => muted,
    names: Object.keys(SOUNDS),
  };
})(window);
