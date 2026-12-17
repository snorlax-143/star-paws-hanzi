const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {animal}=require('./wild')
const {scissors}=require('./workshop')
const {paper}=require('./school')
function thermometer(r,x,y,z,s,k){
  r.group(x,y,z,0,0,-.233,s,()=>{
    r.box(milk,0,.108,0,.568,2.55,.33,0,0,0,.234,'pillow')
    r.ball(cream,0,-1.117,0,.398)
    r.box(metal,-.039,.078,.161,.203,2.286,.043)
    r.ball(red,-.021,-1.117,.251,.281,.311,.188)
    r.rod(red,[-.039,-1.091,.205],[-.039,-.413+1.456*k,.205],.069)
    for(let i=0;i<13;i++)r.box(navy,.183,-.772+i*.151,.177,i%3?.069:.161,.036,.042)
  })
}
function scope(r,x,y,z,s,q){
  r.group(x,y,z,0,0,0,s,()=>{
    arcTube(r,metal,-.431,.68,0,.781,.947,.071,PI-.718,TAU+.731)
    for(const d of sides)r.ball(navy,-.432+d*.589,1.302,0,.159)
    arcTube(r,blue,.297,-.477,0,.74,.946,.097,PI,TAU)
    r.rod(blue,[-.438,-.241,0],[-.438,-.537,0],.088)
    r.rod(blue,[1.034,-.51,0],[1.033,.416,0],.089)
    cap(r,navy,1.044,.487,0,.426,.246)
    cap(r,metal,1.046,.488,.157,.313)
    cap(r,milk,1.047,.489,.213,.181+.039*sin(q*4))
  })
}
function footprint(r,x,y,z,s,a,d,c=peach){
  r.group(x,y,z,0,0,a,s,()=>{
    r.ball(c,-d*.084,-.266,0,.426,.628,.239)
    r.ball(c,0,.274,0,.582,.528,.269)
    for(let i=0;i<5;i++){
      const f=.194-i*.021
      r.ball(c,d*(i*.242-.463),.897-.193*(i/4)**2,0,f,f*1.208,f)
    }
  })
}
function fist(r,x,y,z,s){
  r.group(x,y,z,0,.228,0,s,()=>{
    r.box(peach,0,-.156,0,1.364,1.116,.718)
    for(let i=0;i<4;i++){
      r.ball(peach,(i-1.5)*.399,.214-.058*abs(i-1),.162,.226,.417,.338)
      r.box('ffd7bd',(i-1.5)*.397,.048,.491,.196,.221,.056)
    }
    r.rod(peach,[-.637,-.307,.279],[.102,-.039,.548],.202)
    r.box(mint,0,-.786,0,1.153,.45,.723)
  })
}
function register({model,action,idea}){
  model('room','手指和手掌','手指 手掌 拳头',(v,t,q,w)=>{
    if(w==='拳头')return fist(v.r,0,2.454,0,2.06)
    v.hand(0,1.926,0,1.788,.207*sin(q),1,w==='手指'?.391+.338*sin(q*2):0)
    if(w==='手掌')v.sparkle(0,1.932,1.03,.843,(t/2)%1)
  })
  action('room','从孩子自己的方向看左右手','左手 右手 双手',(v,t,q,w)=>{
    const k=wave(t)
    if(w==='左手'){
      const p=wave(t,.74,1.679,4.551,5.682)
      paper(v.r,-.206,2.184,-.258,1.388)
      for(let i=0;i<3;i++)v.r.box(i?'9bd7ec':blue,.485,2.826-i*.592,-.146,1.064,.078,.047)
      v.hand(-2.836+1.568*p,2.574-.897*p,.659-.521*p,1.144,-.387+.27*p,-1,.53*(1-p))
      if(p>.971)v.sparkle(-1.927,2.788,.347,.551,(t*.714)%1,6)
      return
    }
    for(const d of sides){
      const active=d>0||w==='双手'
      v.hand(1.624*d,active?1.682+.794*k:.769,active?.827:.116,active?1.284:.813,d*(.111+.144*sin(3*q)*k),d,active?0:.68,active?'ffbe82':'e9ab81')
    }
  })
  action('room','双手相合又分开','鼓掌',(v,t,q)=>{
    const k=abs(sin(4*q))
    for(const d of sides)v.r.group(d*(.522+1.321*k),2.164,0,0,-1.212*d,-.154*d*k,1.17,()=>v.hand(0,0,0,1,0,d,.192))
    if(k<.588)v.sparkle(0,2.421,.827,1.496,.521-k*.411)
  })
  action('road','两只机械手握在一起','握手',(v,t,q)=>{
    const k=wave(t),x=2.697-1.219*k
    for(const d of sides)v.bot(d*x,.057,0,.997,{yaw:-d*.44,left:d===1?.822+.217*sin(5*q):0,right:d<0?.822+.217*sin(5*q):0,happy:k>.642})
  })
  model('room','张开的手臂','手臂',(v,t,q)=>{
    v.person(0,.06,0,.983,false,{hands:1.161+.436*sin(q*3),cap:false})
  })
  model('room','坐下把小猫放在腿上','大腿',(v,t,q)=>{
    v.person(0,.032,-.551,1.137,false,{sit:1,cap:false,braids:true,nod:.198})
    v.pet('cat',0,1.129,.701,.604,{squint:.922})
  })
  model('snow','脚趾和左右脚印','小脚 脚印',(v,t,q,w)=>{
    const {r}=v
    if(w==='小脚'){
      for(const d of sides)footprint(r,1.256*d,2.233+.227*sin(q*2+d),0,1.599,-.129*d,d)
      return
    }
    r.group(0,1.782,0,1.102,0,0,1,()=>{
      r.box('e1f6ff',0,0,0,8.518,.341,5.125)
      for(let i=0;i<6;i++){
        const k=wave(t,i*.5,i*.5+.317,4.514+i*.206,4.857+i*.221)
        if(k>.011)r.group(-2.721+1.158*i,.177,i%2?.719:-.713,-halfPi,0,-1.332,.694*k,()=>footprint(r,0,0,0,1,0,i%2?1:-1,'62b0e4'))
      }
    })
  })
  model('room','小猫眨眼与小狗的鼻尖','眼睛 舌头 鼻子 打哈欠',(v,t,q,w)=>{
    const {r}=v,cat=w==='眼睛'||w==='打哈欠',k=wave(t)
    r.group(0,2.117,0,0,.166*sin(q),0,1.863,()=>{
      v.pet(cat?'cat':'dog',0,-2.251,0,1,{squint:cat?(w==='眼睛'?max(0,sin(3*q))**5:k):0,wag:.114})
      if(w==='打哈欠')r.ball('421a31',0,-.451,1.236,.287,.076+.423*k,.148)
      if(w==='舌头')r.ball('ff5461',0,-.563-.131*k,1.291,.202,.205+.193*k,.101)
      if(w==='鼻子')v.sparkle(0,-.086,1.476,.294,(t/2)%1,6)
    })
  })
  model('sea','小鱼张嘴吐泡泡','嘴巴',(v,t,q)=>{
    const {r}=v
    v.fish(-.46,2.069,0,2.23,'ff781c',-.812)
    r.ball('98344a',.924,1.844,1.463,.208,.172+.131*sin(q*4),.199)
    for(let i=0;i<4;i++){
      const k=(t*.666+.25*i)%1
      v.bubble(1.269+1.878*k,1.963+2.134*k,.978,.175+.31*k)
    }
  })
  model('room','爷爷的胡子','胡子',(v,t,q)=>v.person(0,-2.833,0,1.935,true,{hair:'c5c9d5',beard:true,tilt:.132*sin(2*q)}))
  action('park','抬起头望小鸟','抬头',(v,t,q)=>{
    v.person(-1.447,0,.379,.904,false,{yaw:.349,nod:-.473*wave(t),look:.484,cap:false})
    v.bird(1.357+.726*sin(q),2.833+.256*sin(4*q),0,.912,{flap:sin(q*8),yaw:-.587})
  })
  action('room','剪短头发','理发',(v,t,q)=>{
    const {r}=v,k=wave(t)
    v.person(0,-.139,0,1.053,false,{cap:false,rest:.982})
    for(let j=-3;j<=3;j++)r.ball(cocoa,.256*j,3.617,0,.287,.412+.615*(1-k),.433)
    r.group(-1.129+2.299*k,3.729,.691,0,0,-1.654,.859,()=>scissors(r,0,0,0,1,abs(sin(q*6))))
  })
  exhibit(model,'room','测量刻度与液柱','温度计',(v,w,t)=>thermometer(v.r,0,0,0,1.217,wave(t)))
  exhibit(model,'room','耳管、听头和软管','听诊器',(v,w,t,q)=>scope(v.r,0,0,0,1.262,q))
  exhibit(model,'room','创可贴的透气孔和棉垫','创可贴',({r},w,t,q)=>{
    r.group(0,0,0,0,0,.523,1,()=>{
      r.box('ffa775',0,0,0,3.955,1.194,.274,0,0,0,.183,'pillow')
      r.box(cream,0,0,.159,1.386,.961,.088)
      for(const d of sides)for(let i=0;i<9;i++)cap(r,cocoa,(1.015+.294*(i%3))*d,(Math.floor(i/3)-1)*.286,.138,.061,.032)
    })
  },1.139)
  exhibit(model,'room','带有刻痕的圆片','药片',({r},w,t,q)=>{
    for(const d of sides){
      r.group(d*.926,d*.224,.21*d,0,.291,.541*d,1,()=>{
        cap(r,d>0?cream:milk,0,0,0,.767,.358)
        r.box(metal,0,0,.189,1.378,.062,.03)
      })
    }
  },1.364)
  exhibit(model,'room','红色的液滴','血滴',({r},w,t,q)=>{
    r.mesh('drop','d61931',0,0,0,1.149,1.563,1.147)
    r.ball('ffbabc',-.526,.118,.819,.173,.386,.131,0,0,-.311)
  })
  exhibit(model,'room','胸腔里的呼吸与心跳','肺部 心脏',({r},w,t,q)=>{
    const lung=w==='肺部',p=lung?.887+.172*sin(q*2):1+.121*max(0,sin(q*7))
    if(lung){
      r.drum(peach,0,.848,0,.195,1.217)
      for(let j=0;j<5;j++)r.drum(cream,0,.674+.158*j,0,.208,.06)
      for(const d of sides){
        r.ball('ff7782',.871*d,-.216,0,.727*p,1.257*p,.681*p,0,0,.271*d)
        r.rod(peach,[0,.428,0],[d*.806,-.156,.678],.128)
        for(const a of sides)r.rod('ffe1d6',[d*.727,-.116,.729],[d*.879+.316*a,-.587,.558],.062)
      }
    }else{
      r.group(0,-.082,0,0,0,-.351,p,()=>{
        r.ball('ef3546',0,-.219,0,.883,1.121,.816)
        arcTube(r,red,0,.734,0,.431,.511,.221,-.732,PI+.722)
        r.rod(blue,[-.349,.127,.651],[-.618,1.234,.537],.154)
        for(const d of sides)r.rod(red,[.29*d,.822,.179],[.369*d,1.457,.189],.121)
        r.rope('c32338',[[-.56,.196,.663],[-.128,.02,.829],[.168,-.842,.739],[.488,-.916,.386]],.069)
      })
    }
  },1.169)
  exhibit(model,'room','旋转的双螺旋','基因',({r},w,t,q)=>{
    for(const d of sides){
      const helix=i=>[d*.793*cos(i*.245+q),(i-18)*.089,d*.793*sin(i*.245+q)]
      r.rope(d>0?blue:rose,Array.from({length:37},(_,i)=>helix(i)),.102)
      for(let i=1;i<36;i+=3)r.rod(i%2?gold:leaf,[0,(i-18)*.089,0],helix(i),.067)
    }
  },1.14)
  model('sea','弯曲的鞭毛与菌体','细菌',(v,t,q)=>{
    const {r}=v
    for(let j=-1;j<=1;j++){
      const c=[pink,leaf,gold][j+1]
      r.group(j*2.636,2.413+.504*sin(q*2+j*3.851),0,0,.122,.872*sin(q+j),j?.766:1.129,()=>{
        r.ball(c,0,0,0,.736,1.175,.631)
        radial(12,(x,y,i)=>r.rod(c,[.614*x,1.056*y,0],[.987*x,1.389*y+.149*sin(i+q*3),0],.074))
        face(v,0,.091,.587,.84)
        r.rope(c,Array.from({length:11},(_,i)=>[.187*sin(q*4+i*.789),-.964-.134*i,0]),.052)
      })
    }
  })
  action('room','陪小熊量体温','发烧',(v,t,q)=>{
    animal(v,'棕熊',-.889,0,0,1.129,{tilt:.109,yaw:.124})
    thermometer(v.r,1.839,2.366,.741,1.159,wave(t))
    v.drop(-1.724,3.221-.763*((t*.773)%1),1.15,.239,false)
  })
  action('room','擦掉眼泪与汗滴','流泪 冒汗',(v,t,q,w)=>{
    const sweat=w==='冒汗'
    v.person(0,-1.842,0,1.626,false,{cap:false,tilt:.047*sin(q*3),rest:sweat?0:.93,sad:!sweat})
    for(const d of sides){
      const k=(t*.667+(d+1)*.25)%1
      v.drop(d*(sweat?1.668:.829),(sweat?3.529:2.722)-2.168*k,1.962,.234,false)
    }
  })
}
module.exports=Object.assign(register,{thermometer,scope,footprint,fist})
