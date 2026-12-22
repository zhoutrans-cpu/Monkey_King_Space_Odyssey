"""配音：台本 → 每句一段语音。用法见本目录 README。
模型是 Kokoro-82M v1.1-zh（Apache 2.0），拆成三段以便直接改每个字的长短和音高。"""
import argparse, base64, hashlib, json, os, re, subprocess, sys
from fractions import Fraction
from multiprocessing import Pool
import numpy as np
from scipy.signal import lfilter, resample_poly, sosfilt, butter

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cast import CAST, PAUSE, TONE
from zhuyin import PUNC, parse, split

SR, FR = 24000, .025      # 时长以 25 毫秒为一格；音高每格两个值
D, F0, EN = 'onnx::Shape_3411', '/F0_proj/Conv_output_0', '/N_proj/Conv_output_0'


class Engine:
    def __init__(self, d, th=1):
        import onnxruntime as ort
        o = ort.SessionOptions(); o.intra_op_num_threads = th; o.log_severity_level = 3
        self.m = [ort.InferenceSession(f'{d}/m{i}.onnx', o, providers=['CPUExecutionProvider']) for i in (1, 2, 3)]
        self.tok = {}
        for l in open(f'{d}/tokens.txt', encoding='utf8'): a, b = l.rstrip('\n').rsplit(' ', 1); self.tok[a or ' '] = int(b)
        names = open(f'{d}/names.txt').read().split(','); self.vi = {n: i for i, n in enumerate(names)}
        self.vo = np.fromfile(f'{d}/voices.bin', np.float32).reshape(len(names), 510, 256)
        self.med = json.load(open(f'{HERE}/音色音高.json'))      # 各音色平时的音高

    def mix(self, v, n):
        v = {v: 1} if isinstance(v, str) else v; w = sum(v.values())
        return sum(self.vo[self.vi[k]][min(max(n - 1, 0), 509)] * x for k, x in v.items())[None] / w

    def style(self, v, pro, n):
        s = self.mix(v, n).copy()
        if pro: s[:, 128:] = .35 * s[:, 128:] + .65 * self.mix(pro, n)[:, 128:]
        return s.astype(np.float32)

    def dur(self, ids, st): return self.m[0].run(None, {'tokens': ids, 'style': st, 'speed': np.ones(1, np.float32)})[0][0]
    def pitch(self, ids, st, d): a, b = self.m[1].run(None, {'tokens': ids, 'style': st, D: d}); return a[0, 0], b[0, 0]
    def wave(self, ids, st, d, f, e): return self.m[2].run(None, {'tokens': ids, 'style': st, D: d, F0: f[None, None].astype(np.float32), EN: e[None, None].astype(np.float32)})[0].reshape(-1)


def tokens(x):
    """条目 → 记号串。own：记号属于第几个字（标点、断词为 -1）；pause：某字之后的停顿（标点名或额外停顿数）"""
    t, own, part, syl, pause = [], [], [], [], {}
    for k in x:
        if k[0] == 's':
            i, f, n = split(k[2]); syl.append(k); w = [*i] * 1 + [*f] + ['R'] * k[5] + [n]; t += w; own += [len(syl) - 1] * len(w); part += ['i'] * len(i) + ['f'] * (len(w) - len(i) - 1) + ['t']
        elif k[0] == '_': pause.setdefault(len(syl) - 1, ['', 0])[1] += 1
        elif k[0] == '/' or k[1] in '“”':
            if t and own[-1] >= 0: t.append('/'); own.append(-1); part.append('/')
        else:
            if t and t[-1] == '/': t.pop(); own.pop(); part.pop()
            if t and part[-1] != ',': t.append(PUNC[k[1]]); own.append(-1); part.append(',')
            pause.setdefault(len(syl) - 1, ['', 0])[0] = '、' if k[1] == '、' else PUNC[k[1]]
    return t, own, part, syl, pause


def act(E, text, who, tone, over={}):
    """一句台词的表演。返回干声、角色参数、语气参数"""
    c = {**dict(al=1, rg=1, sps=4.6, old=0, pro=None), **CAST[who], **over}; q = {**dict(p=0, r=1, v=1, e=0, g=0, end='', sw=0, tr=0, wob=0, gap=1), **TONE[tone]}
    t, own, part, syl, pause = tokens(parse(text)); n = len(syl); ids = np.array([[0] + [E.tok[k] for k in t] + [0]], np.int64); own = np.array([-9] + own + [-9]); part = np.array(['^'] + part + ['$'])
    st = E.style(c['v'], c['pro'], len(t)); raw = over.get('raw'); raw = E.dur(ids, st).astype(float) if raw is None else raw; al = c['al']; rs = np.random.RandomState(n * 7 + ord(syl[-1][1]))
    # 节奏。模型把停顿算在声调记号里（标点几乎不占时间），所以：停顿加给声调，拖腔加给韵母，句首句尾的留白不动
    tail = (own >= 0) & (part == 't') & np.isin(own, list(pause) + [n - 1]); d = raw.copy(); d[tail] = np.minimum(raw[tail], np.median(raw[(part == 't') & ~tail]) * 1.25 if (~tail & (part == 't')).any() else 4)
    k = c['sps'] * q['v'] * over.get('fit', 1) * d[own >= 0].sum() / n * FR; d[1:-1] /= k      # 统一到目标语速
    for i, s in enumerate(syl):
        m = own == i; f = m & (part == 'f')
        if s[3]: d[m] *= 1.14
        if s[4]: d[f] += (.16 + .2 * s[4]) / FR / f.sum()
        elif i in pause or i == n - 1: d[f] *= 1.18 if q['end'] != 'hold' else 1.6
        if q['wob']: d[m] *= 1 + .28 * np.sin(i * 1.9) + .1 * rs.randn()
        if i in pause and i < n - 1: d[m & (part == 't')] += (PAUSE.get(pause[i][0], 0) * q['gap'] + .12 * pause[i][1]) / FR / over.get('fit', 1) ** 1.5
    d *= al; d[0] = max(raw[0], 12); d[np.where(own == n - 1)[0][-1]] = max(raw[np.where(own == n - 1)[0][-1]], 14); d[-2:] = np.maximum(raw[-2:], 1)
    cum = np.round(np.cumsum(d)); di = np.maximum(1, np.diff(np.concatenate([[0], cum]))).astype(np.int64); pos = np.concatenate([[0], np.cumsum(di)])
    f, e = E.pitch(ids, st, di); vo = f > 45; T = np.arange(len(f)) * FR / 2 / al      # 成品时间轴
    v = c['v'] if isinstance(c['v'], dict) else {c['v']: 1}; md = np.exp(sum(np.log(E.med[k]) * w for k, w in v.items()) / sum(v.values()))
    if c['pro']: md = md ** .35 * E.med[c['pro']] ** .65
    z = 12 * np.log2(np.maximum(f, 1) / md); cen = np.median(z[vo]); y = (z - cen) * c['rg'] * q['r'] * .92 + cen * .4 + q['p']
    at = lambda i: np.where(own == i)[0]; span = [(pos[at(i)[0]] * 2, pos[at(i)[-1] + (0 if i in pause or i == n - 1 else 1)] * 2 + (8 if i in pause or i == n - 1 else 0)) for i in range(n)]      # 每个字发声的范围
    ends = sorted(set(list(pause) + [n - 1])); ask = '？' in text[-3:]
    for i, k in enumerate(syl):
        a, b = span[i]; u = np.linspace(0, 1, b - a); last = i == n - 1
        if k[3]: w = slice(max(0, a - 4), min(len(y), b + 4)); y[w] += (1.6 + 1.2 * q['e']) * np.hanning(w.stop - w.start)
        if i in ends:
            if q['end'] == 'rise' and last and ask: y[a:] += np.concatenate([4 * u ** 1.6, np.full(len(y) - b, 4.)])
            if q['end'] == 'fall': y[a:b] -= (2.6 if last else 1.2) * u ** 1.5
            if k[4]: g = y[a:b]; g[:] = (g.mean() * .55 + g * .45 if k[2][-1] != '4' else g.max() - 5.5 * u ** 2.2) + .4 * np.sin(2 * np.pi * 5.2 * u * (b - a) * FR / 2 / al) * u      # 拖腔：平住（去声先平后落），尾上微颤
    if q['e']:      # 喊：每个分句开头冲上去，随后回落
        for a, b in zip([0] + [i + 1 for i in ends[:-1]], ends): p0, p1 = span[a][0], span[b][1]; u = np.linspace(0, 1, p1 - p0); y[p0:p1] += q['e'] * (1.8 * np.exp(-u * 4) - .9 * u)
    if q['sw']: y += q['sw'] * np.sin(2 * np.pi * T / 1.15 + 1)
    if q['wob']: y += 1.8 * np.sin(2 * np.pi * .75 * T) + .6 * np.sin(2 * np.pi * 1.9 * T + 1)
    tr = max(c['old'] * .38, q['tr'] * .42)
    if tr: y += tr * np.sin(2 * np.pi * (5.6 + .4 * np.sin(T * 1.3)) * T) + tr * .3 * np.convolve(rs.randn(len(y)), np.hanning(9) / 4, 'same')
    y = np.clip(y, -11, 15); hz = np.where(vo, c['hz'] / al * 2 ** (y / 12), f); a = E.wave(ids, st, di, np.where(vo, np.clip(hz, 45, 640), f), e).astype(np.float64); U = int(SR * FR)
    for i in ends:      # 停顿里只留余音，不留杂声
        j = at(i)[-1]; p0 = int((pos[j] + min(5, di[j]) * al) * U); p1 = int((pos[at(i + 1)[0]] - 1) * U) if i < n - 1 else len(a); w0 = int(.07 * SR * al)
        if p1 - p0 > w0 * 1.3: g = np.zeros(p1 - p0); g[:w0] = np.linspace(1, 0, w0) ** 1.3; m = min(int(.02 * SR), p1 - p0 - w0); g[-m:] = np.linspace(0, 1, m) if i < n - 1 else 0; a[p0:p1] *= g
    if al != 1: r = Fraction(al).limit_denominator(50); a = resample_poly(a, r.denominator, r.numerator)
    return a, c, q, raw


def laugh(E, who, n):
    """笑：“呵”字连发，一声低过一声"""
    c = {**dict(al=1, pro=None), **CAST[who]}; low = c['hz'] < 130; L, top, drop = (.23, 3, 4) if low else (.185, 6, 5.5); t = list('ㄏㄜ1') * n + ['!']; ids = np.array([[0] + [E.tok[k] for k in t] + [0]], np.int64)
    st = E.style(c['v'], c['pro'], len(t)); d = E.dur(ids, st).astype(float); al = c['al']; d[0] = 14
    for j in range(n): d[1 + 3 * j:4 + 3 * j] = np.array([.5, .3, .2]) * L * (1 + .04 * j) / FR
    d[3 * n] = 14; di = np.maximum(1, np.round(d * al)).astype(np.int64); f, e = E.pitch(ids, st, di); pos = np.concatenate([[0], np.cumsum(di)]) * 2; y = np.zeros(len(f)); vo = np.zeros(len(f), bool)
    for j in range(n):
        k = 1 + 3 * j; a0, a1, a2, a3 = pos[k], pos[k + 1], pos[k + 2] + (max(1, (pos[k + 3] - pos[k + 2]) // 2) if j < n - 1 else 3), pos[k + 3]
        y[a1:a2] = top - drop * j / max(1, n - 1) + (1.2 if j % 2 else 0) - 3 * np.linspace(0, 1, a2 - a1); vo[a1:a2] = True; e[a0:a1] = np.minimum(e[a0:a1], 4.2); e[a1:a2] = np.linspace(7, 5, a2 - a1); e[a2:a3] = 2
    a = E.wave(ids, st, di, np.where(vo, c['hz'] / al * 2 ** (y / 12), 0), e)
    if al != 1: r = Fraction(al).limit_denominator(50); a = resample_poly(a, r.denominator, r.numerator)
    return trim(finish(a.astype(np.float64), c, dict(e=.2, g=-2)))


def trim(a):      # 剪掉首尾空白
    r = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, 'same')); on = np.where(r > r.max() * .012)[0]; a = a[max(0, on[0] - int(.05 * SR)):on[-1] + int(.1 * SR)].copy()
    n = int(.015 * SR); a[:n] *= np.linspace(0, 1, n); m = int(.08 * SR); a[-m:] *= np.linspace(1, 0, m) ** 1.5; return a


def peq(a, f, g, q=.9):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / q; b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; c = [1 + al / A, -2 * np.cos(w), 1 - al / A]; return lfilter(np.array(b) / c[0], np.array(c) / c[0], a)
def shelf(a, f, g, hi=True):
    s = butter(1, f, 'high' if hi else 'low', fs=SR, output='sos'); return a + (10 ** (g / 20) - 1) * sosfilt(s, a)
def loud(a):
    """响度（近似 BS.1770 的 K 计权，只算有声的部分）"""
    k = sosfilt(butter(2, 60, 'high', fs=SR, output='sos'), shelf(a, 1700, 4)); w = 1920; e = np.array([np.mean(k[i:i + w] ** 2) for i in range(0, max(1, len(k) - w), w // 4)]) + 1e-12; e = e[e > e.max() * 10 ** -2.2]; return 10 * np.log10(e.mean()) - .7


def finish(a, c, q, old=0):
    a = sosfilt(butter(2, 65, 'high', fs=SR, output='sos'), a); e = q['e']
    a = shelf(a, 260, c.get('body', 0) - 2 * e, False); a = peq(a, 2900, c.get('eq', 0) + 4.5 * e); a = shelf(a, 6000, 1.5 + 2 * e)
    if old: T = np.arange(len(a)) / SR; a = a * (1 + .1 * old * np.sin(2 * np.pi * 5.6 * T))
    a = a / (np.abs(a).max() + 1e-9)
    if e: k = 1 + 1.6 * e; a = np.tanh(a * k) / np.tanh(k)      # 使劲时略微破音
    a = a * 10 ** ((-19 + q['g'] - loud(a)) / 20); lim = .89; g = np.abs(a); 
    if g.max() > lim: w = int(.004 * SR); g = np.convolve(np.maximum.reduce([np.roll(g, s) for s in range(-w, w + 1, 8)]), np.hanning(2 * w) / np.hanning(2 * w).sum(), 'same'); a = a * np.minimum(1, lim / np.maximum(g, 1e-9))
    return np.clip(a, -.97, .97)


def speak(E, text, who, tone, fit=1):
    a, c, q, raw = act(E, text, who, tone, {'fit': fit})
    for i, g in enumerate(c.get('group', [])):      # 齐声
        b = act(E, text, who, tone, {**g, 'fit': fit, 'raw': raw})[0]; o = int(SR * (.018 + .02 * i)); b = np.concatenate([np.zeros(o), b]); m = max(len(a), len(b)); a = np.pad(a, (0, m - len(a))) + np.pad(b, (0, m - len(b))) * .8
    a = trim(finish(a, c, q, c['old'])); n = text.count('^')
    if n: a = np.concatenate([laugh(E, who, n), np.zeros(int(.08 * SR)), a])
    return a.astype(np.float32)


def script(p=f'{HERE}/台本.txt'):
    out, sc = [], None
    for l in open(p, encoding='utf8'):
        l = l.rstrip('\n')
        if l.startswith('=='): sc = l[2:].strip(); k = 0
        elif l and l[0] != '#': w, t, x = l.split('|', 2); out.append(dict(sc=sc, k=k, who=w, tone=t, x=x, txt=re.sub(r'\{[^}]*\}|[/*~_^]', '', x))); k += 1
    return out


_E = None
def _job(a):
    global _E
    d, out, l, fit = a
    import soundfile as sf
    key = hashlib.md5(json.dumps([l['x'], l['who'], l['tone'], CAST[l['who']], TONE[l['tone']], PAUSE, round(fit, 3), VER], ensure_ascii=False).encode()).hexdigest()[:10]; p = f"{out}/{l['sc']}_{l['k']}"
    if os.path.exists(p + '.json') and json.load(open(p + '.json')).get('key') == key: return l['sc'], l['k'], None
    if _E is None: _E = Engine(d)
    w = speak(_E, l['x'], l['who'], l['tone'], fit); sf.write(p + '.wav', w, SR); json.dump(dict(key=key, sec=len(w) / SR, fit=fit), open(p + '.json', 'w')); return l['sc'], l['k'], len(w) / SR
VER = 5

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('model'); ap.add_argument('out'); ap.add_argument('--only', default=''); ap.add_argument('--fit', default=f'{HERE}/语速.json'); ap.add_argument('-j', type=int, default=4); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); fit = json.load(open(a.fit)) if os.path.exists(a.fit) else {}; L = [l for l in script() if re.search(a.only, f"{l['sc']}_{l['k']} {l['who']} {l['tone']}")]
    with Pool(a.j) as p: r = p.map(_job, [(a.model, a.out, l, fit.get(f"{l['sc']}_{l['k']}", 1)) for l in L], 1)
    print(len(r), '句，新合成', sum(x[2] is not None for x in r), '共', round(sum(x[2] or 0 for x in r), 1), '秒')
