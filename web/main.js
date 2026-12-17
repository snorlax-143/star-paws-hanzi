const {Rules,Menus,Missions,Controller,vec,Input}=require('./engine')
const {color}=require('./canvas')
const AudioBank=require('./audio')
const {deckFor}=require('./siteplay/words')
const Home=require('./home')
const Progress=require('./progress')
const Teacher=require('./teacher')
const {items}=require('./stories')
const {reward}=require('./cargo')
const bindInputs=require('./input')
const [cards,missions,trucks]=DATA
const board=document.querySelector('#game')
const loading=document.querySelector('#loading')
const scenes=['mine','meadow','orbit','arena','racing','skypark','workshop']
const actors=[
  ['claw','gem0','gem1','gem2'],['heart','snack'],['imp','ship'],
  ['hero','foe','guard','punch','strike','hurt','heart','pet1','pet2'],
  [],['heart'],['gear']
]
class WebMenus extends Menus {
  // A link straight to a word, a ride or a truck can skip both map previews.
  get demo(){return this._demo??=new Home.Demo()}
  map(){Home.map(this)}
  garage(){Home.pets(this)}
  open_garage(){
    this.tab=0
    this.select=this.g.pet
    this.g.speak('site/pets',.1)
  }
  action(id){
    if(id==='cars'||id.startsWith('item')&&!/^item[0-5]$/.test(id))return
    if(id==='take0'||id==='take1')this.g.priority=-1
    if(id==='pat')this.patAt=this.g.age
    if(id==='garage'){
      const g=this.g,prize=g.overlay==='done'&&g.prize_tab===0?g.prize_index:g.pet
      g.navigate('garage')
      this.select=prize
      return
    }
    super.action(id)
  }
  hud(){
    reward(this.g,vec)
    super.hud()
  }
  study(){
    super.study()
    this.g.tap_area('animate',vec(318,522),273,168)
    this.g.button('animate',vec(473,531),'动画',123,55,this.TEAL,23,'play')
    this.g.button('lookup',vec(1228,68),'我想学',197,60,this.TEAL,26,'book')
  }
  modal(){
    if(this.g.overlay==='draw')return Home.drawing(this)
    if(this.g.overlay==='guide')return Home.guide(this)
    super.modal()
    const g=this.g
    if(g.overlay==='settings'){
      g.button('options',vec(567,181),'教学与存档',226,55,this.LILAC,24)
    }
    if(g.overlay==='pause')g.button('studyAgain',vec(800,758),'复习这一组',280,64,this.LILAC,28)
  }
}
class WebPad extends Controller {
  pick(id,noise=false){
    super.pick(id,noise)
    if(!this.g.overlay&&this.g.scene==='map'&&(Home.primary.includes(id)||Home.secondary.includes(id)))this.remembered=id
  }
  sync(){
    if(this.remembered.startsWith('isle'))this.remembered='rescue'
    super.sync()
    if(this.active&&this.g.overlay==='draw'&&!['finishRoll','cancelRoll'].includes(this.focus))this.pick('finishRoll')
  }
  press(b){
    const g=this.g
    if(!g.overlay&&g.scene==='garage'&&[4,5].includes(b)){
      this.pick('item'+((g.ui.select+(b===4?5:1))%6),true)
      return
    }
    super.press(b)
  }
  caption(){
    if(!this.g.overlay&&this.device!==-2){
      if(this.g.scene==='map')return 'A 进入    Y 星球任务    LB 识字本    RB 萌宠伙伴    START 设置'
      if(this.g.scene==='garage')return 'LB / RB 换萌宠     A 摸一摸     X 带上出发     B 返回'
    }
    return super.caption()
  }
  menu_rows(){
    const g=this.g
    if(g.overlay==='draw')return [['cancelRoll'],['finishRoll']]
    if(!g.overlay&&g.scene==='map')return [['lookup',...g.faults.length?['review']:[],'book','settings'],Home.primary,Home.secondary,['lesson']]
    if(!g.overlay&&g.scene==='garage')return [['home'],this.row('item',0,3),this.row('item',3,3),['pat','equip']]
    const rows=super.menu_rows()
    if(g.overlay==='settings')rows.unshift(['options'])
    else if(g.overlay==='pause')rows.push(['studyAgain'])
    else if(!g.overlay&&g.scene==='book'){
      rows[0].push('lookup')
      rows[1].splice(1,0,'animate')
    }
    return rows
  }
}
class Game extends Rules {
  constructor(){
    super()
    this.ctx=board.getContext('2d',{alpha:false})
    this.audio=new AudioBank()
    this.audio.unavailable=id=>{
      if(this.scene==='game'&&this.pack.some(d=>String(d.rank)===String(id)||d.say===id))this.cue=true
    }
    this.data={missions,trucks}
    this.trucks=trucks
    this.cards=cards.map(([hanzi,pinyin,word,word_pinyin,sentence,image,strokes,meaning,target_index,english],i)=>
      ({rank:i+1,hanzi,pinyin,word,word_pinyin,sentence,image,strokes,meaning,target_index,english}))
    this.by_char=Object.fromEntries(this.cards.map(d=>[d.hanzi,d]))
    this.first=Array.from('车狗猫山水火星小大飞',h=>this.by_char[h])
    this.ui=new WebMenus(this)
    this.travel=new Missions(this)
    this.pad=new WebPad(this)
    this.teacher=new Teacher(this)
    this.particles_seed=Array.from({length:92},()=>vec(Math.random()*1600,Math.random()*900))
    this.restore()
    this.play_music()
    this.solo=false
    this.loading=false
  }
  restore(){Progress.restore(this)}
  store_progress(){Progress.store(this)}
  play_music(fast=false){this.audio.music(this.opts.music?(fast?'rush':'home'):null)}
  sound(id,rate=1,db=-8){if(this.opts.sound)this.audio.fx(id,rate,db)}
  silence(){this.audio.stop()}
  audio_tick(){} // Web Audio owns playback timing.
  speak(id,delay=0,after='',manual=false){
    if(!this.opts.voice&&!manual&&!/^\d+$/.test(String(id)))return
    const queue=after===''?[id]:[id,after]
    if(this.scene==='game'&&this.pack[0]?.yard!=null){
      for(const [i,key] of queue.entries()){
        const card=this.pack.find(d=>String(d.rank)===String(key))
        if(card)queue[i]=card.say
      }
    }
    if(this.preparing)this.welcome={queue,delay}
    else this.audio.queue(queue,delay)
  }
  toggle_screen(){
    if(document.fullscreenElement)document.exitFullscreen()
    else document.documentElement.requestFullscreen?.().catch(()=>this.teacher.notify('也可以用浏览器菜单切换全屏'))
  }
  shutdown(){
    this.store_progress()
    this.silence()
    this.audio.music(null)
    this.teacher.rest()
  }
  vehicle_cost(){return 0}
  siteCards(i){
    if(this.siteHand?.[0].yard!==i)this.siteHand=deckFor(this,i)
    return this.siteHand.slice()
  }
  schedule(){
    if(!this.review&&this.priority>=0)return this.siteCards(this.priority)
    return super.schedule()
  }
  advance_lesson(){
    if(this.priority>=0){
      this.priority=-1
      this.store_progress()
      return
    }
    super.advance_lesson()
  }
  button(id,pos,title,width,h,c,size,icon){
    if(id==='garage')title='萌宠伙伴'
    if(id==='home'&&title==='回星球地图')title='回首页'
    if(id==='more'&&!this.travel.active)title='再抽一个'
    super.button(id,pos,title,width,h,c,size,icon)
  }
  navigate(page){
    this.solo=false
    this.welcome=null
    this.teacher.close()
    super.navigate(page)
  }
  activate(id){
    if(id==='lesson'&&this.priority>=0)return this.teacher.teach(this.siteCards(this.priority),'priority')
    if(id==='station')return this.teacher.rescue.station()
    if(id==='shuffle'||id==='more'&&!this.travel.active){
      this.silence()
      this.sound('shimmer',1.14)
      const draft={bag:this.bag.slice(),dealt:this.dealt,last_game:this.last_game}
      this.roll={mode:Home.deal(draft),bag:draft.bag,age:0,previous:this.overlay}
      this.overlay='draw'
      this.zones=[]
      this.preload(Array.from({length:7},(_,i)=>'isle'+i)).catch(()=>{})
      return
    }
    if(id==='cancelRoll')return this.escape()
    if(id==='finishRoll'&&this.roll){
      const {mode,bag}=this.roll
      this.roll=null
      this.bag=bag;this.dealt=true
      this.review=false
      this.sound('shimmer',1.32)
      return this.play(mode)
    }
    if(!this.overlay&&this.scene==='map'&&(Home.primary.includes(id)||Home.secondary.includes(id)))this.pad.remembered=id
    if(id==='yard')return this.teacher.yard.open()
    if(id==='animate')return this.teacher.teach([this.ui.rows()[this.ui.focus]],'book')
    if(id==='rescue')return this.teacher.rescue.open()
    if(id==='theater')return this.teacher.theater.open()
    if(id==='storyDemo'){
      this.pad.remembered='theater'
      return this.teacher.theater.playPreview(this.ui.demo.showing)
    }
    if(id==='lookup')return this.teacher.search()
    if(id==='options')return this.teacher.options()
    if(id==='studyAgain')return this.teacher.teach(this.solo?[this.card()]:this.pack,'pause')
    super.activate(id)
  }
  play(which,replay=false,quest=false){
    this.solo=false
    this.begin(which,replay,quest)
  }
  escape(){
    if(this.overlay!=='draw')return super.escape()
    this.overlay=this.roll.previous
    this.roll=null
    this.zones=[]
    this.pad.context=''
  }
  practice(card){
    this.solo=true
    this.teacher.close()
    this.travel.active=false
    this.round_book=this.book
    this.pack=[card,...this.first.filter(d=>d!==card).slice(0,4)]
    this.begin(0,true,false)
  }
  begin(which,replay,quest){
    this.silence()
    this.preparing=true
    this.welcome=null
    super.play(which,replay,quest)
    if(!replay&&!quest&&!this.review)this.pad.remembered='shuffle'
    this.preparing=false
    if(which===0&&this.card().yard==null&&items[this.card().hanzi]&&['mine','pad0'].includes(this.welcome?.queue[0]))
      this.welcome.queue[0]='act/cargo'
    if(this.pack[0]?.yard!=null)this.ui.demo.snapshots(this.pack)
    const assets=[scenes[which],...actors[which],'pet'+this.pet,...this.pack.map(d=>d.image)]
    if(this.audio.ctx&&this.opts.voice){
      for(const d of this.pack)this.audio.clip(d.say||String(d.rank)).catch(()=>{})
    }
    if([0,3,4].includes(which))assets.push(this.trucks[this.truck].image)
    if(which===1||which===5)assets.push(...this.PET_NAMES.map((_,i)=>'pet'+i))
    this.ready=this.preload(assets).catch(()=>this.teacher.notify('图片加载不完整，请检查网络后刷新'))
    if(!replay&&this.opts.teach)this.teacher.teach(this.pack,'round')
    else this.launch()
  }
  success(d,p,delay=1){
    if(d.yard==null&&items[d.hanzi]&&this.mode!==1&&this.mode!==6&&!this.done.includes(d.rank))
      this.delivery={card:d,p,at:this.clock,mode:this.mode,current:this.current,duration:delay}
    super.success(d,p,delay)
  }
  next_prompt(initial=false){
    this.delivery=null
    super.next_prompt(initial)
    if(this.audio.ctx?.state!=='running')this.cue=true
  }
  async launch(){
    this.teacher.close()
    this.loading=true
    loading.hidden=false
    await this.ready
    loading.hidden=true
    this.loading=false
    if(this.welcome&&this.overlay==='')this.audio.queue(this.welcome.queue,this.welcome.delay)
    if(this.audio.ctx?.state!=='running')this.cue=true
    this.welcome=null
    this.pad.context=''
    this.draw()
  }
  step(dt){
    if(this.loading)return
    if(this.teacher.active)return this.teacher.tick(dt)
    if(this.overlay==='draw'&&this.roll){
      this.roll.age+=dt
      if(this.roll.age>=(this.opts.calm?.72:1.42))return this.activate('finishRoll')
    }
    // A keyboard lookup has its own one-character practice. It reuses the
    // actual mining game but never advances a lesson or a mission.
    if(this.solo&&this.done.length===1&&!this.overlay&&this.next_delay<=dt){
      this.money+=this.earned+this.bonus
      this.store_progress()
      this.sound('finish',1,-7)
      this.teacher.result(this.card())
      return
    }
    super.step(dt)
  }
  medal(p){
    if(!this.solo)return super.medal(p)
    this.pill(p,150,55,color('0b2359df'),28,2,color('507cc0'))
    this.text('单字练习',p,24,this.GOLD)
  }
  draw(){
    if(this.loading||this.teacher.active)return
    this.ctx.setTransform(1,0,0,1,0,0)
    this._draw()
    const cursor=this.pad.active?'none':this.hit(this.cursor)?'pointer':'default'
    if(board.style.cursor!==cursor)board.style.cursor=cursor
    const label=this.overlay||this.scene
    if(board.dataset.scene!==label)board.dataset.scene=label
  }
}

async function boot(){
  const g=new Game()
  const poll=bindInputs(g,board)
  const names=['orbit','logo','star','pet'+g.pet,'isle7',g.trucks[g.truck].image]
  await g.preload(names)
  loading.hidden=true
  const openSection=()=>{
    if(location.hash.startsWith('#learn/')){
      let h=''
      try{h=decodeURIComponent(location.hash.slice(7))}catch{}
      if(h.length===1&&g.by_char[h])g.teacher.teach([g.by_char[h]],'lookup')
    }
    const yard=/^#yard(?:\/(1[0-8]|[1-9]))?$/.exec(location.hash)
    if(yard){if(yard[1])g.teacher.yard.start(Number(yard[1])-1,'home');else g.teacher.yard.open()}
    const theater=/^#theater(?:\/(1[0-2]|[1-9]))?$/.exec(location.hash)
    if(theater)g.teacher.theater.open(theater[1]?Number(theater[1])-1:undefined)
    const rescue=/^#rescue(?:\/(1[0-2]|[1-9]))?$/.exec(location.hash)
    if(rescue){
      if(rescue[1])g.teacher.rescue.open(Number(rescue[1])-1,false)
      else g.teacher.rescue.station()
    }
  }
  openSection()
  g.draw()
  window.addEventListener('hashchange',()=>{
    g.roll=null
    g.navigate('map')
    openSection()
    g.draw()
  })
  let prev=performance.now()
  const frame=now=>{
    const dt=Math.max(0,(now-prev)/1000)
    prev=now
    poll()
    // Classroom cartoons keep pace with the audio on slower devices.
    // Leave the desktop physics timestep limit in place for the seven games.
    g.step(Math.min(g.teacher.active?.25:.05,dt))
    g.draw()
    requestAnimationFrame(frame)
  }
  if(TEST_BUILD)window.sim={g,poll,Input}
  else requestAnimationFrame(frame)
}
boot().catch(error=>{
  console.error(error)
  loading.hidden=false
  loading.textContent='启动失败，请刷新重试'
})
