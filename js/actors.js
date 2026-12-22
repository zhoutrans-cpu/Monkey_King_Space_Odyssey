/* actors.js —— 人物。统一骨架：root > body > torso > head / arms；body > legs */
const C = { ink: 0x241816, gold: 0xf2b632, gold2: 0xc9821c, red: 0xc3281f, cinnabar: 0xd8432a, blue: 0x1f5f8f, azur: 0x2f86a8, green: 0x2f8a63, jade: 0x7cc3a0, white: 0xf6eee0, cream: 0xf0dcb4,
  purple: 0x6a3f86, black: 0x2a2428, iron: 0x3a3a44, skin: 0xf3c9a2, skin2: 0xd99a6c, pink: 0xf0a0a8, brown: 0x7a4a26, fur: 0xb8702c, fur2: 0xf0cf94, silver: 0xcfd6de, stone: 0x8b8a86 };

const REST = { y: 0, body: [0, 0, 0], torso: [0, 0, 0], head: [0, 0, 0], aL: [.05, 0, .16, -.18], aR: [.05, 0, .16, -.18], lL: [0, .04, .02], lR: [0, .04, .02], wp: [0, 0, 0] };
const KEYS = Object.keys(REST);
/* 姿势库：每个函数返回对静止姿势的覆盖；t 为该姿势内部时间 */
const POSE = {
  idle: t => ({ y: Math.sin(t * 2.2) * .008, torso: [.02 + Math.sin(t * 2.2) * .015, 0, 0], head: [0, Math.sin(t * .7) * .12, 0] }),
  still: () => ({}),
  talk: t => ({ y: Math.sin(t * 5) * .01, torso: [.03, Math.sin(t * 1.4) * .08, 0], head: [Math.sin(t * 5.2) * .06, Math.sin(t * 1.9) * .1, 0], aR: [-.75 + Math.sin(t * 2.6) * .22, .1, .25, -1.0 + Math.sin(t * 3.4) * .25] }),
  hold: t => ({ aR: [-.45, 0, .28, -.95], wp: [.15, 0, 0], y: Math.sin(t * 2) * .006, head: [0, Math.sin(t * .8) * .1, 0] }),          // 竖持兵器
  proud: t => ({ torso: [-.1, .12, 0], head: [-.1, .15 + Math.sin(t) * .1, 0], aL: [.1, .5, .75, -1.75], aR: [-.45, 0, .35, -1.0], wp: [.35, 0, 0], lL: [-.1, .2, .1], lR: [.05, .16, .05], y: Math.sin(t * 2.4) * .008 }),
  point: t => ({ torso: [.1, .3, 0], head: [Math.sin(t * 7) * .05, -.15, 0], aR: [-1.5 + Math.sin(t * 7) * .06, -.2, .05, -.08], aL: [.2, .4, .7, -1.6], lL: [-.25, .1, .3], lR: [.2, .1, .15] }),
  laugh: t => ({ y: Math.abs(Math.sin(t * 9)) * .03, torso: [-.18 + Math.sin(t * 9) * .05, 0, 0], head: [-.28 + Math.sin(t * 9) * .08, 0, 0], aL: [-.2, .5, .6, -1.7], aR: [-.2, .5, .6, -1.7], lL: [-.1, .2, .15], lR: [-.1, .2, .15] }),
  angry: t => ({ y: -.03 + Math.abs(Math.sin(t * 6)) * .05, torso: [.18, Math.sin(t * 6) * .12, 0], head: [-.05 + Math.sin(t * 12) * .06, 0, 0], aL: [-.5 + Math.sin(t * 6) * .4, 0, .4, -1.5], aR: [-.5 - Math.sin(t * 6) * .4, 0, .4, -1.5], lL: [-.2 - Math.sin(t * 6) * .3, .1, .4], lR: [-.2 + Math.sin(t * 6) * .3, .1, .4] }),
  walk: t => { const s = Math.sin(t * 6.5), c = Math.cos(t * 6.5); return { y: Math.abs(c) * .03, torso: [.05, s * .1, 0], aL: [s * .5, 0, .15, -.35], aR: [-s * .5, 0, .15, -.35], lL: [-s * .55, .03, .25 + Math.max(0, c) * .7], lR: [s * .55, .03, .25 + Math.max(0, -c) * .7] }; },
  glide: t => ({ torso: [.06, 0, Math.sin(t * 2) * .03], aL: [-.7, .2, .15, -1.1], aR: [-.7, .2, .15, -1.1], head: [.06, 0, 0] }),
  run: t => { const s = Math.sin(t * 11), c = Math.cos(t * 11); return { y: Math.abs(c) * .09, torso: [.42, s * .15, 0], head: [-.3, 0, 0], aL: [s * 1.1, 0, .2, -1.3], aR: [-s * 1.1, 0, .2, -1.3], lL: [-s * 1.0 - .2, .03, .5 + Math.max(0, c) * 1.3], lR: [s * 1.0 - .2, .03, .5 + Math.max(0, -c) * 1.3] }; },
  drunk: t => { const s = Math.sin(t * 3.6), c = Math.cos(t * 3.6); return { y: Math.abs(c) * .03, body: [Math.sin(t * 1.7) * .12, 0, Math.sin(t * 2.1) * .24], torso: [.18, s * .3, 0], head: [.15, 0, Math.sin(t * 1.9) * .3], aL: [s * .6 - .3, 0, .7, -.7], aR: [-s * .5, 0, .6, -.5], lL: [-s * .5, .12, .35 + Math.max(0, c) * .6], lR: [s * .5, .12, .35 + Math.max(0, -c) * .6] }; },
  fly: t => ({ body: [.75, 0, Math.sin(t * 2) * .06], head: [-.65, 0, 0], aL: [.5, 0, .35, -.2], aR: [-2.7, 0, .1, -.1], lL: [.25, .05, .35], lR: [-.35, .05, .9] }),
  cloud: t => ({ y: Math.sin(t * 1.8) * .03, torso: [.08, .25, 0], head: [-.02, -.2 + Math.sin(t * .9) * .1, 0], aL: [-2.05, -.55, .25, -1.35], aR: [.1, .2, .4, -.75], lL: [-.45, .1, .6], lR: [.2, .1, .1], wp: [.5, 0, 0] }),    // 手搭凉棚
  ready: t => ({ y: -.08 + Math.sin(t * 3) * .01, torso: [.12, .5, 0], head: [0, -.45, 0], aR: [-.8, 0, .5, -1.1], aL: [-1.35, .2, .3, -.6], lL: [-.65, .2, .85], lR: [.45, .2, .35], wp: [-.5, 0, .2] }),
  /* 三种循环攻势，频率相同 (1.6Hz) 便于对打 */
  atkA: t => { const p = (t * 1.6) % 1, k = p < .45 ? smooth(p / .45) : 1 - smooth((p - .45) / .55); return { y: -.05 - k * .08, torso: [-.15 + k * .5, .5 - k * .9, 0], head: [-.1, -.2 + k * .4, 0], aR: [-2.7 + k * 1.75, 0, .2, -.9 + k * .75], aL: [-2.3 + k * 1.5, .3, .1, -1.1 + k * .6], lL: [-.6 * k - .1, .15, .3 + k * .5], lR: [.5 * k, .15, .2], wp: [-.7 + k * .9, 0, 0] }; },
  atkB: t => { const p = (t * 1.6) % 1, k = p < .45 ? smooth(p / .45) : 1 - smooth((p - .45) / .55); return { y: -.06, body: [0, 0, 0], torso: [.12, 1.1 - k * 2.0, .1], head: [0, -.5 + k * 1.0, 0], aR: [-1.35, .9 - k * 1.2, .9 - k * .7, -.35], aL: [-1.1, .5 - k * .5, .3, -1.2], lL: [-.5, .25, .6], lR: [.4, .25, .3], wp: [0, -.4 + k * .8, 0] }; },
  guard: t => { const p = (t * 1.6) % 1, k = Math.exp(-(((p - .45) / .12) ** 2)); return { y: -.1 - k * .06, torso: [-.05 - k * .15, .15, 0], head: [.1, 0, 0], aR: [-1.9, .3, .25, -.7 + k * .2], aL: [-1.7, .3, .3, -.8 + k * .2], lL: [-.5, .22, .8], lR: [.35, .22, .5], wp: [-.2, 1.35, 0] }; },
  spin: t => ({ y: Math.sin(t * 6) * .02, torso: [.02, Math.sin(t * 4) * .35, 0], aR: [-1.55 + Math.sin(t * 8) * .1, .1, .2, -.35], aL: [-.6, .4, .7, -1.2], lL: [-.4, .2, .55], lR: [.3, .2, .25], wp: [t * 17, 0, 0] }),
  overhead: t => ({ torso: [-.08, Math.sin(t * 5) * .2, 0], aR: [-3.0, 0, .1, -.15], aL: [-.2, .4, .8, -1.3], lL: [-.35, .2, .6], lR: [.2, .2, .2], wp: [0, t * 16, 0] }),
  hurt: t => ({ y: -.12, body: [-.3, 0, .1], torso: [-.25, .3, 0], head: [-.3, 0, .2], aL: [-1.1, 0, .7, -.8], aR: [-.9, .2, .5, -1.3], lL: [-.5, .2, .7], lR: [.2, .2, .6] }),
  fall: () => ({ y: -.72, body: [-1.45, 0, 0], head: [.3, .3, 0], aL: [-.4, 0, 1.2, -.4], aR: [-.3, 0, 1.1, -.6], lL: [-.5, .2, .9], lR: [-.1, .25, .3] }),
  prone: t => ({ y: -.66, body: [1.42, 0, 0], head: [-.9, Math.sin(t * 3) * .15, 0], aL: [-2.5, 0, .5, -.7 + Math.sin(t * 3) * .2], aR: [-2.5, 0, .5, -.7 - Math.sin(t * 3) * .2], lL: [.1, .12, .4], lR: [.1, .12, .15] }),
  bow: t => ({ torso: [.55, 0, 0], head: [.3, 0, 0], aL: [-1.25, -.45, 0, -.75], aR: [-1.25, -.45, 0, -.75] }),
  pray: t => ({ y: Math.sin(t * 1.5) * .006, head: [.12, 0, 0], aL: [-.75, -.5, .12, -1.55], aR: [-.75, -.5, .12, -1.55] }),
  kneel: t => ({ y: -.42, torso: [.3, 0, 0], head: [.05, 0, 0], aL: [-1.1, -.45, .05, -.95], aR: [-1.1, -.45, .05, -.95], lL: [-1.4, .1, 1.5], lR: [0, .1, 1.55] }),
  kowtow: t => { const k = smooth(Math.sin(t * 2.4) * .5 + .5); return { y: -.5, torso: [.5 + k * .8, 0, 0], head: [.1, 0, 0], aL: [-1.9 - k * .5, 0, .1, -.3], aR: [-1.9 - k * .5, 0, .1, -.3], lL: [-.4, .08, 2.2], lR: [-.4, .08, 2.2] }; },
  sit: t => ({ y: -.42, torso: [.02, 0, 0], head: [Math.sin(t * 1.3) * .03, Math.sin(t * .6) * .12, 0], aL: [-.55, 0, .15, -.95], aR: [-.55, 0, .15, -.95], lL: [-1.5, .16, 1.5], lR: [-1.5, .16, 1.5] }),
  eat: t => { const k = Math.sin(t * 7) * .5 + .5; return { y: -.42, torso: [.12, 0, 0], head: [.05 + k * .12, 0, .05], aR: [-1.15, -.45, .1, -1.9 - k * .15], aL: [-.4, 0, .3, -.7], lL: [-1.5, .3, 1.7], lR: [-1.2, .4, 1.2] }; },
  drink: t => ({ y: -.42 + Math.sin(t * 6) * .006, torso: [-.22, 0, 0], head: [-.4 + Math.sin(t * 6) * .03, 0, 0], aL: [-1.55, -.4, .25, -1.35], aR: [-1.55, -.4, .25, -1.35], lL: [-1.4, .45, 1.6], lR: [-1.4, .45, 1.6] }),
  pour: t => ({ torso: [-.15, 0, 0], head: [-.45 + Math.sin(t * 9) * .05, 0, 0], aR: [-2.35, -.5, .2, -1.2], aL: [-.2, .4, .5, -1.4], lL: [-.1, .15, .1], lR: [.05, .15, .05], wp: [2.0, 0, 0] }),
  sleep: t => ({ y: -.45, torso: [.45 + Math.sin(t * 1.6) * .03, 0, .1], head: [.5, .1, .25], aL: [-.5, -.2, .1, -.9], aR: [-.5, -.2, .1, -.9], lL: [-1.45, .15, 1.5], lR: [-1.45, .15, 1.5] }),
  cast: t => ({ torso: [.06, .1, 0], head: [0, -.05, 0], aR: [-1.45, -.05, .1, -.35 + Math.sin(t * 14) * .03], aL: [-.7, -.3, .2, -1.5], lL: [-.3, .15, .3], lR: [.2, .15, .1] }),
  pluck: t => ({ head: [.1, -.35, 0], torso: [.05, 0, 0], aR: [-.9, -.5, .3, -2.1], aL: [-1.0, .3, .3, -.9] }),                 // 拔毫毛
  blow: t => ({ torso: [.15, 0, 0], head: [-.08, 0, 0], aR: [-1.3, -.35, .1, -1.55], aL: [.3, .3, .5, -.6], lL: [-.3, .1, .3] }),
  bound: t => ({ torso: [.05 + Math.sin(t * 2) * .03, Math.sin(t * 1.7) * .06, 0], head: [.0, Math.sin(t * 1.2) * .2, 0], aL: [.75, 0, -.12, -1.0], aR: [.75, 0, -.12, -1.0] }),
  shrug: t => ({ torso: [-.05, Math.sin(t * 2) * .1, 0], head: [-.12, 0, .15 + Math.sin(t * 3) * .05], aL: [-.35, .4, .5, -1.5], aR: [-.35, .4, .5, -1.5] }),
  eyes: t => ({ torso: [.25, 0, 0], head: [.2, Math.sin(t * 8) * .08, 0], aL: [-1.55, -.55, .3, -1.95 + Math.sin(t * 8) * .06], aR: [-1.55, -.55, .3, -1.95 - Math.sin(t * 8) * .06], lL: [-.3, .15, .5], lR: [-.1, .15, .3] }),
  write: t => ({ torso: [-.05, .2, 0], head: [-.15, 0, 0], aR: [-1.9 + Math.sin(t * 5) * .22, Math.sin(t * 3.3) * .3, .1, -.35], aL: [.1, .4, .7, -1.6], lL: [-.1, .12, .1], lR: [.1, .12, .1], wp: [-.4, 0, 0] }),
  command: t => ({ torso: [0, .15, 0], head: [-.05, 0, 0], aR: [-1.85 + Math.sin(t * 2) * .05, 0, .15, -.12], aL: [-.3, .3, .3, -1.4] }),
  shoot: t => ({ torso: [0, .9, 0], head: [0, -.85, 0], aL: [-1.55, .65, 0, 0], aR: [-1.45, .7, 1.1, -2.0], lL: [-.3, .2, .3], lR: [.3, .2, .2] }),
};
class Actor extends T.Group {
  constructor(o) {
    super(); this.o = o; const g = (p, x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); p.add(q); return q; };
    const L = this.L = { hip: .84, sho: .5, shoX: .27, up: .29, fo: .27, th: .39, sh: .39, hipX: .12, neck: .62, ...(o.L || {}) };
    this.body = g(this, 0, L.hip, 0); this.torso = g(this.body, 0, 0, 0); this.head = g(this.torso, 0, L.neck, 0); this.jaw = g(this.head, 0, .12, .1);
    this.arm = [1, -1].map(s => { const a = g(this.torso, s * L.shoX, L.sho, 0), e = g(a, 0, -L.up, 0), h = g(e, 0, -L.fo, 0); return { a, e, h, s }; });
    this.leg = [1, -1].map(s => { const a = g(this.body, s * L.hipX, 0, 0), e = g(a, 0, -L.th, 0); return { a, e, s }; });
    this.hL = this.arm[0].h; this.hR = this.arm[1].h; this.wp = new T.Group(); this.hR.add(this.wp); this.wpL = new T.Group(); this.hL.add(this.wpL);
    this.name = o.name || ''; this.talkK = 0;      // 说话时嘴张多大，0–1
  }
  /* keys=[[t,'pose'],...]：切换时交叉过渡 */
  pose(t, keys, fade = .3) {
    if (typeof keys === 'string') keys = [[-1e3, keys]];
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    this.cur = keys[i][1];
    const get = j => ({ ...REST, ...POSE[keys[j][1]](t - (keys[j][2] ?? 0)) });
    let P = get(i); const k = i ? smooth((t - keys[i][0]) / (keys[i][3] ?? fade)) : 1;
    if (k < 1) { const Q = get(i - 1), R = {}; for (const n of KEYS) R[n] = Array.isArray(P[n]) ? P[n].map((v, j) => lerp(Q[n][j], v, k)) : lerp(Q[n], P[n], k); P = R; }
    this.apply(P); return this;
  }
  apply(P) {
    this.body.position.y = this.L.hip + P.y; this.body.rotation.set(...P.body); this.torso.rotation.set(...P.torso); this.head.rotation.set(P.head[0], P.head[1], P.head[2]);
    [P.aL, P.aR].forEach((a, i) => { const m = this.arm[i]; m.a.rotation.set(a[0], m.s * a[1], m.s * a[2]); m.e.rotation.x = a[3]; });
    [P.lL, P.lR].forEach((a, i) => { const m = this.leg[i]; m.a.rotation.set(a[0], 0, m.s * a[1]); m.e.rotation.x = a[2]; });
    this.wp.rotation.set(...P.wp);
    const k = this.talkK; this.head.rotation.x -= .07 * k; this.jaw.rotation.x = .42 * k; if (this.mouth) this.mouth.scale.set(1 - .12 * k, .25 + 1.45 * k, 1);
    if (this.plume) this.plume.rotation.x = -Math.sin(P.body[0] + P.torso[0] + P.head[0]); if (this.tail) this.tail.rotation.x = -ramp(P.body[0], .8, 1.4) * (P.body[0] + .6);      // 趴下时尾巴平拖在地上，不从头后面翘出来
    if (this.trail) { this.updateMatrixWorld(true); }
  }
  at(x, y, z, ry) { this.position.set(x, y, z); if (ry !== undefined) this.rotation.y = ry; return this; }
  /* 走位：keys=[[t,x,y,z],...]；沿前进方向转身 */
  path(t, keys, face = true, ease = smooth) {
    const [x, y, z] = kf(t, keys, ease); this.position.set(x, y, z);
    if (face) { const [a, , b] = kf(t + .06, keys, ease), [c, , d] = kf(t - .06, keys, ease); if (Math.hypot(a - c, b - d) > 1e-4) this.rotation.y = Math.atan2(a - c, b - d); }
    return this;
  }
  look(x, z) { this.rotation.y = Math.atan2(x - this.position.x, z - this.position.z); return this; }
}

/* ---------- 兵器 ---------- */
const WEAPON = {
  staff(b, L = 2.0, r = .032) {     // 两头金箍，中间一段乌铁
    b.add(Cyl(r, r, L, 10), C.iron, { r: [PI / 2, 0, 0], metal: .7 });
    for (const s of [1, -1]) { b.add(Cyl(r * 1.35, r * 1.35, L * .13, 12), C.gold, { r: [PI / 2, 0, 0], p: [0, 0, s * L * .44], metal: 1 }); b.add(Tor(r * 1.35, r * .35, TAU, 14), C.gold2, { p: [0, 0, s * L * .37], metal: 1 }); }
  },
  sword(b) { b.add(Box(.05, .012, .85), C.silver, { p: [0, 0, .5], metal: 1 }); b.add(Box(.17, .04, .05), C.gold, { p: [0, 0, .07], metal: 1 }); b.add(Cyl(.02, .02, .2), C.red, { r: [PI / 2, 0, 0], p: [0, 0, -.04] }); b.add(Cyl(.015, .05, .22, 6), C.red, { r: [-PI / 2, 0, 0], p: [0, -.02, -.24], wave: .05 }); },
  saber(b) { b.add(Tube([[0, 0, .08], [0, .02, .4], [0, .1, .8]], .05, 10, 5), C.silver, { s: [.25, 1, 1], metal: 1 }); b.add(Cyl(.02, .02, .22), C.brown, { r: [PI / 2, 0, 0] }); b.add(Cyl(.08, .08, .03), C.gold, { r: [PI / 2, 0, 0], p: [0, 0, .1], metal: 1 }); },
  axe(b) { b.add(Cyl(.03, .035, 2.2, 8), C.brown, { r: [PI / 2, 0, 0] }); for (const s of [1, -1]) b.add(new T.CylinderGeometry(.42, .42, .05, 20, 1, false, -.9, 1.8), C.silver, { r: [0, 0, PI / 2], p: [0, s * .06, .9], s: [1, 1, 1], metal: 1, base: new T.Matrix4().makeTranslation(0, 0, .9).multiply(new T.Matrix4().makeRotationX(s > 0 ? -PI / 2 : PI / 2)).multiply(new T.Matrix4().makeTranslation(0, 0, -.9)) }); b.add(Sph(.07), C.gold, { p: [0, 0, 1.12], metal: 1 }); b.add(Cyl(.04, .1, .25, 8), C.red, { r: [-PI / 2, 0, 0], p: [0, 0, .55], wave: .04 }); },
  spear(b, L = 2.3) { b.add(Cyl(.022, .022, L, 8), C.red, { r: [PI / 2, 0, 0] }); b.add(new T.ConeGeometry(.06, .3, 4), C.silver, { r: [PI / 2, 0, 0], p: [0, 0, L / 2 + .13], s: [1, 1, .5], metal: 1 }); b.add(Cyl(.02, .09, .18, 8), C.cinnabar, { r: [PI / 2, 0, 0], p: [0, 0, L / 2 - .1], wave: .04 }); },
  trident(b) {                      // 三尖两刃刀
    b.add(Cyl(.026, .026, 2.1, 8), C.black, { r: [PI / 2, 0, 0], metal: .5 }); b.add(Tor(.05, .02), C.gold, { p: [0, 0, 1.0], metal: 1 });
    b.add(new T.ConeGeometry(.1, .75, 4), C.silver, { r: [PI / 2, 0, 0], p: [0, 0, 1.4], s: [1, 1, .22], metal: 1 });
    for (const s of [1, -1]) b.add(Taper([[s * .04, 0, 1.05], [s * .17, 0, 1.15], [s * .16, 0, 1.5]], .05, .008, 10, 5), C.silver, { s: [1, .5, 1], metal: 1 });
  },
  whip(b) { for (let i = 0; i < 9; i++) b.add(Cyl(.045 - i * .003, .05 - i * .003, .1, 6), i % 2 ? C.gold2 : C.gold, { r: [PI / 2, 0, 0], p: [0, 0, .15 + i * .11], metal: 1 }); b.add(Cyl(.025, .025, .25), C.red, { r: [PI / 2, 0, 0] }); },
  whisk(b) { b.add(Cyl(.018, .022, .5, 8), C.brown, { r: [PI / 2, 0, 0], p: [0, 0, .1] }); b.add(Taper([[0, 0, .33], [0, -.05, .43], [0, -.13, .34], [0, -.16, .1], [0, -.15, -.25]], .025, .075, 16, 10), C.white, { wave: v => .05 * clamp(.3 - v.z) }); },
  pagoda(b) { for (let i = 0; i < 5; i++) { const s = 1 - i * .15; b.add(Cyl(.1 * s, .11 * s, .09, 8), C.gold, { p: [0, .06 + i * .11, 0], metal: 1 }); b.add(Cyl(.05 * s, .17 * s, .035, 8), C.cinnabar, { p: [0, .12 + i * .11, 0] }); } b.add(new T.ConeGeometry(.03, .16, 8), C.gold, { p: [0, .68, 0], metal: 1 }); },
  mirror(b) { b.add(Cyl(.3, .3, .04, 24), C.gold, { r: [PI / 2, 0, 0], metal: 1 }); b.add(Cyl(.25, .25, .05, 24), 0xcff2ff, { r: [PI / 2, 0, 0], glow: .5 }); b.add(Cyl(.025, .025, .3), C.gold2, { p: [0, -.42, 0], metal: 1 }); },
  vase(b) { b.add(Lathe([[0, 0], [.07, 0], [.1, .08], [.09, .18], [.035, .26], [.05, .32]]), C.white); b.add(Taper([[0, .3, 0], [.04, .5, .02], [.16, .6, .05]], .012, .004), C.green); for (let i = 0; i < 9; i++) b.add(Sph(.035, 8, 6), C.jade, { p: [.02 + i * .016, .4 + i * .024, (i % 2 - .5) * .05], s: [1, .5, 1.6] }); },
  basket(b) { b.add(Lathe([[.02, 0], [.16, .02], [.22, .16], [.2, .16]]), 0xb98a45); b.add(Tor(.19, .014, PI), 0x8a5a26, { p: [0, .15, 0] }); for (let i = 0; i < 5; i++) peachGeo(b, [Math.cos(i * 1.26) * .1, .17, Math.sin(i * 1.26) * .1], .085); },
  jar(b, s = 1) { b.add(Lathe([[0, 0], [.13, 0], [.24, .16], [.22, .34], [.12, .44], [.15, .5], [.11, .5]]), v => v.y > .36 ? 0x8c4a22 : mix(0x5a2c18, 0xb0602c, v.y * 2.6), { s, metal: .25 }); b.add(Cyl(.17, .1, .05), C.red, { p: [0, .47 * s, 0], s }); },
  gourd(b, c = C.cinnabar) { b.add(Lathe([[0, 0], [.09, .01], [.13, .1], [.09, .19], [.045, .23], [.075, .3], [.05, .37], [.02, .4], [.025, .45], [0, .45]]), c, { metal: .3 }); b.add(Tor(.05, .014), C.gold, { r: [PI / 2, 0, 0], p: [0, .23, 0], metal: 1 }); },
  pen(b) { b.add(Cyl(.03, .03, 1.1, 8), 0x7a4a26, { r: [PI / 2, 0, 0], p: [0, 0, -.1] }); b.add(new T.ConeGeometry(.07, .35, 10), C.ink, { r: [PI / 2, 0, 0], p: [0, 0, .6] }); b.add(new T.ConeGeometry(.055, .3, 10), C.ink, { r: [PI / 2, 0, .0], p: [.07, 0, .57] }); },
  peach(b) { peachGeo(b, [0, -.02, .05], .11); },
  bow(b) { b.add(Tor(.42, .025, PI, 20), C.gold2, { r: [0, PI / 2, PI / 2 + PI], p: [0, 0, 0], metal: .8 }); b.add(Cyl(.006, .006, .84), C.white); },
  brush(b) { WEAPON.pen(b); },
};
function peachGeo(b, p, r = .1) {
  b.add(Sph(1, 14, 12), v => mix(0xf7e2a0, 0xe8475a, v.y * .7 + .35), { p, s: r, fn: v => { if (v.y > .5) { const k = (v.y - .5) * .9; v.x *= 1 - k * .5; v.z *= 1 - k * .5; v.y += k * .25; } } });
  b.add(Sph(.5, 8, 6), C.green, { p: [p[0] + r * .6, p[1] - r * .7, p[2]], s: [r * 1.6, r * .25, r * .8], r: [0, 0, -.4] });
}
const weapon = (n, ...a) => bake(b => WEAPON[n](b, ...a));

/* 雉翎：一根细羽轴，两边是斜向梢头的羽枝，深浅相间；w 半宽 */
function plume(b, pts, side = 1, { w = .044, n = 46 } = {}) {
  const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), P = [], I = [], K = [], q = V(), t = V(), sx = V(), nz = V(), up = V(side * .75, .1, .66).normalize();
  const col = u => u > .95 ? 0x4a2214 : (u * 9) % 1 < .3 ? 0x6a3418 : (u * 9) % 1 < .42 ? 0xfff0cc : 0xe2a544;
  for (let i = 2; i < n; i++) for (const e of [1, -1]) {      // 羽枝：每片一个薄菱形，互相叠压
    const u = i / n, L = w * (1 - .6 * u) * Math.min(1, (1 - u) * 7 + .25) * Math.min(1, u * 9), o = P.length / 3; c.getPointAt(u, q); c.getTangentAt(u, t); sx.crossVectors(t, up).normalize().multiplyScalar(e); nz.crossVectors(sx, t).normalize();
    for (const [x, y, z] of [[0, -.012, 0], [.55, .004, .0035], [1, .05, 0], [.5, .04, -.0035], [0, .03, 0], [.5, .022, .0045]]) { P.push(q.x + sx.x * x * L + t.x * y + nz.x * z, q.y + sx.y * x * L + t.y * y + nz.y * z, q.z + sx.z * x * L + t.z * y + nz.z * z); K.push(col(u)); }
    for (const [x, y, z] of [[0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 4, 5], [4, 0, 5]]) e > 0 ? I.push(o + x, o + y, o + z) : I.push(o + x, o + z, o + y);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const wave = v => clamp(-v.z - .15) * .13; b.add(g, (v, i) => K[i], { wave, glow: -1 }); b.add(Taper(pts, .008, .003, 36, 5), 0xf6e2b0, { wave, glow: -1 });
}

/* ---------- 孙悟空：身穿金甲，头戴凤翅金冠，足踏云鞋 ---------- */
function wukong(o = {}) {
  const { fit = 'armor', eyes = 0xffd23a, cape = true, staff = true, crown = fit === 'armor' } = o;
  const a = new Actor({ name: '悟空', L: { hip: .78, th: .36, sh: .36, shoX: .24, up: .28, fo: .27, neck: .56, sho: .44 } });
  const fur = C.fur, arm = fit === 'armor';
  // 头
  a.head.add(bake(b => {
    b.add(Sph(.235, 24, 18), fur, { p: [0, .2, -.02], s: [1.02, 1.05, .98] });
    b.add(Sph(.14, 18, 14), 0xf4b98c, { p: [.075, .255, .115], s: [1, 1.05, .82] }); b.add(Sph(.14, 18, 14), 0xf4b98c, { p: [-.075, .255, .115], s: [1, 1.05, .82] });      // 桃心脸
    b.add(Sph(.15, 18, 14), 0xf6c49a, { p: [0, .12, .13], s: [1, .72, .85] });
    for (const s of [1, -1]) {
      b.add(Sph(.075, 14, 10), C.cinnabar, { p: [s * .09, .268, .178], s: [1.3, 1.22, .62], r: [0, s * .35, s * .4] });
      b.add(Sph(.052, 14, 10), eyes, { p: [s * .083, .262, .222], s: [1.1, .82, .5], r: [0, s * .3, s * .2], glow: .35 });
      b.add(Sph(.027, 10, 8), C.ink, { p: [s * .076, .262, .246], s: [.9, 1.1, .5] });
      b.add(Taper([[s * .034, .309, .236], [s * .07, .33, .236], [s * .11, .341, .216], [s * .143, .336, .19]], .0135, .007, 12, 7), 0x4a2212);      // 墨眉：贴着眉骨，眉梢收圆，不外翘
      b.add(Sph(.075, 14, 10), fur, { p: [s * .245, .22, -.02], s: [.4, 1.15, .9] }); b.add(Sph(.05, 12, 8), C.pink, { p: [s * .262, .22, .005], s: [.4, 1.1, .8] });
      for (let i = 0; i < 4; i++) { const y = .165 - i * .042, x = .2 - i * .022; b.add(Taper([[s * x, y, .05 - i * .01], [s * (x + .034), y - .03, .036 - i * .012], [s * (x + .046), y - .075, .016 - i * .014]], .034, .013, 6, 6), i % 2 ? fur : mix(C.fur, C.fur2, .14)); }      // 腮毛：顺着脸颊往下伏，梢头是圆的
      b.add(Sph(.014, 8, 6), 0x7a2c1c, { p: [s * .022, .17, .262] });
    }
    b.add(Sph(.035, 10, 8), 0xe89a72, { p: [0, .185, .245], s: [1.1, .7, .7] });
    b.add(Tube([[-.09, .115, .225], [-.04, .092, .258], [0, .098, .264], [.04, .092, .258], [.09, .115, .225]], .008, 12, 5), 0x6a1c14);
    if (!crown && fit !== 'official') for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - j % 2; i++) {      // 顶毛：一绺绺贴着头皮向后伏倒，不竖起来
      const f = (i - 2 + j % 2 * .5) * .27, on = (h, o) => V(Math.sin(f) * .24, Math.cos(f) * Math.cos(h) * .247, -Math.cos(f) * Math.sin(h) * .23).multiplyScalar(o).add(V(0, .2, -.02)).toArray(), h = -.42 + j * .3; b.add(Taper([on(h, .97), on(h + .22, 1.05), on(h + .46, 1.075)], .036, .014, 6, 6), (i + j) % 2 ? fur : mix(C.fur, C.fur2, .1));
    }
  }));
  if (crown) {
    const cr = bake(b => {
      // 凤翅紫金冠：凤翅是一片片贴着冠侧、向后收拢的羽片，不向外翘
      b.add(Lathe([[.215, 0], [.2, .06], [.12, .15], [.05, .19], [0, .2]]), C.gold, { p: [0, .34, -.03], metal: 1 });
      b.add(Tor(.222, .026), C.purple, { p: [0, .352, -.02], r: [PI / 2 - .1, 0, 0], metal: .5 }); b.add(Tor(.224, .012), C.gold, { p: [0, .379, -.022], r: [PI / 2 - .1, 0, 0], metal: 1 }); b.add(Tor(.226, .012), C.gold, { p: [0, .326, -.018], r: [PI / 2 - .1, 0, 0], metal: 1 });
      for (let i = -4; i < 5; i++) { const q = i * .26; b.add(Sph(.013, 8, 6), C.white, { p: [Math.sin(q) * .25, .352 + Math.cos(q) * .024, Math.cos(q) * .25 - .02], glow: .12 }); }      // 一圈珠
      for (const [x, y, w, h] of [[0, .465, .05, .08], [.058, .435, .034, .048], [-.058, .435, .034, .048]]) b.add(Sph(1, 14, 10), x ? C.gold2 : C.gold, { p: [x, y, .186 - Math.abs(x) * .25 - (y - .41) * .9], s: [w, h, .022], r: [-.6, x * 3, -x * 5], metal: 1 });      // 冠前云头
      b.add(Sph(.034), C.cinnabar, { p: [0, .438, .193], glow: .4 }); b.add(Tor(.038, .01), C.gold2, { p: [0, .438, .19], r: [-.45, 0, 0], metal: 1 });
      b.add(Cyl(.03, .045, .03, 12), C.gold2, { p: [0, .548, -.03], metal: 1 }); b.add(Sph(.042, 14, 10), C.cinnabar, { p: [0, .588, -.03], glow: .12 });      // 顶上绒球
      const rad = h => kf(h, [[0, .215], [.06, .2], [.15, .12], [.19, .05]], x => x)[0];
      for (const s of [1, -1]) {
        const on = (f, h, o) => V(s * Math.sin(f) * (rad(h) + o), .34 + h, Math.cos(f) * (rad(h) + o) - .03);      // 冠面上的一点
        for (let k = 0; k < 2; k++) for (let i = 0; i < 6 - k * 2; i++) {      // 羽根、羽梢都落在冠面上，正面看不会支出来
          const A = on(1.32, .034 + i * .004, .016 + k * .012), B = on(1.32 + (k ? .52 : 1.0) - i * .07, .02 + i * (k ? .021 : .023), .016 + k * .008), z = B.clone().sub(A), L = z.length(), y = A.clone().add(B).multiplyScalar(.5).add(V(0, -.4, .03)).setY(0).normalize(), x = z.clone().normalize().cross(y).normalize(), n = z.clone().normalize().cross(x);
          b.add(Sph(1, 8, 8), k ? (i % 2 ? C.cinnabar : C.purple) : i % 2 ? C.gold2 : C.gold, { s: [k ? .018 : .022, .009, L * .56], base: new T.Matrix4().makeBasis(x, n, z.normalize()).setPosition(A.add(B).multiplyScalar(.5).addScaledVector(n, .008 * (n.dot(y) > 0 ? 1 : -1))), metal: k ? .4 : 1 });
        }
        const e = on(1.3, .036, .032); b.add(Tor(.024, .009, TAU, 14), C.gold, { p: e.toArray(), r: [0, s * 1.3, 0], metal: 1 }); b.add(Sph(.015, 8, 6), C.cinnabar, { p: e.toArray(), glow: .25 });
      }
    }); cr.position.y = .024; a.head.add(cr);
    // 雉翎插在冠后，头怎么低，翎子都向后拖着，不会直竖起来
    a.plume = new T.Group(); a.plume.position.set(0, .494, -.17); const m = bake(b => { for (const s of [1, -1]) plume(b, [[s * .045, .47, -.17], [s * .065, .545, -.4], [s * .11, .565, -.74], [s * .18, .47, -1.12], [s * .25, .23, -1.45]], s); }); m.position.set(0, -.47, .17); a.plume.add(m); a.head.add(a.plume);
  }
  if (fit === 'official') a.head.add(bake(b => {      // 弼马温的冠：软脚幞头，两条软带垂在脑后，左右不出翅
    b.add(Lathe([[.235, 0], [.24, .08], [.2, .12], [.2, .24], [.1, .3], [0, .3]]), C.black, { p: [0, .345, -.03] }); b.add(Box(.08, .08, .02), C.jade, { p: [0, .397, .2] });
    b.add(Sph(.05, 12, 8), C.black, { p: [0, .42, -.25], s: [1.3, .8, .8] }); for (const s of [1, -1]) b.add(Taper([[s * .02, .42, -.26], [s * .07, .36, -.31], [s * .09, .2, -.33], [s * .1, .02, -.33]], .022, .034, 16, 8), C.black, { wave: v => clamp(.4 - v.y) * .06 });
  }));
  a.jaw.add(bake(b => { b.add(Sph(.1, 14, 10), 0xf0b488, { p: [0, -.05, .085], s: [1, .55, .9] }); b.add(Sph(.07, 12, 8), 0x7a1c18, { p: [0, -.025, .1], s: [1, .3, .8] }); }));
  // 躯干
  const cloth = fit === 'official' ? 0x2f7d6a : fit === 'daoshi' ? 0xb58a4a : C.gold;
  a.torso.add(bake(b => {
    if (arm) {
      b.add(Cap(.2, .26, 20), v => ((Math.floor(v.y * 26) + Math.floor(Math.atan2(v.x, v.z) * 5 + (Math.floor(v.y * 26) % 2) * .5)) % 2 ? C.gold : 0xd98f1f), { p: [0, .26, 0], s: [1.08, 1, .82], metal: .9 });   // 锁子黄金甲
      b.add(Sph(.1), C.gold, { p: [0, .32, .13], s: [1.25, 1.25, .5], metal: 1 }); b.add(Tor(.1, .016), C.cinnabar, { p: [0, .32, .165] });
      for (const s of [1, -1]) { b.add(Sph(.13, 16, 10), C.gold, { p: [s * .25, .46, 0], s: [1.05, .8, 1.05], metal: 1 }); b.add(Tor(.11, .018), C.gold2, { p: [s * .285, .43, 0], r: [PI / 2, s * .5, 0], metal: 1 }); }
    } else b.add(Cap(.195, .25, 18), fit === 'bare' ? fur : cloth, { p: [0, .26, 0], s: [1.05, 1, .82] });
    if (fit === 'bare') b.add(Sph(.15), C.fur2, { p: [0, .26, .07], s: [.95, 1.3, .7] });
    if (fit !== 'bare') b.add(Tor(.14, .045), arm ? C.red : C.white, { p: [0, .5, 0], r: [PI / 2, 0, 0], s: [1.1, 1, 1] });
    b.add(Tor(.2, .035), fit === 'bare' ? 0x7a3a1c : C.red, { p: [0, .05, 0], r: [PI / 2, 0, 0], s: [1.06, .86, 1.3] });
    if (arm) b.add(Cyl(.07, .07, .05, 16), C.gold, { p: [0, .05, .18], r: [PI / 2, 0, 0], metal: 1 });
    if (arm && cape) b.add(new T.PlaneGeometry(1, 1, 8, 14), v => v.y < -.44 ? C.gold : (o.capeC || 0xd2541e), { p: [0, .02, -.2], s: 1, fn: v => { const k = .5 - v.y; v.x *= .42 + k * .6; v.y = .46 - k * 1.05; v.z = -k * .28 - .03 + Math.cos(v.x * 9) * .035 * k; }, wave: v => clamp(.5 - v.y) * .11 });
  }));
  a.body.add(bake(b => {
    b.add(Sph(.2), fit === 'bare' ? fur : C.red, { p: [0, -.02, 0], s: [1, .7, .85] });
    if (arm) { b.add(Lathe([[.19, .04], [.25, -.12], [.31, -.3], [.3, -.31]], 28), v => v.y < -.25 ? C.gold : C.red, { wave: v => clamp(-v.y) * .05 });
      for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + .5; b.add(Box(.15, .27, .025), i % 2 ? C.gold : C.gold2, { p: [Math.sin(q) * .245, -.1, Math.cos(q) * .22], r: [-.25, q, 0], metal: .9 }); } }
    else if (fit === 'bare') b.add(Lathe([[.19, .03], [.25, -.24], [.24, -.25]], 20), 0xb8862e, { wave: v => clamp(-v.y) * .05 });
    else b.add(Lathe([[.19, .06], [.24, -.2], [.33, -.62], [.32, -.64]], 26), v => v.y < -.55 ? C.gold : cloth, { wave: v => clamp(-v.y) * .05 });
  }));
  if (o.tail !== false) { a.tail = new T.Group(); a.tail.position.set(0, 0, -.14); a.tail.add(bake(b => b.add(Taper([[0, 0, 0], [0, -.12, -.22], [.06, .05, -.48], [.12, .38, -.58], [.02, .6, -.48], [-.08, .56, -.36]], .042, .024, 30, 7), fur, { wave: v => clamp(-v.z - .06) * .08 }))); a.body.add(a.tail); }
  a.arm.forEach(m => {
    m.a.add(bake(b => { b.add(Cap(.07, .2), fit === 'bare' ? fur : arm ? C.red : cloth, { p: [0, -.13, 0] }); if (arm) b.add(Tor(.075, .02), C.gold, { p: [0, -.22, 0], r: [PI / 2, 0, 0], metal: 1 }); }));
    m.e.add(bake(b => { b.add(Cap(.056, .17), fur, { p: [0, -.12, 0] }); if (arm) b.add(Cyl(.075, .062, .17, 14), C.gold, { p: [0, -.13, 0], metal: 1 }); else if (fit !== 'bare') b.add(Cyl(.07, .15, .24, 14), cloth, { p: [0, -.09, 0], wave: .02 });
      b.add(Sph(.065), 0xc98048, { p: [0, -.28, 0], s: [.9, 1.05, 1] }); for (let i = 0; i < 3; i++) b.add(Cap(.02, .05, 6), 0xc98048, { p: [(i - 1) * .034, -.335, .02], r: [-.5, 0, 0] }); }));
  });
  a.leg.forEach(m => {
    m.a.add(bake(b => b.add(Cap(.088, .24), fit === 'bare' ? fur : C.cinnabar, { p: [0, -.18, 0] })));
    m.e.add(bake(b => { b.add(Cap(.066, .22), fit === 'bare' ? fur : C.cinnabar, { p: [0, -.14, 0] });
      if (fit === 'bare') b.add(Sph(.08), 0xc98048, { p: [0, -.335, .05], s: [.85, .5, 1.5] });
      else { b.add(Cyl(.095, .075, .22, 14), C.black, { p: [0, -.22, 0] }); b.add(Sph(.09), C.black, { p: [0, -.32, .05], s: [.9, .55, 1.5] }); b.add(Box(.15, .035, .27), C.white, { p: [0, -.355, .05] }); b.add(Taper([[0, -.31, .17], [0, -.28, .24], [0, -.23, .22]], .03, .015, 8, 6), C.gold, { metal: .6 }); b.add(Tor(.095, .016), C.gold, { p: [0, -.12, 0], r: [PI / 2, 0, 0], metal: 1 }); } }));
  });
  a.staff = weapon('staff'); a.wp.add(a.staff); a.staff.visible = staff;
  a.tA = new T.Object3D(); a.tA.position.z = 1; a.tB = new T.Object3D(); a.tB.position.z = .35; a.wp.add(a.tA, a.tB); a.eyeC = eyes;
  a.disc = spinDisc(); a.wp.add(a.disc);
  return a;
}
/* 舞棍成轮的虚影 */
function spinDisc(r = 1, color = 0xffc860) {
  const m = new T.Mesh(new T.RingGeometry(.25, r, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: G.uTime, c: { value: new T.Color(color) } },
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 p; uniform vec3 c; void main(){ float r=length(p); float a=atan(p.y,p.x); float s=pow(.5+.5*sin(a*2.),3.); gl_FragColor=vec4(c,(s*.35+.08+smoothstep(.86,.95,r)*.35)*smoothstep(1.,.97,r)); }' }));
  m.rotation.y = PI / 2; m.visible = false; return m;
}

/* ---------- 神仙凡人通用 ---------- */
function human(o = {}) {
  const c = { name: '', skin: C.skin, robe: C.blue, trim: C.gold, armor: false, hat: 'bun', beard: null, beardC: C.black, brow: C.black, hair: C.black, cape: null, long: !o.armor, wide: !o.armor, fat: 1, sash: C.red, female: false, scale: 1, ...o };
  const a = new Actor({ name: c.name, L: { shoX: c.female ? .2 : .25 * c.fat + .02 } });
  a.head.add(bake(b => {
    b.add(Sph(.2, 24, 18), c.skin, { p: [0, .2, 0], s: [.95, 1.12, .98] }); b.add(Sph(.14), c.skin, { p: [0, .09, .04], s: [1.02, .75, 1] }); b.add(Cyl(.08, .09, .14), c.skin, { p: [0, -.01, 0] });
    if (c.fierce) b.add(Sph(.05), c.skin, { p: [0, .15, .19], s: [1.3, .9, 1] }); else b.add(Sph(.03), c.skin, { p: [0, .16, .195], s: [.8, 1.1, 1] });
    for (const s of [1, -1]) {
      const e = c.fierce ? .048 : .038;
      b.add(Sph(e, 12, 8), 0xfffaf0, { p: [s * .075, .215, .168], s: [1.15, c.fierce ? .95 : .6, .5], r: [0, s * .35, s * (c.fierce ? .35 : .18)] });
      b.add(Sph(e * .58, 10, 8), c.eye || C.ink, { p: [s * .073, .213, .187], s: [.9, 1, .5], glow: c.eyeGlow || 0 });
      b.add(Taper([[s * .028, .262 - (c.fierce ? .012 : 0), .19], [s * .08, .288, .18], [s * .14, .272 + (c.fierce ? .05 : 0), .13]], c.female ? .007 : c.fierce ? .021 : .013, .003, 8, 5), c.brow);
      b.add(Tube([[s * .03, .222, .19], [s * .075, .24, .188], [s * .125, .222, .155]], .006, 8, 4), C.ink);
      b.add(Sph(.045), c.skin, { p: [s * .19, .19, -.01], s: [.4, 1.2, .8] });
      if (c.female) b.add(Sph(.04), 0xf09a90, { p: [s * .1, .14, .15], s: [1, .7, .35] });
    }
    if (c.female) b.add(Sph(.012, 8, 6), C.red, { p: [0, .275, .196] });
    if (c.thirdEye) { b.add(Sph(.032), 0xfff4c8, { p: [0, .295, .182], s: [.55, 1.2, .4], glow: .6 }); b.add(Sph(.014, 8, 6), C.red, { p: [0, .295, .196], s: [.8, 1.4, .5] }); }
    const h = c.hair;
    if (c.hat !== 'bald') b.add(Sph(.212, 22, 16), h, { p: [0, .225, -.025], s: [1, 1.08, .98], fn: v => { if (v.z > .06 && v.y < .1) v.multiplyScalar(.9); } });
    const H = {
      bun() { b.add(Sph(.085), h, { p: [0, .47, -.03] }); b.add(Tor(.06, .02), c.trim, { p: [0, .42, -.03], r: [PI / 2, 0, 0], metal: 1 }); b.add(Cyl(.01, .01, .3, 6), C.gold, { p: [0, .46, -.03], r: [0, 0, PI / 2], metal: 1 }); },
      bald() { b.add(Sph(.05), c.skin, { p: [0, .4, 0], s: [1.6, .8, 1.5] }); },
      wusha() { b.add(Lathe([[.215, 0], [.22, .07], [.19, .1], [.19, .22], [.1, .27], [0, .27]]), C.black, { p: [0, .28, -.02] }); for (const s of [1, -1]) b.add(Box(.32, .05, .015), C.black, { p: [s * .34, .33, -.1], r: [0, 0, -s * .06] }); b.add(Box(.06, .07, .02), C.jade, { p: [0, .33, .195] }); },
      helmet() { b.add(Lathe([[.235, -.16], [.235, .04], [.2, .14], [.1, .23], [.035, .26], [.03, .34], [0, .35]]), c.armC || C.gold, { p: [0, .3, -.02], metal: 1, fn: v => { if (v.y < .03 && v.z > -.05) v.y = .03; } }); b.add(Tor(.235, .022), c.trim, { p: [0, .345, -.02], r: [PI / 2, 0, 0], metal: 1 }); b.add(new T.ConeGeometry(.07, .26, 10), C.red, { p: [0, .75, -.03], r: [PI, 0, 0], wave: .03 }); b.add(Sph(.035), C.red, { p: [0, .39, .205], glow: .2 }); for (const s of [1, -1]) b.add(Box(.02, .2, .16), c.armC || C.gold, { p: [s * .215, .13, -.03], r: [0, 0, s * .12], metal: 1 }); },
      wing() { H.helmet(); for (const s of [1, -1]) for (let i = 0; i < 3; i++) b.add(Taper([[s * .2, .33, 0], [s * (.32 + i * .02), .38 + i * .03, -.04], [s * (.4 - i * .03), .55 + i * .07, -.1]], .035, .004, 8, 5), C.gold, { metal: 1 }); },
      sanshan() { for (let i = -1; i < 2; i++) { b.add(Sph(.12, 14, 10), i ? 0xf0c23c : 0xffd95e, { p: [i * .12, .43 - Math.abs(i) * .05, .02], s: [.75, 1.45 - Math.abs(i) * .35, .7], metal: .7 }); b.add(Sph(.03), C.red, { p: [i * .12, .43 - Math.abs(i) * .03, .115], glow: .3 }); } b.add(Tor(.205, .032), C.gold, { p: [0, .32, -.01], r: [PI / 2, 0, 0], metal: 1 });     // 三山飞凤帽
        for (const s of [1, -1]) { b.add(Taper([[s * .2, .34, -.02], [s * .36, .5, -.1], [s * .34, .68, -.2]], .04, .004, 10, 5), C.gold, { metal: 1 }); b.add(Taper([[s * .19, .3, -.06], [s * .25, .0, -.14], [s * .27, -.35, -.12]], .022, .012, 12, 5), C.cinnabar, { wave: v => clamp(.3 - v.y) * .08 }); } },
      mian() { b.add(Lathe([[.21, 0], [.21, .16], [0, .17]]), C.black, { p: [0, .3, -.02] }); b.add(Box(.34, .025, .62), C.black, { p: [0, .49, .02], r: [.08, 0, 0] }); b.add(Box(.36, .012, .64), C.gold, { p: [0, .475, .02], r: [.08, 0, 0], metal: 1 }); for (const z of [.32, -.27]) for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) b.add(Sph(.013, 6, 5), [C.red, C.white, C.jade, C.gold][j % 4], { p: [(i - 4) * .038, .44 - j * .035, z], wave: .01 }); b.add(Cyl(.012, .012, .5, 6), C.gold, { p: [0, .38, -.03], r: [0, 0, PI / 2], metal: 1 }); },   // 冕旒
      lotus() { b.add(Sph(.09), h, { p: [0, .45, -.03] }); for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; b.add(Sph(.055, 10, 8), C.gold, { p: [Math.sin(q) * .07, .47, Math.cos(q) * .07 - .03], s: [.7, 1.5, .4], r: [.3, q, 0], metal: 1 }); } },
      guanyin() { b.add(Sph(.11), h, { p: [0, .47, -.04], s: [1, 1.2, 1] }); b.add(Lathe([[.215, .02], [.235, -.1], [.27, -.5], [.3, -.95]], 20), C.white, { p: [0, .42, -.09], s: [1, 1, .85], fn: v => { if (v.z > -.02 && v.y < 0) { v.x *= 1.0; v.z = -.02 + v.z * .12; } }, wave: v => clamp(-v.y) * .04 }); b.add(Sph(.17), C.white, { p: [0, .47, -.07], s: [1, 1, 1] }); for (let i = -2; i < 3; i++) b.add(Sph(.05, 10, 8), C.gold, { p: [i * .07, .42 + (2 - Math.abs(i)) * .025, .15 - Math.abs(i) * .02], s: [.7, 1.4, .4], metal: 1 }); },
      fairy() { for (const s of [1, -1]) { b.add(Tor(.075, .03, TAU, 18), h, { p: [s * .1, .47, -.03], r: [0, .3 * s, s * .3] }); b.add(Sph(.028), C.pink, { p: [s * .17, .38, .06] }); } b.add(Sph(.05), C.gold, { p: [0, .43, .1], s: [1.3, .8, .4], metal: 1 }); },
      queen() { b.add(Sph(.14), h, { p: [0, .48, -.05], s: [1.1, 1.1, 1] }); for (let i = -3; i < 4; i++) b.add(Taper([[i * .05, .42, .08], [i * .085, .6, .06], [i * .1, .74 - Math.abs(i) * .035, .0]], .028, .004, 8, 5), C.gold, { metal: 1 }); b.add(Sph(.04), C.cinnabar, { p: [0, .47, .13], glow: .4 }); },
      nezha() { for (const s of [1, -1]) { b.add(Sph(.085), h, { p: [s * .15, .42, -.02] }); b.add(Tor(.05, .018), C.red, { p: [s * .13, .37, -.02], r: [PI / 2, 0, s * .5] }); b.add(Taper([[s * .14, .36, -.05], [s * .28, .25, -.12], [s * .33, .02, -.16]], .02, .008, 10, 5), C.red, { wave: v => clamp(.4 - v.y) * .1 }); } for (let i = -2; i < 3; i++) b.add(Taper([[i * .04, .37, .16], [i * .04, .28, .2]], .022, .006, 4, 5), h); b.add(Tor(.2, .017), C.gold, { p: [0, .33, 0], r: [PI / 2, 0, 0], metal: 1 }); },
      child() { b.add(Sph(.07), h, { p: [0, .45, 0] }); },
      flame() { H.helmet(); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; b.add(new T.ConeGeometry(.05, .3, 6), C.cinnabar, { p: [Math.sin(q) * .17, .52, Math.cos(q) * .17 - .03], r: [Math.cos(q) * .4, 0, -Math.sin(q) * .4], glow: .15 }); } },
    }; (H[c.hat] || H.bun)();
    const B = c.beardC;
    if (c.beard === 'long') { b.add(Sph(.12), B, { p: [0, .05, .08], s: [1.1, .5, 1] }); b.add(Cyl(.11, .02, .52, 12), B, { p: [0, -.18, .13], s: [1, 1, .55], r: [-.12, 0, 0], wave: v => clamp(.2 - v.y) * .06 }); }
    if (c.beard === 'three') { for (const x of [-1, 0, 1]) b.add(Taper([[x * .07, .1, .19], [x * .1, -.08, .2], [x * .09, -.3, .17]], .024, .004, 10, 5), B, { wave: v => clamp(.1 - v.y) * .06 }); }
    if (c.beard === 'full') { for (let i = 0; i < 11; i++) { const q = (i - 5) * .27; b.add(new T.ConeGeometry(.055, .24, 6), B, { p: [Math.sin(q) * .155, .05 - Math.cos(q) * .03, Math.cos(q) * .13], r: [PI - .35 * Math.cos(q), 0, Math.sin(q) * .5] }); } }
    if (c.beard && c.beard !== 'three') for (const s of [1, -1]) b.add(Taper([[s * .01, .135, .21], [s * .07, .125, .2], [s * .13, .07, .16]], .018, .004, 8, 5), B);
    if (c.tusk) for (const s of [1, -1]) b.add(new T.ConeGeometry(.018, .09, 6), 0xffffff, { p: [s * .055, .12, .19], r: [.1, 0, 0] });
  }));
  a.mouth = bake(b => b.add(Sph(.04, 12, 8), c.female ? C.red : 0x8c2f22, { s: [1, .5, .4] }), { ink: false }); a.mouth.position.set(0, .1, .185); a.head.add(a.mouth);
  const R = c.robe, A = c.armC || C.gold;
  a.torso.add(bake(b => {
    const w = c.fat;
    if (c.armor) {
      b.add(Cap(.21, .28, 20), v => ((Math.floor(v.y * 22) + Math.floor(Math.atan2(v.x, v.z) * 4.5)) % 2 ? A : mix(A, 0x3a2010, .28)), { p: [0, .28, 0], s: [1.12 * w, 1, .85 * w], metal: .85 });
      for (const s of [1, -1]) { b.add(Sph(.1), A, { p: [s * .11, .36, .13], s: [1, 1, .4], metal: 1 }); b.add(Sph(.14), A, { p: [s * (.27 * w), .5, 0], s: [1.05, .78, 1.05], metal: 1 }); b.add(Sph(.07), c.trim, { p: [s * (.3 * w), .52, .1], metal: 1 }); }
      b.add(Tor(.13, .05), c.sash, { p: [0, .56, 0], r: [PI / 2, 0, 0] });
    } else {
      b.add(Cap(c.female ? .165 : .2, .3, 20), R, { p: [0, .28, 0], s: [1.1 * w, 1, .82 * w] });
      for (const s of [1, -1]) b.add(Tube([[s * .1, .56, .02], [s * .06, .42, .17 * w], [-s * .06, .2, .175 * w]], .025, 12, 6), c.trim);
      if (c.belly) b.add(Sph(.19), R, { p: [0, .16, .08], s: [1.15, 1, 1] });
    }
    b.add(Tor(.2, .038), c.sash, { p: [0, .06, 0], r: [PI / 2, 0, 0], s: [1.08 * w, .84 * w, 1.4] });
    if (c.armor) b.add(Sph(.07), C.gold, { p: [0, .06, .18 * w], s: [1.3, 1, .6], metal: 1 });
    if (c.cape) b.add(new T.PlaneGeometry(1, 1, 8, 14), v => v.y < -.46 ? c.trim : c.cape, { p: [0, .1, -.2], fn: v => { const k = .5 - v.y; v.x *= .5 + k * .65; v.y = .46 - k * 1.25; v.z = -k * .22 - .03 + Math.cos(v.x * 9) * .035 * k; }, wave: v => clamp(.5 - v.y) * .09 });
    if (c.ribbon) for (const s of [1, -1]) b.add(Taper([[s * .2, .5, -.12], [s * .42, .85, -.28], [0, 1.08, -.34]], .022, .02, 20, 6), c.ribbon, { s: [1, 1, 1], wave: .04 });
    if (c.ribbon) for (const s of [1, -1]) b.add(Taper([[s * .22, .45, -.05], [s * .5, .1, -.1], [s * .42, -.4, -.2], [s * .62, -.85, -.4]], .024, .01, 24, 6), c.ribbon, { wave: v => clamp(.4 - v.y) * .1 });
  }));
  a.body.add(bake(b => {
    if (c.long) b.add(Lathe([[.19 * c.fat, .07], [.23 * c.fat, -.12], [.3 * c.fat, -.5], [.38 * c.fat, -.8], [.36 * c.fat, -.82]], 30), v => v.y < -.72 ? c.trim : R, { s: [1, 1, .9], fn: (v) => { const q = Math.atan2(v.x, v.z); const k = clamp(-v.y); const f = 1 + Math.cos(q * 9) * .05 * k; v.x *= f; v.z *= f; }, wave: v => clamp(-v.y - .1) * .05 });
    else { b.add(Lathe([[.2, .06], [.27, -.14], [.35, -.36], [.34, -.37]], 26), v => v.y < -.3 ? c.trim : R, { wave: v => clamp(-v.y) * .05 }); if (c.armor) for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + .52; b.add(Box(.17, .3, .025), i % 2 ? A : mix(A, 0x3a2010, .25), { p: [Math.sin(q) * .27, -.1, Math.cos(q) * .24], r: [-.25, q, 0], metal: .9 }); } }
    b.add(Box(.09, .5, .02), c.sash, { p: [0, -.24, .27 * (c.long ? c.fat : 1)], r: [-.17, 0, 0], wave: v => clamp(.3 - v.y) * .06 });
  }));
  a.arm.forEach(m => {
    m.a.add(bake(b => { b.add(Cap(c.female ? .058 : .078, .2), R, { p: [0, -.13, 0] }); if (c.armor) b.add(Cyl(.1, .115, .16, 14), A, { p: [0, -.09, 0], metal: .9 }); }));
    m.e.add(bake(b => { b.add(Cap(.055, .18), c.bareArm ? c.skin : R, { p: [0, -.12, 0] }); if (c.wide) b.add(Cyl(.075, .18, .3, 16, true), v => v.y < -.12 ? c.trim : R, { p: [0, -.13, .02], s: [.8, 1, 1.25], wave: v => clamp(.1 - v.y) * .1 }); if (c.armor) b.add(Cyl(.078, .064, .19, 14), A, { p: [0, -.14, 0], metal: 1 });
      b.add(Sph(.058), c.skin, { p: [0, -.29, 0], s: [.85, 1.1, 1] }); b.add(Cap(.017, .05, 6), c.skin, { p: [0, -.33, .035], r: [-.6, 0, 0] }); }));
  });
  a.leg.forEach(m => {
    m.a.add(bake(b => b.add(Cap(.09, .26), c.pants || C.white, { p: [0, -.19, 0] })));
    m.e.add(bake(b => { b.add(Cap(.07, .25), c.barefoot ? c.skin : (c.pants || C.white), { p: [0, -.16, 0] });
      if (c.barefoot) { b.add(Sph(.08), c.skin, { p: [0, -.385, .05], s: [.85, .5, 1.6] }); for (let i = 0; i < 5; i++) b.add(Sph(.022, 8, 6), c.skin, { p: [(i - 2) * .027, -.4, .175 - Math.abs(i - 1) * .008] }); }
      else { b.add(Cyl(.1, .078, .24, 14), C.black, { p: [0, -.24, 0] }); b.add(Sph(.095), C.black, { p: [0, -.36, .05], s: [.9, .55, 1.5] }); b.add(Box(.15, .035, .28), C.white, { p: [0, -.4, .05] }); } }));
  });
  if (c.wpn) a.wp.add(weapon(c.wpn)); if (c.wpnL) a.wpL.add(weapon(c.wpnL));
  a.disc = spinDisc(); a.wp.add(a.disc); a.tA = new T.Object3D(); a.tA.position.z = 1.3; a.tB = new T.Object3D(); a.tB.position.z = .5; a.wp.add(a.tA, a.tB);
  a.scale.setScalar(c.scale); return a;
}

/* 三头六臂：在原角色上添头添臂 */
function addArms(a, makeHead, wpns, sleeve = C.red, skin = C.skin) {
  const g = new T.Group(); a.torso.add(g); a.extra = []; const h = [];
  for (const s of [1, -1]) { const k = makeHead(); k.position.set(s * .27, a.L.neck - .01, -.06); k.rotation.y = s * .95; k.scale.setScalar(.9); g.add(k); h.push(k); }
  for (let j = 0; j < 2; j++) for (const s of [1, -1]) {
    const p = new T.Group(); p.position.set(s * (a.L.shoX - .03), a.L.sho + (j ? .1 : -.12), -.1); g.add(p); const e = new T.Group(); e.position.y = -a.L.up; const w = new T.Group(); w.position.y = -a.L.fo;
    p.add(bake(b => b.add(Cap(.065, .2), sleeve, { p: [0, -.13, 0] })), e); e.add(bake(b => { b.add(Cap(.05, .18), skin, { p: [0, -.12, 0] }); b.add(Cyl(.07, .06, .14), C.gold, { p: [0, -.14, 0], metal: 1 }); b.add(Sph(.058), skin, { p: [0, -.28, 0] }); }), w);
    const n = wpns[a.extra.length]; if (n) w.add(typeof n === 'string' ? weapon(n) : n); const d = spinDisc(); w.add(d); a.extra.push({ p, e, w, s, j, d });
  }
  a.extraG = g; g.visible = false;
  a.six = (t, on, spin = false) => { g.visible = on > 0; if (on <= 0) return; g.scale.setScalar(Math.max(.01, on)); a.extra.forEach((m, i) => { const q = t * 5 + i * 1.7; m.p.rotation.set(m.j ? -2.4 + Math.sin(q) * .35 : -.9 + Math.sin(q) * .5, 0, m.s * (m.j ? .55 : .95)); m.e.rotation.x = -.4 + Math.sin(q + 1) * .3; m.w.rotation.x = spin ? t * 17 + i : Math.sin(q) * .5; m.d.visible = spin; }); };
}
const headOnly = f => () => { const a = f(); const h = a.head; h.removeFromParent(); return h; };

/* ---------- 具名人物 ---------- */
const CAST = {
  nezha: () => { const a = human({ name: '哪吒', armor: true, hat: 'nezha', robe: 0xe8553c, trim: C.jade, armC: 0xf0c050, sash: 0xf07a30, bareArm: true, ribbon: C.red, wpn: 'sword', scale: .82, pants: C.white, skin: 0xfbd8b8 }); addArms(a, headOnly(() => human({ hat: 'nezha', skin: 0xfbd8b8 })), ['saber', bake(b => { b.add(Tor(.17, .03), C.red, { glow: .7 }); b.add(Tor(.1, .02), C.gold, { glow: .7 }); for (let i = 0; i < 8; i++) b.add(new T.ConeGeometry(.04, .14, 5), 0xff8a2a, { p: [Math.cos(i * .785) * .22, Math.sin(i * .785) * .22, 0], r: [0, 0, i * .785 - PI / 2], glow: .9 }); }), bake(b => { b.add(Cyl(.03, .03, .8), C.gold2, { r: [PI / 2, 0, 0], metal: 1 }); b.add(Sph(.11), C.gold, { p: [0, 0, .45], metal: 1 }); b.add(new T.ConeGeometry(.05, .2, 6), C.gold, { p: [0, 0, .62], r: [PI / 2, 0, 0], metal: 1 }); }), bake(b => { b.add(Sph(.13), v => Math.sin(v.x * 40) * Math.sin(v.y * 40) > 0 ? C.red : C.gold); })], 0xe8553c, 0xfbd8b8); return a; },
  juling: () => human({ name: '巨灵神', armor: true, hat: 'flame', fierce: true, skin: 0x5e86b0, beard: 'full', beardC: C.cinnabar, brow: C.cinnabar, robe: 0x2d3f7a, armC: 0xd99a30, cape: 0x8a2030, wpn: 'axe', fat: 1.2, scale: 1.65, tusk: true }),
  lijing: () => human({ name: '李天王', armor: true, hat: 'wing', beard: 'three', robe: C.red, armC: 0xe8b23a, cape: 0x8f1f2a, wpnL: 'pagoda', wpn: 'spear', scale: 1.12 }),
  erlang: () => human({ name: '二郎神', armor: true, hat: 'sanshan', thirdEye: true, robe: 0xf3d886, trim: 0xb8862c, armC: 0xd9dde2, sash: 0x2f86a8, cape: 0xf0c850, wpn: 'trident', scale: 1.08, skin: 0xfad9b8 }),   // 头戴三山飞凤帽，身穿一领淡鹅黄
  laojun: () => human({ name: '太上老君', hat: 'lotus', beard: 'long', beardC: C.white, brow: C.white, hair: C.white, robe: 0x5b3a86, trim: C.gold, sash: C.gold, wpn: 'whisk', scale: 1 }),
  guanyin: () => human({ name: '观音', hat: 'guanyin', female: true, robe: 0xf8f2ea, trim: 0xe6cf9a, sash: C.jade, wpnL: 'vase', ribbon: 0xbfe0d0 }),
  yudi: () => human({ name: '玉帝', hat: 'mian', beard: 'three', robe: 0xe8a81e, trim: C.red, sash: C.red, fat: 1.12 }),
  wangmu: () => human({ name: '王母', hat: 'queen', female: true, robe: 0xb8264a, trim: C.gold, sash: C.gold, ribbon: 0xf2b8c0 }),
  chijiao: () => human({ name: '赤脚大仙', hat: 'child', barefoot: true, belly: true, fat: 1.18, beard: 'long', beardC: 0xe8e2d8, brow: 0xe8e2d8, hair: 0xe8e2d8, robe: 0xd98a3a, trim: 0x8a4a20, sash: C.blue }),
  jiancheng: (r = 0x3a6a9a) => human({ name: '监丞', hat: 'wusha', beard: 'three', robe: r, trim: C.white, sash: C.black }),
  wangling: () => human({ name: '王灵官', armor: true, hat: 'flame', fierce: true, thirdEye: true, skin: 0xc84a34, beard: 'full', beardC: 0x3a1410, robe: 0xb02a20, armC: 0xf0b030, cape: 0x7a1a1a, wpn: 'whip', scale: 1.2, ribbon: 0xf0a040 }),
  fairy: c => human({ name: '仙女', hat: 'fairy', female: true, robe: c, trim: C.white, sash: C.gold, ribbon: new T.Color(c).lerp(new T.Color(0xffffff), .5).getHex() }),
  soldier: (r = C.blue, w = 'spear') => human({ armor: true, hat: 'helmet', robe: r, armC: 0xc9a24a, wpn: w }),
  star: (i) => human({ name: '九曜星', armor: true, hat: i % 2 ? 'wing' : 'helmet', fierce: i % 3 === 0, beard: [null, 'three', 'full'][i % 3], beardC: [C.black, 0x6a2a1a][i % 2], skin: [C.skin, 0x8fb0a0, 0xd88a6a, C.skin][i % 4], robe: [C.red, C.blue, C.green, C.purple, 0xd9822a, 0x2a8a9a, 0x7a2a3a, 0x4a6ab0, 0x9a7a2a][i], armC: i % 2 ? C.silver : C.gold, wpn: ['spear', 'sword', 'saber'][i % 3], cape: [0x7a1c1c, 0x1c3a6a, 0x1c5a3a][i % 3] }),
  king: i => human({ name: '四大天王', armor: true, hat: 'wing', fierce: true, beard: i % 2 ? 'full' : null, skin: [0xe8dcc8, 0x4f86b8, 0xc8503a, 0x5a9a6a][i], robe: [0xf0e8d8, 0x2a5a9a, 0xa02a20, 0x2a7a4a][i], armC: C.gold, wpn: ['sword', 'spear', 'saber', 'whip'][i], cape: [0x8a2a2a, 0xd0a040, 0x2a4a8a, 0xa03a20][i], scale: 1.5, ribbon: C.gold }),
  meishan: i => human({ name: '梅山兄弟', armor: true, hat: 'helmet', beard: i % 2 ? 'three' : null, robe: [0x3a7a8a, 0x8a5a2a, 0x5a4a8a, 0x3a7a4a, 0x9a3a3a, 0x2a4a7a][i], armC: 0xaab2bc, wpn: ['spear', 'saber', 'sword'][i % 3] }),
  monk: (n, c = 0xc8742a) => human({ name: n, hat: 'bald', robe: c, trim: 0xf0c860, sash: 0x8a2a1a }),
};

/* 小猴 */
function monkeyling(i = 0) {
  const a = wukong({ fit: 'bare', staff: false }); if (i % 2) a.wp.add(weapon('spear', 1.7)); a.scale.setScalar(.72 + (i % 3) * .06); return a;
}

/* ---------- 鸟兽 ---------- */
function horse(col = 0xf4ece0, mane = 0xc0392b) {
  const g = new T.Group(); const N = (p, x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); p.add(q); return q; };
  g.add(bake(b => { b.add(Cap(.33, .85, 18), col, { p: [0, 1.15, 0], r: [PI / 2, 0, 0], s: [.92, 1, 1] }); b.add(Sph(.36), col, { p: [0, 1.18, -.42], s: [.95, 1, 1] }); b.add(Taper([[0, 1.3, -.7], [0, 1.25, -1.0], [0, .75, -1.15]], .1, .03, 14, 6), mane, { wave: v => clamp(-v.z - .7) * .2 });
    b.add(Box(.5, .06, .5), C.blue, { p: [0, 1.5, -.02] }); b.add(Cap(.2, .16), C.red, { p: [0, 1.53, -.02], r: [PI / 2, 0, 0], s: [1, 1, .5] }); b.add(Tor(.35, .025), C.gold, { p: [0, 1.17, .28], metal: 1 }); }));
  g.h = N(g, 0, 1.35, .5); g.h.add(bake(b => { b.add(Cyl(.15, .26, .75, 14), col, { p: [0, .25, .16], r: [.55, 0, 0] }); b.add(Sph(.17), col, { p: [0, .56, .38] }); b.add(Cap(.115, .3), col, { p: [0, .42, .58], r: [2.2, 0, 0] }); b.add(Sph(.1), 0xd8b8a0, { p: [0, .3, .73] });
    for (const s of [1, -1]) { b.add(new T.ConeGeometry(.05, .17, 6), col, { p: [s * .09, .75, .33] }); b.add(Sph(.035), C.ink, { p: [s * .14, .56, .48] }); b.add(Sph(.018, 6, 6), C.ink, { p: [s * .05, .29, .82] }); }
    for (let i = 0; i < 8; i++) b.add(Sph(.1, 10, 8), mane, { p: [0, .72 - i * .1, .22 - i * .06], s: [.45, 1.1, 1], wave: .02 }); b.add(Tor(.13, .015), C.red, { p: [0, .4, .6], r: [.6, 0, 0] }); }));
  g.l = []; for (const z of [.42, -.45]) for (const s of [1, -1]) { const l = N(g, s * .19, .95, z), k = N(l, 0, -.45, 0); l.add(bake(b => b.add(Cap(.105, .32), col, { p: [0, -.18, 0] }))); k.add(bake(b => { b.add(Cap(.06, .32), col, { p: [0, -.2, 0] }); b.add(Cyl(.075, .1, .12), C.ink, { p: [0, -.43, .01] }); })); g.l.push([l, k]); }
  g.anim = (t, m = 0) => { g.l.forEach(([l, k], i) => { const p = t * 9 + [0, PI, PI * 1.2, .2 * PI][i]; l.rotation.x = Math.sin(p) * .7 * m; k.rotation.x = Math.max(0, Math.cos(p)) * 1.1 * m; }); g.h.rotation.x = Math.sin(t * (m ? 9 : 1.6)) * .08 + (m ? .1 : .3 + .25 * Math.sin(t * .7)); }; return g;
}
function dog() {
  const g = new T.Group(), c = 0x2e2a30; g.add(bake(b => { b.add(Cap(.15, .55, 14), c, { p: [0, .62, 0], r: [PI / 2, 0, 0], s: [.85, 1, 1.1] }); b.add(Sph(.19), c, { p: [0, .6, .28], s: [.85, 1.15, 1] }); b.add(Taper([[0, .68, -.4], [0, .8, -.62], [0, 1.05, -.62]], .04, .012, 12, 6), c, { wave: .03 }); b.add(Tor(.12, .028), C.gold, { p: [0, .82, .42], r: [1.0, 0, 0], metal: 1 }); }));
  g.h = new T.Group(); g.h.position.set(0, .82, .4); g.add(g.h); g.h.add(bake(b => { b.add(Cyl(.08, .13, .3), c, { p: [0, .06, .04], r: [.6, 0, 0] }); b.add(Sph(.12), c, { p: [0, .22, .15], s: [.85, .9, 1.1] }); b.add(Cyl(.035, .07, .28), c, { p: [0, .18, .35], r: [PI / 2, 0, 0] }); b.add(Sph(.028), C.ink, { p: [0, .19, .49] }); for (const s of [1, -1]) { b.add(new T.ConeGeometry(.05, .16, 6), c, { p: [s * .07, .35, .09], r: [-.3, 0, -s * .2] }); b.add(Sph(.02), 0xffd040, { p: [s * .065, .26, .24], glow: .6 }); } }));
  const j = bake(b => { b.add(Cyl(.02, .05, .22), c, { p: [0, 0, .1], r: [PI / 2, 0, 0] }); b.add(Box(.05, .02, .16), 0xd04040, { p: [0, .02, .1] }); }); j.position.set(0, .13, .22); g.h.add(j); g.j = j;
  g.l = []; for (const z of [.26, -.26]) for (const s of [1, -1]) { const l = new T.Group(); l.position.set(s * .09, .55, z); l.add(bake(b => { b.add(Cap(.045, .4), c, { p: [0, -.26, 0] }); b.add(Sph(.055), c, { p: [0, -.51, .03], s: [.9, .6, 1.3] }); })); g.add(l); g.l.push(l); }
  g.anim = (t, m) => { g.l.forEach((l, i) => l.rotation.x = Math.sin(t * 15 + (i > 1 ? 2.4 : 0) + (i % 2) * .5) * .9 * m); j.rotation.x = .1 + .3 * Math.abs(Math.sin(t * 8)); }; return g;
}
/* 赌变化用的禽鸟：cfg 控制颈、喙、腿、翅 */
function bird({ c = 0x8a5a34, belly = 0xe8d4b0, neck = .1, beak = .12, beakC = 0xd9a030, leg = .1, wing = .8, tail = .35, crest = 0, s = 1, tip = null, hook = false, stand = false } = {}) {
  const g = new T.Group(); tip = tip ?? c;
  g.add(bake(b => { b.add(Sph(.2), v => v.y < -.05 ? belly : c, { s: [.85, .85, 1.45], r: [-.1, 0, 0] }); b.add(Taper([[0, .05, .2], [0, .1 + neck * .6, .3 + neck * .3], [0, .15 + neck, .36 + neck * .35]], .1, .065, 14, 8), belly === c ? c : mix(c, belly, .4));
    const hy = .18 + neck, hz = .4 + neck * .35; b.add(Sph(.1), c, { p: [0, hy, hz] }); if (crest) b.add(Sph(.07), crest, { p: [0, hy + .07, hz - .01], s: [.8, .6, 1] }); b.add(Taper([[0, hy, hz + .05], [0, hy - (hook ? .0 : .01), hz + .08 + beak * .7], [0, hy - (hook ? .07 : .02), hz + .08 + beak]], .035, .006, 10, 6), beakC); for (const q of [1, -1]) { b.add(Sph(.022), 0xffe070, { p: [q * .075, hy + .02, hz + .05] }); b.add(Sph(.012), C.ink, { p: [q * .088, hy + .02, hz + .06] }); }
    for (let i = -2; i < 3; i++) b.add(Box(.09, .015, tail), i % 2 ? c : tip, { p: [i * .055, 0, -.25 - tail / 2], r: [.05, i * .13, 0] }); for (const q of [1, -1]) b.add(Taper(stand ? [[q * .07, -.12, 0], [q * .08, -.12 - leg * .45, -.06], [q * .08, -.12 - leg * .95, .02], [q * .08, -.12 - leg, .14]] : [[q * .07, -.12, 0], [q * .07, -.2 - leg * .4, -.1 - leg * .3], [q * .07, -.2 - leg * .6, -.15 - leg * .9]], .016, .012, 8, 5), beakC); }));
  g.w = [1, -1].map(q => { const w = new T.Group(); w.position.set(q * .13, .08, .05); w.add(bake(b => { for (let i = 0; i < 9; i++) { const f = i / 8; b.add(Sph(.5, 10, 6), f > .55 ? tip : c, { p: [q * wing * (.12 + f * .72), 0, -.12 - .1 * Math.sin(f * 3)], s: [.13 * wing + .05, .03, (.42 - f * .12) * (.6 + wing * .4)], r: [0, q * (-.15 - f * .75), 0] }); } b.add(Taper([[0, 0, .05], [q * wing * .4, .02, .12], [q * wing * .85, 0, -.02]], .05, .015, 12, 6), c); })); g.add(w); return w; });
  g.flap = (t, f = 9, a = .7) => { const fo = a < .2 ? 1 : 0; g.w.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * 1.32 * fo; w.scale.setScalar(1 - .25 * fo); }); const k = Math.sin(t * f) * a; g.w[0].rotation.z = k; g.w[1].rotation.z = -k; g.children[0].position.y = -k * .06; }; g.scale.setScalar(s); return g;
}
function fish() { const g = new T.Group(); g.add(bake(b => { b.add(Sph(.2, 20, 14), v => v.y > .04 ? 0xd8762a : 0xf6e2b8, { s: [.6, .9, 1.7], metal: .4 }); for (const s of [1, -1]) { b.add(Sph(.035), 0xffffff, { p: [s * .1, .04, .22] }); b.add(Sph(.02), C.gold, { p: [s * .125, .04, .23], glow: .4 }); b.add(Sph(.1), 0xe08a3a, { p: [s * .14, -.05, .04], s: [.8, .1, .6], r: [0, 0, -s * .4], wave: .04 }); } b.add(Sph(.12), 0xd8762a, { p: [0, .17, -.02], s: [.1, .8, 1.3] }); })); g.t = new T.Group(); g.t.position.z = -.3; g.t.add(bake(b => { for (const s of [1, -1]) b.add(Sph(.14), 0xd8762a, { p: [0, s * .08, -.12], s: [.12, .6, 1.1], r: [s * .5, 0, 0] }); })); g.add(g.t); return g; }
function snake() {
  const n = 26, g = new T.Group(); g.seg = []; const geo = bake(b => b.add(Sph(.08, 12, 8), v => v.y < -.02 ? 0xf0e0a0 : 0x3f7a4a, { s: [1, .8, 1.3] })).geometry;
  for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, MAT); m.castShadow = true; m.add(new T.Mesh(geo, INK)); g.add(m); g.seg.push(m); }
  const h = bake(b => { b.add(Sph(.11), 0x3f7a4a, { p: [0, .01, .06], s: [.95, .65, 1.3] }); for (const s of [1, -1]) b.add(Sph(.025), C.gold, { p: [s * .06, .06, .12], glow: .6 }); b.add(Box(.015, .008, .16), C.red, { p: [0, 0, .26], wave: .03 }); }); g.add(h);
  g.crawl = (t, x, z, dx, dz) => { const L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L; const at = d => { const w = Math.sin(d * 5 - t * 9) * .16; return [x - ux * d - uz * w, .07, z - uz * d + ux * w]; };
    g.seg.forEach((m, i) => { const [a, b, c] = at(i * .085); m.position.set(a, b, c); const [d, , e] = at(i * .085 + .05); m.rotation.y = Math.atan2(a - d, c - e); m.scale.setScalar(i < 18 ? 1 : 1 - (i - 17) / 10); }); h.position.copy(g.seg[0].position); h.position.y = .12; h.rotation.y = Math.atan2(ux, uz); }; return g;
}

/* ---------- 如来 ---------- */
function handGeo(b, o = {}) {      // 掌心向上，指尖朝 +z；宽约 2
  const c = o.c || 0xf0b45c, m = o.metal ?? .55;
  b.add(Sph(1, 28, 18), c, { s: [.98, .3, 1.0], metal: m }); b.add(Sph(.5), c, { p: [.62, .1, -.35], s: [.9, .55, 1.2], metal: m }); b.add(Sph(.45), c, { p: [-.6, .1, -.3], s: [.8, .5, 1.3], metal: m });
  const F = [[.72, 1.0, .19], [.25, 1.18, .2], [-.24, 1.08, .195], [-.68, .82, .165]];     // 食、中、无名、小
  F.forEach(([x, L, r]) => { b.add(Taper([[x * .92, .02, .7], [x * 1.0, .06, .7 + L * .5], [x * 1.04, .2, .7 + L]], r * 1.1, r * .8, 16, 12), c, { metal: m }); b.add(Sph(r * .82), c, { p: [x * 1.04, .2, .7 + L], metal: m }); for (const k of [.33, .68]) b.add(Tor(r * .98, .012, PI, 14), mix(c, 0x7a3a14, .5), { p: [x * (.92 + .1 * k), .05 + k * .05, .7 + L * k], r: [-.2, 0, 0] }); });
  b.add(Taper([[.75, .05, -.35], [1.15, .18, 0], [1.3, .38, .42]], .24, .16, 16, 12), c, { metal: m }); b.add(Sph(.165), c, { p: [1.3, .38, .42], metal: m });
  const pl = (...a) => a.map(([x, z]) => [x, .3 * Math.sqrt(Math.max(0, 1 - (x / .98) ** 2 - z * z)) + .002, z]);
  b.add(Tube(pl([.62, .42], [.3, .3], [0, .24], [-.3, .28], [-.6, .42]), .012, 24, 5), mix(c, 0x7a3a14, .5)); b.add(Tube(pl([.62, .2], [.38, .02], [.2, -.25], [.12, -.6]), .012, 24, 5), mix(c, 0x7a3a14, .5));
}
function buddha() {
  const g = new T.Group(), gd = 0xf3bb55, rb = 0xc23a22;
  g.add(bake(b => {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 18; i++) { const q = (i + k * .5) / 18 * TAU; b.add(Sph(.5, 14, 10), v => mix(0xf6d7d0, 0xd9566a, v.y + .5), { p: [Math.sin(q) * (2.5 - k * .15), -.15 + k * .3, Math.cos(q) * (2.1 - k * .15)], s: [.85, .8, .35], r: [.75 - k * .2, q, 0, 'YXZ'] }); }     // 莲台
    b.add(Cyl(2.3, 2.0, .5, 32), 0xd9a040, { p: [0, .0, 0], s: [1, 1, .85], metal: .6 });
    for (const s of [1, -1]) b.add(Taper([[s * .5, .55, -.2], [s * 1.75, .55, .35], [s * 1.0, .5, 1.25], [-s * .3, .55, 1.3]], .5, .32, 26, 14), rb, {});
    b.add(Sph(1.0), rb, { p: [0, .6, .1], s: [1.4, .65, 1.1] }); b.add(Cap(.92, 1.0, 26), rb, { p: [0, 1.75, -.1], s: [1.12, 1, .8] });
    b.add(Sph(.75), gd, { p: [.1, 2.15, .24], s: [.85, 1.1, .75], metal: .6 }); b.add(Taper([[.95, 2.8, -.05], [.2, 2.35, .72], [-.75, 1.4, .68]], .19, .3, 22, 10), 0xe8a030, { metal: .3 });     // 袒胸、袈裟
    b.add(Cyl(.38, .5, .5, 20), gd, { p: [0, 3.0, -.05], metal: .6 }); for (let i = 0; i < 3; i++) b.add(Tor(.4 + i * .03, .02), mix(gd, 0x7a3a14, .4), { p: [0, 2.95 + i * .1, -.02], r: [PI / 2, 0, 0] });
    // 头
    b.add(Sph(.72, 30, 22), gd, { p: [0, 3.75, 0], s: [.95, 1.12, .95], metal: .55 }); b.add(Sph(.5), gd, { p: [0, 3.38, .12], s: [1.1, .8, 1], metal: .55 });
    const r = rng(3); for (let j = 0; j < 9; j++) { const ph = .12 + j * .155, n = Math.max(1, Math.round(Math.sin(ph) * 24)); for (let i = 0; i < n; i++) { const q = i / n * TAU + j * .3, x = Math.sin(ph) * Math.sin(q), z = Math.sin(ph) * Math.cos(q), y = Math.cos(ph); if (z > .55 && y < .62) continue; b.add(Sph(.085, 8, 6), 0x1f3f78, { p: [x * .73, 3.85 + y * .8, z * .72 - .06] }); } }
    b.add(Sph(.3), 0x1f3f78, { p: [0, 4.68, -.06] }); b.add(Sph(.08), C.red, { p: [0, 4.62, .2], glow: .5 });
    for (const s of [1, -1]) { b.add(Taper([[s * .68, 3.95, -.02], [s * .74, 3.6, .02], [s * .66, 3.15, .04]], .12, .09, 12, 8), gd, { metal: .5 });
      b.add(Sph(.14), 0xfffaf0, { p: [s * .25, 3.78, .6], s: [1.25, .34, .4], r: [0, s * .3, 0] }); b.add(Sph(.055), C.ink, { p: [s * .25, 3.765, .655], s: [1, .75, .4] }); b.add(Sph(.17), gd, { p: [s * .25, 3.84, .575], s: [1.2, .5, .5], r: [0, s * .3, 0], metal: .5 });
      b.add(Tube([[s * .09, 3.95, .69], [s * .27, 4.03, .66], [s * .47, 3.93, .52]], .02, 12, 5), 0x3a2010); }
    b.add(Taper([[0, 3.92, .68], [0, 3.72, .74], [0, 3.62, .8]], .05, .085, 10, 8), gd, { metal: .5 }); b.add(Sph(.035), 0xffffff, { p: [0, 4.05, .7], glow: 1 });
    // 左手结印
    b.add(Taper([[1.0, 2.55, -.1], [1.5, 1.7, .1], [.9, 1.05, .8]], .36, .24, 20, 12), rb); b.add(Sph(.26), gd, { p: [.55, 1.05, 1.05], s: [1.3, .5, 1], metal: .5 });
    b.add(Sph(.36), rb, { p: [-1.02, 2.55, -.1] });
  }));
  // 嘴：上唇不动，说话时下唇微启
  const lip = f => { const m = bake(f, { ink: false, cast: false }); m.position.set(0, 3.45, .655); g.add(m); return m; }, dark = lip(b => b.add(Sph(.13, 14, 10), 0x4a120e, { s: [1.02, .5, .42] }));
  lip(b => { b.add(Sph(.13, 16, 10), 0xc8503a, { p: [0, .012, 0], s: [1.2, .17, .52] }); b.add(Tube([[-.18, .02, -.035], [0, -.005, .073], [.18, .02, -.035]], .012, 10, 5), 0x6a1c14); }); const low = lip(b => b.add(Sph(.13, 16, 10), 0xc8503a, { p: [0, -.012, 0], s: [1.08, .24, .5] }));
  g.say = k => { low.position.y = 3.45 - .055 * k; dark.scale.y = .1 + .75 * k; dark.position.y = 3.445 - .024 * k; }; g.say(0);
  g.halo = new T.Group(); g.halo.position.set(0, 3.8, -.7); g.add(g.halo);
  g.halo.add(bake(b => { b.add(Tor(1.35, .05, TAU, 64), C.gold, { glow: .7 }); b.add(Tor(1.18, .025, TAU, 64), C.cinnabar, { glow: .5 }); for (let i = 0; i < 24; i++) b.add(new T.ConeGeometry(.07, .34, 4), i % 2 ? C.gold : 0xff9a4a, { p: [Math.cos(i / 24 * TAU) * 1.55, Math.sin(i / 24 * TAU) * 1.55, 0], r: [0, 0, i / 24 * TAU - PI / 2], glow: .8 }); }, { cast: false }));
  const d = new T.Mesh(new T.CircleGeometry(1.35, 48), new T.MeshBasicMaterial({ color: 0xffdc90, transparent: true, opacity: .3, depthWrite: false })); d.position.z = -.02; g.halo.add(d);
  // 右臂（可伸掌）
  g.armR = new T.Group(); g.armR.position.set(-1.02, 2.55, -.1); g.add(g.armR);
  g.armR.add(bake(b => { b.add(Cap(.33, .75, 16), gd, { p: [0, -.5, 0], metal: .5 }); })); g.fore = new T.Group(); g.fore.position.y = -1.0; g.armR.add(g.fore); g.fore.add(bake(b => { b.add(Cyl(.3, .22, 1.0, 16), gd, { p: [0, -.45, 0], metal: .5 }); b.add(Tor(.25, .05), C.gold, { p: [0, -.8, 0], r: [PI / 2, 0, 0], metal: 1 }); }));
  g.hand = new T.Group(); g.hand.position.y = -1.0; g.fore.add(g.hand); g.hand.add(bake(b => handGeo(b, { c: gd }))); g.hand.children[0].scale.setScalar(.42); return g;
}
