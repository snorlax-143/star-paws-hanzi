const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {candle}=require('./furniture')
const {book}=require('./school')
function cake(v,x,y,z,s,q,n=5){
  const {r}=v
  r.group(x,y,z,0,.173*sin(q),0,s,()=>{
    r.drum(metal,0,.117,0,1.876,.172)
    r.drum(cream,0,.881,0,1.694,1.461)
    r.drum(rose,0,.641,0,1.711,.192)
    r.drum(pink,0,1.491,0,1.728,.339)
    radial(20,(u,w,i)=>r.ball(i%2?cream:pink,1.511*u,1.589,1.52*w,.239))
    radial(9,(u,w)=>r.mesh('drop',red,1.282*u,1.847,1.274*w,.213,.236,.214))
    for(let i=0;i<n;i++)candle(v,(i-(n-1)/2)*.368,1.596,0,.413,q+i,.858+.117*sin(q*5+i))
    face(v,0,1.211,1.697,.735)
  })
}
function lantern(r,x,y,z,s,q){
  r.group(x,y,z,0,0,.152*sin(q),s,()=>{
    r.rod(gold,[0,.764,0],[0,2.386,0],.048)
    r.ball('d71c2e',0,0,0,1.021,.912,.951)
    radial(13,(u,v,i,a)=>r.ball(i%2?'f52034':'ef3d26',u*.863,0,v*.859,.197,.813,.276,0,a))
    for(const d of sides)r.drum(gold,0,.839*d,0,.532,.197)
    r.ball(sun,0,-1.047,0,.146)
    for(let j=-2;j<=2;j++)r.rod(gold,[j*.045,-1.107,0],[j*.112,-1.636,.109],.052)
  })
}
function firework(v,x,y,z,s,q,c){
  const {r}=v,k=q%1
  if(k<.271){
    for(let i=0;i<6;i++)r.ball(i?gold:sun,x,y*k/.271-.121*i,z,.119-i*.014)
    return
  }
  const p=(k-.271)/.729
  radial(18,(u,w,i)=>{
    const length=i%2?.727:1
    const pos=h=>[x+s*u*h*length,y+s*(w*length*h-.408*h*h),z+.813*sin(i*21.71)*h]
    const h=1-(1-p)**2
    r.rod(i%2?sun:c,pos(max(0,h-.131)),pos(h),.073*(1-p)+.012)
    if(i%2===0)v.gleam(...pos(h),.217*(1-p)+.012,c,i+q)
  })
}
function piano(r,x,y,z,s,q){
  r.group(x,y,z,0,-.168,0,s,()=>{
    r.box(navy,0,0,0,3.621,1.987,1.266)
    r.box(ink,0,.931,0,3.941,.246,1.368)
    r.box(ink,0,-.256,.852,3.74,.316,.978)
    for(const d of sides){
      r.box(navy,1.579*d,-.985,.45,.238,1.347,.712)
      r.box(gold,d*.184,-1.148,.48,.172,.119,.692)
    }
    r.group(0,-.046,.95,.345,0,0,1,()=>{
      for(let i=0;i<14;i++){
        const x=(i-6.5)*.245
        r.box(i===Math.floor(q*14/TAU)?gold:milk,x,0,0,.226,.189,.844)
        if(![2,6].includes(i%7))r.box(ink,x+.123,.141,-.178,.141,.146,.534)
      }
    })
  })
}
function strings(r,x,y,z,s,q,violin=false){
  r.group(x,y,z,0,.132,-.749+.081*sin(q*2),s,()=>{
    const c=violin?'ac4d1b':'f6a339'
    r.ball(c,0,-.938,0,.817,.748,.298)
    r.ball(c,0,-.346,0,.654,.687,.286)
    cap(r,wood,0,-.528,.264,.328)
    cap(r,ink,0,-.528,.318,.239)
    r.box(cocoa,0,.624,.051,.322,1.683,.207)
    r.box(wood,0,1.662,.106,.431,.671,.231)
    r.box(navy,0,-1.104,.291,.667,.135,.111)
    for(let j=0;j<7;j++)r.box(metal,0,.041+j*.213,.162,.35,.032,.053)
    for(const d of sides)for(let i=0;i<3;i++){
      r.ball(cream,d*.286,1.431+i*.207,.121,.089)
      r.rod(milk,[d*(.022+.042*i),-1.124,.381],[d*(.026+.047*i),1.86,.238],.012)
    }
  })
}
function score(v,x,y,z,s,q){
  const {r}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(cream,0,0,0,3.68,2.263,.094)
    for(const d of sides){
      for(let j=-2;j<=2;j++)r.box(steel,0,.526*d+.124*j,.066,3.411,.023,.028)
      for(let i=-3;i<=3;i++)v.note(i*.477,.526*d+.103*sin(i*2.01+d),.077,.536,i===Math.floor(q*7/TAU)-3?red:ink)
    }
  })
}
function toyBlock(r,x,y,z,s,c=red){
  r.box(c,x,y,z,s,s,s)
  cap(r,cream,x,y,z+.493*s,.361*s,.046*s)
  r.mesh('star',c,x,y,z+.542*s,.299*s,.298*s,.03*s)
}
function doll(v,x,y,z,s,c,q,top=0){
  const {r}=v
  r.group(x,y,z,0,0,.069*sin(q),s,()=>{
    r.ball(c,0,.956,0,.998,.967,.938)
    r.drum(gold,0,.991,0,1.011,.111)
    r.mesh('heart',cream,0,.958,.907,.376,.396,.158)
    r.group(0,top,0,0,0,0,1,()=>{
      r.ball(c,0,2.019,0,.829,.853,.716)
      r.ball(peach,0,2.111,.342,.674,.648,.473)
      for(const d of sides)r.ball(wood,.257*d,2.538,.618,.349,.186,.103,0,0,-.44*d)
      face(v,0,2.123,.832,.789)
      for(const d of sides)r.ball(gold,.17*d,1.569,.768,.209,.141,.134,0,0,d*.378)
    })
  })
}
function register({model,action,idea}){
  model('room','蛋糕和生日蜡烛','生日 几岁',(v,t,q,w)=>{
    cake(v,0,.142,0,1.318,q)
    if(w==='几岁')for(let i=0;i<5;i++)if(t>.526*i+.7)v.sign(String(i+1),i*.956-1.908,4.423,0,.727,.742,gold)
    v.confetti(0,3.942,1.374,2.464,(t/3)%1)
  })
  model('night','红灯笼与红包','过节 过年',(v,t,q,w)=>{
    for(const d of sides)lantern(v.r,d*2.323,2.763,0,1.368,q+d)
    if(w==='过年'){
      const {r}=v
      r.box(red,0,1.799+.193*sin(q),.677,1.799,2.417,.193)
      cap(r,gold,0,1.934+.195*sin(q),.819,.496)
      r.label('福',0,1.937+.195*sin(q),.878,.772,.796,red)
    }else v.pet('cat',0,0,0,.866,{arms:.627+.317*sin(q*2)})
  })
  model('night','空中绽放的礼花','烟花 焰火',(v,t,q)=>{
    for(let i=-1;i<=1;i++)firework(v,i*2.677,i?2.469:3.16,0,i?1.743:2.137,1+q/PI+i*.318,[gold,pink,aqua][i+1])
  })
  exhibit(model,'room','木吉他的琴弦和共鸣箱','吉他',(v,w,t,q)=>strings(v.r,0,0,0,1.169,q))
  exhibit(model,'room','黑白琴键和踏板','钢琴',(v,w,t,q)=>{
    piano(v.r,0,.176,0,1.219,q)
    v.music(-1.415,1.062,.717,t*.513,1,.636)
  },1,{turn:.228,bob:.021})
  exhibit(model,'room','笛身与指孔','笛子',({r},w,t,q)=>{
    r.group(0,0,0,0,.247,.412,1,()=>{
      r.drum(oak,0,0,0,.177,4.492,0,0,halfPi)
      for(const d of sides)r.drum(wood,d*1.999,0,0,.194,.138,0,0,halfPi)
      for(let j=0;j<=6;j++)cap(r,ink,j?-.673+j*.328:-1.485,0,.178,.079,.024)
      r.rod(red,[1.682,0,.158],[1.934,-.838,.201],.051)
      r.ball(gold,1.922,-.864,.207,.163)
    })
  },1.242)
  exhibit(model,'room','萨克斯号的弯管和喇叭口','萨克斯',({r},w,t,q)=>{
    arcTube(r,gold,0,-.711,0,.707,.751,.209,PI,TAU)
    r.rod(gold,[-.711,1.142,0],[-.713,-.721,0],.195)
    arcTube(r,gold,-1.134,1.083,0,.423,.417,.131,0,2.538)
    r.rod(ink,[-1.464,1.348,0],[-1.721,1.226,0],.121)
    for(let i=0;i<5;i++)cap(r,cream,-.414,.841-i*.292,.154,.112)
    r.group(.846,.038,0,.36,.102,-.297,1,()=>{
      cone(r,'f5a317',0,0,0,.637,.984,.637,true)
      r.drum(gold,0,.929,0,.689,.091)
      r.drum(wood,0,.981,0,.562,.034)
    })
  },1.128)
  exhibit(model,'room','乐谱上的五线和音符','乐谱',(v,w,t,q)=>score(v,0,0,0,1.371,q))
  exhibit(model,'room','小铃铛与铃舌','铃铛',(v,w,t,q)=>{
    v.bell(0,0,0,2.487,gold)
    for(const d of sides)v.note(1.492*d,.249+.574*sin(2*q+d),0,.97,red,.191*d)
  })
  action('room','头戴耳机跟着节拍拍手','听歌',(v,t,q)=>{
    const {r}=v,k=.076*sin(4*q)
    v.person(0,.069,0,.997,false,{hands:.539+.364*sin(q*4),tilt:k,cap:false,joy:.953})
    arcTube(r,navy,0,2.851,0,1.322,1.271,.117,0,PI)
    for(const d of sides){
      r.ball(blue,1.219*d,2.821,0,.321,.511,.526)
      r.ball(mint,1.347*d,2.827,.164,.234,.439,.403)
      v.music(d*1.266,2.241,.622,t*.522,d,.944)
    }
  })
  action('stadium','节拍、舞步与小提琴演奏','音乐 跳舞 才艺',(v,t,q,w)=>{
    const violin=w==='才艺'
    if(violin){
      v.person(-.184,0,-.48,.971,false,{cap:false,braids:true,left:.488,right:.634,tilt:-.192})
      strings(v.r,.626,2.117,.696,.614,q,true)
      v.r.rod(wood,[-1.512+.222*sin(4*q),2.949,.976],[1.147+.272*sin(4*q),1.347,.991],.051)
    }else{
      const a=sin(q*4)
      v.person(.639*sin(q*2),.329*abs(a),0,.921,false,{hands:.77,right:.74*a,left:-.626*a,yaw:.537*sin(q*2),roll:.158*a,braids:true,joy:.971,tee:rose,walk:a})
    }
    for(const d of sides)v.music(d*1.184,1.581,0,t*.469,d,.961)
  })
  model('room','上下收放的悠悠球','悠悠球',(v,t,q)=>{
    const {r}=v,k=.647+2.561*abs(cos(q*2))
    v.hand(0,4.145,0,.643,PI,-1,.947)
    r.rod(ink,[0,3.952,.324],[0,k,.166],.023)
    for(const d of sides)cap(r,blue,0,k,.426*d,.774,.469)
    r.mesh('star',sun,0,k,.689,.58,.576,.097,0,0,8*q)
  })
  model('room','俄罗斯套娃逐个出现','套娃',(v,t,q)=>{
    const k=wave(t,.413,2.821,4.437,5.947)
    for(let i=0;i<3;i++)doll(v,(-2.285+i*2.415)*k,.076,-.386*i,i?(.911-.104*i)*(.018+.982*k):1.281,[rose,mint,blue][i],q+i,i?0:.694*bow(k))
  })
  model('room','积木搭起拱门','玩具 积木',(v,t,q,w)=>{
    const {r}=v
    for(const d of sides)for(let j=0;j<2;j++)toyBlock(r,d*1.462,.697+1.315*j,0,1.279,palette[j+2+(d+1)])
    const a=wave(t)
    r.box(gold,.68*(1-a),3.899-.741*a,0,4.814,.774,1.257,0,0,.261*(1-a))
    if(w==='玩具')v.pet('cat',0,.073,.273,.656,{tilt:.171*sin(q)})
  })
  action('room','车轮对准车轴装好','拼装',(v,t,q)=>{
    const k=wave(t)
    v.car(-.487,.023,0,1.061,{missing:true,yaw:-.223,spin:0})
    v.wheel(3.462-2.564*k,2.397-1.611*k,1.799-.18*k,1.01,q)
    if(k>.951)v.sparkle(.871,.734,1.927,1.217,(t-1.886)%1)
  })
  exhibit(model,'room','棋盘交点与棋子','棋子',({r},w,t,q)=>{
    r.group(0,0,0,1.013,.081,0,1,()=>{
      r.box(oak,0,0,0,3.552,.226,3.556)
      for(let i=-3;i<=3;i++){
        r.box(wood,i*.5,.117,0,.027,.049,3)
        r.box(wood,0,.119,i*.5,3,.044,.027)
      }
      for(let j=0;j<9;j++){
        if(j<=7||t>1.2)r.ball(j%2?milk:ink,(j%3-1)*.501,.214+(j===8?.832*(1-wave(t)):0),(Math.floor(j/3)-1)*.497,.231,.114,.231)
      }
    })
  },1.126,{turn:.116})
  exhibit(model,'room','门票的虚线和票根','门票',({r},w,t,q)=>{
    r.box(gold,0,0,0,3.657,1.721,.221)
    r.box(rose,-.442,0,.118,2.368,1.446,.069)
    r.mesh('star',sun,-.537,0,.176,.681,.684,.091)
    for(let i=-3;i<=3;i++)r.box(navy,.993,i*.215,.144,.057,.115,.061)
    for(let j=0;j<5;j++)r.box(navy,1.191+j*.106,0,.154,.067,.896,.047)
  },1.297,{roll:.27})
  model('night','魔杖顶端洒下星光','魔法棒',(v,t,q)=>{
    const {r}=v,k=.383+.609*sin(2*q)
    r.group(-.64,1.118,0,0,0,-k,1,()=>{
      r.rod('a27cfc',[0,-.766,0],[0,2.264,0],.126)
      v.star(0,2.361,0,.958,q,true)
      v.sparkle(0,2.361,0,1.169,(t*.929)%1,13)
    })
    for(let j=0;j<6;j++)v.star(1.061+2.38*((t/2+j*.443)%1),1.69+1.409*sin(q+j),0,.191,q)
  })
  model('park','躲在蘑菇下的小精灵','小精灵',(v,t,q)=>{
    const {r}=v,p=wave(t)
    r.drum(cream,-1,1.407,0,.914,2.773)
    r.ball(red,-1,2.737,0,2.489,1.221,1.813)
    for(let i=-2;i<=2;i++)r.ball(cream,-.991+.913*i,3.231-.106*i*i,1.597-.156*i*i,.264,.217,.18)
    const x=-1+3.079*p
    for(const a of sides)r.ball(aqua,x+a*.612,1.007+1.047*p,.024,.334,.757,.168,0,.431*sin(q*6),-a*.787)
    v.person(x,.02+1.046*p,.336,.546,false,{braids:true,tee:mint,hands:.831})
    v.star(x,2.133+1.132*p,.561,.264,q)
  })
}
module.exports=Object.assign(register,{toyBlock,score,cake,lantern,firework,piano,strings,doll})
