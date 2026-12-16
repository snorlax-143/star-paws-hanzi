const {explain,lookup,paint,loadPen}=require('./learn')
const {size}=require('./input')
const {snapshot,apply}=require('./progress')
const $=q=>document.querySelector(q)
const app=$('#app'),stage=$('#stage')
const btn=(id,text,cls='')=>`<button type="button" data-do="${id}" class="${cls}">${text}</button>`
const wordPic=n=>`<span class="wordpic" style="background-image:url(${ASSET['w'+(n>>6)]});background-position:${n%8*100/7}% ${((n>>3)%8)*100/7}%"></span>`
class Teacher {
  active=''
  constructor(g){
    this.g=g
    app.addEventListener('click',e=>{
      const el=e.target.closest('button[data-do]')
      if(el){
        if(e.detail>0&&this.active==='lesson')el.blur()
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
  show(view,html){
    this.g.silence()
    this.g.pad.clear_motion()
    this.stopPen?.()
    this.active=view
    stage.classList.add('learning')
    app.hidden=false
    app.className=view
    app.style.backgroundImage=`linear-gradient(#02174455,#02174499),url("${ASSET.orbit}")`
    app.innerHTML=html
    size()
  }
  close(){
    this.stopPen?.()
    this.g.silence()
    app.hidden=true;app.replaceChildren()
    this.active=''
    this.auto=false
    this.g.pad.context=''
    stage.classList.remove('learning')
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
  teach(deck,origin){
    this.deck=deck;this.index=0;this.origin=origin
    this.auto=origin==='round'
    this.lesson()
  }
  // The game itself stays frozen behind the lesson. Keep the wait bounded on
  // a slow network and never start a round unattended in another tab.
  tick(dt){
    if(this.active!=='lesson'||!this.auto||!this.g.pad.has_focus||document.hidden)return
    this.elapsed+=dt
    const waiting=this.g.audio.pending&&this.g.audio.ctx?.state==='running'
    if(!waiting)this.quiet+=dt
    if(this.elapsed>=this.duration&&(this.quiet>=.36||this.elapsed>=7)){
      if(++this.index<this.deck.length)this.lesson()
      else this.g.launch()
    }
  }
  hold(){
    if(!this.auto)return
    this.auto=false
    const toggle=$('[data-do=auto]')
    if(toggle)toggle.textContent='继续领读'
    const label=$('#autoLabel')
    if(label)label.textContent='点上面的字，听详细讲解'
  }
  select(index){
    if(index>=0&&index<this.deck.length){
      this.hold()
      this.index=index
      this.lesson()
    }
  }
  lesson(){
    const g=this.g,deck=this.deck,i=this.index,d=deck[i]
    const single=this.origin==='lookup',round=this.origin==='round',last=i===deck.length-1
    const {hanzi:h,word:w,target_index:t}=d
    const word=w.slice(0,t)+'<strong>'+h+'</strong>'+w.slice(t+1)
    const [label,story]=explain(h,d.strokes)
    this.lines=[d.rank,'m'+d.rank,'h'+d.rank,'s'+d.rank]
    this.elapsed=this.quiet=0
    this.duration=Math.max(2.5,Math.min(3.7,d.strokes*.21+.8))
    const task=single?'去宝石里找找这个字！':g.travel.active?g.travel.stage().story:g.TITLES[g.mode]
    const nav=round?btn('auto',this.auto?'暂停领读':'继续领读','auto'):(i?btn('prev','‹ 上一个'):'<span></span>')
    const play=round?'开始玩':single?'挖宝找字':last?'回到暂停':'下一个 ›'
    const hint=this.auto?'认完自动开始':round?'点上面的字，听详细讲解':''
    const steps=deck.map((x,j)=>btn('card:'+j,`<span>${x.hanzi}</span>`,j===i?'now':j<i?'done':'')).join('')
    this.show('lesson',`<header>${btn('back','‹ 返回')}<h1>${single?'我想学':round?'一起读一读':'复习这一组'}</h1>
      <div class="steps" aria-label="选字听讲解">${steps}</div></header>
      <article class="teach"><aside>
      <h2>${d.pinyin}</h2><button class="paper" data-do="pen" aria-label="重播笔顺"><canvas width="600" height="600"></canvas><span>${h}</span></button>
      <nav>${btn('pen',`▶ 笔顺 · ${d.strokes} 画`,'teal')}${btn('read','听讲解')}</nav></aside>
      <section><div class="example">${wordPic(d.image)}<div><small>${d.word_pinyin}</small><h2>${word}</h2></div></div>
      <div class="meaning"><h3>说文解字</h3><p>${h}，${d.meaning}。</p><p><b>${label}</b> ${story}</p></div>
      <button class="sentence" data-do="sentence"><img src="${ASSET['pet'+g.pet]}" alt=""><span>${d.sentence.replace(w,word)}</span></button>
      </section></article><nav class="lessonNav">${nav}<b>${task}<small id="autoLabel">${hint}</small></b>
        ${btn(round?'launch':'next',play+(round?`<kbd>${g.pad.active&&g.pad.device>=0?'A':'回车'}</kbd>`:''),'orange primary')}</nav>`)
    this.pen()
    if(g.opts.voice){
      if(this.auto)g.speak(d.rank)
      else this.read()
    }
  }
  read(){this.g.audio.queue(this.lines.slice())}
  pen(){
    this.stopPen?.()
    this.stopPen=paint($('.paper canvas'),DATA[0][this.deck[this.index].rank-1],loadPen(DATA[0]),this.auto?this.duration:0)
  }
  result(d){
    const g=this.g
    this.show('centered',`<article>${wordPic(d.image)}<h1>找到「${d.hanzi}」啦！</h1>
      <p>${d.word}　·　获得 ${g.earned+g.bonus} 颗星</p>
      <nav>${btn('home','回地图')}${btn('retry','重练这个字')}${btn('search','继续查字','orange primary')}</nav></article>`)
    g.speak(d.rank)
  }
  options(){
    const g=this.g
    this.show('centered',`<article><h1>教学与进度</h1>
      <nav>${btn('toggle','课前教学　'+(g.opts.teach?'开':'关'),g.opts.teach?'teal':'')}</nav>
      <p>在地图直接打拼音，或按 / 输入汉字。</p>
      <p>qinqin 普通话领读已随游戏打包。</p>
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
    const g=this.g
    g.sound('tap',1,-14)
    if(a.startsWith('learn:'))return this.learn(a.slice(6))
    if(a.startsWith('card:'))return this.select(Number(a.slice(5)))
    switch(a){
      case 'back':
        if(this.active==='lesson'){
          if(this.origin==='round')return g.navigate(g.travel.active?'missions':'map')
          if(this.origin==='lookup')return this.search()
        }
        if(this.active==='centered'&&(!g.overlay||g.overlay==='exit'))return g.navigate('map')
        this.close();break
      case 'launch':g.launch();break
      case 'auto':
        if(this.auto){this.hold();g.silence()}
        else{this.auto=true;this.lesson()}
        break
      case 'prev':this.select(this.index-1);break
      case 'next':
        if(this.index+1<this.deck.length)this.select(this.index+1)
        else if(this.origin==='lookup')g.practice(this.deck[0])
        else if(this.origin==='round')g.launch()
        else this.close()
        break
      case 'home':g.navigate('map');break
      case 'pen':this.hold();this.pen();break
      case 'read':this.hold();this.read();break
      case 'sentence':this.hold();g.speak('s'+this.deck[this.index].rank,0,'',true);break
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
    if(e.repeat||this.composing)return
    if(e.key==='Escape'){e.preventDefault();return this.action('back')}
    if(this.active==='finder'&&e.target===$('#lookup')){
      if(!['ArrowUp','ArrowDown'].includes(e.key))return
      e.preventDefault();$('.candidate')?.focus();return
    }
    if(this.active==='lesson'){
      if(['Enter',' '].includes(e.key)&&!e.target.closest('#app button')){
        e.preventDefault();this.action(this.origin==='round'?'launch':'next');return
      }
      if(this.origin==='round'&&e.key.toLowerCase()==='p'){e.preventDefault();this.action('auto');return}
      const number=/^Numpad[1-5]$/.test(e.code)?e.code[6]:e.key
      if(/^[1-5]$/.test(number)){e.preventDefault();this.select(Number(number)-1);return}
    }
    const button={ArrowLeft:14,ArrowRight:15,ArrowUp:12,ArrowDown:13,x:2,y:3}[e.key]
    if(button!==undefined){e.preventDefault();this.pad(button)}
    else if(e.key==='Enter'&&!e.target.closest('#app')){e.preventDefault();this.pad(0)}
  }
  pad(k){
    if(k===1)return this.action('back')
    if(this.active==='lesson'){
      if(this.origin==='round'){
        if(k===9||k===0)return this.action('launch')
        if(k===12||k===13)return this.action('auto')
      }
      const op={0:'next',2:'pen',3:'read',4:'prev',5:'next',14:'prev',15:'next'}[k]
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
