const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {toyBlock}=require('./festival')
const {turtle}=require('./aquatic')
const {bike}=require('./workshop')
const {signal}=require('./outdoors')
const {animal}=require('./wild')
const {hoof}=require('./herd')
function medal(r,x,y,z,s,n,q){
  const c=[gold,'bacce7','d46f29'][n],edge=[sun,'f1f7fc','ffa351'][n]
  r.group(x,y,z,0,.312*sin(q),.071*sin(2*q),s,()=>{
    for(const d of sides){
      beam(r,d===1?red:blue,[d*.773,1.494,-.016],[0,-.074],.322,.147)
      beam(r,cream,[d*.769,1.48,.061],[0,-.092],.065,.044)
    }
    cap(r,c,0,-.521,.073,.942,.283)
    ring(r,edge,0,-.521,.232,.811,.051)
    r.label(String(n+1),0,-.494,.279,.896,1.157,n===1?navy:wood)
  })
}
function trophy(v,x,y,z,s){
  const {r}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(navy,0,.241,0,1.942,.469,1.339)
    r.box(gold,0,.239,.691,1.146,.326,.057)
    r.drum(oak,0,.776,0,.218,.886)
    r.drum(gold,0,.572,0,.547,.163)
    r.ball(gold,0,1.819,0,1.062,.954,1.056)
    r.drum(gold,0,2.213,0,1.051,.724)
    r.drum(sun,0,2.565,0,1.148,.147)
    r.drum(oak,0,2.641,0,1.037,.033)
    for(const d of sides)ring(r,gold,1.128*d,2.028,0,.477,.147)
    v.star(0,1.938,1.091,.472,-.106,false,cream)
  })
}
function bar(r,x,y,z,s){
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(metal,0,0,0,.108,4.531,0,0,halfPi)
    for(const d of sides)for(let j=0;j<2;j++)r.drum(j?blue:navy,d*(1.579+j*.361),0,0,.649-.156*j,.354,0,0,halfPi)
  })
}
function track(r,finish=false){
  r.box('d26b56',0,.028,0,16,.078,6.481)
  for(const z of [-2.841,-1.038,.723,2.531])r.box(milk,0,.081,z,14,.022,.113)
  if(finish){
    for(const a of sides)r.drum(steel,2.014,1.817,2.413*a,.083,3.627)
    for(let j=0;j<10;j++)for(let k=0;k<2;k++)r.box((k+j)%2?ink:cream,2.015,.119-.029*k,2.15-.474*j,.41,.033,.465)
    for(let j=0;j<10;j++)for(let k=0;k<2;k++)r.box((k+j)%2?ink:cream,2.012,3.444+.191*k,2.124-.469*j,.403,.194,.454)
  }
}
function swing(v,x,y,z,s,q){
  const {r}=v
  r.group(x,y,z,0,.481,0,s,()=>{
    for(const d of sides)for(const e of sides)r.rod(oak,[d*2.037,4.207,0],[d*2.436,0,e*1.269],.153)
    r.rod(wood,[-2.417,4.197,0],[2.419,4.203,0],.153)
    r.group(0,4.161,0,-.675*cos(2*q),0,0,1,()=>{
      for(const d of sides)r.rod(gold,[1.108*d,0,0],[1.104*d,-3.154,0],.071)
      r.box(blue,0,-3.114,0,2.485,.267,1.084)
      r.group(0,-3.666,0,.325*cos(q*2),0,0,.768,()=>v.person(0,0,0,1,false,{sit:1,joy:.98,hands:.323,braids:true}))
    })
  })
}
function post(v,x,y,z,s,q){
  const {r}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(red,0,.241,0,2.804,.461)
    r.drum(gold,0,.451,0,2.856,.121)
    r.drum(metal,0,1.953,0,.314,3.359)
    cone(r,rose,0,3.923,0,2.903,.709)
    r.drum(sun,0,3.356,0,2.928,.341)
    v.star(0,4.579,0,.361,.193,true)
    radial(3,(a,b,i,h)=>{
      r.group(a*1.884,.562+.367*abs(sin(q*3+i)),b*1.518,0,h,0,1,()=>{
        r.drum(oak,0,1.244,0,.061,3.021)
        hoof(v,['小马','独角兽','斑马'][i],0,0,0,.657,{yaw:.351})
      })
    },q)
  })
}
function register({model,action,idea}){
  exhibit(model,'stadium','颁奖绶带与奖牌','金牌 银牌 铜牌',(v,w,t,q)=>{
    medal(v.r,0,0,0,1.261,['金牌','银牌','铜牌'].indexOf(w),q)
    v.sparkle(.791,-.193,.55,.557,t%1)
  },1,{turn:.131})
  exhibit(model,'stadium','有双耳的冠军奖杯','奖杯',(v,w,t,q)=>{
    trophy(v,0,-1.664,0,1.245)
    v.confetti(0,1.514,.526,2.04,(t/3)%1)
  })
  idea('stadium','冠军的位置与奖牌顺序','名次 第一名',(v,t,q,w)=>{
    v.podium(['3','1','2'])
    if(w==='第一名'){
      hoof(v,'小马',0,1.492+.191*abs(sin(q*2)),0,.842)
      v.confetti(0,3.441,1.311,2.906,(t/3)%1)
    }else [2,0,1].forEach((n,i)=>medal(v.r,(i-1)*2.451,[2.317,2.983,2.541][i],0,1.013,n,q))
  })
  model('stadium','跑道、白线和运动员','操场',(v,t,q)=>{
    track(v.r)
    for(const d of sides)v.person(2.92*cos(q+d*.797),.063,d*1.291,.694,false,{walk:sin(8*q),yaw:sin(q+d*.797)>0?-1.052:1.052,tee:d<0?gold:mint})
  })
  action('stadium','沿跑道前进、追赶与冲线','比赛 跑步 快跑 领先 跑得快 终点',(v,t,q,w)=>{
    const {r}=v,solo=['跑步','快跑'].includes(w),fast=w==='快跑'
    r.group(0,0,0,0,w==='终点'?-.563:-.113,0,1,()=>{
      track(r,w==='终点'||fast)
      for(let i=0;i<(solo?1:2);i++){
        const p=(t*(fast?2:1))/6,k=p%1,speed=solo?fast?11:7:i?5:8
        const progress=w==='终点'||solo?k:i?k**1.277:1-(1-k)**1.417
        const x=-4.539+9.149*progress,step=q*speed
        v.person(x,.079+.137*abs(sin(step)),solo?0:i?-1.119:1.002,solo?.947:.761,false,{walk:1.116*sin(step),yaw:1.211,roll:-.116,tee:i?red:blue,braids:i===1})
        if(fast)v.puff(x-.493,.263,.147,.946,(t*4)%1)
      }
    })
  })
  action('stadium','跳起时绳子从脚下穿过','跳绳',(v,t,q)=>{
    const {r}=v,a=q*4,h=max(0,-sin(a))**2*.548
    v.person(0,h,.008,.914,false,{hands:.319,walk:.083,joy:.91,braids:true})
    const pts=[]
    for(let j=0;j<=30;j++){
      const p=PI*j/30
      pts.push([1.084*cos(p)+.64*sin(2*p),1.054+h+sin(p)*sin(a)*(sin(a)>0?3.273:1.412),.28+1.817*sin(p)*cos(a)])
    }
    r.rope(rose,pts,.057)
  })
  action('stadium','向上伸展手臂','运动 体育',(v,t,q,w)=>{
    for(let j=-1;j<=1;j++){
      if(j&&w!=='体育')continue
      const h=.5+.5*cos(q*3)
      v.person(2.576*j,.073+.266*bow(h),-.611*abs(j),j?.793:.934,false,{hands:.183+1.971*h,tee:[mint,rose,gold][j+1],braids:!j,roll:.11*sin(q*3)})
    }
  })
  action('stadium','拍球弹起','打球',(v,t,q)=>{
    const k=abs(sin(q*4))
    v.person(-.684,.082,0,.966,false,{yaw:.293,right:.561*k})
    v.ball('basket',.829,.638+.771*k,.422,.519,2*q)
  })
  action('stadium','举起杠铃或小哑铃','举重 健身 高而且壮',(v,t,q,w)=>{
    const {r}=v,p=wave(t,.311,2.054,4.618,5.917),big=w==='高而且壮'
    r.group(0,.012,0,0,0,0,big?1.329:1,()=>{
      v.person(0,0,0,.927,true,{hands:.113+p*2.048,glasses:false,tee:mint,joy:p})
      if(w==='举重'){
        bar(r,0,1.432+1.532*p,1.367,1.246)
      }else{
        for(const d of sides){
          const a=.491+2.048*p
          bar(r,d*(.517+.764*sin(a)),1.873-.766*cos(a),.322,.401)
        }
      }
    },1,1)
  })
  action('park','双臂抱起小狗','力量',(v,t,q)=>{
    const k=wave(t)
    v.person(0,.137,-.682,1.037,false,{sit:1-k,braids:true,hands:.116+.393*k})
    v.pet('dog',0,.134+1.077*k,1.134,.621,{tilt:.224*sin(q*2),wag:k})
  })
  model('park','摆动的秋千','秋千',(v,t,q)=>swing(v,0,0,0,.968,q))
  model('park','木马绕着立柱转','旋转木马',(v,t,q)=>post(v,0,.024,0,.957,q))
  model('stadium','带轮子的滑板','滑板',(v,t,q)=>{
    const {r}=v
    r.group(1.549*sin(q),1.421+1.28*abs(sin(q*2)),0,.819,.066,.364*cos(q*2),1,()=>{
      r.box('04bda9',0,0,0,4.461,.233,1.451)
      for(const d of sides){
        r.box(mint,d*2.146,.168,0,.811,.224,1.384,0,0,.393*d)
        for(const a of sides)cap(r,navy,d*1.391,-.384,.583*a,.318,.293)
        r.mesh('star',sun,d*.922,.146,0,.594,.599,.103,-halfPi)
      }
    })
  })
  action('stadium','保龄球击倒球瓶','保龄球',(v,t,q)=>{
    const {r}=v,k=wave(t,.137,3.297,4.602,5.971)
    r.box(oak,0,.177,0,9.657,.319,3.261)
    r.group(-3.691+6.033*k,1.174,.233,0,0,-k*7.52,1,()=>{
      r.ball('5929a3',0,0,0,.836)
      for(const a of sides)cap(r,ink,.183*a,.269,.769,.116)
      cap(r,ink,.004,-.061,.826,.146)
    })
    for(let i=0;i<6;i++){
      const x=1.021+.921*(i<1?0:i<3?1:2),z=[0,-.492,.492,-.976,0,.976][i]
      const f=ramp(.624+.046*i,.766+.042*i,k)
      r.group(x+.464*f,.341+.311*f,z*(1+.781*f),.227*i*f,0,-1.411*f,.852,()=>{
        r.ball(cream,0,.791,0,.487,.849,.494)
        r.drum(cream,0,1.681,0,.234,.953)
        for(const d of sides)r.drum(red,0,1.786+.116*d,0,.246,.124)
        r.ball(cream,0,2.224,0,.294,.333,.299)
      })
    }
  })
  action('road','行走与斑马线','走路 行人',(v,t,q,w)=>{
    if(w==='行人'){
      signal(v.r,2.714,0,-1.432,1.064,2)
      for(let j=-4;j<=4;j++)v.r.box(cream,j*1.057,.085,.36,.531,.054,3.29)
    }
    const k=wave(t,.03,3.74,4.196,5.998)
    v.person(-3.183+5.164*k,.13+.053*abs(sin(q*6)),.378,.976,false,{yaw:1.019,walk:.724*sin(6*q)})
  })
  action('park','小乌龟一步一步移动','慢慢走',(v,t,q)=>turtle(v,-1.489+2.955*wave(t,.023,4.257,4.559,5.971),.141,0,1.427))
  action('stadium','小猴子向前翻滚','翻跟头',(v,t,q)=>{
    const {r}=v,k=wave(t,.496,3.337,4.178,5.946)
    r.group(-2.713+5.477*k,1.588+1.032*sin(k*PI),0,0,0,-k*TAU,1,()=>animal(v,'猴子',0,-1.448,0,.924))
  })
  action('road','踩踏板骑车','骑车',(v,t,q)=>{
    const x=1.753*sin(q)
    v.person(x-.358,1.056,-.11,.792,false,{yaw:1.199,walk:sin(q*6),roll:-.091})
    bike(v,x,.128,0,1.128,false,-q*4)
  })
  action('stadium','接住抛起的彩球','杂耍',(v,t,q)=>{
    v.person(0,.035,0,.713,false,{hands:.443,tee:rose,tilt:.097*sin(q*2)})
    for(let j=0;j<4;j++){
      const u=(t*.5+.25*j)%1
      v.r.ball(palette[j],2.199*cos(TAU*u),1.282+2.856*abs(sin(TAU*u)),.933,.326)
    }
  })
  model('pond','鱼线和钓竿','钓竿',(v,t,q)=>{
    const {r}=v,k=wave(t),h=2.656+.916*k
    r.rod(wood,[-2.986,.819,0],[1.749,h,0],.092)
    r.rod(navy,[-3.473,.544,0],[-1.744,1.314+.21*k,0],.163)
    cap(r,metal,-1.811,.949+.206*k,.13,.337)
    r.rod(cream,[1.731,h,0],[1.691,.247+1.294*k,.294],.026)
    v.fish(1.981,.263+1.282*k,.328,1.08,'ee762c',.151)
  })
  idea('room','积木搭得更高','更高',(v,t,q)=>{
    for(const d of sides)for(let j=0;j<(d<0?2:4);j++){
      const k=j<=1?1:wave(t,.611+(j-2)*.672,1.291+(j-2)*.778,4.814,5.978)
      if(k>.02)toyBlock(v.r,d*1.619,.548+j*1.053+.601*(1-k),0,1.017*k,palette[j])
    }
  })
  idea('park','按下三角形开始表演','开始',(v,t,q)=>{
    const k=wave(t)
    cap(v.r,blue,-2.366,2.043,.067-.313*k,1.222,.514)
    v.r.mesh('cone',cream,-2.298,2.066,.399-.312*k,.661,.549,.138,0,0,-halfPi)
    v.bot(1.486,.937*abs(sin(q*3))*k,0,1.01,{arms:k*1.16,happy:!!k})
    v.hand(-1.318,1.045,.841,.851,.615,-1,.314)
  })
}
module.exports=Object.assign(register,{bar,medal,trophy,track,swing})
