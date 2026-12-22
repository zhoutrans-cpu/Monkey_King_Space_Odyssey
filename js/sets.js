/* sets.js —— 布景：祥云、宫阙、青绿山水、蟠桃树、八卦炉、五行山 */

/* ---------- 祥云 ---------- */
function cloudSea({ y = 0, r0 = 0, r1 = 90, n = 420, s = [2, 7], seed = 9, top = 0xfffaf0, low = 0xbcd3e6, plane = true, hole = null } = {}) {
  const g = new T.Group(), q = rng(seed), geo = bake(b => { b.add(Sph(1, 14, 10), v => mix(low, top, v.y * 1.1 + .45), { s: [1, .62, 1] }); b.add(Sph(.6, 12, 8), v => mix(low, top, v.y * 1.1 + .6), { p: [.8, -.05, .2], s: [1, .7, 1] }); b.add(Sph(.5, 12, 8), v => mix(low, top, v.y * 1.1 + .6), { p: [-.78, -.08, .3], s: [1, .7, 1] }); }).geometry;
  const L = []; for (let i = 0; i < n; i++) { const a = q() * TAU, d = r0 + (r1 - r0) * Math.sqrt(q()), k = lerp(s[0], s[1], (d - r0) / (r1 - r0) * .7 + q() * .3); const x = Math.sin(a) * d, z = Math.cos(a) * d; if (hole && hole(x, z)) continue; L.push([x, y - k * .42 + q() * .3, z, q() * TAU, k]); }
  const c = new Crowd(geo, L, false); c.m.castShadow = false; c.m.receiveShadow = false; g.add(c); g.crowd = c;
  if (plane) { const p = new T.Mesh(new T.CircleGeometry(r1 * 3, 48), new T.MeshBasicMaterial({ color: new T.Color(low).lerp(new T.Color(top), .45) })); p.rotation.x = -PI / 2; p.position.y = y - .9; g.add(p); }
  return g;
}
/* 云头：带如意卷纹的一朵坐云 */
function cloudlet(s = 1, c = 0xfff6ea, d = 0xe9a9a0) {
  const m = bake(b => { const q = rng(11); const f = v => mix(d, c, v.y * 1.3 + .6);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.add(Sph(.5, 14, 10), f, { p: [Math.sin(a) * .55, -.12 + q() * .06, Math.cos(a) * .6], s: [.85, .5, .85] }); }
    b.add(Sph(.7, 16, 10), f, { p: [0, -.13, 0], s: [1.1, .38, 1.1] });
    for (let i = 0; i < 5; i++) b.add(Sph(.42 - i * .06, 12, 8), f, { p: [Math.sin(i * 1.4) * .2, -.14 + i * .02, -1.0 - i * .42], s: [1, .45, 1.3] });
    for (const x of [1, -1]) { const p = []; for (let i = 0; i < 26; i++) { const a = i * .42, r = .26 - i * .0085; p.push([x * (.42 + Math.cos(a) * r), -.08 + Math.sin(a) * r, .82 + Math.sin(i * .1) * .05]); } b.add(Tube(p, .035, 50, 6), 0xd9674e); } }, { cast: false });
  m.scale.setScalar(s); return m;
}

/* ---------- 屋顶与宫殿 ---------- */
function roofGeo(w, d, rise, up = .55, ribs = 26) {
  const P = [], I = [], C2 = []; const R = Math.max(.2, w - d * .85), nv = 9;
  const side = (n, f) => { const base = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= nv; j++) { const u = i / n * 2 - 1, v = j / nv, [x, z] = f(u, v), y = rise * Math.pow(v, 1.5) + up * Math.pow(Math.abs(u), 5) * (1 - v) ** 2 + (i % 2 ? .035 : 0); P.push(x, y, z); C2.push(i % 2, v); }
    for (let i = 0; i < n; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j; I.push(a, a + nv + 1, a + 1, a + nv + 1, a + nv + 2, a + 1); } };
  const n1 = ribs * 2, n2 = Math.max(8, Math.round(ribs * d / w) * 2);
  side(n1, (u, v) => [u * lerp(w, R, v), d * (1 - v)]); side(n1, (u, v) => [-u * lerp(w, R, v), -d * (1 - v)]);
  side(n2, (u, v) => [lerp(w, R, v), -u * d * (1 - v)]); side(n2, (u, v) => [-lerp(w, R, v), u * d * (1 - v)]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.rib = C2; g.R = R; return g;
}
function addRoof(b, y, w, d, rise, { c = 0xf0b02a, c2 = 0xb87812, up = .55, z = 0, chi = true } = {}) {      // chi 正脊两头的鸱吻；小庙不用，免得像一对牛角
  const g = roofGeo(w, d, rise, up); b.add(g, (v, i) => mix(g.rib[i * 2] ? c : c2, c2, .25 * (1 - g.rib[i * 2 + 1])), { p: [0, y, z], metal: .35 });
  b.add(Cap(.13, g.R * 2, 10), c, { p: [0, y + rise + .1, z], r: [0, 0, PI / 2], metal: .6 });
  for (const s of [1, -1]) { if (!chi) b.add(Sph(.17, 12, 10), c, { p: [s * (g.R + .03), y + rise + .12, z], s: [.8, 1.15, 1], metal: .6 }); else b.add(Taper([[s * g.R, y + rise, z], [s * (g.R + .15), y + rise + .5, z], [s * (g.R - .2), y + rise + .85, z], [s * (g.R - .45), y + rise + .65, z]], .16, .04, 14, 8), c, { metal: .7 });
    for (const q of [1, -1]) { const pts = []; for (let i = 0; i <= 8; i++) { const v = i / 8; pts.push([s * lerp(w, g.R, v), y + rise * Math.pow(v, 1.5) + up * (1 - v) ** 2 + .06, z + q * d * (1 - v)]); } const e = chi ? 1 : .4; pts.unshift([s * (w + .3 * e), y + up + .45 * e, z + q * (d + .3 * e)]); b.add(Tube(pts, .09, 24, 7), c, { metal: .6 }); for (let i = 0; i < 3; i++) b.add(Sph(.09, 8, 6), C.gold, { p: [s * lerp(w, g.R, .06 + i * .07), y + rise * .02 + up * (1 - .06 - i * .07) ** 2 + .24, z + q * d * (.94 - i * .07)], s: [1, 1.5, 1], metal: .8 }); } }
  // 檐下斗拱与彩画
  b.add(Box(w * 1.72, .32, d * 1.72), v => v.y > 0 ? 0x1f6f78 : 0x22508a, { p: [0, y - .3, z] });
  const nx = Math.round(w * 1.7 / .8); for (let i = 0; i <= nx; i++) for (const q of [1, -1]) { b.add(Box(.22, .22, .42), i % 2 ? 0x2a8a6a : 0x2f6fae, { p: [(i / nx - .5) * w * 1.72, y - .06, z + q * d * .9] }); b.add(Box(.1, .12, .5), C.gold, { p: [(i / nx - .5) * w * 1.72, y - .3, z + q * d * .865], metal: .8 }); }
}
function hall({ w = 9, d = 5, h = 5.5, cols = 6, base = 1.4, plaque = '灵霄宝殿', roof, double = true, back = true, wall = 0xa82a20, inside = false } = {}) {
  const g = new T.Group();
  g.add(bake(b => {
    if (base) { b.add(Box(w * 2 + 2.4, base, d * 2 + 2.6), v => v.y > 0 ? 0xf4ece0 : 0xcfc4b4, { p: [0, base / 2, 0] }); b.add(Box(w * 2 + 2.6, .14, d * 2 + 2.8), 0xfffaf0, { p: [0, base, 0] });
      const n = 7; for (let i = 0; i < n; i++) b.add(Box(4.4, base * (1 - i / n), .5), i % 2 ? 0xe8dccb : 0xf6eee0, { p: [0, base * (1 - i / n) / 2, d + 1.4 + .25 + i * .45] });
      const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.round(L / 1.2)), a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= k; i++) { b.add(Box(.16, .85, .16), 0xffffff, { p: [lerp(x0, x1, i / k), base + .42, lerp(z0, z1, i / k)] }); b.add(Sph(.12, 8, 6), 0xffffff, { p: [lerp(x0, x1, i / k), base + .92, lerp(z0, z1, i / k)] }); } b.add(Box(.09, .4, L), 0xf0e6d6, { p: [(x0 + x1) / 2, base + .42, (z0 + z1) / 2], r: [0, a, 0] }); };
      const X = w + 1, Z = d + 1.15; rail(-X, Z, -2.4, Z); rail(2.4, Z, X, Z); rail(X, Z, X, -Z); rail(-X, Z, -X, -Z); }
    for (let i = 0; i < cols; i++) for (const z of [d * .82, -d * .82]) { const x = (i / (cols - 1) - .5) * w * 1.66; b.add(Cyl(.3, .33, h, 18), C.red, { p: [x, base + h / 2, z] }); b.add(Cyl(.44, .5, .3, 18), 0xf4ece0, { p: [x, base + .15, z] }); b.add(Tor(.32, .06), C.gold, { p: [x, base + h - .5, z], r: [PI / 2, 0, 0], metal: 1 }); b.add(Tor(.33, .05), C.gold, { p: [x, base + .5, z], r: [PI / 2, 0, 0], metal: 1 });
      const p = []; for (let k = 0; k < 40; k++) { const a = k * .42; p.push([x + Math.sin(a) * .36, base + .9 + k * (h - 2) / 40, z + Math.cos(a) * .36]); } if (z > 0) b.add(Taper(p, .05, .1, 90, 6), C.gold, { metal: 1 }); }
    if (back && !inside) { b.add(Box(w * 1.66, h, .2), wall, { p: [0, base + h / 2, -d * .4] }); for (let i = 0; i < cols - 1; i++) { const x = ((i + .5) / (cols - 1) - .5) * w * 1.66, ww = w * 1.66 / (cols - 1) * .8; for (const s of [-.25, .25]) { b.add(Box(ww * .46, h * .82, .12), 0xc2402c, { p: [x + s * ww, base + h * .42, -d * .4 + .14] }); for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) b.add(Sph(.06, 8, 6), C.gold, { p: [x + s * ww + (q - 1) * ww * .14, base + h * .3 + r * .42, -d * .4 + .22], metal: 1 }); } } }
    addRoof(b, base + h + .5, w + 1.6, d + 1.7, double ? 1.9 : 3.0, { c: roof });
    if (double) { b.add(Box(w * 1.35, 1.7, d * 1.2), wall, { p: [0, base + h + 2.3, 0] }); addRoof(b, base + h + 3.5, w * .8 + 1, d * .75 + 1, 2.6, { c: roof }); }
  }));
  if (plaque) { const m = new T.Group(); m.add(bake(b => { b.add(Box(3.9, 1.25, .16), C.gold, { metal: 1 }); b.add(Box(3.6, .98, .2), 0x1d3f7c); })); const tp = textPlane(plaque, 3.5, .95, { w: 512, h: 140, size: 118, color: '#ffd970', boost: 1.3 }); tp.position.z = .12; m.add(tp); m.position.set(0, base + h + (double ? 2.35 : -.35), double ? d * .62 + .3 : d * .98 + .1); m.rotation.x = .08; g.add(m); }
  return g;
}
/* 天门牌楼 */
function gate(txt = '南天门') {
  const g = new T.Group();
  g.add(bake(b => {
    const X = [-7, -3.2, 3.2, 7]; X.forEach((x, i) => { const h = i % 3 ? 8 : 6.4; b.add(Cyl(.45, .5, h, 20), 0x1f7f78, { p: [x, h / 2, 0], metal: .35 }); b.add(Box(1.5, .7, 1.5), 0xf6eee0, { p: [x, .35, 0] }); const p = []; for (let k = 0; k < 50; k++) p.push([x + Math.sin(k * .4) * .53, .9 + k * (h - 1.6) / 50, Math.cos(k * .4) * .53]); b.add(Taper(p, .06, .13, 110, 6), C.gold, { metal: 1 }); });      // 碧沉沉琉璃造就，赤须龙缠柱
    b.add(Box(6.8, .7, .6), 0x2458a0, { p: [0, 7.3, 0] }); b.add(Box(6.8, .18, .7), C.gold, { p: [0, 6.9, 0], metal: 1 }); for (const s of [1, -1]) { b.add(Box(4.2, .6, .5), 0x1f7f78, { p: [s * 5.1, 5.7, 0] }); }
    addRoof(b, 9.6, 5.2, 1.7, 1.9, { c: 0x2aa890, c2: 0x12605a, up: .8 });
    b.add(Box(6.6, 1.2, .4), C.red, { p: [0, 8.4, 0] });
  }));
  for (const s of [1, -1]) { const r = bake(b => addRoof(b, 6.7, 2.7, 1.4, 1.4, { c: 0x2aa890, c2: 0x12605a, up: .6 })); r.position.x = s * 5.4; g.add(r); }
  const m = new T.Group(); m.add(bake(b => { b.add(Box(3.7, 1.35, .16), C.gold, { metal: 1 }); b.add(Box(3.4, 1.08, .2), 0x16305e); })); const tp = textPlane(txt, 3.3, 1.05, { w: 420, h: 140, size: 122, color: '#ffd970', boost: 1.3 }); tp.position.z = .12; m.add(tp); m.position.set(0, 8.4, .32); g.add(m); return g;
}

/* ---------- 青绿山水 ---------- */
function mountain(b, x, z, h, r, seed = 1, { y = 0, cols = [0x9a7446, 0x4f9a6a, 0x2f86a0, 0x1f5f96], seg = 30, spike = 1 } = {}) {
  const g = new T.CylinderGeometry(.001, 1, 1, seg, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, a = Math.atan2(p.getX(i), p.getZ(i));
    let rr = Math.sqrt(1 - v ** 2.4) * (.30 + .1 * Math.sin(seed)) + (1 - v) ** 1.7 * (.62 - .1 * Math.sin(seed)) * spike; rr *= 1 + .16 * Math.max(0, Math.sin(v * 9 + a * 2 + seed * 2)); if (v >= .999) rr = 0;
    const n = Math.sin(a * 3 + seed * 5) * .18 + Math.sin(a * 7 + seed * 3 + v * 5) * .1 + Math.sin(a * 13 + seed * 9) * .045 + Math.sin(v * 18 + a * 2 + seed) * .06;
    rr *= 1 + n; p.setXYZ(i, Math.sin(a) * rr + Math.sin(seed * 4) * .16 * v * v, v + (v > .3 ? Math.sin(a * 5 + seed) * .025 : 0), Math.cos(a) * rr); }
  g.computeVertexNormals();
  b.add(g, v => { const k = v.y + Math.sin(Math.atan2(v.x, v.z) * 6 + seed) * .06; return k < .28 ? mix(cols[0], cols[1], k / .28) : k < .62 ? mix(cols[1], cols[2], (k - .28) / .34) : mix(cols[2], cols[3], (k - .62) / .38); }, { p: [x, y, z], s: [r, h, r] });
}
function range({ n = 14, r0 = 45, r1 = 90, h = [12, 34], seed = 4, y = -2, arc = TAU, a0 = 0, cols } = {}) {
  const q = rng(seed); return bake(b => { for (let i = 0; i < n; i++) { const a = a0 + (i / n + q() * .04) * arc, d = lerp(r0, r1, q()), H = lerp(h[0], h[1], q()); mountain(b, Math.sin(a) * d, Math.cos(a) * d, H, H * (.42 + q() * .25), i + seed, { y, cols, seg: 22 }); } }, { ink: true, cast: false });
}
function ground({ r = 60, c = [0x6fae62, 0x8fbf6a], y = 0, bumpy = .5, seed = 2, flat = 9 } = {}) {
  const g = new T.CircleGeometry(r, 72, 0, TAU), rg = new T.RingGeometry(.01, r, 72, 40); rg.rotateX(-PI / 2); const p = rg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), k = smooth((d - flat) / 14); p.setY(i, k * bumpy * (Math.sin(x * .23 + seed) + Math.sin(z * .19 + seed * 2) + Math.sin((x + z) * .11)) * .9); }
  rg.computeVertexNormals(); return bake(b => b.add(rg, v => mix(c[0], c[1], .5 + .5 * Math.sin(v.x * .5 + Math.sin(v.z * .4) * 2) * Math.sin(v.z * .6)), { p: [0, y, 0] }), { ink: false, cast: false });
}
function rock(b, x, z, s, seed = 1, c = [0x8a7a66, 0x5f8f8a], y = 0) { b.add(Sph(1, 14, 10), v => mix(c[0], c[1], v.y * .7 + .5), { p: [x, y + s * .3, z], s: [s, s * .8, s * .9], r: [0, seed, 0], fn: v => { const n = 1 + .22 * Math.sin(v.x * 4 + seed * 7) * Math.sin(v.y * 5 + seed) + .14 * Math.sin(v.z * 7 + seed * 3); v.multiplyScalar(n); } }); }
function pine(b, x, y, z, s, seed = 1) { const k = hash(seed) - .5; b.add(Taper([[x, y, z], [x + k * s, y + s * 1.2, z], [x - k * s * .6, y + s * 2.4, z]], .16 * s, .05 * s, 12, 7), 0x6a4028); for (let i = 0; i < 5; i++) { const a = i * 2.2 + seed; b.add(Sph(1, 14, 8), v => mix(0x174f4a, 0x3f9a6a, v.y * .8 + .5), { p: [x + Math.sin(a) * s * .7, y + s * (1.3 + i * .32), z + Math.cos(a) * s * .5], s: [s * (.85 - i * .07), s * .2, s * .6] }); } }
/* 蟠桃树：花盈树，果压枝 */
function peachTree(b, x, z, s = 1, seed = 1, { fruit = 10, y = 0, big = 1 } = {}) {
  const q = rng(seed * 97 + 5), tr = 0x5f3a26, tw = q() * TAU, br = [];
  b.add(Taper([[x, y - .2, z], [x + Math.sin(tw) * .35 * s, y + 1.1 * s, z + Math.cos(tw) * .3 * s], [x - Math.sin(tw) * .15 * s, y + 2.2 * s, z], [x, y + 3.1 * s, z]], .34 * s, .14 * s, 16, 9), v => mix(tr, 0x8a5a3a, Math.sin(v.y * 9) * .5 + .4));
  for (let i = 0; i < 5; i++) { const a = tw + i * 1.27, L = (1.5 + q() * .8) * s, e = [x + Math.sin(a) * L, y + (2.7 + q() * .9) * s, z + Math.cos(a) * L]; br.push(e); b.add(Taper([[x, y + (1.7 + i * .2) * s, z], [x + Math.sin(a) * L * .55, y + (2.2 + i * .16) * s, z + Math.cos(a) * L * .55], e], .13 * s, .04 * s, 10, 6), tr); }
  br.push([x, y + 3.7 * s, z]);
  br.forEach((e, i) => { for (let k = 0; k < 3; k++) { const pk = (i + k) % 3 === 0; b.add(Sph(1, 12, 9), v => pk ? mix(0xe07a94, 0xffd3d8, v.y * .8 + .45) : mix(0x2a6b45, 0x7fbf6a, v.y * .8 + .45), { p: [e[0] + (q() - .5) * 1.1 * s, e[1] + (q() - .2) * .6 * s, e[2] + (q() - .5) * 1.1 * s], s: [s * (.62 + q() * .3), s * (.42 + q() * .15), s * (.62 + q() * .3)], fn: v => v.multiplyScalar(1 + .1 * Math.sin(v.x * 9) * Math.sin(v.z * 8 + v.y * 7)), wave: .02 }); } });
  for (let i = 0; i < fruit; i++) { const e = br[i % br.length], a = q() * TAU; peachGeo(b, [e[0] + Math.sin(a) * .75 * s, e[1] - (.25 + q() * .3) * s, e[2] + Math.cos(a) * .75 * s], .16 * s * big); }
}
/* 旌旗 */
function banner(txt, { h = 9, w = 1.7, L = 5.4, c = 0xc8271e, fg = '#ffe08a' } = {}) {
  const g = new T.Group(); g.add(bake(b => { b.add(Cyl(.09, .13, h, 10), 0x8a4a22, { p: [0, h / 2, 0] }); b.add(new T.ConeGeometry(.16, .6, 8), C.gold, { p: [0, h + .3, 0], metal: 1 }); b.add(Cyl(.05, .05, w + .5, 8), C.gold, { p: [w / 2 + .05, h - .4, 0], r: [0, 0, PI / 2], metal: 1 }); b.add(new T.ConeGeometry(.18, .7, 10), C.red, { p: [0, h - .15, 0], wave: .05 }); }));
  const geo = new T.PlaneGeometry(w, L, 6, 30), m = new T.MeshToonMaterial({ map: (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 812; const x = cv.getContext('2d'); x.fillStyle = '#' + new T.Color(c).getHexString(); x.fillRect(0, 0, 256, 812); x.strokeStyle = fg; x.lineWidth = 9; x.strokeRect(14, 14, 228, 784); x.lineWidth = 3; x.strokeRect(28, 28, 200, 756); x.fillStyle = fg; x.font = '172px MaShan, "Noto Serif SC", KaiTi, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...txt].forEach((s, i, a) => x.fillText(s, 128, 406 + (i - (a.length - 1) / 2) * 182)); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; })(), side: T.DoubleSide, gradientMap: gradTex, emissive: 0x331008 });
  m.onBeforeCompile = s => { s.uniforms.uTime = G.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>\n float k=(${(w / 2).toFixed(2)}+position.x)*.35+(${(L / 2).toFixed(2)}-position.y)*.12; transformed.z+=sin(uTime*3.+position.x*1.6-position.y*1.3)*.22*k; transformed.x+=sin(uTime*2.+position.y)*.05*k;`); };
  const f = new T.Mesh(geo, m); f.position.set(w / 2 + .12, h - .45 - L / 2, 0); f.castShadow = true; g.add(f); return g;
}
/* 八卦炉 */
function furnace() {
  const g = new T.Group(), bz = 0x8a6a34;
  g.body = bake(b => {
    b.add(Lathe([[0, 1.0], [1.2, 1.0], [1.75, 1.5], [1.95, 2.3], [1.8, 3.1], [1.45, 3.5], [1.6, 3.7], [1.6, 3.85], [1.35, 3.85]], 32), v => Math.abs(v.y - 2.3) < .28 ? 0x6a4a22 : bz, { metal: .75 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.add(Taper([[Math.sin(a) * 1.3, 1.5, Math.cos(a) * 1.3], [Math.sin(a) * 1.75, .8, Math.cos(a) * 1.75], [Math.sin(a) * 1.6, 0, Math.cos(a) * 1.6]], .34, .22, 12, 10), bz, { metal: .7 }); b.add(Sph(.3), C.gold, { p: [Math.sin(a) * 1.7, 1.25, Math.cos(a) * 1.7], metal: 1 }); }
    for (const s of [1, -1]) b.add(Tor(.42, .1), C.gold2, { p: [s * 1.75, 3.6, 0], r: [0, 0, 0], metal: 1 });
    const TR = [7, 6, 5, 4, 3, 2, 1, 0].map((_, i) => ['111', '011', '010', '001', '000', '100', '101', '110'][i]);       // 八卦
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const B = new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0, 2.3, 1.97)); [...TR[i]].forEach((c, k) => { const y = (1 - k) * .18; if (c === '1') b.add(Box(.6, .1, .08), C.gold, { p: [0, y, 0], base: B, glow: .35 }); else for (const s of [1, -1]) b.add(Box(.25, .1, .08), C.gold, { p: [s * .175, y, 0], base: B, glow: .35 }); }); }
    b.add(Sph(.42, 16, 12), 0xff7a20, { p: [0, 1.45, 1.62], s: [1.1, .8, .3], glow: 1.4 }); b.add(Tor(.44, .07), C.gold2, { p: [0, 1.45, 1.66], s: [1.1, .8, 1], metal: 1 });
  }); g.add(g.body);
  g.lid = new T.Group(); g.lid.position.y = 3.85; g.lid.add(bake(b => { b.add(Lathe([[1.55, 0], [1.5, .15], [1.1, .6], [.5, .85], [.22, .95], [.3, 1.15], [.18, 1.35], [0, 1.4]], 32), bz, { metal: .75 }); b.add(Tor(1.52, .07), C.gold, { r: [PI / 2, 0, 0], p: [0, .06, 0], metal: 1 }); for (let i = 0; i < 6; i++) b.add(Sph(.14, 10, 8), C.gold, { p: [Math.sin(i * 1.047) * .85, .72, Math.cos(i * 1.047) * .85], metal: 1 }); })); g.add(g.lid); return g;
}
function table(b, x, z, w = 1.6, d = .8, h = .75, cloth = C.red, food = true, seed = 1) {
  b.add(Box(w, .07, d), 0x7a3a22, { p: [x, h, z] }); b.add(Box(w * .98, h * .62, .03), cloth, { p: [x, h * .66, z + d / 2] }); b.add(Box(w * .98, .06, .05), C.gold, { p: [x, h * .38, z + d / 2], metal: .8 }); for (const s of [1, -1]) for (const q of [1, -1]) b.add(Box(.08, h, .08), 0x5a2a18, { p: [x + s * w * .45, h / 2, z + q * d * .42] });
  if (food) { const q = rng(seed * 31 + 7), n = Math.round(w / .42); for (let i = 0; i < n; i++) { const X = x + (i / (n - 1 || 1) - .5) * w * .8, Z = z + (q() - .5) * d * .3; b.add(Lathe([[0, 0], [.07, .01], [.05, .06], [.15, .1], [.15, .12], [0, .1]], 14), i % 2 ? 0xf6f2ea : 0x3a78a8, { p: [X, h + .035, Z] }); if (i % 2) for (let k = 0; k < 4; k++) peachGeo(b, [X + Math.sin(k * 2.1) * .06 * (k < 3), h + .2 + (k === 3) * .09, Z + Math.cos(k * 2.1) * .06 * (k < 3)], .06); else for (let k = 0; k < 6; k++) b.add(Sph(.045, 8, 6), [0xe8a030, 0x7a3a9a, 0xd04a3a][Math.floor(q() * 3)], { p: [X + (q() - .5) * .14, h + .17 + q() * .04, Z + (q() - .5) * .14] }); } }
}
function lantern(b, x, y, z, s = 1) { b.add(Sph(.28 * s, 14, 10), 0xe8452a, { p: [x, y, z], s: [1, .85, 1], glow: .5 }); for (const q of [1, -1]) b.add(Cyl(.13 * s, .13 * s, .06 * s), C.gold, { p: [x, y + q * .24 * s, z], metal: 1 }); b.add(Cyl(.012, .06 * s, .3 * s, 8), C.gold, { p: [x, y - .42 * s, z], wave: .03 }); b.add(Cyl(.01, .01, .8 * s, 5), C.ink, { p: [x, y + .65 * s, z] }); }
/* 大圣所变土地庙：口作门、齿作扇、舌作菩萨、眼作窗棂，旗竿竖在后面 */
function monkeyTemple() {
  const g = new T.Group();
  g.add(bake(b => { b.add(Box(2.6, 1.7, 1.8), 0xd9a878, { p: [0, .85, 0] }); b.add(Box(2.9, .2, 2.2), C.stone, { p: [0, .1, 0] }); addRoof(b, 1.95, 1.75, 1.35, 1.0, { c: 0x9a6a3a, c2: 0x5f3a20, up: .35, chi: false });
    b.add(Box(1.02, 1.1, .1), 0x5a1612, { p: [0, .72, .9] }); b.add(Tor(.55, .07, PI), 0xb85a3a, { p: [0, 1.22, .93] });
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) b.add(Box(.13, .95, .06), 0xfffaf0, { p: [s * (.5 + i * .14), .7, 1.0 + i * .05], r: [0, -s * .5, 0] });    // 牙齿变门扇
    b.add(Cap(.13, .28), 0xd84a4a, { p: [0, .5, .92] }); b.add(Sph(.12), 0xe86a5a, { p: [0, .85, .93] }); b.add(Tor(.17, .02), C.gold, { p: [0, .86, .88], glow: .4 });      // 舌头变菩萨
    for (const s of [1, -1]) { b.add(Cyl(.24, .24, .06, 20), 0xffd84a, { p: [s * .92, 1.18, .92], r: [PI / 2, 0, 0], glow: .5 }); b.add(Sph(.08), C.ink, { p: [s * .92, 1.18, .96], s: [1, 1, .4] }); b.add(Tor(.25, .035), C.red, { p: [s * .92, 1.18, .94] }); for (let i = -1; i < 2; i++) b.add(Box(.02, .46, .03), C.red, { p: [s * .92 + i * .12, 1.18, .97] }); } }));     // 眼睛变窗棂
  const f = new T.Group(); f.position.set(.3, 0, -1.7); f.add(bake(b => { b.add(Taper([[0, 0, .6], [0, .15, .1], [0, 1.5, 0], [.05, 5.4, 0]], .11, .05, 24, 8), v => Math.sin(v.y * 9) > .75 ? C.fur2 : C.fur, { wave: v => v.y > .5 ? .012 : 0 }); b.add(new T.PlaneGeometry(1.3, .8, 8, 4), C.red, { p: [.72, 4.9, 0], wave: v => (v.x + .65) * .14 }); })); g.add(f); g.flag = f; return g;
}
/* 五指化作五行山 */
const WUXING = [['金', [0xb89a5a, 0xe8d49a, 0xf6ecc8, 0xffffff]], ['木', [0x6a4a2a, 0x3a7a4a, 0x4fa060, 0x9fd080]], ['水', [0x2a4a6a, 0x2a6a9a, 0x4f9ac8, 0xcfeaf6]], ['火', [0x5a2018, 0xa0341e, 0xd8562a, 0xf6a040]], ['土', [0x5a4028, 0x9a7038, 0xc89a50, 0xe8cc88]]];
function fiveMountains(natural = false) {
  const g = new T.Group(); g.m = [];
  [[7.6, 9, 4.4], [3.9, 13, 4.6], [0, 15.5, 5], [-3.9, 13, 4.6], [-7.4, 9.5, 4.2]].forEach(([x, h, r], i) => { const m = bake(b => { mountain(b, 0, 0, h, r * 1.32, i * 3 + 2, { cols: natural ? [0x7a6248, 0x4f8a62, 0x357f92, 0x2a5f8f] : WUXING[i][1], seg: 34, spike: .8 }); if (natural) for (let k = 0; k < 4; k++) { const a = k * 1.7 + i; pine(b, Math.sin(a) * r * .62, h * .12, Math.cos(a) * r * .62, .55, k + i * 5); } }); m.position.set(x, 0, -Math.abs(i - 2) * .5); g.add(m); g.m.push(m); }); return g;
}
/* 罩山的天罗地网 */
function skyNet(r = 40, c = 0xffd98a) {
  const p = [], n = 24, m = 9; const f = (i, j) => { const a = i / n * TAU, e = j / m * PI / 2; return [Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r * .75, Math.cos(a) * Math.cos(e) * r]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { p.push(...f(i, j), ...f(i + 1, j + 1), ...f(i + 1, j), ...f(i, j + 1)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(c).multiplyScalar(1.3), transparent: true, opacity: .5, fog: false, depthWrite: false }));
}
