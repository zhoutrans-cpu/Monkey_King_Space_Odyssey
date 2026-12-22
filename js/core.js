/* core.js —— 引擎层：数学、材质（卡通着色＋墨线）、几何烘焙、特效、后期
   全片的画面都是时间 t 的函数，因此可以任意拖动进度。 */
const T = THREE;
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const ramp = (t, a, b) => smooth((t - a) / (b - a));          // 平滑 0→1
const lin = (t, a, b) => clamp((t - a) / (b - a));
const bump = (t, a, b, f = .4) => ramp(t, a, a + f) * (1 - ramp(t, b - f, b));  // 淡入淡出
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rng = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return (seed & 0xfffffff) / 0x10000000; };
/* 关键帧：keys=[[t,a,b,c...],...]，平滑插值 */
function kf(t, keys, ease = smooth) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const p = keys[i - 1], q = keys[i], k = ease((t - p[0]) / (q[0] - p[0]));
    return p.slice(1).map((v, j) => lerp(v, q[j + 1] ?? v, k));
  }
  return keys[keys.length - 1].slice(1);
}

/* ---------- 全局 uniform ---------- */
const G = {
  uTime: { value: 0 }, uRim: { value: new T.Color(0xffe2b0) }, uRimK: { value: .55 },
  uSunV: { value: V(0, 1, 0) }, uInk: { value: new T.Color(0x1c1210) },
  uFogC: { value: new T.Color(0xffffff) }, uFogN: { value: 10 }, uFogF: { value: 100 }, uPR: { value: 1 },
};

/* ---------- 材质 ---------- */
const gradTex = (() => {
  const n = 64, d = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = i / n;
    d[i] = 255 * (.2 + .32 * smooth((x - .40) / .05) + .48 * smooth((x - .60) / .06)); }
  const t = new T.DataTexture(d, n, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const WAVE = `
  float ww = aFx.z;
  transformed += vec3(sin(uTime*2.3+position.y*2.1+position.z*1.7)*.35,
    sin(uTime*2.9+position.x*2.4+position.z*2.0)*.3,
    sin(uTime*3.1+position.y*2.6+position.x*1.9)) * ww;`;
function toon(o = {}) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex, side: T.DoubleSide, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: G.uTime, uRim: G.uRim, uRimK: G.uRimK, uSunV: G.uSunV });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFx; varying vec2 vFx; uniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vFx=aFx.xy;' + WAVE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFx; uniform vec3 uRim,uSunV; uniform float uRimK;')
      .replace('#include <opaque_fragment>', `
        vec3 Vv = normalize(vViewPosition);
        float nv = clamp(dot(normal,Vv),0.,1.);
        float rim = smoothstep(.55,.95,1.-nv)*smoothstep(-.3,.7,dot(normal,uSunV));
        outgoingLight += uRim*rim*uRimK*(.25+diffuseColor.rgb);
        float sp = max(0.,dot(normal,normalize(Vv+uSunV)));
        float up = dot(reflect(-Vv,normal),vec3(0.,1.,0.));
        vec3 met = diffuseColor.rgb*(.35+.75*smoothstep(-.1,.5,up)-.3*smoothstep(.5,.75,up)) + vec3(1.,.93,.72)*(smoothstep(.90,.95,sp)*.9);
        outgoingLight = mix(outgoingLight, outgoingLight*.55+met*.75, vFx.y);
        outgoingLight = mix(outgoingLight, diffuseColor.rgb*(1.+vFx.x), step(.01,vFx.x));
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon1';
  return m;
}
const MAT = toon();
const INK = new T.ShaderMaterial({
  side: T.BackSide, uniforms: { ...G, uW: { value: 1 } },
  vertexShader: `attribute vec3 aSm, aFx; uniform float uTime,uW; varying float vD; varying float vG;
  void main(){ vec3 transformed=position;${WAVE}
    vec4 p=vec4(transformed,1.); vec3 n=aSm;
    #ifdef USE_INSTANCING
      p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
    #endif
    vec4 mv=modelViewMatrix*p; vec3 nn=normalize(normalMatrix*n);
    float d=max(.1,-mv.z);
    mv.xyz+=nn*uW*min(.0021*d*projectionMatrix[1][1]*.55+.0012, .09)*(1.-smoothstep(60.,140.,d));
    vD=d; vG=aFx.x; if(aFx.x>.01) mv.xyz-=nn*.02;
    gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uInk,uFogC; uniform float uFogN,uFogF; varying float vD; varying float vG;
  void main(){ if(abs(vG)>.01) discard; gl_FragColor=vec4(mix(uInk,uFogC,smoothstep(uFogN,uFogF,vD)),1.); }`
});

/* ---------- 几何捷径 ---------- */
const _g = {}, memo = (k, f) => _g[k] || (_g[k] = f());
const Sph = (r = 1, a = 18, b = 12) => memo(`s${r},${a},${b}`, () => new T.SphereGeometry(r, a, b));
const Box = (w, h, d) => memo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d));
const Cyl = (a, b, h, n = 14, open = false) => memo(`c${a},${b},${h},${n},${open}`, () => new T.CylinderGeometry(a, b, h, n, 1, open));
const Cap = (r, h, n = 12) => memo(`p${r},${h},${n}`, () => new T.CapsuleGeometry(r, h, 5, n));
const Tor = (r, q, arc = TAU, n = 28) => memo(`t${r},${q},${arc},${n}`, () => new T.TorusGeometry(r, q, 8, n, arc));
const Lathe = (pts, n = 24) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n);
const Tube = (pts, r, n = 24, m = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), n, r, m);
/* 渐细的管（尾巴、飘带、须） */
function Taper(pts, r0, r1, n = 24, m = 7) {
  const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), g = new T.TubeGeometry(c, n, 1, m), p = g.attributes.position, q = V();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = lerp(r0, r1, i / n);
    for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j;
      p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } }
  return g;
}

/* ---------- 烘焙：把许多零件合并成一个带顶点色的网格＋一层墨线 ---------- */
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _n3 = new T.Matrix3(), _v = V(), _c = new T.Color();
class Bake {
  constructor() { this.P = []; this.N = []; this.S = []; this.C = []; this.F = []; this.I = []; this.n = 0; }
  /* o: p 位置, r 旋转, s 缩放, glow 自发光(-1 为不描墨线), metal 金属, wave 飘动(数或函数), fn 顶点变形, base 父矩阵 */
  add(g, color, o = {}) {
    const s = o.s ?? 1, S = typeof s === 'number' ? [s, s, s] : s, r = o.r || [0, 0, 0];
    _m.compose(V(...(o.p || [0, 0, 0])), _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] || 'XYZ')), V(...S));
    if (o.base) _m.premultiply(o.base);
    if (o.fn) { g = g.clone(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); o.fn(_v, i); p.setXYZ(i, _v.x, _v.y, _v.z); } g.computeVertexNormals(); }
    const pos = g.attributes.position, nor = g.attributes.normal, cnt = pos.count, sm = new Map(), key = [];
    for (let i = 0; i < cnt; i++) { const k = Math.round(pos.getX(i) * 2e3) + '_' + Math.round(pos.getY(i) * 2e3) + '_' + Math.round(pos.getZ(i) * 2e3); key.push(k);
      let a = sm.get(k); if (!a) sm.set(k, a = V()); a.x += nor.getX(i); a.y += nor.getY(i); a.z += nor.getZ(i); }
    _n3.getNormalMatrix(_m);
    const flat = typeof color !== 'function'; if (flat) _c.set(color);
    for (let i = 0; i < cnt; i++) {
      _v.fromBufferAttribute(pos, i);
      if (!flat) { const c = color(_v, i); _c.set(c); }
      const w = typeof o.wave === 'function' ? o.wave(_v) : (o.wave || 0);
      this.C.push(_c.r, _c.g, _c.b);
      _v.applyMatrix4(_m); this.P.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(nor, i).applyMatrix3(_n3).normalize(); this.N.push(_v.x, _v.y, _v.z);
      _v.copy(sm.get(key[i])); if (_v.lengthSq() < 1e-6) _v.fromBufferAttribute(nor, i); _v.applyMatrix3(_n3).normalize(); this.S.push(_v.x, _v.y, _v.z);
      this.F.push(o.glow || 0, o.metal || 0, w);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.I.push(g.index.getX(i) + this.n);
    else for (let i = 0; i < cnt; i++) this.I.push(i + this.n);
    this.n += cnt; return this;
  }
  geo() {
    const g = new T.BufferGeometry(), f = (n, a) => g.setAttribute(n, new T.Float32BufferAttribute(a, 3));
    f('position', this.P); f('normal', this.N); f('aSm', this.S); f('color', this.C); f('aFx', this.F); g.setIndex(this.I); return g;
  }
  mesh(o = {}) {
    if (!this.n) return new T.Group();
    const g = this.geo(), m = new T.Mesh(g, o.mat || MAT); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
    if (o.ink !== false) { const k = new T.Mesh(g, INK); k.userData.ink = 1; m.add(k); }
    return m;
  }
}
const bake = (f, o) => { const b = new Bake(); f(b); return b.mesh(o); };
const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), clamp(k));

/* 把摆好姿势的角色“冻结”为一个几何体，供天兵阵列实例化 */
function freeze(obj) {
  obj.updateMatrixWorld(true); const out = { P: [], N: [], S: [], C: [], F: [], I: [] }; let n = 0;
  obj.traverse(m => { if (!m.isMesh || m.userData.ink || !m.geometry.attributes.aFx) return;
    const a = m.geometry.attributes, c = a.position.count; _n3.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < c; i++) {
      _v.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld); out.P.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(a.normal, i).applyMatrix3(_n3).normalize(); out.N.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(a.aSm, i).applyMatrix3(_n3).normalize(); out.S.push(_v.x, _v.y, _v.z);
      out.C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); out.F.push(a.aFx.getX(i), a.aFx.getY(i), a.aFx.getZ(i));
    }
    const ix = m.geometry.index; for (let i = 0; i < ix.count; i++) out.I.push(ix.getX(i) + n); n += c; });
  return Object.assign(new Bake(), out, { n }).geo();
}
/* 群众：list=[[x,y,z,ry,scale],...]；update(fn) 逐个改写 */
class Crowd extends T.Group {
  constructor(geo, list, ink = true) {
    super(); this.list = list; this.m = new T.InstancedMesh(geo, MAT, list.length); this.m.castShadow = true; this.m.receiveShadow = true;
    this.m.frustumCulled = false; this.add(this.m);
    if (ink) { this.k = new T.InstancedMesh(geo, INK, list.length); this.k.instanceMatrix = this.m.instanceMatrix; this.k.frustumCulled = false; this.add(this.k); }
    this.update();
  }
  update(fn) {
    const o = {}; this.list.forEach((l, i) => { o.x = l[0]; o.y = l[1]; o.z = l[2]; o.ry = l[3] || 0; o.rx = 0; o.rz = 0; o.s = l[4] || 1; if (fn) fn(o, i);
      _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e.set(o.rx, o.ry, o.rz, 'YXZ')), V(o.s, o.s, o.s)); this.m.setMatrixAt(i, _m); });
    _e.order = 'XYZ'; this.m.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- 文字贴图 ---------- */
function textTex(txt, { w = 512, h = 128, size = 96, color = '#f6d27a', bg = null, vertical = false, font = 'MaShan', weight = '', pad = 1.12 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = color; x.font = `${weight} ${size}px ${font}, "Noto Serif SC", "STKaiti", "KaiTi", serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const ch = [...txt];
  if (vertical) ch.forEach((s, i) => x.fillText(s, w / 2, h / 2 + (i - (ch.length - 1) / 2) * size * pad));
  else x.fillText(txt, w / 2, h / 2 + size * .04);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function textPlane(txt, w, h, o = {}) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: textTex(txt, o), transparent: true, side: o.side ?? T.DoubleSide, depthWrite: false, fog: true }));
  if (o.boost) m.material.color.setScalar(o.boost); return m;
}

/* ---------- 天空 ---------- */
function makeSky(e) {
  const c = x => new T.Color(x);
  const m = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: c(e.sky[0]) }, b: { value: c(e.sky[1]) }, d: { value: c(e.sky[2]) }, cl: { value: c(e.cloud || 0xffffff) },
      sd: { value: V(...(e.disc || [0, -1, 0])).normalize() }, sc: { value: c(e.discC || 0xfff0c0) }, sr: { value: e.disc ? (e.discR || .05) : 0 },
      ck: { value: e.cloudK ?? .5 }, st: { value: e.stars || 0 }, uTime: G.uTime },
    vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 a,b,d,cl,sd,sc; uniform float sr,ck,st,uTime;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(p);p=p*2.03+7.;k*=.5;}return s;}
    void main(){ vec3 p=normalize(vP); float y=p.y;
      vec3 c = y>0. ? mix(b,a,pow(clamp(y*1.5,0.,1.),.7)) : mix(b,d,clamp(-y*3.,0.,1.));
      float an=atan(p.x,p.z);
      float f=fb(vec2(sin(an)*3.+cos(an)*2.+uTime*.012, y*11.+an*.0));
      float w=smoothstep(.5,.56,f)*.55+smoothstep(.6,.64,f)*.45;           // 分层的平涂云
      c=mix(c,cl,w*ck*smoothstep(-.05,.1,y)*(1.-smoothstep(.45,.8,y)));
      float g=dot(p,sd); if(sr>0.){ float r=cos(sr); c+=sc*pow(max(g,0.),40.)*.35; c=mix(c,sc*1.5,smoothstep(r-.0006,r+.0006,g)); }
      if(st>0.){ vec2 q=vec2(an*40.,y*60.); float s=h(floor(q)); vec2 fq=fract(q)-.5; c+=st*step(.93,s)*smoothstep(.22,.0,length(fq))*(.5+.5*sin(uTime*2.+s*90.))*smoothstep(0.,.3,y); }
      gl_FragColor=vec4(c,1.); }` }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}

/* ---------- 粒子环境：花瓣/火星/雪尘，绕相机循环 ---------- */
class Ambient extends T.Points {
  constructor({ n = 300, box = 24, color = 0xffc0cb, size = 5, fall = [.4, -.6, .2], glow = false, h = 12 }) {
    const g = new T.BufferGeometry(), p = [], s = [], r = rng(n + 3);
    for (let i = 0; i < n; i++) { p.push(r() * box, r() * h, r() * box); s.push(r()); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 1));
    super(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: glow ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { uTime: G.uTime, uPR: G.uPR, c: { value: new T.Color(color) }, b: { value: V(box, h, box) }, f: { value: V(...fall) }, z: { value: size }, o: { value: 1 } },
      vertexShader: `attribute float s; uniform float uTime,uPR,z; uniform vec3 b,f; varying float v;
        void main(){ vec3 p=position+f*uTime*(.6+s*.8); p.x+=sin(uTime*1.3+s*40.)*.5; p.z+=cos(uTime*1.1+s*70.)*.5;
          p=mod(p-cameraPosition+b*.5,b)-b*.5+cameraPosition; vec4 m=viewMatrix*vec4(p,1.); v=s;
          gl_Position=projectionMatrix*m; gl_PointSize=min(z*uPR*(.5+s)*12./max(.5,-m.z),60.*uPR); }`,
      fragmentShader: `uniform vec3 c; uniform float uTime,o; varying float v; void main(){ vec2 q=gl_PointCoord-.5; float a=v*30.+uTime*(1.+v); q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; q.y*=${glow ? '1.' : '1.9'}; float d=length(q);
          gl_FragColor=vec4(c*(${glow ? '1.6' : '.8+.4*v'}),o*smoothstep(.5,${glow ? '.0' : '.42'},d)); }` }));
    this.frustumCulled = false;
  }
}

/* ---------- 火焰 / 光柱 ---------- */
function flame(w, h, o = {}) {
  const g = new T.CylinderGeometry(w * .16, w * .5, h, 20, 14, true); g.translate(0, h / 2, 0);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    uniforms: { uTime: G.uTime, k: { value: 1 }, h: { value: h }, c1: { value: new T.Color(o.c1 || 0xffd35a) }, c2: { value: new T.Color(o.c2 || 0xe23a10) } },
    vertexShader: `varying vec3 p; uniform float uTime,h; void main(){ p=position; vec3 q=position; float y=q.y/h; q.x+=sin(uTime*7.+y*6.)*.12*y*h*.4; q.z+=cos(uTime*6.+y*5.)*.1*y*h*.4; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
    fragmentShader: `varying vec3 p; uniform float uTime,k,h; uniform vec3 c1,c2;
      float H(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
      void main(){ float y=p.y/h; float a=atan(p.x,p.z); vec2 q=vec2(sin(a)*2.+cos(a)*1.3,y*4.-uTime*2.6); float f=n(q*1.5)*.6+n(q*3.)*.4;
      float e=smoothstep(y*1.05,y*1.05+.12,f+.12); gl_FragColor=vec4(mix(c2,c1,smoothstep(.1,.5,f-y*.7))*1.5,e*k*(1.-y*.6)); }` }));
  m.frustumCulled = false; return m;
}

/* ---------- 瞬时特效池 ---------- */
class FX extends T.Group {
  constructor() {
    super(); this.b = []; this.r = []; this.pf = []; this.bo = [];
    const r = rng(77), N = 70, g = new T.BufferGeometry(), d = [], s = [];
    for (let i = 0; i < N; i++) { const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); d.push(q * Math.cos(a), z, q * Math.sin(a)); s.push(r()); }
    g.setAttribute('position', new T.Float32BufferAttribute(d, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 1)); this.bg = g;
    this.star = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.fillStyle = '#fff';
      x.beginPath(); for (let i = 0; i < 24; i++) { const R = i % 2 ? 12 : (i % 4 ? 38 : 62); x.lineTo(Math.cos(i / 24 * TAU) * R, Math.sin(i / 24 * TAU) * R); } x.fill(); return new T.CanvasTexture(c); })();
    this.puffG = bake(b => b.add(Sph(1, 16, 12), v => mix(0xf0d2c4, 0xffffff, v.y + .6)), { cast: false }).geometry;
  }
  begin() { this.ib = this.ir = this.ip = this.io = 0; }
  end() { this.b.forEach((x, i) => x.visible = i < this.ib); this.r.forEach((x, i) => x.visible = i < this.ir); this.pf.forEach((x, i) => x.visible = i < this.ip); this.bo.forEach((x, i) => x.visible = i < this.io); }
  burst(t, t0, p, { color = 0xffc23a, sp = 5, life = .7, size = 9, g = 5, star = 1.6 } = {}) {
    const a = t - t0; if (a < 0 || a > life) return;
    let o = this.b[this.ib]; if (!o) {
      o = new T.Group(); o.pt = new T.Points(this.bg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { a: { value: 0 }, L: { value: 1 }, sp: { value: 1 }, z: { value: 1 }, g: { value: 1 }, c: { value: new T.Color() }, uPR: G.uPR },
        vertexShader: `attribute float s; uniform float a,L,sp,z,g,uPR; varying float k; void main(){ k=1.-a/L; vec3 p=position*sp*(.3+s)*a*(1.-.4*a/L); p.y-=g*a*a*.5; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(z*uPR*k*(.4+s)*12./max(.5,-m.z),70.*uPR); }`,
        fragmentShader: `uniform vec3 c; varying float k; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.25,.0,d))*1.6,smoothstep(.5,.1,d)*k); }` }));
      o.pt.frustumCulled = false; o.st = new T.Sprite(new T.SpriteMaterial({ map: this.star, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }));
      o.add(o.pt, o.st); this.add(o); this.b.push(o); }
    this.ib++; o.position.set(...p); const u = o.pt.material.uniforms; u.a.value = a; u.L.value = life; u.sp.value = sp; u.z.value = size; u.g.value = g; u.c.value.set(color);
    const k = 1 - clamp(a / .22); o.st.visible = k > 0 && star > 0; o.st.scale.setScalar(star * (1.2 - k * .5)); o.st.material.opacity = k; o.st.material.rotation = t0 * 9; o.st.material.color.set(color).lerp(_c.set(0xffffff), .6).multiplyScalar(1.6);
  }
  ring(t, t0, p, { r = 3, color = 0xffe9b0, life = .6, flat = false } = {}) {
    const a = (t - t0) / life; if (a < 0 || a > 1) return;
    let o = this.r[this.ir]; if (!o) { o = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); this.add(o); this.r.push(o); }
    this.ir++; o.position.set(...p); o.scale.setScalar(.2 + r * (1 - (1 - a) ** 3)); o.material.opacity = (1 - a) * .9; o.material.color.set(color).multiplyScalar(1.5);
    if (flat) o.rotation.set(-PI / 2, 0, 0); else o.quaternion.copy(this.cam.quaternion);
  }
  puff(t, t0, p, s = 1.2, life = .9) {                         // “变！”的一团云气
    const a = (t - t0) / life; if (a < 0 || a > 1) return;
    let o = this.pf[this.ip]; if (!o) { o = new T.Group(); for (let i = 0; i < 11; i++) { const m = new T.Mesh(this.puffG, MAT); m.add(new T.Mesh(this.puffG, INK)); o.add(m); } this.add(o); this.pf.push(o); }
    this.ip++; o.position.set(...p); const e = 1 - (1 - a) ** 3, k = Math.max(.001, (.25 + e) * (1 - smooth((a - .3) / .7)));
    o.children.forEach((m, i) => { const b = i * 2.4 + t0 * 7, r = i ? .2 + .42 * e : 0; m.position.set(Math.sin(b) * r * s * .8, ((i % 4) * .3 - .4 + a * .5) * s, Math.cos(b) * r * s * .6); m.scale.setScalar(s * k * (.27 + hash(i + t0) * .17)); });
  }
  bolt(t, t0, a, b, { life = .35, w = .07, color = 0xcfe4ff } = {}) {
    const k = t - t0; if (k < 0 || k > life) return; let o = this.bo[this.io];
    if (!o) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(16 * 2 * 3), 3)); const ix = []; for (let i = 0; i < 15; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
      o = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); o.frustumCulled = false; this.add(o); this.bo.push(o); }
    this.io++; const A = V(...a), B = V(...b), L = A.distanceTo(B), sd = Math.floor(k * 18) + t0 * 31, side = V().subVectors(B, A).cross(V().subVectors(this.cam.position, A)).normalize(), P = o.geometry.attributes.position;
    for (let i = 0; i < 16; i++) { const f = i / 15, e = Math.sin(f * PI), q = V().lerpVectors(A, B, f); q.addScaledVector(side, (hash(sd + i * 3.1) - .5) * L * .16 * e); q.y += (hash(sd + i * 7.7) - .5) * L * .06 * e;
      const ww = w * (1.2 - f * .7); P.setXYZ(i * 2, q.x + side.x * ww, q.y + side.y * ww, q.z + side.z * ww); P.setXYZ(i * 2 + 1, q.x - side.x * ww, q.y - side.y * ww, q.z - side.z * ww); }
    P.needsUpdate = true; o.material.color.set(color).multiplyScalar(2.4); o.material.opacity = 1 - k / life;
  }
}

/* 兵器拖光：记录最近若干帧的首尾位置 */
class Trail extends T.Mesh {
  constructor(a, b, color = 0xffd27a, n = 12) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); const al = new Float32Array(n * 2), ix = [];
    for (let i = 0; i < n; i++) { al[i * 2] = al[i * 2 + 1] = 1 - i / (n - 1); if (i < n - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('al', new T.BufferAttribute(al, 1)); g.setIndex(ix);
    super(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(color) }, k: { value: 1 } },
      vertexShader: 'attribute float al; varying float v; void main(){ v=al; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; uniform float k; varying float v; void main(){ gl_FragColor=vec4(c*1.1,v*v*.5*k); }' }));
    this.a = a; this.b = b; this.n = n; this.lt = -9; this.frustumCulled = false; this.k = 1;
  }
  step(t) {
    const P = this.geometry.attributes.position.array; this.a.getWorldPosition(_v); const x = _v.x, y = _v.y, z = _v.z; this.b.getWorldPosition(_v);
    if (t < this.lt || t - this.lt > .12) for (let i = 0; i < this.n; i++) P.set([x, y, z, _v.x, _v.y, _v.z], i * 6);
    else if (t > this.lt) P.copyWithin(6, 0, (this.n - 1) * 6);
    P.set([x, y, z, _v.x, _v.y, _v.z], 0); this.lt = t; this.geometry.attributes.position.needsUpdate = true; this.material.uniforms.k.value = this.k;
  }
}

/* ---------- 渲染与后期：辉光、纸纹、暗角、淡入淡出 ---------- */
class Post {
  constructor(r) {
    this.r = r; const o = { type: T.HalfFloatType }; this.A = new T.WebGLRenderTarget(4, 4, { ...o, samples: 4 }); this.B = new T.WebGLRenderTarget(4, 4, o); this.C = new T.WebGLRenderTarget(4, 4, o);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.s = new T.Scene(); this.s.add(this.q); this.q.frustumCulled = false;
    const vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', M = (un, fs) => new T.ShaderMaterial({ uniforms: un, vertexShader: vs, fragmentShader: 'varying vec2 u;' + fs, depthTest: false, depthWrite: false });
    this.mb = M({ m: { value: null }, d: { value: new T.Vector2() } }, `uniform sampler2D m; uniform vec2 d; void main(){ vec3 c=vec3(0.); for(int i=-3;i<=3;i++) for(int j=-1;j<=1;j++){ vec3 s=min(texture2D(m,u+d*vec2(float(i),float(j)*2.)).rgb,vec3(4.)); c+=max(s-.92,0.); } gl_FragColor=vec4(c/21.,1.); }`);
    this.mg = M({ m: { value: null }, d: { value: new T.Vector2() } }, `uniform sampler2D m; uniform vec2 d; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/18.); c+=texture2D(m,u+d*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(c/w,1.); }`);
    this.mc = M({ m: { value: null }, b: { value: null }, fade: { value: 0 }, flash: { value: 0 }, exp: { value: 1 }, sat: { value: 1 }, px: { value: new T.Vector2() }, uTime: G.uTime }, `uniform sampler2D m,b; uniform float fade,flash,exp,sat,uTime; uniform vec2 px;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 c=texture2D(m,u).rgb*exp+texture2D(b,u).rgb*1.1; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat*1.1);
        c=c*(1.+c*.12)/(1.+c*.36);                                         // 轻微压高光
        c=pow(clamp(c*1.02,0.,1.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.35);
        vec2 q=u*px; float g=n(q*.35)*.5+n(q*vec2(.03,.5))*.5; c*=.965+.07*g;   // 绢本纹理
        vec2 v=u-.5; c*=1.-dot(v,v)*.55; c=mix(c,vec3(1.,.96,.86),flash); c=mix(c,vec3(.045,.028,.03),fade); gl_FragColor=vec4(c,1.); }`);
  }
  size(w, h) { this.A.setSize(w, h); this.w = w; this.h = h; const a = w >> 2, b = h >> 2; this.B.setSize(a, b); this.C.setSize(a, b); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.s, this.cam); }
  render(scene, cam, { fade = 0, flash = 0, exp = 1, sat = 1 }) {
    const r = this.r; r.setRenderTarget(this.A); r.render(scene, cam);
    this.mb.uniforms.m.value = this.A.texture; this.mb.uniforms.d.value.set(1.5 / this.w, 1.5 / this.h); this.pass(this.mb, this.B);
    for (const s of [1.2, 2.6]) { this.mg.uniforms.m.value = this.B.texture; this.mg.uniforms.d.value.set(4 * s / this.w, 0); this.pass(this.mg, this.C); this.mg.uniforms.m.value = this.C.texture; this.mg.uniforms.d.value.set(0, 4 * s / this.h); this.pass(this.mg, this.B); }
    const u = this.mc.uniforms; u.m.value = this.A.texture; u.b.value = this.B.texture; u.fade.value = fade; u.flash.value = flash; u.exp.value = exp; u.sat.value = sat; u.px.value.set(this.w, this.h).multiplyScalar(1 / G.uPR.value); this.pass(this.mc, null);
  }
}
