/* stage.js —— 舞台：灯光、天色、镜头、对打编排、音效清单 */
const ENV = {
  heaven: { exp: .84, sky: [0x2f7fa8, 0xbfe0dc, 0xf3dcae], sun: [.5, .8, .55], sunC: 0xfff0d0, sunI: 3.0, hemi: [0xcfe6f2, 0xe0b890, 1.5], fog: [0xd6e4dc, 40, 210], cloudK: .85, disc: [.4, .35, -1], discR: .07 },
  noon: { exp: .93, sky: [0x2a78a6, 0xc6e4da, 0x8fc0a0], sun: [.55, .9, .5], sunC: 0xfff2d6, sunI: 3.1, hemi: [0xcfe8f4, 0xa8b070, 1.35], fog: [0xc4e0d6, 35, 170], cloudK: .8, disc: [-.5, .4, -1], discR: .06 },
  dawn: { exp: .95, sky: [0x23527a, 0xf6b98a, 0xf0d2a8], sun: [-.6, .45, .6], sunC: 0xffd2a0, sunI: 3.2, hemi: [0xb8cce0, 0xd89a78, 1.2], fog: [0xf2c8a4, 40, 200], cloud: 0xffe6cf, cloudK: .8, disc: [.15, .16, -1], discR: .12, discC: 0xffb070 },
  peach: { sky: [0x4f9fb8, 0xf6d9cc, 0xf0c8b0], sun: [.5, .85, .5], sunC: 0xfff0dc, sunI: 3.0, hemi: [0xe6e0f0, 0xb0b878, 1.45], fog: [0xf2d8cc, 22, 110], cloudK: .7 },
  war: { sky: [0x3a2a3a, 0xc8643a, 0x6a4a3a], sun: [-.6, .55, .5], sunC: 0xffc890, sunI: 3.1, hemi: [0x9a8a9a, 0x7a5a40, 1.15], fog: [0xb86a46, 35, 170], cloud: 0x4a2a30, cloudK: .85, disc: [-.3, .14, -1], discR: .1, discC: 0xff6a30 },
  dusk: { sky: [0x1c2350, 0xe0683a, 0x5a3a3a], sun: [-.7, .4, .3], sunC: 0xffa060, sunI: 3.2, hemi: [0x7a80b0, 0x7a4a40, 1.1], fog: [0xa8553e, 35, 180], cloud: 0x3a2040, cloudK: .8, disc: [-.6, .1, -1], discR: .12, discC: 0xff5a2a, stars: .5 },
  storm: { sky: [0x12182c, 0x3a4a68, 0x2a2a3a], sun: [.4, .8, .6], sunC: 0xcfdcff, sunI: 2.3, hemi: [0x6a7aa0, 0x4a3a3a, 1.05], fog: [0x323c56, 30, 130], cloud: 0x0c1020, cloudK: .9 },
  forge: { sky: [0x1c0c12, 0x5a2016, 0x3a140e], sun: [.3, .8, .6], sunC: 0xffc08a, sunI: 2.3, hemi: [0x7a4a50, 0x8a3a1a, 1.0], fog: [0x4a1c14, 20, 80], cloudK: .3, cloud: 0x7a2a16 },
  buddha: { exp: .74, sky: [0x7a4a2a, 0xf6d28a, 0xf3dcae], sun: [.35, .8, .7], sunC: 0xfff0c8, sunI: 3.0, hemi: [0xffe6c0, 0xd89a68, 1.45], fog: [0xf2d6a0, 45, 230], cloud: 0xfff4d8, cloudK: .9, disc: [0, .3, -1], discR: .22, discC: 0xffe6a8 },
  edge: { sky: [0x1c2f5a, 0x8a7ab0, 0xe8a890], sun: [.6, .6, .6], sunC: 0xffe0d0, sunI: 2.8, hemi: [0xb0b0e0, 0xc08a80, 1.3], fog: [0x9a86b0, 30, 130], cloud: 0xf0c0c0, cloudK: .8, stars: .8 },
};
/* 台词长的地方，画面放慢等它。hold: [[起, 止, 多出的秒数], ...]，起止用编排时间（镜头、动作、音效）；台词和 dur 用放映时间 */
const toBeat = (H, t) => { for (const [a, b, x] of H || []) { if (t >= b + x) t -= x; else { if (t > a) t = a + (t - a) * (b - a) / (b - a + x); break; } } return t; };
const toFilm = (H, t) => { let add = 0; for (const [a, b, x] of H || []) add += x * clamp((t - a) / (b - a)); return t + add; };
const SCENES = [];
const scene = d => SCENES.push(d);

class Stage {
  constructor(d) {
    this.d = d; this.dur = d.dur; const e = this.env = { ...ENV[d.env], ...(d.envX || {}) }; const s = this.scene = new T.Scene();
    s.fog = new T.Fog(e.fog[0], e.fog[1], e.fog[2]); this.sky = makeSky(e); s.add(this.sky);
    this.hemi = new T.HemisphereLight(e.hemi[0], e.hemi[1], e.hemi[2]); s.add(this.hemi);
    this.sun = new T.DirectionalLight(e.sunC, e.sunI); this.sunD = V(...e.sun).normalize(); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03; s.add(this.sun, this.sun.target);
    this.fill = new T.DirectionalLight(0xfff0e0, e.fill ?? .6); s.add(this.fill, this.fill.target);
    this.cam = new T.PerspectiveCamera(40, 16 / 9, .1, 900); this.fx = new FX(); this.fx.cam = this.cam; s.add(this.fx);
    this.actors = []; this.trails = []; this.sfx = [...(d.sfx || [])]; this.shakes = [...(d.shakes || [])]; this.shadow = d.shadow || [0, 0, 0, 13]; this.flashes = d.flashes || [];
    this.update = d.build(this); if (d.hold) this.sfx = this.sfx.map(([t, ...r]) => [toFilm(d.hold, t), ...r]);
  }
  add(...o) { o.forEach(x => this.scene.add(x)); return o[0]; }
  act(a, name) { if (name) a.name = name; this.actors.push(a); this.scene.add(a); return a; }
  trail(a, c) { const t = new Trail(a.tA, a.tB, c); t.owner = a; this.scene.add(t); this.trails.push(t); return t; }
  ride(a, s = 1.15, c, d) { const m = cloudlet(s, c, d); m.position.y = -.02; a.add(m); a.cloudM = m; return m; }
  hit(t, p, o = {}) { (this.hits ||= []).push([t, p, o]); this.sfx.push([t, o.snd || 'clang', o.vol]); if (o.shake !== 0) this.shakes.push([t, o.shake || .06]); }
  change(t, p, s = 1.2) { (this.puffs ||= []).push([t, p, s]); this.sfx.push([t, 'magic']); }
  /* 对打：双方环绕 c 游走，1.25 秒一换攻守，击点自动出火花与兵刃声 */
  duel(A, B, { t0, t1, c = [0, 0, 0], r = 1.35, sp = .5, rot = 0, hop = 0, h = 1.3, face = true, color }) {
    const kA = [], kB = [], n = Math.ceil((t1 - t0) / 1.25), S = [['atkA', 'guard'], ['guard', 'atkB'], ['atkB', 'guard'], ['guard', 'atkA'], ['spin', 'guard'], ['guard', 'atkA'], ['atkA', 'atkB']];
    for (let i = 0; i < n; i++) { const p = S[i % S.length]; kA.push([t0 + i * 1.25, p[0], 0, .18]); kB.push([t0 + i * 1.25, B.trailless ? p[1] : p[1], 0, .18]); }
    const pos = (t, s) => { const u = t - t0, a = rot + sp * u + Math.sin(u * .9) * .35, R = r + .16 * Math.sin(t * 1.6 * TAU + 1.2) * (s > 0 ? 1 : .8); return [c[0] + Math.sin(a) * R * s, c[1] + (hop ? Math.abs(Math.sin(u * 1.3 + (s > 0 ? 0 : 1))) * hop : 0), c[2] + Math.cos(a) * R * s]; };
    for (let k = Math.ceil(t0 * 1.6); k / 1.6 < t1; k++) { const q = (k + .45) / 1.6; if (q < t0 + .2 || q > t1) continue; const a = pos(q, 1); this.hit(q, [c[0], c[1] + h + (a[1] - c[1]) * .6 + Math.sin(k * 3) * .2, c[2]], { shake: .035, color, vol: .7 + .3 * hash(k) }); }
    return t => { if (t < t0 || t >= t1) return false; A.pose(t, kA); B.pose(t, kB); A.at(...pos(t, 1)); B.at(...pos(t, -1)); if (face) { A.look(B.position.x, B.position.z); B.look(A.position.x, A.position.z); } return true; };
  }
  /* 镜头表：[t, 位置, 看点, 末位置, 末看点, 视角] */
  camera(t, asp) {
    const L = this.d.cam; let i = 0; while (i < L.length - 1 && L[i + 1][0] <= t) i++; const s = L[i], e = L[i + 1] ? L[i + 1][0] : toBeat(this.d.hold, this.dur), k = lin(t, s[0], e), kk = lerp(k, smooth(k), .6);
    const P = s[1], Q = s[2], P2 = s[3] || P, Q2 = s[4] || Q; let p, q, f = s[5] || 38;
    if (typeof P === 'function') { const r = P(t, k); p = r[0]; q = r[1]; f = r[2] || f; } else { p = P.map((v, j) => lerp(v, P2[j], kk)); q = Q.map((v, j) => lerp(v, Q2[j], kk)); }
    let sh = 0; for (const [a, m] of this.shakes) if (t >= a && t < a + .7) sh += m * Math.exp(-(t - a) * 6);
    const d = V(p[0] - q[0], p[1] - q[1], p[2] - q[2]).length(); sh = Math.min(sh, .4) * Math.min(1, d * .12 + .3);
    this.cam.position.set(p[0] + Math.sin(t * .7) * .012 * d * .3 + Math.sin(t * 71) * sh, p[1] + Math.cos(t * .9) * .01 * d * .3 + Math.cos(t * 83) * sh, p[2]); this.cam.lookAt(q[0], q[1], q[2]);
    if (asp < 1.6) f = Math.min(88, 2 * Math.atan(Math.tan(f * PI / 360) * Math.min(1.6 / asp, 2.1)) * 180 / PI);
    this.cam.fov = f; this.cam.aspect = asp; this.cam.updateProjectionMatrix(); this.shot = i;
  }
  tick(t, asp, speaker, open = 0) {
    t = toBeat(this.d.hold, t);
    this.fx.begin(); for (const a of this.actors) { a.talkK = speaker && a.name === speaker ? open : 0; a.say?.(a.talkK); }
    this.camera(t, asp); this.cam.updateMatrixWorld(); this.sky.position.copy(this.cam.position);
    this.update(t); this.fill.position.copy(this.cam.position).y += 2; this.cam.getWorldDirection(_v); this.fill.target.position.copy(this.cam.position).addScaledVector(_v, 5);
    for (const [q, p, o] of this.hits || []) { this.fx.burst(t, q, p, o); if (o.ring) this.fx.ring(t, q, p, { r: o.ring, color: o.color }); }
    for (const [q, p, s] of this.puffs || []) this.fx.puff(t, q - .12, p, s);
    this.fx.end();
    for (const a of this.actors) if (a.disc) { const s = a.cur === 'spin', o = a.cur === 'overhead'; a.disc.visible = s || o; a.disc.rotation.set(o ? PI / 2 : 0, o ? 0 : PI / 2, 0); }
    for (const r of this.trails) { r.k = /^atk/.test(r.owner.cur) && r.owner.visible ? 1 : 0; r.visible = r.k > 0; r.step(t); }
    const f = typeof this.shadow === 'function' ? this.shadow(t) : this.shadow, sh = this.sun.shadow.camera, R = f[3];
    this.sun.target.position.set(f[0], f[1], f[2]); this.sun.position.set(f[0], f[1], f[2]).addScaledVector(this.sunD, 60); if (sh.right !== R) { sh.left = sh.bottom = -R; sh.right = sh.top = R; sh.near = 1; sh.far = 140; sh.updateProjectionMatrix(); }
    G.uFogC.value.copy(this.scene.fog.color); G.uFogN.value = this.scene.fog.near; G.uFogF.value = this.scene.fog.far; G.uSunV.value.copy(this.sunD).transformDirection(this.cam.matrixWorldInverse);
    let fl = 0; for (const [a, m = 1, l = .4] of this.flashes) if (t >= a && t < a + l) fl = Math.max(fl, m * (1 - (t - a) / l)); return fl;
  }
}
