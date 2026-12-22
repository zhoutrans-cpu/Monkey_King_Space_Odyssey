"""Qwen3-TTS（1.7B VoiceDesign，Apache 2.0）在普通 CPU 上的成批生成。权重与算法都是官方的，只是换了跑法：
Engine 文字 → 编码。同一提示只预填一次，三十来路同时生成，哪一路说完就换下一条顶上；半精度打包权重，结果与官方逐帧一致。
Decoder 编码 → 声音。卷积部分按原权重搭成 OpenVINO 图。"""
import time, warnings
from concurrent.futures import ThreadPoolExecutor
warnings.filterwarnings('ignore')
import numpy as np, torch, torch.nn.functional as F
torch.set_grad_enabled(False)
LIN = torch.ops.quantized.linear_dynamic_fp16; PACK = torch.ops.quantized.linear_prepack_fp16


class Tower:
    """一摞变换器层，自带定长缓存"""
    def __init__(self, layers, norm, theta=1e6, hd=128, kv=8):
        self.hd, self.kv = hd, kv; self.inv = 1 / (theta ** (torch.arange(0, hd, 2).float() / hd)); q = layers[0].self_attn.q_proj.weight.shape; self.D = q[1]; self.nq = q[0] // hd; rd, rh = self.D ** .5, hd ** .5; self.nw = norm.weight.data * rd

        def fuse(l):
            a, m = l.self_attn, l.mlp; w = lambda *x: PACK(torch.cat([y.weight.data for y in x]), None)
            r = (l.input_layernorm.weight.data * rd, w(a.q_proj, a.k_proj, a.v_proj), a.q_norm.weight.data * rh, a.k_norm.weight.data * rh, w(a.o_proj), l.post_attention_layernorm.weight.data * rd, w(m.gate_proj, m.up_proj), w(m.down_proj))
            for x in (a.q_proj, a.k_proj, a.v_proj, a.o_proj, m.gate_proj, m.up_proj, m.down_proj): x.weight = None
            return r
        with ThreadPoolExecutor(4) as p: self.L = list(p.map(fuse, layers))

    def alloc(self, B, T): return [[torch.zeros(B, self.kv, T, self.hd) for _ in self.L] for _ in 'kv']

    def __call__(self, x, pos, C, t0, mask=None, a0=0):      # 写入 C[..., t0:t0+n]，只看 a0 之后
        B, n, D = x.shape; hd, kv, nq = self.hd, self.kv, self.nq; g = nq // kv; t1 = t0 + n; a = pos[:, :, None].float() * self.inv; c, s = a.cos()[:, :, None], a.sin()[:, :, None]
        norm = lambda y, w: y * (w / (torch.linalg.vector_norm(y, dim=-1, keepdim=True) + 1e-9))
        def rot(v): p, q = v[..., :hd // 2], v[..., hd // 2:]; return torch.cat([p * c - q * s, q * c + p * s], -1)
        m = None if mask is None else (mask if n == 1 else mask.repeat_interleave(g, 2))
        for i, (n1, qkv, qn, kn, wo, n2, gu, dn) in enumerate(self.L):
            q, k, v = LIN(norm(x, n1), qkv).split([nq * hd, kv * hd, kv * hd], -1); K, V = C[0][i], C[1][i]
            q = rot(norm(q.reshape(B, n, nq, hd), qn)); K[:, :, t0:t1] = rot(norm(k.reshape(B, n, kv, hd), kn)).transpose(1, 2); V[:, :, t0:t1] = v.reshape(B, n, kv, hd).transpose(1, 2)
            o = F.scaled_dot_product_attention(q.view(B, n, kv, g, hd).permute(0, 2, 1, 3, 4).reshape(B, kv, n * g, hd), K[:, :, a0:t1], V[:, :, a0:t1], attn_mask=m).view(B, kv, n, g, hd).permute(0, 2, 1, 3, 4).reshape(B, n, -1)
            x = x + LIN(o, wo); p, q = LIN(norm(x, n2), gu).chunk(2, -1); x = x + LIN(F.silu(p, inplace=True).mul_(q), dn)
        return norm(x, self.nw)


def sample(lg, T, k): v, i = lg.topk(k, -1); return i.gather(-1, torch.multinomial((v / T).softmax(-1), 1))[:, 0]


class Engine:
    def __init__(self, path, threads=4):
        from qwen_tts import Qwen3TTSModel
        torch.set_num_threads(threads); torch.backends.quantized.engine = 'x86'
        self.w = Qwen3TTSModel.from_pretrained(path, device_map='cpu', dtype=torch.float32, attn_implementation='sdpa'); m = self.w.model; self.tk = tk = m.talker; self.cf = c = m.config; self.tc = c.talker_config; P = tk.code_predictor
        self.T = Tower(tk.model.layers, tk.model.norm); self.Q = Tower(P.model.layers, P.model.norm)
        self.te = lambda ids: tk.text_projection(tk.get_text_embeddings()(ids)); self.ce = tk.get_input_embeddings(); self.pe = P.get_input_embeddings()
        self.head = PACK(tk.codec_head.weight.data[:self.tc.vocab_size], None); self.lh = [PACK(l.weight.data, None) for l in P.lm_head]; r = P.small_to_mtp_projection; pr = PACK(r.weight.data, r.bias.data) if isinstance(r, torch.nn.Linear) else None; self.pr = (lambda y: LIN(y, pr)) if pr is not None else (lambda y: y)
        self.bos, self.eos, self.pad = self.te(torch.tensor([[c.tts_bos_token_id, c.tts_eos_token_id, c.tts_pad_token_id]])).chunk(3, 1)
        self.E = self.tc.codec_eos_token_id; self.ban = torch.ones(self.tc.vocab_size, dtype=torch.bool); self.ban[:self.tc.vocab_size - 1024] = False; self.ban[self.E] = False

    def prompt(self, text, instruct=None, ref=None):
        """ref=(参考句文字, 编码)：当作同一口气已说完的前半段，后半段自然是同一副嗓子"""
        tc = self.tc; tok = lambda x: self.w._tokenize_texts([x])[0]; I = torch.tensor; out = [self.te(tok(self.w._build_instruct_text(instruct)))] if instruct else []
        ids = tok(self.w._build_assistant_text((ref[0] if ref else '') + text)); out.append(self.te(ids[:, :3]))
        out.append(torch.cat([self.pad.expand(-1, 4, -1), self.bos], 1) + self.ce(I([[tc.codec_think_id, tc.codec_think_bos_id, tc.codec_language_id['chinese'], tc.codec_think_eos_id, tc.codec_pad_id]])))
        out.append(torch.cat([self.te(ids[:, 3:-5]), self.eos], 1) + self.ce(I([[tc.codec_pad_id]]))); out.append(self.pad + self.ce(I([[tc.codec_bos_id]])))
        if ref: c = torch.as_tensor(np.asarray(ref[1], np.int64)); out.append((self.ce(c[:, 0]) + sum(self.pe[i - 1](c[:, i]) for i in range(1, 16)))[None] + self.pad)
        return torch.cat(out, 1)

    def gen(self, jobs, done, B=32, k=50, rp=1.05):
        """jobs: [dict(p=提示, n=遍数, maxf=最多帧数, T=温度)]；每完成一条调用 done(第几个, 第几遍, 编码, 有没有自然收尾)"""
        todo = [(j, r) for j, x in enumerate(jobs) for r in range(x['n'])]; B = min(B, len(todo)); t = max(x['p'].shape[1] for x in jobs); mf = max(x['maxf'] for x in jobs); cap = t + mf + 102; C = self.T.alloc(B, cap); Cq = self.Q.alloc(B, 17); nl = len(self.T.L)
        ok = torch.zeros(B, cap, dtype=torch.bool); H = torch.zeros(B, 1, self.T.D); pos = torch.zeros(B, 1).long(); seen = torch.zeros(B, self.tc.vocab_size, dtype=torch.bool); buf = torch.zeros(B, mf, 16).long(); Tt = torch.ones(B, 1); who, cnt, st = [None] * B, [0] * B, [0] * B; pre = (None,) * 4
        tri = torch.ones(2, 2, dtype=torch.bool).tril()[None, None]; q01 = torch.arange(2)[None].expand(B, -1); qq = [torch.full((B, 1), i + 2) for i in range(15)]; ar = torch.arange(B); left = len(todo)
        while left:
            for b in range(B):      # 空出来的位置换下一条
                if who[b] is not None or not todo: continue
                j, r = todo.pop(0)
                if pre[0] != j: p = jobs[j]['p']; L = p.shape[1]; c1 = self.T.alloc(1, L); pre = (j, c1, self.T(p, torch.arange(L)[None], c1, 0, torch.ones(L, L, dtype=torch.bool).tril()[None, None])[:, -1:], L)
                _, c1, h, L = pre
                for a in (0, 1):
                    for i in range(nl): C[a][i][b, :, t - L:t] = c1[a][i][0]
                ok[b] = False; ok[b, t - L:] = True; H[b] = h[0]; pos[b] = L; seen[b] = False; who[b] = (j, r); cnt[b] = 0; st[b] = t - L; Tt[b] = jobs[j].get('T', .9)
            lg = LIN(H, self.head)[:, 0]; lg = torch.where(seen, torch.where(lg < 0, lg * rp, lg / rp), lg); lg.masked_fill_(self.ban, -1e9)
            for b in range(B):
                if who[b] is None or cnt[b] < 2: lg[b, self.E] = -1e9
            c = sample(lg, Tt, k)
            for b in range(B):
                if who[b] is not None and (c[b] == self.E or cnt[b] >= jobs[who[b][0]]['maxf']): done(*who[b], buf[b, :cnt[b]].numpy().astype(np.int16), bool(c[b] == self.E)); who[b] = None; left -= 1
            if not left: break
            seen[ar, c] = True; c = c.clamp(max=2047); e = self.ce(c)[:, None]; y = self.Q(self.pr(torch.cat([H, e], 1)), q01, Cq, 0, tri)[:, -1]; cs = [c]; tot = e      # 一帧十六层：首层来自主干，其余由小模型逐层补齐
            for i in range(15):
                ci = sample(LIN(y, self.lh[i]), Tt, k); cs.append(ci); ei = self.pe[i](ci)[:, None]; tot = tot + ei
                if i < 14: y = self.Q(self.pr(ei), qq[i], Cq, i + 2)[:, -1]
            cs = torch.stack(cs, 1); live = [b for b in range(B) if who[b] is not None]
            for b in live: buf[b, cnt[b]] = cs[b]; cnt[b] += 1
            if t + 1 >= cap:      # 缓存到头：整体左移
                sh = min(st[b] for b in live)
                for a in (0, 1):
                    for i in range(nl): C[a][i][:, :, :t - sh] = C[a][i][:, :, sh:t].clone()
                ok[:, :t - sh] = ok[:, sh:t].clone(); ok[:, t - sh:] = True; st = [max(0, x - sh) for x in st]; t -= sh
            a0 = min(st[b] for b in live); H = self.T(tot + self.pad, pos, C, t, ok[:, None, None, a0:t + 1], a0); pos = pos + 1; t += 1


class Decoder:
    def __init__(self, path, threads=4):
        import openvino as ov, openvino.opset13 as O
        from qwen_tts import Qwen3TTSTokenizer
        torch.set_num_threads(threads); self.d = d = Qwen3TTSTokenizer.from_pretrained(path + '/speech_tokenizer', device_map='cpu', dtype=torch.float32, attn_implementation='eager').model.decoder.eval()
        C = lambda t: O.constant(t.detach().numpy().astype(np.float32)); ints = lambda *v: O.constant(np.array(v, np.int64))

        def conv(x, m):
            c = m.conv; w = c.weight.data; p = [(c.kernel_size[0] - 1) * c.dilation[0]]; y = O.convolution(x, C(w), [1], p, [0], [c.dilation[0]]) if c.groups == 1 else O.group_convolution(x, C(w[:, None]), [1], p, [0], [c.dilation[0]]); return O.add(y, C(c.bias.data[None, :, None]))
        def up(x, m): c = m.conv; return O.add(O.convolution_backprop_data(x, C(c.weight.data), [c.stride[0]], pads_begin=[0], pads_end=[m.right_pad]), C(c.bias.data[None, :, None]))
        def snake(x, m): a = torch.exp(m.alpha.data)[None, :, None]; b = 1 / (torch.exp(m.beta.data) + 1e-9)[None, :, None]; q = O.sin(O.multiply(x, C(a))); return O.add(x, O.multiply(O.multiply(q, q), C(b)))
        def block(x, m):
            h = O.mvn(O.transpose(conv(x, m.dwconv), ints(0, 2, 1)), ints(-1), True, 1e-6, 'inside_sqrt'); h = O.add(O.multiply(h, C(m.norm.weight.data)), C(m.norm.bias.data))
            h = O.gelu(O.add(O.matmul(h, C(m.pwconv1.weight.data), False, True), C(m.pwconv1.bias.data)), 'erf'); h = O.add(O.matmul(h, C(m.pwconv2.weight.data), False, True), C(m.pwconv2.bias.data)); return O.add(x, O.transpose(O.multiply(h, C(m.gamma.data)), ints(0, 2, 1)))
        x = inp = O.parameter([1, 1024, -1], np.float32)
        for t, n in d.upsample: x = block(up(x, t), n)
        x = conv(x, d.decoder[0])
        for b in d.decoder[1:-2]:
            x = up(snake(x, b.block[0]), b.block[1])
            for r in b.block[2:]: x = O.add(x, conv(snake(conv(snake(x, r.act1), r.conv1), r.act2), r.conv2))
        x = O.clamp(conv(snake(x, d.decoder[-2]), d.decoder[-1]), -1.0, 1.0); self.model = ov.Model([x], [inp]); self.q = ov.Core().compile_model(self.model, 'CPU', {'INFERENCE_NUM_THREADS': threads, 'INFERENCE_PRECISION_HINT': 'f32'})

    def wav(self, codes, ref=None):
        """codes (帧数, 16)；ref 是接在前面的参考句，只用来铺垫，不出声"""
        c = np.asarray(codes, np.int64); n = 0
        if ref is not None: r = np.asarray(ref, np.int64)[-25:]; n = len(r); c = np.concatenate([r, c])
        h = self.d.pre_conv(self.d.quantizer.decode(torch.from_numpy(c.T[None]))).transpose(1, 2); h = self.d.pre_transformer(inputs_embeds=h).last_hidden_state.transpose(1, 2); return self.q(h.numpy())[0][0, 0, n * 1920:].copy()
