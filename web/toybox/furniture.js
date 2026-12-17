const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {clock}=require('./tech')
const {windowPane}=require('./town')
const {moon}=require('./nature')
const {bird}=require('./wild')
const {truck}=require('./workshop')
function chair(r,x,y,z,s,k=.24,c=oak){
  r.group(x,y,z,0,k,0,s,()=>{
    for(const d of sides){
      r.box(wood,.751*d,.666,.592,.214,1.323,.208)
      r.box(wood,.751*d,1.53,-.622,.214,3.067,.218)
    }
    r.box(c,0,1.282,0,1.877,.246,1.579)
    for(let i=0;i<2;i++)r.box(c,0,2.271+.614*i,-.624,1.811,.471,.267)
  })
}
function cushion(r,x,y,z,s,c=cream){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(c,0,0,0,2.768,.821,1.819,0,0,0,.191,'pillow')
    r.box('83e1f2',0,0,0,2.804,.079,1.867)
    r.ball(c,0,.218,0,1.307,.25,.861)
    for(const d of sides)for(const e of sides)r.ball(c,d*1.221,.188,e*.779,.244,.201,.254)
  })
}
function bed(v,x,y,z,s,q,w='小床'){
  const {r}=v,fold=w==='被子',sleep=['起床','睡着','困了','睡觉'].includes(w),p=w==='起床'?wave(v.t,.795,2.412,4.524,5.936):0
  r.group(x,y,z,.07,sleep?.084:.206+.193*sin(q),0,s,()=>{
    for(const a of sides){
      r.box(wood,2.643*a,1.122,0,.224,a<0?2.19:1.543,2.951)
      for(const b of sides){
        const h=a<0?2.491:1.827
        r.box(oak,2.659*a,h*.5,1.39*b,.264,h,.294)
        r.ball(gold,2.659*a,h,1.39*b,.203)
      }
    }
    r.box(oak,0,.623,0,5.143,.372,2.786)
    r.box(cream,0,1.043,0,5.087,.577,2.733,0,0,0,.156,'pillow')
    r.group(-1.667,1.396,0,0,halfPi,-.092,.72,()=>cushion(r,0,0,0,1))
    if(sleep){
      const k=w==='困了'?abs(sin(q*2)):1-p,angle=1.55*(1-p)
      r.group(-.172,1.818+.389*p,.04,0,0,angle,.734,()=>{
        v.person(0,-1.213,0,1,false,{cap:false,rest:k,sit:p,hands:1.795*p,braids:true,tee:pink})
      })
    }
    const length=fold?3.413-1.758*wave(v.t):sleep?3.155-.714*p:3.497
    const h=sleep?1.863:1.522
    r.box(blue,2.451-length*.5,h,0,length,sleep?1.017:.669,2.871,0,0,0,.084,'pillow')
    for(let j=0;j<4;j++){
      const x=2.462-length*(j+.49)/4
      r.mesh('star',j%2?milk:sun,x,h,1.436,.186,.19,.069)
    }
    if(fold)r.box('4aaaf5',1.561,h+.423,0,1.659,.483,2.873)
    if(w==='棉被')for(let j=0;j<3;j++)r.box('6ebffa',-.388+1.113*j,h+.276,0,1.135,.683,2.89,0,0,0,.14,'pillow')
  })
}
function towel(r,x,y,z,s,c=water){
  r.group(x,y,z,0,0,.066,s,()=>{
    r.box(c,0,.057,0,1.912,2.321,.246)
    for(const d of sides)r.box(milk,0,.857*d,0,1.948,.152,.284)
    for(let i=-5;i<=5;i++)r.rod(c,[i*.155,-1.067,0],[i*.155,-1.386-.044*sin(i*3.67),0],.044)
    r.mesh('heart',pink,0,.009,.133,.451,.433,.098)
  })
}
function bucket(r,x,y,z,s,c=blue){
  r.group(x,y,z,0,0,0,s,()=>{
    r.mesh('pot',c,0,-.274,0,.929,.733,.924)
    r.drum(c,0,.086,0,1.057,.818)
    r.drum('22669e',0,.486,0,.94,.128)
    r.drum(cream,0,.383,0,1.116,.132)
    arcTube(r,metal,0,.252,0,1.111,1.111,.068,0,PI)
    r.box(red,0,1.357,0,.812,.253,.246)
  })
}
function broom(r,x,y,z,s,a=0,mop=false){
  r.group(x,y,z,0,0,a,s,()=>{
    r.drum(mop?blue:wood,0,1.978,0,.104,2.894)
    r.box(mop?blue:rose,0,.734,0,1.158,.233,.531)
    for(let j=-5;j<=5;j++){
      const xx=j*.113
      r.rod(mop?(j%2?aqua:cream):j%2?gold:oak,[xx,.682,0],[xx*1.555,.084,.135*sin(j*4)],.105)
    }
  })
}
function tub(v,x,y,z,s,q,pet=false){
  const {r}=v
  r.group(x,y,z,0,.137*sin(q),0,s,()=>{
    for(const d of sides)r.ball(metal,1.426*d,.284,0,.23,.319,.541)
    r.box(cream,0,.921,0,4.36,1.521,2.158,0,0,0,.294,'pillow')
    r.box(milk,0,1.622,0,4.696,.351,2.447,0,0,0,.21,'pillow')
    r.box(water,0,1.743,0,4.231,.21,2.061,0,0,0,.23,'pillow')
    if(pet)v.pet('dog',-.317,1.104,0,.754,{tilt:.151*sin(2*q)})
    else bird(v,'鸭子',.723*sin(q),1.361+.124*sin(q*3),.154,.771)
    for(let i=0;i<14;i++)r.ball(milk,1.822*sin(i*4.812),1.777+.221*sin(i*2.609+q*2),.664,.246+.133*sin(i*4.481))
    for(let i=0;i<6;i++)v.bubble(-2.111+.816*i,1.974+1.923*((q*.412+.374*i)%1),.573,.167+.126*abs(sin(i*6.798)))
  })
}
function shower(v,x,y,z,s){
  const {r,t}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.rod(steel,[-1.269,.027,0],[-1.269,3.312,0],.087)
    arcTube(r,metal,-.367,3.294,0,.91,.772,.082,.042,PI)
    r.ball(metal,.551,3.448,0,.691,.293,.646)
    r.drum(steel,.551,3.29,0,.712,.178)
    for(let i=0;i<33;i++){
      const u=(t*1.366+i*.443)%1
      r.ball(water,.571+sin(i*.854)*(.496+.754*u),3.173-2.941*u,.432*sin(i*4.523),.068,.159,.063)
    }
  })
}
function candle(v,x,y,z,s,q,on=1){
  const {r}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(cream,0,.161,0,.696,.251)
    r.drum(rose,0,1.26,0,.418,2.103)
    r.drum(cream,0,2.289,0,.433,.153)
    r.drum(wood,0,2.512,0,.045,.424)
    if(on>.034)r.mesh('drop',gold,.046*sin(q*5),2.944,0,.321*on,(.499+.084*sin(8*q))*on,.312*on,0,0,.133*cos(q*4),-.641)
  })
}
function register({model,action,idea}){
  model('room','床架、枕头和被褥','屋内 小床 被子 棉被',(v,t,q,w)=>bed(v,0,0,0,w==='屋内'?1.014:1.247,q,w))
  action('room','躺下睡眠与起身伸懒腰','起床 困了 睡着 睡觉',(v,t,q,w)=>{
    bed(v,.237,0,0,1.065,q,w)
    if(w==='起床')clock(v.r,-2.913,3.573,-.738,.829,q,'闹钟')
    if(w==='睡觉')moon(v,2.619,3.382,-.801,.892)
    if(w!=='起床')for(let i=0;i<3;i++){
      const k=(t*.5+.347*i)%1
      v.bubble(-1.566-.483*k,2.604+1.576*k,.598,.07+.241*k)
    }
  })
  exhibit(model,'room','枕头压下后回弹','枕头',({r},w,t,q)=>{
    r.group(0,0,0,.476,0,.156,1,()=>cushion(r,0,0,0,1.494),.957+.326*sin(3*q),1)
  })
  model('room','弧形底座与摇篮','摇篮',(v,t,q)=>{
    const {r}=v
    r.group(0,.921+.127*abs(sin(q*2)),0,0,.097,.158*sin(2*q),1.083,()=>{
      for(const d of sides){
        arcTube(r,wood,0,.283,.811*d,2.31,.991,.119,PI,TAU)
        r.box(oak,d*1.981,.941,0,.219,2.471,1.912)
        r.box(wood,0,1.326,d*.882,3.918,.197,.226)
        for(let j=-4;j<=4;j++)r.drum(oak,j*.434,.658,d*.882,.062,1.244)
      }
      r.box(oak,0,0,0,4.156,.292,1.805)
      r.box('ff9ec7',0,.566,0,3.644,.813,1.455)
      r.ball(peach,-1.153,1.044,0,.654)
      for(const d of sides)arcTube(r,ink,-1.171+d*.267,1.146,.576,.1,.062,.019,PI,TAU)
      cap(r,aqua,-1.156,.898,.672,.153)
    })
  })
  model('room','椅背、座面和四条腿','椅子 座位',(v,t,q,w)=>chair(v.r,0,.047,0,1.347,.354+.433*sin(q),w==='座位'?mint:oak))
  action('room','从站立到坐稳','坐下 休息 静坐 站立',(v,t,q,w)=>{
    const {r}=v,p=wave(t,.664,1.946,4.076,5.91),stand=w==='站立',k=w==='坐下'?p:stand?1-p:1
    r.group(0,.019,0,0,w==='静坐'?.29:.952,0,1,()=>{
      chair(r,0,.005,-.742-1.817*(1-k),.866,0)
      v.person(0,.227,.06-.646*k,.969,false,{sit:k,roll:.069*(1-k),rest:w==='静坐'?1:0,nod:.147*k,tilt:w==='休息'?.159*sin(q):0})
    })
  })
  action('room','坐在地毯上玩小车','在家 地毯',(v,t,q,w)=>{
    const {r}=v
    r.group(0,.171,0,.205,0,0,1,()=>{
      r.box('ea5254',0,0,0,6.863,.109,4.71)
      r.box(gold,0,.056,0,6.241,.056,4.141)
      r.box('cd3d5c',0,.073,0,5.863,.071,3.791)
      for(let j=-3;j<=3;j++)r.box(gold,.824*j,.119,1.151,.345,.061,.346,0,.785)
    })
    v.person(-1.497,.073,-.629,.961,false,{sit:1,yaw:.417,nod:.178,braids:w==='地毯'})
    if(w==='在家')truck(v,'卡车',1.112+1.422*sin(q),.213,1.07,.619)
    else v.pet('dog',1.391,.162,.158,.864,{yaw:-.422,wag:1})
  })
  model('room','冰箱内的隔板和牛奶','冰箱',(v,t,q)=>{
    const {r}=v,p=wave(t)
    r.group(.591,.039,0,0,-.114,0,1,()=>{
      r.box(milk,0,2.106,0,2.769,4.211,1.473)
      r.box(aqua,0,1.521,.748,2.418,2.647,.216)
      for(let j=0;j<3;j++)r.box(cream,0,.336+.786*j,.957,2.372,.094,.482)
      for(let j=-1;j<=1;j++)v.apple(j*.652,.702,.914,.323)
      bottle(r,.434+1.556*(1-p),1.476,1.124,.396,cream,blue)
      r.box('79cdff',0,3.56,.736,2.706,1.137,.772)
      r.group(-1.329,1.528,1.111,0,-1.887*p,0,1,()=>{
        r.box('60b8f7',1.332,0,0,2.714,2.842,.339)
        r.box(steel,2.324,.47,.227,.151,1.195,.171)
        r.mesh('star',sun,.656,.762,.227,.332,.327,.113)
      })
    })
  })
  model('room','扇叶送风','空调',(v,t,q)=>{
    const {r}=v
    r.box(cream,0,3.16,0,5.373,1.752,1.169)
    r.box(steel,0,2.72,.604,4.916,.487,.192)
    for(let i=-4;i<=4;i++)r.box(metal,i*.515,2.776,.713,.162,.341,.213,0,.42*sin(2*q))
    r.label('26°',1.652,3.623,.647,.94,.51,blue)
    for(let i=-2;i<=2;i++){
      const k=(t*.812+i*.286+1)%1
      r.rope(water,Array.from({length:13},(_,j)=>[.778*i+.134*sin(q*5+.4*j),2.316-k-.053*j,1.058+j*.053]),.041)
    }
  })
  exhibit(model,'room','立着的两根长杆和横档','梯子',({r},w,t,q)=>{
    for(const d of sides)r.box(wood,.716*d,0,0,.196,3.769,.194)
    for(let j=-3;j<=3;j++)r.box(oak,0,.483*j,0,1.377,.157,.169)
  },1.017,{roll:.295})
  exhibit(model,'park','鸟笼的弧顶和小秋千','鸟笼',(v,w,t,q)=>{
    const {r}=v
    r.drum(wood,0,-1.414,0,1.382,.241)
    r.mesh('ring',oak,0,.634,0,1.523,.454,1.51)
    radial(11,(x,z,i,a)=>{
      r.drum(oak,x*1.311,-.343,z*1.311,.042,2.028)
      r.rod(oak,[x*1.311,.648,z*1.311],[0,1.528,0],.047)
    })
    ring(r,steel,0,1.643,0,.263,.057)
    r.group(0,1.211,0,0,0,.262*sin(2*q),1,()=>{
      for(const d of sides)r.rod(gold,[0,0,0],[.648*d,-1.989,0],.04)
      r.box(wood,0,-1.989,0,1.394,.129,.357)
      v.bird(0,-1.923,0,.66,{flap:.264*sin(q*3)})
    })
  },1.127)
  model('room','蜡烛和摇动的火苗','蜡烛',(v,t,q)=>candle(v,0,.116,0,1.221,q,1-wave(t,3.71,4.129,5.477,5.994)))
  exhibit(model,'room','齿距均匀的梳子','梳子',({r},w,t,q)=>{
    r.box('ff7856',0,.464,0,3.434,.485,.295)
    for(let i=-8;i<=8;i++)r.box(rose,i*.192,-.136,0,.116,.922,.162)
  },1.426,{roll:.331})
  exhibit(model,'room','挂在横杆上的毛巾','毛巾',(v,w,t,q)=>{
    v.r.rod(steel,[-1.836,1.104,0],[1.836,1.104,0],.091)
    towel(v.r,0,0,.064,1.037)
  },1.327)
  exhibit(model,'room','花瓶、陶罐与乳液压头','瓶子 陶罐 乳液瓶',(v,w,t,q)=>{
    const {r}=v
    if(w==='陶罐'){
      r.mesh('pot',wood,0,-.076,0,1.035,1.116,1.035)
      r.ball('b76539',0,-.263,0,1.132,.892,1.132)
      r.drum(wood,0,.786,0,.826,.479)
      r.drum(cocoa,0,1.023,0,.661,.117)
      r.drum(gold,0,.086,0,1.085,.139)
      for(let i=0;i<8;i++)r.ball(oak,.44*cos(i*4),1.108,.434*sin(i*4),.157,.087,.11)
    }else if(w==='瓶子'){
      bottle(r,0,-.441,0,1.173,blue,mint)
      v.flower(0,.647,0,.874,rose,1,false,.114*sin(q))
    }else{
      bottle(r,0,-.227,0,1.318,milk,mint)
      r.box(mint,.328,1.292-.167*wave(t),0,1.119,.196,.326)
      r.drum(mint,0,1.087,0,.151,.356)
      v.drop(.829,1.169-.726*wave(t),.077,.161,false)
    }
  },w=>w==='陶罐'?1.279:1.123)
  exhibit(model,'room','牙膏和牙刷','牙膏',(v,w,t,q)=>{
    const {r}=v,k=wave(t)
    v.brush(1.121,-.492,.217,.91,-.291)
    r.group(-.695,0,0,0,0,.322,1.029,()=>{
      r.box(milk,0,.123,0,.887,2.313,.537)
      r.box(blue,0,.141,0,.906,1.111,.593)
      r.drum(red,0,-1.188,0,.327,.296)
      r.box(steel,0,1.327,0,1.056,.156,.23)
      r.mesh('star',cream,0,.088,.302,.294,.279,.093)
    })
  },1.181)
  exhibit(model,'room','肥皂和泡沫','肥皂',(v,w,t,q)=>{
    const {r}=v
    r.box(pink,0,0,0,2.792,1.236,1.492,0,0,0,.355,'pillow')
    r.mesh('heart',cream,0,0,.742,.417,.352,.097)
    for(let i=0;i<8;i++)v.bubble(1.266*sin(i*4.088),.238+1.19*((t/2+i*.391)%1),.747,.198)
  },1.263)
  action('room','双手搓出泡泡','洗手',(v,t,q)=>{
    for(const d of sides)v.hand(.573*d+.181*d*sin(q*5),1.932,.231*d,1.116,-d*.494,-d,.833)
    for(let j=0;j<13;j++)v.bubble(1.207*sin(j*4.81),1.591+2.562*((t*.487+j*.197)%1),1.114,.156+.073*sin(j*3.5))
  })
  action('park','从小圆环吹出泡泡','吹泡泡',(v,t,q)=>{
    const {r}=v
    v.person(-2.116,.041,0,.948,false,{yaw:.403,right:.244,open:.294})
    r.rod(red,[-.67,1.413,.927],[-1.14,2.097,.977],.058)
    ring(r,red,-1.066,2.332,1.041,.271,.058)
    for(let j=0;j<6;j++){
      const k=(t/3+.167*j)%1
      v.bubble(-.775+4.546*k,2.362+1.481*k+.244*sin(3*q+j),1.114,.123+.406*k)
    }
  })
  model('room','浴缸、清水与浮动的黄鸭','浴缸 浴室',(v,t,q,w)=>{
    if(w==='浴室')towel(v.r,-1.617,3.338,-1.032,.824,pink)
    tub(v,.231,.093,0,1.113,q)
  })
  model('room','花洒和水滴','淋浴',(v,t,q)=>shower(v,-.137,0,0,1.112))
  action('room','小狗和洗澡泡沫','洗澡',(v,t,q)=>tub(v,0,.141,0,1.185,q,true))
  model('room','照镜子的小猫','镜子',(v,t,q)=>{
    const {r}=v
    r.box('4ca9ee',0,2.383,-1.446,4.216,4.122,.232)
    r.box('abeaff',0,2.374,-1.305,3.836,3.711,.192)
    v.pet('cat',.525,.832,-.478,.815,{yaw:-.424,tilt:.216*sin(q*2)})
    v.pet('cat',-1.344,.018,1.456,.842,{yaw:2.566,tilt:-.216*sin(q*2)})
  })
  exhibit(model,'park','提手与桶身','水桶',(v,w,t,q)=>bucket(v.r,0,-.154,0,1.359))
  exhibit(model,'room','长柄扫帚和拖把','扫帚 拖把',(v,w,t,q)=>broom(v.r,-.366,-1.615,0,1.018,-.379,w==='拖把'))
  action('room','把灰尘扫到一起','扫地 干净 清洁',(v,t,q,w)=>{
    const p=wave(t,.124,3.168,4.647,5.999),x=4.281*p-2.698,mop=w!=='扫地'
    if(mop)v.bot(x-.693,.017,0,.891,{yaw:.416,arms:.357})
    else v.person(x-.79,.016,0,.881,false,{yaw:.349,walk:.421*sin(q*5),right:.306})
    broom(v.r,x+.825,.14,.953,.947,.384+.113*sin(q*4),mop)
    for(let j=0;j<16;j++){
      const k=j/16,y=1.057+.639*sin(3.47*j)
      if(!mop||p<k)v.r.ball(cocoa,max(4.287*k-1.782,x+1.021),.09,y,.131,.079,.099)
    }
    if(mop&&p>.42)v.sparkle(-.767,.437,1.277,.857,(t-.14)%1)
  })
  action('room','擦布扫过玻璃','擦窗户',(v,t,q)=>{
    const {r}=v,k=wave(t),x=-1.637+3.274*k
    windowPane(r,0,2.36,-.596,2.231)
    for(let j=0;j<14;j++)if(k<j/14)r.ball(oak,-1.666+.247*j,2.273+.867*sin(j*6.783),.341,.185,.173,.052)
    towel(r,x,2.29+.845*sin(q*4),.724,.49,pink)
    v.hand(x,1.972+.831*sin(q*4),1.139,.687,-.141,1,.242)
  })
  action('room','玩具收到箱里','收拾',(v,t,q)=>{
    v.box(-1.577,.066,-.61,1.577,oak,'',1)
    for(let j=0;j<3;j++){
      const k=wave(t,.11+j*.812,1.431+j*.812,4.159,5.966)
      if(k<.962)v.ball('soccer',1.129+j*1.091-(2.789+j*1.036)*k,.837+2.579*bow(k),.554,.57,2*q)
    }
  })
  idea('road','三辆车排成直线','整齐',(v,t,q)=>{
    const k=wave(t)
    for(let i=-1;i<=1;i++)v.car(2.857*i,.117+(1-k)*(1.863-1.394*i*i),.237,.572,{yaw:-.335+.707*i*(1-k),body:palette[1+i]})
  })
  action('road','瓶子与果核投入不同桶','垃圾分类 倒垃圾',(v,t,q,w)=>{
    const {r}=v,k=wave(t,.438,2.072,4.837,5.931)
    for(const d of sides){
      const x=d*1.764,col=d<0?blue:'21af6c',p=d<0?k:wave(t,1.91,3.886,4.572,5.938)
      r.box(col,x,1.227,0,2.477,2.272,1.314)
      r.box(navy,x,2.333,0,2.416,.158,1.272)
      r.box(col,x,2.406,-.686,2.571,.219,1.212,-1.21*p)
      v.sign(d<0?'可回收':'厨余',x,1.167,.718,2.131,.813,cream)
      if(p>.918)continue
      if(d<0)bottle(r,x,3.686-1.523*p,.061,.566,aqua,blue)
      else{
        r.ball(cream,x,3.672-1.457*p,.211,.296,.495,.267)
        for(const a of sides)r.ball(red,x,3.66-1.457*p+.386*a,.231,.441,.141,.396)
      }
    }
  })
}
module.exports=Object.assign(register,{bed,chair,cushion,bucket,towel,broom,tub,shower,candle})
