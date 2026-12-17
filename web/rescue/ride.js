const {chapters,route,tally}=require('./route')

// Position is measured in toy-track units. The same simulation drives both
// renderers. Nothing, including help or a pickup, needs a wall clock.
const speed=3.84
const {obstacles}=require('./expansion')
const home=[0,1,1,1,0,0,1,1,1,0,1,1]
const left=new Set(['arch','fan','reef','bud','wheel','gear','battery','sneak'])
const sockets=new Set(['socket','charger'])
const stops={biscuit:2.099,arch:3.254,fan:1.92,bell:1.92,reef:1.93,jelly:1.77,
  ice:2.66,bud:2.66,wheel:2.66,corn:2.66,gear:1.82,battery:1.82,
  socket:2.29,charger:2.29,sneak:2.85,wind:2.28,ramp:1.05,'+':.08}
for(const [key,[side,,stop]] of Object.entries(obstacles)){
  if(!side)left.add(key)
  stops[key]=stop
}
const clip=(n,min,max)=>Math.min(max,Math.max(min,n))
const approach=(a,b,delta)=>a+clip(b-a,-delta,delta)
const required=item=>Number(!left.has(item.name))
const payload=name=>name==='gear'||name==='battery'
class Ride{
  constructor(level,lap=0,emit=()=>{},checkpoint=null){
    this.level=level
    this.lap=lap
    this.emit=emit
    Object.assign(this,route(level,lap))
    this.t=this.x=this.y=this.vy=this.spin=this.speed=0
    this.index=this.group=this.mask=this.notes=this.combo=this.charge=0
    this.used=new Set()
    this.pressed=new Set()
    this.cargo=''
    this.lastNote=this.bonk=this.hop=this.flip=this.action=this.portal=this.blast=-15
    this.bumpCount=this.airJumps=this.buffer=this.boost=0
    this.phase='ready'
    this.end=-1
    this.stop=-1
    this.hint=false
    this.results=null
    this.fx=[]
    this.mode=this.sections[0].mode
    this.side=home[this.mode]
    this.size=this.goalSize()
    this.tool=this.throttle=this.side
    if(checkpoint)this.restore(checkpoint)
  }
  get item(){return this.items[this.index]}
  get powerSet(){return chapters[this.mode]}
  get glyph(){return this.powerSet.pair[this.side]}
  get age(){return this.t-this.action}
  get elapsed(){return this.end<0?0:this.t-this.end}
  get instruction(){return this.item?required(this.item):null}
  get active(){return this.phase==='run'}
  get airborne(){return this.mode!==1&&this.y>.025}
  get target(){return this.mode===1?this.side?.095:3.02:0}
  get remaining(){return this.item?this.item.x-this.x:Infinity}
  get inRange(){return this.remaining<6.65}
  goalSize(){return this.mode===0?this.side?1.38:.69:1}
  start(){
    if(this.phase!=='ready')return
    this.phase='run'
    this.emit('start',this)
  }
  // Merely sitting in a form never awards knowledge. The glyph must have
  // been used deliberately at least once during this ride.
  power(side){
    if(this.phase==='ready')this.start()
    if(!this.active||!(side===0||side===1))return
    if(this.side===side&&this.age<.12)return
    const change=this.side!==side
    this.side=side
    this.action=this.t
    this.pressed.add(this.glyph)
    if(this.hint&&this.instruction===side)this.hint=false
    if(this.mode===0&&side===1&&this.y>.4&&change)this.vy=Math.min(this.vy,-3.2)
    if(this.mode===1&&change)this.vy+=side?-2.7:2.7
    if(this.mode===4&&change&&side===1)this.boost=.58
    this.burst('poof',this.x,this.y+this.size,.47,this.powerSet.colors[side])
    this.emit('power',{side,change,glyph:this.glyph})
  }
  jump(){
    if(this.phase==='ready')this.start()
    if(!this.active)return
    if(this.mode===1){
      if(this.t-this.flip<.46)return
      this.flip=this.t
      this.boost=.61
      this.emit('dash')
      this.burst('bubble',this.x,this.y+1,.66)
      return
    }
    if(this.t-this.hop<.155||this.t-this.flip<.18)return
    if(!this.airborne&&this.vy<=0)this.launch(9.85,'hop')
    else if(this.airJumps===0){
      this.airJumps++
      this.flip=this.t
      this.vy=Math.max(6,Math.min(this.vy+3,8))
      this.emit('flip')
      this.burst('star',this.x,this.y+.44,.57)
    }else this.buffer=.14
  }
  launch(v,kind){
    this.hop=this.t
    this.airJumps=this.buffer=0
    this.vy=v
    this.emit(kind)
    this.burst('poof',this.x,this.y+.27,.47,'fff8db')
  }
  burst(kind,x,y,duration,color='ffca2d'){
    this.fx.push({kind,x,y,start:this.t,duration,color})
    if(this.fx.length>22)this.fx.shift()
  }
  // Checkpoints are always just after a solved obstacle, with the trolley
  // on safe ground. A partial stream, a key held down and a jump are not
  // part of the save. There is no inventory that can be dropped off track.
  checkpoint(){
    if(!this.index||!this.active)return null
    return {level:this.level,lap:this.lap,index:this.index,mask:this.mask,notes:this.notes,
      used:[...this.used].join(''),side:this.side}
  }
  restore(cp){
    if(cp.level!==this.level||cp.lap!==this.lap||!Number.isInteger(cp.index)||cp.index<=0||cp.index>this.items.length)return
    this.index=cp.index
    for(const o of this.items.slice(0,this.index)){
      o.done=0
      o.amount=1
      o.result=o.name
    }
    const prev=this.items[this.index-1]
    this.x=prev.x+.42
    if(payload(prev.name)||prev.name==='pallet'||prev.name==='parcel')this.cargo=prev.name
    while(this.sections[this.group+1]?.at<=this.x)this.group++
    this.mode=this.sections[this.group].mode
    this.side=cp.side===1?1:0
    this.y=this.target
    this.tool=this.throttle=this.side
    this.size=this.goalSize()
    this.mask=cp.mask&7
    this.notes=clip(cp.notes|0,0,this.stars.length)
    this.used=new Set([...String(cp.used||'')].filter(c=>chapters.some(a=>a.pair?.includes(c))))
    for(const star of this.stars){
      if(star.x<=this.x||(star.kind==='paw'&&this.mask&(1<<star.id)))star.gone=true
    }
    this.t=12
    this.resumed=true
  }
  tick(dt){
    let left=clip(dt,0,.25)
    while(left>1e-7){
      const d=Math.min(1/60,left)
      left-=d
      this.step(d)
    }
  }
  step(dt){
    this.t+=dt
    if(this.phase==='ready')return
    for(let k=this.fx.length-1;k>=0;k--){
      const f=this.fx[k]
      if(this.t-f.start>=f.duration)this.fx.splice(k,1)
    }
    if(!this.active){
      this.speed=approach(this.speed,0,dt*9)
      this.y=approach(this.y,0,dt*3)
      if(this.phase==='rescue'&&this.elapsed>=2.74){
        this.phase='done'
        this.emit('done')
      }
      return
    }
    const next=this.sections[this.group+1]
    if(next&&this.x>=next.at){
      this.group++
      this.mode=next.mode
      this.side=home[this.mode]
      this.portal=this.t
      this.charge=0
      this.cargo=''
      this.vy=0
      this.flip=-10
      this.boost=0
      this.action=-10
      this.burst('rainbow',this.x,this.y+1.17,.96)
      this.emit('mode',this.mode)
    }
    this.tool=approach(this.tool,this.side,dt*3.66)
    const lock=this.items[this.index-1]
    const inPipe=lock?.name==='arch'&&this.x<lock.x+1.42
    const goal=inPipe?.69:this.goalSize()
    this.size+=(goal-this.size)*Math.min(1,dt*12)
    this.throttle=approach(this.throttle,this.side,dt*2.65)
    this.charge=Math.max(0,this.charge-dt)
    this.boost=Math.max(0,this.boost-dt)
    this.buffer=Math.max(0,this.buffer-dt)
    if(this.mode===1){
      this.vy+=((this.target-this.y)*54-this.vy*11.4)*dt
      this.y=clip(this.y+this.vy*dt,.05,3.18)
    }else{
      const gravity=this.mode===7?this.side?23.366:15.819:19.6
      this.vy-=gravity*dt
      this.y+=this.vy*dt
      if(this.y>3.58){
        this.y=3.58
        this.vy=Math.min(0,this.vy)
      }
      if(inPipe&&this.y>.32){
        this.y=.32
        this.vy=Math.min(0,this.vy)
      }
      if(this.y<=0){
        if(this.vy< -4.3){
          this.blast=this.t
          this.burst('land',this.x,.12,.43,'fff5cd')
          this.emit('land')
        }
        this.y=this.vy=this.airJumps=0
        if(this.buffer>0)this.launch(9.85,'hop')
      }
    }
    let cruise=this.mode===4?2.48+this.throttle*3.68:speed
    if(this.boost>0)cruise+=1.51
    if(this.charge>0)cruise+=.28
    this.speed=approach(this.speed,cruise,dt*10.5)
    const item=this.item
    if(item){
      const left=this.remaining-stops[item.name]
      if(item.mode===2&&this.mode===2&&this.inRange){
        const good=this.side===required(item)||item.name==='corn'
        item.amount=clip(item.amount+dt*(good?1.39:-.62),0,1)
        if(good&&item.amount>=1)this.solve(item)
      }
      if(this.item===item&&left<=this.speed*dt+.001){
        if(obstacles[item.name])this.operate(item,dt)
        else if(this.passes(item))this.solve(item)
        else{
          this.x=item.x-stops[item.name]
          this.speed=0
          this.block(item)
        }
      }
    }
    this.x+=this.speed*dt
    this.spin+=this.speed*dt/(.487*this.size)
    this.collect()
    if(!this.spotted&&this.mode!==1&&!this.mask&&this.stars.some(s=>s.kind==='paw'&&!s.gone&&s.x-this.x>0&&s.x-this.x<10)){
      this.spotted=true
      this.emit('spot')
    }
    if(this.x>=this.finish){
      this.phase='rescue'
      this.end=this.t
      this.x=this.finish
      this.burst('rainbow',this.finish+1.55,2.15,2.4)
      this.emit('rescue',this)
    }
  }
  // The machine waits at the actual point of contact. A power changes the
  // rig immediately. Hold its shape long enough to complete the stroke.
  // Reversing a hydraulic arm or the blower reverses the unfinished work.
  operate(item,dt){
    this.x=item.x-stops[item.name]
    this.speed=0
    const match=required(item)===this.side
    if(!match){
      item.amount=approach(item.amount,0,dt*2.29)
      this.block(item)
      return
    }
    if(this.mode!==7&&this.y>.116)return
    const duration=[.593,.506,.837,.716,.907,.744][this.mode-6]
    item.amount=approach(item.amount,1,dt/duration)
    if(item.amount<1)return
    this.solve(item)
  }
  passes(item){
    const high=this.y>2.09
    switch(item.name){
      case '+':return true
      case 'biscuit':return this.size>1.12||high&&this.size<.93
      case 'arch':return this.size<.82&&this.y<.45
      case 'bell':return this.size>1.12
      case 'fan':return this.size<.83
      case 'reef':return high
      case 'jelly':return this.y<.96
      case 'gear':
      case 'battery':return this.side===0
      case 'charger':
      case 'socket':return this.side===1&&!!this.cargo
      case 'sneak':return this.throttle<.3
      case 'wind':
      case 'ramp':return this.throttle>.68
    }
    return false
  }
  block(item){
    if(this.stop<0){
      this.stop=this.t
      this.bumpCount=0
      this.hint=false
    }
    if((this.bumpCount===0||this.t-this.bonk>2.94)&&this.mode!==2){
      this.bumpCount++
      this.bonk=this.t
      item.play=this.t
      this.burst('bump',this.x+this.size,this.y+1.18,.47)
      this.emit('bump',item)
    }
    if(this.t-this.stop>=2.08&&!this.hint&&this.side!==required(item)){
      this.hint=true
      this.emit('hint',item)
    }
  }
  solve(item){
    const name=item.name
    item.done=this.t
    item.play=this.t
    item.amount=1
    item.result=name
    this.hint=false
    this.stop=-1
    if(name!=='+'&&this.pressed.has(this.glyph)&&(required(item)===this.side||name==='corn'||name==='biscuit'&&this.size<.93))this.used.add(this.glyph)
    this.index++
    if(obstacles[name]){
      if(name==='pallet'||name==='parcel')this.cargo=name
      else if(name==='shelf'||name==='mail')this.cargo=''
      if(name==='balloonbridge'||name==='cloudstep')this.launch(8.36,'lift')
      if(name==='blockcar'||name==='boulder')this.boost=.616
      const fx=name==='carrot'?'leaf':name==='snowball'?'bubble':this.mode===11?'rainbow':this.mode===7?'land':'spark'
      this.burst(fx,item.x,this.mode===11?2.3:1.321,.894)
    }else if(name==='biscuit'&&this.size<.93){
      item.result='over'
      this.vy=Math.max(this.vy,4.6)
      this.boost=.8
      this.burst('star',item.x,2.35,.87)
    }else if(name==='biscuit'){
      this.burst('crumb',item.x,1.4,1.19)
      this.boost=.35
    }else if(name==='+'||name==='ramp'||name==='fan'||name==='bell'){
      this.launch(name==='+'?11.88:name==='ramp'?12:10.75,'lift')
      if(name==='ramp')this.boost=1.21
    }else if(name==='corn'){
      item.result=this.side?'popcorn':'sprout'
      this.burst(this.side?'popcorn':'leaf',item.x,1.77,1.24)
    }else if(name==='bud'){
      this.burst('leaf',item.x,1.6,1.2)
    }else if(name==='ice'){
      this.burst('bubble',item.x,1.51,1.27)
    }else if(payload(name)){
      this.cargo=name
      this.burst('spark',item.x,1.63,.82,'ffbf36')
    }else if(sockets.has(name)){
      this.cargo=''
      this.burst('rainbow',item.x,1.32,1.04)
    }else if(name==='wind'){
      this.boost=1.32
      this.burst('star',item.x,1.71,.72)
    }else this.burst('spark',item.x,1.11,.73)
    this.emit('solve',item)
  }
  collect(){
    const cx=this.x+.07,cy=this.y+.98*this.size
    for(const s of this.stars){
      const dx=s.x-cx
      if(s.gone||dx< -2.24||dx>2.52)continue
      const special=s.kind==='paw'
      const reach=special?1.04:(this.charge>0||this.boost>0?2.37:1.02)
      const dy=s.y-cy
      if(dx*dx+dy*dy>reach*reach)continue
      s.gone=true
      if(special){
        this.mask|=1<<s.id
        this.burst('rainbow',s.x,s.y,1.01)
        this.emit('paw',s)
      }else{
        this.notes++
        this.combo=this.t-this.lastNote<1.29?this.combo+1:1
        this.lastNote=this.t
        if(this.combo%6===0){
          this.charge=3.24
          this.burst('rainbow',this.x,this.y+.92,.76)
        }
        this.burst('spark',s.x,s.y,.36)
        this.emit('note',s)
      }
    }
  }
  get reward(){return 3+Math.floor(this.notes/5)+2*tally(this.mask)}
}
module.exports={Ride,required}
