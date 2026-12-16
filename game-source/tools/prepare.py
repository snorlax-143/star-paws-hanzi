"""Make a compact, local resource set. Run from hanzi-pc with Python 3."""
import os, json, shutil, io, wave, sys
from pathlib import Path
from collections import OrderedDict
root=Path(__file__).resolve().parents[2]
os.chdir(root)
src=Path('materials')
out=Path('game/data')
def read(k):
    return json.loads((src/(k+'.json')).read_text('utf8'))
def dump(file,rows):
    Path(file).write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')),'utf8')
cards=read('characters')
fleet=read('vehicles')
# Keep the reading material separate from the reference atlas.
for d in cards:
    for key in ['id','word_id','word_ids','kind']:
        d.pop(key)
images=set()
for d in cards+fleet:
    path=d['image']
    assert path.startswith(('words/','vehicles/')) and '..' not in path
    images.add(path)
    (out/path).parent.mkdir(exist_ok=True)
    if not (out/path).exists():
        shutil.copyfile(src/path,out/path)
dump(out/'cards.json',cards)
dump(out/'trucks.json',fleet)
print(len(cards),'cards',len(images),'pictures',flush=True)
# Local Windows Chinese voice. Use a same-sounding character to resolve ambiguous readings in isolation.
speech={
  'start':'星爪识字队，出发啦！',
  'map':'选一个星球，开始冒险吧！',
  'mine':'点矿石，抓宝藏！',
  'pairs':'翻一翻，给图和字配对！',
  'fly':'点对汉字，发射星光！',
  'fight':'点字出拳，按护盾反击！',
  'book':'点汉字听读音，选好就出发吧！',
  'garage':'挑一位小伙伴，再选一辆工程车吧！',
  'again':'再试试，仔细看哦。',
  'peek':'看仔细啦！',
  'win':'任务完成，真棒！',
  'bonus':'发现了新伙伴！',
  'block':'快按护盾！',
  'super':'机甲变形，出发！',
  'pet':'我们一起玩吧！',
  'pair_ok':'找对啦！',
  'match':'一起找朋友吧！',
  'boss':'小心，大魔王来了！',
  'jet':'星舰出击！',
  'go':'出发！',
  'race':'点上面飞，点下面落地！',
  'jump':'跳起来，碰对泡泡，救出伙伴！',
  'factory':'听一听，把字拼成词！',
  'pad0':'左右选宝藏，按下面的键抓取！',
  'pad1':'选一张图，再翻一个字！',
  'pad2':'用方向键选字，按下面的键发射！',
  'pad3':'左右选字，按下面的键出拳！',
  'pad4':'向上飞，向下落！',
  'pad5':'左右跑，按下面的键跳起来！',
  'pad6':'左右选字，把字拼成词！',
  'badge':'太棒了！你拿到一枚新勋章！',
  'rescue':'谢谢你救我出来！',
  'made':'装好啦！'
}
missions=json.loads((out/'missions.json').read_text('utf8'))
for i,planet in enumerate(missions):
    for j,stage in enumerate(planet['stages']):
        speech[f'q{i}_{j}']=stage['story']
same={'一':'衣','行':'型','长':'常','背':'杯','切':'切开','和':'河','校':'笑','钉':'丁','都':'嘟','着':'着急','谁':'谁','为':'位','系':'记','数':'鼠','朝':'招','得':'的','什':'神','乐':'乐意','只':'知','刨':'抱','重':'众','种':'众','调':'条','炸':'闸','脏':'心脏','转':'转弯','缝':'逢','扇':'善','降':'降落','觉':'叫','冠':'关','兴':'星','划':'华','弹':'谈','钻':'钻石','铺':'铺路','创':'窗','露':'路','载':'在','钥':'要','处':'处','没':'梅','还':'孩','干':'甘','单':'丹','夹':'家','圈':'圈','角':'脚','便':'变','量':'亮','几':'己','爪':'爪子'}
for d in cards:
    h,w=d['hanzi'],d['word']
    pro=same.get(h,h)
    speech[str(d['rank'])]=w+'。' if len(pro)>1 or h in '们了吧呢吗呀啊卜么匙' else pro+'。'+w+'。'
    if d['sentence']:
        speech['s'+str(d['rank'])]=d['sentence']
for i,d in enumerate(fleet):
    speech['v'+str(i)]=d['name']+'。'+d['sentence']
dump('game-source/narration.json',speech)
if '--voice' not in sys.argv:sys.exit(0)
import win32com.client as com, numpy as np, soundfile as sf
sp=com.Dispatch('SAPI.SpVoice')
sp.Voice=next(v for v in sp.GetVoices()if 'Huihui' in v.GetDescription())
sp.Rate=-1
index={}
packed={}
(root/'game-tests').mkdir(exist_ok=True)
tmp=(root/'game-tests/voice.wav').as_posix()
with open(out/'speech.bank.tmp','wb')as dst:
    for i,(key,line) in enumerate(speech.items()):
        if line not in packed:
            f=com.Dispatch('SAPI.SpFileStream')
            f.Format.Type=22
            f.Open(tmp,3,False)
            sp.AudioOutputStream=f
            sp.Rate=0 if not key[0].isdigit() else -1
            sp.Speak(line,0)
            f.Close()
            samples,sr=sf.read(tmp,dtype='float32')
            if samples.ndim>1:samples=samples.mean(1)
            nonzero=np.where(np.abs(samples)>.003)[0]
            assert nonzero.size>0, (key,line)
            samples=samples[max(0,nonzero[0]-int(.04*sr)):nonzero[-1]+int(.1*sr)]
            samples*=min(3,.88/(np.abs(samples).max()+.001))
            stream=io.BytesIO()
            sf.write(stream,samples,sr,format='OGG',subtype='VORBIS')
            b=stream.getvalue()
            packed[line]=[dst.tell(),len(b)]
            dst.write(b)
        index[key]=packed[line]
        if not i%200: print('Voice',i,line,flush=True)
os.replace(out/'speech.bank.tmp',out/'speech.bank')
dump(out/'speech.json',index)
Path(tmp).unlink(missing_ok=True)
print(len(index),'clips',len(packed),'unique',flush=True)

