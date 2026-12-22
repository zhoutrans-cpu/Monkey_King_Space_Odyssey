"""让配音与画面合拍。读 dub.py 合成的各句时长，整场统筹：起句可前后略挪，仍放不下才加快语速。
用法：python3 fit.py wav目录 [--write]
结果写进 语速.json（dub.py 用）；--write 时同时改 js/scenes*.js 里每句的起始秒。"""
import json, os, re, subprocess, sys
import numpy as np
from scipy.optimize import minimize
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = HERE + '/../..'
from dub import script

GAP, MOVE = .24, .6      # 句间至少留的空、起句最多挪动的秒数
JS = "const fs=require('fs'),vm=require('vm'),f=[];const c=vm.createContext({scene:o=>f.push(o),PI:Math.PI,TAU:Math.PI*2});for(const n of ['scenes1','scenes2'])vm.runInContext(fs.readFileSync(process.argv[1]+'/js/'+n+'.js','utf8'),c);console.log(JSON.stringify(f.map(o=>({id:o.id,dur:o.dur,t:o.lines.map(l=>l[0])}))))"
film = json.loads(subprocess.run(['node', '-e', JS, ROOT], capture_output=True, text=True, check=True).stdout); L = script(); D = sys.argv[1]
base = f'{HERE}/起句.json'; org = json.load(open(base)) if os.path.exists(base) else {s['id']: s['t'] for s in film}      # 最初按画面排定的时间
fit, new = {}, {}
for s in film:
    rows = [l for l in L if l['sc'] == s['id']]; J = [json.load(open(f"{D}/{s['id']}_{l['k']}.json")) for l in rows]; n = len(rows); t0 = np.array(org[s['id']], float); d = np.array([j['sec'] * j['fit'] for j in J]); lock = np.array([len(l['txt']) <= 3 for l in rows]); mv = np.where(lock, .15, MOVE)
    end = s['dur'] - .5; g = lambda x: np.concatenate([x[1:n] - (x[:n - 1] + d[:-1] / x[n:-1]) - GAP, [end - x[n - 1] - d[-1] / x[-1]]]); cost = lambda x: (8 * (x[n:] - 1) ** 2 + .12 * (x[:n] - t0) ** 2).sum()
    r = minimize(cost, np.concatenate([t0, np.clip(d / (np.append(t0[1:], end) - t0 - GAP), 1, 1.3)]), bounds=[(max(.7, a - m), a + m) for a, m in zip(t0, mv)] + [(1, 1.4)] * n, constraints={'type': 'ineq', 'fun': g}, method='SLSQP', options={'maxiter': 300})
    if g(r.x).min() < -.02: print('放不下', s['id'], g(r.x).round(2))
    new[s['id']] = [round(float(x), 2) for x in r.x[:n]]
    for l, f in zip(rows, r.x[n:]): fit[f"{l['sc']}_{l['k']}"] = 1 if f < 1.015 else round(float(np.ceil(f * 50 + .3) / 50), 2)
v = np.array(list(fit.values())); mvd = np.concatenate([np.abs(np.array(new[k]) - org[k]) for k in new]); print('加快的句数', (v > 1).sum(), '超过 1.15 倍', {k: x for k, x in fit.items() if x > 1.15}, '挪动最多', mvd.max().round(2), '秒，平均', mvd.mean().round(2))
if '--write' in sys.argv:
    json.dump(org, open(base, 'w'), ensure_ascii=False); json.dump({k: x for k, x in fit.items() if x > 1}, open(f'{HERE}/语速.json', 'w'), indent=0)
    for f in ('scenes1', 'scenes2'):
        p = f'{ROOT}/js/{f}.js'; src = open(p, encoding='utf8').read()
        for s in film:
            a = src.find(f"scene({{ id: '{s['id']}'"); 
            if a < 0: continue
            b = src.index('lines: [', a); e = src.index("']]", b); i = [0]; RX = r"\[(\d*\.?\d+), (N|W|'[^']+'), '"; blk = src[b:e]; cnt = len(re.findall(RX, blk)); assert cnt == len(new[s['id']]), (s['id'], cnt, len(new[s['id']]))
            def rp(m): x = new[s['id']][i[0]]; i[0] += 1; return f"[{x:g}, {m[2]}, '"
            src = src[:b] + re.sub(RX, rp, blk) + src[e:]
        open(p, 'w', encoding='utf8').write(src)
