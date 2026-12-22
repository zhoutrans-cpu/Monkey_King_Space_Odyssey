// 用法：node tools/check.js
// 核对：影片里的每句台词都在《剧本.md》里（同场、同序）；字幕时间不重叠、不超出本场；
// 每句都有配音，配音念的正是这句，并且在下一句开口之前说完。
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
// 配音
const V = vm.createContext({ Voice: { raw: {}, add(o) { Object.assign(this.raw, o); } } }); vm.runInContext(fs.readFileSync(path.join(root, 'voice/index.js'), 'utf8') + ';this.DUB=DUB', V); for (const f of V.DUB.files) vm.runInContext(fs.readFileSync(path.join(root, `voice/${f}.js`), 'utf8'), V);
const said = {}; let sc = '', k = 0; for (const l of fs.readFileSync(path.join(__dirname, 'dub/台本.txt'), 'utf8').split('\n')) { if (l.startsWith('==')) { sc = l.slice(2).trim(); k = 0; } else if (l && l[0] !== '#') { const [who, , ...x] = l.split('|'); said[sc + '_' + k++] = who + '|' + x.join('|').replace(/\{[^}]*\}|[/*~_^]/g, ''); } }
let sec = 0; film.forEach(o => o.lines.forEach((l, i) => {
  const id = o.id + '_' + i, v = V.DUB.line[id], end = o.lines[i + 1] ? o.lines[i + 1][0] : o.dur - .2; if (!v || !V.Voice.raw[id]) return bad.push(`${id}：没有配音`); sec += v[0];
  if (said[id] !== l[1] + '|' + l[2]) bad.push(`${id}：配音台本与台词不一致`); if (l[0] + v[0] > end) bad.push(`${id}：配音 ${v[0]} 秒，放不下，差 ${(l[0] + v[0] - end).toFixed(2)} 秒`);
}));
console.log(bad.length ? bad.join('\n') : `通过：${film.length} 场，${n} 句，${Math.floor(at / 60)} 分 ${Math.round(at % 60)} 秒；配音 ${Math.round(sec)} 秒`); process.exit(bad.length ? 1 : 0);
