"""录音：按台本给每句录几条。
用法：python3 record.py 模型目录 录音目录 [--only 正则] [--n 3] [--seed 1]      正则匹配“场_句 人物 语气”
换嗓子：python3 record.py 模型目录 录音目录 --cast 悟空 --n 16      按 cast.py 里的描述试音，得到 试音_悟空_0.wav……
        python3 record.py 模型目录 录音目录 --adopt 试音_悟空_3      选定这一条作底子，写进 嗓音.json
        python3 record.py 模型目录 录音目录 --adopt rulai_1_2 --as 悟空·怒      拿录好的一句作某种情绪的底子（见 cast.py 的 MOOD）"""
import argparse, base64, glob, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cast import CAST, MOOD
from script import script
VOICE = HERE + '/嗓音.json'
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('out'); p.add_argument('--only', default='.'); p.add_argument('--n', type=int, default=3); p.add_argument('--seed', type=int, default=1); p.add_argument('--cast'); p.add_argument('--adopt'); p.add_argument('--as', dest='name'); o = p.parse_args(); os.makedirs(o.out, exist_ok=True)
voice = json.load(open(VOICE, encoding='utf8')) if os.path.exists(VOICE) else {}      # {名字: [文字, 编码]}
if o.adopt:
    line = o.adopt.rsplit('_', 1)[0]; who = line[3:] if line.startswith('试音_') else None; text = CAST[who]['t'] if who else next(l['say'] for l in script() if l['id'] == line)
    voice[o.name or who] = [text, base64.b64encode(np.load(f'{o.out}/{o.adopt}.npy').astype(np.int16).tobytes()).decode()]; json.dump(voice, open(VOICE, 'w', encoding='utf8'), ensure_ascii=False, indent=0); sys.exit()

import soundfile as sf, torch
from qwen import Decoder, Engine


def ref(who, tone):
    """同一副嗓子有几条不同情绪的底子时，按语气挑"""
    k = next((f'{who}·{m}' for m, ts in MOOD.get(who, {}).items() if tone in ts.split() and f'{who}·{m}' in voice), who); return voice[k][0], np.frombuffer(base64.b64decode(voice[k][1]), np.int16).reshape(-1, 16)


beat = json.load(open(HERE + '/节拍.json')); jobs = []
if o.cast: jobs = [dict(id=f'试音_{o.cast}', text=CAST[o.cast]['t'], act=CAST[o.cast]['v'], ref=None, maxf=150)]
else:
    for l in script():
        if not re.search(o.only, f"{l['id']} {l['who']} {l['tone']}"): continue
        b = beat[l['sc']]; room = (b['t'][l['k'] + 1] if l['k'] + 1 < len(b['t']) else b['dur'] - .2) - b['t'][l['k']] - .3; need = len(re.findall('[\u4e00-\u9fff]', l['say'])) / room      # 画面给的时间里每秒要说几个字
        jobs.append(dict(id=l['id'], text=l['say'], act=CAST[l['who']]['v'] + '此刻' + l['act'] + ('语速较快。' if need >= 3.75 else '语速适中。' if need >= 3 else '语速从容舒展，一字一顿。' if l['tone'] == '诗' else ''), ref=ref(l['who'], l['tone']), maxf=int(min(230, 12.5 * max(2.4, min(room * 1.45 + .8, len(l['say']) / 2 + 2))))))
jobs.sort(key=lambda x: -x['maxf']); print(len(jobs), '句 ×', o.n); e = Engine(o.model); torch.manual_seed(o.seed); base = {j['id']: len(glob.glob(f"{o.out}/{j['id']}_*.npy")) for j in jobs}      # 接着已有的编号往下录


def done(i, r, codes, ended):
    f = f"{o.out}/{jobs[i]['id']}_{base[jobs[i]['id']] + r}.npy"; np.save(f, codes); print('录完' if ended else '没收住', os.path.basename(f)[:-4], round(len(codes) * .08, 1), '秒', flush=True)


e.gen([dict(p=e.prompt(j['text'], j['act'], j['ref']), n=o.n, maxf=j['maxf']) for j in jobs], done); del e; d = Decoder(o.model); R = {j['id']: j['ref'] for j in jobs}
for f in sorted(glob.glob(o.out + '/*.npy')):
    w, i = f[:-4] + '.wav', os.path.basename(f).rsplit('_', 1)[0]
    if not os.path.exists(w) and i in R: sf.write(w, d.wav(np.load(f), R[i] and R[i][1]), 24000)
