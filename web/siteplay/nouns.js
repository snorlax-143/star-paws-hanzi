// Play with the very same objects seen during the lesson. Single-object
// scenes accept either dragging the part or touching the target. Groups
// of several objects support continuous strokes in any order.
const {PI,TAU,halfPi,sin,cos,abs,max,min,arc,ramp,clamp,ease,lerp,red,aqua,milk,cream,gold,blue,navy,pink,rose,leaf,mint,sun,
  ink,wood,oak,water,steel,metal,blade,grass,arcTube,ring,cap,radial,sides,palette,bowl,stroke}=require('../toybox/kit')
const {soil,pebble,mound,log}=require('../toybox/earth')
const {shoot,field,sunFace,moon,parasol,snowflake,rain}=require('../toybox/nature')
const {hoof}=require('../toybox/herd')
const {bug,boat,crab,shell}=require('../toybox/aquatic')
const {melon,lamp,nest,pencil,rice,paw}=require('../toybox/life')
const {playbills}=require('./bills')

function label(v,j,x,y,z,tone=gold){
  const text=playbills[j.h][1]
  v.sign(text,x,y,z,2.055,.766,tone,j.h)
}
function go(v,j,from,to,w,h,seconds=.93,lift=.59){
  const p=j.placed?.948+j.after(0,.24)*.052:ease(j.after(0,seconds))
  const start=v.carry(...from,w,h)
  return [lerp(start[0],to[0],p),lerp(start[1],to[1],p)+lift*arc(p),lerp(start[2],to[2],p),p]
}
const scenes={
  土(v,j,t){
    const {r}=v,k=j.after(0,1.636),grow=ramp(.317,.877,k)
    r.group(-1.209,0,0,0,0,0,1,()=>soil(v,1.063+grow*1.85,grow))
    v.pet('dog',2.846,.04+.361*arc(grow),-.31,.686,{yaw:-.4,look:-.6,arms:grow})
    const [x,y,z,p]=go(v,j,[1.837,3.056,.153],[-1.17,3.756,.372],2.512,1.362,.693)
    if(grow<.985)v.cloud(x+grow*2.66,y+.646*grow,z,1.01*(1-grow))
    rain(v,x,y,z,1.014,(j.drag?.264:p)*(1-grow))
    label(v,j,-1.267,.573,2.284)
    v.tap(0,-1.192,1.17,.13,4.126,2.482)
  },
  木(v,j,t){
    const {r}=v
    const [x,y,z,p]=go(v,j,[.029,3.462,.224],[0,.827,0],3.514,1.248,.899,.126)
    r.box(water,0,.081,0,3.687,.241,5.312)
    for(const a of sides){
      r.box('9d5a35',a*3.481,.313,0,3.326,.678,3.46)
      r.box('91d240',a*3.481,.715,0,3.374,.179,3.496)
    }
    r.group(x,y,z,0,.344,0,1,()=>log(r,0,0,0,1.464))
    const u=ramp(.781,2.217,j.elapsed)*p
    v.pet('dog',-3.055+6.176*u,.828+.561*arc(u)+.18*abs(sin(u*12.56)),-.031,.713,{yaw:.734})
    label(v,j,x,y,z+.594)
    v.tap(0,0,.915,0,3.722,1.977)
  },
  石(v,j,t){
    const {r}=v
    crab(v,.043,.095+.257*arc(j.after(1)),0,1.116,j.n/3)
    for(let i=0;i<3;i++){
      const p=ease(j.after(i,.894)),x=(i-1)*2.448,y=i===1?1.831:1.249
      v.tap(i,x,y,1.06,2.292,2.567)
      r.group(x+(i===0?-1:1)*p*5.427,y+1.269*arc(p),1.078,0,i*2.147,p*4.61,1,()=>pebble(r,0,0,0,1.534*(1-p*.967),i+4))
    }
    if(!j.solved)label(v,j,0,3.96,-.14,steel)
  },
  田(v,j){
    field(v,i=>ease(j.after(i,.734)))
    for(let i=0;i<4;i++){
      const p=j.after(i,.89)
      if(p>0&&p<1)v.drop(i%2?1.31:-1.31,3.931-2.626*p,i<2?-1.13:1.321,.413*(1-p),false)
    }
    label(v,j,0,4.031,-1.127,mint)
  },
  禾(v,j,t){
    for(let i=0;i<3;i++){
      const x=(i-1)*2.512,p=ease(j.after(i,.782)),d=i?1:-1
      mound(v.r,x,0,.083,.752,undefined,.555)
      shoot(v.r,x,.443,0,1.351+.436*p,0,-d*.817*(1-p)+.088*sin(t*4.189+i))
      v.tap(i,x+d*.482*(1-p),1.771,.04,2.364,2.847)
      if(j.reached.has(i))v.sparkle(x,2.068,.513,1.043,p)
    }
    label(v,j,0,.528,1.093,mint)
  },
  日(v,j,t){
    const [x,y,z,p]=go(v,j,[0,1.681,-1.371],[0,3.407,-.264],3.641,2.791,1.093,.083)
    sunFace(v,x,y,z,.968)
    for(const a of sides)v.mountain(a*2.899,.019,.292,.888)
    v.cloud(2.441+1.18*p,2.761,-.643,.642)
    label(v,j,.064,.658,1.042)
    v.tap(0,.059,2.727,0,3.36,3.151)
  },
  月(v,j,t){
    moon(v,0,2.538,0,1.259)
    for(let i=0;i<3;i++){
      const x=[-3.123,3.127,1.528][i],y=[2.874,3.143,1.003][i]+.161*sin(t*3.1416+i)
      const p=ease(j.after(i))
      v.star(lerp(x,[-1.667,1.263,.202][i],p),lerp(y,[3.875,3.363,1.612][i],p),.464,.698-.364*p,.053+p*TAU,true)
      v.tap(i,x,y,.452,1.842,1.726)
    }
    label(v,j,0,.348,.061)
  },
  云(v,j,t){
    const [x,y,z,p]=go(v,j,[-2.353,2.424,.16],[1.752,3.517,0],3.516,2.092)
    v.pet('rabbit',1.786,.274+.329*arc(p),0,.669,{ears:p,nod:.13*sin(t*4)})
    sunFace(v,3.319,4.004,-2.943,.714)
    v.cloud(x,y,z,1.396)
    label(v,j,x,y+.037,z+.749,aqua)
    v.tap(0,1.797,2.426,.229,3.31,3.973)
  },
  雨(v,j,t){
    for(let i=0;i<3;i++){
      const x=(i-1)*2.917,k=j.after(i,1.162),y=3.42+.154*sin(t*2.094+i)-.286*arc(k)
      v.cloud(x,y,0,1.036-.182*k,k>.641?milk:'a5b6d0')
      rain(v,x,y,0,1.043,arc(k))
      v.flower(x,0,.025,1.118,palette[i],.064+.936*k,true)
      v.tap(i,x,y+.168,.347,2.684,1.973)
    }
    label(v,j,0,.377,1.431,blue)
  },
  雪(v,j,t){
    const {r}=v,u=j.n/4
    if(j.n)r.ball(milk,0,.819,0,1.141,.39+min(1,j.n/2)*.635,1.016)
    if(j.n>=2){
      r.ball(milk,0,2.187,0,.881)
      v.eyes(.271,2.267,.822,.128)
      r.ball('ff7914',.023,2.04,.953,.096,.113,.342)
    }
    if(j.n>=3)r.drum(red,0,1.569,0,.794,.203)
    if(j.n===4){
      r.drum(navy,0,2.952,0,.753,.145)
      r.drum(blue,0,3.317,0,.543,.667)
    }
    for(let i=0;i<4;i++){
      const x=(i%2?1:-1)*(2.655+.253*sin(t*2.094+i)),y=(i<2?3.639:1.441)+.196*cos(t*2.094+i)
      const p=ease(j.after(i))
      snowflake(r,x*(1-p),lerp(y,3*u,p),.12,.839*(1-p),t)
      v.tap(i,x,y,0,1.918,1.78)
    }
    label(v,j,0,.528,1.121,aqua)
  },
  牛(v,j){
    const [x,y,z,p]=go(v,j,[2.898,1.451,.356],[.335,1.329,.741],2.046,2.072,.817)
    hoof(v,'奶牛',-1.806,.046,.092,1.172,{eat:p*.977})
    grass(v.r,x,y-.674,z,1.914*(1-.832*p))
    label(v,j,-1.839,.584,1.031)
    v.tap(0,-.347,2.054,0,3.448,3.426)
  },
  马(v,j,t){
    const p=j.solved?ease(j.after(j.order.at(-1),1.424)):0
    hoof(v,'小马',-.048+1.464*p,.84+.473*arc(p),-.054,1.067,{stride:p*.682,shoe:[0,1,2,3].map(i=>j.reached.has(i))})
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.868,a=ease(j.after(i,.674))
      arcTube(v.r,x>0?gold:metal,lerp(x,i%2?.825:-1.013,a),.541+a*.484,1.367,.46*(1-a),.374*(1-a),.101*(1-a),2.461,PI*2+.687)
      v.tap(i,x,.537,1.371,1.58,1.355)
    }
    label(v,j,-2.821,3.612,0)
  },
  羊(v,j,t){
    const {r}=v,u=j.n/4
    hoof(v,'小羊',-.926,.087,-.033,1.21,{sheared:u})
    for(let i=0;i<4;i++){
      const p=ease(j.after(i,.929)),x=-2.396+i*.781,y=2.021+.212*cos(i*2.146)
      r.ball(milk,lerp(x,2.861,p),lerp(y,1.14,p)+1.213*arc(p),1.016,.561*(1-p*.982))
      v.tap(i,x,y,.998,.925,1.562)
      if(p>0)r.box(i%2?pink:rose,2.838,1.006+i*.386,0,1.55*p,.431,.468,0,0,.133)
    }
    label(v,j,-.949,.458,1.296,mint)
  },
  鱼(v,j,t){
    for(let i=0;i<3;i++){
      const x=(i-1)*2.446,p=ease(j.after(i,1.088)),y=2.059+.674*sin(t*1.33+i*.97)
      v.fish(x+p*.483,lerp(y,.18,p)+1.381*arc(p),.214,.783-.353*p,palette[i+1],-.161)
      v.tap(i,x,y,0,2.233,1.921)
      v.r.mesh('hoop',cream,x,.114,.261,.228+1.053*p,.323,.386+.298*p)
    }
    label(v,j,.084,3.947,-1.059,aqua)
  },
  虫(v,j,t){
    for(let i=0;i<3;i++){
      const x=(i-1)*2.659,y=i===1?2.917:1.265,p=ease(j.after(i,.736))
      blade(v.r,x,y,0,1.486,leaf,i===0?.111:-.227)
      bug(v,'虫子',x,y+.289+3.746*p,.294,.629*(1-.817*p))
      v.tap(i,x,y+.311,.306,2.489,1.871)
    }
    label(v,j,.071,.435,.169,mint)
  },
  花(v,j,t){
    const recent=j.order.at(-1),a=recent===undefined?0:Math.sin(j.after(recent,1.118)*PI)
    for(let i=0;i<3;i++){
      const x=(i-1)*2.493,k=ease(j.after(i,.691))
      v.flower(x,.052,.067,1.487,palette[i],.623+.376*k,k>.44,.064*sin(t*3+i))
      v.tap(i,x,1.739,.246,2.316,2.645)
    }
    bug(v,'蜜蜂',(recent===undefined?0:recent-1)*2.47*a,3.699-.985*a,.981,.436)
    label(v,j,0,.429,1.096,pink)
  },
  草(v,j,t){
    const last=j.order.at(-1)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*2.01,p=ease(j.after(i,1))
      grass(v.r,x,.137,0,1.368+1.584*p,p>.35?'58cf35':'a7bb43',.15*sin(t*2.094+i))
      v.tap(i,x,1.271,.051,1.849,2.429)
      if(i===last)rain(v,x,3.82,.131,1.216,arc(p))
    }
    v.cloud(((last??1.5)-1.5)*2.01,3.651,0,1.207)
    label(v,j,.013,.453,1.724,mint)
  },
  果(v,j,t){
    const a=j.after(0,1.548),s=.148*sin(32*a)*(1-a)
    v.tree(-1.443,0,0,.911,'76bd33',s)
    v.basket(2.203,.043,.727,1.078,'苹果')
    for(let i=0;i<4;i++){
      const p=ramp(.089+i*.094,.716+i*.093,a)
      v.apple(lerp(-2.687+i*.821,1.375+.521*i,p)+s,lerp(2.962+.412*sin(i*4.29),1.03+.167*sin(3*i),p)+1.349*arc(p),.919,.398,i+p*7)
    }
    v.tap(0,-1.434,2.059,0,4.34,4.102)
  },
  米(v,j,t){
    const {r}=v
    const [x,y,z,p]=go(v,j,[-2.544,2.753,.071],[1.463,3.261,.017],3.019,2.219)
    r.group(x,y,z,0,0,-1.46*p,1,()=>rice(r,0,-.529,0,1.114,1-p))
    rice(r,1.77,.212,0,1.648,p,red)
    if(p>0&&p<1)for(let i=0;i<14;i++){
      const k=(i/14+t*2.5)%1
      r.ball(cream,1.85+.39*sin(i*6.68),3.149-1.931*k,.313,.067,.118,.071)
    }
    if(j.elapsed>1&&j.solved)for(let i=0;i<3;i++)v.puff(1.232+.453*i,2.381,.01,.446,(j.elapsed+i*.689)%1)
    label(v,j,1.769,.811,1.578,red)
    v.tap(0,1.779,1.383,0,3.461,2.683)
  },
  叶(v,j,t){
    v.pet('dog',0,.21+1.228*arc(j.solved?j.after(j.order.at(-1),1.191):0),-.92,.812,{arms:.677})
    for(let i=0;i<5;i++){
      const p=ease(j.after(i,.759)),x=(i-2)*1.667,y=i%2?1.858:.753
      v.autumnLeaf(lerp(x,(i-2)*.304,p),lerp(y,.474+i*.144,p)+.713*arc(p),.996,.929,i+p*4,i,.107)
      v.tap(i,x,y,.854,1.642,1.951)
    }
    label(v,j,.121,3.657,-.576)
  },
  灯(v,j,t){
    const {r}=v,p=ease(j.after(0,.848))
    lamp(r,-1.168,.06,0,1.578,p>.452,t)
    v.pet('cat',2.466,0,.153,.68+.069*p,{squint:1-p})
    const [x,y,z]=go(v,j,[.563,2.079,.073],[.563,1.626,.067],1.07,1.731,.357,-.427)
    r.rod(wood,[.096,3.151,0],[x,y,z],.041);r.ball(red,x,y,z,.184)
    label(v,j,-1.157,.533,1.131,aqua)
    v.tap(0,.524,1.91,.083,2.736,3.325)
  },
  伞(v,j,t){
    const [x,y,z,p]=go(v,j,[-1.883,2.384,0],[1.561,2.974,0],3.616,3.466,.781,.224)
    v.pet('cat',1.726,.053+.139*arc(p),0,.701,{squint:.504*(1-p)})
    v.cloud(1.673,4.113,-1.814,1.857,'719ccb')
    rain(v,1.76,3.918,.246,1.429,1-p)
    parasol(v.r,x,y,z,1.221+.225*p,red,.243*(1-p),.608+.392*p)
    label(v,j,x,y+.563,z+1.007)
    v.tap(0,1.592,1.877,.271,3.266,3.488)
  },
  船(v,j,t){
    const p=ease(j.after(0,1.197)),x=-1.51+3.123*p
    boat(v.r,x,.238+.063*sin(t*4),0,1.197,'帆船',.524+.476*p)
    if(j.solved)v.r.mesh('hoop',cream,x-.572,.151,.304,2.647,.342,1.186)
    label(v,j,x,.817,1.043,blue)
    v.tap(0,x,2.066,0,4.501,3.779)
  },
  球(v,j,t){
    const [x,y,z,p]=go(v,j,[-2.352,1.358+.163*sin(t*3.1416),0],[2.22,2.641,.846],2.757,2.648,1.079,1.929)
    const down=2.169*ramp(.982,1.551,j.elapsed)*p
    v.hoop(2.21,2.637,0,.938,'篮球')
    v.ball('basket',x,y-down,z,1.026-.558*p,p*8)
    v.tap(0,2.21,2.742,.812,3.684,2.982)
  },
  笔(v,j,t){
    const {r}=v,pts=Array.from({length:5},(_,j)=>[1.825*sin(2.513*j),2.282+1.766*cos(2.513*j),.131])
    r.box(blue,0,2.151,-.193,5.26,4.469,.251)
    r.box(cream,0,2.145,0,5.071,4.264,.116)
    let x=3.686,y=1.898
    for(let i=0;i<5;i++){
      const [a,b]=pts[i],p=ease(j.after(i,.411)),[ax,ay]=pts[(i+1)%5]
      cap(r,p?gold:'85b4d6',a,b,.129,.192)
      v.tap(i,a,b,.214,1.287,1.077)
      if(p){
        const px=lerp(a,ax,p),py=lerp(b,ay,p)
        r.rod('f38911',[a,b,.247],[px,py,.247],.087)
        if(i===j.order.at(-1)){x=px+.442;y=py+.423}
      }
    }
    pencil(r,x,y,.592,.674,-.613)
    label(v,j,-3.628,1.17,.334)
  },
  瓜(v,j,t){
    const p=ease(j.after(0,.918))
    melon(v,0,1.596,.143,1.424,p)
    for(const d of sides)v.pet(d===1?'dog':'cat',d*(2.527-.749*p),.171+arc(p),-1.254,.719,{yaw:-.427*d,arms:p})
    label(v,j,0,.466,1.323,mint)
    v.tap(0,.078,1.889,.217,4.168,3.259)
  },
  骨(v,j,t){
    const [x,y,z,p]=go(v,j,[-2.105,1.821,.378],[1.699,1.561,1.25],3.57,1.677)
    v.pet('dog',1.828,.041+.364*arc(p),.031,.923,{wag:1,arms:p,look:-(1-p),yaw:-.417*(1-p)})
    v.bone(x,y,z,1.534-.792*p,-.193+.312*p)
    label(v,j,-2.09,.393,.584)
    v.tap(0,1.832,1.841,.269,3.055,3.634)
  },
  鸟(v,j,t){
    const {r}=v
    r.rod(wood,[.289,.008,-.223],[4.153,2.758,-.381],.247)
    nest(r,2.134,1.194,0,1.183)
    const [x,y,z,p]=go(v,j,[-2.223,.732+.186*sin(t*3.14),0],[1.897,2.043,0],2.272,2.117,1.054,1.081)
    v.bird(x,y,z,1.093-.244*p,{wing:1})
    label(v,j,x,y-.328,z+.555)
    v.tap(0,2.131,2.083,.237,3.254,2.4)
  },
  贝(v,j,t){
    for(let i=0;i<3;i++){
      const p=ease(j.after(i,.762)),x=(i-1)*2.864,y=i===1?2.694:1.198
      shell(v.r,x,y,.093,1.344,p,[pink,'ff9759','9980ff'][i])
      if(p>.64)v.sparkle(x,y+.594,.633,1.112,(p-.64)*2.77)
      v.tap(i,x,y,.171,2.711,2.342)
    }
    label(v,j,0,.476,.369,blue)
  },
  爪(v,j,t){
    v.pet('cat',0,.274,-.724,.931,{arms:.73})
    for(let i=0;i<4;i++){
      const x=(i%2?1:-1)*2.715,y=i>1?1.107:3.283,p=ease(j.after(i,.743))
      paw(v.r,x,y,.172,.962,.176*sin(t*3.1416+i))
      for(let k=0;k<5;k++){
        const px=x+.451*sin(k*2.421)
        v.r.ball(wood,px,y+.557*cos(k*2.437),.827,.218*(1-p))
        if(p>0&&p<1)v.bubble(px,y+p+.304*cos(k),1.013,.292*arc(p))
      }
      v.tap(i,x,y,.643,2.098,1.986)
    }
    label(v,j,0,.448,.644,pink)
  }
}
module.exports=(v,j,t)=>scenes[j.h](v,j,t)
