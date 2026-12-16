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
      if(el)this.action(el.dataset.do)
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
    this.g.pad.context=''
    stage.classList.remove('learning')
    size()
  }
  search(){
    const g=this.g
    if(g.scene==='game')g.navigate('map')
    this.show('finder',`<header>${btn('back','‹ 返回')}<h1>我想学</h1></header>
      <article><form class="search" autocomplete="off"><label for="lookup">我想学</label>
      <input id="lookup" maxlength="24" placeholder="输入汉字或拼音" enterkeyhint="search" spellcheck="false" autocapitalize="off">
      ${btn('submit','查字','orange')}</form><p id="help"></p><div id="matches"></div></article>
      <footer>方向键选字　·　回车确认　·　Esc 返回</footer>`)
    const input=$('#lookup')
    this.composing=false
    input.addEventListener('compositionstart',()=>{this.composing=true})
    input.addEventListener('compositionend',()=>{this.composing=false;this.candidates()})
    input.oninput=e=>{if(!this.composing&&!e.isComposing)this.candidates()}
    input.form.onsubmit=e=>{e.preventDefault();this.submit()}
    this.candidates()
    input.focus()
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
    this.lesson()
  }
  lesson(){
    const g=this.g,deck=this.deck,i=this.index,d=deck[i]
    const single=this.origin==='lookup',last=i===deck.length-1
    const {hanzi:h,word:w,target_index:t}=d
    const word=w.slice(0,t)+'<strong>'+h+'</strong>'+w.slice(t+1)
    const [label,story]=explain(h,d.strokes)
    this.lines=[d.rank,{text:d.meaning+'。'+story},'s'+d.rank]
    const next=last?(single?'挖宝找字':this.origin==='pause'?'回到暂停':'出发！'):'下一个 ›'
    const task=single?'准备好了吗？去宝石里找找这个字！':g.travel.active?g.travel.stage().story:'下一站　'+g.TITLES[g.mode]
    this.show('lesson',`<header>${btn('back','‹ 返回')}<h1>${single?'我想学':'出发前，认一认'}</h1>
      <div class="steps">${deck.map((x,j)=>`<span class="${j===i?'now':j<i?'done':''}">${x.hanzi}</span>`).join('')}</div>
      ${this.origin==='round'?btn('launch','直接出发','teal'):''}</header>
      <article class="teach"><aside>
      <h2>${d.pinyin}</h2><button class="paper" data-do="pen" aria-label="重播笔顺"><canvas width="600" height="600"></canvas><span>${h}</span></button>
      <nav>${btn('pen',`▶ 笔顺 · ${d.strokes} 画`,'teal')}${btn('read','再听一遍')}</nav></aside>
      <section><div class="example">${wordPic(d.image)}<div><small>${d.word_pinyin}</small><h2>${word}</h2></div></div>
      <div class="meaning"><h3>说文解字</h3><p>${h}，${d.meaning}。</p><p><b>${label}</b> ${story}</p></div>
      <button class="sentence" data-do="sentence"><img src="${ASSET['pet'+g.pet]}" alt=""><span>${d.sentence.replace(w,word)}</span></button>
      </section></article><nav class="lessonNav">${i?btn('prev','‹ 上一个'):'<span></span>'}<b>${task}</b>${btn('next',next,'orange primary')}</nav>`)
    this.pen()
    if(g.opts.voice)this.read()
  }
  read(){this.g.audio.queue(this.lines.slice())}
  pen(){
    this.stopPen?.()
    this.stopPen=paint($('.paper canvas'),DATA[0][this.deck[this.index].rank-1],loadPen(DATA[0]))
  }
  result(d){
    const g=this.g
    this.show('centered',`<article>${wordPic(d.image)}<h1>找到「${d.hanzi}」啦！</h1>
      <p>${d.word}　·　获得 ${g.earned+g.bonus} 颗星</p>
      <nav>${btn('home','回地图')}${btn('retry','再玩一次')}${btn('search','继续查字','orange primary')}</nav></article>`)
    g.speak(d.rank)
  }
  options(){
    const g=this.g
    this.show('centered',`<article><h1>教学与进度</h1>
      <nav>${btn('toggle','课前教学　'+(g.opts.teach?'开':'关'),g.opts.teach?'teal':'')}</nav>
      <p>地图和识字本上按 / 可以单独查字。</p>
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
    switch(a){
      case 'back':
        if(this.active==='lesson'){
          if(this.origin==='round')return g.navigate(g.travel.active?'missions':'map')
          if(this.origin==='lookup')return this.search()
        }
        if(this.active==='centered'&&(!g.overlay||g.overlay==='exit'))return g.navigate('map')
        this.close();break
      case 'launch':g.launch();break
      case 'prev':if(this.index){this.index--;this.lesson()}break
      case 'next':
        if(this.index+1<this.deck.length){this.index++;this.lesson()}
        else if(this.origin==='lookup')g.practice(this.deck[0])
        else if(this.origin==='round')g.launch()
        else this.close()
        break
      case 'home':g.navigate('map');break
      case 'pen':this.pen();break
      case 'read':this.read();break
      case 'sentence':g.speak('s'+this.deck[this.index].rank,0,'',true);break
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
    if(this.active==='lesson'&&['Enter',' '].includes(e.key)&&!e.target.closest('#app button')){
      e.preventDefault();this.action('next');return
    }
    const button={ArrowLeft:14,ArrowRight:15,ArrowUp:12,ArrowDown:13,x:2,y:3}[e.key]
    if(button!==undefined){e.preventDefault();this.pad(button)}
    else if(e.key==='Enter'&&!e.target.closest('#app')){e.preventDefault();this.pad(0)}
  }
  pad(k){
    if(k===1)return this.action('back')
    if(this.active==='lesson'){
      if(k===9&&this.origin==='round')return this.action('launch')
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
