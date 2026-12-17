// This route is independent of the ordinary course cursor. In each section
// the two big controls stay in the same place, even when the vehicle changes.
const chapters=[
  {name:'饼干工地',pet:'小狗',pair:'小大',words:['变小','变大'],calls:['small','big'],colors:['08afaf','ff703f'],kind:'dog'},
  {name:'泡泡海湾',pet:'小猫',pair:'上下',words:['上浮','下潜'],calls:['up','down'],colors:['168eff','925bfc'],kind:'cat'},
  {name:'爆米花谷',pet:'小兔',pair:'水火',words:['喷水','喷火'],calls:['water','fire'],colors:['008fef','ff552f'],kind:'rabbit'},
  {name:'磁力工厂',pet:'小鸡',pair:'开关',words:['打开','关上'],calls:['on','off'],colors:['f9a31b','4968eb'],kind:'bird'},
  {name:'星光赛道',pet:'星星',pair:'慢快',words:['慢行','快跑'],calls:['slow','fast'],colors:['8a62de','ee5273'],kind:'star'},
  {name:'星鲸号',pet:'星鲸',kind:'whale'}
]
const tags={
  biscuit:'饼干',arch:'小洞',bell:'铃铛',fan:'风扇',reef:'珊瑚',jelly:'水母',
  ice:'冰块',bud:'花朵',corn:'玉米',wheel:'水车',gear:'齿轮',socket:'齿轮',
  battery:'电池',charger:'电池',sneak:'慢行',wind:'大风',ramp:'起飞'
}
// Fixed beats introduce an idea, then put it to work in another setting.
// A plus is a spring. A dot is a free stretch. A star is an optional
// collectible, never a gate. Pipes change equipment in the final relay.
const courses=[
  'biscuit arch + * bell fan * arch biscuit . arch + * biscuit',
  'reef jelly * reef reef jelly . * reef jelly reef * jelly reef',
  'bud ice + * corn wheel ice * bud wheel + * ice corn',
  'gear socket * battery charger + * gear socket . * battery charger',
  'wind sneak + * ramp sneak * wind ramp . * sneak wind',
  'biscuit arch + * |1 reef jelly |2 ice wheel corn * |3 gear socket |4 sneak ramp * wind'
]
// Once the pet is home, later visits get alternate routes with fresh
// rhythms. Badge locations keep their order in the collection.
const encore=[
  'arch bell + * fan arch biscuit * bell biscuit arch * + biscuit',
  'jelly reef * jelly reef reef * jelly . jelly reef * reef jelly',
  'corn bud * wheel ice + * corn ice wheel bud * corn',
  'battery charger + * gear socket * battery charger * + gear socket',
  'sneak wind * ramp + * wind sneak . * ramp wind',
  'arch bell * |2 bud corn ice |1 jelly reef * |4 ramp sneak |3 battery charger + *'
]

const more=require('./expansion')
for(const [id,[,tag]] of Object.entries(more.obstacles))tags[id]=tag
for(const c of more.chapters){
  chapters.push(c)
  courses.push(c.course)
  encore.push(c.encore)
}
function route(level,lap=0){
  const items=[],stars=[],sections=[{at:0,mode:level===5?0:level}]
  const tokens=(lap%2?encore:courses)[level].split(' ')
  let mode=sections[0].mode,x=0,mark=0,lane=0,previous=''
  for(const name of tokens){
    if(name[0]==='|'){
      mode=Number(name[1])
      sections.push({at:x+5,mode})
      x+=9
      previous=''
      continue
    }
    const gem=name==='*',spring=name==='+'
    const dx=x===0?7.8:gem&&previous==='+'?3.22:gem?9.5:spring?8.2:name==='.'?7.6:mode===4?15.4:mode===1?11.6:13.8
    const from=x
    x+=dx
    if(mode===1&&(name==='reef'||name==='jelly'))lane=name==='reef'?0:1
    if(dx>6&&from>0){
      const n=dx>13?4:3
      for(let k=0;k<n;k++){
        const u=k/(n-1)
        const y=mode===1?(lane===0?3.95:.99):previous==='ramp'?1.12+1.79*Math.sin(u*Math.PI):1.004+.36*Math.sin(u*Math.PI)
        stars.push({x:from+(dx-4.65)*u*.69+2.22,y,kind:'star'})
      }
    }
    if(gem){
      const y=mode===1?(lane===0?1.09:4.156):previous==='+'?3.83:3.294
      stars.push({x,y,kind:'paw',id:mark++})
    }else if(name!=='.'){
      items.push({name,mode,x,amount:0,done:-1,play:-1})
    }
    previous=name
  }
  const finish=x+11.4
  for(let i=0;i<4;i++)stars.push({x:x+2.75+i*1.195,y:mode===1?(lane===0?3.94:1.02):1+.77*Math.sin(i*Math.PI/3),kind:'star'})
  return {items,stars,sections,finish}
}
const tally=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1)
const medals=save=>save.paws.reduce((n,m)=>n+tally(m),0)
const normalize=(v,max=999999)=>Math.max(0,Math.min(max,Math.trunc(Number(v))||0))
function rescueSave(src){
  const row=(key,max)=>chapters.map((_,n)=>normalize(src?.[key]?.[n],max))
  const clears=row('clears')
  const trips=chapters.map((_,level)=>{
    const cp=src?.trips?.[level]
    if(!cp||cp.level!==level||cp.lap!==clears[level])return null
    const path=route(level,cp.lap)
    if(!Number.isInteger(cp.index)||cp.index<1||cp.index>path.items.length)return null
    const used=[...new Set(String(cp.used||''))].filter(c=>chapters.some(a=>a.pair?.includes(c))).join('')
    return {level,lap:cp.lap,index:cp.index,side:normalize(cp.side,1),mask:normalize(cp.mask,7),
      notes:normalize(cp.notes,path.stars.length),used}
  })
  let next=normalize(src?.next,chapters.length-1)
  // A completed six-route save used to loop back to the first ride. Show
  // the second page on upgrade, unless there's a checkpoint to return to.
  if(src?.clears?.length===6&&clears.slice(0,6).every(Boolean)&&!trips[next])next=6
  return {next,clears,paws:row('paws',7),trips}
}
module.exports={chapters,route,tags,tally,medals,rescueSave}
