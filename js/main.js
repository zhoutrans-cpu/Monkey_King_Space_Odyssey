/* main.js —— 放映机：时间轴、字幕、幕次与剧本抽屉、控制条 */
{
  const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let acc = 0; for (const s of SCENES) { s.t0 = acc; acc += s.dur; s.lines.forEach((l, i) => { const n = s.lines[i + 1], v = Voice.info(s.id, i); l[3] = Math.min(l[0] + Math.max(1.6, l[2].length / 5 + 1.1, v ? v[0] + .3 : 0), n ? n[0] - .12 : s.dur - .3); }); }
  const TOTAL = acc, F = { t: 0, playing: false, started: false, sub: true, idx: -1 }, cache = new Map(); window.FILM = F; F.total = TOTAL;
  const cv = $('#cv'), stageEl = $('#film'); let R, post, q = 1, W0 = 0, H0 = 0, need = true;
  const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const at = t => { let i = SCENES.length - 1; while (i > 0 && SCENES[i].t0 > t) i--; return i; };

  function free(S) { S.scene.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m && m !== MAT && m !== INK) { m.map?.dispose(); m.dispose(); } o.shadow?.map?.dispose(); }); }
  function get(i) { let S = cache.get(i); if (!S) { S = new Stage(SCENES[i]); cache.set(i, S); if (cache.size > 3) for (const [k, v] of cache) if (k !== i && cache.size > 3) { free(v); cache.delete(k); } } return S; }

  function size() { const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return; const pr = Math.min(devicePixelRatio || 1, 1.75) * q; W0 = w; H0 = h; G.uPR.value = pr * h / 720; R.setPixelRatio(pr); R.setSize(w, h, false); post.size(Math.round(w * pr), Math.round(h * pr)); need = true; }

  const elS = $('#sub'), elC = $('#card'), elP = $('#place'), elT = $('#title'), elE = $('#end'); let subK = '', cardK = '';
  function overlay(i, t) {
    const s = SCENES[i], b = toBeat(s.hold, t), l = s.lines.find(l => t >= l[0] && t < l[3]), k = l ? i + '|' + l[0] : '';
    if (k !== subK) { subK = k; if (l) { elS.innerHTML = l[1] === N ? `<p class="n">${esc(l[2])}</p>` : `<p><b>${esc(l[1])}</b>${esc(l[2])}</p>`; } elS.classList.toggle('on', !!l && F.sub); }
    const c = F.started && s.first && t > .7 && t < 6 ? s.id : ''; if (c !== cardK) { cardK = c; if (c) elC.innerHTML = `<i>${esc(s.ch)}</i><strong>${esc(s.title)}</strong>`; elC.classList.toggle('on', !!c); }
    const p = F.started && i > 0 && t > .9 && t < 4.6; if (p) elP.textContent = s.place; elP.classList.toggle('on', p); elT.classList.toggle('on', F.started && i === 0 && b > 15 && b < 19.4); elE.classList.toggle('on', i === SCENES.length - 1 && b > 58.2); return l;
  }
  function draw() {
    const i = at(F.t), s = SCENES[i], t = Math.min(F.t - s.t0, s.dur - .001); if (i !== F.idx) { F.idx = i; mark(i); if (!cache.has(i)) F.slow = 1; } const l = overlay(i, t); G.uTime.value = t + i * 3; const S = get(i); if (!W0) size(); const fl = S.tick(t, W0 / H0, l && l[1] !== N ? l[1] : null, l ? Voice.mouth(s.id, s.lines.indexOf(l), t - l[0]) : 0);
    const fade = Math.max(1 - clamp(t / .6), i === SCENES.length - 1 ? ramp(toBeat(s.hold, t), 57.4, 59) * .62 + ramp(toBeat(s.hold, t), 61, 62) * .38 : clamp((t - s.dur + .45) / .45)); post.render(S.scene, S.cam, { fade: F.started ? fade : 0, flash: fl * .7, exp: S.env.exp || 1 });
    return S;
  }
  F.draw = draw; F.seek = t => { F.t = clamp(t, 0, TOTAL - .02); Sound.flush(); Voice.stop(); Voice.hold = performance.now() + 160; need = true; };
  F.goto = i => F.seek(SCENES[clamp(i, 0, SCENES.length - 1)].t0 + .01);
  F.play = p => { F.playing = p; if (p) { Sound.init(); Sound.cx?.resume(); if (F.t > TOTAL - .1) F.seek(0); } else { Sound.flush(); Voice.stop(); } document.body.classList.toggle('playing', p); $('#play').setAttribute('aria-label', p ? '暂停' : '播放'); wake(); };

  /* 界面 */
  const bar = $('#bar'), fill = $('#fill'), tm = $('#time'), toc = $('#toc');
  $('#segs').innerHTML = SCENES.map(s => `<span style="flex:${s.dur}" class="${s.first ? 'c' : ''}"></span>`).join('');
  let ch = ''; toc.innerHTML = SCENES.map((s, i) => `${s.ch !== ch ? (ch = s.ch, `<h3>${esc(s.ch)}</h3>`) : ''}<section data-i="${i}"><button class="sc" data-t="${s.t0 + .01}"><span>${esc(s.place)}</span><time>${mmss(s.t0)}</time></button><p class="d">${esc(s.desc)}</p>${s.lines.map(l => `<button class="ln${l[1] === N ? ' nar' : ''}" data-t="${s.t0 + l[0] - .1}"><b>${esc(l[1])}</b><span>${esc(l[2])}</span></button>`).join('')}</section>`).join('');
  toc.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { start(); F.seek(+b.dataset.t); } };
  function mark(i) { toc.querySelectorAll('section').forEach((s, k) => s.classList.toggle('now', k === i)); if (document.body.classList.contains('toc')) toc.querySelector('.now')?.scrollIntoView({ block: 'nearest' }); $('#segs').childNodes.forEach((s, k) => s.classList.toggle('now', k === i)); }
  const ui = () => { fill.style.width = F.t / TOTAL * 100 + '%'; bar.setAttribute('aria-valuenow', Math.round(F.t)); bar.setAttribute('aria-valuetext', `${mmss(F.t)}，${SCENES[at(F.t)].place}`); tm.textContent = `${mmss(F.t)} / ${mmss(TOTAL)}`; };
  bar.setAttribute('aria-valuemax', Math.round(TOTAL)); const pos = e => { const r = bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * TOTAL; }; let drag = false, tip = $('#tip');
  bar.onpointerdown = e => { drag = true; bar.setPointerCapture(e.pointerId); start(false); F.seek(pos(e)); }; bar.onpointermove = e => { const t = pos(e), s = SCENES[at(t)]; tip.textContent = `${s.place}　${mmss(t)}`; tip.style.left = clamp(t / TOTAL, .1, .9) * 100 + '%'; if (drag) F.seek(t); }; bar.onpointerup = bar.onpointercancel = () => drag = false;
  bar.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); F.seek(F.t + (e.key === 'ArrowLeft' ? -5 : 5)); } };
  let hid; function wake() { document.body.classList.remove('idle'); clearTimeout(hid); if (F.playing) hid = setTimeout(() => { if (!document.body.classList.contains('toc') && !document.querySelector('#ctl :focus-visible')) document.body.classList.add('idle'); }, 2600); }
  document.addEventListener('visibilitychange', () => { if (F.playing) document.hidden ? Sound.cx?.suspend() : Sound.cx?.resume(); });      // 切走时声画一起停
  addEventListener('pointermove', wake); addEventListener('pointerdown', wake);
  function start(play = true) { if (F.started) return; F.started = true; document.body.classList.add('started'); need = true; if (play) F.play(true); }
  $('#go').onclick = () => { F.t = 0; F.seek(0); start(); F.play(true); }; $('#read').onclick = () => tocT(true); $('#play').onclick = () => { start(false); F.play(!F.playing); }; cv.onclick = () => { if (F.started) F.play(!F.playing); };
  $('#prev').onclick = () => { const i = at(F.t); F.goto(F.t - SCENES[i].t0 > 3 ? i : i - 1); start(); }; $('#next').onclick = () => { F.goto(at(F.t) + 1); start(); };
  const tocT = v => { document.body.classList.toggle('toc', v); $('#tocb').setAttribute('aria-expanded', document.body.classList.contains('toc')); $('#side').inert = !document.body.classList.contains('toc'); size(); if (document.body.classList.contains('toc')) mark(at(F.t)); }; $('#tocb').onclick = () => tocT(); $('#tocx').onclick = () => tocT(false); $('#side').inert = true;
  const tog = (id, f, v) => { const b = $(id); b.setAttribute('aria-pressed', v); b.onclick = () => { v = !v; b.setAttribute('aria-pressed', v); f(v); }; return b; };
  tog('#mute', v => Sound.set(v), true); tog('#subb', v => { F.sub = v; subK = '?'; need = true; }, true); tog('#voice', v => { Voice.on = v; if (!v) Voice.stop(); }, true).hidden = typeof DUB === 'undefined';
  const fs = $('#full'); if (!document.fullscreenEnabled) fs.hidden = true; fs.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { });
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, on = e.target.closest?.('button'); if (k === ' ' && !on) { e.preventDefault(); start(false); F.play(!F.playing); } else if (k === 'ArrowLeft') F.seek(F.t - 5); else if (k === 'ArrowRight') F.seek(F.t + 5); else if (k === 'f' && !fs.hidden) fs.click(); else if (k === 'c') $('#subb').click(); else if (k === 'm') $('#mute').click(); else if (k === 'v') $('#voice').click(); else if (k === 's') tocT(); else if (k === 'Escape') tocT(false); wake(); });

  /* 主循环：帧率不足时自动降低分辨率 */
  let lt = 0, avg = 16, cnt = 0; function loop(n) {
    requestAnimationFrame(loop); const raw = n - lt; let dt = Math.min(raw, 100) / 1000; lt = n; if (F.hold) return;
    if (F.playing) { const c = Voice.clock(); if (c != null) { const e = c - F.t - raw / 1000; dt = Math.abs(e) > .1 ? c - F.t : raw / 1000 + e * .06; } F.t += Math.max(0, dt);      // 有人说话时以声音的时钟为准，画面再慢也对得上口型
      if (F.t >= TOTAL - .02) { F.t = TOTAL - .02; F.play(false); } const i = at(F.t), s = SCENES[i]; const S = draw(); if (F.slow) { F.slow = 0; lt = performance.now(); cnt = 0; } Sound.tick(s.id, s.music, S.sfx, F.t - s.t0, s.dur); Voice.tick(s, F.t - s.t0); ui();
      if (raw < 200) { avg = avg * .95 + raw * .05; if (++cnt > 90 && avg > 30 && q > .5) { q = Math.max(.5, q * .8); cnt = 0; avg = 20; size(); } } }
    else if (!F.started && !matchMedia('(prefers-reduced-motion:reduce)').matches) { F.t = 7.2 + (n / 1000 * .35) % 3.6; draw(); } else if (need) { if (!F.started) F.t = 9; draw(); ui(); need = false; }
  }
  (async () => {
    try { await Promise.race([document.fonts.load('80px MaShan', '齐天大圣'), new Promise(r => setTimeout(r, 6000))]); } catch { }
    try { R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch { $('#msg').textContent = '此设备或浏览器未开启 WebGL，无法放映。可打开“剧本”阅读全文。'; document.body.classList.add('nogl'); return; }
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; R.info.autoReset = true; post = new Post(R); F.R = R;
    await new Promise(r => setTimeout(r, 30)); size(); new ResizeObserver(size).observe(stageEl); F.t = 9; draw(); ui(); document.body.classList.add('ready'); F.ready = true; requestAnimationFrame(loop); Voice.load();
  })();
}
