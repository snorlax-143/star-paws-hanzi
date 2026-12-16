// Shared transcript for the desktop and web editions. Keep the text and
// pronunciation separate so the review copy contains the real characters.
const fs=require('node:fs'),path=require('node:path')
const {explain}=require('../../web/learn')
const cards=require('../../game/data/cards.json')
const fleet=require('../../game/data/trucks.json')
const missions=require('../../game/data/missions.json')
const meanings=fs.readFileSync(path.resolve(__dirname,'../../web/meaning.txt'),'utf8').trim().split(/\s+/)
// Give a few easily confused syllables a second anchor in their word.
const reinforce='鞠蘑库护子院误娃剧寄蒜锚'
function reading(h,w){
  if(h==='么')return '么在怎么里读轻声。'
  if('目呼纵'.includes(h))return w+'的'+h+'。'
  if(reinforce.includes(h))return h+'，'+w+'的'+h+'。'
  return ('吗啊'.includes(h)?'跟我读，':'')+h+'，'+w+'。'
}
const lines={
  start:'星爪识字队，出发啦！',map:'选一个星球，开始冒险吧！',
  mine:'抓住有这个字的宝石！',pairs:'翻一翻，给图和字配对！',
  fly:'选对汉字，发射星光！',fight:'选对汉字，机甲出拳！',
  race:'上面飞，下面跑！',jump:'跳起来，碰对泡泡！',factory:'把字块拼成词！',
  book:'选好要学的字，再选一个游戏吧！',garage:'选个小伙伴，开上喜欢的工程车吧！',
  again:'别着急，再试试。',peek:'看仔细啦！',win:'真棒，过关啦！',bonus:'发现了新伙伴！',
  block:'快按护盾！',super:'机甲变形！',pet:'我们一起玩吧！',pair_ok:'找对啦！',
  match:'一起找朋友吧！',boss:'小心，大魔王来了！',jet:'星舰出击！',go:'出发啦！',
  pad0:'左右选宝石，按下面的键抓取。',pad1:'先翻图，再找字。',pad2:'左右选字，按下面的键发射。',
  pad3:'左右选字，按下面的键出拳。',pad4:'向上飞，向下跑！',pad5:'左右跑，按下面的键跳起来！',
  pad6:'左右选字，把字拼成词。',badge:'太棒了！你拿到一枚新勋章！',rescue:'谢谢你！',made:'装好啦！',
  finder:'想学哪个字？打出来吧！',next:'我们来学五个新字吧！',bravo:'太棒啦，你找到了！'
}
missions.forEach((p,i)=>p.stages.forEach((s,j)=>{lines['q'+i+'_'+j]=s.story}))
fleet.forEach((d,i)=>{lines['v'+i]=d.name+'。'+d.sentence})
for(const [i,d] of cards.entries()){
  const {rank:n,hanzi:h,word:w,strokes}=d
  if(!meanings[i].startsWith(h)||!d.sentence)throw Error('Incomplete card '+h)
  lines[n]=reading(h,w)
  lines['s'+n]=d.sentence
  const meaning=meanings[i].slice(1)
  lines['m'+n]=(meaning.length<5?'意思是，':'')+meaning+'。'
  lines['h'+n]=explain(h,strokes)[1]
}
// Breathing pauses in speech can differ from the printed example.
const pauses=new Map([
  ['挂灯笼、收红包，过年了！','挂灯笼，收红包，过年了。'],
  ['星豆拿着小扳手。','星豆，拿着小扳手。'],
  ['伙伴们来啦，驾驶星舰护送大家。','伙伴们来啦！驾驶星舰，护送大家！'],
  ['叉车。它把成箱的货物连同托盘一起举起来。','叉车。它把成箱的货物，连同托盘，一起举起来。']
])
for(const id in lines)lines[id]=pauses.get(lines[id])||lines[id]
if(require.main===module){
  fs.writeFileSync(path.resolve(__dirname,'../narration.json'),JSON.stringify(lines,null,2)+'\n')
  console.log(Object.keys(lines).length,'cues,',new Set(Object.values(lines)).size,'unique lines')
}
module.exports=lines
