// Exercise navigation and the real controller bridge. Audio bytes are also
// decoded by test.cjs. Here we inspect cue selection without waiting for TTS.
module.exports=function checkRescue(noGL){
  const {g,poll}=window.sim,ui=g.teacher,ride=ui.rescue
  const query=q=>document.querySelector(q)
  const check=(ok,msg)=>{if(!ok)throw Error([msg,ui.active,ride.run?.level,ride.run?.item?.name].join(' / '))}
  const tick=n=>{for(let i=0;i<n;i++)g.step(.05)}
  const freeze=()=>{ui.film.last=Infinity;ride.lastDraw=Infinity}
  const cues=[]
  g.opts.voice=g.opts.teach=true
  g.opts.music=g.opts.sound=false
  g.audio.queue=(ids,delay,callback)=>{
    for(const id of ids){
      const name=String(id)
      check(ui.active==='lesson'||!/^e\d/.test(name),'English during driving')
      if(ride.active)check(name.startsWith('ride/')||name.startsWith('site/run_'),'unrelated lesson cue '+name)
      cues.push(name)
      callback?.(name,.8)
    }
    callback?.('',0)
  }
  const pad={index:2,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  let connected=true
  Object.defineProperty(navigator,'getGamepads',{value:()=>connected?[pad]:[]})
  const press=k=>{
    pad.buttons[k].pressed=true;poll()
    pad.buttons[k].pressed=false;poll()
  }
  const [A,B,X,Y,LB,RB,Start,L,R]=[0,1,2,3,4,5,9,14,15]
  poll()
  const original=()=>JSON.stringify([g.last_game,g.half,g.book,g.recent,g.faults,g.shows,g.travel.save(),g.clears])
  const before=original()
  g.draw()
  check(g.zones.some(([,name])=>name==='rescue'),'map entry')
  check(g.pad.menu_rows()[1].join(',')==='rescue,theater'&&g.pad.menu_rows()[2].join(',')==='yard,shuffle,missions,garage','map pad row')
  g.activate('rescue')
  check(ui.active==='rescue'&&ride.run.level===0,'start')
  check(!!ride.soft===noGL,'expected graphics')
  freeze()
  const first=ride.run
  tick(76)
  check(first.hint&&query('[data-do=power1].suggest')&&cues.includes('ride/biscuit'),'hint after a wait')
  press(X)
  check(first.side===0&&!first.index,'no penalty')
  press(Y);tick(8)
  check(first.side===1&&first.index===1,'grow and smash')
  connected=false;poll()
  check(ride.paused,'disconnect pauses')
  const oldX=first.x
  tick(50)
  check(first.x===oldX,'paused clock')
  connected=true;poll()
  press(Start);tick(4)
  check(!ride.paused&&first.x>oldX,'resume')
  press(B)
  ui.action('learn小')
  check(ui.active==='lesson'&&ui.origin==='rescue'&&ui.deck[0].hanzi==='小','learn from pause')
  press(B)
  check(ride.paused&&ride.run===first,'preserve paused run')
  ui.action('learn大');press(A)
  check(ride.running&&ride.run===first,'return after review')
  freeze()
  pad.axes[0]=-1;poll();pad.axes[0]=0;poll()
  check(first.side===0,'left stick')
  press(RB);press(LB);press(A);tick(5);press(A)
  check(first.y>0&&first.airJumps===1,'two-stage jump')
  press(Start);ui.action('station')
  check(ui.active==='station'&&query('.ridePost em').textContent==='继续','checkpoint shown')
  g.restore()
  check(g.rescue.trips[0]?.index===1,'load early save')
  press(A)
  check(ride.run.resumed&&ride.run.item.name==='arch','checkpoint restored')
  press(Start);ui.action('retry')
  check(ride.run.index===0&&!g.rescue.trips[0],'restart discards partial run')
  let paid=0,paws=0
  for(let level=0;level<12;level++){
    const run=ride.run
    check(run.level===level,'advance to next course')
    freeze()
    for(let step=0;step<2300&&run.phase!=='done';step++){
      const o=run.item
      const paw=run.stars.find(s=>s.kind==='paw'&&!s.gone&&s.x>run.x-.8)
      if(paw&&paw.x-run.x<5.5&&paw.x-run.x<run.remaining&&run.mode===1){
        const side=Number(paw.y<2)
        if(run.side!==side)press(12+side)
      }else if(o&&o.name!=='+'&&run.remaining<8&&run.mode===o.mode&&run.side!==run.instruction)press(run.instruction?R:L)
      if(run.mode!==1&&paw&&paw.x-run.x<run.speed*.53&&paw.x>run.x+.25&&(!run.airborne||run.y<.96&&run.vy<0))press(A)
      tick(1)
    }
    check(run.phase==='done'&&query('.rideDone'),'finish')
    ride.paint(0)
    tick(30)
    paid+=run.reward
    paws+=query('.rideDone .ridePaws').querySelectorAll('.won').length
    check(g.money===paid&&g.rescue.clears[level]===1&&run.mask===7,'one payment and three medals')
    check(!g.rescue.trips[level]&&original()===before,'independent campaign progress')
    press(A)
  }
  check(paws===36,'display collected medals')
  check(ride.party?.roster.length===6&&ride.party?.rainbow&&ui.active==='parade','all musicians')
  for(const mode of [0,1,2,3,4,6,7,8,9,10,11]){
    check(ride.party.mode===mode,'instrument '+mode)
    press(R);tick(9);ride.paint(0)
    if(mode===3)check(ride.party.dark,'bedtime')
    if(mode>=6)check(ride.party.mix>.43&&cues.includes('site/run_band'+mode),'moving instrument and matching voice')
    press(L);tick(10);press(A)
  }
  check(ride.party.mode===0,'instrument loop')
  press(8);check(ride.party.mode===11,'previous instrument')
  press(B)
  check(ui.active==='station','return from band')
  press(B)
  check(!ui.active&&g.scene==='map','return to map')
  g.restore()
  check(g.money===paid&&g.rescue.paws.every(v=>v===7)&&g.rescue.clears.every(v=>v===1),'all prizes saved')
  g.opts.voice=g.opts.teach=false
  const n=cues.length
  ride.open(1)
  freeze();tick(88)
  check(!query('.suggest')&&cues.length===n,'guidance and voice off')
  press(8)
  check(cues.length===n+1,'manual hint')
  ride.hold();ui.action('map')
  check(original()===before,'course preserved')
  ui.learn('水')
  check(!!query('[data-do=driveFor]'),'lookup into rescue')
  press(Start)
  check(ride.run.level===2&&ride.run.lap===1&&ride.run.item.name==='corn','word opens an alternate route')
  return {backend:noGL?'software':'WebGL',paid,paws,cues:cues.length}
}
