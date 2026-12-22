"""把 dub.py 合成的 wav 压成 mp3，写进 voice/*.js（双击打开网页时读不了外部音频文件，所以存成脚本）。
用法：python3 pack.py wav目录"""
import base64, json, os, re, subprocess, sys
from multiprocessing.pool import ThreadPool
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dub import script
from cast import CAST

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); D = sys.argv[1]
ch = {}      # 场次 → 回目
for f in ('scenes1', 'scenes2'):
    for m in re.finditer(r"scene\(\{ id: '(\w+)', ch: '([^']+)'", open(f'{ROOT}/js/{f}.js', encoding='utf8').read()): ch[m[1]] = m[2]
NAME = dict(序幕='4', 第四回='4', 第五回='5', 第六回='6', 第七回='7'); ECHO = {'变': .5, '高喊': .45, '咒': .3}


def one(l):
    k = f"{l['sc']}_{l['k']}"; a, sr = sf.read(f'{D}/{k}.wav'); mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/{k}.wav', '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
    w = sr // 20; e = np.sqrt([np.mean(a[max(0, i * w - w // 2):i * w + w // 2 + 1] ** 2) for i in range(len(a) // w + 1)]); e = np.clip((e / (np.percentile(e, 92) + 1e-9)) ** .8, 0, 1); env = ''.join(str(int(round(x * 9))) if x > .09 else '0' for x in e)
    return k, NAME[ch[l['sc']]], [round(len(a) / sr, 2), round(CAST[l['who']].get('wet', 0) * 4.5, 2), ECHO.get(l['tone'], 0), env], base64.b64encode(mp3).decode()


R = ThreadPool(4).map(one, script()); os.makedirs(f'{ROOT}/voice', exist_ok=True); files = sorted({r[1] for r in R}); HEAD = '/* 由 tools/dub 生成，勿手改 */\n'
open(f'{ROOT}/voice/index.js', 'w').write(HEAD + 'const DUB = {\n  files: ' + json.dumps(files) + ',\n  line: {      // 场_句: [秒数, 混响, 回声, 开口大小]\n' + ''.join(f"    {r[0]}: {json.dumps(r[2])},\n" for r in R) + '  },\n};\n')
for f in files: open(f'{ROOT}/voice/{f}.js', 'w').write(HEAD + 'Voice.add({\n' + ''.join(f"  {r[0]}: '{r[3]}',\n" for r in R if r[1] == f) + '});\n')
print(len(R), '句', round(sum(r[2][0] for r in R), 1), '秒，', {f: round(os.path.getsize(f'{ROOT}/voice/{f}.js') / 1e6, 2) for f in files}, 'MB')
