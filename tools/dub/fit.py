"""让画面等台词：按配音的实际时长排出每句的起始秒，台词比画面长的地方，画面放慢一些（hold）。
用法：python3 fit.py wav目录 [--write]
节拍.json 记着最初按画面编排的时间（“拍”）；算出的结果写进 js/scenes*.js 的 dur、hold、lines 和《剧本.md》的时码，
仍嫌长的句子略微加快，倍数写进 语速.json（master.py 用）。"""
import json, os, re, subprocess, sys
import numpy as np
from scipy.optimize import minimize
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.environ.get('FILM', HERE + '/../..'); sys.path.insert(0, HERE)
from script import script

GAP, MOVE, FAST = .32, .5, 1.12      # 句间至少留的空、起句最多挪动的秒数、声音最多加快的倍数
B = json.load(open(f'{HERE}/节拍.json')); L = script(); D = sys.argv[1]; fit, new = {}, {}
for sc, s in B.items():
    R = [l for l in L if l['sc'] == sc]; J = [json.load(open(f"{D}/{sc}_{l['k']}.json")) for l in R]; n = len(R); d = np.array([j['sec'] * j.get('fit', 1) for j in J]); b = np.array(s['t'], float); end = s['dur'] - .5
    mv = np.array([.15 if len(l['txt']) <= 3 else MOVE for l in R]); lo = np.maximum(.7, b - mv); hi = b + mv; lo[0] = max(lo[0], b[0] - .3)      # 只有一两个字的（“变！”）卡着动作，几乎不挪
    # 变量：起句挪动后的位置 p、声音倍数 x、这一段多留的秒数 e
    seg = lambda p: np.append(p[1:], end) - p
    def cost(v): p, x, e = np.split(v, 3); r = e / seg(b); return 10 * ((x - 1) ** 2).sum() + .25 * ((p - b) ** 2).sum() + (r ** 2).sum() + .4 * (np.diff(r) ** 2).sum() + .02 * e.sum()
    room = lambda v: seg(v[:n]) + v[2 * n:] - d / v[n:2 * n] - np.append(np.full(n - 1, GAP), 0)
    v0 = np.concatenate([b, np.ones(n), np.maximum(0, d - seg(b) + GAP + .05)]); r = minimize(cost, v0, bounds=list(zip(lo, hi)) + [(1, FAST)] * n + [(0, 9)] * n, constraints={'type': 'ineq', 'fun': room}, method='SLSQP', options=dict(maxiter=500, ftol=1e-7)); v = r.x
    if room(v).min() < -.02: print('放不下', sc, room(v).round(2))
    p, x, e = np.split(v, 3); p = p.round(2); x = np.where(x < 1.015, 1, x.round(3)); need = d / x + np.append(np.full(n - 1, GAP), 0) - seg(p); e = np.where(need <= .04, 0, np.maximum(e, need + .01)).round(2); e = np.where(e < .05, 0, e)
    hold = [[round(float(a), 2), round(float(a + g), 2), round(float(q), 2)] for a, g, q in zip(p, seg(p), e) if q]; film = lambda t: t + sum(q * min(1, max(0, (t - a) / (z - a))) for a, z, q in hold)
    new[sc] = dict(dur=round(film(s['dur']), 2), hold=hold, t=[round(film(q), 2) for q in p]); slow = (e / seg(p) + 1)
    for l, q in zip(R, x): fit[f"{sc}_{l['k']}"] = float(q)
    print(f"{sc:12s}{s['dur']:6.1f} → {new[sc]['dur']:6.1f} 秒  画面放慢 {' '.join(f'{q:.2f}' for q in slow)}  声音 {' '.join(f'{q:.2f}' for q in x if q > 1) or '—'}")
    for i in range(n):      # 核对：每句都说得完
        z = (new[sc]['t'][i + 1] if i + 1 < n else new[sc]['dur']) - new[sc]['t'][i] - d[i] / x[i]; assert z > .18, (sc, i, z)
T = sum(s['dur'] for s in new.values()); print(f"全片 {int(T // 60)} 分 {round(T % 60)} 秒（原编排 {sum(s['dur'] for s in B.values()):.0f} 秒），配音 {sum(json.load(open(f'{D}/{k}.json'))['sec'] / f for k, f in fit.items()):.0f} 秒，加快的 {sum(f > 1 for f in fit.values())} 句")
if '--write' in sys.argv:
    json.dump({k: x for k, x in fit.items() if x > 1}, open(f'{HERE}/语速.json', 'w'), indent=0); left = set(new)
    for f in ('scenes1', 'scenes2'):
        path = f'{ROOT}/js/{f}.js'; src = open(path, encoding='utf8').read()
        for sc, s in new.items():
            a = src.find(f"scene({{ id: '{sc}'")
            if a < 0: continue
            left.discard(sc); b = src.index('lines: [', a); e = src.index("']]", b); i = [0]; RX = r"\[(\d*\.?\d+), (N|W|'[^']+'), '"; blk = src[b:e]; assert len(re.findall(RX, blk)) == len(s['t']), sc
            def rp(m): x = s['t'][i[0]]; i[0] += 1; return f"[{x:g}, {m[2]}, '"
            head, c = re.subn(r"dur: [\d.]+,( hold: \[(?:\[[^\]]*\](?:, )?)*\],)?", lambda m: f"dur: {s['dur']:g}," + (' hold: [' + ', '.join('[' + ', '.join(f'{q:g}' for q in h) + ']' for h in s['hold']) + '],' if s['hold'] else ''), src[a:b], count=1); assert c == 1, sc
            src = src[:a] + head + re.sub(RX, rp, blk) + src[e:]
        open(path, 'w', encoding='utf8').write(src)
    assert not left, left; path = f'{ROOT}/剧本.md'; doc = open(path, encoding='utf8').read(); at = 0; it = iter(new.values())
    def tc(m):
        global at
        x = f'`{int(at // 60):02d}:{int(at % 60):02d}`'; at += next(it)['dur']; return x
    doc, c = re.subn(r'^`\d\d:\d\d`', tc, doc, flags=re.M); assert c == len(new), c; open(path, 'w', encoding='utf8').write(doc); print('已写入')
