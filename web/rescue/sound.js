const extra=require('./expansion').voices
const lines={...require('./voices'),...extra}
const {tally}=require('./route')
const cues=[
  ['tweet','knock'],['fly','drop'],['drop','pop'],['bell','step'],['beat','horn'],null,
  ['fly','step'],['tweet','knock'],['pop','fly'],['jump','drop'],['drop','pop'],['step','horn']
]
const motif=[
  [0,2,4,-1,2,3,-1,1],[0,-1,3,4,2,-1,1,-1],
  [2,-1,4,3,5,-1,3,1],[0,1,2,-1,1,-1,-1,-1],
  [0,1,2,4,-1,3,-1,1],[2,-1,5,-1,3,-1,1,2],
  [1,-1,2,3,4,3,2,1],[2,-1,1,-1,0,-1,-1,-1]
]
const scale=[0,2,4,7,9,12,14,16,19,21,24]
const root=[0,-5,-3,-5,0,5,-5,0]
const freq=step=>261.6256*2**(step/12)
class RescueSound{
  constructor(game,film){
    this.g=game
    this.film=film
    this.audio=game.audio
    this.tones=new Set()
    this.next=0
    this.wittyAt=-14
    this.reply=null
    this.beat=0
    this.quips=new Set()
    this.lastCry=-10
    this.lastPower=-10
    this.powers=new Set()
  }
  stop(){
    this.reply=null
    this.audio.stop()
    for(const osc of this.tones)osc.stop()
    this.tones.clear()
    for(const sound of this.film.tones||[])sound.stop()
    this.film.speak(0)
    this.next=0
  }
  tone(hz,length,volume,offset=0,type='sine',to=hz,when){
    const ctx=this.audio.ctx
    if(ctx?.state!=='running')return
    const a=(when??ctx.currentTime)+.004+offset
    const b=a+length,osc=ctx.createOscillator(),node=ctx.createGain()
    osc.type=type
    osc.frequency.setValueAtTime(hz,a)
    if(to!==hz)osc.frequency.exponentialRampToValueAtTime(to,b)
    node.gain.setValueAtTime(.0001,a)
    node.gain.linearRampToValueAtTime(volume*(this.audio.pending ? .42 : 1),a+.008)
    node.gain.exponentialRampToValueAtTime(.0001,b)
    osc.connect(node).connect(ctx.destination)
    this.tones.add(osc)
    osc.onended=()=>this.tones.delete(osc)
    osc.start(a);osc.stop(b+.01)
  }
  tick(run){
    const ctx=this.audio.ctx
    if(this.reply){
      const {id,at}=this.reply
      if(!run.active||run.t>at+1.65)this.reply=null
      else if(!this.audio.pending&&run.t>at+.087){
        this.quips.add(id)
        this.wittyAt=this.lastCry=run.t
        this.say(id)
      }
    }
    if(!this.g.opts.music||!run.active||ctx?.state!=='running')return
    const step=run.tempo||[.246,.289,.249,.223,.197,.243][run.mode%6]
    if(this.next<ctx.currentTime-.14)this.next=ctx.currentTime
    while(this.next<=ctx.currentTime+.14){
      const bar=Math.floor(this.beat/8)%8,i=this.beat%8
      const key=[0,5,2,-2,7,0][run.level%6],q=motif[bar][i]
      if(i%4===0){
        this.tone(freq(key+root[bar]-12+(i?7:0)),step*2.66,.025,0,'triangle',undefined,this.next)
        this.tone(128,.119,.017,0,'sine',48,this.next)
      }else if(i%4===2)this.tone(430,.076,.007,0,'triangle',168,this.next)
      if(q>=0&&run.stop<0){
        const hi=freq(key+scale[q]+(run.level===1?12:0))
        this.tone(hi,step*1.92,.011,0,'triangle',undefined,this.next)
        this.tone(hi*2,step*.98,.004,0,'sine',undefined,this.next)
      }
      this.next+=step
      this.beat++
    }
  }
  jingle(notes,spacing=.081,vol=.029){
    if(!this.g.opts.sound)return
    notes.forEach((n,i)=>{
      const hz=freq(scale[n]+12)
      this.tone(hz,.342,vol,i*spacing)
      this.tone(2*hz,.156,vol*.193,i*spacing,'triangle')
    })
  }
  say(id,force=false){
    this.reply=null
    if(!lines[id]||!this.g.opts.voice&&!force)return
    this.audio.queue([(extra[id]?'site/run_':'ride/')+id],0,(_,duration)=>this.film.speak(duration))
  }
  // A power command always has an immediate sound. When tapped repeatedly
  // the car still responds but the voice doesn't restart on every press.
  quip(id,run){
    if(!id||this.quips.has(id)||this.audio.pending||run.t-this.lastCry<3)return
    this.quips.add(id)
    this.lastCry=run.t
    this.say(id)
  }
  event(type,v,run){
    const fx=(id,pitch=1,vol=1)=>this.film.fx(id,pitch,vol)
    switch(type){
      case 'start':
        this.say(run.resumed?'again':'intro'+run.level)
        this.lastCry=run.t
        fx('horn',1,.53)
        break
      case 'mode':this.jingle([1,3,5]);this.say('try'+v);break
      case 'power':{
        this.reply=null
        fx(cues[run.mode][v.side],v.side?1.12:.95)
        if((!this.powers.has(v.glyph)||run.t-this.lastPower>(v.change?1.44:3.04))&&run.t-this.lastPower>.42){
          this.say(run.powerSet.calls[v.side])
          this.powers.add(v.glyph)
          this.lastPower=this.lastCry=run.t
        }
        break
      }
      case 'hop':case 'dash':case 'flip':
        fx(type==='hop'?'jump':type==='flip'?'fly':'drop',1.106,.716)
        this.quip(type,run)
        break
      case 'land':fx('step',.884,.34);break
      case 'lift':fx('fly',1.38,.86);break
      case 'bump':fx('knock',.863,.717);break
      case 'hint':if(this.g.opts.teach)this.say(v.name);break
      case 'spot':if(this.g.opts.teach&&!run.lap)this.quip('stars',run);break
      case 'solve':{
        const cries={biscuit:'crumb',over:'vault',popcorn:'popcorn',sprout:'sprout',bud:'bloom',ice:'splash',
          socket:'click',charger:'click',bell:'spring',sneak:'snore',ramp:'lift'}
        const sounds={biscuit:'pop',fan:'fly',bell:'bell',bud:'sing',sprout:'sing',popcorn:'pop',ice:'drop',gear:'bell',battery:'bell',socket:'shine',charger:'shine',sneak:'tweet',wind:'horn',jelly:'drop'}
        if(sounds[v.result])fx(sounds[v.result],1,.7)
        if(v.result==='popcorn')this.jingle([1,4,2,5,7],.052)
        const id=cries[v.result]
        const surprise=['sprout','over','popcorn'].includes(v.result)
        if(id&&(surprise||!this.quips.has(id)&&run.t-this.wittyAt>=5.24)){
          this.reply={id,at:run.t}
        }
        break
      }
      case 'note':{
        const n=(run.combo-1)%6
        this.jingle(n===5?[5,6,8]:[n],.066,.021)
        break
      }
      case 'paw':{
        this.jingle([2,4,5,7,8],.065)
        if(tally(run.mask)===3)this.say('spark')
        else this.quip('badge',run)
        break
      }
      case 'rescue':
        this.jingle([0,2,3,5,4,3,5,8],.119)
        this.say('rescue'+run.level)
        break
    }
  }
}
module.exports=RescueSound
