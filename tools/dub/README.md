# 配音

`台本.txt` 是配音用的台词，每行写明人物、语气和念法；`cast.py` 定每个角色的嗓音和每种语气的演法；其余是工具。
语音由 [Kokoro-82M v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh)（Apache 2.0）合成。模型本身语气平直，所以 `dub.py` 把它拆成三段，在中间按语气改写每个字的长短和音高，再做共鸣、均衡和响度。

## 准备（只做一次）

```bash
pip install onnx onnxruntime numpy scipy soundfile pypinyin jieba      # 另需 ffmpeg 和 node
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2
tar xf kokoro-multi-lang-v1_1.tar.bz2
python3 prepare.py kokoro-multi-lang-v1_1 模型
```

## 改一句

1. 改 `台本.txt` 里那一行。标注的写法见文件开头，例如 `嚼{jiao2}碎` 正音、`*字` 重读、`字~` 拖长、行首 `^` 笑。
2. `python3 dub.py 模型 录音`：只重新合成改过的句子。`--only 正则` 可以只合成一部分，正则匹配“场_句 人物 语气”，例如 `--only 'rulai_4 '`、`--only 悟空`。
3. `python3 pack.py 录音`：压成 MP3，写进 `voice/`。
4. `node ../check.js`：核对台本与影片是否一致、每句放不放得下。

句子变长、放不下时，运行 `python3 fit.py 录音 --write`。它按整场统筹，起句前后略挪，仍放不下才加快语速，并改好场景文件里的起始秒；然后重做第 2 到第 4 步。
