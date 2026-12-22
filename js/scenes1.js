/* scenes1.js —— 序幕 至 第五回。台词依《西游记》原文，个别长句有删节。
   lines: [开始秒, 说话人, 台词]；“旁白”为叙述。 */
const N = '旁白', W = '悟空';
const guests = (n, r0, r1, y = 0, a0 = 0, arc = TAU, face = true, seed = 3) => { const q = rng(seed), L = []; for (let i = 0; i < n; i++) { const a = a0 + (i + q() * .4) / n * arc, d = lerp(r0, r1, q()); L.push([Math.sin(a) * d, y, Math.cos(a) * d, face ? a + PI : a, .95 + q() * .12]); } return L; };
const frozen = (a, p, t = 0) => { a.pose(t, p); return freeze(a); };
const huaguo = (S, o = {}) => {        // 花果山水帘洞外
  S.add(ground({ r: 46, flat: 8, bumpy: .55 })); S.add(range({ n: 13, r0: 44, r1: 78, h: [16, 40], seed: o.seed || 4 }));
  S.add(cloudSea({ y: -.6, r0: 38, r1: 95, n: 200, s: [3, 8], seed: 21, top: o.ct || 0xfff6ea, low: o.cl || 0xb8d6d8, plane: false }));
  S.add(bake(b => {
    mountain(b, -9, -17, 19, 9, 3, { y: -1 }); mountain(b, 6, -20, 25, 11, 8, { y: -1 }); mountain(b, 19, -14, 15, 8, 5, { y: -1 }); mountain(b, -21, -9, 14, 7, 9, { y: -1 });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 9 + (i * 3.7) % 9; if (Math.cos(a) > .45) continue; rock(b, Math.sin(a) * d, Math.cos(a) * d, .7 + (i % 4) * .35, i); }
    [[-8, -6, 1.3], [9, -7, 1.6], [-13, -2, 1.5], [13, -2, 1.2], [5, -11, 1.4], [-4, -11, 1.1]].forEach(([x, z, s], i) => pine(b, x, 0, z, s, i + 2)); peachTree(b, -10.5, -9, 1.2, 4, { fruit: 8 }); peachTree(b, 11, -11, 1.3, 6, { fruit: 8 });
    b.add(Sph(1.9, 20, 14), 0x1a2a30, { p: [-1.6, 1.5, -11.2], s: [1.15, 1.2, .5] });
    for (let i = 0; i < 11; i++) { const a = -.2 + i / 10 * (PI + .4); rock(b, -1.6 + Math.cos(a) * 2.5, -10.9, .62, i, [0x7a6a58, 0x4f8a80], Math.sin(a) * 2.5 + .7); }
  }));
  const wf = new T.Mesh(new T.PlaneGeometry(2.8, 12, 1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u; uniform float uTime; float h(float x){return fract(sin(x*91.7)*437.5);} void main(){ float c=floor(u.x*26.); float s=fract(u.y*(1.2+h(c)*.6)+uTime*(.7+h(c)*.5)+h(c)); float a=.6+.4*smoothstep(.3,.7,s); a*=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x); gl_FragColor=vec4(mix(vec3(.55,.8,.9),vec3(1.05),s),a*.85);}` })); wf.position.set(-1.6, 5.4, -10.2); S.add(wf);
  S.add(bake(b => { for (let i = 0; i < 10; i++) b.add(Sph(.55, 12, 8), 0xf4fbfa, { p: [-3.2 + i * .36, -.05, -9.9 + (i % 3) * .3], s: [1, .45, .8] }); }, { ink: false }));
};

/* ================= 序幕 ================= */
scene({ id: 'xu', ch: '序幕', title: '花果山', place: '东胜神洲·花果山绝顶·日出', dur: 21.31, hold: [[3.07, 7.23, 0.56], [7.23, 11.9, 0.75]], env: 'dawn', music: 'open', card: false,
  desc: '云海翻金，群峰如黛。绝顶之上，一猴金甲红袍，倚棒而立。风动雉翎。',
  lines: [[3.07, N, '身穿金甲亮堂堂，头戴金冠光映映。'], [7.79, N, '手举金箍棒一根，足踏云鞋皆相称。'], [13.21, N, '尖嘴咨牙弼马温，心高要做齐天圣。']],
  sfx: [[.6, 'gong'], [11.4, 'whoosh'], [15.4, 'gong']], shadow: [0, 6.4, 0, 6],
  cam: [[0, [26, 9, 34], [0, 5, 0], [13, 7.6, 15], [0, 7, 0], 36], [6.6, [2.4, 7.2, 3.0], [0, 7.8, 0], [1.3, 7.7, 3.5], [0, 7.85, 0], 34], [11.2, [-4, 6.6, 6], [0, 8, 0], [-9, 9, 16], [0, 7.6, 0], 40]],
  build(S) {
    S.add(cloudSea({ y: 1.5, r0: 6, r1: 110, n: 460, s: [2.4, 8], top: 0xfff0d8, low: 0xe0a08c })); S.add(range({ n: 16, r0: 30, r1: 95, h: [12, 30], seed: 7, y: -3 }));
    S.add(bake(b => { mountain(b, 0, 0, 9.2, 5.2, 2, { y: -2.6 }); b.add(Cyl(.95, 1.3, 1.0, 9), v => mix(0x4f8a7a, 0x9ac08a, v.y + .5), { p: [0, 5.9, 0], fn: v => { v.x *= 1 + Math.sin(v.y * 9 + v.z * 4) * .06; } }); pine(b, -1.0, 5.4, -.9, .75, 3); }));
    const w = S.act(wukong(), W); w.at(0, 6.4, 0, .25); S.trail(w); S.add(new Ambient({ color: 0xffc9a0, n: 160, size: 3, glow: true, fall: [.5, .15, .2] }));
    return t => w.pose(t, [[0, 'proud'], [11.3, 'spin'], [13.6, 'atkA', 0, .2], [14.4, 'cloud', 0, .5]]);
  } });

/* ================= 第四回 ================= */
scene({ id: 'yuma', ch: '第四回', title: '官封弼马心何足', place: '天宫·御马监', dur: 53.84, hold: [[0.88, 10.29, 1.37], [10.29, 13.39, 0.11], [13.39, 15.78, 0.05], [19.94, 23.2, 0.4], [23.2, 26.86, 0.49], [29.14, 34.01, 0.14], [34.01, 40.39, 0.22], [40.39, 43.88, 0.21], [43.88, 49.5, 0.85]], env: 'heaven', music: 'court', first: true,
  desc: '廊下天马嘶风。悟空戴乌纱、着绿袍，与众监官围案饮酒。三问官品，三番变色；末了推翻公案，耳中取出如意棒，一路打将出去。',
  lines: [[0.88, N, '太白金星招安，美猴王上界，玉帝除他做个“弼马温”。昼夜不睡，滋养马匹，不觉半月有余。'], [11.66, W, '我这“弼马温”，是个甚么官衔？'], [14.87, '监丞', '官名就是此了。'], [17.31, W, '此官是个几品？'], [19.59, '监丞', '没有品从。'], [21.47, W, '没品，想是大之极也！'], [25.13, '监丞', '不大，不大，只唤做“未入流”。'], [29.28, W, '怎么叫做“未入流”？'], [31.56, '监丞', '末等。这样官儿，最低最小，只可与他看马。'], [36.57, W, '这般藐视老孙！老孙在花果山称王称祖，怎么哄我来替他养马？'], [43.17, W, '不做他！不做他！我将去也！'], [46.87, N, '忽喇的一声，把公案推倒；耳中取出宝贝，幌一幌，碗来粗细。']],
  sfx: [[33.8, 'drum'], [41.6, 'crash'], [44.8, 'magic'], [46.6, 'whoosh'], [47.4, 'clang'], [2, 'neigh'], [30.5, 'neigh'], [42.4, 'neigh']], shakes: [[41.7, .16]],
  cam: [[0, [-9, 4.2, 11], [0, 1.8, -3], [-3.4, 2.4, 7.6], [0, 1.2, 0], 40], [10, [1.4, 1.75, 3.3], [0, 1.15, 0], [1.0, 1.65, 2.9], [0, 1.15, 0], 34], [13.2, [-1.4, 1.75, 2.5], [1.5, 1.35, .1], null, null, 34], [15.6, [-1.7, 1.6, 3.2], [0, 1.15, 0], null, null, 32], [17.8, [.2, 1.9, 3.7], [.4, 1.25, 0], null, null, 38], [20, [.7, 1.5, 2.3], [0, 1.15, 0], [.5, 1.5, 2.0], [0, 1.2, 0], 32], [23, [-1.2, 1.7, 2.6], [1.5, 1.35, .1], null, null, 34], [26.4, [-.6, 1.4, 2.4], [0, 1.15, 0], null, null, 30], [29, [-.6, 2.0, 3.4], [1.0, 1.2, 0], [-.3, 1.8, 2.9], [1.0, 1.2, 0], 36], [33.8, [.3, 1.0, 2.5], [0, 1.45, 0], [.2, 1.1, 1.9], [0, 1.55, 0], 34], [40.2, [-3.2, 1.5, 4.8], [0, 1.1, .3], [-3.6, 1.6, 5.2], [0, 1.1, .6], 40], [44, [2.2, 1.1, 3.2], [0, 1.4, 0], [3.2, 1.6, 5.0], [0, 1.5, 1], 40]],
  build(S) {
    S.add(cloudSea({ y: -.8, r0: 16, r1: 100, n: 300 }));
    S.add(bake(b => { b.add(Box(24, .5, 22), 0xe6dccb, { p: [0, -.25, -1] }); for (let i = -5; i < 6; i++) for (let j = -5; j < 5; j++) b.add(Box(2.05, .04, 2.05), (i + j) % 2 ? 0xd8c8b0 : 0xf0e6d6, { p: [i * 2.12, .0, j * 2.12 - 1] });
      for (let i = 0; i < 7; i++) { const x = (i - 3) * 2.7; b.add(Cyl(.16, .18, 3.6, 12), C.red, { p: [x, 1.8, -5.2] }); b.add(Cyl(.16, .18, 3.6, 12), C.red, { p: [x, 1.8, -9] }); if (i < 6) { b.add(Box(2.5, .14, .12), 0x8a5a30, { p: [x + 1.35, 1.15, -5.2] }); b.add(Box(2.2, .5, .6), 0x7a4a26, { p: [x + 1.35, .5, -5.9] }); b.add(Box(2.1, .2, .5), 0xd8b050, { p: [x + 1.35, .78, -5.9] }); } }
      b.add(Box(17, 3.6, .2), 0xe0c8a0, { p: [0, 1.8, -9.2] }); addRoof(b, 4.1, 9.8, 3.3, 1.9, { c: 0x4a9a8a, c2: 0x1f5a56, z: -7 }); for (const x of [-5.4, 0, 5.4]) lantern(b, x, 2.9, -4.9, 1);
      b.add(Cyl(.24, .28, .34, 14), 0x7a3a22, { p: [0, .17, -.25] }); }));
    const hs = [[0xf6efe4, C.red], [0x9a4a26, 0x2a1a18], [0x2f2a30, 0xd8d0c0], [0xe8c890, 0xf6efe4], [0xc86a3a, 0xf2d8a0], [0xd8dce4, 0x3a6a9a]].map(([c, m], i) => { const h = horse(c, m); h.position.set((i - 2.5) * 2.7, 0, -7.2); S.add(h); return h; });
    const tb = new T.Group(); tb.add(bake(b => { table(b, 0, 0, 2.3, .95, .74, C.red, true, 3); WEAPON.jar(b, .55); })); tb.position.z = .8; S.add(tb);
    const w = S.act(wukong({ fit: 'official' }), W); const o1 = S.act(CAST.jiancheng(0x3a6a9a), '监丞'), o2 = S.act(CAST.jiancheng(0x8a4a3a), '监副'), o3 = S.act(CAST.jiancheng(0x4a7a4a), '典簿');
    S.trail(w); const plaq = textPlane('御马监', 2.6, .8, { w: 384, h: 120, size: 108, color: '#ffe08a', bg: '#1d3f7c', boost: 1.2 }); plaq.position.set(0, 3.55, -3.55); S.add(plaq);
    return t => {
      hs.forEach((h, i) => h.anim(t + i, t > 41 ? .5 * bump(t, 41, 45) : 0));
      const out = ramp(t, 46.4, 49.4);
      w.pose(t, [[0, 'sit'], [5, 'drink'], [9.6, 'sit'], [20, 'laugh'], [22.6, 'sit'], [33.7, 'angry', 0, .2], [40.3, 'point', 0, .15], [41.2, 'atkB', 41.0, .12], [42.0, 'angry'], [43.9, 'pluck', 0, .3], [44.8, 'spin'], [46.6, 'atkA', 0, .2]]);
      w.at(-out * 1.5, 0, ramp(t, 42.5, 44) * .3 + out * 6, 0); if (t > 20 && t < 22.6) w.position.y = -.36;
      const g = ramp(t, 44.6, 45.5); w.staff.visible = t > 44.4; w.staff.scale.setScalar(Math.max(.03, g)); 
      const f = clamp((t - 41.5) / .7), v = f * f; tb.rotation.x = v * 1.9; tb.position.set(0, Math.sin(f * PI) * .5 + v * .35, .8 + f * 1.6);
      o1.pose(t, [[0, 'idle'], [13.2, 'bow'], [15.6, 'idle'], [23, 'talk'], [26, 'idle'], [29, 'talk'], [33.8, 'hurt'], [35, 'bow'], [41.5, 'hurt', 0, .15]]).at(1.75 + ramp(t, 41.5, 42.5) * 1.3, 0, .35, -1.35 + .5 * ramp(t, 41, 42));
      o2.pose(t + 1, [[0, 'idle'], [6, 'bow'], [9, 'idle'], [34.5, 'bow'], [42.5, 'hurt', 0, .15]]).at(-1.8 - ramp(t, 41.5, 42.5) * 1.3, 0, .3, 1.35); o3.pose(t + 2, [[0, 'bow'], [6, 'idle'], [35.4, 'bow'], [43.4, 'fall', 0, .4]]).at(-2.9 - ramp(t, 41.5, 42.5), 0, 1.3, 1.6);
      for (const s of [47.45, 48.1]) S.fx.burst(t, s, [s < 48 ? 1.4 : -1.5, 1.4, 2.2], {});
    };
  } });

const NT = [[0, 0, .1, -9], [4.6, 0, .1, 4], [6, 0, .5, 5], [8.4, 1.5, 4.5, 11], [11, 14, 10, 14]];
scene({ id: 'nantian', ch: '第四回', title: '官封弼马心何足', place: '南天门', dur: 11, env: 'heaven', music: 'fight',
  desc: '琉璃门阙，金甲神人两列。悟空一路解数，直打出南天门，驾筋斗云而去。',
  lines: [[1.4, N, '一路解数，直打出御马监，径至南天门；众天丁不敢阻当，让他打出天门去了。']],
  sfx: [[.6, 'clang'], [1.6, 'clang'], [2.6, 'clang'], [6.2, 'whoosh'], [6.4, 'gong']], shadow: [0, 0, 0, 16],
  cam: [[0, [5, 3.2, 17], [0, 3.4, 0], [3, 2.6, 14], [0, 3, 0], 44], [4.6, t => { const k = ramp(t, 4.6, 9); const w = kf(t, NT); return [[lerp(-3, -9, k), lerp(1.6, 7.5, k), lerp(13, 24, k)], [w[0], w[1] + 1.1, w[2]], 46]; }]],
  build(S) {
    S.add(cloudSea({ y: .1, r0: 5, r1: 110, n: 460, hole: (x, z) => Math.abs(x) < 4.5 && z < 9 && z > -14 })); S.add(gate());
    S.add(bake(b => { b.add(Box(8, .3, 22), 0xf2e8d8, { p: [0, -.05, -3] }); }));
    const far = hall({ w: 9, d: 5, plaque: null }); far.position.set(0, 1, -38); S.add(far);
    const A = [-1, 1].map(s => S.add(new Crowd(frozen(CAST.soldier(s > 0 ? C.blue : C.red), 'hold'), Array.from({ length: 7 }, (_, i) => [s * 3.4, .1, 5.5 - i * 2.2, -s * PI / 2, 1]))));
    const w = S.act(wukong({ fit: 'official' }), W); S.ride(w, 1.2); S.trail(w);
    return t => {
      A.forEach((c, j) => c.update((o, i) => { const k = ramp(t, .5 + i * .25, 1 + i * .25) * (j ? 1 : -1); o.x += k * (1.2 + .3 * (i % 2)); o.rz = -k * .12 * (1 + Math.sin(t * 8 + i) * .3); }));
      w.pose(t, [[0, 'atkA'], [1.2, 'spin'], [2.6, 'atkB'], [4.4, 'point'], [6.1, 'fly', 0, .25]]); w.cloudM.visible = t > 5.4;
      w.path(t, NT, t > 5.5); if (t <= 5.5) w.rotation.y = 0;
    };
  } });

scene({ id: 'juling', ch: '第四回', title: '名注齐天意未宁', place: '花果山·水帘洞外', dur: 56.13, hold: [[0.91, 9.53, 0.88], [9.53, 12.23, 0.27], [12.23, 16.52, 0.56], [16.52, 23.55, 1.37], [23.55, 28.92, 0.51], [28.92, 34.74, 0.54]], env: 'noon', music: 'fight', first: true,
  desc: '山门外高竿竖起，旌旗上四个大字：“齐天大圣”。巨灵神抡宣花斧搦战，大圣一棒，斧柄打做两截。',
  lines: [[0.91, N, '猴王回山，竖起旌旗，自号“齐天大圣”。玉帝差托塔李天王、哪吒三太子兴师下界。'], [10.41, '巨灵神', '那泼猴！你认得我么？'], [13.38, W, '你是那路毛神？老孙不曾会你，你快报名来！'], [18.23, '巨灵神', '我乃托塔李天王部下先锋，巨灵天将！今奉玉帝圣旨，到此收降你！'], [26.63, W, '你看我这旌旗上字号。若依此字号升官，我就不动刀兵；'], [32.51, W, '如若不依，时间就打上灵霄宝殿，教他龙床定坐不成！'], [38.87, '巨灵神', '你就要做齐天大圣？好好的吃吾一斧！'], [48.73, W, '脓包！脓包！我已饶了你，你快去报信！快去报信！']],
  sfx: [[.4, 'gong'], [9.4, 'drum'], [42.6, 'crash'], [44.4, 'gong']], shakes: [[42.65, .2]], shadow: [0, 0, 0, 14],
  cam: [[0, [9, 1.6, 12], [2, 6.4, -2], [7.5, 2.2, 13], [2, 4, -2], 44], [9.4, [-3.4, 1.2, 4.2], [2.8, 2.5, .6], [-3.0, 1.1, 4.0], [2.8, 2.6, .6], 40], [12, [2.4, 1.9, 4.2], [-2.6, 1.2, 0], [1.6, 1.7, 3.7], [-2.6, 1.25, 0], 34], [16.4, [-1.6, 1.0, 4.4], [2.8, 2.5, .6], [-1.2, 1.3, 4.1], [2.8, 2.7, .6], 38], [23.2, [-1.2, 1.2, 3.4], [-2.6, 1.6, 0], [-1.0, 1.2, 3.8], [-2.6, 1.7, 0], 36], [26.2, [-3, .8, 6.5], [3.6, 7, -3], [-2, .8, 6.8], [3.6, 6.4, -3], 42], [28.8, [-1.1, 1.5, 2.3], [-2.6, 1.3, 0], null, null, 34], [34.4, [-3.6, 1.8, 5.2], [1.2, 2, 0], [-4.5, 1.8, 6.5], [0, 1.7, 0], 42], [36.8, [6, 2.6, 7.6], [0, 1.6, 0], [-3, 2.2, 8.2], [0, 1.6, 0], 40], [40.6, [2.6, .9, 5.4], [0, 1.9, 0], [2.0, 1.2, 4.8], [0, 1.9, 0], 40], [44.2, [.8, 1.3, 3.6], [-1.2, 1.25, 0], [1.4, 1.5, 4.8], [-1.0, 1.25, 0], 38], [48, [-3.5, 1.7, 6], [1, 2, -1], [-4, 2, 7], [4, 3, 2], 42]],
  build(S) {
    huaguo(S); const f = banner('齐天大圣', { h: 11, w: 1.9, L: 6 }); f.position.set(3.2, 0, -4.4); S.add(f);
    const mk = [0, 1, 2].map(i => new Crowd(frozen(monkeyling(i), ['proud', 'laugh', 'idle'][i], i), guests(12, 6, 10, 0, PI * .72 + i * .25, PI * .62, true, i + 4))); S.add(...mk);
    const w = S.act(wukong(), W), j = S.act(CAST.juling()); S.trail(w); S.trail(j, 0xbfdcff); S.ride(j, 1.1);
    const broke = weapon('axe'); broke.visible = false; S.add(broke);
    const d = S.duel(w, j, { t0: 36.8, t1: 42.2, r: 1.7, sp: .55, rot: -1.5, h: 1.7 }); S.hit(42.6, [.2, 2.4, 0], { ring: 4, sp: 8, star: 3.4, shake: .2 });
    return t => {
      mk.forEach((m, k) => m.update((o, i) => { o.y += Math.abs(Math.sin(t * (4 + k) + i * 1.7)) * (t > 43 ? .5 : .12); }));
      const land = ramp(t, 6.5, 9); j.cloudM.visible = land < .98 || t > 46;
      const wq = j.wp.children[0]; wq.visible = t < 42.6; 
      if (!d(t)) {
        w.pose(t, [[0, 'proud'], [12, 'point'], [16.4, 'proud'], [23.2, 'talk'], [26, 'point'], [28.6, 'angry'], [31, 'point'], [34.6, 'ready'], [42.1, 'atkA', 42.16, .1], [43, 'laugh', 0, .3], [47.6, 'proud']]); w.at(...(t < 36.8 ? [-2.6, 0, 0] : [-1.5, 0, 0]), 1.25);
        j.pose(t, [[0, 'hold'], [9.4, 'point'], [12, 'proud'], [16.4, 'talk'], [23, 'hold'], [34.4, 'atkA', 0, .3], [42.2, 'guard', 42.3, .1], [42.7, 'hurt', 0, .12], [45.8, 'bow'], [47, 'run']]);
        const k = t < 42 ? [2.8 + (1 - land) * 5, (1 - land) * 9, .6 - (1 - land) * 6] : kf(t, [[42, 1.7, 0, 0], [42.7, 2.0, 0, 0], [43.2, 3.0, 0, .3], [47, 3.2, 0, .4], [52, 13, 7, 9]]); j.at(...k, t > 47 ? 1.0 : -1.35);
      }
      broke.visible = t > 42.6 && t < 52; const u = t - 42.6; broke.position.set(.4 + Math.min(u, .8) * 2.2, Math.max(.1, 2.3 + u * 3 - u * u * 6), Math.min(u, .8) * 2); broke.rotation.set(Math.min(u, .86) * 9, 1, 0); broke.scale.setScalar(1.65);
    };
  } });

scene({ id: 'nezha', ch: '第四回', title: '名注齐天意未宁', place: '花果山·半空', dur: 54.43, hold: [[0.86, 4.76, 0.55], [4.76, 10.71, 1.19], [10.71, 17.27, 1.56], [21.94, 27.37, 0.26], [27.37, 37.5, 0.87]], env: 'noon', music: 'fight',
  desc: '哪吒变三头六臂，六般兵器丫丫叉叉扑面打来；大圣也变三头六臂，三条棒架住。毫毛变作本相演着哪吒，真身早到他脑后。',
  lines: [[0.86, W, '你是谁家小哥？闯近吾门，有何事干？'], [5.31, '哪吒', '我乃托塔天王三太子哪吒是也。今奉玉帝钦差，至此捉你！'], [12.45, W, '小太子，你的奶牙尚未退，胎毛尚未干，怎敢说这般大话？'], [20.57, '哪吒', '不要怕！吃吾一剑！'], [22.9, '哪吒', '变！'], [25.24, W, '这小哥倒也会弄些手段！莫无礼，看我神通！'], [30.93, N, '六般兵器变做千千万万，金箍棒变作万万千千，半空中似雨点流星，不分胜负。'], [41.93, N, '猴王拔一根毫毛，变做他的本相；真身却一纵，赶至哪吒脑后，着左膊上一棒打来。']],
  sfx: [[.2, 'gong'], [19.8, 'magic'], [25.6, 'magic'], [38.4, 'magic'], [43.6, 'crash']], shadow: [0, 3, 0, 9],
  cam: [[0, [-1.4, 4.5, 6.2], [0, 4.2, 0], [-1.0, 4.4, 5.2], [0, 4.2, 0], 38], [4.6, [.6, 4.4, 2.9], [2.2, 4.1, 0], [.8, 4.3, 2.6], [2.2, 4.15, 0], 34], [10.6, [-.4, 4.5, 2.9], [-2.1, 4.2, 0], [-.7, 4.4, 2.5], [-2.1, 4.25, 0], 34], [16.8, [.2, 4.2, 4.2], [2.0, 4.1, 0], [.5, 4, 3.7], [2.2, 4.1, 0], 36], [21.8, [-.2, 4.4, 4.2], [-2.0, 4.1, 0], [-.7, 4.2, 3.6], [-2.1, 4.2, 0], 36], [27, [0, 5.4, 9], [0, 4.2, 0], [6, 4, 8], [0, 4.2, 0], 42], [32, [-7, 3.2, 7], [0, 4.4, 0], [-3, 5, 7.4], [0, 4.4, 0], 42], [37.2, [-1.8, 4.8, 5], [-1.6, 4.3, 0], [-2.2, 4.7, 4.2], [-1.4, 4.4, 0], 38], [40.6, [3.6, 4.9, 5.4], [1, 4.4, 0], [3.4, 5.1, 4.6], [1.1, 4.6, 0], 38], [44.6, [-3, 4.6, 6.4], [1.6, 4.2, 0], [-4, 5, 9], [3, 5, 0], 40]],
  build(S) {
    huaguo(S); const f = banner('齐天大圣', { h: 11, w: 1.9, L: 6 }); f.position.set(3.2, 0, -6.4); S.add(f);
    const w = S.act(wukong(), W), n = S.act(CAST.nezha()), w2 = S.act(wukong(), ''); S.trail(w); S.trail(n, 0xffa0a0); S.ride(w); S.ride(n, 1.1, 0xffe8d8, 0xe88a6a); S.ride(w2);
    addArms(w, headOnly(() => wukong()), [weapon('staff'), null, weapon('staff'), null], C.red, C.fur);
    const wg = bake(b => { for (const s of [1, -1]) for (let i = 0; i < 1; i++) { b.add(Tor(.2, .03), C.gold, { p: [0, .0, -.1], glow: .8 }); } }); n.add(wg);
    const G1 = weapon('staff').geometry, G2 = weapon('sword').geometry, G3 = weapon('saber').geometry, L = Array.from({ length: 90 }, () => [0, 0, 0, 0, 1]), rain = [G1, G2, G3].map(g => S.add(new Crowd(g, L.map(x => [...x]))));
    const d = S.duel(w, n, { t0: 27, t1: 36.9, c: [0, 3, 0], r: 1.6, sp: .7, rot: -1.5, hop: .7 }); S.change(19.7, [2.1, 4, 0], 1.5); S.change(25.5, [-2.1, 4, 0], 1.5); S.change(38.4, [-1.6, 4.2, 0], 1.3); S.hit(43.6, [1.5, 4.5, -.3], { ring: 3, sp: 7, star: 3, color: 0xffa060, shake: .16 });
    return t => {
      n.six(t, t < 44.2 ? ramp(t, 19.7, 20.1) : 1 - ramp(t, 44.2, 44.5)); w.six(t, bump(t, 25.5, 38.5, .3), true);
      const by = 3.1 + Math.sin(t * 1.6) * .08; w2.visible = t > 38.4 && t < 47;
      if (!d(t)) {
        const a = t < 27, k = ramp(t, 40, 42.8);
        w.pose(t, [[0, 'proud'], [10.6, 'laugh'], [12, 'talk'], [15, 'point'], [17, 'ready'], [25.4, 'spin'], [36.9, 'ready'], [37.3, 'pluck'], [38.6, 'fly', 0, .2], [42.6, 'atkA', 43.31, .2], [44.4, 'laugh']]); w.at(a ? -2.1 : lerp(-1.6, 2.6, k), by + (a ? 0 : Math.sin(k * PI) * 3 + (t > 40 ? .25 * (1 - ramp(t, 44, 45)) : 0)), a ? 0 : -Math.sin(k * PI) * 1.5 - k * .5, a ? 1.4 : k < .5 ? 1.4 : -1.35);
        n.pose(t, [[0, 'hold'], [4.6, 'talk'], [10, 'proud'], [17, 'atkA'], [19.6, 'cast'], [36.9, 'atkB', 0, .2], [43.62, 'hurt', 0, .1], [46, 'fly', 0, .4]]); const h = ramp(t, 45.5, 50); n.at(a ? 2.1 : 1.3 + h * 14, by + h * 7, h * 5, h > 0 ? 1.2 : -1.4);
        w2.pose(t, [[0, 'guard'], [40, 'atkB'], [41.3, 'guard'], [44.4, 'laugh']]); w2.at(-1.3, by, 0, 1.4); if (t > 47) S.fx.puff(t, 46.9, [-1.3, 4.2, 0], 1.3);
      }
      const r = bump(t, 28.5, 36.8, 1); rain.forEach((c, k) => { c.visible = r > 0; if (r > 0) c.update((o, i) => { const q = i + k * 90, s = k ? 1 : -1, u = (hash(q) + t * (.5 + hash(q + 5) * .4)) % 1; o.x = s * lerp(9, -9, u) + (hash(q + 1) - .5) * 2; o.y = 3.8 + (hash(q + 2) - .35) * 7 + Math.sin(u * PI) * 1.5; o.z = -2.4 - hash(q + 3) * 7; o.ry = s * (k ? -PI / 2 : PI / 2) * -1; o.rx = t * (k ? 0 : 14) + q; o.s = r * (.8 + hash(q + 4) * .5); }); });
    };
  } });

scene({ id: 'fengsheng', ch: '第四回', title: '名注齐天意未宁', place: '灵霄宝殿', dur: 26.59, hold: [[0.86, 8.74, 1.06], [16.12, 24.5, 0.53]], env: 'heaven', music: 'court',
  desc: '玉帝高坐，文武分班。悟空罩赭黄袍，挺身而立，只朝上唱个喏。',
  lines: [[0.86, N, '太白金星奏请：加他个空衔，有官无禄，且养在天壤之间，收他的邪心。'], [9.8, '玉帝', '那孙悟空过来。今宣你做个“齐天大圣”，官品极矣，但切不可胡为。'], [17.18, N, '那猴王遂心满意，喜地欢天。玉帝恐他闲中生事，又着他权管那蟠桃园。']],
  sfx: [[.3, 'bell'], [15.6, 'gong']], shadow: [0, 0, 1, 15],
  cam: [[0, [7, 4.6, 19], [0, 3.6, 0], [3, 3.2, 14], [0, 3.2, 0], 42], [8.4, [.7, 2.7, .5], [0, 2.5, -2.35], [.45, 2.75, .1], [0, 2.6, -2.35], 40], [15.8, [1.6, 1.4, 4.6], [0, 1.15, 7.4], [1.1, 1.3, 4.9], [0, 1.2, 7.4], 38], [20.4, [-3, 2.2, 2.2], [0, 1.6, 7], [-5, 6, -1], [0, 2, 9], 44]],
  build(S) {
    S.add(cloudSea({ y: -.3, r0: 10, r1: 110, n: 420, hole: (x, z) => Math.abs(x) < 7 && z > -2 && z < 14 })); const h = hall({ w: 9, d: 5 }); h.position.z = -3; S.add(h);
    S.add(bake(b => { b.add(Box(14, .3, 14), 0xeee2d0, { p: [0, -.15, 8] }); b.add(Box(3, .05, 14), C.red, { p: [0, .02, 8] }); b.add(Box(1.7, .5, 1.0), C.gold, { p: [0, 1.6, -2.4], metal: .7 }); b.add(Box(1.9, 1.7, .16), C.gold, { p: [0, 2.6, -3.0], metal: .9 }); b.add(Sph(.35), C.cinnabar, { p: [0, 3.6, -2.98], s: [1, 1, .3], glow: .3 }); for (const s of [1, -1]) b.add(Box(.16, .5, .9), C.gold, { p: [s * .85, 2.1, -2.4], metal: .9 }); }));
    const y = S.act(CAST.yudi()), w = S.act(wukong({ capeC: 0xc88a1c }), W), lj = S.act(CAST.lijing()), tb = S.act(human({ hat: 'lotus', beard: 'long', beardC: C.white, brow: C.white, hair: C.white, robe: 0xf0ece4, trim: 0x7a9ab0, wpn: 'whisk' }), '金星');
    S.add(...[0, 1].map(k => new Crowd(frozen(CAST.jiancheng(k ? 0x9a2a2a : 0x2a5a8a), 'pray'), Array.from({ length: 6 }, (_, i) => [k ? 4.2 : -4.2, 0, 3.4 + i * 1.5, k ? -PI / 2 : PI / 2, 1])))); S.add(new Crowd(frozen(CAST.soldier(), 'hold'), [-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [s * 6, 0, 3 + i * 2.6, -s * PI / 2, 1.1]))));
    const fan = [1, -1].map(s => { const f = S.act(CAST.fairy(s > 0 ? 0x8ac0b0 : 0xe8a0a8)); f.at(s * 1.7, 1.42, -2.7, 0); return f; });
    return t => { y.pose(t, [[0, 'sit'], [8.5, 'talk'], [15.4, 'sit']]); y.at(0, 1.44, -2.35, 0); if (y.cur === 'talk') { y.body.position.y = y.L.hip - .42; y.leg.forEach(l => { l.a.rotation.x = -1.5; l.e.rotation.x = 1.5; }); }
      w.pose(t, [[0, 'proud'], [15.7, 'bow'], [17.2, 'laugh'], [20, 'proud']]).at(0, .04, 7.4, PI); if (t > 18) w.position.z = 7.4; lj.pose(t, 'hold').at(-2.7, 0, 5.4, .9); tb.pose(t, [[0, 'bow'], [7, 'pray']]).at(1.7, 0, 5.6, PI - .3); fan.forEach(f => f.pose(t, 'pray')); };
  } });

/* ================= 第五回 ================= */
scene({ id: 'pantao', ch: '第五回', title: '乱蟠桃大圣偷丹', place: '蟠桃园', dur: 77.53, hold: [[0.84, 11.07, 2.31], [11.07, 16.49, 0.56], [26.67, 35.07, 0.96], [35.07, 41.32, 0.43], [41.32, 45.14, 0.27]], env: 'peach', music: 'sneak', first: true,
  desc: '夭夭灼灼，颗颗株株。大圣脱了冠服，爬上大树吃桃；吃罢变做二寸长个人儿，睡在浓叶之下。七衣仙女来摘桃，惊醒了他。',
  lines: [[0.84, N, '蟠桃园三千六百株。后面一千二百株，紫纹缃核，九千年一熟，人吃了与天地齐寿、日月同庚。'], [13.38, W, '汝等且出门外伺候，让我在这亭上少憩片时。'], [19.36, N, '那猴王脱了冠着服，爬上大树，拣那熟透的大桃，就在树枝上自在受用。'], [29.54, N, '一朝，王母娘娘设宴，做“蟠桃胜会”，着七衣仙女各顶花篮，摘桃建会。'], [38.9, N, '青衣女用手扯下枝来，红衣女摘了，却将枝子望上一放——'], [45.58, W, '你是那方怪物，敢大胆偷摘我桃！'], [49.67, '红衣仙女', '大圣息怒！我等乃王母娘娘差来的七衣仙女，摘取仙桃，做“蟠桃胜会”。'], [56.93, W, '可请我么？'], [59.33, '红衣仙女', '不曾听得说。'], [62.53, W, '住！住！住！'], [66.53, N, '这原来是个定身法。把那七衣仙女一个个睖睖睁睁，白着眼，都站在桃树之下。']],
  sfx: [[14.6, 'whoosh'], [25, 'magic'], [39.6, 'whoosh'], [40.6, 'magic'], [58.2, 'bell'], [58.9, 'bell'], [59.6, 'gong'], [68.4, 'whoosh']], shadow: [0, 1, 0, 13],
  cam: [[0, [-13, 3.6, 13], [2, 2.4, -4], [-7, 2.8, 11], [1, 2.2, -2], 42], [10.8, [2.5, 1.7, 5.4], [0, 1.2, 1.4], [2.1, 1.6, 4.9], [0, 1.25, 1.4], 36], [16, [-1.6, 2.6, 5.6], [.9, 3.3, .4], [-.6, 3.1, 4.6], [.9, 3.5, .4], 38], [22.4, [2.3, 3.7, 3.6], [.98, 3.5, .5], [2.1, 3.7, 3.2], [.98, 3.5, .5], 34], [26.6, [-9, 2.0, 8.4], [-3, 1.3, 1.6], [-4, 1.9, 7.8], [0, 1.4, .8], 42], [34.8, [-1.6, 1.9, 5.4], [.9, 2.1, 1], [-.8, 2.2, 4.4], [1.0, 2.4, 1.1], 38], [38.4, [1.7, 3.4, 2.5], [1.12, 3.1, .9], [1.65, 3.45, 2.2], [1.12, 3.14, .9], 30], [40.4, [-2.4, 2.0, 5.4], [1.2, 1.5, .4], [-1.6, 1.7, 5.0], [1.2, 1.4, .8], 40], [44.8, [2.6, 1.6, 3.6], [-.9, 1.0, 2.0], [2.4, 1.5, 3.4], [-.9, 1.0, 2.0], 38], [52.2, [-.8, 1.5, 4.0], [1.6, 1.3, 1.2], null, null, 32], [54.6, [1.4, 1.5, 4.0], [-.6, 1.0, 2.0], null, null, 34], [57.6, [-.6, 1.4, 3.8], [1.6, 1.4, 1.2], [-.1, 1.4, 3.2], [1.6, 1.45, 1.2], 32], [61.6, [5.4, 2.4, 6.6], [-1, 1.3, 1.6], [-4, 2.2, 7.6], [-.4, 1.4, 1.6], 42]],
  build(S) {
    S.add(ground({ r: 50, flat: 14, c: [0x7fb468, 0xa8c878] })); S.add(range({ n: 12, r0: 50, r1: 80, h: [12, 26], seed: 12 })); S.add(cloudSea({ y: .2, r0: 26, r1: 95, n: 260, plane: false, top: 0xfff4ee, low: 0xf0c4bc })); S.add(new Ambient({ color: 0xf6a8b8, n: 420, size: 6 }));
    S.add(bake(b => { let k = 0; for (let i = -4; i < 5; i++) for (let j = 0; j < 6; j++) { const x = i * 4.6 + (j % 2) * 2.2, z = -4 - j * 4.2; k++; peachTree(b, x + hash(k) * 1.2, z + hash(k + 9), 1 + hash(k + 3) * .4, k, { fruit: 9 }); } peachTree(b, -8.5, 1.5, 1.2, 41); peachTree(b, 9.5, 2.5, 1.2, 42);
      for (let i = 0; i < 40; i++) { const x = (hash(i) - .5) * 26, z = hash(i + 50) * 14 - 6; b.add(Cyl(.012, .015, .3, 5), C.green, { p: [x, .15, z] }); b.add(Sph(.07, 8, 6), [0xf6e070, 0xf0f0ff, 0xe07ab0][i % 3], { p: [x, .32, z], s: [1.2, .6, 1.2], wave: .02 }); }
      // 花亭
      for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) b.add(Cyl(.1, .11, 2.6, 10), C.red, { p: [-6 + x, 1.5, -1.6 + z] }); b.add(Box(3.4, .3, 3.4), 0xeadfcd, { p: [-6, .15, -1.6] }); const R = new Bake(); }));
    const pav = bake(b => addRoof(b, 3.0, 2.2, 2.2, 1.4, { c: 0x2aa890, c2: 0x145e58, up: .5 })); pav.position.set(-6, 0, -1.6); S.add(pav);
    S.add(bake(b => { peachTree(b, 1.0, -1.0, 1.35, 77, { fruit: 6, big: 1.2 }); b.add(Taper([[1, 2.2, -1], [1.1, 2.85, -.3], [1.0, 2.98, 1.0]], .2, .1, 12, 8), 0x5f3a26); }));
    const br = new T.Group(); br.position.set(1.0, 2.9, .5); S.add(br); br.add(bake(b => { b.add(Taper([[0, 0, 0], [.08, .05, .5], [.15, -.12, 1.0]], .07, .025, 10, 6), 0x5f3a26); for (let i = 0; i < 5; i++) b.add(Sph(.2, 10, 8), i % 2 ? 0x5fae62 : 0xf2a0b0, { p: [.1 + Math.sin(i * 2) * .18, .05 + i * .02, .5 + i * .1], s: [1, .45, 1] }); })); const pk = bake(b => peachGeo(b, [0, 0, 0], .17)); pk.position.set(.15, -.32, 1.0); br.add(pk);
    const w = S.act(wukong(), W), wb = S.act(wukong({ fit: 'bare', staff: false }), W); wb.hR.add(weapon('peach')); S.ride(w, 1.1);
    const cl = [C.red, 0xf2ece2, 0x2f7fae, 0x3a3440, 0x7a4a9a, 0xeab83a, 0x3f9a62]; const fs = cl.map((c, i) => { const f = S.act(CAST.fairy(c), i ? '' : '红衣仙女'); const q = weapon('basket'); q.position.set(0, -.12, .02); q.rotation.x = PI / 2; f.hL.add(q); f.bk = q; return f; });
    const td = S.act(human({ name: '土地', hat: 'bun', hair: 0xe8e4dc, beard: 'long', beardC: C.white, robe: 0x7a6a3a, scale: .78 })); const li = [0, 1].map(i => S.act(human({ robe: i ? 0x8a5a3a : 0x4a6a8a, long: false, wide: false, wpn: 'spear' })));
    const P = [[1.5, .9], [2.7, .9], [.5, .5], [-.6, 1.3], [-1.6, .7], [-2.6, 1.4], [-3.5, .8]], pits = []; for (let i = 0; i < 9; i++) pits.push([18 + i * 1.1, i]); const pit = S.add(new Crowd(bake(b => b.add(Sph(.07, 8, 6), 0x9a5a3a, { s: [.7, 1, .6] })).geometry, pits.map(() => [0, -5, 0, 0, 1])));
    S.change(40.6, [1.5, 1.2, 1.2], 1.6); S.change(24.9, [1.0, 3.5, .5], 1);
    return t => {
      const nk = t > 15.6 && t < 40.5; w.visible = !nk; wb.visible = nk; const tiny = t > 25;
      const ex = ramp(t, 12, 16); td.pose(t, [[0, 'talk'], [11, 'bow'], [13, 'walk']]).at(-1.7 - ex * 7, 0, 1.8 + ex * 2, t > 12.6 ? -1.3 : 1.2); li.forEach((l, i) => l.pose(t, [[0, 'hold'], [11.5, 'bow'], [13, 'walk']]).at(-2.6 - i * .9 - ex * 7, 0, 1.0 + i * 1.3 + ex * 2, t > 12.6 ? -1.3 : 1.2));
      w.pose(t, [[0, 'proud'], [5, 'point'], [10.6, 'talk'], [15, 'run'], [40.4, 'ready', 0, .1], [41.4, 'point'], [45, 'proud'], [52.2, 'talk'], [54.4, 'proud'], [56.4, 'angry', 0, .3], [57.8, 'cast', 0, .2], [61.4, 'laugh'], [67.4, 'proud'], [68.4, 'fly', 0, .3]]);
      const lv = ramp(t, 68.2, 73); w.at(...(t < 20 ? [0, 0, 1.4] : [1.6 + lv * 6, lv * 7, 1.2 + lv * 6]), t < 20 ? -.35 : lv > 0 ? .8 : -.95); w.cloudM.visible = t > 67.6; w.staff.visible = t < 14 || (t > 40 && t < 57.6);
      wb.pose(t, [[0, 'run'], [17.4, 'eat', 0, .3], [24.6, 'sleep']]); const c = ramp(t, 15.6, 17.4); wb.at(lerp(.4, 1.0, c), lerp(0, 3.0 + (tiny ? .02 : 0), c), lerp(1.6, .55, c), t < 17 ? PI : .2); const sz = 1 - .82 * ramp(t, 24.9, 25.3); wb.scale.setScalar(sz); if (tiny) wb.position.set(1.08, 3.0 + br.rotation.x * -.25, .9);
      pit.update((o, i) => { const u = t - pits[i][0]; if (u > 0 && t < 26) { o.x = 1.2 + u * 1.2 * (hash(i) - .2); o.y = Math.max(.05, 3.9 + u * 2 - u * u * 5); o.z = .1 + Math.min(u, 1.2) * (1 + hash(i + 4)); o.rx = u * 8; } });
      br.rotation.x = kf(t, [[35.6, 0], [36.8, .32], [38.6, .32], [38.8, -.28], [39.1, .14], [39.4, -.08], [39.8, 0]])[0]; pk.visible = t < 37.8;
      const fz = t > 59.4, ft = fz ? 59.4 : t; fs.forEach((f, i) => { const a = ramp(t, 27 + i * .35, 33.5 + i * .3), [x, z] = P[i];
        let ks = [[0, 'glide'], [33.4 + i * .3, i === 1 || i === 0 ? 'command' : i % 2 ? 'command' : 'idle', 0, .5]]; ks.push([40.7, 'hurt', 0, .15], [43.4, 'kneel'], [56.6, 'idle'], [58.2, i % 2 ? 'hurt' : 'talk', 0, .2]); f.pose(ft, ks); f.position.set(lerp(-10 - i * 1.3, x, a), Math.abs(Math.sin(ft * 3 + i)) * .03 * (1 - a), lerp(5, z, a) + ramp(t, 40.7, 41.4) * 1.1); f.rotation.y = a < .97 ? 1.7 : t > 40.6 ? Math.atan2(1.6 - f.position.x, 1.2 - f.position.z) : i < 3 ? PI + (1 - x) * .5 : PI - .5 + i * .2; if (i === 2 && t < 40) f.rotation.y = PI - .3; });
    };
  } });

scene({ id: 'chijiao', ch: '第五回', title: '乱蟠桃大圣偷丹', place: '瑶池路上', dur: 29.38, hold: [[3.37, 7.36, 0.09], [7.36, 16.41, 0.94], [16.41, 22.75, 1.35]], env: 'heaven', music: 'sneak',
  desc: '一天瑞霭，五色祥云。大圣觌面撞见赤脚大仙，低头定计，赚哄真仙。',
  lines: [[1, W, '老道何往？'], [3.37, '赤脚大仙', '蒙王母见招，去赴蟠桃嘉会。'], [7.45, W, '老道不知。玉帝因老孙筋斗云疾，着老孙五路邀请列位，先至通明殿下演礼，后方去赴宴。'], [17.44, N, '大仙是个光明正大之人，就以他的诳语作真，拨转祥云，径往通明殿去了。'], [25.13, W, '变！']],
  sfx: [[22.7, 'magic'], [25, 'whoosh']], shadow: [0, 2, 0, 7],
  cam: [[0, [0, 3.4, 7.4], [0, 3, 0], [.4, 3.2, 6], [0, 3, 0], 38], [3.2, [-.8, 3.2, 3.0], [1.5, 3.05, 0], null, null, 34], [7.2, [.9, 3.2, 3.0], [-1.5, 2.9, 0], [.5, 3.1, 2.6], [-1.5, 2.95, 0], 34], [16.4, [-3.4, 3.4, 4.6], [.6, 3.0, 0], [-3.8, 3.2, 4.8], [1.4, 3.4, -1], 40], [21.8, [-.4, 3.1, 4.0], [-1.5, 2.9, 0], [-.2, 3.1, 4.4], [-1.5, 2.9, 0], 36]],
  build(S) {
    S.add(cloudSea({ y: 0, r0: 2, r1: 110, n: 480 })); [[-22, -34, .8], [24, -44, 1], [2, -60, 1.3]].forEach(([x, z, s], i) => { const h = hall({ w: 8, d: 4.5, plaque: null, roof: [0xf0b02a, 0x2aa890, 0xf0b02a][i] }); h.position.set(x, .5, z); h.rotation.y = -x * .012; h.scale.setScalar(s); S.add(h); });
    const cr = Array.from({ length: 6 }, (_, i) => { const b = bird({ c: 0xffffff, belly: 0xffffff, neck: .32, beak: .25, leg: .7, wing: 1.1, tip: 0x20222c, crest: C.red, s: 1.1 }); S.add(b); return b; });
    const w = S.act(wukong(), W), d = S.act(CAST.chijiao()), f = S.act(CAST.chijiao(), W); w.staff.visible = false; S.ride(w); S.ride(d, 1.3, 0xfff0d8, 0xe8b070); S.ride(f, 1.3, 0xfff0d8, 0xe8b070); S.change(22.8, [-1.5, 3, 0], 1.7);
    return t => { cr.forEach((b, i) => { b.flap(t + i * .3, 6, .5); b.position.set(-14 + ((t * 1.6 + i * 3) % 34), 7 + i * .7 + Math.sin(t + i), -14 - i * 1.5); b.rotation.y = PI / 2; });
      const y = 2 + Math.sin(t * 1.7) * .06, go = ramp(t, 18.6, 23); w.visible = t < 22.8; f.visible = !w.visible;
      w.pose(t, [[0, 'bow'], [1.4, 'talk'], [3.2, 'idle'], [7.2, 'talk'], [12, 'point'], [16.4, 'bow'], [18.6, 'laugh'], [21.9, 'cast']]).at(-1.5, y, 0, t > 21.6 ? .5 : 1.4); f.pose(t, [[0, 'idle'], [24.6, 'glide']]).at(-1.5 + ramp(t, 24.8, 27) * 3, y, ramp(t, 24.8, 27) * 3, .7);
      d.pose(t, [[0, 'idle'], [3.2, 'talk'], [7, 'idle'], [13, 'shrug'], [16.4, 'bow'], [18.4, 'glide']]).at(1.5 + go * 9, y + go * 2.4, -go * 12, go > .02 ? 2.4 : -1.4); };
  } });

scene({ id: 'yaochi', ch: '第五回', title: '乱蟠桃大圣偷丹', place: '宝阁瑶池', dur: 43.18, hold: [[0.92, 9.02, 0.54], [9.02, 18.46, 0.47], [25.93, 31.47, 0.17]], env: 'heaven', music: 'sneak',
  desc: '琼香缭绕，瑞霭缤纷。造酒仙官、盘糟力士正在洗缸刷瓮。毫毛变作瞌睡虫，满廊人手软头低；大圣就着缸，挨着瓮，放开量痛饮。',
  lines: [[0.92, N, '大圣变做赤脚大仙模样，前奔瑶池，直至宝阁。忽闻得一阵酒香扑鼻。'], [9.56, N, '把毫毛拔下几根，丢入口中嚼碎，喷将出去，变做几个瞌睡虫，奔在众人脸上。'], [19.47, N, '就着缸，挨着瓮，放开量，痛饮一番。'], [26.94, W, '不好！不好！再过会，请的客来，却不怪我？'], [32.65, W, '不如早回府中睡去也。'], [36.18, N, '摇摇摆摆，仗着酒，任情乱撞，一会把路差了。']],
  sfx: [[8, 'magic'], [12.4, 'blow'], [20, 'gulp'], [21.4, 'gulp'], [22.8, 'gulp'], [24.2, 'gulp']], shadow: [0, 0, 0, 13],
  cam: [[0, [-8, 3.8, 11], [0, 1.6, -2], [-3.4, 2.4, 8.2], [.6, 1.2, 0], 42], [8.4, [-.4, 1.7, 5.0], [-2.2, 1.2, 1.6], [0, 1.6, 4.4], [-2.2, 1.25, 1.6], 36], [13, [-3.6, 2.2, 3.2], [2.4, .9, -1.2], [-2.6, 2, 3], [2.6, .9, -1.2], 40], [18.2, [2.6, 1.3, 3.6], [1.1, .85, .1], [2.2, 1.2, 3.0], [1.1, .95, .1], 36], [25.8, [.2, 1.2, 3.8], [1.3, 1.2, .8], [.0, 1.3, 3.4], [1.3, 1.25, .8], 34], [34.8, [-6, 1.8, 6.6], [0, 1.1, 1.4], [-6.6, 2.0, 7.4], [-1.6, 1.1, 2.8], 42]],
  build(S) {
    S.add(cloudSea({ y: -.7, r0: 13, r1: 100, n: 340 })); const h = hall({ w: 10, d: 5, plaque: '瑶池', roof: 0x2aa890, base: .6 }); h.position.z = -9; S.add(h);
    S.add(bake(b => { b.add(Cyl(12, 12, .4, 48), 0xeadfcf, { p: [0, -.2, 0] }); b.add(Tor(11.8, .16, TAU, 60), 0xffffff, { p: [0, .1, 0], r: [PI / 2, 0, 0] }); b.add(new T.RingGeometry(3.2, 3.5, 60), C.gold, { p: [0, .02, 0], r: [-PI / 2, 0, 0], metal: .6 });
      for (let i = 0; i < 4; i++) { table(b, -5.6, -3.4 + i * 1.9, 1.7, .8, .72, [C.red, 0x2f7fae, 0x7a4a9a, C.green][i], true, i + 2); table(b, -3.2, -4.4 + i * 1.7, 1.7, .8, .72, [C.green, C.red, 0x2f7fae, 0x7a4a9a][i], true, i + 7); }
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; if (i % 3 === 1) continue; b.add(Lathe([[0, 0], [.25, 0], [.3, .4], [.16, .6], [.24, .75]]), 0x3a78a8, { p: [Math.sin(a) * 9, .02, Math.cos(a) * 9 - 2] }); for (let k = 0; k < 7; k++) { const q = k * .9; b.add(Taper([[Math.sin(a) * 9, .7, Math.cos(a) * 9 - 2], [Math.sin(a) * 9 + Math.sin(q) * .3, 1.3, Math.cos(a) * 9 - 2 + Math.cos(q) * .3], [Math.sin(a) * 9 + Math.sin(q) * .7, 1.6 + (k % 3) * .3, Math.cos(a) * 9 - 2 + Math.cos(q) * .7]], .05, .02, 8, 5), C.cinnabar); } }
      for (const [x, z, s] of [[3.6, -2.4, 2.1], [4.8, -1.3, 2.3], [2.4, -3.2, 2.0], [5.4, .3, 2.1], [4.0, -3.8, 2.3], [2.0, -.2, 1.5], [.45, -.5, 1.5], [1.2, -.95, 1.7]]) { const j = new Bake(); WEAPON.jar(j, 1); b.add(j.geo(), (v, i) => new T.Color(j.C[i * 3], j.C[i * 3 + 1], j.C[i * 3 + 2]), { p: [x, 0, z], s, metal: .25 }); }
      for (const x of [2, 3.6, 5.2, 6.8]) { b.add(Cyl(.13, .15, 3.4, 10), C.red, { p: [x, 1.7, -5] }); lantern(b, x, 2.6, -4.6, .8); } }));
    S.add(new Ambient({ color: 0xffd9a0, n: 140, size: 3, glow: true, fall: [.1, .25, .1] }));
    const w = S.act(wukong({ staff: false }), W), f = S.act(CAST.chijiao(), ''); const jar = weapon('jar', .8); jar.position.set(0, -.05, .1); w.hR.add(jar);
    const wk = [0, 1, 2, 3, 4].map(i => S.act(human({ hat: i > 2 ? 'child' : 'bun', robe: [0x8a9a5a, 0xa86a4a, 0x5a7a9a, 0xc89a5a, 0x9a5a7a][i], long: false, wide: false, scale: i > 2 ? .72 : .95 }))), wp = [[2.9, -1.3, .4], [4.3, -.2, -1], [3.3, -.1, -.3], [2.0, -1.9, .3], [5.0, -2.3, -.6]];
    const bug = bake(b => { b.add(Sph(.06, 10, 8), 0x8a6ad0, { s: [1, 1, 1.5], glow: .5 }); for (const s of [1, -1]) b.add(Sph(.06, 8, 6), 0xe8e0ff, { p: [s * .07, .05, -.02], s: [1.2, .15, .7], glow: .4 }); }).geometry, bugs = S.add(new Crowd(bug, wp.map(() => [0, 0, 0, 0, 1.3]))); S.change(8.0, [-2.2, 1, 1.6], 1.6);
    return t => {
      f.visible = t < 8; f.pose(t, [[0, 'glide'], [6, 'idle']]).path(t, [[0, -5.6, 0, 7], [6, -2.2, 0, 1.6]]); if (t > 5.8) f.rotation.y = 1.3; w.visible = t >= 8;
      const st = ramp(t, 34.6, 41.8); w.pose(t, [[0, 'idle'], [8.6, 'pluck'], [11.6, 'blow'], [13.6, 'laugh'], [16, 'run'], [18, 'drink'], [25.6, 'drunk'], [26, 'shrug'], [31, 'talk'], [34, 'drunk']]);
      if (t < 18) w.path(t, [[8, -2.2, 0, 1.6], [15.8, -2.2, 0, 1.6], [18, 1.1, 0, .25]]), t < 15.8 && (w.rotation.y = 1.25); else { w.at(1.1 + ramp(t, 25.6, 26.4) * .2 - st * 5.4 + Math.sin(t * 1.4) * .4 * st, 0, .25 + ramp(t, 25.6, 26.4) * .55 + st * 3.4, t < 25.6 ? .5 : st > 0 ? -.85 + Math.sin(t * 1.4) * .5 : .1); }
      jar.visible = t > 18 && t < 25.8; jar.rotation.set(1.6, 0, 0);
      wk.forEach((k, i) => { const z = 14 + i * .45; k.pose(t + i, [[0, i % 2 ? 'talk' : 'bow'], [6, i % 2 ? 'bow' : 'talk'], [z + i, 'sleep', 0, .8]]).at(wp[i][0], 0, wp[i][1], wp[i][2]); });
      bugs.visible = t > 12.2 && t < 17; bugs.update((o, i) => { const u = ramp(t, 12.2 + i * .1, 14.2 + i * .45); o.x = lerp(-1.6, wp[i][0], u) + Math.sin(t * 9 + i) * .2 * (1 - u); o.y = lerp(1.2, 1.75 * (i > 2 ? .72 : 1), u) + Math.sin(u * PI) * .9 + Math.sin(t * 13 + i) * .06; o.z = lerp(1.9, wp[i][1] + .2, u); o.ry = 1.6; });
    };
  } });

scene({ id: 'doushuai', ch: '第五回', title: '乱蟠桃大圣偷丹', place: '离恨天·兜率宫丹房', dur: 35.77, hold: [[0.9, 8.82, 0.74], [8.82, 15.08, 0.45], [22.27, 28.7, 0.48], [28.7, 33.5, 0.1]], env: 'forge', music: 'sneak',
  desc: '丹灶之旁，炉中有火；炉左右安放着五个葫芦。四无人迹。大圣把葫芦都倾出来，如吃炒豆相似。丹满酒醒，才知祸大。',
  lines: [[0.9, N, '不是齐天府，却是兜率天宫。那老君正在朱陵丹台上讲道，丹房里四无人迹。'], [9.56, W, '此物乃仙家之至宝。趁老子不在，等我吃他几丸尝新。'], [16.27, N, '他就把那葫芦都倾出来，就都吃了，如吃炒豆相似。'], [23.46, W, '不好！不好！这场祸，比天还大！若惊动玉帝，性命难存。'], [30.37, W, '走！走！走！不如下界为王去也！']],
  sfx: [[15.4, 'beans'], [17, 'beans'], [18.6, 'beans'], [22.2, 'drum'], [30.4, 'magic'], [31, 'whoosh']], shadow: [0, 0, 0, 11],
  cam: [[0, [7, 3.6, 10], [0, 2, 0], [4, 2.4, 8], [0, 1.6, .6], 42], [8.6, [.2, 1.5, 5.2], [2.4, 1.1, 1.8], [.9, 1.4, 4.4], [2.4, 1.15, 1.8], 36], [14.8, [3.8, 1.2, 4.2], [2.4, 1.3, 1.8], [3.3, 1.2, 3.6], [2.4, 1.35, 1.8], 34], [22.2, [2.0, 1.4, 4.0], [2.4, 1.2, 1.9], [2.2, 1.45, 3.2], [2.4, 1.35, 1.9], 32], [28.4, [-2, 1.7, 6.8], [1.6, 1.2, 2], [-3, 1.8, 7.6], [1, 1.2, 2.5], 42]],
  build(S) {
    const w = S.act(wukong({ staff: false }), W); const fc = furnace(); fc.position.set(-1.6, 0, -1.6); S.add(fc); const fl = flame(1.5, 1.2); fl.position.set(-1.6, .1, -1.6); S.add(fl); const pl = new T.PointLight(0xff8a3a, 16, 16); pl.position.set(-.4, 1.6, 1.2); S.add(pl);
    S.add(bake(b => { b.add(Cyl(13, 13, .4, 40), 0x6a4a40, { p: [0, -.2, 0] }); for (let i = 0; i < 3; i++) b.add(new T.RingGeometry(3 + i * 2, 3.12 + i * 2, 60), C.gold2, { p: [-1.6, .015, -1.6], r: [-PI / 2, 0, 0], metal: .5 }); for (let i = 0; i < 9; i++) { const a = PI * .62 + i / 8 * PI * .76 * 1; b.add(Cyl(.32, .36, 7, 16), 0x8a241c, { p: [Math.sin(a) * 10, 3.5, Math.cos(a) * 9] }); b.add(Tor(.36, .06), C.gold, { p: [Math.sin(a) * 10, 6, Math.cos(a) * 9], r: [PI / 2, 0, 0], metal: 1 }); }
      b.add(new T.CylinderGeometry(11, 11, 7, 40, 1, true, PI * .55, PI * .9), 0x4a2430, { p: [0, 3.5, 0] }); b.add(Box(3.0, .1, .7), 0x7a3a22, { p: [2.5, .8, .9] }); for (const s of [-1.3, 1.3]) b.add(Box(.1, .8, .6), 0x5a2a18, { p: [2.5 + s, .4, .9] });
      for (let i = 0; i < 5; i++) { b.add(Box(1.5, .06, .5), 0x7a3a22, { p: [6.6, .9 + i * .6, -3.2], r: [0, -.7, 0] }); for (let k = 0; k < 3; k++) b.add(Lathe([[0, 0], [.12, 0], [.14, .2], [.06, .3], [.09, .36]], 12), [0x3a78a8, 0xd8c8a0, 0x9a4a3a][(i + k) % 3], { p: [6.6 + (k - 1) * .36, .93 + i * .6, -3.2 + (k - 1) * .3] }); } }));
    const lab = textPlane('兜率宫', 3.2, 1, { w: 384, h: 120, size: 108, color: '#ffd970', bg: '#2a1430', boost: 1.4 }); lab.position.set(0, 5.6, -8.6); S.add(lab);
    const gs = [C.cinnabar, 0xe0a030, 0x3a8a6a, 0x7a4a9a, 0x2f7fae].map((c, i) => { const g = weapon('gourd', c); g.position.set(1.4 + i * .55, .85, .9); g.scale.setScalar(1.15); S.add(g); return g; }); const hg = weapon('gourd', C.cinnabar); hg.position.set(0, .1, .1); hg.rotation.x = 1.6; w.hR.add(hg);
    const pill = S.add(new Crowd(bake(b => b.add(Sph(.035, 8, 6), C.gold, { glow: .8 })).geometry, Array.from({ length: 60 }, () => [0, -9, 0, 0, 1]), false)); S.add(new Ambient({ color: 0xff9a4a, n: 200, size: 3, glow: true, fall: [.1, .8, 0] })); S.change(31.2, [.4, 1, 3.2], 1.5);
    return t => { pl.intensity = 15 + Math.sin(t * 13) * 2.4 + Math.sin(t * 7.7) * 2;
      w.pose(t, [[0, 'drunk'], [6.4, 'shrug'], [8.6, 'laugh'], [10.4, 'talk'], [14.6, 'pour'], [21.6, 'shrug', 0, .3], [22.6, 'angry'], [25, 'shrug'], [28.4, 'run', 0, .2]]); w.visible = t < 31.2;
      if (t < 6.4) w.path(t, [[0, -3.5, 0, 5], [6.2, 2.4, 0, 1.8]]); else w.at(2.4 - ramp(t, 28.8, 31.4) * 2.4, 0, 1.8 + ramp(t, 28.8, 31.4) * 1.6, t < 8.6 ? PI : t > 28.6 ? -.9 : .25); if (t > 6.4 && t < 8.6) w.rotation.y = lerp(PI * .9, .25, ramp(t, 7.4, 8.5));
      hg.visible = t > 14.6 && t < 21.4; gs.forEach((g, i) => { const k = ramp(t, 14.8 + i * 1.3, 15.1 + i * 1.3); g.rotation.z = k * 1.5; g.position.y = .85 + k * .1; g.visible = !(k > 0 && k < 1); });
      pill.visible = t > 15 && t < 21.4; if (pill.visible) { w.updateMatrixWorld(true); const h = w.hR.getWorldPosition(V()), m = w.head.getWorldPosition(V()); pill.update((o, i) => { const u = (t * 2.2 + hash(i)) % 1, sp = i % 5 === 0; o.x = lerp(h.x, m.x, u) + (hash(i + 3) - .5) * (sp ? 1.4 * u : .08); o.y = lerp(h.y + .1, m.y + .12, u) + Math.sin(u * PI) * .1 - (sp ? u * u * 1.4 : 0); o.z = lerp(h.z, m.z + .22, u) + (sp ? u * .7 * hash(i) : 0); }); } };
  } });

scene({ id: 'tianbing', ch: '第五回', title: '反天宫诸神捉怪', place: '花果山·铁板桥头', dur: 49.7, hold: [[0.95, 13.45, 0.32], [22.7, 28.19, 1.01], [28.19, 32.11, 0.37]], env: 'war', music: 'war', first: true,
  desc: '黄风滚滚遮天暗，紫雾腾腾罩地昏。十万天兵布下一十八架天罗地网。九曜恶星骂阵，大圣掣棒打出。',
  lines: [[0.95, N, '玉帝大恼，即差四大天王协同李天王并哪吒太子，共十万天兵，布一十八架天罗地网，下界把花果山围得水泄不通。'], [13.77, '九曜星', '你这不知死活的弼马温！先偷桃，后偷酒，又窃了老君仙丹。你罪上加罪，岂不知之？'], [23.02, W, '这几桩事，实有！实有！但如今你怎么？'], [29.52, '九曜星', '吾奉玉帝金旨，帅众到此收降你！'], [33.81, W, '量你这些毛神，有何法力，敢出浪言！不要走，请吃老孙一棒！']],
  sfx: [[.2, 'horn'], [5, 'drum'], [7, 'drum'], [9, 'drum'], [38, 'gong']], shadow: [0, 0, 0, 16],
  cam: [[0, [-14, 5, 26], [0, 12, -20], [6, 7, 28], [0, 9, -20], 50], [7.4, [-1, 15.5, -8], [0, 13, -24], [0, 16.5, -11], [0, 13.5, -24], 50], [13.2, [-1.6, 1.4, 1.2], [1.6, 1.7, -5], [-1.0, 1.3, .6], [1.6, 1.75, -5], 40], [22.8, [1.3, 1.5, -.6], [0, 1.25, 3], [.8, 1.4, .2], [0, 1.3, 3], 36], [27.8, [-1.2, 1.3, .8], [1.0, 1.8, -5], null, null, 42], [31.8, [-1.4, 1.1, .6], [0, 1.35, 3], [-.9, 1.1, .9], [0, 1.4, 3], 34], [37.6, [7, 3.4, 9], [0, 1.4, 0], [-7, 3.0, 8], [0, 1.4, 0], 44], [43.6, [-2.4, 2.5, 5.4], [0, 1.2, 0], [0, 3.2, 7], [0, 1.2, 0], 44]],
  build(S) {
    huaguo(S, { ct: 0xc87a5a, cl: 0x6a3a3a }); const f = banner('齐天大圣', { h: 11, w: 1.9, L: 6 }); f.position.set(-5, 0, 4.4); S.add(f); S.add(skyNet(44));
    const gg = [CAST.soldier(C.blue), CAST.soldier(C.red, 'saber'), CAST.soldier(C.green)].map(a => frozen(a, 'hold')), CR = gg.map((g, k) => { const L = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const a = PI + (i / 25 - .5) * 2.3; L.push([Math.sin(a) * (24 + r * 2.6 + k * .5), 8 + r * 2.6 + k * 3.1, Math.cos(a) * (24 + r * 2.6), a + PI, 1.25]); } return S.add(new Crowd(g, L)); });
    const cl = S.add(new Crowd(cloudlet(1, 0xd8a08a, 0x6a3440).geometry, Array.from({ length: 70 }, (_, i) => { const a = PI + (hash(i) - .5) * 2.5, d = 23 + hash(i + 9) * 11; return [Math.sin(a) * d, 7 + hash(i + 5) * 16, Math.cos(a) * d, a, 2 + hash(i) * 1.6]; }))); cl.m.castShadow = false;
    const kg = [0, 1, 2, 3].map(i => { const k = S.act(CAST.king(i)); k.scale.setScalar(3.2); k.at([-15, -6, 6, 15][i], 6.4, -21 - (i % 3 ? 3 : 0), [.4, .15, -.15, -.4][i]); S.ride(k, 1.3, 0xe8b098, 0x7a3a3a); return k; }); const lj = S.act(CAST.lijing()); lj.scale.setScalar(2.6); lj.at(0, 12, -22, 0); S.ride(lj, 1.3, 0xe8b098, 0x7a3a3a);
    const w = S.act(wukong(), W); S.trail(w); const st = Array.from({ length: 9 }, (_, i) => S.act(CAST.star(i), i === 4 ? '九曜星' : '')); st.forEach(s => S.trail(s, 0xcfe0ff));
    const mk = [0, 1].map(i => S.add(new Crowd(frozen(monkeyling(i + 1), 'proud', i), guests(10, 5, 8, 0, -1.0 + i * .5, 1.5, true, i + 8))));
    for (let k = Math.ceil(37.9 * 1.6); k / 1.6 < 47; k++) { const q = (k + .45) / 1.6, i = k % 9, a = i / 9 * TAU; S.hit(q, [Math.sin(a) * 1.3, 1.5, Math.cos(a) * 1.3], { shake: .05 }); }
    return t => { CR.forEach((c, k) => c.update((o, i) => { o.y += Math.sin(t * 1.3 + i * .7 + k) * .25; })); kg.forEach((k, i) => k.pose(t + i, i % 2 ? 'command' : 'proud')); lj.pose(t, 'command'); mk.forEach((m, k) => m.update((o, i) => { o.y += Math.abs(Math.sin(t * 5 + i + k)) * .15; }));
      w.pose(t, [[0, 'proud'], [22.8, 'laugh'], [24.4, 'shrug'], [31.6, 'angry', 0, .2], [34, 'point'], [36.6, 'ready'], [37.8, 'spin'], [40.3, 'overhead'], [42.8, 'spin'], [45.3, 'atkB']]); const ad = ramp(t, 36.8, 38.2); w.at(0, 0, 3 - ad * 3, PI + (t > 38 ? (t - 38) * 1.6 : 0));
      st.forEach((s, i) => { const x0 = (i - 4) * 1.35, z0 = -5 - Math.abs(i - 4) * .3, a = i / 9 * TAU + (t - 38) * .22, R = 2.35 + Math.sin(t * 2 + i * 2) * .3 + (hash(i + Math.floor(t * .8)) > .7 ? .4 : 0), k = ramp(t, 36.6, 38.4); s.pose(t + (t > 37 ? i * .21 : 0), [[0, 'hold'], [13.2, i === 4 ? 'point' : 'hold'], [22.6, 'hold'], [27.6, i === 4 ? 'talk' : 'ready'], [31.6, 'ready'], [37.4, ['atkA', 'atkB', 'guard'][i % 3]], [41.4, ['guard', 'atkA', 'atkB'][i % 3]]]); s.at(lerp(x0, Math.sin(a) * R, k), 0, lerp(z0, Math.cos(a) * R, k)); if (k > .5) s.look(w.position.x, w.position.z); else s.rotation.y = 0; }); };
  } });

scene({ id: 'fenshen', ch: '第五回', title: '反天宫诸神捉怪', place: '花果山上空·日落西山', dur: 33.09, hold: [[0.9, 10.35, 1.37], [10.35, 16.15, 0.72]], env: 'dusk', music: 'war',
  desc: '四大天王、李天王、哪吒团团围定。天色将晚，大圣拔毫毛一把，变出千百个大圣。',
  lines: [[0.9, N, '自辰时布阵，混杀到日落西山。大圣一条棒，抵住了四大天神与李托塔、哪吒太子。'], [11.72, N, '见天色将晚，即拔毫毛一把，丢在口中，嚼将出去，叫声——'], [18.24, W, '变！'], [20.49, N, '就变了千百个大圣，都使的是金箍棒，打退了哪吒太子，战败了五个天王。']],
  sfx: [[16, 'magic'], [16.4, 'gong'], [17, 'crash'], [19, 'horn']], shadow: [0, 6, 0, 14], shakes: [[16.1, .15]],
  cam: [[0, [10, 7, 15], [0, 8, 0], [-8, 8, 14], [0, 8, 0], 44], [6.4, [3, 7.2, 6], [0, 7.6, 0], [-1, 7.4, 6.4], [0, 7.7, 0], 42], [10.2, [1.4, 7.7, 3.3], [0, 7.35, 0], [.9, 7.5, 2.5], [0, 7.45, 0], 34], [16.4, [0, 8.4, 9], [0, 7.6, 0], [0, 12, 27], [0, 8, 0], 46], [23, [-12, 9, 12], [6, 8, -8], [-6, 7, 14], [4, 8, -8], 46]],
  build(S) {
    huaguo(S, { ct: 0xe08a62, cl: 0x5a3050 }); S.add(skyNet(46, 0xffb070)); const w = S.act(wukong(), W); S.trail(w); S.ride(w, 1.15, 0xffd8b8, 0xb05a5a);
    const en = [...[0, 1, 2, 3].map(i => CAST.king(i)), CAST.lijing(), CAST.nezha()].map((k, i) => { S.act(k); if (i < 4) k.scale.setScalar(1.75); S.ride(k, .75, 0xf0c0a0, 0x7a3a4a); S.trail(k, 0xcfe0ff); return k; }); en[5].six(0, 1);
    const cg = [['atkA', .3], ['ready', 0], ['atkB', .15]].map(([p, q]) => { const m = wukong(); return frozen(m, p, q); }), n = 80, CL = cg.map((g, k) => S.add(new Crowd(g, Array.from({ length: n }, (_, i) => { const j = i * 3 + k, a = j * 2.399, d = 1.8 + Math.sqrt(j) * 1.1; return [Math.sin(a) * d, 6.2 + (hash(j) - .35) * 7, Math.cos(a) * d * .8 - 2, hash(j + 3) * TAU, 1]; }))));
    for (let k = 1; k / 1.6 < 10; k++) { const q = (k + .45) / 1.6, a = (k % 6) / 6 * TAU; S.hit(q, [Math.sin(a) * 1.4, 7.7, Math.cos(a) * 1.4], { shake: .06 }); } for (let k = 0; k < 16; k++) S.hit(19 + k * .72, [(hash(k) - .5) * 16, 6 + hash(k + 3) * 5, -2 - hash(k + 5) * 7], { shake: .03, star: 2.4, vol: .6 });
    for (let i = 0; i < 26; i++) (S.puffs ||= []).push([16.2 + hash(i) * .8, [(hash(i + 1) - .5) * 18, 6 + hash(i + 2) * 6, -hash(i + 3) * 12 + 2], 1.8]);
    return t => { const o = t < 10.2; w.pose(t, [[0, 'spin'], [2.5, 'atkA'], [5, 'overhead'], [7.5, 'atkB'], [10, 'pluck', 0, .3], [13.6, 'blow'], [15.8, 'command', 0, .15], [18, 'atkA'], [21, 'spin']]); w.at(0, 6.2 + Math.sin(t * 2) * .12, 0, o ? t * 1.5 : .3);
      const re = ramp(t, 20, 31); en.forEach((e, i) => { const a = i / 6 * TAU + t * .25, R = (i < 4 ? 3.3 : 2.5) + Math.sin(t * 2 + i * 2) * .3 + ramp(t, 16, 17) * 3 + re * 20; e.pose(t + i * .3, [[0, ['atkA', 'atkB', 'guard'][i % 3]], [5, ['guard', 'atkA', 'atkB'][i % 3]], [16.6, 'hurt'], [18.5, 'guard'], [23, 'fly']]); if (i === 5) e.six(t, 1); e.at(Math.sin(a) * R, 6 + Math.sin(t * 1.3 + i) * .3 + (i < 4 ? -.6 : 0) + re * 4, Math.cos(a) * R); e.look(0, 0); if (t > 23) e.rotation.y += PI; });
      const g = ramp(t, 16.3, 17.2); CL.forEach((c, k) => { c.visible = g > 0; if (g > 0) c.update((o, i) => { const j = i * 3 + k; o.s = g; o.x *= g; o.z = o.z * g - re * 6 * hash(j); o.y = 6.2 + (o.y - 6.2) * g + Math.sin(t * 5 + j) * .25; o.ry += t * (hash(j) > .5 ? 3 : -3) * (k !== 1); }); }); };
  } });
