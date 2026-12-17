// Keep the desktop data shape. Never overwrite the old web save on migration.
const {items}=require('./stories')
const {rescueSave}=require('./rescue/route')
const KEY='starpaws:journey:2'
const number=(n,max=1e9)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)))
function snapshot(g){
  const {stats,money,pet,truck,book,half,last_game,faults,clears,opts,recent,shows}=g
  return {stats,money,pet,truck,book,half,last_game,faults,clears,opts,expedition:g.travel.save(),recent,shows,rescue:rescueSave(g.rescue)}
}
function migrate(g,old){
  const best={}
  // The lightweight version kept completion only. Award the five correct
  // answers per cleared stage without inventing any bonus stars.
  for(const i of old.wins||[])best[i]=10
  return {
    stats:old.master,money:old.stars,pet:old.pet,truck:old.truck,
    book:Math.floor(old.round/2),half:old.round%2,
    faults:old.miss?.map(h=>g.by_char[h]?.rank),recent:old.recent,
    opts:{sound:old.sound,voice:old.voice},expedition:{best}
  }
}
function apply(g,d){
  if(!d?.stats||typeof d.stats!=='object'||!Number.isFinite(d.money))throw Error('无效存档')
  const opts={music:true,sound:true,voice:true,level:1,calm:false,teach:true}
  for(const key in opts){
    const v=d.opts?.[key]
    if(typeof v==='boolean')opts[key]=v
  }
  opts.level=opts.voice?number(d.opts?.level??1,2):0
  const stats={}
  for(const h of Object.keys(d.stats))if(g.by_char[h]&&number(d.stats[h]))stats[h]=number(d.stats[h])
  const recent=Array.from(new Set(d.recent||[])).filter(h=>g.by_char[h]).slice(0,40)
  const faults=Array.from(new Set(d.faults||[])).filter(i=>Number.isInteger(i)&&i>=1&&i<=g.cards.length)
  const shows=[...new Set(Array.isArray(d.shows)?d.shows:[])].filter(h=>Object.prototype.hasOwnProperty.call(items,h))
  Object.assign(g,{opts,stats,recent,shows,rescue:rescueSave(d.rescue),faults,money:number(d.money),pet:number(d.pet,5),truck:number(d.truck,17),
    book:number(d.book,110),half:number(d.half,1),last_game:number(d.last_game,6),clears:Array.from({length:7},(_,i)=>number(d.clears?.[i]))})
  g.pad.remembered='isle'+g.last_game
  g.travel.load_progress(d.expedition||{})
}
function restore(g){
  g.recent=[];g.shows=[];g.rescue=rescueSave();g.opts.teach=true
  for(const key of [KEY,KEY+':backup','starpaws:web:1']){
    try{
      const saved=JSON.parse(localStorage.getItem(key))
      if(!saved)continue
      apply(g,key==='starpaws:web:1'?migrate(g,saved):saved)
      g.warned=false
      return
    }catch{g.warned=true}
  }
}
function store(g){
  try{
    const prev=localStorage.getItem(KEY)
    if(prev){
      let valid
      try{valid=JSON.parse(prev)}catch{}
      if(valid?.stats&&Number.isFinite(valid.money))localStorage.setItem(KEY+':backup',prev)
    }
    localStorage.setItem(KEY,JSON.stringify(snapshot(g)))
    g.warned=false
  }catch{g.warned=true}
}
module.exports={restore,store,apply,snapshot}
