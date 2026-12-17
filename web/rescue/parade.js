const {RideScene}=require('./scenery')
const {powerButtons}=require('./hud')
const {chapters,medals}=require('./route')
const {TAU,halfPi,ramp,pulse,arc}=require('../diorama')
const {sun,milk,cream,pink,gold,sides}=require('../toys')
const {sin,cos,max,min,abs,PI}=Math
const tones=['ff9054','37cbe1','ff77a8','fec543','927aff','4a8fff']

// No scores, countdowns or wrong notes. Friends join once rescued. The
// middle control cycles through the five pairs the child can play with.
class Party{
  constructor(save){
    this.level=5
    this.active=true
    this.stop=-1
    this.t=this.time=this.mode=this.side=this.count=0
    this.tempo=.248
    this.action=-10
    this.roster=save.clears.map((n,i)=>n?i:-1).filter(i=>i>=0)
    this.crowns=save.paws.map(mask=>mask===7)
    this.rainbow=medals(save)===18
    this.last=-1
    this.bounces=Array(6).fill(-7)
  }
  get powerSet(){return chapters[this.mode]}
  get age(){return this.t-this.action}
  get dark(){return this.mode===3&&this.side===1}
  tick(dt){
    this.t+=dt
    this.time+=dt*.236/this.tempo
    this.active=!this.dark
  }
  controls(){return powerButtons(this.mode).replace('跳起来','换一组').replace('转一圈','换一组').replace(/<b>[转跳]<\/b>/,'<b>换</b>')}
  cycle(){
    this.mode=(this.mode+1)%5
    this.tempo=.248
    this.side=0
    this.action=-10
    this.active=true
  }
  hit(i,sound){
    const id=this.roster[i]
    if(id==null)return
    this.last=i
    this.bounces[id]=this.t
    sound.jingle([id,id+2],.067,.034)
  }
  tap(side,sound){
    if(this.age<.083&&side===this.side)return
    const voice=this.age>.68
    this.action=this.t
    this.side=side
    this.tempo=this.mode===4?side?.145:.417:.248
    this.active=!this.dark
    if(voice)sound.say(this.powerSet.calls[side])
    const n=this.count++%this.roster.length
    if(!this.dark)this.hit(n,sound)
    sound.film.fx([['tweet','knock'],['fly','drop'],['drop','pop'],['bell','step'],['beat','horn']][this.mode][side])
  }
}
class Band extends RideScene{
  dance(p,calm){
    const r=this.r
    const dim=p.dark,d=p.time,t=p.t,u=p.age
    this.tick(d,0)
    const aspect=r.canvas.width/r.canvas.height
    const sky=dim?'#172044':p.mode===2?(p.side?'#cd4178':'#117bd4'):p.mode===3?'#4561d9':'#6d45d0'
    if(this.sky!==sky){
      this.sky=sky
      r.canvas.style.background='linear-gradient(170deg,'+sky+','+(dim?'#0a1436':'#142673')+')'
    }
    r.begin(max(8.28,15.33/aspect),1.638,0,.164)
    const beat=(d*.99)%1
    for(let i=0;i<29;i++){
      const x=(i*4.934)%27-13.5,y=(i*13.797)%9-1.483
      const s=.064+.042*sin(t*3+i*1.746)
      if(i%4)r.ball(milk,x,y,-7,s,s,s,0,0,0,-1)
      else this.gleam(x,y,-7,.213+sin(t+i)*.06,'ffdc56',.177*sin(t*2+i))
    }
    for(const a of sides){
      for(let i=0;i<3;i++){
        const x=a*(5.89+i*2.63)
        const h=4.918+.321*sin(d+i)
        r.rod('99bbfe',[x,-.58,-4.213],[x,h,-4.21],.091)
        r.drum('26265f',x,h,-4.21,.514,.48,halfPi)
        r.drum(dim?'365892':tones[i+1],x,h,-3.959,.407,.135,halfPi,0,0,-.9)
        if(!dim)this.gleam(x,h,-3.87,.316+.085*sin(beat*TAU),milk,beat)
      }
    }
    for(let i=0;i<13;i++){
      const x=(i-6)*1.477
      r.box(dim?'273675':'395ac5',x,-.621,0,1.524,1.131,6.522)
      r.box(dim?'405092':tones[i%6],x,-.136,0,1.407,.197,6.54)
      if(!dim)r.box(milk,x,-.416,3.273,.983,.081,.051,0,0,0,-.81)
    }
    const count=p.roster.length,dx=min(3.976,13.277/count)
    const base=min(1.31,dx/2.817)
    this.centers=[]
    for(const [i,id] of p.roster.entries()){
      const x=(i-(count-1)*.5)*dx,phase=d*6.283+i*.7143
      const j=calm?0:pulse(0,.723,t-p.bounces[id])
      const lifted=p.mode===1&&!p.side
      const power=p.mode===0?(p.side?1.2:.73):1
      const k=base*power*(1+j*.14)
      const bob=dim?.034:.208
      const y=.249+abs(sin(phase))*bob+(lifted?1.39:.0)+j*.72
      const z=i%2?.314:-.181
      const c=tones[id]
      r.drum('181f5a',x,.027,z,.973*base,.242)
      r.drum(dim?'516394':c,x,.152,z,.946*base,.16,0,0,0,.43)
      r.mesh('hoop',dim?'6687af':milk,x,.237,z,.801*base,.061,.8*base,0,0,0,-.77)
      const b=this.blink
      if(dim)this.blink=.088
      const opt={tilt:.122*sin(phase),arms:dim?0:.389+.434*sin(phase)+.763*j,
        yaw:.186*sin(phase),jump:0,flap:.82*sin(phase),walk:sin(phase),look:sin(phase),wag:1,open:j}
      if(id<=2)this.pet(chapters[id].kind,x,y,z,.809*k,opt)
      else if(id===3)this.bird(x,y,z,1.053*k,opt)
      else if(id===4)this.star(x,y+k*1.023,z,k*1.087,.238*sin(phase),true,sun)
      else this.whale(x,y+.765*k,z,.579*k,!dim)
      this.blink=b
      const top=y+k*[2.52,2.69,3.041,2.23,2.296,1.972][id]
      this.centers.push(r.project(x,(top+y)*.5,z))
      if(!dim&&p.crowns[id]){
        r.drum(gold,x,top,z,.347,.119)
        for(let k=-1;k<=1;k++)r.mesh('cone',sun,x+k*.236,top+.137,z,.15,.191,.132,0,0,k*-.227)
      }
      if(lifted){
        r.rod(cream,[x,y+1.214*k,z-.918],[x,top+.187,z-.918],.018)
        this.balloon(x,top+.417,z-.91,.487,c,.086*sin(phase))
      }
      if(!dim&&j>0)this.note(x+.771,top+.362*j,z,.388*j,pink,.149*sin(phase))
      if(p.mode===2){
        const f=(t*1.17+i*.289)%1
        if(p.side){
          this.confetti(x,.051,z-.917,1.529,f,12)
          this.sparkle(x,3.761,-1.317,1.04,f,6)
        }else{
          for(let k=0;k<10;k++){
            const a=(f+k/10)%1
            this.drop(x+(i%2?1:-1)*(.819+.838*a),.27+3.271*arc(a),-1.108,.111,false)
          }
        }
      }
    }
    if(p.rainbow&&!dim)this.confetti(0,1.776,1.378,2.827,(d*.641)%1,43)
    r.end()
  }
}
module.exports={Party,Band}
