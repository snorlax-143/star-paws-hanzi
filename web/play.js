const shuffled=items=>{
  const a=[...items]
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
}
function play({mode,list,cards,$,pic,button,save,truck,select,speak,sound,msg,reward,finish}){
  const field=$('#field'),tools=$('#tools')
  const errors=new Set(),queue=shuffled(list),pet='pet'+save.pet
  const all=s=>Array.from(field.querySelectorAll(s))
  const item=i=>$(`[data-do="game:${i}"]`,field)
  const names=['挖出宝石','配成一对','击中目标','机甲出拳','冲过字门','解救伙伴','拼好词语']
  const skills=['磁力提示','偷看一下','震荡波','开护盾','开加速','弹力加倍','装配提示']
  const tip=['把吊爪移到正确的宝石上','找出对应的汉字和图画','WASD / 左摇杆躲陨石，选字发射','在对手出拳前开护盾，攒星星','选对车道，让工程车穿过字门','选好泡泡，踩上弹簧跳起来','按顺序点选字块，装配成词']
  let turn=0,total=0,d,locked=false,waiting=false,paused=false,stopped=false,bonus=0
  let pairs,first,parts,assembled='',options=[],shield=false,shipX=.5,shipY=.75,dx=0,dy=0,rocks=[],hitTime=0
  let raf,last=0,time=0,events=[]
  const later=(ms,fn)=>events.push({t:time+ms,fn})
  const actors=[truck,pet,'ship','hero',truck,pet,'gear']
  const token=(j,body,cl='')=>button('game:'+j,body,'token '+cl,`style="--j:${j}"`)
  function meter(){
    $('#progress').innerHTML=queue.map((_,i)=>`<span class="${turn>i?'gold':''}">★</span>`).join('')
  }
  function prompt(){
    const title=mode===6?d[3]:d[1]
    const word=mode===6?'':d[2].slice(0,d[8])+'<b>？</b>'+d[2].slice(d[8]+1)
    return `<div class="clue">${pic(d[5])}<div><small>${title}</small>${word}</div></div>`
  }
  function build(){
    locked=false;waiting=false;bonus=0;shield=false;rocks=[];hitTime=0
    d=queue[turn]
    parts=[];assembled=''
    meter()
    field.className='mode'+mode
    tools.innerHTML=`<b>${tip[mode]}</b>`+button('special','X　'+skills[mode],'violet')
    if(mode===1)return memory()
    const rivals=list.length>=3?list:cards.slice(0,100)
    options=shuffled([d,...shuffled(rivals.filter(x=>x!==d)).slice(0,2)])
    const cardsHtml=options.map((v,i)=>token(i,`${mode===0?pic('gem'+i):mode===2?pic('imp'):''}<b>${v[0]}</b>`)).join('')
    let html=prompt()
    if(mode===6){
      parts=shuffled([...d[2]])
      if(parts.join('')===d[2]&&parts.length>1)parts.push(parts.shift())
      html+=`<div class="assembly">${pic('gear','gear')}<div class="slots">${parts.map(()=>'<b>·</b>').join('')}</div>${pic('gear','gear')}</div>
        <div class="options">${parts.map((v,i)=>token(i,v)).join('')}</div>`
    }else{
      let extras=[
        `${pic('claw','claw')}<div class="beam"></div>`,'',`<div class="laser"></div>`,
        `${pic('foe','enemy')}${pic('punch','punch')}<div class="health"><i style="width:${100*(queue.length-turn)/queue.length}%"></i></div>`,
        `<div class="road"></div>`,`${pic('heart','friend')}<div class="spring"></div>`
      ][mode]
      html+=`${extras}<div class="options">${cardsHtml}</div>${pic(actors[mode],'actor')}`
    }
    field.innerHTML=html
    select(item(0),true)
    speak(mode===6?`拼一拼，${d[2]}。`:`${names[mode]}。${d[0]}，${d[2]}。`)
    if(mode===3)later(3000,counter)
    if(mode===2){shipX=.5;shipY=.76;later(500,rock)}
    if(mode===4)later(3000,()=>{if(!locked)field.classList.add('fast')})
  }
  function memory(){
    first=null
    pairs=shuffled([...queue,...queue].map((d,i)=>({d,face:i>=queue.length})))
    field.innerHTML=`<div class="memory">${pairs.map(({face,d},i)=>token(i,`<span class="cardback">${pic(pet)}</span><span class="front">${face?pic(d[5])+`<small>${d[1]}</small>`:d[0]}</span>`,'card')).join('')}</div>`
    select(item(0),true)
    speak('找一找，哪个字和哪张图是一对？')
    peek()
  }
  function peek(){
    if(waiting||locked)return
    waiting=true;field.classList.add('peek')
    later(1800,()=>{waiting=false;field.classList.remove('peek')})
  }
  function award(target){
    const stars=2+bonus
    reward(target[0],true,bonus);total+=stars;bonus=0
    sound()
    field.insertAdjacentHTML('beforeend',`<div class="burst">${pic('star')} +${stars}　${target[2]}</div>`)
    const b=$('.burst',field)
    later(780,()=>b?.remove())
    turn++;meter()
  }
  function fail(target){
    errors.add(target[0]);reward(target[0],false);sound(false)
  }
  function flip(i,btn){
    if(first===i||btn.classList.contains('paired'))return
    btn.classList.add('reveal')
    const v=pairs[i]
    speak(v.face?v.d[2]:v.d[0])
    if(first===null){first=i;return}
    const a=item(first)
    const same=v.d===pairs[first].d
    if(same){
      a.classList.add('paired');btn.classList.add('paired')
      a.disabled=btn.disabled=true
      award(v.d)
      speak('配对成功！'+v.d[2])
      if(turn===queue.length){locked=true;later(900,()=>finish(total,errors))}
      else select($('.card:enabled'),true)
    }else{
      waiting=true;sound(false)
      later(1000,()=>{a.classList.remove('reveal');btn.classList.remove('reveal');waiting=false})
    }
    first=null
  }
  function counter(){
    if(locked)return
    $('.punch').classList.add('go')
    later(780,()=>{
      if(locked)return
      $('.punch').classList.remove('go')
      if(shield){bonus=1;msg('格挡成功！答对多得一颗星');shield=false;field.classList.remove('shield')}
      else $('.actor').animate([{translate:'-40px 0'},{translate:'0 0'}],260)
      later(3000,counter)
    })
  }
  function rock(){
    if(locked)return
    const node=document.createElement('i')
    node.className='rock'
    field.append(node)
    rocks.push({x:.08+Math.random()*.84,y:.2,node})
    later(900,rock)
  }
  function flight(dt){
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
    shipX=clamp(shipX+dx*dt*.00062,.07,.93)
    shipY=clamp(shipY+dy*dt*.0008,.51,.91)
    const el=$('.actor',field)
    el.style.left=shipX*100+'%';el.style.top=shipY*100+'%'
    rocks=rocks.filter(r=>{
      r.y+=dt*.00029;r.node.style.cssText=`left:${r.x*100}%;top:${r.y*100}%`
      if(Math.hypot((shipX-r.x)*2,shipY-r.y)<.108){
        hitTime=time+470;bonus=0
        el.animate([{opacity:.1},{opacity:1}],470)
        r.node.remove();return false
      }
      if(r.y>1.05){r.node.remove();bonus=1;return false}
      return true
    })
  }
  function special(){
    if(locked||waiting)return
    if(mode===1)return peek()
    if(mode===0||mode===6){
      const i=mode===0?options.indexOf(d):parts.findIndex((h,j)=>h===d[2][assembled.length]&&!item(j).disabled)
      if(i>=0){hint(item(i));select(item(i),true)}
      return
    }
    if(mode===3){shield=true;field.classList.add('shield');return}
    if(mode===2){
      if(rocks.length)bonus=1
      for(const r of rocks)r.node.remove()
      rocks=[]
      $('.actor').animate([{filter:'drop-shadow(0 0 1px cyan)'},{filter:'drop-shadow(0 0 50px cyan)'},{filter:'none'}],470)
    }
    if(mode===4||mode===5){bonus=1;field.classList.add('fast')}
  }
  function hint(btn){
    btn.animate([{filter:'brightness(1)'},{filter:'brightness(1.5) drop-shadow(0 0 22px #ffc709)'},{filter:'brightness(1)'}],{duration:440,iterations:3})
  }
  function success(){
    locked=true
    speak('答对了！'+d[2])
    award(d)
    later(910,()=>{
      events=[]
      if(turn===queue.length)finish(total,errors)
      else build()
    })
  }
  function assemble(i,btn){
    const h=parts[i]
    if(d[2][assembled.length]!==h){
      fail(d);msg('再听一次，'+d[2]);speak(d[2]);return
    }
    const slot=all('.slots b')[assembled.length]
    slot.textContent=h;slot.classList.add('full')
    btn.disabled=true
    assembled+=h
    if(assembled===d[2])success()
    else{sound(true,true);select($('.token:enabled',field),true)}
  }
  function act(arg){
    if(locked||waiting||paused)return
    if(arg==='x')return special()
    const i=Number(arg),btn=item(i)
    if(!btn||btn.disabled)return
    if(mode===1)return flip(i,btn)
    if(mode===6)return assemble(i,btn)
    waiting=true
    const right=options[i]===d
    const actor=$('.actor',field)
    const pos=node=>{
      const a=node.getBoundingClientRect(),b=field.getBoundingClientRect()
      return [(a.x+a.width/2-b.x)*field.clientWidth/b.width,(a.y+a.height/2-b.y)*field.clientHeight/b.height]
    }
    const [x,y]=pos(btn),[u,v]=pos(actor)
    const duration=mode===4?540:610
    field.style.setProperty('--aim',x+'px')
    field.style.setProperty('--depth',y+'px')
    if(mode===0){
      $('.claw').animate([{left:u+'px',top:'19%'},{left:x+'px',top:'19%',offset:.4},{left:x+'px',top:y-85+'px'}],duration)
    }else if(mode===2){
      const laser=$('.laser')
      laser.style.cssText=`left:${u}px;top:${v}px;width:${Math.hypot(x-u,y-v)}px;rotate:${Math.atan2(y-v,x-u)}rad`
      laser.animate([{scale:'0 1',opacity:1},{scale:'1 1',opacity:1,offset:.6},{scale:'1 1',opacity:0}],duration)
    }else if(mode===3){
      const a=right?actor:$('.enemy')
      a.animate([{translate:'0 0'},{translate:(right?'':'-')+field.clientWidth*.35+'px 0',scale:1.24},{translate:'0 0'}],duration)
      if(right)$('.health i').style.width=100*(queue.length-turn-1)/queue.length+'%'
    }else if(mode===4){
      actor.animate([{translate:'0 0'},{translate:`0 ${y-v}px`,offset:.32},{translate:`${x-u}px ${y-v}px`}],duration)
    }else{
      const delta=x-u
      actor.animate([{translate:'0 0'},{translate:`${delta*.58}px ${y-v-85}px`,offset:.38},{translate:`${delta}px ${y-v}px`,offset:.55},{translate:'0 0'}],duration)
    }
    later(duration*.76,()=>{
      if(right){
        btn.classList.add('hit')
        if(mode===2&&time<hitTime)bonus=0
        if(mode===3)$('.enemy').animate([{translate:'30px 0',rotate:'14deg'},{translate:'0 0'}],320)
        success()
      }else{
        fail(d)
        btn.disabled=true;btn.classList.add('wrong')
        speak(`这是${options[i][0]}。找一找，${d[0]}，${d[2]}。`)
        msg('再试试，找“'+d[0]+'”！')
        waiting=false;select($('.token:enabled',field),true)
      }
    })
  }
  function frame(now){
    const dt=last?Math.min(60,now-last):0
    last=now
    if(!paused){
      time+=dt
      if(mode===2&&!locked)flight(dt)
      const ready=events.filter(e=>e.t<=time)
      events=events.filter(e=>e.t>time)
      for(const e of ready){if(!stopped)e.fn()}
    }
    if(!stopped)raf=requestAnimationFrame(frame)
  }
  build()
  field.onpointermove=e=>{
    if(mode===2&&!paused&&!locked&&e.buttons){
      const b=field.getBoundingClientRect()
      shipX=(e.clientX-b.left)/b.width;shipY=(e.clientY-b.top)/b.height
    }
  }
  raf=requestAnimationFrame(frame)
  return {act,move(x,y){dx=x;dy=y},pause(p){paused=p;field.getAnimations({subtree:true}).forEach(a=>p?a.pause():a.play())},stop(){stopped=true;cancelAnimationFrame(raf)}}
}
module.exports={play}
