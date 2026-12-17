const {vec,Input,PadButton,PadAxis}=require('./engine')
const stage=document.querySelector('#stage')
// A printed number on the keypad always selects that tile in the game,
// even if Num Lock happens to be off. Leave text input to the browser.
const gameKey=e=>/^Numpad[0-9]$/.test(e.code)?e.code.charCodeAt(6):e.keyCode
function size(){
  // A transformed 1600px stage can inflate innerWidth on mobile before
  // layout settles. Measure the viewport, independent of stage overflow.
  const root=document.documentElement
  const w=root.clientWidth||window.innerWidth,h=root.clientHeight||window.innerHeight
  const portrait=h>w&&stage.classList.contains('learning')
  stage.classList.toggle('portrait',portrait)
  stage.style.transform=`translate(-50%,-50%) scale(${Math.min(w/stage.offsetWidth,h/stage.offsetHeight)})`
}
function bindInputs(g,board){
  size()
  window.addEventListener('resize',()=>{
    size()
    const {film}=g.teacher
    film.resize()
    if(film.active)film.paint()
  })
  const pad=g.pad
  const controllers=new Map()
  let unlocked=false
  function unlock(){
    g.audio.init()
    if(!unlocked&&!g.teacher.active&&g.opts.voice)g.speak('start',.38)
    unlocked=true
  }
  document.addEventListener('pointerdown',unlock,true)
  const point=e=>{
    const r=board.getBoundingClientRect()
    return vec((e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height)
  }
  board.addEventListener('pointermove',e=>{
    if(g.teacher.active||g.loading)return
    if(pad.active&&e.movementX**2+e.movementY**2<4)return
    pad.pointer()
    g.cursor=point(e)
    if(g.scene==='game'&&g.mode===2&&!g.overlay)g.game.mouse(g.cursor)
  })
  board.addEventListener('contextmenu',e=>e.preventDefault())
  board.addEventListener('pointerdown',e=>{
    if(g.teacher.active||g.loading||!e.isPrimary||g.focus_guard>0)return
    e.preventDefault()
    board.focus({preventScroll:true})
    pad.pointer()
    g.cursor=point(e)
    if(e.button===0){
      const id=g.hit(g.cursor)
      if(!id&&g.mode===2&&g.scene==='game'&&!g.overlay)g.game.mouse(g.cursor)
      g.activate(id)
    }else if(e.button===2)g.escape()
    g.draw()
  })
  board.addEventListener('wheel',e=>{
    if(g.scene==='book'&&!g.overlay&&!g.teacher.active)g.ui.action(e.deltaY<0?'prev':'next')
    e.preventDefault()
  },{passive:false})
  window.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return
    unlock()
    if(g.teacher.active)return g.teacher.key(e)
    if(g.loading)return
    const k=gameKey(e)
    if(k===32&&g.scene==='map'&&!g.overlay){
      e.preventDefault()
      if(!e.repeat)g.activate('shuffle')
      return
    }
    if((k===48||k===57)&&g.scene==='map'&&!g.overlay){
      e.preventDefault()
      if(!e.repeat)g.activate(k===48?'rescue':'theater')
      return
    }
    const typing=g.scene==='map'&&/^[a-zü]$/i.test(e.key)
    if(!g.overlay&&(typing||e.key==='/'&&['book','map'].includes(g.scene))){
      e.preventDefault()
      if(!e.repeat)g.teacher.search(typing?e.key:'')
      return
    }
    if(![13,16,27,32,37,38,39,40,65,68,80,82,83,87,88,122].includes(k)&&!(k>=49&&k<=56))return
    e.preventDefault()
    Input.keys.add(k)
    if(e.repeat)return
    const direction=k>=37&&k<=40
    const enter=k===13||k===32
    const menu=!g.overlay&&g.scene==='map'||g.overlay!==''
    if(menu&&direction){
      pad.use(-2)
      pad.move([vec(-1,0),vec(0,-1),vec(1,0),vec(0,1)][k-37])
    }else if(menu&&enter){
      pad.use(-2)
      const target=pad.focus
      pad.pointer()
      g.activate(target)
    }else{
      pad.pointer()
      g.press(k)
    }
    g.draw()
  })
  window.addEventListener('keyup',e=>Input.keys.delete(gameKey(e)))
  window.addEventListener('blur',()=>{
    pad.has_focus=false;pad.clear_motion()
    Input.keys.clear()
    if(g.teacher.rescue.active)g.teacher.rescue.hold()
    if(!g.teacher.active&&g.scene==='game'&&!g.overlay)g.pause_game()
    g.audio.ctx?.suspend().catch(()=>{})
    g.draw()
  })
  window.addEventListener('focus',()=>{
    pad.has_focus=true;g.focus_guard=.12
    g.audio.ctx?.resume().catch(()=>{})
  })
  window.addEventListener('pagehide',()=>g.store_progress())
  const lessonPress=(id,k)=>{
    if(!pad.active||pad.device!==id)pad.use(id)
    g.teacher.pad(k)
  }
  function poll(){
    let pads
    try{pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{return}
    Input.controllers=pads.map(p=>p.index)
    if(g.teacher.active==='lesson'){
      const p=pads.find(p=>p.index===pad.device)||pads[0],stick=p?.axes[2]||0
      g.teacher.film.stick=Math.abs(stick)>.24?stick:0
    }
    for(const id of controllers.keys())if(!Input.controllers.includes(id)){
      controllers.delete(id)
      if(g.teacher.active&&id===pad.device){
        if(pad.active)g.teacher.hold()
        pad.pointer()
      }
      pad.connection(id,false)
    }
    for(const p of pads){
      const id=p.index
      if(!controllers.has(id)){
        controllers.set(id,{axes:[0,0],buttons:[]})
        if(!g.teacher.active)pad.connection(id,true)
      }
      const prev=controllers.get(id)
      if(!pad.has_focus||g.loading){
        // A loading frame can include the release of the launch button.
        prev.buttons=p.buttons.map(b=>b.pressed)
        prev.axes=[0,0]
        continue
      }
      for(let i=0;i<2;i++){
        const value=p.axes[i]||0
        if(value!==prev.axes[i]){
          if(!g.teacher.active)pad.input(new PadAxis(id,i,value))
          else if(Math.abs(value)>.6&&Math.abs(prev.axes[i])<=.6)lessonPress(id,i===0?(value<0?14:15):(value<0?12:13))
          prev.axes[i]=value
        }
      }
      for(let i=0;i<p.buttons.length;i++){
        const pressed=p.buttons[i].pressed
        if(pressed!==!!prev.buttons[i]){
          prev.buttons[i]=pressed
          if(pressed)unlock()
          if(g.teacher.active){if(pressed)lessonPress(id,i)}
          else pad.input(new PadButton(id,i,pressed))
        }
      }
    }
  }
  return poll
}
bindInputs.size=size
module.exports=bindInputs
