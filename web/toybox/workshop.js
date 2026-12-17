const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke}=require('./kit')
const {cabin,base,beam,hinge,piston}=require('./vehicles')
const {crate}=require('./earth')
const tools='扳手 钉子 锤子 锯子 螺丝 螺母 齿轮 电线 铁链 钢管 砖头 磁铁 挂钩 锁头 钥匙 灭火器 剪刀'
function wrench(r,x,y,z,s=1,a=-.391){
  r.group(x,y,z,0,0,a,s,()=>{
    ring(r,metal,0,-.992,0,.271,.087)
    r.box(metal,0,-.097,0,.244,1.443,.199)
    r.box(blue,0,-.121,.11,.133,1.006,.061)
    arcTube(r,metal,0,.876,0,.419,.383,.137,2.243,7.268)
  })
}
function cog(r,x,y,z,s,c=gold,a=0){
  r.group(x,y,z,0,0,a,s,()=>{
    r.mesh('ring',c,0,0,0,.844,1.092,.844,halfPi)
    radial(12,(u,w,i,q)=>{
      r.box(c,.877*u,.877*w,0,.254,.429,.323,0,0,-q)
      if(i%3===0)r.box(c,.383*u,.383*w,0,.192,.736,.294,0,0,-q)
    })
    cap(r,steel,0,0,0,.374,.326)
    cap(r,milk,0,0,.153,.235,.179)
    cap(r,navy,0,0,.236,.139,.057)
  })
}
function scissors(r,x,y,z,s,k){
  r.group(x,y,z,0,0,.229,s,()=>{
    for(const d of sides)r.group(0,0,.061*d,0,0,(.166+.263*k)*d,1,()=>{
      r.rod(metal,[0,-.596,0],[0,1.298,0],.111)
      ring(r,d===1?red:blue,.155*d,-.839,0,.314,.093)
      r.ball('f0f4ff',0,.493,.07,.124,.741,.035)
    })
    cap(r,steel,0,0,.184,.152)
  })
}
function tool(v,w,t,q){
  const {r}=v,p=wave(t)
  switch(w){
    case '扳手':wrench(r,0,0,0,1,.326*sin(q)-.45);break
    case '剪刀':scissors(r,0,0,0,1,.5+.489*sin(3*q));break
    case '螺丝':case '钉子':{
      const screw=w==='螺丝'
      r.drum(metal,0,0,0,screw?.193:.093,2.032)
      r.drum(steel,0,1.047,0,screw?.493:.363,.202)
      cone(r,metal,0,-1.054,0,screw?.198:.092,.293,undefined,true)
      if(screw){
        for(let i=0;i<59;i++){
          const a=i*.662+2*q
          r.ball(steel,.207*cos(a),-1+i*.031,.221*sin(a),.086,.044,.088)
        }
        for(const a of sides)r.box(ink,0,1.153,0,.105,.043,.685,0,q*2+a*.786)
      }
      break
    }
    case '锤子':{
      r.group(-.181,0,0,0,0,-.417+.667*p,1,()=>{
        r.box(oak,0,-.259,0,.338,2.034,.269)
        r.box('df4634',0,-.817,0,.394,.916,.322)
        r.box(steel,0,.811,0,1.873,.696,.732)
        for(const a of sides)r.drum(metal,a*.913,.811,0,.413,.191,0,0,halfPi)
      })
      break
    }
    case '锯子':{
      r.group(-.197,.064,0,0,0,-.657,1,()=>{
        r.box(metal,-.171,.019,0,2.336,.652,.131)
        for(let i=-6;i<=5;i++)cone(r,steel,-.077+i*.192,-.402,0,.116,.145,.072,true)
        ring(r,red,1.132,.119,0,.339,.147)
      })
      break
    }
    case '螺母':{
      radial(6,(u,h,i,a)=>r.box(metal,u*.813,h*.813,0,1.218,.621,.619,0,0,-a))
      r.mesh('ring',steel,0,0,.317,.726,.721,.736,halfPi)
      break
    }
    case '齿轮':
      cog(r,-.566,.449,0,.768,gold,q)
      cog(r,.409,-.513,.02,.694,mint,-q+.17)
      break
    case '电线':{
      for(const d of sides){
        const pts=Array.from({length:24},(_,i)=>[.626*cos(.279*i+q)+.197*d,1.028-.094*i,.25*sin(.36*i+q)])
        const [x,y,z]=pts.at(-1)
        r.rope(d>0?blue:red,pts,.101)
        r.rod('d17536',[x,y,z],[x+.223,y-.32,z],.052)
      }
      break
    }
    case '铁链':
      for(let j=-2;j<=2;j++)r.mesh('hoop',metal,.08*j*sin(q),.527*j,0,.289,1.186,.451,halfPi,j%2?1.121:.039,.055*sin(q))
      break
    case '钢管':{
      for(let i=0;i<3;i++){
        const x=[-.532,.532,0][i],y=i===2?.541:-.423
        r.drum(metal,x,y,0,.537,2.479,halfPi)
        cap(r,navy,x,y,1.221,.396)
        ring(r,'d7f1ff',x,y,1.23,.466,.074)
      }
      break
    }
    case '砖头':{
      for(let i=0;i<3;i++){
        const x=[-.693,.693,0][i],y=i===2?.341+.418*arc(p):-.392
        r.box(i===0?'c34a22':'e96f38',x,y,0,1.331,.679,.834,0,0,0,.126,'tile')
        for(const d of sides)r.drum('8e3119',x+.297*d,y+.343,0,.197,.028)
      }
      break
    }
    case '磁铁':{
      arcTube(r,red,0,-.121,0,.708,.694,.229,PI,TAU)
      for(const d of sides){
        r.box(red,.717*d,.274,0,.441,.944,.466)
        r.box(metal,.717*d,.788,0,.44,.362,.477)
      }
      r.rod(steel,[-.769,1.592-.54*p,0],[.758,1.592-.54*p,0],.051)
      r.drum(navy,-.782,1.592-.54*p,0,.173,.111,0,0,halfPi)
      break
    }
    case '挂钩':
      arcTube(r,metal,0,-.528,0,.477,.497,.108,-3.01,.393)
      r.rod(metal,[-.459,-.614,0],[-.105,.639,0],.124)
      ring(r,gold,-.054,.924,0,.274,.091)
      break
    case '锁头':{
      r.box(gold,0,-.436,0,1.961,1.316,.786)
      arcTube(r,steel,0,.574+.339*p,0,.584,.584,.131,0,PI)
      for(const a of sides)r.rod(steel,[.584*a,.581+.339*p,0],[.584*a,.066+(a>0?.367*p:0),0],.131)
      cap(r,navy,0,-.296,.391,.237)
      r.box(navy,0,-.583,.398,.203,.461,.116)
      break
    }
    case '钥匙':
      ring(r,gold,0,.73,0,.51,.164)
      r.box(gold,0,-.491,0,.276,1.707,.253)
      for(const a of sides)r.box(gold,.26,-.924+.193*a,0,.663,.194,.197)
      break
    case '灭火器':
      r.drum(red,0,-.251,0,.689,1.676)
      r.ball(red,0,.59,0,.684,.369,.682)
      r.box(steel,0,1.053,0,.33,.326,.344)
      r.box(red,.255,1.294,0,1.371,.169,.246,0,0,.232)
      r.rope(navy,[[-.063,1.149,0],[-.852,1.204,0],[-1.154,.707,0],[-1.153,-.264,0]],.095)
      cone(r,ink,-1.153,-.413,0,.241,.356)
      r.box(milk,0,-.214,.688,.862,1.034,.067)
      v.fire(0,-.56,.736,.353,false)
      break
    default:throw Error('tool '+w)
  }
}
function bike(v,x,y,z,s,motor,spin){
  const {r}=v
  r.group(x,y,z,0,-.193,0,s,()=>{
    for(const a of sides){
      if(motor)v.wheel(1.34*a,.671,0,.967,spin)
      else{
        ring(r,ink,1.34*a,.692,0,.674,.083)
        radial(8,(u,k)=>r.rod(metal,[1.34*a,.691,0],[1.34*a+u*.669,.693+k*.658,0],.021))
      }
    }
    stroke(r,motor?steel:blue,[[-1.349,.672],[-.479,1.476],[.964,1.424],[.154,.612],[-1.34,.672]],.089,.144)
    stroke(r,steel,[[1.331,.675],[.831,1.879],[.521,1.964]],.083,.14)
    r.box(ink,-.676,1.556,0,motor?1.376:.661,.147,.517)
    if(motor){
      r.box(red,.121,1.116,0,1.29,.937,.709)
      r.ball(red,.236,1.496,0,.631,.361,.464,0,0,.048)
      r.rod(steel,[.54,1.968,-.567],[.54,1.966,.567],.068)
      r.rod(ink,[.554,1.967,.333],[.554,1.967,.617],.096)
      r.rod(steel,[.136,.722,.37],[-1.292,.993,.521],.122)
      r.drum(steel,-1.038,.968,.543,.178,.993,0,0,1.39)
      r.ball('ffe7a9',1.204,1.612,.144,.26,.216,.234)
      for(const d of sides)arcTube(r,red,d*1.34,.671,0,.803,.761,.085,.552,2.753)
      for(let j=0;j<4;j++)r.box(steel,.092,.883+.103*j,.385,.687,.061,.098)
      r.ball(gold,1.112,1.604,.116,.264)
    }else{
      cap(r,metal,0,.638,.209,.269)
      for(const a of sides)r.rod(ink,[0,.63,.296],[.279*a*sin(spin),.638+.278*cos(spin)*a,.357],.044)
    }
  })
}
function truck(v,w,x,y,z,s=1){
  const {r,t}=v,fire=w==='消防车',cargo=w==='货车',c=fire?red:cargo?blue:'ffad23'
  r.group(x,y,z,0,-.383,.018*sin(t*6.28),s,()=>{
    base(v,c,-t*5)
    cabin(v,1.143,.934,0,1.11,c)
    if(fire){
      r.box(red,-.674,1.474,0,2.089,1.093,1.566)
      r.drum(sin(t*7)>.1?blue:red,1.362,2.808,.053,.166,.253)
      r.group(.644,2.161,-.241,0,0,-.124-.331*wave(t),1,()=>{
        for(const a of sides)r.box(metal,-1.685,.191*a,0,3.526,.081,.122)
        for(let j=0;j<11;j++)r.box(cream,-.179-j*.316,0,0,.071,.358,.095)
      })
      ring(r,cream,-.976,1.517,.838,.384,.106)
      cap(r,navy,-.971,1.52,.877,.213)
    }else if(cargo){
      r.box('e8f5ff',-.736,1.873,0,2.252,1.887,1.718)
      for(let j=0;j<7;j++)r.box('97c0dc',-1.59+j*.292,1.911,.866,.063,1.619,.073)
      v.sign('货车',-.739,1.912,.93,1.714,.872,blue,'货')
    }else{
      crate(r,-.719,1.677,0,1.284)
      r.box(c,-.744,1.212,0,2.19,.531,1.634)
    }
  })
}
function train(v,x,y,z,s,mono=false){
  const {r,t}=v
  r.group(x,y,z,0,-.179,0,s,()=>{
    for(let i=0;i<2;i++){
      const px=1.702-i*3.364
      r.box(milk,px,1.589,0,3.269,1.749,1.45)
      r.box('3674a1',px,1.741,0,3.321,.751,1.465)
      r.box(mono?blue:red,px,1.124,0,3.332,.187,1.471)
      for(const a of [-1,0,1])r.box(milk,px+a*.956,1.763,.744,.128,.871,.083)
      for(const a of sides){
        if(!mono)v.wheel(px+1.029*a,.414,.491,.525,-t*4)
        else r.box(navy,px+1.03*a,.65,0,.744,.227,.735)
      }
    }
    if(mono){
      r.ball(blue,3.072,1.291,0,1.052,.57,.73)
      r.box(steel,0,.311,0,15,.611,.498)
    }
  })
}
function register({model,action,idea}){
  for(const w of tools.split(' '))exhibit(model,'room',w+' · 工具',w,tool,1.369,{turn:w==='钢管'?.815:.429,roll:.168})
  model('road','双关节机械臂','机械臂',(v,t,q)=>{
    const {r}=v,p=wave(t)
    const a=[-1.956,.585,0],b=[-1.256+.871*p,2.994+.635*p,0],d=[1.738-.238*p,1.846+1.477*p,0]
    r.drum(steel,a[0],.284,.01,.782,.538)
    for(const [x,y] of [[a,b],[b,d]]){
      beam(r,x,y,.548,.632,gold)
      piston(r,[x[0]+.21,x[1]-.315,.387],[y[0]+.114,y[1]-.381,.387])
      hinge(r,x[0],x[1],.405,.364)
    }
    hinge(r,d[0],d[1],.355,.315)
    for(const side of sides)r.rope(navy,[[d[0],d[1],0],[d[0]+.868*side,d[1]-.439,0],[d[0]+.641*side,d[1]-1.044,0]],.127)
    crate(r,d[0],d[1]-1.186,0,1.104)
  })
  model('road','后斗、货箱和伸缩梯','卡车 货车 消防车',(v,t,q,w)=>truck(v,w,1.075*sin(q),.032,.089,1.354))
  model('road','警灯、出租灯与越野轮','警车 出租车 越野车',(v,t,q,w)=>{
    const {r}=v,x=1.073*sin(q),car=w==='出租车',off=w==='越野车'
    r.group(x,0,0,0,-.481,0,1.122,()=>{
      v.car(0,.052,0,1,{yaw:0,body:car?'ffc633':off?'44c586':blue,plate:w})
      if(car)v.sign('出租',-.117,3.421,0,1.567,.604,gold)
      else if(off){
        v.wheel(-2.363,1.856,0,.877,0,-halfPi)
        for(const a of sides)r.box(navy,.604*a,3.217,0,.176,.169,1.799)
        for(const j of [-1,0,1])r.drum('ffec75',.981,3.303,j*.633,.197,.376,0,0,halfPi)
      }else{
        for(const a of sides){
          const on=sin(t*8)*a>0
          r.box(on?(a>0?red:aqua):cream,a*.449,3.267,0,.917,.277,1.037,0,0,0,on?-.751:.251)
        }
        r.box(cream,-.286,1.428,1.079,1.843,.937,.043)
      }
    })
  })
  model('road','桥上的摩托车 · 车把与引擎','摩托车',(v,t,q)=>{
    const {r}=v
    r.box(water,0,.011,0,14,.216,5.262)
    r.box(wood,0,.58,-.032,11,.317,2.236)
    for(let i=-9;i<=9;i++)r.box(oak,i*.589,.767,-.032,.527,.146,2.256)
    for(let i=-4;i<=4;i++)r.box(wood,i*1.414,.391,.939,.302,.749,.317)
    bike(v,2.162*sin(q),.856,0,1.414,true,-t*5)
  })
  model('road','车厢与轨道','车厢 铁轨 单轨列车',(v,t,q,w)=>{
    const m=w==='单轨列车',rail=w==='铁轨',r=v.r
    if(!m){
      r.group(0,0,0,0,rail?1.211:-.193,0,1,()=>{
        for(let j=-8;j<=8;j++)r.box(wood,.864*j,.171,0,.224,.278,2.202)
        for(const d of sides)r.box(metal,0,.364,.586*d,14,.186,.14)
        if(rail)r.group(2.773*sin(q),.399,0,0,0,0,.634,()=>train(v,0,0,0,1))
      })
    }
    if(!rail)train(v,1.457*cos(q),m?.639:.414,0,1.098,m)
  })
  model('room','纸板、封口和包裹','纸箱 包裹 礼物',(v,t,q,w)=>{
    const r=v.r,p=wave(t)
    if(w==='纸箱'){
      const jump=wave(t,.792,2.349,4.112,5.684),x=-2.613+3.291*jump
      // Four walls leave the inside hollow, so the kitten can climb in.
      r.box('ca7939',.735,.974,-.902,3.374,1.902,.118)
      for(const d of sides)r.box('ffb85b',.739+1.643*d,.934,.024,.157,1.824,1.849)
      r.box('e79242',.737,.943,1.024,3.405,1.859,.18)
      r.box('ffdb8b',.737,.944,1.133,.549,1.882,.04)
      for(const d of sides){
        r.group(.74+1.646*d,1.857,0,0,0,d*(.621-.239*p),1,()=>{
          r.box('fdb76c',d*.538,0,0,1.104,.114,1.876)
        })
      }
      v.pet('cat',x,.138+1.94*arc(jump)+.287*jump,.043,.811,{yaw:.382*(1-jump),arms:arc(jump),tilt:.173*sin(q*3)})
    }
    else{
      const gift=w==='礼物',c=gift?rose:wood
      r.box(gift?pink:'e9ab56',0,1.559,0,3.139,2.514,2.241)
      for(const d of sides)r.box(c,0,1.56,1.13*d,.437,2.535,.084)
      r.box(c,0,1.567,0,3.192,.379,2.298)
      r.box(gift?red:oak,0,2.898,0,3.367,.373,2.457)
      if(gift)for(const d of sides)arcTube(r,sun,.427*d,3.361,0,.46,.247,.123)
      else v.sign('快递',.674,1.774,1.189,1.306,.766,milk)
    }
  })
  action('road','装货、运送与交接','搬运 运输 快递',(v,t,q,w)=>{
    const p=wave(t,.313,2.936,3.928,5.948)
    if(w==='运输')truck(v,'卡车',-2.967+5.776*p,.012,0,1.231)
    else{
      const x=-2.751+3.564*p
      v.bot(x,.079+.157*abs(sin(5*q)),0,.941,{yaw:.438})
      const z=w==='快递'?ramp(.736,.995,p):0
      crate(v.r,x+.539+.628*z,1.483-.791*z,1.052,1.32)
      if(w==='快递')v.person(2.79,.04,0,.965,false,{hands:p})
    }
  })
  action('road','手推车与拉杆','推车 拉车',(v,t,q,w)=>{
    const {r}=v,p=wave(t,.083,3,4.316,5.94),pull=w==='拉车',d=pull?1:-1
    r.group(-1.433+2.819*p,0,0,0,-.137,0,1,()=>{
      v.person(1.629*d,.019,0,.957,false,{yaw:.786,walk:.685*sin(5*q),hands:.326})
      r.box(red,-d*.739,.941,0,2.18,.878,1.263)
      for(const a of sides)v.wheel(-d*.741+a*.743,.503,.551,.669,-t*4.23)
      r.rod(steel,[-d*.141,1.065,0],[d*1.393,1.693,.226],.074)
      if(!pull)r.box(metal,-.615,1.164,0,2.279,.227,1.442)
      for(const a of sides)v.apple(-d*.712+.41*a,1.596,.165,.429)
    })
  })
  action('road','扳手转动车轮','修车',(v,t,q)=>{
    v.car(-.628,.026,0,1.043,{spin:0})
    wrench(v.r,1.448,1.759,1.33,1.08,.177+.813*sin(3*q))
    if(t>1.557)v.sparkle(1.162,1.024,1.681,.832,(t-1.557)%1)
  })
}
module.exports=Object.assign(register,{tool,wrench,cog,scissors,bike,truck,train})
