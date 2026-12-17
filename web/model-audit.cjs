// Offline report. Classify the route that actually drew the example: the
// old 14-stage dispatcher also contained ten hand-modelled exceptions.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const cards=require('../game/data/cards.json')
const oldStories=new Set('车狗猫山水火星小大飞一二三四五六七八九十人入口手足耳孩目牙心')
const oldRepeats=new Set('小鸟 飞机 高山 爱心 汽车 八只小鸡 一颗星 刷牙 车轮 种树 摘苹果 望远镜 爆米花'.split(' '))
const oldToys=new Set('苹果 小鱼 花朵 气球 骨头 篮球 兔子 机器人 白云 音符'.split(' '))
function old(d){
  return oldStories.has(d.hanzi)?'专属短剧':oldRepeats.has(d.word)?'复用短剧':oldToys.has(d.word)?'立体道具':'插图浮雕'
}
function rows(){
  const {items}=require('./stories')
  const {reprises}=require('./casting')
  const {models}=require('./toybox/catalog')
  const {shows}=require('./siteplay/bills')
  const {jobs}=require('./siteplay/fleet')
  const {vocabulary}=require('./siteplay/words')
  const {chapters}=require('./rescue/route')
  const fleet=require('../game/data/trucks.json')
  return cards.map(d=>{
    let type='待补',subject=''
    const actor=items[d.hanzi]?d.hanzi:reprises[d.word]
    if(actor){
      type=actor===d.hanzi?'专属短剧':'复用短剧'
      subject=cards.find(c=>c.hanzi===actor).word
    }else if(models.has(d.word)){
      const recipe=models.get(d.word)
      type=recipe.type
      subject=recipe.subject
    }
    const play=[]
    if(shows[d.hanzi])play.push('字词剧场')
    for(const ch of chapters)if(ch.pair?.includes(d.hanzi))play.push('汉字变形车 · '+ch.name)
    const site=jobs.flatMap(({deck},i)=>{
      const n=deck.indexOf(d.hanzi)
      return n<0?[]:[fleet[i].name+' · '+vocabulary[i][n]]
    })
    const control=!actor&&models.get(d.word)?.turntable?'旋转模型':'拖动动画'
    return {rank:d.rank,hanzi:d.hanzi,word:d.word,old:old(d),type,subject,
      control,play:play.join(' / '),site:site.join(' / '),
      url:'https://snorlax-143.github.io/star-paws-hanzi/#learn/'+d.hanzi}
  })
}
const count=(rs,key)=>rs.reduce((a,r)=>(a[r[key]]=(a[r[key]]||0)+1,a),{})
function report(save=false){
  const rs=rows(),missing=rs.filter(r=>r.old==='插图浮雕')
  const before=count(rs,'old'),after=count(rs,'type')
  assert.equal(missing.length,1043)
  assert.equal(new Set(missing.map(r=>r.word)).size,809)
  const encode=str=>'"'+String(str).replaceAll('"','""')+'"'
  const csv='\ufeff序号,汉字,例词,旧版展示方式,当前展示方式,模型或情境,拖动效果,重点玩法,工程车优先例词,教学链接\n'+rs.map(r=>Object.values(r).map(encode).join(',')).join('\n')+'\n'
  const filename=path.join(__dirname,'../docs/汉字建模清单.csv')
  // The repository checks CSV files out with CRLF for spreadsheet apps.
  if(save)fs.writeFileSync(filename,csv.replace(/\n/g,'\r\n'))
  else assert.equal(csv,fs.readFileSync(filename,'utf8').replace(/\r\n/g,'\n'),'refresh the model report with node web/model-audit.cjs --write')
  if(require.main===module)console.log('ec4dc47',before,'now',after)
  if(!save)assert(!after['待补'])
  return rs
}
if(require.main===module)report(process.argv.includes('--write'))
module.exports={rows,report}
