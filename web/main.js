const {Rules,Menus,Missions,Controller,vec,Input}=require('./engine')
const {color}=require('./canvas')
const AudioBank=require('./audio')
const Progress=require('./progress')
const Teacher=require('./teacher')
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
  map(){
    super.map()
    const g=this.g
    if(!g.pad.active&&!g.overlay&&!matchMedia('(pointer:coarse)').matches){
      const title=g.pad.remembered==='missions'?'星球任务':g.TITLES[Number(g.pad.remembered.slice(4))]
      g.text('回车进入「'+title+'」   ·   直接打拼音查字',vec(874,870),22,g.WHITE,720,0,5)
    }
    this.g.button('lookup',vec(this.g.faults.length?562:647,65),'我想学',this.g.faults.length?149:214,62,this.TEAL,27,'book')
  }
  study(){
    super.study()
    this.g.button('lookup',vec(1228,68),'我想学',197,60,this.TEAL,26,'book')
  }
  modal(){
    super.modal()
    const g=this.g
    if(g.overlay==='settings'){
      g.button('options',vec(567,181),'教学与存档',226,55,this.LILAC,24)
    }
    if(g.overlay==='pause')g.button('studyAgain',vec(800,758),'复习这一组',280,64,this.LILAC,28)
  }
}
class WebPad extends Controller {
  menu_rows(){
    const rows=super.menu_rows()
    const g=this.g
    if(g.overlay==='settings')rows.unshift(['options'])
    else if(g.overlay==='pause')rows.push(['studyAgain'])
    else if(!g.overlay&&g.scene==='map')rows[0].unshift('lookup')
    else if(!g.overlay&&g.scene==='book')rows[0].push('lookup')
    return rows
  }
}
class Game extends Rules {
  constructor(){
    super()
    this.ctx=board.getContext('2d',{alpha:false})
    this.audio=new AudioBank()
    this.audio.unavailable=id=>{
      if(this.scene==='game'&&this.pack.some(d=>String(d.rank)===String(id)))this.cue=true
    }
    this.data={missions,trucks}
    this.trucks=trucks
    this.cards=cards.map(([hanzi,pinyin,word,word_pinyin,sentence,image,strokes,meaning,target_index],i)=>
      ({rank:i+1,hanzi,pinyin,word,word_pinyin,sentence,image,strokes,meaning,target_index}))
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
  button(id,pos,title,width,h,c,size,icon){
    if(id==='review'){pos=vec(734,64);width=165;size=22}
    super.button(id,pos,title,width,h,c,size,icon)
  }
  navigate(page){
    this.solo=false
    this.welcome=null
    this.teacher.close()
    super.navigate(page)
  }
  activate(id){
    if(id==='lookup')return this.teacher.search()
    if(id==='options')return this.teacher.options()
    if(id==='studyAgain')return this.teacher.teach(this.solo?[this.card()]:this.pack,'pause')
    super.activate(id)
  }
  play(which,replay=false,quest=false){
    this.solo=false
    this.begin(which,replay,quest)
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
    this.preparing=false
    const assets=[scenes[which],...actors[which],'pet'+this.pet,...this.pack.map(d=>d.image)]
    if(this.audio.ctx&&this.opts.voice){
      for(const d of this.pack)this.audio.clip(String(d.rank)).catch(()=>{})
    }
    if([0,3,4].includes(which))assets.push(this.trucks[this.truck].image)
    if(which===1||which===5)assets.push(...this.PET_NAMES.map((_,i)=>'pet'+i))
    this.ready=this.preload(assets).catch(()=>this.teacher.notify('图片加载不完整，请检查网络后刷新'))
    if(!replay&&this.opts.teach)this.teacher.teach(this.pack,'round')
    else this.launch()
  }
  next_prompt(initial=false){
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
  const names=['orbit','logo','star','box','pet'+g.pet,...Array.from({length:8},(_,i)=>'isle'+i)]
  await g.preload(names)
  loading.hidden=true
  g.draw()
  let prev=performance.now()
  const frame=now=>{
    const dt=Math.max(0,Math.min(.05,(now-prev)/1000))
    prev=now
    poll()
    g.step(dt)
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
