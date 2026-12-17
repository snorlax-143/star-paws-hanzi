const {ToyStage}=require('./diorama')
const SoftStage=require('./rescue/soft')
const Jobs=require('./jobs')
const {items}=require('./stories')
const siteVoices=require('./siteplay/voices')
const {reprises,castRoutine}=require('./casting')
const {work,cycle,siteTheme}=require('./toybox/vehicles')

// A short cartoon accent at the physical beat, never a loop of spoken
// instructions. Frequencies sweep into the note instead of using sample files.
const beats={
  车:[1.08,'horn'],狗:[1.34,'jump'],猫:[1.52,'meow'],山:[1.48,'sneeze'],水:[1.57,'drop',3],
  火:[1.32,'pop',1.2],星:[2.02,'shine'],小:[.95,'tweet',3],大:[1.13,'jump'],飞:[2.09,'fly'],
  一:[2.07,'shine'],二:[1.73,'bell'],三:[.84,'tweet'],四:[2.08,'pop',3],五:[2,'knock'],
  六:[.54,'drop',2],七:[.91,'fly'],八:[1.51,'tweet',3],九:[3.96,'sneeze'],十:[2.32,'shine'],
  人:[1.17,'step',3],入:[1.31,'jump'],口:[1.58,'sing',3],手:[1.47,'pop'],足:[1.77,'knock'],
  耳:[.5,'tweet',3],孩:[.71,'fly'],目:[1.38,'shine'],牙:[3.83,'shine'],心:[1.62,'beat',3]
}
const effects={
  jump:[[184,931,.29],[802,536,.138,.267]],
  horn:[[329,310,.137,0,1,'triangle'],[523,466,.27,.159,1,'triangle'],[392,369,.257,.166,.59]],
  meow:[[459,689,.126],[660,362,.286,.101,1,'triangle']],
  sneeze:[[413,611,.079],[811,166,.281,.074,1,'triangle'],[290,140,.24,.098]],
  tweet:[[938,1760,.11],[1165,1810,.09,.118],[1518,1029,.136,.218]],
  drop:[[156,632,.143],[308,823,.128,.148,.68],[557,965,.081,.297,.45]],
  pop:[[172,577,.085],[336,233,.082,.056,.55]],
  knock:[[245,99,.176,0,1,'triangle'],[283,961,.23,.123,.5]],
  bell:[[1177,1177,.343],[1763,1763,.29,.008,.42]],
  shine:[[659,660,.187],[831,831,.213,.092],[988,988,.221,.172]],
  fly:[[284,551,.38],[530,337,.289,.347,.64]],
  sing:[[392,392,.228,0,.78,'triangle'],[523,524,.313,.208,1,'triangle']],
  step:[[213,123,.166],[259,164,.147,.226]],
  beat:[[111,65,.164],[143,80,.163,.298]]
}
class Film{
  constructor(g){this.g=g}
  // The canvas and its buffers survive lesson changes. Only the current page
  // can drive its clock, avoiding background animation/audio after navigation.
  create(){
    const canvas=this.canvas=document.createElement('canvas')
    canvas.className='movie'
    canvas.setAttribute('aria-hidden','true')
    canvas.width=1056;canvas.height=594
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault()
      if(this.canvas!==canvas)return
      if(!this.active){this.canvas=this.scene=null;return}
      if(this.host.classList.contains('runScene'))return this.fallback()
      this.software()
      canvas.replaceWith(this.canvas)
      this.resize()
      this.paint()
    })
    this.scene=new Jobs(new ToyStage(canvas))
    this.slowFrames=0
  }
  software(){
    const canvas=this.canvas=Object.assign(document.createElement('canvas'),{className:'movie',width:760,height:428})
    canvas.setAttribute('aria-hidden','true')
    this.scene=new Jobs(new SoftStage(canvas))
  }
  stop(){
    for(const sound of this.tones||[])sound.stop()
    this.tones=new Set()
    this.host=null
    this.draw=null
    this.alt=null
    this.talking=0
    this.prop=null
    this.active=false
    this.h=''
    this.last=0
    this.react=0
    this.hand=null
    this.spin=this.stick=this.rest=0
    this.t=0
    this.mute=false
  }
  fallback(){
    this.active=false
    if(!this.host)return
    this.host.classList.add('still')
    this.alt?.()
  }
  cast(d){
    if(d.yard!=null)return {
      word:d.word,theme:siteTheme(d.yard),beat:[1.42,'knock'],voice:'site/intro'+d.yard,
      line:siteVoices['intro'+d.yard],
      draw(v,t,q){
        // Start on the action named by the card and keep the complete
        // motion visible for the rest of the six-second loop.
        const a=d.pose
        const pose=t<.48?a:t<1.33?a*(1-(t-.48)/.85):t>5.47?3+(a-3)*(t-5.47)/.53:cycle((t-1.33)*1.24)
        work(v,d.yard,pose,-.24+.095*Math.sin(q),.974)
      }
    }
    const actor=items[d.hanzi]?d.hanzi:reprises[d.word]
    if(actor)return {actor,voice:'j'+this.g.by_char[actor].rank,line:items[actor].joke}
    const part=castRoutine(d)
    // Replaying a toy should always say something about that toy.
    if(!part.voice)return {...part,line:d.sentence,voice:'s'+d.rank}
    return {...part,line:siteVoices[part.voice.slice(5)]}
  }
  mount(host,d,draw,alt){
    this.stop()
    this.host=host
    const part=this.cast(d)
    this.h=part.actor||(d.yard!=null?'':d.hanzi)
    this.beat=part.beat||beats[this.h]
    this.draw=draw
    this.alt=alt
    if(!this.canvas){
      try{this.create()}catch{this.scene=null}
    }
    if(!this.scene||this.scene.r.gl?.isContextLost()){
      if(host.classList.contains('runScene'))return this.fallback()
      this.software()
    }
    if(this.scene.r instanceof SoftStage&&host.classList.contains('runScene'))return this.fallback()
    if(!part.actor)this.prop=part
    this.active=true
    host.prepend(this.canvas)
    if(host.dataset.do==='movie')this.bindToy(host)
    this.resize()
    this.paint()
  }
  // On the lesson card, objects turn like toys. In a scene with several
  // actors the child can wind the action back and forth instead. The rest
  // of the stage, including the words and camera, stays in place.
  bindToy(host){
    let suppress=false
    host.classList.toggle('turntable',!!this.prop?.turntable)
    host.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||this.hand)return
      suppress=false
      host.setPointerCapture(e.pointerId)
      this.hand={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
    }
    host.onpointermove=e=>{
      const p=this.hand
      if(p?.id!==e.pointerId)return
      const dx=e.clientX-p.x,dy=e.clientY-p.y
      if(!p.drag&&Math.hypot(dx,dy)<6)return
      if(!p.drag){
        p.drag=true
        host.classList.add('handling')
        p.axis=this.prop?.turntable||Math.abs(dx)>=Math.abs(dy)?'x':'y'
      }
      const box=host.getBoundingClientRect()
      this.moveToy(p.axis==='x'?dx/box.width:-dy/box.height)
      p.x=e.clientX;p.y=e.clientY
    }
    host.onpointerup=host.onpointercancel=host.onlostpointercapture=e=>{
      if(e.pointerId!==this.hand?.id)return
      suppress=this.hand.drag
      this.hand=null
      host.classList.remove('handling')
    }
    host.onclick=e=>{
      if(suppress&&e.detail>0){e.preventDefault();e.stopPropagation()}
      suppress=false
    }
  }
  moveToy(delta){
    if(this.prop?.turntable)this.spin+=delta*8.24
    else this.t=((this.t+delta*8.4)%6+6)%6
    this.rest=.65
    if(performance.now()-this.last>=24)this.paint()
  }
  get playingWithToy(){return !!this.hand||this.rest>0||!!this.stick}
  resize(){
    if(!this.active)return
    const {host,canvas}=this
    const height=Math.round(canvas.width*host.clientHeight/(host.clientWidth||1))
    if(height>0&&height!==canvas.height)canvas.height=height
  }
  speak(duration){
    this.talking=(this.g.audio.ctx?.currentTime||0)+duration
  }
  poke(){
    this.react=1
    this.fx(this.beat[1])
  }
  fx(name,pitch=1,volume=1){
    const {opts,audio}=this.g,ctx=audio.ctx
    if(!opts.sound||!ctx||ctx.state!=='running'||!effects[name])return
    const gain=volume*(audio.pending||audio.voice? .018:.041)
    const start=ctx.currentTime+.002
    for(const [from,to,len,delay=0,amp=1,type='sine'] of effects[name]){
      const osc=ctx.createOscillator(),node=ctx.createGain()
      const a=start+delay,b=a+len
      osc.type=type
      osc.frequency.setValueAtTime(from*pitch,a)
      osc.frequency.exponentialRampToValueAtTime(to*pitch,b)
      node.gain.setValueAtTime(.0001,a)
      node.gain.linearRampToValueAtTime(gain*amp,a+.013)
      node.gain.exponentialRampToValueAtTime(.0001,b)
      osc.connect(node).connect(ctx.destination)
      this.tones.add(osc)
      osc.onended=()=>this.tones.delete(osc)
      osc.start(a);osc.stop(b+.005)
    }
  }
  tick(dt){
    if(!this.active||document.hidden||!this.g.pad.has_focus)return
    const now=performance.now(),prev=this.t
    const calm=this.g.opts.calm&&!this.draw
    if(!this.scene.r.compact){
      this.slowFrames=dt>.061?this.slowFrames+1:Math.max(0,this.slowFrames-1)
      if(this.slowFrames>=6){
        this.scene.r.simplify()
        this.resize()
        this.last=0
      }
    }
    if(this.stick&&!this.hand)this.moveToy(this.stick*dt*.45)
    if(!this.hand)this.rest=Math.max(0,this.rest-dt)
    if(!this.playingWithToy){
      // Return along the shortest arc after any number of full turns.
      if(this.spin)this.spin=Math.atan2(Math.sin(this.spin),Math.cos(this.spin))*Math.exp(-dt*3.6)
      if(Math.abs(this.spin)<.001)this.spin=0
      this.t+=dt*(calm?.52:1)
    }
    this.react=Math.max(0,this.react-dt*1.7)
    if(!this.draw&&!this.mute&&!calm&&this.t<12){
      const [at,name,rep=6]=this.beat
      if(prev%rep<at%rep&&this.t%rep>=at%rep)this.fx(name,1,.85)
    }
    if(now-this.last>=(calm?58:27))this.paint()
  }
  paint(){
    if(!this.active)return
    this.last=performance.now()
    const talking=this.g.audio.ctx?.currentTime<this.talking?1:0
    if(this.draw)this.draw(this.scene,this.t,talking)
    else this.scene.paint(this.h,this.t,{talk:talking,react:this.react,prop:this.prop,spin:this.spin})
  }
}
module.exports=Film
