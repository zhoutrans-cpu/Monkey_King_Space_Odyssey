/* 截帧检查：node tools/shots.js 输出目录 宽 高 "场次id:秒,秒;场次id:秒" （场次 all = 每个镜头中点；需要 playwright） */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [out, W, H, spec = 'all'] = process.argv.slice(2), root = path.join(__dirname, '..'); fs.mkdirSync(out, { recursive: true });
  const ty = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
  const sv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': ty[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|deprecated/.test(m.text()))) console.log(m.type(), m.text().slice(0, 600)); });
  await p.goto(`http://localhost:${sv.address().port}/`); await p.waitForFunction('window.FILM&&FILM.ready', null, { timeout: 60000 });
  await p.evaluate(() => { FILM.hold = true; FILM.started = true; document.body.classList.add('started', 'idle', 'playing'); });
  const info = await p.evaluate(() => SCENES.map(s => ({ id: s.id, t0: s.t0, dur: s.dur, cam: s.cam.map(c => toFilm(s.hold, c[0])) })));
  const want = spec.split(';').flatMap(x => { const [id, ts] = x.split(':'); return info.filter(s => id === 'all' || s.id === id).map(s => [s, ts ? ts.split(',').map(Number) : s.cam.map((c, i) => (c + (s.cam[i + 1] ?? s.dur)) / 2)]); });
  for (const [s, ts] of want) for (const t of ts) { const r = await p.evaluate(([a, t]) => { const n = performance.now(); try { FILM.t = a + t; FILM.draw(); } catch (e) { return 'ERR ' + e.stack.split('\n').slice(0, 3).join(' '); } return `${FILM.R.info.programs.length}prog ${Math.round(performance.now() - n)}ms`; }, [s.t0, t]);
    await p.screenshot({ path: path.join(out, `${String(info.indexOf(s)).padStart(2, '0')}_${s.id}_${t.toFixed(1).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 80 }); if (/ERR/.test(r)) console.log(s.id, t, r); }
  await b.close(); sv.close(); console.log('done');
})();
