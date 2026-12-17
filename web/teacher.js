const {explain,lookup,paint,loadPen}=require('./learn')
const {size}=require('./input')
const {snapshot,apply}=require('./progress')
const {$,btn,wordPic,speaker,term}=require('./ui')
const {items}=require('./stories')
const {playbills}=require('./siteplay/bills')
const Film=require('./film')
const Theater=require('./theater')
const Yard=require('./siteplay/yard')
const Rescue=require('./rescue')
const app=$('#app'),stage=$('#stage')
class Teacher {
  active=''
  constructor(g){
    this.g=g
    this.film=new Film(g)
    this.theater=new Theater(this)
    this.rescue=new Rescue(this)
    this.yard=new Yard(this)
    // A drag here manipulates a model. A browser fling after the drag can
    // otherwise swallow the first tap on the next scene, even on a fixed page.
    app.addEventListener('touchmove',e=>{
      if(e.cancelable&&e.target.closest('.screen'))e.preventDefault()
    },{passive:false})
    app.addEventListener('click',e=>{
      const el=e.target.closest('button[data-do]')
      if(el){
        if(e.detail>0)el.blur()
        this.action(el.dataset.do)
      }
    })
    $('#loadSave').onchange=async e=>{
      const file=e.target.files[0]
      e.target.value=''
      if(!file)return
      try{
        if(file.size>1e6)throw Error()
        const d=JSON.parse(await file.text())
        if(!d?.stats||!Number.isFinite(d.money))throw Error()
        if(!confirm(`要导入含有 ${d.money} 颗星的存档吗？当前浏览器中的进度会被替换。`))return
        apply(g,d)
        g.store_progress()
        g.review=false
        g.navigate('map')
        this.notify('已导入识字进度')
      }catch{this.notify('没有读懂这个存档，请选择有效的 journey.json')}
    }
  }
  notify(msg){
    const t=$('#toast')
    t.textContent=msg;t.classList.add('on')
    clearTimeout(this.timer)
    this.timer=setTimeout(()=>t.classList.remove('on'),2200)
  }
  hideNotice(){
    clearTimeout(this.timer)
    $('#toast').classList.remove('on')
  }
  show(view,html){
    this.hideNotice()
    this.g.silence()
    this.film.stop()
    this.g.pad.clear_motion()
    this.stopPen?.()
    this.active=view
    if(view!=='finder')this.composing=false
    stage.classList.add('learning')
    $('#game').inert=true
    app.hidden=false
    app.className=view
    app.style.backgroundImage=`linear-gradient(#02174455,#02174499),url("${ASSET.orbit}")`
    app.innerHTML=html
    size()
  }
  close(){
    this.hideNotice()
    if(this.rescue.active||this.origin==='rescue')this.rescue.leave()
    this.film.stop()
    this.stopPen?.()
    this.g.silence()
    app.hidden=true;app.replaceChildren()
    this.active=''
    this.auto=false
    this.g.pad.context=''
    stage.classList.remove('learning')
    $('#game').inert=false
    size()
  }
  search(initial=''){
    const g=this.g
    if(g.scene==='game')g.navigate('map')
    this.show('finder',`<header>${btn('back','‹ 返回')}<h1>我想学</h1></header>
      <article><form class="search" autocomplete="off"><label for="lookup">我想学</label>
      <input id="lookup" maxlength="24" placeholder="输入汉字或拼音" enterkeyhint="search" spellcheck="false" autocapitalize="off">
      ${btn('submit','查字','orange')}</form><p id="help"></p><div id="matches"></div></article>
      <footer>方向键选字　·　回车确认　·　Esc 返回</footer>`)
    const input=$('#lookup')
    input.value=initial
    this.composing=false
    input.addEventListener('compositionstart',()=>{this.composing=true})
    input.addEventListener('compositionend',()=>{this.composing=false;this.candidates()})
    input.oninput=e=>{if(!this.composing&&!e.isComposing)this.candidates()}
    input.form.onsubmit=e=>{e.preventDefault();this.submit()}
    this.candidates()
    input.focus()
    if(g.opts.voice)g.speak('finder',.18)
  }
  candidates(){
    const text=$('#lookup').value.trim()
    const g=this.g
    const recent=g.recent.length?g.recent:Array.from('大车猫狗火星')
    this.found=text?lookup(DATA[0],text).map(d=>g.by_char[d[0]]):recent.map(h=>g.by_char[h])
    $('#help').textContent=text?(this.found.length?'选一个字，或者按回车学第一个字':'暂时没找到，试试「大」或 da4'):(g.recent.length?'最近查过':'试试「大」、da 或 da4')
    $('#matches').innerHTML=this.found.slice(0,24).map(d=>btn('learn:'+d.hanzi,`<small>${d.pinyin}</small>${d.hanzi}`,'candidate')).join('')
  }
  submit(){
    if(this.composing)return
    if(this.found.length&&$('#lookup').value.trim())this.learn(this.found[0].hanzi)
    else $('#lookup').focus()
  }
  learn(h){
    const g=this.g
    g.recent=[h,...g.recent.filter(c=>c!==h)].slice(0,40)
    g.store_progress()
    this.teach([g.by_char[h]],'lookup')
  }
  teach(deck,origin,index=0){
    this.deck=deck
    this.index=index
    this.origin=origin
    this.auto=origin==='round'||origin==='story'
    this.lesson()
  }
  tick(dt){
    if(!this.g.pad.has_focus||document.hidden)return
    if(this.yard.active)return this.yard.tick(dt)
    if(this.rescue.active)return this.rescue.tick(dt)
    this.film.tick(dt)
    if(this.active!=='lesson')return this.theater.tick(dt)
    this.elapsed+=dt
    if((!this.g.opts.voice||!this.g.audio.ctx)&&!this.manual){
      const p=this.elapsed%6
      this.caption(p<3?this.initial:'s')
    }
    if(!this.auto||this.film.playingWithToy)return
    // Waiting for the actual end of the queue respects slower connections.
    // If a file never arrives, the child can still move on or press Play.
    const waiting=this.g.audio.pending&&this.g.audio.ctx?.state==='running'
    if(!waiting)this.quiet+=dt
    if(this.elapsed>=this.duration&&(this.quiet>=.36||this.elapsed>=26)){
      if(this.origin==='story')this.theater.play(this.index)
      else if(++this.index<this.deck.length)this.lesson()
      else this.g.launch()
    }
  }
  siteGame(){
    const g=this.g
    g.navigate('map')
    g.activate('shuffle')
  }
  hold(){
    if(this.rescue.active)return this.rescue.hold()
    if(!this.auto)return
    this.auto=false
    const toggle=$('[data-do=auto]')
    if(toggle)toggle.textContent='继续领读'
  }
  select(index){
    if(index>=0&&index<this.deck.length){
      this.hold()
      this.index=index
      this.lesson()
    }
  }
  lesson(){
    const g=this.g,deck=this.deck,i=this.index,d=deck[i],n=d.rank
    const book=this.origin==='book',single=this.origin==='lookup',round=this.origin==='round',story=this.origin==='story',last=i===deck.length-1
    const {hanzi:h,word:w}=d,skit=d.yard==null&&items[h]
    const [label,tip]=explain(h,d.strokes)
    this.initial=skit?'k':'m'
    this.part=this.film.cast(d)
    this.ids={word:d.say||n,english:d.en||'e'+n,m:d.meaningId||'m'+n,h:'h'+n,s:d.example||'s'+n,j:this.part.voice,k:'k'+n}
    const ids=this.ids
    this.lines=[ids.word,ids.english,...(skit?[ids.j,ids.k]:[ids.m,ids.h]),ids.s]
    this.elapsed=this.quiet=0
    this.duration=6
    this.manual=false
    this.currentCaption=''
    const nav=round||story?btn('auto',this.auto?'暂停领读':'继续领读','auto'):(i?btn('prev','‹ 上一个'):'')
    const play=this.origin==='priority'?'玩这五个字':this.origin==='yard'?'回到工地':book?'回识字本':round?'开始玩':story?'我来帮忙':single?'挖宝找字':this.origin==='rescue'?'继续开车':last?'回到暂停':'下一个 ›'
    const steps=deck.length<2?'':deck.map((x,j)=>btn('card:'+j,`<span>${x.hanzi}</span>`,j===i?'now':j<i?'done':'')).join('')
    const caption={
      m:h+'，'+d.meaning+'。',h:tip,s:d.sentence.replace(w,term(d)),
      j:this.part.line,...(skit?{k:skit.hint}:{})
    }
    const captions=Object.entries(caption).map(([key,line])=>`<span data-cue="${key}" hidden>${line}</span>`).join('')
    const roundTitle=g.travel.active?'星球任务':g.TITLES[g.mode]
    const title=['yard','priority'].includes(this.origin)?'工程车学字':book?'识字本':single?'我想学':round?roundTitle+' · 一起读':story?this.theater.title:this.origin==='rescue'?'汉字变形车':'复习这一组'
    const playStory=(single||book)&&(skit||playbills[h])?btn('storyFor','玩这个词','teal'):''
    const drive=(single||book)&&this.rescue.levelFor(h)>=0?btn('driveFor','开变形车','teal'):''
    const truck=single||book?g.trucks[this.yard.related(h)]:null
    const vehicle=truck?btn('workFor',`<img src="${ASSET[truck.id]}" alt="">开${truck.name} ›`,'orange toYard'):''
    const key=g.pad.active&&g.pad.device>=0?'A':'回车'
    this.show('lesson',`<header>${btn('back','‹ 返回')}<h1>${title}</h1>
      ${vehicle}<div class="steps" aria-label="选字听讲解">${steps}</div></header>
      <article class="teach"><aside>
        <h2>${d.pinyin}</h2>
        <button type="button" class="paper" data-do="pen" aria-label="重播笔顺，${d.strokes} 画"><canvas width="600" height="600"></canvas><span>${h}</span></button>
        <div class="vocab">
          <button type="button" class="example" data-do="word" aria-label="听读音，${w}">
            <small style="font-size:${Math.min(32,Math.floor(655/d.word_pinyin.length))}px">${d.word_pinyin}</small>
            <h2 style="font-size:${Math.min(72,Math.floor(342/w.length))}px">${term(d)}</h2>
          </button>
          <button class="english" type="button" data-do="english" aria-label="听英语，${d.english}">${speaker}<span lang="en" style="font-size:${Math.min(26,Math.floor(472/d.english.length))}px">${d.english}</span></button>
        </div>
      </aside>
      <section>
        <button type="button" class="screen" data-do="movie" aria-label="${w}，轻点听配音，左右拖动${this.part.turntable?'旋转':'播放'}">
          <svg class="swipeHint" viewBox="0 0 72 46" aria-hidden="true">
            <path d="M15 14H57M21 7l-8 7 8 7M51 7l8 7-8 7" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M31 25V13q3-7 7 0v8l10 3q5 3 1 13l-3 5H32l-9-11q-3-6 4-5l4 3z" fill="#ffe080" stroke="#173d6b" stroke-width="2"/>
          </svg>
        </button>
        <div class="meaning">
          ${btn('meaning','说文解字')}
          ${btn('sentence','例句','sentence')}
          <div class="subtitles" aria-live="polite" aria-label="${label}和例句">${captions}</div>
        </div>
      </section></article>
      <nav class="lessonNav">
        <div>${nav}${btn('pen','笔顺 · '+d.strokes+' 画','teal')}${btn('read',speaker+'再听一遍')}</div>
        <div>${playStory}${drive}${btn(round?'launch':'next',play+`<kbd>${key}</kbd>`,'orange primary')}</div>
      </nav>`)
    this.caption(this.initial)
    this.film.mount($('.screen'),d)
    this.pen()
    if(g.opts.voice){this.read();if(!g.audio.ctx)this.manual=false}
  }
  caption(key){
    if(key===this.currentCaption)return
    const node=$('.subtitles [data-cue="'+key+'"]')
    if(!node)return
    for(const n of $('.subtitles').children)n.hidden=n!==node
    this.currentCaption=key
    const on=(id,active)=>$('[data-do='+id+']').setAttribute('aria-pressed',String(active))
    on('sentence',key==='s')
    on('meaning','mhk'.includes(key))
  }
  read(lines=this.lines){
    const d=this.deck[this.index]
    this.manual=true
    this.film.speak(0)
    this.g.audio.queue(lines,0,(id,duration)=>{
      if(this.active!=='lesson'||this.deck[this.index]!==d)return
      const ids=this.ids
      $('.english').classList.toggle('reading',id===ids.english)
      const spoken=id===String(ids.word)
      this.film.speak(id===ids.j||spoken?duration:0)
      if(spoken)this.caption(this.initial)
      else for(const key of ['m','h','j','k','s'])if(id===ids[key])this.caption(key)
    })
  }
  pen(){
    this.stopPen?.()
    this.stopPen=paint($('.paper canvas'),DATA[0][this.deck[this.index].rank-1],loadPen(DATA[0]),this.auto?this.duration:0)
  }
  result(d){
    const g=this.g
    this.show('centered',`<article>${wordPic(d.image)}<h1>找到「${d.hanzi}」啦！</h1>
      <p>${d.word}　·　获得 ${g.earned+g.bonus} 颗星</p>
      <nav>${btn('home','回首页')}${btn('retry','重练这个字')}${btn('search','继续查字','orange primary')}</nav></article>`)
    g.speak(d.rank)
  }
  options(){
    const g=this.g
    this.show('centered',`<article><h1>教学与进度</h1>
      <nav>${btn('toggle','课前教学　'+(g.opts.teach?'开':'关'),g.opts.teach?'teal':'')}</nav>
      <p>在首页直接打拼音，或按 / 输入汉字。</p>
      <p>听 qinqin 讲汉字，顺便听一遍英语。</p>
      <nav>${btn('save','导出存档')}${g.scene!=='game'?btn('load','导入存档'):''}</nav>
      <p>当前进度保存在这个浏览器。导入支持电脑版的 journey.json。</p>
      <a href="${COPY}" ${PEN?'download="星爪识字队-许可.txt"':'target="_blank" rel="noopener"'}>素材来源和许可</a>
      <nav>${btn('back','完成','orange primary')}</nav></article>`)
  }
  rest(){
    this.show('centered',`<article><img class="buddy" src="${ASSET['pet'+this.g.pet]}" alt=""><h1>下次再见！</h1>
      <p>${this.g.warned?'请先导出存档，再关闭页面。':'已保存进度，可以关闭页面了。'}</p><nav>${btn('save','导出存档')}${btn('home','继续玩','primary orange')}</nav></article>`)
  }
  action(a){
    if(this.yard.active)return this.yard.action(a)
    if(this.rescue.active)return this.rescue.action(a)
    const g=this.g
    g.sound('tap',1,-14)
    if(this.theater.active)return this.theater.action(a)
    if(a.startsWith('learn:'))return this.learn(a.slice(6))
    if(a.startsWith('card:'))return this.select(Number(a.slice(5)))
    switch(a){
      case 'back':
        if(this.active==='lesson'){
          if(this.origin==='yard')return this.yard.show()
          if(this.origin==='round')return g.navigate(g.travel.active?'missions':'map')
          if(this.origin==='lookup')return this.search()
          if(this.origin==='story')return this.theater.back()
          if(this.origin==='rescue')return this.rescue.returnFromLesson(true)
        }
        if(this.active==='centered'&&(!g.overlay||g.overlay==='exit'))return g.navigate('map')
        this.close();break
      case 'launch':g.launch();break
      case 'workFor':return this.yard.visit()
      case 'driveFor':{
        const level=this.rescue.levelFor(this.deck[this.index].hanzi)
        if(level>=0)this.rescue.open(level)
        break
      }
      case 'auto':
        if(this.auto){this.hold();g.silence();this.film.speak(0);$('.english').classList.remove('reading')}
        else{this.auto=true;this.lesson()}
        break
      case 'prev':this.select(this.index-1);break
      case 'next':
        if(this.origin==='priority')return this.siteGame()
        if(this.origin==='yard')return this.yard.show()
        if(this.origin==='rescue')return this.rescue.returnFromLesson(false)
        if(this.origin==='story')return this.theater.play(this.index)
        if(this.index+1<this.deck.length)this.select(this.index+1)
        else if(this.origin==='lookup')g.practice(this.deck[0])
        else if(this.origin==='round')g.launch()
        else this.close()
        break
      case 'home':g.navigate('map');break
      case 'pen':this.hold();this.pen();break
      case 'read':this.hold();this.read();break
      case 'meaning':
      case 'sentence':
      case 'word':
      case 'movie':
      case 'english':{
        this.hold()
        const {word,english,m,h,s,j}=this.ids
        const ids={movie:[j],word:[word],english:[english],meaning:[m,h],sentence:[s]}
        if(a==='movie')this.film.poke()
        if(a==='meaning'||a==='sentence')this.caption(a==='sentence'?'s':'m')
        this.read(ids[a])
        break
      }
      case 'storyFor':this.theater.forWord(this.deck[this.index].hanzi);break
      case 'submit':this.submit();break
      case 'retry':g.practice(g.card());break
      case 'search':this.search();break
      case 'toggle':g.opts.teach=!g.opts.teach;g.store_progress();this.options();break
      case 'save':{
        const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(g))],{type:'application/json'}))
        const a=document.createElement('a');a.href=url;a.download='journey.json';a.click()
        setTimeout(()=>URL.revokeObjectURL(url),2000);break
      }
      case 'load':$('#loadSave').click();break
    }
  }
  key(e){
    if(this.yard.active)return this.yard.key(e)
    if(this.rescue.active)return this.rescue.key(e)
    if(e.repeat||this.composing)return
    if(this.theater.active)return this.theater.key(e)
    if(e.key==='Escape'){e.preventDefault();return this.action('back')}
    if(this.active==='finder'&&e.target===$('#lookup')){
      if(!['ArrowUp','ArrowDown'].includes(e.key))return
      e.preventDefault();$('.candidate')?.focus();return
    }
    if(this.active==='lesson'){
      if(e.key.toLowerCase()==='v'&&$('[data-do=workFor]')){
        e.preventDefault();this.action('workFor');return
      }
      if(['a','d'].includes(e.key.toLowerCase())){
        e.preventDefault();this.film.moveToy(e.key.toLowerCase()==='a'?-.083:.083);return
      }
      if(['Enter',' '].includes(e.key)&&!e.target.closest('#app button')){
        e.preventDefault();this.action(this.origin==='round'?'launch':'next');return
      }
      if(['round','story'].includes(this.origin)&&e.key.toLowerCase()==='p'){e.preventDefault();this.action('auto');return}
      const number=/^Numpad[1-5]$/.test(e.code)?e.code[6]:e.key
      if(/^[1-5]$/.test(number)){e.preventDefault();this.select(Number(number)-1);return}
    }
    const button={ArrowLeft:14,ArrowRight:15,ArrowUp:12,ArrowDown:13,x:2,y:3}[e.key]
    if(button!==undefined){e.preventDefault();this.pad(button)}
    else if(e.key==='Enter'&&!e.target.closest('#app')){e.preventDefault();this.pad(0)}
  }
  pad(k){
    if(this.yard.active)return this.yard.pad(k)
    if(['priority','yard'].includes(this.origin)&&this.active==='lesson'&&(k===15||k===5))return this.select(this.index+1)
    if(this.rescue.active)return this.rescue.pad(k)
    if(this.theater.active)return this.theater.pad(k)
    if(k===1)return this.action('back')
    if(this.active==='lesson'){
      if(['round','story'].includes(this.origin)){
        if(k===9||k===0)return this.action(this.origin==='round'?'launch':'next')
        if(k===5||k===15)return this.select(this.index+1)
        if(k===12||k===13)return this.action('auto')
      }
      if(k===8&&$('[data-do=workFor]'))return this.action('workFor')
      if((k===9||k===13)&&$('[data-do=driveFor]'))return this.action('driveFor')
      if((k===9||k===12)&&$('[data-do=storyFor]'))return this.action('storyFor')
      const op={0:'next',2:'pen',3:'read',6:'english',7:'sentence',4:'prev',5:'next',14:'prev',15:'next'}[k]
      if(op)this.action(op)
      return
    }
    const buttons=[...app.querySelectorAll(this.active==='finder'?'.candidate':'button')]
    let i=buttons.indexOf(document.activeElement)
    if(k===0){
      if(i>=0)buttons[i].click()
      else ($('.primary')||buttons[0])?.click()
    }
    if(k>=12&&k<=15&&buttons.length){
      const cols=this.active==='finder'?6:1
      if(i<0)i=0
      else i=(i+[ -cols,cols,-1,1 ][k-12]+buttons.length*6)%buttons.length
      buttons[i].focus()
    }
  }
}
module.exports=Teacher
