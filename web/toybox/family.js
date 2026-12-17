const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {hat}=require('./wardrobe')
const {backpack,book}=require('./school')
const {animal}=require('./wild')
const {landmark}=require('./town')
const {scope,footprint}=require('./body')
const {wrench,truck}=require('./workshop')
const {lantern}=require('./festival')
const {chair}=require('./furniture')
const {shoot}=require('./nature')
const {signal}=require('./outdoors')
const girl={tee:rose,braids:true,glasses:false}
const dad={tee:blue,glasses:false}
const mom={...girl,tee:'ea5f96'}
const grandpa={tee:mint,beard:true,glasses:true,hair:'909caf'}
const granny={...girl,tee:'a450ca',hair:'c4cada',glasses:true,bun:true}
function baby(v,x,y,z,s,q,c=mint){
  const {r}=v
  r.group(x,y,z,0,.188,0,s,()=>{
    r.ball(c,0,.669,0,.643,.661,.529)
    for(const a of sides){
      r.ball(cream,.448*a,.213,.196,.283,.266,.435)
      r.ball(peach,.467*a,.215,.578,.249,.224,.206)
      r.rod(peach,[a*.434,.769,0],[a*.763,.626+.21*sin(4*q+a),.263],.168)
    }
    r.ball(peach,0,1.789,0,.996,.943,.937)
    for(const a of sides){
      r.ball(peach,.925*a,1.706,0,.169,.216,.187)
      r.ball('ff8569',.592*a,1.629,.738,.139,.071,.057)
    }
    arcTube(r,cocoa,0,2.607,.285,.22,.22,.081,-.16,PI*1.32)
    v.eyes(.357,1.887,.87,.213)
    v.mouth(0,1.511,.903,.797,.463+.228*sin(q*4))
  })
}
function lens(r,x,y,z,s,a=.673){
  r.group(x,y,z,0,0,a,s,()=>{
    ring(r,navy,0,0,0,.689,.092)
    arcTube(r,water,0,0,0,.581,.581,.049,.586,2.177)
    r.rod(wood,[0,-.716,0],[0,-1.65,0],.127)
  })
}
function bus(v,x,y,z,s,open=0){
  const {r,t}=v
  r.group(x,y,z,0,.071,0,s,()=>{
    r.box(gold,0,1.456,0,5.524,2.34,1.961)
    r.box(milk,0,2.607,0,5.218,.176,1.866)
    for(const a of sides)v.wheel(1.861*a,.516,.902,.731,-t*4)
    for(let i=0;i<5;i++)r.box(aqua,-2.166+.849*i,1.965,.981,.694,.921,.131)
    r.box(navy,1.111,1.426,.977,1.131,2.014,.207)
    for(const a of sides)r.box(metal,1.117+a*(.261+.489*open),1.426,1.121,.532,1.993,.093)
    r.box(aqua,2.083,1.856,.991,.811,1.098,.11)
    v.sign('公交',-.838,1.12,1.083,1.316,.579,cream)
  })
}
function helmet(r,x,y,z,s,c){
  r.group(x,y,z,0,.02,0,s,()=>{
    r.ball(c,0,.064,0,1.117,.687,1.136)
    r.drum(c,0,-.259,0,1.344,.141)
    r.box(c,0,.552,0,.282,.516,1.574)
    r.mesh('star',cream,0,.074,1.133,.281,.283,.074)
  })
}
function uniform(v,x,y,z,s,w,q,o={}){
  const {r}=v,police=w==='警察',fire=w==='消防员'||w==='救灾',worker=w==='工人',c=worker?gold:fire?'ff441e':navy
  r.group(x,y,z,0,0,0,s,()=>{
    v.person(0,0,0,1,true,{cap:false,glasses:false,tee:police?blue:fire?red:mint,pants:c, ...o})
    helmet(r,0,3.896,-.066,.99,c)
    r.box(fire?sun:cream,0,1.622,.581,1.354,.127,.15)
    if(police)r.box(navy,-.371,2.096,.482,.327,.181,.075)
    if(worker)wrench(r,1.134,1.79,.607,.741,-.418+.182*sin(q))
  })
}
function register({model,action,idea}){
  model('park','不同年龄和装束的家庭成员','女孩 男孩 爸爸 妈妈 爷爷 奶奶 叔叔 阿姨 外婆',(v,t,q,w)=>{
    const {r}=v,p=wave(t),child=w==='女孩'||w==='男孩',woman=w==='阿姨'||w==='妈妈',aunt=w==='阿姨',uncle=w==='叔叔',old=w==='外婆'||w==='奶奶',x=aunt?-.768:0
    const look=old?granny:w==='爷爷'?grandpa:woman?mom:w==='女孩'?girl:child?{tee:red}:dad
    v.person(x,.082,0,1.009,!child,{...look,tilt:.087*sin(q*2),right:uncle?1.668+.414*sin(4*q):aunt?.276:p*.551,joy:w==='女孩'||w==='妈妈'?.96:.418})
    if(uncle)hat(r,0,3.872,0,.88,'帽子','e6833a')
    if(aunt)for(let i=-1;i<=1;i++)v.flower(.852+.353*i,1.411,.668,.981,i?pink:sun,1,false,i*-.317)
    if(old)r.ball('d4d5df',0,4.112,-.511,.538,.432,.471)
    if(w==='外婆'){
      r.box('a541b8',0,1.366,.817,1.727,1.456,.266)
      for(const a of sides)r.rod(oak,[-.741*a,1.842,.913],[a*1.284,2.273+.274*sin(5*q+a),.889],.059)
    }
  })
  model('room','小婴儿坐下与爬行','婴儿 宝宝',(v,t,q,w)=>{
    if(w==='婴儿')baby(v,0,.117,0,1.466,q)
    else{
      const {r}=v
      r.group(1.451*sin(q),1.142+.129*abs(sin(q*5)),.217,.153,-.332,-.213,1.246,()=>{
        r.ball(mint,-.644,.164,0,1.051,.607,.723)
        for(const d of sides){
          r.rod(peach,[.196,0,d*.383],[.427+.34*d*sin(q*5),-.666,.479*d],.181)
          r.rod(cream,[-1.064,.143,.278*d],[-1.364-.169*d*sin(q*5),-.688,.464*d],.274)
        }
        r.group(.658,.837,0,0,-.172,0,.905,()=>{
          r.ball(peach,0,0,0,1,.912,.901)
          v.eyes(.326,.092,.83,.193)
          v.mouth(0,-.317,.837,.683)
          arcTube(r,cocoa,0,.811,.281,.218,.227,.074,0,PI*1.399)
        })
      })
    }
  })
  action('room','大人把宝宝抱在怀里','父亲 母亲',(v,t,q,w)=>{
    const mother=w==='母亲',k=.118*sin(q*2)
    v.person(.23,.021,-.381,1.071,true,{...mother?mom:dad,tilt:k,nod:.123,hands:.107})
    v.r.group(0,1.327+k,.934,0,.112,.616+k,.647,()=>baby(v,0,0,0,1,q))
    for(const d of sides)v.r.rod(peach,[.956*d,1.423,.038],[.046+.423*d,1.581,1.398],.179)
    if(!mother)v.r.group(-1.42,1.991+k,1.63,0,0,-1.323,1,()=>bottle(v.r,0,0,0,.539,cream,aqua))
  })
  model('room','兄弟姐妹相处','哥哥 姐姐 弟弟 妹妹',(v,t,q,w)=>{
    if(w==='弟弟'){
      v.person(-.994,.123,-.451,.946,false,{sit:1,tee:blue,nod:.148})
      v.car(1.26+.918*sin(2*q),.141,1.041,.542)
    }else if(w==='妹妹'){
      v.person(0,.067,-.453,1.027,false,{...girl,sit:1})
      v.pet('rabbit',0,.149,1.117,.487,{tilt:.177*sin(q*2)})
    }else if(w==='姐姐'){
      v.person(1.033,.006,0,.976,false,{...girl,tee:mint,yaw:-.292,left:.709})
      v.person(-1.116,.024,.428,.696,false,{...girl,sit:1})
      const {r}=v,y=2.607+.385*sin(q*3)
      r.box(pink,-.744,y,.974,1.144,.246,.15)
      for(let j=0;j<7;j++)r.box(rose,-1.171+j*.15,y-.193,.978,.089,.293,.117)
    }else{
      const k=.091*abs(sin(6*q))
      v.person(.586,.062+k,.587,.954,false,{yaw:.85,cap:false,walk:sin(6*q),tee:blue})
      v.person(-.432,1.064+k,-.291,.801,false,{yaw:.931,sit:1})
    }
  })
  model('park','一起合影的一家人','父子 全家 健康',(v,t,q,w)=>{
    const pair=w==='父子',group=w==='全家',k=wave(t)
    if(group){
      for(const d of sides)lantern(v.r,d*3.466,3.838,-1.468,.644,q)
      v.person(0,.014,1.074,.666,false,{...girl,hands:k*.653})
      v.person(2.893,.032,.317,.621,false,{hands:.651})
    }
    for(const d of sides){
      const child=pair&&d>0
      v.person(d*(group?1.089:1.416),0,group?-.696:0,child?.739:.989,!child,{...child?{tee:red}:w==='健康'?d<0?grandpa:granny:d<0?dad:mom,hands:.337*k,joy:k})
    }
    if(group)v.sparkle(-2.511,2.114,1.25,.928,(t/2)%1)
  })
  model('park','古代建筑的重檐圆顶','古代',(v,t,q)=>landmark(v,0,.094,0,1.214))
  model('park','小王冠与粉色裙子','公主',(v,t,q)=>{
    v.person(0,.053,0,.906,false,{...girl,hands:.86,joy:.84})
    cone(v.r,rose,0,1.261,0,1.331,.983,1.173)
    v.r.drum(pink,0,.431,0,1.247,.159)
    hat(v.r,0,3.691,0,.697,'王冠')
    v.sparkle(.713,3.959,.673,.623,(t*.5)%1)
  })
  model('road','安全帽与不同的工作服','工人 消防员 警察',(v,t,q,w)=>{
    uniform(v,-.471,0,0,.948,w,q,{right:w==='警察'?1.212:.137,left:.596+.278*sin(q*2)})
    if(w==='警察')signal(v.r,2.46,.134,-.649,1.021,2)
    if(w==='消防员')truck(v,'消防车',2.121,.071,-.643,.767)
  })
  action('road','消防员抱起小猫','救灾',(v,t,q)=>{
    const k=wave(t)
    truck(v,'消防车',-2.317,.031,-.876,.897)
    uniform(v,.991,.023,-.211,.949,'救灾',q,{sit:1-k})
    v.pet('cat',2.719-1.564*k,.172+1.136*k,1.062,.553,{arms:.447,tilt:.123*sin(q*2)})
  })
  model('room','白大褂、听诊器与小病人','医生',(v,t,q)=>{
    const {r}=v,k=wave(t)
    v.person(-1.237,.095,0,1.014,true,{tee:milk,right:.654,glasses:true})
    v.person(1.597,.083,.057,.774,false,{...girl,tilt:.074})
    scope(r,-1.009,1.816,.844,.536,q)
    r.rod(blue,[-.451,1.976,.844],[.311+.793*k,1.064,.579],.053)
    cap(r,metal,.313+.791*k,1.07,.618,.241)
    r.box(milk,-1.244,4.078,.121,1.414,.564,.789)
    for(const d of [0,halfPi])r.box(red,-1.244,4.071,.523,.117,.483,.068,0,0,d)
  })
  model('park','戴草帽的农民和秧苗','农民',(v,t,q)=>{
    const {r}=v
    v.person(.121,.074,-.389,.951,true,{glasses:false,tee:mint,nod:.187*sin(q*3),hands:.148})
    r.drum(oak,.131,3.758,-.431,1.47,.154)
    cone(r,gold,.137,4.028,-.432,1.322,.308)
    for(let j=-3;j<=3;j++)shoot(r,j*1.099,0,1.126,.51+.338*wave(t,.418+.432*(j+3),.887+.437*(j+3),4.791,5.904))
  })
  model('room','猫头鹰法官敲下木槌','法官',(v,t,q)=>{
    const {r}=v
    r.ball(wood,0,1.622,0,1.354,1.567,.786)
    r.ball(cocoa,0,2.948,0,1.49,1.247,1.031)
    for(const d of sides){
      r.ball(cream,.584*d,2.945,.917,.629,.632,.214)
      ring(r,navy,.571*d,2.931,1.132,.564,.048)
      cone(r,cocoa,1.05*d,3.824,0,.376,.659)
    }
    r.group(0,2.817,1.159,0,0,0,.802,()=>v.eyes(.729,.174,0,.387))
    cone(r,gold,0,2.444,1.18,.294,.333,.217,true)
    r.box(wood,0,.73,.509,6.821,1.43,1.747)
    r.box(oak,0,1.502,.53,7.103,.271,2.019)
    const k=abs(sin(q*3))
    r.rod(wood,[1.223,2.201,.901],[2.372,1.918+1.252*k,.956],.093)
    r.drum(cocoa,2.357,1.918+1.212*k,.964,.32,.889,0,0,halfPi+.36*k)
  })
  model('room','小侦探用放大镜找脚印','侦探',(v,t,q)=>{
    const {r}=v,k=sin(q*2)
    v.person(-1.476,.021,-.158,.963,false,{tee:oak,cap:false,yaw:.418,right:.443})
    hat(r,-1.459,3.628,0,.846,'帽子',wood)
    for(let j=0;j<3;j++)footprint(r,1.206+.814*j,1.779+.109*j,.3,.433,.258,j%2?-1:1,cocoa)
    lens(r,1.685+.961*k,1.871,.711,1.249,-.696)
  })
  model('stadium','挥手的小狮子吉祥物','吉祥物',(v,t,q)=>{
    animal(v,'狮子',0,.198+.303*abs(sin(q*3)),0,1.078,{wave:1})
    v.confetti(0,3.351,1.271,2.776,(t/3)%1)
  })
  action('room','围桌讨论','开会',(v,t,q)=>{
    for(let i=-1;i<=1;i++)v.person(2.471*i,.007,-.362,.898,true,{...i===1?mom:dad,tee:[red,mint,blue][i+1],yaw:-.417*i,tilt:.124*sin(q*3+i),right:.26+.377*sin(q*2+i)})
    v.r.box(wood,0,.714,1.351,5.574,1.426,1.41)
    v.r.box(oak,0,1.36,1.312,6.912,.189,1.736)
  })
  action('park','女孩起身把椅子让给爷爷','让座',(v,t,q)=>{
    const a=wave(t,.281,1.723,4.716,5.939),b=wave(t,1.611,3.534,4.363,5.593)
    chair(v.r,0,.026,-.438,.798,0)
    v.person(-a*2.873,.134,.126+.661*bow(a),.867,false,{...girl,sit:1-a,walk:bow(a)*sin(q*8),right:.631*a,yaw:.652*a})
    v.person(3.001*(1-b),.028,.119,.974,true,{...grandpa,sit:b,walk:bow(b)*cos(q*7),yaw:-.733+.473*b})
  })
  action('road','公交车到站与乘客上车','等车 乘客',(v,t,q,w)=>{
    const wait=w==='等车',p=wave(t,.026,2.112,4.799,5.984),{r}=v
    r.drum(steel,-3.679,1.663,-.493,.079,3.301)
    v.sign('车站',-3.652,3.546,-.473,1.687,.774,mint)
    bus(v,6.421-5.573*p,.203,-1.394,1.183,ramp(.78,.989,p))
    for(let i=0;i<2;i++){
      const k=wait?0:wave(t,2.012+i*.872,3.438+i*.769,4.319,5.834)
      if(k<.955)v.person(-.688-1.713*i+(2.775+1.663*i)*k,.083+.443*k,.731-1.227*k,.647,true,{...i?mom:dad,yaw:.671,walk:sin(q*7)*bow(k)})
    }
  })
  action('park','小狗紧跟小主人','忠实',(v,t,q)=>{
    const x=1.953*sin(q)
    v.person(x+.81,.053,0,.916,false,{walk:sin(5*q),yaw:.952})
    v.pet('dog',x-1.754,.068+.153*abs(sin(5*q)),.341,.746,{wag:1,yaw:.527})
  })
}
module.exports=Object.assign(register,{girl,dad,mom,grandpa,granny,baby,lens,uniform,bus})
