// A second way to experience each word after the drive. The side buttons
// change the instrument. Touching a musician plays that musician's pitch.
const {milk,sun,gold,red,rose,mint,blue,aqua,navy,wood,metal,sides,arcTube,
  halfPi,PI,TAU,ramp,arc,pulse,sin,cos,abs}=require('../toybox/kit')
const {snowflake}=require('../toybox/nature')
const candy=['fe515d','ff8a27','ffd338','5ed758','25d9c1','4984ff','af62eb']
const steps=[0,2,4,5,7,9,11]
const hz=k=>261.63*2**(k/12)

function playNote(p,sound,id){
  if(!sound.g.opts.sound)return
  const n=hz(steps[id]),side=p.side
  const tone=(...args)=>sound.tone(...args)
  switch(p.mode){
    case 6:{
      const span=side?.16:1.54
      tone(n,span,.046,0,'triangle')
      tone(2*n,span,.017)
      break
    }
    case 7:{
      // Leave time for the stick to reach the drum head.
      const dt=side?.146:.101
      tone(side?157:244,side?.54:.23,side?.103:.027,dt,'sine',side?58:126)
      tone(n,.072,side?.038:.011,dt,'triangle',n*.54)
      break
    }
    case 8:
      for(const q of [1,1.009,1.5])tone(n*q,.649,.019,0,'triangle',n*q*(side?1.18:.84))
      break
    case 9:
      for(let i=0;i<7;i++)tone(hz(steps[side?6-i:i]+12),.27,.03,i*.078)
      break
    case 10:
      for(let i=0;i<3;i++)tone(n*(side?.68:3+i*.54),side?.153:.42,side?.029:.022,i*.119,'sine',
        n*(side?1.37+i*.18:3+i*.54))
      break
    case 11:
      // A quiet distant call answers itself. A close one is clear and dry.
      for(let i=0;i<(side?3:1);i++)tone(n,.345,side?.023/(i+1):.061,i*.249,'triangle',n*1.249)
      break
  }
}

function brass(v,p,k,u){
  const {r}=v,length=1.04+(1-k)*2.72,y=.212
  const bounce=pulse(0,p.side?.163:1.35,u)
  r.group(.213,-.057,.08,0,-.24,.039*bounce,.99,()=>{
    const x=-length*.5
    for(const a of sides){
      const yy=y+a*.271-.084
      r.rod(metal,[x,yy,0],[x+length,yy,0],.072)
      r.rod(gold,[x-.06,yy,0],[x+.722,yy,0],.1)
      r.ball(sun,x+.713,yy,0,.126)
    }
    arcTube(r,sun,x-.043,y-.084,0,.271,.271,.104,halfPi,PI+halfPi)
    r.rod(gold,[x+.263,y-.355,0],[x+.263,y+.192,0],.07)
    r.rod(gold,[x+length-.161,y-.355,0],[x+length-.161,y+.192,0],.07)
    // The bell faces a little toward the audience.
    const end=x+length
    r.mesh('cone',gold,end+.116,y+.169,0,.591,.616,.591,0,0,halfPi,.55)
    r.drum(sun,end+.718,y+.169,0,.64,.123,0,0,halfPi)
    r.drum('a2431c',end+.792,y+.169,0,.529,.049,0,0,halfPi)
    r.drum('722c28',end+.817,y+.169,0,.342,.047,0,0,halfPi)
    arcTube(r,gold,end,y-.357,0,.205,.207,.081,-halfPi,halfPi)
    r.rod(gold,[end,.016,0],[x-.6,.016,0],.077)
    r.drum(milk,x-.613,.016,0,.176,.154,0,0,halfPi)
    r.rod(mint,[x-.013,.503,.064],[x-.013,-.37,.064],.089)
    const progress=u/(p.side?.36:1.56)
    if(progress<1)v.note(end+.921+1.379*progress,y+.213+.757*progress,0,.513*arc(progress),sun,-.3)
  })
}
function drum(v,p,k,u){
  const {r}=v
  const strike=p.side?.146:.101
  const punch=(.19+.81*k)*pulse(strike,strike+.24,u)
  r.group(0,-.325,0,.203,0,0,1+.068*punch,()=>{
    r.drum(red,0,0,0,1.095,.93)
    for(const d of sides){
      r.drum(gold,0,d*.461,0,1.164,.138)
      r.drum(milk,0,d*.529,0,1.054,.061)
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12,b=(i+1)*TAU/12,yy=i%2?.422:-.422
      const from=[1.121*sin(a),yy,1.121*cos(a)]
      r.rod(milk,from,[1.121*sin(b),-yy,1.121*cos(b)],.047)
      r.ball(sun,...from,.098)
    }
    r.mesh('star',sun,0,0,1.134,.35,.35,.103)
  },1-.171*punch,1)
  for(const d of sides){
    const turn=u-(d===1?.0:.058)
    const swing=turn<strike?ramp(0,strike,turn):1-ramp(strike,strike+.233,turn)
    const a=.26+k*.321-(.411+k*.32)*swing
    const x=d*(.977-.428*cos(a)),y=.493+.813*sin(a)
    r.rod(wood,[d*1.636,.47-.42*sin(a),.59],[x,y,.113],.08)
    r.ball(d>0?mint:blue,x,y,.113,.213)
    r.ball(gold,d*1.636,.47-.42*sin(a),.59,.099)
    if(punch>.048)v.gleam(d*1.288,.362,.17,.31*punch,sun,u)
  }
}
function accordion(v,p,k,u){
  const {r}=v,gap=.604+1.342*k,tap=pulse(0,.597,u)
  r.group(0,0,0,-.062,-.04,.049*sin(p.time*3),.947,()=>{
    r.box('682652',0,0,0,2*gap,1.395,.72)
    for(let i=0;i<=10;i++){
      const x=gap*(i/5-1)
      if(i<10)for(const d of sides){
        const dx=gap*.1,dz=.23
        r.box(d>0?'c33843':'931545',x+dx*(1+d*.5),0,.365,Math.hypot(dx,dz)+.044,1.446,.067,0,-d*Math.atan2(dz,dx))
      }
      r.box(i%2?rose:red,x,0,0,.112,1.553,.964)
      r.box(gold,x,0,.484,.058,1.442,.06)
    }
    for(const d of sides){
      const x=d*(gap+.503)
      r.box(d<0?blue:'009fbb',x,0,0,1.027,1.858,1.097)
      r.box(navy,x,0,.515,.848,1.691,.235)
      if(d<0)for(let i=0;i<8;i++){
        const y=(i-3.5)*.193,key=tap>.09&&i===Math.floor(8*u/.597)
        r.box(key?sun:milk,x,y,.657,.732,.179,.091)
        if(i<7&&i!==2&&i!==6)r.box(navy,x-.177,y+.097,.72,.394,.11,.093)
      }
      else for(let j=0;j<2;j++)for(let i=0;i<4;i++)r.ball(j?sun:milk,x-.171+j*.35,(i-1.5)*.369,.638,.12,.12,.09)
      r.box(gold,d*(gap+1.063),0,0,.151,1.512,.731)
    }
  })
}
function chimes(v,p,k,u){
  const {r}=v
  r.box(wood,0,-.532,-.265,6.094,.317,.47)
  r.box(gold,0,.432,-.265,6.094,.193,.47)
  for(let i=0;i<7;i++){
    const at=(p.side?6-i:i)*.078,j=pulse(at,at+.273,u)
    const x=(i-3)*.767,h=1.969-i*.153
    r.box(navy,x,0,-.08,.752,h+.157,.23)
    r.box(candy[i],x,.129*j,0,.713,h,.398,0,0,.067*j)
    for(const d of sides)r.ball(milk,x,h*.328*d+.129*j,.19,.071)
    if(j>.03)v.note(x,h*.42+.401*j,.364,.399*j,milk,.139)
  }
  const x=(p.side?-1:1)*(-2.312+4.624*ramp(0,.51,u))
  r.rod(wood,[x+.838,.755,.692],[x,0,.521],.079)
  r.ball(sun,x,.067,.537,.214)
}
function cup(v,p,k,u){
  const {r}=v
  const hot=p.side===1,front=hot?'e15437':'00bce9'
  r.group(-.16,-.204,0,.189,0,0,.898,()=>{
    arcTube(r,front,.846,-.038,0,.645,.481,.132,-halfPi,halfPi)
    r.drum(milk,0,-.784,0,1.378,.116)
    r.mesh('pot',front,0,0,0,1.07,.79,1.07)
    r.drum(hot?'ab5f31':'37faec',0,.702,0,.898,.087)
    r.mesh('star',sun,0,.03,.946,.371,.347,.146)
    if(hot){
      for(let i=-1;i<2;i++){
        const f=(p.t*.867+.33*i+1)%1
        const x=i*.488
        const points=Array.from({length:7},(_,j)=>[x+.117*sin(j*.984+f*5),.732+.135*j,-.04])
        r.rope(milk,points,.071+.021*sin(f*TAU))
      }
    }else for(let i=-1;i<2;i++){
      const delay=u-.117*(i+1)
      const y=.907+(.122+.027*i)*sin(p.t*3+i)+.931*(1-ramp(0,.289,delay))
      r.box('c4fdff',.538*i,y,i===0?.326:-.147,.53,.51,.51,.243,.486,-.243*i)
    }
  })
  for(let i=0;i<8;i++){
    const f=(p.t*.434+i*.274)%1,x=(i%2?1:-1)*(1.8+.78*(i%4)+.116*cos(p.t*3+i))
    if(hot)r.mesh('drop',i%3?gold:red,x,-1.23+2.36*f,0,.174*arc(f),.301*arc(f),.176*arc(f))
    else snowflake(r,x,1.18-2.29*f,0,.218,p.t+i)
  }
}
function speakers(v,p,k,u){
  const {r}=v
  for(const d of sides){
    r.group(d*(1.476+2.556*k),0,0,0,d*.394,0,.965,()=>{
      r.box(navy,0,0,0,1.978,1.982,1.171)
      r.box(d<0?rose:aqua,0,0,.523,1.835,1.812,.318)
      r.drum(navy,0,0,.757,.791,.124,halfPi)
      const push=.141*abs(sin(32*u))*(1-ramp(0,.91,u))
      r.drum('515692',0,0,.806+push,.658,.1,halfPi)
      r.ball(milk,0,0,.878+push,.28,.28,.106)
    })
  }
  for(let i=0;i<3;i++){
    const f=(u*.83+i/3)%1
    if(f>.05)r.mesh('hoop',i%2?sun:milk,0,0,0,.989*f,1,.972*f,halfPi,0,0,-1)
  }
}
const models=[brass,drum,accordion,chimes,cup,speakers]
function perform(v,p){
  const {r}=v
  const y=p.mode===10?3.738:3.957,z=-1.627
  v.instrumentTop=r.project(0,y+1.104,z)[1]
  v.instrumentBottom=r.project(0,y-1.081,z)[1]
  r.group(0,y,z,0,0,0,.954,()=>{
    models[p.mode-6](v,p,p.mix,p.age)
  })
}

module.exports={playNote,perform}
