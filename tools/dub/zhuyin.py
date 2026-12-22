"""台本 → 读音。拼音转成 Kokoro 中文模型用的注音记号，并处理“一、不”和上声连读的变调。"""
import re
import jieba, logging
from pypinyin import pinyin, Style, load_phrases_dict

jieba.setLogLevel(logging.ERROR)
INI = dict(b='ㄅ', p='ㄆ', m='ㄇ', f='ㄈ', d='ㄉ', t='ㄊ', n='ㄋ', l='ㄌ', g='ㄍ', k='ㄎ', h='ㄏ', j='ㄐ', q='ㄑ', x='ㄒ', zh='ㄓ', ch='ㄔ', sh='ㄕ', r='ㄖ', z='ㄗ', c='ㄘ', s='ㄙ')
FIN = {'a': 'ㄚ', 'o': 'ㄛ', 'e': 'ㄜ', 'ie': 'ㄝ', 'ai': 'ㄞ', 'ei': 'ㄟ', 'ao': 'ㄠ', 'ou': 'ㄡ', 'an': 'ㄢ', 'en': 'ㄣ', 'ang': 'ㄤ', 'eng': 'ㄥ', 'er': 'ㄦ', 'i': 'ㄧ', 'u': 'ㄨ', 'v': 'ㄩ', 'ii': 'ㄭ', 'iii': '十',
       've': '月', 'ia': '压', 'ian': '言', 'iang': '阳', 'iao': '要', 'in': '阴', 'ing': '应', 'iong': '用', 'iou': '又', 'ong': '中', 'ua': '穵', 'uai': '外', 'uan': '万', 'uang': '王', 'uei': '为', 'uen': '文', 'ueng': '瓮', 'uo': '我', 'van': '元', 'vn': '云'}
YW = {'yi': 'i', 'ya': 'ia', 'ye': 'ie', 'yao': 'iao', 'you': 'iou', 'yan': 'ian', 'yin': 'in', 'yang': 'iang', 'ying': 'ing', 'yong': 'iong', 'yu': 'v', 'yue': 've', 'yuan': 'van', 'yun': 'vn',
      'wu': 'u', 'wa': 'ua', 'wo': 'uo', 'wai': 'uai', 'wei': 'uei', 'wan': 'uan', 'wen': 'uen', 'wang': 'uang', 'weng': 'ueng'}
PUNC = {'，': ',', '。': '.', '！': '!', '？': '?', '；': ';', '：': ':', '、': ',', '—': '—', '“': '“', '”': '”'}


def split(py):
    """'xian2' → ('ㄒ', '言', '2')"""
    s, t = py[:-1], py[-1]
    if s in YW: return '', FIN[YW[s]], t
    i = next((k for k in ('zh', 'ch', 'sh') if s.startswith(k)), s[0] if s[0] in INI else '')
    f = s[len(i):]
    if i in 'jqx' and i: f = {'u': 'v', 'ue': 've', 'uan': 'van', 'un': 'vn'}.get(f, f)
    f = {'iu': 'iou', 'ui': 'uei', 'un': 'uen', 'ue': 've'}.get(f, f)
    if f == 'i' and i in ('z', 'c', 's'): f = 'ii'
    if f == 'i' and i in ('zh', 'ch', 'sh', 'r'): f = 'iii'
    return INI.get(i, ''), FIN[f], t


def parse(text):
    """返回条目列表：('s', 字, 拼音, 重读, 拖长, 儿化) / ('/',) / ('p', 标点) / ('_',)"""
    out, words, cur = [], [], []
    for m in re.finditer(r'(\*?)([\u4e00-\u9fff])(?:\{([^}]*)\})?(~*)|([/_，。！？；：、“”—])', text):
        if m[5]:
            if cur: words.append(cur); cur = []
            words.append(m[5])
        else: cur.append([m[2], m[3], bool(m[1]), len(m[4])])
    if cur: words.append(cur)
    for w in words:
        if isinstance(w, str): out.append(('/',) if w == '/' else ('_',) if w == '_' else ('p', w)); continue
        ps = [p[0] for p in pinyin(''.join(c[0] for c in w), style=Style.TONE3, neutral_tone_with_five=True)]
        for (c, fix, emph, lon), p in zip(w, ps):
            if fix == 'R': k = out[-1]; out[-1] = (*k[:5], True); continue
            out.append(('s', c, fix or p, emph, lon, False, bool(fix)))
    return sandhi([k if len(k) != 7 else k for k in out])


def sandhi(x):
    s = [i for i, k in enumerate(x) if k[0] == 's']; x = [list(k) for k in x]
    def linked(a, b): return all(x[j][0] == '/' or (x[j][0] == 'p' and x[j][1] in '“”') for j in range(a + 1, b))
    for n, i in enumerate(s):
        nx = s[n + 1] if n + 1 < len(s) and linked(i, s[n + 1]) else None
        if x[i][1] == '一' and not (len(x[i]) > 6 and x[i][6]) and x[i][2][-1] in '14' and nx is not None: x[i][2] = 'yi2' if x[nx][2][-1] == '4' or x[nx][1] == '个' else 'yi4'
        if x[i][1] == '不' and not (len(x[i]) > 6 and x[i][6]) and nx is not None: x[i][2] = 'bu2' if x[nx][2][-1] == '4' else 'bu4'
    # 上声连读：从后往前，两个三声相连时前一个读二声；三连以上按词分开
    run = []
    def flush():
        if len(run) > 1:
            for a, b in zip(run, run[1:]):
                same = not any(x[j][0] == '/' for j in range(a + 1, b))
                if same or len(run) == 2 or run.index(a) % 2 == 0 or run.index(b) == len(run) - 1: x[a][2] = x[a][2][:-1] + '2'
        run.clear()
    for n, i in enumerate(s):
        if x[i][2][-1] == '3' and (not run or linked(run[-1], i)): run.append(i)
        else:
            flush()
            if x[i][2][-1] == '3': run.append(i)
    flush()
    return [tuple(k) for k in x]


def readable(x):
    return ''.join((k[2] + ('r' if k[5] else '') + ('~' * k[4]) + ' ') if k[0] == 's' else '/ ' if k[0] == '/' else '_ ' if k[0] == '_' else k[1] + ' ' for k in x)


load_phrases_dict({'解数': [['xiè'], ['shù']], '未入流': [['wèi'], ['rù'], ['liú']]})
