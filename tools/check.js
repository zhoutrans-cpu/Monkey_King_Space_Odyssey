// 用法：node tools/check.js
// 核对两件事：影片里的每句台词都在《剧本.md》里（同场、同序）；字幕时间不重叠、不超出本场。
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
const film = [], ctx = vm.createContext({ scene: o => film.push(o), PI: Math.PI, TAU: Math.PI * 2 });
for (const f of ['scenes1', 'scenes2']) vm.runInContext(fs.readFileSync(path.join(root, `js/${f}.js`), 'utf8'), ctx);
const parts = fs.readFileSync(path.join(root, '剧本.md'), 'utf8').split(/^## /m).filter(s => /^`\d\d:\d\d`/m.test(s));
const bad = []; let n = 0, at = 0;
if (parts.length !== film.length) bad.push(`场数不符：剧本 ${parts.length}，影片 ${film.length}`);
film.forEach((o, i) => {
  const inDoc = [...(parts[i] || '').matchAll(/^> \*{0,2}(.+?)\*{0,2}：(.+)$/gm)].map(m => m[1] + '|' + m[2]), inFilm = o.lines.map(l => l[1] + '|' + l[2]);
  if (inDoc.join('\n') !== inFilm.join('\n')) bad.push(`${o.id}：台词与剧本不一致`);
  const mm = String(Math.floor(at / 60)).padStart(2, 0) + ':' + String(Math.floor(at % 60)).padStart(2, 0); if (!(parts[i] || '').includes('`' + mm + '`')) bad.push(`${o.id}：剧本里的时间应为 ${mm}`);
  o.lines.forEach((l, k) => { n++; const end = o.lines[k + 1] ? o.lines[k + 1][0] : o.dur; const cps = l[2].length / (end - l[0]); if (end <= l[0]) bad.push(`${o.id} ${l[0]}：时间倒置`); if (cps > 8.5) bad.push(`${o.id} ${l[0]}：太快，每秒 ${cps.toFixed(1)} 字`); });
  at += o.dur;
});
console.log(bad.length ? bad.join('\n') : `通过：${film.length} 场，${n} 句，${Math.floor(at / 60)} 分 ${Math.round(at % 60)} 秒`); process.exit(bad.length ? 1 : 0);
