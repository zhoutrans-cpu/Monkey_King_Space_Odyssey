"""选条：听写、比嗓音、量长短，给每条录音打分，每句挑最好的一条，写 录音目录/选用.json。
用法：python3 choose.py 录音目录 评分模型目录 [--only 正则]。人耳另有主意时，直接改 选用.json。
评分模型目录里要有：model.int8.onnx 和 tokens.txt（SenseVoice）、cam.onnx（CAM++ 声纹），出处见 README。"""
import argparse, glob, json, os, re, sys
from multiprocessing import Pool
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from script import script
from master import SR, pauses, rms, trim
HOT = set('怒 喝 稚喝 高喊 变 咒 大笑 报 狠 痛 惊 壮 慌'.split()); COOL = set('悲 缓 沉 慈 老 窘 怯 答 窃喜 冷 宣'.split()); LAUGH = '[^\u4e00-\u9fff]|[哈嘿嘻呵]'
han = lambda t: re.sub(LAUGH, '', t)


def init(d):
    global asr, spk
    import sherpa_onnx as so
    asr = so.OfflineRecognizer.from_sense_voice(model=d + '/model.int8.onnx', tokens=d + '/tokens.txt', language='zh', use_itn=False, num_threads=1); spk = so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=d + '/cam.onnx', num_threads=1))


def dist(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = d[:]; d[0] = i
        for j, y in enumerate(b, 1): d[j] = min(q[j] + 1, d[j - 1] + 1, q[j - 1] + (x != y))
    return d[-1]


def hear(a):
    import soundfile as sf
    from pypinyin import lazy_pinyin
    from scipy.signal import resample_poly
    f, say = a; w, _ = sf.read(f, dtype='float32')
    if len(w) < .6 * SR or np.abs(w).max() < .02: return None
    w = trim(w.astype(float)); x = resample_poly(w, 2, 3).astype(np.float32); s = asr.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(3200, np.float32), x, np.zeros(4800, np.float32)])); asr.decode_stream(s); t = s.result
    v = spk.create_stream(); v.accept_waveform(16000, x); v.input_finished(); e = np.array(spk.compute(v)); want, got = lazy_pinyin(han(say)), lazy_pinyin(han(t.text)); z = np.fft.rfft(w * np.hanning(len(w))); fr = np.fft.rfftfreq(len(w), 1 / SR); P = np.abs(z) ** 2
    return dict(f=os.path.basename(f), err=dist(want, got) / max(1, len(want)), heard=t.text, emo=t.emotion.strip('<|>'), sec=len(pauses(w, .45)) / SR, e=e / np.linalg.norm(e), tilt=float(np.log2(P[(fr > 1500) & (fr < 5000)].sum() / P[(fr > 80) & (fr < 700)].sum())))      # tilt 越大越用力


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('models'); p.add_argument('--only', default='.'); o = p.parse_args(); L = script(); beat = json.load(open(HERE + '/节拍.json')); F = {l['id']: sorted(glob.glob(f"{o.src}/{l['id']}_*.wav")) for l in L}; todo = [(f, l['say']) for l in L if re.search(o.only, f"{l['id']} {l['who']} {l['tone']}") for f in F[l['id']]]
    with Pool(4, init, (o.models,)) as pool: R = {r['f']: r for r in pool.imap_unordered(hear, todo) if r}
    mean = {}      # 每个角色的平均声纹：谁跑了嗓子一比便知
    for l in L: mean.setdefault(l['who'], []).extend(R[os.path.basename(f)]['e'] for f in F[l['id']] if os.path.basename(f) in R)
    mean = {k: np.mean(v, 0) / np.linalg.norm(np.mean(v, 0)) for k, v in mean.items() if v}; out = o.src + '/选用.json'; pick = json.load(open(out)) if os.path.exists(out) else {}
    for l in L:
        C = [R[os.path.basename(f)] for f in F[l['id']] if os.path.basename(f) in R]
        if not C: continue
        b = beat[l['sc']]; room = (b['t'][l['k'] + 1] if l['k'] + 1 < len(b['t']) else b['dur'] - .2) - b['t'][l['k']] - .3; tm, ts = np.mean([c['tilt'] for c in C]), np.std([c['tilt'] for c in C]) + .1; hot = 1 if l['tone'] in HOT else -1 if l['tone'] in COOL else 0
        for c in C: c['like'] = float(c['e'] @ mean[l['who']]); c['g'] = -2.2 * c['err'] - .8 * max(0, .75 - c['like']) - .55 * max(0, c['sec'] / room - 1) - .25 * max(0, .55 - c['sec'] / room) + .06 * hot * (c['tilt'] - tm) / ts + .05 * (c['emo'] in (('ANGRY', 'SURPRISED', 'HAPPY') if hot > 0 else ('NEUTRAL', 'SAD', 'FEARFUL') if hot < 0 else ()))
        c = max(C, key=lambda c: c['g']); pick[l['id']] = c['f']
        if c['err'] > .08 or c['like'] < .6 or c['sec'] > room * 1.4: print(f"宜重录 {l['id']} {l['who']} 错 {c['err']:.2f} 像 {c['like']:.2f} 长 {c['sec']:.1f}/{room:.1f} 秒\n   念 {l['say']}\n   听 {c['heard']}")
    json.dump(pick, open(out, 'w'), ensure_ascii=False, indent=0); print('选定', len(pick), '句')
