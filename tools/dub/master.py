"""后期：修剪首尾 → 收短过长的停顿 → 身量、均衡 → 合拍 → 压缩与响度。
用法：python3 master.py 录音目录 成品目录 [--only 正则]。读 录音目录/选用.json {场_句: 录音文件}，写成品 场_句.wav 和 .json（时长）。"""
import argparse, json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, lfilter, resample_poly, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cast import CAST, LOUD
from script import script
SR = 24000


def rms(a, n=480): return np.sqrt(np.convolve(a ** 2, np.ones(n) / n, 'same') + 1e-12)


def trim(a, head=.03, tail=.14):
    r = rms(a); on = np.where(r > max(r.max() * .012, .0022))[0]; a = a[max(0, on[0] - int(head * SR)):min(len(a), on[-1] + int(tail * SR))].copy()
    n = int(.012 * SR); a[:n] *= np.linspace(0, 1, n); m = min(len(a) // 4, int(.09 * SR)); a[-m:] *= np.linspace(1, 0, m) ** 1.5; return a


def pauses(a, keep, th=.05):
    """停顿超过 keep 秒的，留下前后、剪掉中间"""
    r = rms(a); q = r <= np.percentile(r, 95) * th; out = []; i = last = 0; n = len(a); f = int(.02 * SR)
    while i < n:
        j = i
        while j < n and q[j]: j += 1
        k = j - i - int(keep * SR)
        if k > f and i > 0 and j < n:
            m = i + int(.6 * (j - i - k)); x = a[last:m + f].copy(); x[-f:] = x[-f:] * np.linspace(1, 0, f) + a[m + k:m + k + f] * np.linspace(0, 1, f); out.append(x); last = m + k + f
        i = max(j, i + 1)
    return np.concatenate(out + [a[last:]])


def shelf(a, f, g, kind): return a + (10 ** (g / 20) - 1) * sosfilt(butter(1, f, kind, fs=SR, output='sos'), a) if g else a


def peak(a, f, g, q=.9):
    if not g: return a
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / q; c0 = 1 + al / A; return lfilter(np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]) / c0, np.array([1 + al / A, -2 * np.cos(w), 1 - al / A]) / c0, a)


def tempo(a, f):
    if abs(f - 1) < .012: return a
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={f:.4f}', '-f', 'f32le', '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(float)


def prolong(a, sec, hold=.075):
    """只有一个字的喊声（“变！”）太短时，字头不动，把后面拉长到 sec 秒"""
    d = len(a) / SR
    if d >= sec: return a
    import parselmouth
    from parselmouth.praat import call
    m = call(parselmouth.Sound(a, SR), 'To Manipulation', .005, 150, 750); t = call('Create DurationTier', 'd', 0, d); k = (sec - hold) / (d - hold)
    for x, y in ((0, 1), (hold, 1), (hold + .01, k), (d, k)): call(t, 'Add point', x, y)
    call([m, t], 'Replace duration tier'); return call(m, 'Get resynthesis (overlap-add)').values[0]


def size(a, k): return a if k == 1 else tempo(resample_poly(a, 100, int(round(100 * k))), 1 / k)      # 身量：音高与共鸣一起升降，时长不变


def crowd(a):
    """齐声：轻轻叠上嗓音略高、略低、稍稍错开的自己；再重就听不清字了"""
    out = a.copy()
    for k, d, g in ((1.05, .018, .35), (.95, .027, .35)): b = np.concatenate([np.zeros(int(d * SR)), size(a, k)])[:len(a)]; out += g * np.pad(b, (0, len(a) - len(b)))
    return out


def loud(a):
    k = sosfilt(butter(2, 60, 'high', fs=SR, output='sos'), shelf(a, 1700, 4, 'high')); w = 1920; e = np.array([np.mean(k[i:i + w] ** 2) for i in range(0, max(1, len(k) - w), w // 4)]) + 1e-12; return 10 * np.log10(e[e > e.max() * 10 ** -2.2].mean()) - .7


def comp(a, th=-22, ratio=2.2):      # 慢压缩：轻声处托起来，喊声处收一收
    g = np.minimum(0, (th - 20 * np.log10(rms(a, 960) + 1e-6)) * (1 - 1 / ratio)); h = np.hanning(2400); return a * 10 ** (np.convolve(g, h / h.sum(), 'same') / 20)


def limit(a, top=.89):
    g = np.abs(a)
    if g.max() > top: w = int(.004 * SR); h = np.hanning(2 * w); g = np.convolve(np.maximum.reduce([np.roll(g, s) for s in range(-w, w + 1, 8)]), h / h.sum(), 'same'); a = a * np.minimum(1, top / np.maximum(g, 1e-9))
    return np.clip(a, -.97, .97)


def master(a, c, gain=0, fit=1, keep=.42, least=0):
    a = prolong(pauses(trim(a.astype(float)), keep), least); a = sosfilt(butter(2, c.get('hp', 65), 'high', fs=SR, output='sos'), a); a = size(a, c.get('up', 1)); a = shelf(a, 260, c.get('body', 0), 'low'); a = peak(a, 2900, c.get('eq', 0)); a = shelf(a, 6500, 1, 'high')
    if c.get('crowd'): a = crowd(a)
    a = tempo(a, fit); a = comp(a * 10 ** ((-19 - loud(a)) / 20)); a = a * 10 ** ((-19 + gain - loud(a)) / 20); return trim(limit(a)).astype(np.float32)


if __name__ == '__main__':
    import soundfile as sf
    p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('out'); p.add_argument('--only', default='.'); o = p.parse_args(); os.makedirs(o.out, exist_ok=True); pick = json.load(open(o.src + '/选用.json')); fit = json.load(open(HERE + '/语速.json')) if os.path.exists(HERE + '/语速.json') else {}; n = 0
    for l in script():
        if not re.search(o.only, f"{l['id']} {l['who']} {l['tone']}"): continue
        f = fit.get(l['id'], 1); key = f"{pick[l['id']]} {f} {CAST[l['who']]} {LOUD.get(l['tone'], 0)}"; j = f"{o.out}/{l['id']}.json"
        if os.path.exists(j) and json.load(open(j)).get('key') == key: continue
        w, sr = sf.read(f"{o.src}/{pick[l['id']]}"); assert sr == SR; w = master(w, CAST[l['who']], LOUD.get(l['tone'], 0), f, .7 if l['tone'] in ('诗', '醉', '慈', '悲') else .45, .7 if l['tone'] == '变' else 0); sf.write(f"{o.out}/{l['id']}.wav", w, SR); json.dump(dict(key=key, sec=round(len(w) / SR, 3), fit=f), open(j, 'w'), ensure_ascii=False); n += 1
    print('后期', n, '句')
