const {ToyStage}=require('./diorama')
const Jobs=require('./jobs')
const {items,prompts}=require('./stories')
const {reprises,castRoutine}=require('./casting')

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
      this.fallback()
    })
    canvas.addEventListener('webglcontextrestored',()=>{
      this.scene=null
      this.canvas=null
    })
    this.scene=new Jobs(new ToyStage(canvas))
    this.slowFrames=0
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
    const actor=items[d.hanzi]?d.hanzi:reprises[d.word]
    if(actor)return {actor,voice:'j'+this.g.by_char[actor].rank,line:items[actor].joke}
    const part=castRoutine(d)
    return {...part,line:prompts[part.voice.slice(4)]}
  }
  mount(host,d,draw,alt){
    this.stop()
    this.host=host
    const part=this.cast(d)
    this.h=part.actor||d.hanzi
    this.beat=part.beat||beats[this.h]
    this.draw=draw
    this.alt=alt
    if(!this.canvas){
      try{this.create()}catch{this.scene=null}
    }
    if(!this.scene||this.scene.r.gl.isContextLost())return this.fallback()
    if(!part.actor)this.prop={...part,id:d.image,img:this.g.image_for(d.image),rank:d.rank,word:d.word}
    this.active=true
    host.prepend(this.canvas)
    this.resize()
    this.paint()
  }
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
    this.t+=dt*(calm?.52:1)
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
    else this.scene.paint(this.h,this.t,{talk:talking,react:this.react,prop:this.prop})
  }
}
module.exports=Film
