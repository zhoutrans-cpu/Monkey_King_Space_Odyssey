# 配音

`台本.txt` 是配音用的台词，每行写明人物、语气、怎么演；`cast.py` 是十五个角色的嗓音描述和后期；其余是工具。

声音由 [Qwen3-TTS-12Hz-1.7B-VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign)（Apache 2.0）合成。它凭文字描述造嗓子，不需要也没有用任何真人的录音。每个角色先按描述试音若干条，选定的那条存在 `嗓音.json`，叫作底子；此后每句台词都接着底子往下说，所以全片是同一副嗓子，而每句怎么演另由台本里的提示决定。悟空另有动怒和使诈两条底子，说书人另有低沉的一条，按语气选用（`cast.py` 里的 `MOOD`）。

## 准备（只做一次）

```bash
pip install torch transformers==4.57.3 qwen-tts openvino sherpa-onnx pypinyin praat-parselmouth numpy scipy soundfile      # 另需 ffmpeg 和 node
```

- `模型/`：Qwen3-TTS-12Hz-1.7B-VoiceDesign 的全部文件。
- `评分/`：[SenseVoice](https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models) 的 `model.int8.onnx`、`tokens.txt`，和 [CAM++ 中文声纹](https://github.com/k2-fsa/sherpa-onnx/releases/tag/speaker-recongition-models)，改名 `cam.onnx`。

不需要显卡。四核 CPU、16 GB 内存，录一秒声音约需两秒，其中一半用来解码。

## 改一句

1. 改 `台本.txt` 里那一行。读错的字在后面用花括号写一个同音字，例如 `看{刊}马`；行首花括号是笑声，例如 `{哈哈哈哈！}`。
2. `python3 record.py 模型 录音 --only 'rulai_4 ' --n 4`：给这一句录四条。正则匹配“场_句 人物 语气”。
3. `python3 choose.py 录音 评分 --only 'rulai_4 '`：听写、比嗓音、量长短，挑最好的一条，写进 `录音/选用.json`。人耳另有主意时直接改这个文件。
4. `python3 master.py 录音 成品`：修剪、均衡、响度。
5. `python3 fit.py 成品 --write`：重排每句的起始秒。台词比画面长的地方，画面放慢一点等它说完；仍嫌长的句子略微加快，倍数写进 `语速.json`。如果它有改动，再运行一次 `master.py`。
6. `python3 pack.py 成品`：压成 MP3，写进 `voice/`。
7. `node ../check.js`：核对台本与影片是否一致、每句放不放得下。

`节拍.json` 是最初按画面编排的时间，机位、动作、音效都按它走；改了场景的镜头长短，这里也要改。

## 换一副嗓子

改 `cast.py` 里的描述，然后：

```bash
python3 record.py 模型 录音 --cast 悟空 --n 16       # 试音十六条
python3 record.py 模型 录音 --adopt 试音_悟空_3      # 选定一条，写进 嗓音.json
```

再把这个角色的台词全部重录。录好的某一句情绪特别到位，也可以拿来作这种情绪的底子：

```bash
python3 record.py 模型 录音 --adopt rulai_1_2 --as 悟空·怒
```
