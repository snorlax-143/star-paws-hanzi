const {Ride}=require('./ride')
const {chapters}=require('./route')
const {Party,Band}=require('./parade')
const {RideScene}=require('./scenery')
const SoftStage=require('./soft')
const RescueSound=require('./sound')
const lines={...require('./voices'),...require('./expansion').voices}
const {dashboard,stamps,station,powerButtons,paused,conclusion}=require('./hud')
const {$,btn}=require('../ui')

const app=$('#app')
const arrowKeys={ArrowUp:12,ArrowDown:13,ArrowLeft:14,ArrowRight:15}
const pointKeys={1:0,2:1,a:0,d:1}
const speedKeys={14:0,15:1,2:0,3:1,4:0,5:1,6:0,7:1}
const modes=new Set(['rescue','station','parade'])

class Rescue{
  constructor(ui){
    this.ui=ui
    this.g=ui.g
    this.film=ui.film
  }
  get active(){return modes.has(this.ui.active)}
  get running(){return this.ui.active==='rescue'&&!this.paused&&this.run?.phase!=='done'}
  get controller(){return this.g.pad.active&&this.g.pad.device>=0}
  get save(){return this.g.rescue}
  levelFor(h){return chapters.findIndex(chapter=>chapter.pair?.includes(h))}
  startParty(){
    if(!this.save.clears.some(Boolean))return
    this.sound?.stop()
    this.sound=new RescueSound(this.g,this.film)
    this.g.audio.music(null)
    this.run=null
    this.paused=false
    const p=this.party=new Party(this.save)
    if(this.ui.active==='station'&&this.stationOffset)p.mode=Math.max(6,this.save.next)
    this.ui.show('parade',`<div class="runScene"></div>
      <div class="bandBar">${btn('station','‹ 选关')}<h1>伙伴乐队</h1>${btn('map','首页')}</div>
      <div class="rideWords">点点伙伴，一起演奏！</div>
      <div class="rideControls">${p.controls()}</div>`)
    this.layout()
    const q=$('.runScene')
    this.buttons=$('.rideControls')
    this.words=$('.rideWords')
    this.filmScene(q)
    if(p.special){
      this.sound.say('band'+p.mode)
      this.words.textContent=lines['band'+p.mode]
    }else this.sound.say(p.roster.length===6?'party':'band')
    this.until=3
    q.onpointerdown=e=>{
      if(e.button!==0||!this.view?.centers)return
      const rect=q.getBoundingClientRect()
      const x=(e.clientX-rect.left)/rect.width
      const y=(e.clientY-rect.top)/rect.height
      if(p.special&&y>=this.view.instrumentTop&&y<=this.view.instrumentBottom&&Math.abs(x-.5)<.34)
        return this.partyAction('power'+(1-p.side))
      let closest=0
      const points=this.view.centers
      for(let i=1;i<points.length;i++){
        if(Math.abs(points[i][0]-x)<Math.abs(points[closest][0]-x))closest=i
      }
      p.hit(closest,this.sound)
    }
    this.showKeys()
  }
  showKeys(){
    for(const i of [0,2])this.buttons.children[i].classList.toggle('engaged',this.party.side*2===i)
  }
  partyAction(id){
    const p=this.party
    if(id==='hop'||id==='lastSound'){
      p.cycle(id==='hop'?1:-1)
      this.buttons.innerHTML=p.controls()
      this.sound.jingle([1,3,5])
      this.sound.say('band'+p.mode)
      this.words.textContent=lines['band'+p.mode]
      this.words.hidden=false
      this.until=p.t+(p.special?3.25:1.97)
    }else if(id==='power0'||id==='power1'){
      p.tap(Number(id[5]),this.sound)
      this.words.textContent=p.powerSet.words[p.side]
      this.words.hidden=false
      this.until=p.t+1.22
    }
    this.showKeys()
  }
  partyKey(key){
    if(/^[1-6]$/.test(key))this.party.hit(Number(key)-1,this.sound)
    else if(pointKeys[key.toLowerCase()]!==undefined)this.partyAction('power'+pointKeys[key.toLowerCase()])
  }
  partyPad(k){
    if(k===1||k===9)return this.station(this.party.mode)
    if(k===0)return this.partyAction('hop')
    if(k===8)return this.partyAction('lastSound')
    if(k===12||k===13){
      if(this.party.mode===1)return this.partyAction('power'+(k-12))
      return this.party.hit((this.party.last+1)%this.party.roster.length,this.sound)
    }
    if(speedKeys[k]!==undefined)this.partyAction('power'+speedKeys[k])
  }
  partyTick(dt){
    this.party.tick(dt)
    this.sound.tick(this.party)
    if(this.party.t>=this.until)this.words.hidden=true
  }
  leave(){
    this.sound?.stop()
    this.ui.origin=''
    this.soft=null
    this.run=this.party=this.view=null
    this.g.play_music()
  }
  station(selected=this.save.next){
    this.sound?.stop()
    this.run=this.soft=this.view=this.party=null
    this.paused=false
    this.g.play_music()
    this.stationOffset=selected<6?0:6
    this.ui.show('station',station(this.save,selected))
    this.layout()
  }
  open(level=this.save.next,go=true,restart=false){
    this.sound?.stop()
    this.g.audio.music(null)
    this.sound=new RescueSound(this.g,this.film)
    const cp=restart?null:this.save.trips[level]
    if(restart)this.save.trips[level]=null
    this.party=null
    this.run=new Ride(level,this.save.clears[level],(event,v)=>this.event(event,v),cp)
    this.save.next=level
    this.g.store_progress()
    this.display()
    if(go)this.run.start()
    else this.message('点一下，去找'+chapters[level].pet+'！',Infinity)
    this.refresh()
  }
  display(){
    this.paused=false
    this.ui.show('rescue',dashboard(this.run))
    this.layout()
    const q=$('.runScene')
    this.buttons=$('.rideControls')
    this.bar=$('.meter')
    this.score=$('.ridePrizes b')
    this.words=$('.rideWords')
    this.cover=$('.rideCover')
    this.until=-1
    this.lastProgress=-1
    this.lastScore=-1
    this.filmScene(q)
    // Use pointerdown for the toy controls (including two fingers), but
    // honor clicks from keyboard and accessibility tools exactly once.
    this.buttons.onpointerdown=e=>{
      const b=e.target.closest('[data-do]')
      if(!b||e.button!==0)return
      e.preventDefault()
      this.g.pad.pointer()
      this.action(b.dataset.do)
    }
    this.buttons.onclick=e=>{if(e.detail>0)e.stopPropagation()}
    q.onpointerdown=e=>{
      if(e.button===0){
        e.preventDefault()
        this.g.pad.pointer()
        this.act('scene')
      }
    }
    this.refresh()
  }
  layout(){
    app.classList.toggle('usesPad',this.controller)
    app.classList.toggle('quietRide',!!this.g.opts.calm)
  }
  filmScene(host){
    this.soft=this.view=null
    const Director=this.ui.active==='parade'?Band:RideScene
    this.film.mount(host,this.g.by_char.车,(scene,t,talk)=>{
      if(!this.view)this.view=new Director(scene.r)
      this.paint(talk)
    },()=>{
      // SoftStage can also take over halfway through a run on context loss.
      const canvas=document.createElement('canvas')
      canvas.className='rideSoftware'
      canvas.setAttribute('aria-hidden','true')
      host.replaceChildren(canvas)
      this.soft=new SoftStage(canvas)
      this.view=new Director(this.soft)
      this.lastDraw=0
      this.paint(0)
    })
  }
  paint(talk){
    if(!this.view)return
    if(this.ui.active==='parade')this.view.dance(this.party,this.g.opts.calm)
    else this.view.paint(this.run,talk,this.g.opts.calm)
  }
  message(text,duration=2.69){
    this.words.textContent=text
    this.until=this.run.t+duration
    this.words.hidden=!text
  }
  say(id,force=false){
    if(!id||!lines[id])return
    this.sound.say(id,force)
    this.message(lines[id])
  }
  event(type,v){
    const g=this.run
    this.sound.event(type,v,g)
    switch(type){
      case 'start':
        this.message(g.resumed?lines.again:lines['intro'+g.level])
        break
      case 'mode':
        this.buttons.innerHTML=powerButtons(g.mode)
        this.message(lines['try'+v])
        break
      case 'power':
        this.message('')
        this.press(v.side*2)
        break
      case 'hop':case 'dash':case 'flip':this.press(1);break
      case 'hint':
        if(this.g.opts.teach)this.message(lines[v.name],4.42)
        break
      case 'solve':
        this.save.trips[g.level]=g.checkpoint()
        this.g.store_progress()
        if(!this.words.hidden&&this.words.textContent===lines[v.name])this.message('')
        if(v.result==='popcorn')this.message('砰！爆米花！',1.69)
        if(v.result==='sprout')this.message('小苗长高啦！',1.69)
        if(v.result==='over')this.message('跳过去啦！',1.13)
        break
      case 'paw':{
        const cp=this.save.trips[g.level]
        if(cp){cp.mask=g.mask;this.g.store_progress()}
        $('.ridePaws').innerHTML=stamps(g.mask)
        if(g.mask===7)this.message(lines.spark,1.84)
        break
      }
      case 'note':
        if(g.combo%6===0&&!this.g.opts.calm)this.score.parentElement.animate?.([
          {transform:'scale(1)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],300)
        break
      case 'rescue':
        this.award()
        this.message(lines['rescue'+g.level])
        break
      case 'done':this.showResult();break
    }
  }
  award(){
    const g=this.run,save=this.save
    if(g.results)return
    g.results=true
    save.paws[g.level]|=g.mask
    save.clears[g.level]++
    save.trips[g.level]=null
    const n=save.clears.findIndex(a=>!a)
    save.next=g.level===chapters.length-1&&n!==-1?n:(g.level+1)%chapters.length
    this.g.money+=g.reward
    for(const h of g.used)if(this.g.by_char[h])this.g.stats[h]=(this.g.stats[h]||0)+1
    this.g.store_progress()
  }
  press(i){
    this.buttons.children[i].classList.remove('pressed')
    this.buttons.children[i].classList.add('pressed')
    this.buttons.children[i].end=this.run.t+.18
  }
  refresh(){
    const g=this.run
    const n=Math.round(g.x/g.finish*1000)
    if(this.lastProgress!==n){
      this.lastProgress=n
      this.bar.style.setProperty('--progress',n/10+'%')
    }
    if(this.lastScore!==g.notes){
      this.lastScore=g.notes
      this.score.textContent=g.notes
    }
    const awake=g.phase!=='ready'
    app.classList.toggle('warming',!awake)
    if(g.t>this.until&&!this.words.hidden)this.words.hidden=true
    for(let i=0;i<3;i++){
      const a=this.buttons.children[i]
      if(a.end<g.t)a.classList.remove('pressed')
      if(i===1)continue
      const on=i===2*g.side,help=awake&&this.g.opts.teach&&g.hint&&g.instruction*2===i
      a.classList.toggle('engaged',on)
      a.classList.toggle('suggest',help)
      if(a.getAttribute('aria-pressed')!==String(on))a.setAttribute('aria-pressed',String(on))
    }
  }
  tick(dt){
    if(this.paused||this.ui.active==='station')return
    if(this.ui.active==='parade')this.partyTick(dt)
    else{
      const g=this.run
      if(!g)return
      g.tick(dt)
      this.sound.tick(g)
      this.refresh()
    }
    if(this.soft){
      const now=performance.now()
      if(now-this.lastDraw>32){
        this.lastDraw=now
        this.paint(this.g.audio.ctx?.currentTime<this.film.talking?1:0)
      }
    }else this.film.tick(dt)
  }
  pop(html,end=false){
    this.cover.innerHTML=html
    this.cover.classList.toggle('celebrate',end)
    this.cover.hidden=false
    this.buttons.hidden=true
    this.words.hidden=true
    $('.rideHUD').inert=true
    this.cover.querySelector('.chosen')?.focus({preventScroll:true})
  }
  hidePop(){
    this.cover.hidden=true
    this.cover.replaceChildren()
    this.buttons.hidden=false
    $('.rideHUD').inert=false
  }
  hold(){
    if(this.running&&this.run.end<0){
      this.paused=true
      this.sound.stop()
      this.pop(paused(this.run))
    }
  }
  resume(){
    this.paused=false
    this.hidePop()
    if(this.run.phase==='ready')this.run.start()
  }
  returnFromLesson(again){
    this.ui.origin=''
    this.display()
    if(again)this.hold()
    else this.resume()
  }
  showResult(){
    $('.rideHUD').hidden=true
    this.pop(conclusion(this.run,this.save),true)
  }
  act(id){
    if(!this.running||this.run.end>=0)return
    const g=this.run
    if(id==='pause')return this.hold()
    if(id==='call'){
      if(!g.active)g.start()
      const target=g.item
      const nearPaw=g.mode!==1&&g.stars.some(s=>s.kind==='paw'&&!s.gone&&s.x>g.x-1&&s.x<g.x+6)
      if(nearPaw)this.say(g.airborne?'stretch':'stars',true)
      else if(target&&g.remaining<9&&target.name!=='+'){
        g.hint=true
        this.say(target.name,true)
      }else this.say('try'+g.mode,true)
    }else if(id==='scene'&&!g.active)g.start()
    else if(id==='hop'||id==='scene')g.jump()
    else if(id==='power0'||id==='power1')g.power(Number(id[5]))
    this.refresh()
  }
  action(id){
    this.layout()
    if(id==='map')return this.g.navigate('map')
    if(id==='station')return this.station(this.run?.level??this.party?.mode)
    if(id==='party')return this.startParty()
    if(this.ui.active==='station'){
      if(id==='otherLine'){
        const offset=this.stationOffset?0:6
        const n=this.save.clears.slice(offset,offset+6).findIndex(v=>!v)
        return this.station(offset+Math.max(0,n))
      }
      if(/^drive(1[01]|[0-9])$/.test(id))this.open(Number(id.slice(5)))
      return
    }
    if(this.ui.active==='parade')return this.partyAction(id)
    if(this.running)return this.act(id)
    this.g.sound('tap',1,-16)
    if(id==='playOn')return this.resume()
    if(id==='retry')return this.open(this.run.level,true,true)
    if(id==='advance'){
      if(this.run.level===chapters.length-1&&this.save.clears.every(Boolean))return this.startParty()
      return this.open()
    }
    if(id.startsWith('learn')){
      const card=this.g.by_char[id.slice(5)]
      if(card)this.ui.teach([card],'rescue')
    }
  }
  select(k){
    const station=this.ui.active==='station'
    const dialog=station?app:this.cover
    const buttons=[...dialog.querySelectorAll('button')]
    const chosen=dialog.querySelector('.chosen')
    const current=dialog.contains(document.activeElement)&&document.activeElement.closest('button')||chosen||buttons[0]
    if(k===0||k===9)return this.action(current.dataset.do)
    if(k<12||k>15)return
    const p=current.getBoundingClientRect(),cx=p.x+p.width/2,cy=p.y+p.height/2
    let best,dist=Infinity
    for(const button of buttons){
      if(button===current)continue
      const rect=button.getBoundingClientRect()
      const dx=rect.x+rect.width/2-cx,dy=rect.y+rect.height/2-cy
      const d=[-dy,dy,-dx,dx][k-12],other=k<14?dx:dy
      if(d<2)continue
      const score=d+Math.abs(other)*1.27
      if(score<dist){best=button;dist=score}
    }
    if(best){
      chosen?.classList.remove('chosen')
      best.classList.add('chosen')
      best.focus({preventScroll:true})
      this.g.sound('tap',1.12,-18)
    }
  }
  pad(k){
    this.layout()
    if(this.ui.active==='parade')return this.partyPad(k)
    if(!this.running){
      if(this.ui.active==='station'&&(k===4||k===5))return this.action('otherLine')
      if(k===1)return this.action(this.ui.active==='station'?'map':this.paused?'playOn':'station')
      if(k===9&&this.paused)return this.resume()
      return this.select(k)
    }
    if(k===1||k===9)return this.act('pause')
    if(k===0)return this.act('hop')
    if(k===8)return this.act('call')
    if(this.run.mode===1&&(k===12||k===13))return this.act('power'+(k-12))
    if(k===12)return this.act('hop')
    if(speedKeys[k]!==undefined)this.act('power'+speedKeys[k])
  }
  key(e){
    const key=e.code?.startsWith('Numpad')?e.code.slice(6):e.key
    if(key==='Tab')return
    this.g.pad.pointer()
    this.layout()
    if(e.repeat){e.preventDefault();return}
    const confirm=[' ','Enter'].includes(key)
    // Tab-selected controls keep their native Enter and Space behavior.
    if(confirm&&e.target.closest?.('#app button'))return
    e.preventDefault()
    if(key==='Escape'||key==='Backspace')return this.pad(1)
    if(key==='p'||key==='P')return this.pad(9)
    if(arrowKeys[key])return this.pad(arrowKeys[key])
    if(confirm)return this.pad(0)
    if(this.ui.active==='station'&&/^[1-6]$/.test(key))return this.open(this.stationOffset+Number(key)-1)
    if(this.ui.active==='station'&&['PageDown','PageUp'].includes(key))return this.action('otherLine')
    if(this.ui.active==='parade'){
      if(key==='PageUp'||key==='PageDown')return this.partyAction(key==='PageUp'?'lastSound':'hop')
      return this.partyKey(key)
    }
    if(!this.running)return
    if(key==='r'||key==='R')return this.act('call')
    if(key==='w'||key==='W')return this.pad(12)
    if(key==='s'||key==='S')return this.pad(13)
    const side=pointKeys[key.toLowerCase()]
    if(side!==undefined)this.act('power'+side)
  }
}
module.exports=Rescue
