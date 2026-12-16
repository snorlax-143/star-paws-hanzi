"""Rebuild the local Chinese picture dictionary from the curated source tables."""
from pathlib import Path
from collections import Counter,defaultdict
from urllib.parse import quote
import os,csv,re,json,sys
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
sys.path.insert(0,str(ROOT/'.cache/packages'))
from pypinyin import lazy_pinyin,Style

def lines(k):
 return [x.strip()for x in Path('source/'+k+'.txt').read_text('utf8').splitlines()if x.strip()]
def mapping(k):return dict(x.split(maxsplit=1)for x in lines(k))
def dump(f,obj):Path(f).write_text(json.dumps(obj,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
def table(f,headers,rows):
 Path('tables').mkdir(exist_ok=True)
 with open('tables/'+f+'.csv','w',newline='',encoding='utf-8-sig') as out:
  w=csv.writer(out);w.writerow(headers.split());w.writerows(rows)

def build():
 strokes={k:n for n,r in enumerate(lines('common-3500'),1) for k in r}
 basic={k:n for n,r in enumerate(lines('basic-300'),1)for k in r}
 assert len(strokes)==3500 and len(basic)==300 and basic.items()<=strokes.items()
 preferred={s[0]:s[1:] for r in lines('primary') for s in r.split()}
 assert basic.keys()==preferred.keys()
 dialogue=set()
 for row in lines('conversation-order'):
  assert len(row.split())==10
  for s in row.split():
   dialogue.add(s[1:]); preferred[s[0]]=s[1:]
 assert len(preferred)==400
 hints=mapping('contexts')
 # IDs depend only on the written form. A single term may have multiple pictures.
 words={}
 provenance={}
 def add(w,theme,img,src,kind='图词',front=False):
  if w not in words:
   words[w]=dict(id='w_'+'_'.join(f'{ord(k):x}'for k in w),word=w,topic=theme,kind=kind,images=[],sentence=hints.get(w,''))
  x=words[w]
  if front or not x['images']:x['topic']=theme;x['kind']=kind
  if img not in x['images']:x['images'].insert(0 if front else len(x['images']),img)
  if not Path('materials',img).is_file():raise FileNotFoundError(img)
  provenance[img]=src
 fluent=json.loads(Path('source/fluent-map.json').read_text('utf8'))
 rev='1ffb34c752ecf5d402f04cfb4b392c77f57c54bc'
 for row in lines('words'):
  if row.startswith('#'):topic=row[1:].strip();continue
  for pair in row.split():
   glyph,w=re.fullmatch('([^一-龥]+)(.+)',pair).groups()
   name,path=fluent[glyph.replace('\ufe0f','')]
   add(w,topic,'words/'+name+'.png','https://github.com/microsoft/fluentui-emoji/blob/'+rev+'/'+quote(path))
 topics='日常生活 家人 日常生活 日常生活 日常生活 比较和时间 比较和时间 日常生活 学校 家务 食物 工地 说一句 家里 城市 日常生活 说一句 日常生活'.split()
 for i,row in enumerate(lines('scenes'),1):
  assert len(row.split())==16
  for j,w in enumerate(row.split(),1):
   theme = '家人' if i in (17,18) and j<=4 else topics[i-1]
   add(w,words[w]['topic'] if w in words else theme,f'words/scene_{i:02}_{j:02}.png',f'source/dictionary-{i}.png #{j}',front=True)
 for i,w in enumerate('一颗星 两个苹果 三朵花 四个篮球 五个苹果 六条鱼 七个气球 八只小鸡 九片树叶 十颗星'.split(),1):
  add(w,'数一数',f'words/count_{i}.png','Fluent Emoji / tools/diagrams.cjs','数数')
 for a,w in zip(['yesterday','today','tomorrow','daily'],'昨天 今天 明天 每天'.split()):
  add(w,'时间',f'words/day_{a}.png','Fluent Emoji / tools/diagrams.cjs','看图说话')
 fleet=[]
 for i,row in enumerate(lines('vehicles')):
  key,w,action,feature,job=row.split()
  pic='vehicles/'+key+'.png'
  fleet.append(dict(id=key,name=w,action=action,feature=feature,sentence=job,image=pic))
  add(w,'工程车',pic,f'source/vehicles-{i//6+1}.png #{i%6+1}')
  words[w]['sentence']=job.replace('它',w,1) if job.startswith('它') else w+'的'+job
 links=mapping('word-links')
 def origin(w):
  chain=set()
  while w in links:
   assert w not in chain
   chain.add(w);w=links[w]
  return words[w]
 for w in links:
  assert w not in words,w
  base=origin(w)
  img=base['images'][0]
  add(w,base['topic'],img,provenance[img])
 for w in hints:
  assert w in words,w
  if words[w]['kind']!='数数':words[w]['kind']='看图说话'
  if w in links and w in dialogue:words[w]['topic']='说一句'
 for w,s in mapping('examples').items():
  assert w in words,w
  words[w]['sentence']=s
 for k,w in preferred.items():assert k in w and w in words and w in words[w]['sentence'], (k,w)
 override=mapping('tones') if Path('source/tones.txt').exists() else {}
 syllables=lambda w:override[w].split() if w in override else lazy_pinyin(w,style=Style.TONE,neutral_tone_with_five=False)
 per=defaultdict(list)
 for w,d in words.items():
  py=syllables(w)
  assert len(py)==len(w),(w,py)
  d.update(pinyin=' '.join(py),syllables=py,image=d['images'][0])
  for k in set(w)&strokes.keys():per[k].append(w)
 for v in fleet:
  v['pinyin']=words[v['name']]['pinyin']
  v['action_pinyin']=' '.join(syllables(v['action']))
 def suitability(k,w):
  # Boost transparent meanings and common two-syllable words.
  return (len(w)*2 + (2 if w in links else 0) + (2 if w in ['高而且壮','流口水','一位老师','这是我的'] else 0) + (2 if words[w]['topic']=='说一句' else 0)
          + (0 if w.startswith(k) else .3) - (.65 if words[w]['image'].startswith('words/scene')else 0) + (1.4 if any(ch not in strokes for ch in w) else 0))
 extras=mapping('choices') if Path('source/choices.txt').exists() else {}
 for k,w in extras.items():assert w in per[k],(k,w)
 for k,ww in per.items():
  ww.sort(key=lambda w:(w!=preferred.get(k,extras.get(k)),suitability(k,w)))
 common=''.join(strokes)
 def difficulty(k):
  w=per[k][0];d=words[w]
  bias={'家人':-2.5,'身体':-2,'动作':-1.5,'天地':-2,'食物':-1.4,'学校':-1,'交通':-1,'蔬果':-1.2,'动物':-.3,'科技':1.5,'工程车':1.2,'说一句':1.5}.get(d['topic'],0)
  return (strokes[k]+bias+.65*(len(w)-2)-min(len(per[k]),5)*.46+.4*sum(j not in basic for j in w),common.index(k))
 after=sorted(per.keys()-preferred.keys(),key=difficulty)
 print(len(words),'words',len(provenance),'images',len(after)+len(preferred),'illustrated characters')
 assert len(after)==700
 ranking=list(preferred)+after
 listed=ranking
 names=['身边的事物','日常生活','动作和句子','家人和对话','常见事物','衣食住行','观察自然','学校与城市','动手做事','读长一点的词','挑战复杂字形']
 cards=[]
 for i,k in enumerate(listed):
  ww=per[k]; w=ww[0];d=words[w]
  ind=w.index(k)
  level=i//100+1
  syllable=d['syllables'][ind]
  py=syllable if k in '了的们得么吗呢吧呀啊卜' or re.search('[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]',syllable) else syllables(k)[0]
  cards.append(dict(id=f'h_{ord(k):x}',rank=i+1,level=level,lesson=i//10+1,hanzi=k,pinyin=py,context_pinyin=syllable,strokes=strokes[k],basic=k in basic,word=w,word_pinyin=d['pinyin'],target_index=ind,image=d['image'],word_id=d['id'],kind=d['kind'],sentence=d['sentence'],word_ids=[words[x]['id']for x in ww]))
 dump('materials/characters.json',cards)
 dump('materials/words.json',list(words.values()))
 dump('materials/vehicles.json',fleet)
 dump('materials/levels.json',[dict(level=i+1,name=l,start=i*100+1,end=min(i*100+100,len(listed)))for i,l in enumerate(names)])
 bychar={k:i+1 for i,k in enumerate(ranking)}
 table('characters','次序 组别 课次 汉字 字音 笔画 基本字 主词 词音 类型 例句 图片 其他组词',([r['rank'],r['level'],r['lesson'],r['hanzi'],r['pinyin'],r['strokes'],'是' if r['basic'] else '否',r['word'],r['word_pinyin'],r['kind'],r['sentence'],r['image'],'、'.join(per[r['hanzi']][1:])]for r in cards))
 lessons=[cards[i:i+10]for i in range(0,len(cards),10)]
 table('lessons','课次 组别 组名 汉字 主词 例句数',([batch[0]['lesson'],batch[0]['level'],names[batch[0]['level']-1],' '.join(r['hanzi'] for r in batch),'、'.join(r['word'] for r in batch),sum(bool(r['sentence'])for r in batch)]for batch in lessons))
 table('words','词号 字词 拼音 主题 类型 例句 图片 其他插图',([d['id'],w,d['pinyin'],d['topic'],d['kind'],d['sentence'],d['image'],' '.join(d['images'][1:])]for w,d in words.items()))
 table('vehicles','代号 名称 拼音 动作 动作拼音 特征 用途 图片',([d[k]for k in ('id','name','pinyin','action','action_pinyin','feature','sentence','image')]for d in fleet))
 table('common-3500','规范序号 汉字 笔画 基本字 学习次序 可用组词',([i,k,n,'是' if k in basic else '否',bychar[k] if k in listed else '','、'.join(per[k])]for i,(k,n) in enumerate(strokes.items(),1)))
 table('sources','图片 源文件或网址',sorted(provenance.items()))

 print('Example sentences:',sum(bool(w['sentence']) for w in words.values()))
if __name__=='__main__':build()
