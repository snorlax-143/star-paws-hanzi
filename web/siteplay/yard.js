const {$,btn,speaker}=require('../ui')
const {jobs,readings}=require('./fleet')
const {work,siteTheme}=require('../toybox/vehicles')
const {hands,glove,guide}=require('./hands')
const {ramp,clamp}=require('../diorama')
const actions={ArrowLeft:14,ArrowRight:15,ArrowUp:12,ArrowDown:13,Escape:1,Enter:0,' ':0,x:2,y:3}
const wrap=i=>(i+jobs.length)%jobs.length
const large=(n,d)=>Math.min(45,Math.floor(n/d.length))
class Yard{
  constructor(ui){
    this.ui=ui
    this.g=ui.g
    this.film=ui.film
  }
  get active(){return ['fleet','worksite'].includes(this.ui.active)}
  get deck(){return this.g.siteCards(this.i)}
  // A lookup can visit the construction site and come back even after
  // opening the site's own set of word cards. Browsing never queues a hand.
  related(h){
    const current=this.g.truck
    if(jobs[current].deck.includes(h))return current
    const first=jobs.findIndex(job=>job.deck[0]===h)
    return first>=0?first:jobs.findIndex(job=>job.deck.includes(h))
  }
  visit(){
    const {deck,origin,index}=this.ui
    const h=deck[index].hanzi,i=this.related(h)
    if(i>=0)this.start(i,{deck,origin,index,h})
  }
  get padKey(){return this.g.pad.active&&this.g.pad.device>=0?'A':'回车'}
  open(index=this.g.truck,from='home',speak=true){
    const {g}=this
    this.from=from;this.i=index
    const vehicles=g.trucks.map((tr,i)=>btn('truck:'+i,
      `<img src="${ASSET[tr.id]}" alt=""><span style="font-size:${Math.min(29,Math.floor(211/tr.name.length))}px">${tr.name}</span>
        <small>${tr.action}</small>${g.siteStamps.includes(i)?'<b>✓</b>':''}`,'engine')).join('')
    this.ui.show('fleet',`<header>${btn('return','‹ 返回')}<h1>工程车学字</h1>
      <div class="showCount"><img src="${ASSET.star}" alt="开过的车">${g.siteStamps.length} / 18</div></header>
      <article>${vehicles}</article>
      <footer>选一辆车开工　·　${this.padKey} 确认　·　${g.pad.active?'B':'Esc'} 返回</footer>`)
    this.highlight(index)
    if(speak)g.speak('site/yard',.14)
  }
  highlight(i){
    this.i=wrap(i)
    for(const [j,el] of [...document.querySelectorAll('.engine')].entries())el.classList.toggle('chosen',j===this.i)
  }
  start(i,from=this.from||'home'){
    const {g}=this
    this.i=i;this.from=from
    this.drag=null;this.step=0;this.busy=false
    // Only a deliberate choice queues a five-character mini lesson. It
    // takes one hand and never moves the ordinary textbook cursor.
    g.truck=i
    g.priority=i
    g.store_progress()
    this.show()
    this.say(['v'+i,'site/intro'+i])
  }
  say(ids,force=false){
    if(this.g.opts.voice||force)this.g.audio.queue(ids,.033)
  }
  show(){
    const {i,g}=this,vehicle=g.trucks[i]
    this.drag=null;this.busy=false;this.pose=this.step
    this.finished=this.idle=0
    this.goal=this.from?.h?jobs[i].deck.indexOf(this.from.h):-1
    this.ui.show('worksite',`<header>${btn('fleet','‹ 选车')}
      <h1>${vehicle.name}</h1>${btn('hear',speaker+vehicle.action,'teal')}${btn('home','回首页')}</header>
      <article class="workToy">
        <div class="screen" role="button" tabindex="0" aria-label="操作${vehicle.name}">${glove}</div>
        <aside>
          <div class="truckName"><small>${vehicle.pinyin}</small><h2 style="font-size:${large(362,vehicle.name)}px">${vehicle.name}</h2></div>
          <div class="jobList"></div>
        </aside>
      </article>
      <nav class="workKeys">
        <div class="crew">${this.deck.map((d,n)=>btn('detail:'+n,`<small>${d.pinyin}</small>${d.hanzi}`,n===this.goal?'bookmarked':'')).join('')}</div>
        ${btn('step','','orange primary')}
      </nav>`)
    this.screen=$('.workToy .screen')
    this.guide=$('.guideHand')
    this.refresh()
    this.bind()
    this.film.mount(this.screen,g.by_char.车,(v,t,talk)=>this.paint(v,t,talk))
  }
  refresh(){
    const job=jobs[this.i],done=this.step===3
    $('.jobList').innerHTML=job.steps.map((word,n)=>btn('action:'+n,
      `<b>${n<this.step?'✓':n+1}</b><span><small>${readings[word]}</small>${word}</span>`,
      n===this.step?'now':n<this.step?'past':'')).join('')
    const step=job.steps[this.step]||''
    const letters=Array.from(document.querySelectorAll('.crew button'))
    for(const [i,b] of letters.entries())b.classList.toggle('focusLetter',step.includes(job.deck[i]))
    const next=$('.workKeys .primary')
    next.innerHTML=(done?'玩这五个字':job.steps[this.step])+`<kbd>${this.padKey}</kbd>`
    if(done){
      this.screen.setAttribute('aria-label','再玩一次')
      $('.jobList').insertAdjacentHTML('beforeend',btn('again','再玩一次','teal repeatSite'))
    }
  }
  bind(){
    const host=this.screen
    host.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||this.busy||this.step===3)return
      e.preventDefault()
      host.setPointerCapture(e.pointerId)
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,value:0}
      this.guide.style.opacity=0
    }
    host.onpointermove=e=>{
      const p=this.drag
      if(p?.id!==e.pointerId)return
      const box=host.getBoundingClientRect(),[, ,dx,dy]=hands[this.i][this.step]
      const length=Math.hypot(dx,dy)||1
      const x=(e.clientX-p.x)/box.height,y=(p.y-e.clientY)/box.height
      const along=(x*dx+y*dy)/length
      p.value=clamp(Math.max(Math.hypot(x,y)*2.02,along*4.2))
      this.pose=this.step+p.value
    }
    host.onpointercancel=host.onlostpointercapture=e=>{
      if(e.pointerId===this.drag?.id){this.drag=null;this.pose=this.step}
    }
    host.onpointerup=e=>{
      if(e.pointerId===this.drag?.id){this.drag=null;this.doStep()}
      else if(this.step===3&&e.button===0)this.start(this.i)
    }
  }
  paint(v,t,talking){
    const {r}=v
    v.tick(t,talking)
    const idle=!this.busy&&!this.drag&&this.step<3&&!this.g.opts.calm
    const phase=Math.max(0,t-this.idle-1.44)%2.8
    const pose=this.pose+(idle?.148*Math.sin(Math.min(1,phase/1.45)*Math.PI)**2:0)
    r.begin(5.91,2.24,.011,.17)
    v.world(siteTheme(this.i),t,'')
    work(v,this.i,pose,-.262+.051*Math.sin(t*1.047))
    guide(this,r,t)
    if(this.step===3){
      const t1=(t-this.finished)%3
      if(t1>=0&&t1<1.77)v.confetti(0,2.89,.468,2.721,t1/1.77)
    }
    r.end()
  }
  doStep(){
    if(this.busy||this.drag)return
    if(this.step===3)return this.ui.siteGame()
    this.busy=true
    this.since=this.film.t;this.initial=this.pose
    this.say(['site/act'+this.i+'_'+this.step])
    this.film.fx(['knock','jump','pop'][this.step],1.04)
  }
  tick(dt){
    if(this.busy){
      const u=ramp(0,1.025-.469*(this.initial-this.step),this.film.t-this.since)
      this.pose=this.initial+(this.step+1-this.initial)*u
      if(u===1){
        this.busy=false;this.step++
        this.idle=this.film.t
        if(this.step===3){
          const {g}=this,fresh=!g.siteStamps.includes(this.i)
          if(fresh){g.siteStamps.push(this.i);g.money+=3;g.store_progress()}
          this.finished=this.film.t
          this.ui.notify(fresh?'完工啦！  ★ +3':'完工啦！')
          g.sound('shimmer')
          this.say(['site/done'])
        }
        this.refresh()
        this.film.paint()
      }
    }
    this.film.tick(dt)
  }
  action(id){
    const [name,s]=id.split(':'),j=Number(s),{g}=this
    switch(name){
      case 'fleet':return this.open(this.i,this.from,false)
      case 'home':return g.navigate('map')
      case 'return':
        if(this.from==='gallery')return this.ui.theater.gallery()
        if(this.from?.deck)return this.ui.teach(this.from.deck,this.from.origin,this.from.index)
        return g.navigate('map')
      case 'truck':return this.start(j)
      case 'again':return this.start(this.i)
      case 'hear':return this.say(['v'+this.i,'site/intro'+this.i],true)
      case 'step':return this.doStep()
      case 'action':
        if(j===this.step)return this.doStep()
        this.say(['site/act'+this.i+'_'+j],true)
        return
      case 'detail':
        if(this.busy)return
        return this.ui.teach(this.deck,'yard',j)
    }
  }
  key(e){
    if(e.altKey||e.metaKey||e.ctrlKey)return
    const k=actions[e.key]
    if(k!==undefined){
      if(e.target.closest('#app button')&&k===0)return
      e.preventDefault()
      if(!e.repeat)this.pad(k)
    }else if(this.ui.active==='worksite'&&/^[1-5]$/.test(e.key)&&!e.repeat)this.action('detail:'+(Number(e.key)-1))
  }
  pad(k){
    if(this.ui.active==='fleet'){
      if(k===1)return this.action('return')
      if(k===0||k===9)return this.start(this.i)
      const columns=$('#stage').classList.contains('portrait')?3:6
      const step={4:-1,5:1,12:-columns,13:columns,14:-1,15:1}[k]
      if(step)this.highlight(this.i+step)
      if(k===3)this.say(['v'+this.i],true)
    }else{
      if(k===1)return this.action('fleet')
      if(k===0||k===9)return this.doStep()
      if(k===3)return this.action('hear')
      if(k===2||k===12)return this.action('detail:'+Math.max(0,this.goal))
      if(k===4||k===5||k===14||k===15)this.start(wrap(this.i+(k===4||k===14?-1:1)))
    }
  }
}
module.exports=Yard
