const Toys=require('./toys')
const {TAU,halfPi,pulse,ramp,arc,clamp}=require('./diorama')
const {milk,cream,sun,ink,navy,blue,aqua,leaf,red,gold,pink,rose,mint,steel,sides,palette}=Toys
const {sin,cos,PI,abs,max,min}=Math
const skies={
  night:['110f52','3a4cb7','9c77db'],dusk:['7848bf','ff9f95','ffdf83'],
  sea:['06a7cf','1398ce','16488d'],room:['ffcc78','ffeba7','ffe8bc'],
  park:['49bafb','a0e5fb','fffdd7'],sky:['349cf8','8ce2ff','fffef2'],
  road:['64c7f8','acf0ff','fff5d5'],fall:['aa94dd','ffcb98','fff3aa'],
  snow:['378ef4','8cd8ff','eeffff'],pond:['69cffa','aef0f8','ffffde'],
  stadium:['47aff9','94ddfb','fffbd6']
}
class World extends Toys{
  confetti(x,y,z,s,t,amount=15){
    if(t<=0||t>=1)return
    for(let i=0;i<amount;i++){
      const a=2.4*i,u=t*(.88+.08*(i%4)),power=s*(.62+(i%5)*.102)
      const py=y+power*((1.65+sin(a))*2.7*u-4*u*u)
      if(py<.036)continue
      this.r.box(palette[i%10],x+power*cos(a)*2*u,py,z+sin(i*3.74)*u,.096*(1-t*.7),.174*(1-t*.7),.028,u*13,a,u*16)
    }
  }
  gleam(x,y,z,s,c='fffacf',rot=0){
    this.r.group(x,y,z,0,0,rot,s,()=>{
      this.r.mesh('leaf',c,0,0,0,1,.184,.037,0,0,halfPi,-1)
      this.r.mesh('leaf',c,0,0,0,.716,.185,.042,0,0,0,-1)
    })
  }
  sparkle(x,y,z,radius,f,n=8){
    if(f<=0||f>=1)return
    for(let i=0;i<n;i++){
      const q=TAU*i/n+.43*f,rad=radius*(.62+.48*f)*(.86+.196*sin(i*3.45))
      this.gleam(x+cos(q)*rad,y+sin(q)*rad,z,.227*sin(f*PI),i%2?milk:sun,f*.72)
    }
  }
  puff(x,y,z,s,f,c='fffdfa'){
    if(f<=0||f>=1)return
    for(let i=0;i<7;i++){
      const a=TAU*i/7
      this.r.ball(c,x+cos(a)*s*f,y+s*abs(sin(a))*f,z+.32*sin(i),(.28+.09*sin(i*7))*s*(1-f))
    }
  }
  cloud(x,y,z,s,tone='fffefa'){
    const {r}=this
    r.group(x,y,z,0,0,0,s,()=>{
      r.ball(tone,0,0,0,1.31,.292,.49)
      r.ball(tone,-.57,.16,.02,.52,.433,.45)
      r.ball(tone,.15,.311,.02,.63,.649,.553)
      r.ball(tone,.738,.091,.1,.49,.374,.434)
    })
  }
  bubble(x,y,z,s){
    this.r.mesh('hoop','93edff',x,y,z,s,s*.27,s,halfPi,0,0,-.53)
    this.r.ball('e9ffff',x-.365*s,y+.606*s,z,.249*s,.121*s,.11*s,0,0,.55,-1)
  }
  floor(color){
    this.r.box(color,0,-.36,-3,42,.71,29,0,0,0,.04,'tile')
  }
  garden(theme,t,h){
    const {r}=this,fall=theme==='fall',snow=theme==='snow',pond=theme==='pond',road=theme==='road'
    this.floor(snow?'d9f4ff':fall?'ffbe5e':'95da56')
    if(!snow&&!road&&!pond){
      r.drum(fall?'fbe498':'c5ed75',0,-.041,0,4.413,.091)
      r.drum(fall?'ffe8af':'d6ed86',0,-.037,0,3.977,.096)
    }
    if(road){
      r.box('ffe998',0,.012,0,26,.054,6.5)
      r.box('6e85a0',0,.028,0,26,.054,6.097)
      for(const k of sides)for(let j=-5;j<=5;j++)r.box('ffeace',j*1.613+sin(t*TAU/6)*.83,.064,k*2.469,.923,.017,.174)
      for(let j=-8;j<9;j++)r.box(j%2?milk:'fa7d59',j,.171,-3.17,1.008,.373,.341)
      for(let j=-6;j<7;j++){
        const h=1.72+sin(j*47)*.917
        const c=['70b8cd','e9bb79','89cceb','f09f89'][(j+8)%4]
        r.box(c,j*1.89,h*.5,-9,1.87,h,1.582)
        for(let l=0;l<2;l++)for(const a of sides)r.box('f3f7e7',j*1.89+a*.395,h-.371-l*.608,-8.205,.464,.423,.058)
      }
    }else{
      for(let i=0;i<4;i++){
        const x=i*5.78-8.59,y=.87+.8*sin(i*5)
        r.ball(snow?'81b6e5':fall?'dfa268':i%2?'6cc590':'6ed7ad',x,-1.31,-10,5.94,2.562+y,3.182)
        r.ball(snow?'bfeaff':fall?'ffbd6f':'76cd6c',x+1.7,-1.318,-7,4.097,2.09+y*.555,2.4)
      }
      if(pond){
        r.drum('3fc9ec',-.34,-.143,.754,4.647,.3)
        for(let i=0;i<5;i++)r.mesh('leaf','45c978',3.568*sin(5*i),.027,-2.18+1.45*i,.619,.327,.031,-halfPi,0,.45)
      }
    }
    for(const a of sides){
      if(road||snow)this.pine(a*4.782,0,-5.41,1+.24*a,snow)
      else{
        const x=5.348*a
        if(fall){
          r.drum('b6643a',x,1.19,-4.43,.214,2.38)
          r.ball(a<0?'ff9037':'e66326',x,2.32,-4.43,1.47,1.99,1.57)
          r.ball('ffb445',x+.91*a,1.62,-4.14,.87,1.14,.851)
        }else this.tree(x,0,-4.68,1.03+.2*a,'76d343',.018*sin(a+t))
      }
      this.pine(a*7.17,0,-6.13,.864,snow)
      for(let i=0;i<6;i++)r.ball(snow?'eaffff':fall?'eb832c':i%2?'50c359':'31b967',a*(3.314+i*.469),0,-3.349,.773,.41+.091*i+.138*sin(i*5),.89)
      if(!road&&!snow&&h!=="三")for(let j=0;j<3;j++)this.flower(a*(3.59+j*.44),0,-2.56,.372+.131*cos(j*4),j%2?milk:'ff7d8b',1,false,.17*a)
      for(let j=0;j<7;j++){
        const px=a*(2.864+.385*sin(j*4.765)+j*.27),pz=sin(j*2.132)*3
        if(snow||road||h==="九")continue
        if(!pond||abs(px)>4)r.mesh('leaf',fall?'c97739':'62b957',px,.069,pz,.197,.07,.038,0,0,.429*sin(j))
      }
    }
    if(snow)for(let i=0;i<25;i++)r.ball(milk,sin(i*27.55)*5.55,5.61-((i*1.391+t*.935)%5.61),-3+.165*i,.037,undefined,undefined,0,0,0,-.85)
  }
  stadium(){
    const r=this.r
    this.floor('54c883')
    r.drum('73df92',0,0,0,4.08,.035)
    for(const a of sides){
      r.box('fffcd9',3.764*a,.032,0,.093,.033,8)
      r.box('fffcd9',0,.032,2.537*a,7.58,.033,.101)
    }
    r.mesh('hoop','fff5cd',0,.057,.238,2.242,.14,2.242)
    r.box('638fc8',0,.352,-5.547,23,1.782,2.058)
    r.box('3d62aa',0,1.19,-6.756,23,1.433,2.016)
    for(let i=-9;i<=9;i++){
      r.box(i%2?'ff7262':'fff0cb',i,.398,-4.52,1.002,.844,.386)
      for(let j=0;j<2;j++)r.ball(palette[(i*5+100+j*3)%10],i*.79,1.28+j*.718,-5.2-j*1.529,.354,.432,.338)
    }
    for(const a of sides){
      r.rod(milk,[a*4.767,.36,-3.584],[a*4.767,4.829,-3.584],.053)
      r.box(a>0?blue:red,a*4.176,4.29,-3.566,1.113,.713,.095,0,-a*.112,.082*a)
      this.star(a*4.176,4.302,-3.484,.225,0,false,cream)
    }
  }
  interior(t){
    const r=this.r
    this.floor('ffcb81')
    r.box('ffeaba',0,1.84,-5,22,9,.27)
    for(let i=-9;i<=9;i++)r.box('ffe1a5',i,1.84,-4.813,.481,9,.161)
    r.box('f6ad79',0,.38,-4.6,25,.762,.417)
    const x=-3.413
    r.box(cream,x,3.18,-4.638,4.18,3.795,.383)
    r.box('89dfff',x,3.18,-4.451,3.719,3.281,.152)
    this.cloud(-3.52+sin(t*1.04)*.22,3.419,-4.11,.58)
    r.box(cream,x,3.18,-3.906,.149,3.328,.126)
    r.box(cream,x,3.18,-3.906,3.804,.145,.126)
    r.box('b3754b',x,1.351,-4.1,4.418,.214,1.448)
    for(let i=0;i<4;i++){
      const x=2.853+i*.744
      r.box(palette[i+1],x,.42,-3.227,.816,.812,.795,.027,.07,-.077*i)
      if(i>0)r.box(palette[i+5],x-.031,.96,-3.2,.738,.684,.765,.048,-.139,.066*i)
    }
    r.box('d78753',3.843,2.675,-4.144,3.47,.173,1.13)
    this.planter(4.68,2.76,-4.193,.51,mint)
    this.flower(4.68,3.204,-4.193,.724,'fd6e83')
    for(let i=0;i<3;i++)r.box(palette[i+1],2.589+i*.368,3.296,-4.195,.345,1+.297*sin(i*5),.66,0,0,-.096)
    r.drum('f89771',0,-.022,0,3.849,.046)
    r.drum('ffdb9d',0,-.014,0,3.529,.056)
  }
  world(theme,t,h){
    const r=this.r
    if(this.theme!==theme){
      this.theme=theme
      r.canvas.style.background='linear-gradient('+skies[theme].map(c=>'#'+c).join(',')+')'
    }
    if(theme==='night'||theme==='dusk'){
      for(let j=0;j<27;j++){
        const x=6.07*sin(j*2.381),y=.7+(j*.729)%5.911
        this.gleam(x,y,-4.306,.047+.046*sin(3.144*t+j),'fffbee',.034*sin(j))
      }
      if(theme==='dusk'){
        this.floor('8f77bf')
        for(let j=-6;j<7;j++)this.pine(1.75*j,-.11,-7.1,.516+.248*sin(4.57*j))
      }
      for(const i of sides)this.cloud(i*4.8,.18+sin(t*1.047)*.15,-3.735,1.46,theme==='night'?'7975cf':'f7abbb')
    }else if(theme==='sea'){
      this.floor('f6d499')
      for(const a of sides){
        for(let i=0;i<4;i++){
          const x=(4.161+.448*i)*a
          r.ball(i%2?'8277c8':'4898c1',x,.119,-3,.754,.71+.434*sin(i*7),.704)
          r.rod(i%2?'ff8587':'38d7b8',[x,.495,-3.6],[x+.182*sin(t*2.094+i),2.576+.851*sin(i*4.44),-3.7],.127)
        }
        for(let i=0;i<6;i++)this.bubble(a*(3.884+.736*sin(i*3.941)),(t*.981+5*i)%5.886,-1.372,.124+.073*sin(i*3.55))
      }
    }else if(theme==='room')this.interior(t)
    else{
      const clear=h==='无云'
      const ownSun=theme==='sky'||theme==='snow'||['雷雨','下雨','雨点','闪电','雨','雪','伞','雨伞','一把伞','阴天'].includes(h)
      if(!ownSun)r.ball('fff5a8',-4.622,4.468,-8,.971,.971,.944,0,0,0,-.97)
      if(!clear)for(let i=0;i<5;i++){
        const q=TAU*t/6+i*5.653
        this.cloud((i-2)*3.294+.629*sin(q),3.466+.853*cos(i*5.7)+.126*sin(q),-8.036,.837+.363*sin(i*8.927))
      }
      if(theme==='stadium')this.stadium()
      else if(theme==='sky'){
        if(!clear)for(let i=-2;i<=2;i++)this.cloud(3.56*i+cos(t*1.047+i)*.972,.03+.31*sin(i*2.464),-4.406,1.726,i%2?'bbecff':'f8feff')
      }else this.garden(theme,t,h)
    }
  }
}
module.exports=World
