const {explain,paint,loadPen,lookup}=require('./learn')
const {play}=require('./play')
const [cards,missions,fleet]=DATA
const byChar=new Map(cards.map(d=>[d[0],d]))
const $=(q,scope=document)=>scope.querySelector(q)
const stage=$('#stage'),app=$('#app'),overlay=$('#overlay'),toast=$('#toast')
const names=['挖宝工地','萌宠翻翻乐','星舰出击','机甲对决','飞车赛道','弹跳救援','造词工厂','星球任务']
const scenes=['mine','meadow','orbit','arena','racing','skypark','workshop']
const pets=['星豆','布丁','橘子','阿巧','棉花糖','小青龙']
const petCost=[0,0,0,15,42,80]
const intro='车狗猫山水火星小大飞'
const key='starpaws:web:1'
const save={stars:0,pet:0,truck:0,round:0,master:{},miss:[],wins:[],sound:true,voice:true,recent:[]}
let storage=true
try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{storage=false}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(save))}catch{storage=false}
}
function size(){
  const tall=innerHeight>innerWidth
  stage.classList.toggle('tall',tall)
  stage.style.transform=`translate(-50%,-50%) scale(${Math.min(innerWidth/stage.offsetWidth,innerHeight/stage.offsetHeight)})`
}
size()
addEventListener('resize',size)
let screen='',mode=0,list=[],at=0,mission=-1,study=false,session,homeFocus=0,source='course',previous=()=>home()
let speakText='',ctx,timer,chosen,overlayType='',pad=false,cleanPen=()=>{}
function speak(txt=speakText) {
  speakText=txt
  if(!('speechSynthesis' in window))return
  speechSynthesis.cancel()
  if(!txt||!save.voice)return
  const u=new SpeechSynthesisUtterance(txt)
  u.lang='zh-CN';u.rate=.86
  const v=speechSynthesis.getVoices().find(v=>/^zh[-_]CN/i.test(v.lang)&&v.localService)
  if(v)u.voice=v
  speechSynthesis.speak(u)
}
function sound(good=true,small=false){
  if(!save.sound||!window.AudioContext)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const notes=small?[630]:good?[520,660,780,1040]:[392,330]
  notes.forEach((hz,i)=>{
    const n=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.079
    n.frequency.value=hz;n.connect(g);g.connect(ctx.destination)
    g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22)
    n.start(t);n.stop(t+.24)
  })
}
function msg(text){
  clearTimeout(timer)
  toast.textContent=text;toast.classList.add('on')
  timer=setTimeout(()=>toast.classList.remove('on'),2050)
}
const pic=(name,cl='')=>typeof name==='number'?`<span class="wordpic ${cl}" style="background-image:url(${ASSET['w'+(name>>6)]});background-position:${name%8*100/7}% ${((name>>3)%8)*100/7}%"></span>`:`<img class="${cl}" src="${ASSET[name]}" draggable="false" alt="">`
const button=(action,text,cl='',options='')=>`<button type="button" data-do="${action}" class="${cl}" ${options}>${text}</button>`
const stars=()=>`<span class="stars">${pic('star')}<b>${save.stars}</b></span>`
const back=(title,other='')=>`<header>${button('back','‹ 返回','back')}<h1>${title}</h1>${other}${stars()}</header>`
const footer=t=>`<footer>${t}</footer>`
const syllables=d=>`<span class="ruby">${d[1]}</span>${d[0]}`
function select(el,force=false){
  if(!el||el.disabled)return
  chosen?.classList.remove('chosen')
  chosen=el
  if(pad||force)el.classList.add('chosen')
  if(document.activeElement.tagName==='INPUT'&&document.activeElement!==el&&pad)document.activeElement.blur()
}
function set(view,markup,bg='orbit',focus='.primary'){
  cleanPen()
  session?.stop();session=null
  app.inert=false;overlay.close();overlayType=''
  toast.classList.remove('on')
  speak('')
  stage.style.backgroundImage=`url("${ASSET[bg]}")`
  screen=view;app.className=view;app.innerHTML=markup
  select($(focus,app)||$('button',app))
}
function course(){
  if(save.round<2)return intro.slice(save.round*5,save.round*5+5)
  return cards.slice((save.round-2)*5,(save.round-1)*5).map(x=>x[0]).join('')
}
const lessonName=()=>save.round<2?'启航课 '+(save.round+1):`第 ${Math.floor(save.round/2)} 课 · ${save.round%2?'下':'上'}`
const inputBox=()=>`<form class="search" autocomplete="off"><label for="lookup">我想学</label><input id="lookup" maxlength="24" placeholder="输入汉字或拼音" enterkeyhint="search" spellcheck="false" autocapitalize="off">${button('search','查字','orange')}</form><div id="matches" hidden></div>`
function home(){
  previous=home
  set('home',`<header>${pic('logo','logo')}${stars()}${button('book','识字本')}${button('garage',pic('box')+'伙伴车库','violet')}${button('settings','⚙','round','aria-label="设置"')}</header>
  <div class="worlds">${names.map((n,i)=>button('isle:'+i,`${pic('isle'+i)}<span>${n} <small>▶</small></span>${i===7?`<em>${save.wins.length} / 36</em>`:''}`,'isle c'+i,`style="--n:${i}"`)).join('')}</div>
  <div class="dock">${pic('pet'+save.pet,'guide')}<div class="lookupBox">${inputBox()}</div>
  ${button('course',`<span>${lessonName()}</span><b>${[...course()].join(' ')}</b> ›`,'course')}</div>
  ${footer(storage?'按 / 查字　·　方向键选择　·　回车 / A 确认　·　Esc / B 返回　·　Y 任务　·　LB 识字本　·　RB 车库':'此浏览器未开启本地存储，关闭后进度会丢失')}`,'orbit','.c'+homeFocus)
  setupSearch()
}
let composing=false,results=[]
function setupSearch(){
  composing=false;results=[]
  const input=$('#lookup')
  input.form.onsubmit=e=>{e.preventDefault();if(!composing)search()}
  input.addEventListener('compositionstart',()=>{composing=true})
  input.addEventListener('compositionend',()=>{composing=false;refresh()})
  input.oninput=e=>{if(!composing&&!e.isComposing)refresh()}
  function refresh(){
    const q=input.value.trim(),matches=$('#matches')
    results=q?lookup(cards,q):[]
    matches.hidden=!q
    matches.innerHTML=results.length?results.slice(0,24).map(d=>button('learn:'+d[0],syllables(d),'candidate')).join(''):'<span>暂时没找到，试试“大”或“da”。</span>'
  }
  input.onkeydown=e=>{
    if(composing||e.isComposing||e.keyCode===229)return
    if(e.key==='Escape'){e.preventDefault();input.value='';refresh();input.blur()}
    if(['ArrowUp','ArrowDown'].includes(e.key)&&results.length){e.preventDefault();input.blur();pad=true;select($('.candidate'))}
  }
}
function search(){
  if(composing)return
  const input=$('#lookup')
  const found=lookup(cards,input.value.trim())
  if(!found.length){msg(input.value.trim()?'还没收录这个字，再试一个吧':'输入一个字或拼音，例如 大、da4');input.focus();return}
  learn(found[0][0])
}

let page=0,tab=0
function book(target=page,kind=tab){
  page=target;tab=kind
  const groups=[cards,save.miss.map(h=>byChar.get(h)),save.recent.map(h=>byChar.get(h)),cards.filter(d=>save.master[d[0]])]
  const rows=groups[tab],last=Math.max(0,Math.ceil(rows.length/20)-1)
  page=Math.min(page,last)
  set('book',back('识字本',`<div class="lookupBox">${inputBox()}</div>`)+`
    <article><nav>${['全部','再练练','最近查过','答对过'].map((name,i)=>button('tab:'+i,name+' '+groups[i].length,tab===i?'orange':'')).join('')}</nav>
    <div class="letters">${rows.slice(page*20,page*20+20).map(d=>button('learn:'+d[0],syllables(d)+(save.master[d[0]]?'<i>★</i>':''),'letter')).join('')||'<h2>还没有字，先去玩一局吧！</h2>'}</div>
    <nav>${button('page:-1','‹ 上一页','',page?'':'disabled')}<b>${page+1} / ${last+1}</b>${button('page:1','下一页 ›','',page<last?'':'disabled')}
    ${rows.length?button('group','练本页前五字','orange'):''}</nav></article>`,'orbit','.letter')
  setupSearch()
  previous=()=>book()
  list=rows.slice(page*20,page*20+5)
}
function learn(h){
  save.recent=[h,...save.recent.filter(x=>x!==h)].slice(0,40);persist()
  start(0,h,'lookup')
}
function start(i,chars,from='course',idx=-1){
  if(from!=='lookup')previous=from==='quest'?()=>quest(Math.floor(idx/3)):from==='book'?()=>book():home
  mode=i;source=from;mission=idx;study=from==='lookup'
  list=Array.from(chars,h=>byChar.get(h));at=0;lesson()
}
function lesson(){
  const d=list[at]
  const [h,p,w,wp,s,img,n,gloss,t]=d
  const [label,story]=explain(h,n)
  const word=w.slice(0,t)+'<strong>'+h+'</strong>'+w.slice(t+1)
  const heading=study?'我想学':`出发前，认识${list.length}个字`
  const plot=mission<0?'':missions[Math.floor(mission/3)].stages[mission%3].story
  set('lesson',back(heading,`<div class="steps">${list.map((x,i)=>`<span class="${i===at?'now':i<at?'done':''}">${x[0]}</span>`).join('')}</div>`)+`
    <article class="teach"><aside>
    <h2>${p}</h2><button class="paper" data-do="write" aria-label="重播笔顺"><canvas width="600" height="600"></canvas><span>${h}</span></button>
    <nav>${button('write',`▶ 笔顺 · ${n} 画`,'teal')}${button('repeat','再听一遍')}</nav>
    </aside><section>
      <div class="example">${pic(img)}<div><small>${wp}</small><h2>${word}</h2></div></div>
      <div class="meaning"><h3>说文解字</h3><p>${h}，${gloss}。</p><p><b>${label}</b> ${story}</p></div>
      <div class="sentence">${pic('pet'+save.pet)}<p>${s.replace(w,word)}</p></div>
    </section></article><nav class="lessonNav">
    ${at?button('prev','‹ 上一个'):'<span></span>'}
    <b>${plot|| (study?'学会了？试试在宝石里找到它！':'下一站　'+names[mode])}</b>
    ${button('next',at<list.length-1?'下一个 ›':study?'找一找 ›':'出发！','primary orange')}</nav>`,'orbit')
  write()
  speak(`${h}。${w}。${gloss}。${story}${s}`)
}
function write(){
  cleanPen()
  cleanPen=paint($('canvas'),list[at],loadPen(cards))
}
function quests(){
  set('quests',back('星球任务',`<b>已完成 ${save.wins.length} / 36</b>`)+`<div class="questGrid">${missions.map((m,i)=>button('quest:'+i,`${pic(m.art)}<b>${m.name}</b><div>${m.stages.map((s,j)=>`<span class="${save.wins.includes(i*3+j)?'lit':''}">★</span>`).join('')}</div>`,'planet')).join('')}</div>`,'orbit','.planet')
}
function quest(i){
  const m=missions[i]
  set('quest',back(m.name)+`<article><h2>收集勋章　${m.badge}</h2>${m.stages.map((s,j)=>button('stage:'+(i*3+j),`${pic('isle'+s.mode)}<div><b>${j+1}　${names[s.mode]}　${save.wins.includes(i*3+j)?'★':''}</b><p>${s.story}</p></div><span>${s.chars} ›</span>`,'journey')).join('')}</article>`,'orbit','.journey')
}
function goQuest(i){
  const s=missions[Math.floor(i/3)].stages[i%3]
  start(s.mode,s.chars,'quest',i)
}
let row=0
function garage(n=row){
  row=n
  const r=fleet[save.truck]
  set('garage',back('伙伴车库')+`<article><div class="shop">${pets.map((x,i)=>button('pet:'+i,`${pic('pet'+i)}${x}<small>${save.pet===i?'跟随中':petCost[i]>save.stars?'★ '+petCost[i]:'选我'}</small>`,save.pet===i?'active':'' )).join('')}</div>
  <div class="shop">${fleet.slice(n*6,n*6+6).map((x,k)=>{const i=n*6+k;return button('truck:'+i,`${pic(x.id)}${x.name}<small>${save.truck===i?'出战中':8*i>save.stars?'★ '+8*i:'出战'}</small>`,save.truck===i?'active':'')}).join('')}</div>
  <nav>${button('garagePage:'+(n+2)%3,'‹')}<b>工程车 ${n+1} / 3</b>${button('garagePage:'+(n+1)%3,'›')}</nav><p>${r.name} · ${r.feature}${r.sentence}</p></article>`,'workshop','.active')
}
function choose(i,who){
  const pet=who==='pet',cost=pet?petCost[i]:8*i
  if(save.stars<cost){msg('再收集 '+(cost-save.stars)+' 颗星星就能解锁啦！');return}
  save[who]=i;persist();garage();speak(pet?pets[i]:fleet[i].name+'。'+fleet[i].feature)
}
function game(){
  set('game',`<header>${button('pause','Ⅱ 暂停')}${pic('isle'+mode,'icon')}<h1>${names[mode]}</h1><div id="progress"></div>${button('repeat','再听')}${stars()}</header><div id="field"></div><nav id="tools"></nav>`,scenes[mode])
  session=play({mode,list,cards,$,pic,button,save,truck:fleet[save.truck].id,select,speak,sound,msg,
    reward(h,good,bonus=0){
      if(good){save.master[h]=(save.master[h]||0)+1;save.stars+=2+bonus;$('.stars b').textContent=save.stars}
      else if(!save.miss.includes(h))save.miss.push(h)
      persist()
    },finish})
}
function finish(points,errors){
  const mastered=list.map(x=>x[0]).filter(h=>!errors.has(h))
  save.miss=save.miss.filter(h=>!mastered.includes(h))
  if(source==='course')save.round=(save.round+1)%222
  if(mission>=0&&!save.wins.includes(mission))save.wins.push(mission)
  persist()
  const m=missions[Math.floor(mission/3)]
  const badge=m&&m.stages.every((s,j)=>save.wins.includes(mission-mission%3+j))?m.badge:''
  const title=badge?'获得勋章 · '+badge:errors.size?'坚持到底，真棒！':'全都答对啦！'
  set('finish',`<article>${pic('pet'+save.pet,'celebrate')}<h1>${title}</h1>
    <div class="score">${pic('star')} +${points}</div>
    <div class="review">${list.map(d=>button('review:'+d[0],syllables(d),'letter '+(errors.has(d[0])?'redo':''))).join('')}</div>
    <p>${errors.size?'再认一认　'+[...errors].join('　'):'点字可以再听一次'}</p>
    <nav>${button('home','回地图')}${button('retry','再玩一次')}${button('advance',study?'继续查字':mission>=0&&mission<35?'下一关 ›':source==='course'?'下一组 ›':'继续 ›','primary orange')}</nav></article>`)
  sound();speak(title)
}

let prePause
function popup(type){
  if(!overlay.open)prePause=chosen
  overlayType=type
  session?.pause(true)
  app.inert=true
  if('speechSynthesis' in window)speechSynthesis.cancel()
  const paused=type==='pause'
  overlay.innerHTML=`<article><h1>${paused?'休息一下':'游戏设置'}</h1>
    <nav>${button('sound','音效　'+(save.sound?'开':'关'))}${button('voice','普通话领读　'+(save.voice?'开':'关'))}</nav>
    <p>${paused?'想再看一遍字卡吗？':'地图上按方向键选游戏，回车或手柄 A 确认。'}</p>
    ${paused?button('relearn','复习字卡'):`<p>在“我想学”里输入汉字或拼音，点候选字或按回车。领读需要浏览器支持中文合成语音。</p>
    <a target="_blank" rel="noopener" ${PEN?'download="星爪识字队-许可.txt"':''} href="${COPY}">素材来源和许可</a>`}
    <nav>${paused?button('home','回地图'):''}${button('close',paused?'继续玩':'完成','orange primary')}</nav></article>`
  if(!overlay.open)overlay.show()
  select($('.primary',overlay))
}
function close(){
  app.inert=false;overlay.close();overlayType=''
  select(prePause)
  session?.pause(false)
}
function backAction(){
  if(overlay.open)return close()
  if(screen==='game')popup('pause')
  else if(screen==='quest')quests()
  else if(screen==='lesson')previous()
  else if(screen!=='home')home()
  else if($('#lookup').value){$('#lookup').value='';$('#matches').hidden=true}
}
function action(command){
  const [op,arg]=command.split(':'),i=Number(arg)
  if(op==='game'||op==='special')return session?.act(arg??'x')
  if(op==='isle'){homeFocus=i;return i===7?quests():start(i,course())}
  if(op==='next')return at===list.length-1?game():(at++,lesson())
  if(op==='prev'){at--;return lesson()}
  if(op==='review')return speak(arg+'。'+byChar.get(arg)[2])
  if(op==='advance'){
    if(study){previous();$('#lookup')?.focus()}
    else if(mission>=0&&mission<35)goQuest(mission+1)
    else if(source==='course')start(mode,course())
    else previous()
    return
  }
  if(op==='sound'||op==='voice'){
    save[op]=!save[op];persist()
    popup(overlayType)
    if(op==='sound')sound()
    if(op==='voice'&&save.voice){
      const last=speakText
      speak('你好，一起学汉字吧。')
      speakText=last
    }
    select($(`[data-do="${op}"]`,overlay));return
  }
  const actions={
    close,home,back:backAction,pause:()=>popup('pause'),settings:()=>popup('settings'),
    course:()=>start(homeFocus%7,course()),search,learn:()=>learn(arg),write,repeat:()=>speak(),
    retry:()=>{if(source==='course')source='retry';game()},
    relearn:()=>{at=0;lesson()},group:()=>start(0,list.map(d=>d[0]).join(''),'book'),
    book:()=>book(),tab:()=>book(0,i),page:()=>book(page+i),quest:()=>quest(i),stage:()=>goQuest(i),
    garage:()=>garage(),garagePage:()=>garage(i),truck:()=>choose(i,'truck'),pet:()=>choose(i,'pet')
  }
  actions[op]?.()
}
stage.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(btn&&!btn.disabled&&btn.dataset.do){
    if(!btn.dataset.do.startsWith('game'))sound(true,true)
    action(btn.dataset.do)
  }
})
stage.addEventListener('pointerdown',()=>{pad=false;chosen?.classList.remove('chosen')})
function navigate(dx,dy){
  const scope=overlay.open?overlay:app
  const choices=Array.from(scope.querySelectorAll('button:enabled')).filter(x=>x.offsetWidth)
  if(!choices.includes(chosen))return select(choices[0])
  const pos=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
  const [x,y]=pos(chosen)
  let score=Infinity,best=chosen
  for(const el of choices){
    const [a,b]=pos(el)
    const ahead=(a-x)*dx+(b-y)*dy,cross=Math.abs((a-x)*dy-(b-y)*dx)
    const v=ahead+cross*2.6
    if(ahead>3&&v<score){score=v;best=el}
  }
  select(best)
}
let held=new Set()
const dirs={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
function control(k){
  pad=true
  if(k==='Escape')return backAction()
  if(k==='Enter'){
    if(chosen?.isConnected&&!chosen.disabled)chosen.click()
    else navigate(0,0)
    return
  }
  if(dirs[k])return navigate(...dirs[k])
  if(overlay.open){if(k==='Start')close();return}
  if(k==='Start')return screen==='game'?popup('pause'):popup('settings')
  if(k==='x'){if(screen==='game')session.act('x');else if(screen==='lesson')write()}
  if(k==='y'){if(screen==='home')quests();else if(mode===1&&session)session.act('x');else speak()}
  if(k==='lb'||k==='rb'){
    const delta=k==='lb'?-1:1
    if(screen==='home')delta<0?book():garage()
    else if(screen==='book')book(Math.max(0,page+delta))
    else if(screen==='garage')garage((row+delta+3)%3)
    else if(screen==='lesson'&&(at||delta>0))action(delta>0?'next':'prev')
  }
}
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.key
  if(k==='Tab')return
  if(k==='/'&&!overlay.open&&$('#lookup')){e.preventDefault();$('#lookup').focus();return}
  if(k==='Enter'&&e.target.matches('button:focus-visible')&&!pad)return
  if(['w','a','s','d'].includes(k))held.add(k)
  if(e.repeat&&!dirs[k])return
  const code=({' ':'Enter',p:'Start',Escape:'Escape',Enter:'Enter',x:'x',y:'y','[':'lb',']':'rb'})[k]||(dirs[k]?k:null)
  if(code){e.preventDefault();control(code)}
})
addEventListener('keyup',e=>held.delete(e.key))
addEventListener('blur',()=>{held.clear();if(screen==='game'&&!overlay.open)popup('pause')})
let last=[],nextMove=0
function poll(t){
  const g=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
  let ax=0,ay=0
  if(g){
    const now=g.buttons.map(b=>b.pressed)
    ax=g.axes[0]||0;ay=g.axes[1]||0
    if(overlay.open||screen!=='game'||mode!==2){
      now[12]||=ay<-.55;now[13]||=ay>.55;now[14]||=ax<-.55;now[15]||=ax>.55
    }
    const binds=['Enter','Escape','x','y','lb','rb',null,null,'Escape','Start',null,null,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
    binds.forEach((code,i)=>{
      if(code&&now[i]&&(!last[i]||(i>=12&&t>nextMove))){
        control(code)
        if(i>=12)nextMove=t+(last[i]?175:350)
      }
    })
    last=now
  }else last=[]
  session?.move((Math.abs(ax)>.2?ax:0)+held.has('d')-held.has('a'),(Math.abs(ay)>.2?ay:0)+held.has('s')-held.has('w'))
  requestAnimationFrame(poll)
}
home()
requestAnimationFrame(poll)
