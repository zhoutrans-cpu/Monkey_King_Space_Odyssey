"""把 Kokoro 模型拆成三段：定时长、定音高、出波形。拆开后才能在中间改每个字的长短和音高。
用法：python3 prepare.py kokoro-multi-lang-v1_1目录 输出目录（需要 pip install onnx）"""
import os, shutil, sys
import onnx
import onnx.helper as h

src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); m = onnx.load(f'{src}/model.onnx'); g = m.graph
D, F, N, Q = 'onnx::Shape_3411', '/F0_proj/Conv_output_0', '/N_proj/Conv_output_0', '/Div_output_0'      # 时长（取整后）、音高、力度、时长（取整前）
info = {'tokens': (7, [1, 't']), 'style': (1, [1, 256]), 'speed': (1, [1]), D: (7, ['t']), F: (1, [1, 1, 'f']), N: (1, [1, 1, 'f']), Q: (1, [1, 't']), 'audio': (1, ['a'])}
prod = {o: n for n in g.node for o in n.output}; ini = {i.name: i for i in g.initializer}; order = {id(n): k for k, n in enumerate(g.node)}


def cut(name, I, O):
    seen, st, need, keep = set(), list(O), set(), {}
    while st:
        x = st.pop()
        if x in seen or not x: continue
        seen.add(x)
        if x in I: continue
        if x in ini: need.add(x); continue
        n = prod[x]; keep[id(n)] = n; st += list(n.input)
        for a in n.attribute:      # 子图里引用的外部量
            for sg in ([a.g] if a.type == 5 else list(a.graphs) if a.type == 10 else []):
                for q in sg.node: st += [i for i in q.input if i in prod or i in ini or i in I]
    ns = sorted(keep.values(), key=lambda n: order[id(n)]); G = h.make_graph(ns, name, [h.make_tensor_value_info(i, *info[i]) for i in I if i in seen], [h.make_tensor_value_info(o, *info[o]) for o in O], [ini[i] for i in need])
    x = h.make_model(G, opset_imports=m.opset_import); x.ir_version = m.ir_version; onnx.save(x, f'{out}/{name}.onnx')


cut('m1', ['tokens', 'style', 'speed'], [Q]); cut('m2', ['tokens', 'style', D], [F, N]); cut('m3', ['tokens', 'style', D, F, N], ['audio'])
for f in ('tokens.txt', 'voices.bin'): shutil.copy(f'{src}/{f}', out)
open(f'{out}/names.txt', 'w').write({p.key: p.value for p in m.metadata_props}['speaker_names']); print('完成', os.listdir(out))
