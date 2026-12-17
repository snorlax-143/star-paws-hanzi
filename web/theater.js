const {$,btn,wordPic,speaker,term}=require('./ui')
const {shows:items,groups,showOrder,prompt}=require('./siteplay/bills')
const {Job,countId}=require('./job')
const clamp=(n,max)=>Math.max(0,Math.min(max,n))
const arrows={ArrowLeft:14,ArrowRight:15,ArrowUp:12,ArrowDown:13}
const nearby=(point,p,scale=1)=>point&&Math.abs(point.u-p.u)<=point.width*.5*scale&&Math.abs(point.v-p.v)<=point.height*.5*scale
const pct=n=>(n*100).toFixed(2)+'%'
const available=new Set(['gallery','showtime','curtain'])
const effect={车:'horn',猫:'meow',水:'drop',火:'pop',星:'shine',小:'tweet',大:'jump',飞:'fly',二:'bell',三:'drop',四:'knock',六:'drop',八:'tweet',口:'sing',足:'knock',耳:'sing',牙:'shine',心:'beat'}

class Theater{
  constructor(teacher){
    this.ui=teacher
    this.g=teacher.g
    this.film=teacher.film
    this.group=0
    this.index=0
    this.done=new Set()
  }
  get active(){return available.has(this.ui.active)}
  get title(){return groups[this.group][0]}
  get deck(){return Array.from(groups[this.group][1],h=>this.g.by_char[h])}
  get card(){return this.deck[this.index]}
  get playKey(){return this.g.pad.active&&this.g.pad.device>=0?'A':'回车'}
  header(choose=false){
    return `<header>${btn('home','‹ 首页')}<h1>字词剧场</h1>${choose?btn('fleet','工程车学字','orange'):''}
      <div class="showCount"><img src="${ASSET.star}" alt="已完成">${this.g.shows.length} / ${Object.keys(items).length}</div></header>`
  }
  open(group){
    const old=this.g.shows
    if(group===undefined){
      group=showOrder.find(i=>[...groups[i][1]].some(h=>!old.includes(h)))??0
    }
    this.single=false
    this.done.clear()
    this.gallery(group)
    if(this.g.opts.voice)this.g.speak('act/intro',.14)
  }
  moveChapter(offset){
    const pos=showOrder.indexOf(this.group)
    this.gallery(showOrder[(pos+offset+showOrder.length)%showOrder.length])
  }
  gallery(group=this.group,index){
    if(this.group!==group)this.done.clear()
    this.single=false
    this.group=(group+groups.length)%groups.length
    const deck=this.deck
    this.index=index??Math.max(0,deck.findIndex(d=>!this.g.shows.includes(d.hanzi)))
    const tabs=showOrder.map(i=>{
      const [name,chars]=groups[i]
      const marked=[...chars].every(h=>this.g.shows.includes(h))
      return btn('chapter:'+i,(marked?'✓ ':'')+name,i===this.group?'current':'')
    }).join('')
    const choices=deck.map((d,i)=>{
      const ok=this.g.shows.includes(d.hanzi)
      return btn('start:'+i,wordPic(d.image)+`<span>${d.hanzi}</span>${ok?'<b>✓</b>':''}`,'ticket')
    }).join('')
    this.ui.show('gallery',`${this.header(true)}
      <nav class="chapters" aria-label="故事组">${tabs}</nav>
      <article class="marquee"><button type="button" class="screen" data-do="go" aria-label="开始这个故事"></button>
        <aside><h2></h2><div class="tickets">${choices}</div>
        ${btn('go','▶　开始玩<kbd>' +this.playKey+'</kbd>','orange primary')}</aside>
      </article><footer>${this.g.pad.active?'方向键选故事　·　LB / RB 换组　·　A 开始　·　Y 工程车':'点一个字开始玩　·　左右选字　·　上下换组'}</footer>`)
    for(const [i,b] of [...document.querySelectorAll('.ticket')].entries()){
      b.onpointerenter=e=>{if(e.pointerType==='mouse'&&i!==this.index)this.preview(i)}
      b.onfocus=()=>{if(i!==this.index)this.preview(i)}
    }
    this.preview(this.index)
  }
  preview(i){
    this.index=(i+5)%5
    const d=this.card,screen=$('.marquee .screen')
    for(const [n,b] of [...document.querySelectorAll('.ticket')].entries())b.classList.toggle('selected',n===this.index)
    $('.marquee h2').innerHTML=term(d)
    screen.replaceChildren()
    this.film.mount(screen,d)
    this.film.mute=true
  }
  playPreview(h){
    this.single=false
    this.done.clear()
    this.group=groups.findIndex(([,chars])=>chars.includes(h))
    this.start(groups[this.group][1].indexOf(h))
  }
  forWord(h){
    this.single=true
    this.returnTo=this.ui.origin
    this.done.clear()
    this.group=groups.findIndex(([,chars])=>chars.includes(h))
    this.index=groups[this.group][1].indexOf(h)
    this.play(this.index)
  }
  back(){
    if(this.single){
      this.single=false
      this.ui.teach([this.card],this.returnTo||'lookup')
    }else this.gallery(this.group,this.index)
  }
  start(index){
    this.index=index
    this.done.delete(this.card.hanzi)
    if(this.g.opts.teach)this.ui.teach(this.deck,'story',this.index)
    else this.play(index)
  }
  play(index){
    this.index=index
    const d=this.card,h=d.hanzi
    const j=this.job=new Job(h)
    this.padMode=this.g.pad.active&&this.g.pad.device>=0
    this.pointer=null
    this.releasedAt=-Infinity
    this.hinted=false
    this.prompt=items[h].job
    this.ui.show('showtime',`
      <header>${btn('back',this.single?'‹ 学一学':'‹ 剧场')}
        <h1>${this.title}</h1>
        <div class="chapterTrack">${this.deck.map(x=>'<span class="'+(x.hanzi===h?'now':this.done.has(x.hanzi)?'done':'')+'">'+x.hanzi+'</span>').join('')}</div>
        ${btn('wordSound',speaker+term(d),'spokenWord')}</header>
      <div class="playbox">
        <div class="screen" aria-label="${d.word}" role="group">
          <div class="hotspots">${j.labels.map((label,i)=>`<button type="button" data-index="${i}" aria-label="${label}" class="hot"><span>${label}</span></button>`).join('')}</div>
          <span class="glove" hidden></span>
        </div>
        <div class="taskbar">${btn('tell',speaker+'<span>'+this.prompt+'</span>','task')}
          <b class="score" ${j.need===1?'hidden':''}>0 / ${j.need}</b>${btn('continue','下一个 ›','orange primary')}</div>
      </div>`)
    const screen=$('.playbox .screen')
    this.buttons=[...screen.querySelectorAll('.hot')]
    this.tool=screen.querySelector('.glove')
    $('[data-do=continue]').hidden=true
    for(const b of this.buttons){
      b.onclick=e=>{if(!e.detail)this.pick(Number(b.dataset.index))}
      b.onfocus=()=>{this.padMode=true;j.selected=Number(b.dataset.index);this.highlight()}
    }
    this.film.mount(screen,d,(scene,t,talk)=>{
      scene.jobFrame(j,t,talk)
      this.project()
    })
    this.bind(screen)
    this.choose()
    if(this.g.opts.voice)this.g.speak(prompt(d),.09)
  }
  project(){
    const j=this.job
    for(const [i,node] of this.buttons.entries()){
      const point=j.points[i]
      if(!point||node.disabled)continue
      const {u,v,width,height}=point,s=node.style
      s.left=pct(u);s.top=pct(v);s.width=pct(width);s.height=pct(height)
    }
    if(j.handle&&!j.solved){
      const {u,v,width,height}=j.handle,s=this.tool.style
      this.tool.hidden=false
      s.left=pct(u);s.top=pct(v);s.width=pct(width);s.height=pct(height)
    }else this.tool.hidden=true
  }
  bind(screen){
    const j=this.job
    const point=e=>{
      const rect=screen.getBoundingClientRect()
      return {u:(e.clientX-rect.left)/rect.width,v:(e.clientY-rect.top)/rect.height}
    }
    const at=p=>{
      let found=-1,best=Infinity
      for(const [i,c] of j.points.entries()){
        if(this.buttons[i].disabled||!nearby(c,p,1.09))continue
        const d=((c.u-p.u)/c.width)**2+((c.v-p.v)/c.height)**2
        if(d<best){best=d;found=i}
      }
      return found
    }
    const trace=p=>{
      const prev=this.pointer.prev
      const steps=clamp(Math.ceil(Math.hypot(prev.u-p.u,prev.v-p.v)*31),42)
      for(let k=1;k<=steps&&!j.solved;k++){
        const i=at({u:prev.u+(p.u-prev.u)*k/steps,v:prev.v+(p.v-prev.v)*k/steps})
        if(i>=0)this.pick(i)
      }
      this.pointer.prev=p
    }
    screen.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||j.solved)return
      e.preventDefault()
      this.padMode=false
      this.g.pad.pointer()
      screen.setPointerCapture(e.pointerId)
      const p=point(e)
      this.pointer={id:e.pointerId,prev:p,first:at(p),drag:nearby(j.handle,p,1.12)}
      if(j.swipe&&this.pointer.first>=0)this.pick(this.pointer.first)
      this.highlight()
    }
    screen.onpointermove=e=>{
      if(!this.pointer||this.pointer.id!==e.pointerId||j.solved)return
      const p=point(e)
      if(this.pointer.drag){
        const start=this.pointer.prev
        if(j.drag||Math.hypot(start.u-p.u,start.v-p.v)>.018)j.drag=p
      }
      if(j.swipe)trace(p)
    }
    const release=()=>{
      if(this.pointer&&j.solved)this.releasedAt=j.time
      this.pointer=null
      j.drag=null
    }
    screen.onpointerup=e=>{
      if(!this.pointer||this.pointer.id!==e.pointerId)return
      const p=point(e),idx=at(p),from=this.pointer.first
      if(j.swipe)trace(p)
      else if(idx>=0)this.pick(idx)
      else if(this.pointer.drag&&j.need===1&&(nearby(j.handle,p,1.34)||nearby(j.points[0],p,1.47)))this.pick(0)
      else if(this.pointer.drag&&j.h==='车'&&from===0&&p.u>0&&p.u<.73&&p.v>.1&&p.v<1)this.pick(0)
      else if(this.pointer.drag&&!j.solved)this.highlight(true)
      release()
    }
    screen.onpointercancel=screen.onlostpointercapture=release
    screen.oncontextmenu=e=>e.preventDefault()
  }
  choices(){
    const j=this.job
    return this.buttons.map((b,i)=>i).filter(i=>!j.reached.has(i)).sort((a,b)=>{
      const p=j.points[a],q=j.points[b]
      return p&&q&&Math.abs(p.v-q.v)<.13?p.u-q.u:a-b
    })
  }
  choose(){
    const j=this.job
    if(j.solved)return
    const choices=this.choices()
    if(!choices.includes(j.selected))j.selected=choices[0]
    this.highlight()
  }
  highlight(hint=false){
    const j=this.job
    for(const [i,b] of this.buttons.entries()){
      b.classList.toggle('marked',!j.solved&&this.padMode&&i===j.selected)
      b.classList.toggle('hinted',hint&&!b.disabled&&(j.many?i===j.selected:i===j.goal))
    }
  }
  move(k){
    this.padMode=true
    const j=this.job,a=this.choices()
    if(!a.length)return
    const from=j.points[j.selected]
    const dx=k===14?-1:k===15?1:0,dy=k===12?-1:k===13?1:0
    let best=-1,dist=Infinity
    if(from)for(const i of a){
      const p=j.points[i],x=p.u-from.u,y=(p.v-from.v)*.61
      const along=dx*x+dy*y,cross=Math.abs(dx*y-dy*x)
      if(along<.045)continue
      const d=along+cross*2.24
      if(d<dist){best=i;dist=d}
    }
    j.selected=best>=0?best:a[(a.indexOf(j.selected)+dx+dy+a.length)%a.length]
    this.g.sound('tap',1.26,-21)
    this.highlight()
  }
  pick(i){
    if(this.ui.active!=='showtime')return
    const {job:j,g}=this,what=j.hit(i)
    if(what==='ignore')return
    this.hinted=false
    if(what==='wrong'){
      g.sound('oops',1.1,-15)
      this.highlight(true)
      this.hinted=true
      if(g.opts.voice)g.audio.queue(['act/again',prompt(this.card)],.07)
      return
    }
    const b=this.buttons[i]
    b.disabled=true
    b.classList.remove('hinted','marked')
    $('.score').textContent=j.n+' / '+j.need
    this.film.fx(effect[j.h]||'pop',Math.min(1.9,.93+j.n*.092))
    if(what==='more'){
      const cue=countId(j.h,j.n)
      if(cue&&g.opts.voice)g.audio.count(cue)
      this.choose()
      return
    }
    const d=this.card,h=d.hanzi
    this.done.add(h)
    if(!g.shows.includes(h))g.shows.push(h)
    if(j.misses&&!g.faults.includes(d.rank))g.faults.push(d.rank)
    else if(!j.misses)g.faults=g.faults.filter(id=>id!==d.rank)
    g.stats[h]=(g.stats[h]||0)+1
    g.money+=2
    g.store_progress()
    g.sound('good',1.061,-11)
    if(g.opts.voice)g.audio.count(d.rank,.184)
    for(const b of this.buttons)b.disabled=true
    $('.playbox').classList.add('won')
    $('.task span').textContent=d.word+'　★ +2'
    const next=$('[data-do=continue]')
    next.textContent=this.single?'完成 ›':this.done.size===5?'领奖 ›':'下一个 ›'
    next.hidden=false
    this.highlight()
  }
  advance(){
    if(!this.job.solved||this.ui.active!=='showtime')return
    if(this.single||this.done.size===5)return this.finish()
    let i=this.index
    do{i=(i+1)%5}while(this.done.has(this.deck[i].hanzi))
    this.start(i)
  }
  finish(){
    const deck=this.single?[this.card]:this.deck
    const actions=this.single?btn('search','继续查字','orange primary'):btn('nextShow','下一组 ›','orange primary')
    this.ui.show('curtain',`${this.header()}<article>
      <h2>${this.single?this.card.word+'，学会啦！':'完成「'+this.title+'」啦！'}</h2>
      <div class="prizes">${deck.map(d=>`<div>${wordPic(d.image)}<strong>${d.word}</strong></div>`).join('')}</div>
      <nav>${btn('gallery','选故事')}${btn('againShow','再玩一次','teal')}${actions}</nav></article>
      <footer>已保存学习进度</footer>`)
    this.g.sound('finish',1,-9)
    if(this.g.opts.voice)this.g.speak(this.single?'act/bravo':'act/finish',.21)
  }
  tick(dt){
    if(this.ui.active!=='showtime')return
    const j=this.job
    j.time=this.film.active?this.film.t:j.time+dt
    if(!j.solved){
      if(j.elapsed>5.25&&!this.hinted){this.highlight(true);this.hinted=true}
      return
    }
    // A sweep can solve the scene halfway through a long gesture. Let
    // the child finish it and see the result before moving to the next word.
    if(this.pointer||j.time-this.releasedAt<1.12)return
    if(j.elapsed>2.493&&(!this.g.audio.pending||j.elapsed>6.17))this.advance()
  }
  action(key){
    if(key==='fleet')return this.ui.yard.open(this.g.truck,'gallery')
    const [id,value]=key.split(':')
    const ui=this.ui,g=this.g,j=this.job
    switch(id){
      case 'home':return g.navigate('map')
      case 'back':
        if(ui.active==='gallery')return g.navigate('map')
        return this.back()
      case 'chapter':return this.gallery(+value)
      case 'go':return this.start(this.index)
      case 'start':return this.start(+value)
      case 'wordSound':return g.speak(this.card.rank,0,'',true)
      case 'tell':
        if(!j.solved)this.highlight(true)
        return g.speak(j.solved?this.card.rank:prompt(this.card),0,'',true)
      case 'continue':return this.advance()
      case 'gallery':this.done.clear();return this.gallery(this.group)
      case 'nextShow':this.done.clear();return this.moveChapter(1)
      case 'againShow':
        this.done.clear()
        if(this.single)return this.play(this.index)
        return this.start(0)
      case 'search':return ui.search()
    }
  }
  key(e){
    const number=/^Numpad[0-9]$/.test(e.code)?e.code[6]:e.key
    if(/^\d$/.test(number)){
      e.preventDefault()
      const n=(+number||10)-1
      if(this.ui.active==='gallery'&&n<5)this.start(n)
      else if(this.ui.active==='showtime'){
        // Number shortcuts follow the left-to-right visual order of pairs.
        this.pick(this.job.flip&&n<2?1-n:n)
      }
      return
    }
    const k=arrows[e.key]??{Escape:1,Enter:0,' ':0,x:2,y:3,r:2}[e.key]
    if(k===undefined)return
    if(k===0&&e.target.closest('#app button')&&e.target.matches(':focus-visible'))return
    e.preventDefault()
    this.pad(k)
  }
  pad(k){
    if(k===1)return this.action('back')
    const confirm=k===0||k===9,view=this.ui.active
    if(view==='gallery'){
      if(confirm)return this.start(this.index)
      if(k===4||k===12)return this.moveChapter(-1)
      if(k===5||k===13)return this.moveChapter(1)
      if(k===14||k===15)return this.preview(this.index+(k===14?-1:1))
      if(k===3)return this.action('fleet')
      if(k===2)this.g.speak(this.card.rank,0,'',true)
    }else if(view==='showtime'){
      const j=this.job
      if(j.solved){if(confirm&&j.elapsed>.361)this.advance();return}
      if(k===2||k===3)return this.action(k===2?'tell':'wordSound')
      if(k===4||k===5)return this.move(k===4?14:15)
      if(k>=12&&k<=15)return this.move(k)
      if(confirm){
        this.padMode=true
        this.pick(j.selected)
      }
    }else if(view==='curtain'){
      const list=[...document.querySelectorAll('.prizes+nav button')]
      let i=list.indexOf(document.activeElement)
      if(confirm)return (list[i]||$('.curtain .primary')).click()
      if(k>=12&&k<=15)list[i<0?2:(i+([12,14].includes(k)?2:1))%3].focus()
    }
  }
}
module.exports=Theater
