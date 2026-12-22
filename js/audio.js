/* audio.js —— 全部声音现场合成：锣、鼓、梆子、弹拨、笛、笙、钟，以及各种音效；末尾是配音的播放 */
const Sound = {
  on: true, vol: .8, last: null, key: '',
  init() {
    if (this.cx) return; const X = window.AudioContext || window.webkitAudioContext; if (!X) return; const c = this.cx = new X();
    this.out = c.createGain(); this.out.gain.value = this.on ? this.vol : 0; const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; const tr = c.createGain(); tr.gain.value = .72; this.out.connect(cp).connect(tr).connect(c.destination);
    const G1 = v => { const g = c.createGain(); g.gain.value = v; return g; };
    this.dkS = G1(1); this.dkM = G1(1); this.dkS.connect(this.out); this.dkM.connect(this.out); this.bus = G1(1); this.bus.connect(this.dkS); this.mus = G1(.55); this.mus.connect(this.dkM); this.vox = G1(1.65); this.vox.connect(this.out);
    const n = c.sampleRate * 2.4, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    const rv = c.createConvolver(); rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .22; this.dkM.connect(rv); this.dkS.connect(rv); rv.connect(rg).connect(this.out);
    const lp = f => { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; return b; }; this.hall = c.createDelay(.1); this.hall.delayTime.value = .024; const hv = c.createConvolver(); hv.buffer = ir; this.hall.connect(lp(3600)).connect(hv).connect(this.vox);      // 人声用的殿堂回声
    this.echo = c.createDelay(1); this.echo.delayTime.value = .29; const ef = G1(.36), el = lp(2400); this.echo.connect(el).connect(ef).connect(this.echo); el.connect(this.vox);      // 山谷回声
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.pl = {};
  },
  set(on, v) { this.on = on; if (v != null) this.vol = v; if (this.cx) this.out.gain.setTargetAtTime(on ? this.vol : 0, this.cx.currentTime, .03); },
  flush() { if (!this.cx) return; const c = this.cx; for (const b of ['bus', 'mus']) { const o = this[b]; const lv = b === 'mus' ? .55 : 1; o.gain.cancelScheduledValues(c.currentTime); o.gain.setTargetAtTime(0, c.currentTime, .03); o.gain.setTargetAtTime(lv, c.currentTime + .14, .03); } this.last = null; },
  duck(on, t) { this.dkM.gain.setTargetAtTime(on ? .5 : 1, t, on ? .07 : .4); this.dkS.gain.setTargetAtTime(on ? .55 : 1, t, on ? .05 : .3); },      // 有人说话时压低锣鼓
  /* ---- 音源 ---- */
  tone(f, t, { a = .005, d = .4, v = .2, type = 'sine', f2, to = this.bus, det = 0 } = {}) { const c = this.cx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + .05); return o; },
  noise(t, { f = 1000, q = 1, d = .2, v = .3, f2, type = 'bandpass', a = .003, to = this.bus } = {}) { const c = this.cx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + a + d + .05); },
  pluck(f, t, v = .3, br = .5) { const c = this.cx, k = Math.round(f * 4) + '_' + br; if (!this.pl[k]) { const n = Math.floor(c.sampleRate * 1.5), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), p = Math.round(c.sampleRate / f); let l = 0; for (let i = 0; i < p; i++) { const r = Math.random() * 2 - 1; l = l * (1 - br) + r * br; d[i] = l; } for (let i = p; i < n; i++) d[i] = (d[i - p] * .5 + d[i - p + 1] * .5) * .9965; this.pl[k] = b; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.pl[k]; g.gain.value = v; s.connect(g).connect(this.mus); s.start(t); },
  drum(t, v = .5, f = 95, to = this.mus) { this.tone(f * 1.7, t, { f2: f * .62, d: .34, v, to }); this.noise(t, { f: 420, q: .7, d: .07, v: v * .5, to }); },
  clap(t, v = .2, f = 1900, to = this.mus) { this.noise(t, { f, q: 9, d: .05, v: v * 2.2, to }); this.tone(f * .6, t, { d: .04, v: v * .6, type: 'square', to }); },
  gong(t, v = .4, f = 150, to = this.bus, up = false) { [1, 1.47, 2.09, 2.56, 3.39, 4.08, 5.2].forEach((r, i) => this.tone(f * r * (up ? .94 : 1.07), t, { f2: f * r, d: (3.2 - i * .32) * (up ? .35 : 1), v: v * .34 / (1 + i * .5), a: .008 + i * .006, to })); this.noise(t, { f: 2600, q: .4, d: .9 * (up ? .3 : 1), v: v * .13, to }); },
  cym(t, v = .2, to = this.mus) { this.noise(t, { f: 6500, q: .5, d: .3, v, to }); [2210, 3170, 4430].forEach(f => this.tone(f, t, { d: .22, v: v * .1, type: 'square', to })); },
  bell(t, v = .3, f = 220, to = this.bus) { [1, 2.0, 2.76, 4.1, 5.4].forEach((r, i) => this.tone(f * r, t, { d: 3.4 - i * .5, v: v * .45 / (1 + i), to })); },
  flute(f, t, d, v = .12) { const c = this.cx, o = c.createOscillator(), o2 = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(), w = c.createBiquadFilter(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .06); o2.frequency.value = f * 2; l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + d * .6); l.connect(lg).connect(o.frequency); w.type = 'lowpass'; w.frequency.value = f * 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); const g2 = c.createGain(); g2.gain.value = .3; o.connect(w); o2.connect(g2).connect(w); w.connect(g).connect(this.mus); [o, o2, l].forEach(x => { x.start(t); x.stop(t + d + .05); }); this.noise(t, { f: f * 3, q: 3, d: d * .8, v: v * .1, a: .03, to: this.mus }); },
  pad(fs, t, d, v = .05) { const c = this.cx, g = c.createGain(), w = c.createBiquadFilter(); w.type = 'lowpass'; w.frequency.value = 1100; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); w.connect(g).connect(this.mus); fs.forEach((f, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = i * 4 - 5; o.connect(w); o.start(t); o.stop(t + d + .05); }); },
  /* ---- 曲牌：以宫调五声写成的短句，按场次循环 ---- */
  note(d, base = 293.66) { const S = [0, 2, 4, 7, 9]; const o = Math.floor(d / 5), i = ((d % 5) + 5) % 5; return base * Math.pow(2, (S[i] + o * 12) / 12); },
  MOOD: {
    open: { bpm: 72, fl: [[0, 5, 3], [3, 4, 1], [4, 3, 2], [6, 2, 2], [8, 3, 3], [11, 1, 1], [12, 0, 4]], pk: [0, null, 2, 5, null, 3, null, 7], pad: 1, dr: [0, 12] },
    court: { bpm: 84, pk: [5, null, 7, 5, 3, null, 2, 3, 5, null, 3, 2, 0, null, 2, null], fl: [[0, 5, 2], [2, 7, 2], [4, 8, 3], [8, 7, 2], [10, 5, 2], [12, 3, 4]], pad: 1, bl: [0, 8] },
    sneak: { bpm: 104, pk: [0, null, 2, null, 3, 2, null, 0, null, 3, null, 5, 3, null, 2, null], cl: [0, 3, 6, 10, 12], sg: [7, 15] },
    fight: { bpm: 152, pk: [0, 0, 3, 0, 5, 3, 0, 3, 7, 5, 3, 5, 3, 2, 0, 2], dr: [0, 3, 4, 6, 8, 10, 11, 12, 14], cl: [0, 2, 4, 6, 8, 10, 12, 14], cy: [4, 12], sg: [6, 14], gg: 32 },
    war: { bpm: 138, dr: [0, 2, 3, 4, 6, 8, 9, 10, 12, 13, 14, 15], cy: [0, 8], gg: 16, pk: [-5, null, -5, -2, null, -5, 0, null, -5, null, -5, -3, -2, null, -3, null], fl: [[0, 0, 4], [4, 2, 2], [6, 3, 2], [8, 5, 6]], flv: .09 },
    chase: { bpm: 168, pk: [5, 7, 8, 10, 8, 7, 5, 3, 5, 3, 2, 0, 2, 3, 5, 7], cl: [0, 4, 8, 10, 12], sg: [4, 12], dr: [0, 8, 11] },
    forge: { bpm: 80, dr: [0, 6, 8, 14], pk: [-5, null, null, -4, null, null, -2, null, -5, null, null, -4, null, -7, null, null], pad: -1 },
    zen: { bpm: 60, bl: [0], pad: 0, fl: [[2, 5, 4], [7, 3, 3], [11, 2, 4]], flv: .06, cl: [0, 4, 8, 12] },
    edge: { bpm: 66, pad: 1, pk: [0, null, 5, null, 8, null, 7, null, 3, null, 7, null, 5, null, null, null], fl: [[4, 8, 4], [10, 7, 5]], flv: .06 },
    end: { bpm: 64, pad: 0, pk: [0, null, 3, null, 5, null, 3, null, -2, null, 2, null, 3, null, 2, null], fl: [[0, 5, 3], [3, 7, 1], [4, 5, 2], [6, 3, 2], [8, 2, 3], [11, 3, 1], [12, 0, 4]], flv: .1 },
  },
  step(m, i, t, sp) {      // i：十六分音符序号
    const M = this.MOOD[m]; if (!M) return; const b = i % 16, bar = Math.floor(i / 16), fill = bar % 4 === 3;
    if (M.pk) { let d = M.pk[b]; if (d != null) { if (bar % 2 && b > 10) d += hash(i) > .5 ? 1 : 0; this.pluck(this.note(d, 293.66), t, .3 + (b % 4 ? 0 : .1), .6); if (!(b % 8)) this.pluck(this.note(d - 5, 293.66), t, .22, .35); } }
    if (M.dr?.includes(b) || (fill && M.dr && b > 11)) this.drum(t, b % 8 ? .3 : .55, b % 4 ? 130 : 88);
    if (M.cl?.includes(b)) this.clap(t, m === 'zen' ? .06 : .1, m === 'zen' ? 820 : 1900);
    if (M.cy?.includes(b)) this.cym(t, .1); if (M.sg?.includes(b)) this.gong(t, .13, 620, this.mus, true); if (M.gg && i % M.gg === 0) this.gong(t, .28, 190, this.mus); if (M.bl?.includes(b)) this.bell(t, .22, bar % 2 ? 196 : 146.8, this.mus);
    if (M.fl && (bar % 4 !== 3 || m === 'open')) for (const [q, d, l] of M.fl) if (q === b) this.flute(this.note(d + (bar % 4 === 2 && q > 7 ? 1 : 0), 587.33), t, l * sp * .96, M.flv || .1);
    if (M.pad != null && b === 0) this.pad([[0, 2, 3], [-2, 0, 3], [1, 3, 5], [0, 3, 5]][bar % 4].map(d => this.note(d, M.pad < 0 ? 110 : 146.8)), t, 16 * sp, .05);
  },
  fx(n, t, v = 1) {
    const T1 = this.bus; const F = {
      clang: () => { const f = 1500 + Math.random() * 900;[1, 1.52, 2.31, 3.1].forEach((r, i) => this.tone(f * r, t, { d: .28 - i * .04, v: .09 * v / (1 + i * .4), type: 'triangle' })); this.noise(t, { f: 4200, q: .8, d: .06, v: .22 * v }); this.tone(180, t, { f2: 70, d: .1, v: .2 * v }); },
      hit: () => { this.tone(170, t, { f2: 48, d: .22, v: .6 * v }); this.noise(t, { f: 900, d: .1, v: .35 * v }); this.clap(t, .16, 1300, T1); }, crash: () => { this.tone(120, t, { f2: 30, d: .9, v: .8 * v }); this.noise(t, { f: 700, f2: 120, q: .5, d: .9, v: .7 * v }); this.gong(t, .3 * v, 170); this.cym(t, .3, T1); },
      gong: () => this.gong(t, .55 * v, 165), drum: () => { [0, .14, .28].forEach((d, i) => this.drum(t + d, .4 + i * .15, 90, T1)); }, whoosh: () => this.noise(t, { f: 300, f2: 2600, q: 1.2, a: .16, d: .5, v: .42 * v }), magic: () => { for (let i = 0; i < 9; i++) this.tone(this.note(i + 3, 587), t + i * .035, { d: .5, v: .05 }); this.noise(t, { f: 900, f2: 6000, q: 1, a: .08, d: .5, v: .16 }); this.gong(t, .16, 520, T1, true); },
      thunder: () => { this.noise(t, { f: 180, f2: 50, q: .4, d: 2.2, v: 1.1, type: 'lowpass' }); this.noise(t, { f: 2400, f2: 300, q: .5, d: .25, v: .5 }); this.tone(70, t, { f2: 26, d: 1.4, v: .5 }); }, bell: () => this.bell(t, .4 * v, 164.8), neigh: () => { const o = this.tone(900, t, { d: .8, v: .05, type: 'sawtooth', f2: 420 }); const l = this.cx.createOscillator(), g = this.cx.createGain(); l.frequency.value = 15; g.gain.value = 90; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + .9); }, bark: () => [0, .22].forEach(d => { this.tone(420, t + d, { f2: 170, d: .11, v: .22, type: 'sawtooth' }); this.noise(t + d, { f: 900, d: .08, v: .25 }); }),
      gulp: () => [0, .3, .6].forEach(d => this.tone(190, t + d, { f2: 420, d: .1, v: .2 })), beans: () => { for (let i = 0; i < 7; i++) this.clap(t + i * .13 + Math.random() * .05, .07, 2400 + Math.random() * 900, T1); }, blow: () => this.noise(t, { f: 1400, f2: 500, q: .8, a: .15, d: 1, v: .3 }), wind: () => this.noise(t, { f: 420, f2: 900, q: 2, a: 1.6, d: 4, v: .22 }), fire: () => { this.noise(t, { f: 500, q: .5, a: .3, d: 4, v: .3 }); for (let i = 0; i < 16; i++) this.noise(t + Math.random() * 4, { f: 2600, q: 3, d: .03, v: .25 }); },
      splash: () => { this.noise(t, { f: 1800, f2: 500, q: .6, d: .6, v: .5 }); for (let i = 0; i < 5; i++) this.tone(500 + Math.random() * 900, t + .1 + i * .07, { f2: 1500, d: .05, v: .06 }); }, chirp: () => { for (let i = 0; i < 5; i++) this.tone(3200, t + i * .16, { f2: 4400, d: .07, v: .06 }); }, eagle: () => this.tone(2600, t, { f2: 1300, d: .7, v: .06, type: 'sawtooth', a: .05 }), bow: () => { this.tone(320, t, { f2: 180, d: .2, v: .25, type: 'triangle' }); this.noise(t, { f: 2000, f2: 700, q: 2, d: .2, v: .25 }); }, chain: () => { for (let i = 0; i < 8; i++) this.tone(2400 + Math.random() * 1800, t + i * .05, { d: .07, v: .05, type: 'triangle' }); },
      ringfall: () => { for (let i = 0; i < 14; i++) this.tone(1900 - i * 40 + (i % 2) * 260, t + i * .09, { d: .12, v: .06 }); }, brush: () => this.noise(t, { f: 2600, f2: 1200, q: 1.4, a: .1, d: .5, v: .16 }), horn: () => { [146.8, 147.9, 220].forEach(f => this.tone(f, t, { a: .3, d: 2.4, v: .12, type: 'sawtooth', f2: f * 1.01 })); },
    }; F[n]?.();
  },
  /* 随影片时间前视调度 */
  tick(id, music, sfx, t, dur) {
    if (!this.cx || this.cx.state !== 'running') return; if (this.key !== id) { this.key = id; this.last = null; } const a = this.last ?? t - .001, b = t + .22; if (a > b + 1 || t - a > 1) { this.last = t; return; } if (b <= a) return; const at = x => this.cx.currentTime + Math.max(0, x - t);
    for (const [q, n, v] of sfx) if (q > a && q <= b) this.fx(n, at(q), v); const M = this.MOOD[music]; if (M) { const sp = 60 / M.bpm / 4 * (M.bpm < 100 ? 2 : 1); for (let i = Math.max(0, Math.floor(a / sp)); i * sp <= b; i++) if (i * sp > a && i * sp < dur - .6) this.step(music, i, at(i * sp), sp); } this.last = b;
  },
};
/* 配音：录音在 voice/ 里（tools/dub 生成），按影片时间播放。拖动、暂停之后能从句子中间接上 */
const Voice = {
  on: true, raw: {}, buf: new Map(), busy: new Set(), cur: null, hold: 0,
  info(id, k) { return typeof DUB === 'undefined' ? null : DUB.line[id + '_' + k]; },      // [秒数, 混响, 回声, 开口大小（每 .05 秒一位）]
  add(o) { Object.assign(this.raw, o); },
  load() { if (typeof DUB === 'undefined') return; for (const f of DUB.files) { const s = document.createElement('script'); s.src = `voice/${f}.js`; s.async = false; document.head.append(s); } },
  /* 说到第 t 秒时嘴张多大，0–1 */
  mouth(id, k, t) { const v = this.info(id, k); if (!v) return .2 + .7 * Math.abs(Math.sin(t * 13) * Math.cos(t * 5.3)); const x = clamp(t * 20, 0, v[3].length - 1), i = Math.floor(x); return lerp(+v[3][i], +(v[3][i + 1] ?? 0), x - i) / 9; },
  async ready(key) {      // 解码，最多留 24 句
    if (this.buf.has(key) || this.busy.has(key) || !this.raw[key]) return; this.busy.add(key);
    try { const b = atob(this.raw[key]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); this.buf.set(key, await Sound.cx.decodeAudioData(u.buffer)); if (this.buf.size > 24) this.buf.delete(this.buf.keys().next().value); } catch (e) { console.warn('配音解码失败', key, e); delete this.raw[key]; } this.busy.delete(key);
  },
  start(key, off = 0, when = Sound.cx.currentTime) {
    const c = Sound.cx, b = this.buf.get(key), v = DUB.line[key], s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.setValueAtTime(off > .05 ? 0 : 1, when); g.gain.linearRampToValueAtTime(1, when + .03); s.connect(g).connect(Sound.vox);
    if (v[1]) { const w = c.createGain(); w.gain.value = v[1]; g.connect(w).connect(Sound.hall); } if (v[2]) { const w = c.createGain(); w.gain.value = v[2]; g.connect(w).connect(Sound.echo); }
    s.start(when, off); Sound.duck(true, when); return this.cur = { key, s, g, t0: when - off };
  },
  stop() { const v = this.cur; if (!v) return; const t = Sound.cx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .02); v.s.stop(t + .15); this.cur = null; Sound.duck(false, t); },
  /* 正在说话时，按声音算出的影片时间；没人说话返回 null */
  clock() { const v = this.cur, c = Sound.cx; return v && c.state === 'running' ? v.film + c.currentTime - v.t0 : null; },
  /* 每帧一次：该说哪句、说到了哪里 */
  tick(s, t) {
    const c = Sound.cx; if (!c || c.state !== 'running') return; let k = -1; if (this.on) s.lines.forEach((l, i) => { const v = this.info(s.id, i); if (!v) return; if (t >= l[0] && t < l[0] + v[0] - .05) k = i; else if (l[0] > t && l[0] < t + 8) this.ready(s.id + '_' + i); });
    if (k < 0) return this.stop(); const key = s.id + '_' + k, off = t - s.lines[k][0]; if (this.cur?.key === key && Math.abs(c.currentTime - this.cur.t0 - off) < .3) return;
    this.stop(); if (!this.buf.has(key)) return this.ready(key); if (performance.now() > this.hold) this.start(key, off < .06 ? 0 : off).film = s.t0 + s.lines[k][0];
  },
};
