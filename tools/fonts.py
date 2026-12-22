"""把页面实际用到的字从开源字体中抽取为子集。改动台词后重新运行：
   python3 tools/fonts.py MaShanZheng-Regular.ttf NotoSerifSC.ttf   （需 pip install fonttools brotli）"""
import sys, glob, re
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
txt = ''.join(open(f, encoding='utf8').read() for f in glob.glob('js/*.js') + ['index.html'])
chars = sorted(set(re.sub(r'\s', '', txt)) | set(map(chr, range(32, 127))) | set('，。、；：？！“”‘’—…《》（）　'))
for src, out, wght in ((sys.argv[1], 'fonts/mashan.woff2', None), (sys.argv[2], 'fonts/song.woff2', 600)):
    f = TTFont(src); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.name_IDs = ['*']
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f)
    if wght: f = instancer.instantiateVariableFont(f, {'wght': wght})
    f.flavor = 'woff2'; f.save(out); missing = [c for c in chars if ord(c) > 0x2fff and ord(c) not in f.getBestCmap()]
    print(out, len(chars), '缺字:', ''.join(missing))
