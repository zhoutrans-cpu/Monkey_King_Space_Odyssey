"""读台本。每行：人物|语气|怎么演|台词。返回 [{sc 场, k 第几句, who, tone, act, txt 字幕原文, say 念出来的字}]"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))


def script(path=HERE + '/台本.txt'):
    out = []; sc = None; k = 0
    for x in open(path, encoding='utf8'):
        x = x.rstrip('\n')
        if not x or x[0] == '#': continue
        if x.startswith('=='): sc = x[2:].strip(); k = 0; continue
        who, tone, act, t = x.split('|'); laugh = re.match(r'\{(.*?)\}', t); body = t[laugh.end():] if laugh else t
        out.append(dict(sc=sc, k=k, id=f'{sc}_{k}', who=who, tone=tone, act=act, txt=re.sub(r'\{.*?\}', '', body), say=(laugh[1] if laugh else '') + re.sub(r'(.)\{(.)\}', r'\2', body))); k += 1
    return out


if __name__ == '__main__':
    from collections import Counter
    L = script(); print(len(L), '句', Counter(l['who'] for l in L).most_common())
