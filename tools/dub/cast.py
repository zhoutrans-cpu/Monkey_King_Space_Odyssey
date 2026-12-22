"""角色与语气。声音取向依据原著对人物的描写；数值供 dub.py 使用。
v 音色（可按权重调和）  pro 语调取自哪个音色  hz 平时音高  al 共鸣（>1 身形小、声音尖；<1 身形大、声音沉）
sps 每秒字数  rg 语调起伏  wet 殿堂回声  eq 明亮度(dB)  body 低音厚度(dB)"""
CAST = {
    '旁白': dict(v={'zm_056': .6, 'zm_058': .4}, pro='zm_010', hz=122, al=.98, sps=4.9, rg=1.15, wet=.05, eq=1.5, body=1, note='说书人：中年，底气足，讲到热闹处会赶，收尾会拖'),
    '悟空': dict(v={'zm_069': .7, 'zm_041': .3}, pro='zm_010', hz=208, al=1.13, sps=5.3, rg=1.32, wet=.09, eq=2.5, body=-1, note='尖、亮、快，忽喜忽怒。原著写他“尖嘴咨牙”、身不满四尺，动辄“厉声高叫”“笑道”'),
    '监丞': dict(v={'zm_062': .6, 'zm_097': .4}, hz=138, al=1.04, sps=4.7, rg=.95, wet=.08, note='小吏，唯诺，不敢抬头'),
    '巨灵神': dict(v={'zm_030': .7, 'zm_064': .3}, hz=94, al=.82, sps=4.3, rg=1.2, wet=.16, eq=1, body=4, note='巨人先锋，粗声大嗓，“厉声高叫”'),
    '哪吒': dict(v='zf_038', hz=292, al=1.0, sps=4.9, rg=1.15, wet=.09, eq=1, note='“总角才遮囟，披毛未苫肩”：孩童嗓子，将军口气'),
    '玉帝': dict(v={'zm_053': .6, 'zm_091': .4}, hz=112, al=.95, sps=3.7, rg=.95, wet=.3, body=2, note='垂帘端坐，慢条斯理'),
    '红衣仙女': dict(v={'zf_090': .5, 'zf_044': .5}, hz=262, al=1.02, sps=4.9, rg=1.1, wet=.07, note='少女，“慌得一齐跪下”'),
    '赤脚大仙': dict(v={'zm_015': .7, 'zm_068': .3}, hz=118, al=.93, sps=4.3, rg=1.3, wet=.1, body=2, old=.25, note='光明正大之人，胖大，乐呵呵'),
    '九曜星': dict(v='zm_055', hz=122, al=.93, sps=4.6, rg=1.1, wet=.2, eq=2, body=2, group=[dict(v='zm_080', hz=108, al=.9), dict(v='zm_035', hz=132, al=.96)], note='九位星君齐声喝骂'),
    '二郎神': dict(v={'zm_095': .75, 'zm_054': .25}, hz=152, al=.99, sps=4.8, rg=1.2, wet=.1, eq=2, body=1, note='“仪容清俊貌堂堂”：年轻、清亮、冷傲'),
    '观音': dict(v={'zf_040': .6, 'zf_051': .4}, hz=192, al=.97, sps=3.9, rg=.95, wet=.24, note='温和从容，不疾不徐'),
    '太上老君': dict(v={'zm_020': .75, 'zm_098': .25}, hz=158, al=.98, sps=3.7, rg=1.1, wet=.18, eq=1, body=-1, old=1, note='白须老者，气息微颤，胸有成竹'),
    '王灵官': dict(v={'zm_064': .6, 'zm_082': .4}, hz=112, al=.88, sps=4.5, rg=1.25, wet=.2, eq=3, body=3, note='赤面虬髯的护法神将，声如洪钟'),
    '如来': dict(v={'zm_052': .6, 'zm_033': .4}, hz=99, al=.9, sps=3.5, rg=.88, wet=.3, body=4, note='低沉宽厚，慢，始终带着笑意'),
    '巡视灵官': dict(v='zm_045', hz=172, al=1.0, sps=5.4, rg=1.2, wet=.22, eq=2, note='飞跑来报信'),
}
# 语气：p 升降(半音)  r 起伏倍数  v 快慢倍数  e 使劲(0–1)  g 响度(dB)  end 收尾：fall 落 rise 扬 hold 平拖  sw 摇摆(半音)  tr 发抖  wob 醉步  gap 停顿倍数
TONE = {
    '说': dict(), '诗': dict(v=.8, r=1.2, end='hold', gap=1.2), '急': dict(p=1.2, r=1.15, v=1.1, e=.15, gap=.8), '缓': dict(p=-1.2, r=.9, v=.85, g=-1, gap=1.25), '沉': dict(p=-1.5, r=1, v=.92, gap=1.1),
    '趣': dict(p=1, r=1.3, v=.98, sw=.7), '壮': dict(p=.8, r=1.2, v=1, e=.35, g=1, end='fall'), '悲': dict(p=-1.5, r=1, v=.76, g=-1, end='hold', gap=1.3), '悬': dict(p=-.5, r=1.1, v=.88, gap=1.3),
    '问': dict(p=1, r=1.2, v=.95, end='rise'), '疑': dict(p=.5, r=1.35, v=.82, end='rise'), '喜': dict(p=3, r=1.35, v=1, e=.2, end='fall', sw=.6), '怒': dict(p=4.5, r=1.2, v=1.06, e=.85, g=2.5, end='fall', gap=.8),
    '喝': dict(p=4, r=1.15, v=.95, e=.9, g=2.5, end='fall', gap=.9), '稚喝': dict(p=2, r=1.2, v=.98, e=.6, g=2, end='fall'), '蔑': dict(p=1, r=1.5, v=.95, e=.3, end='fall', sw=.8), '傲': dict(p=2, r=1.35, v=.93, e=.45, g=1, end='fall'),
    '冷笑': dict(p=1.5, r=1.35, v=.88, e=.6, g=2, end='fall', gap=1.1), '大笑': dict(p=4, r=1.45, v=1, e=.5, g=1.5, end='fall', sw=1.2), '笑': dict(p=2, r=1.45, v=.98, e=.2, end='fall', sw=1), '逗': dict(p=1.5, r=1.5, v=.95, e=.1, end='rise', sw=1),
    '惊': dict(p=4, r=1.3, v=1.1, e=.35, g=1, end='fall', tr=.3), '慌': dict(p=3.5, r=1.2, v=1.16, e=.25, end='fall', tr=.5, gap=.75), '诓': dict(p=.3, r=1.3, v=.95, end='fall', sw=.4), '盼': dict(p=3, r=1.4, v=.85, end='rise'), '怯': dict(p=1, r=.85, v=.9, g=-2.5, tr=.4),
    '咒': dict(p=1.5, r=.9, v=.75, e=.6, g=2, end='hold', gap=1.2), '变': dict(p=3, r=1, v=.7, e=.6, g=2, end='hold'), '呵': dict(p=1.5, r=1.3, v=.95, sw=.9, end='fall'), '醉': dict(p=-1.5, r=1.45, v=.78, wob=1, end='fall', gap=1.4), '窃喜': dict(p=1, r=1.4, v=.94, g=-1.5, end='fall', sw=.7),
    '宣': dict(v=.95, end='fall', gap=1.2), '慈': dict(end='fall', gap=1.15), '冷': dict(p=1, r=1.25, v=.97, e=.15, g=1, end='fall', gap=1.1), '老': dict(end='fall', gap=1.1), '狠': dict(p=2.5, r=1.2, v=1, e=.6, g=1.5, end='fall'), '痛': dict(p=5, r=1.3, v=1.02, e=.6, g=1.5, end='fall', tr=.5),
    '吟': dict(p=2, r=1.3, v=.82, e=.4, g=1, end='hold', gap=1.1), '高喊': dict(p=6, r=1.1, v=.78, e=.9, g=3, end='hold'), '想': dict(p=1.5, r=1.35, v=.95, end='fall', sw=.6), '报': dict(p=4, r=1.1, v=1.1, e=.6, g=2, end='fall'), '答': dict(v=1), '窘': dict(p=.5, r=.9, v=.92, g=-1.5, tr=.2),
}
PAUSE = {',': .17, '、': .1, ';': .3, '.': .38, '!': .3, '?': .34, ':': .22, '—': .3}
