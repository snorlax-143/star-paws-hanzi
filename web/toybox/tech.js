const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke}=require('./kit')
const {moon}=require('./nature')
function earth(r,x,y,z,s,q){
  r.group(x,y,z,.121,q,.236,s,()=>{
    r.ball('2386e9',0,0,0,1,1,1)
    // Longitude, latitude, E-W radius, N-S radius of the stylised landmasses.
    for(const [lo,la,a,b] of [[100,44,.68,.389],[114,27,.262,.3],[72,21,.229,.199],[52,51,.454,.291],[20,50,.36,.203],[23,10,.451,.369],[28,-19,.24,.326],[134,-24,.309,.218],[142,36,.046,.12],[-109,51,.489,.356],[-81,31,.414,.21],[-60,-7,.331,.343],[-68,-33,.178,.341],[-42,70,.196,.243],[-89,17,.141,.117],[-2,54,.062,.067],[106,-5,.318,.086]]){
      r.group(0,0,0,-la*PI/180,lo*PI/180-1.581,0,1,()=>r.ball(leaf,0,0,.911,a,b,.126+.082*max(a,b)))
    }
    for(const a of sides)r.ball(milk,0,.954*a,0,.379,.119,.379)
  })
}
function rocket(v,x,y,z,s,tilt=0){
  const {r,t}=v
  r.group(x,y,z,0,.122,tilt,s,()=>{
    r.mesh('pear',milk,0,0,0,.685,1.303,.686)
    cone(r,red,0,.923,0,.437,.547)
    cap(r,blue,0,.115,.622,.376,.177)
    cap(r,aqua,0,.115,.722,.262)
    r.ball(milk,-.065,.247,.764,.096)
    for(const a of sides)cone(r,red,.703*a,-.586,0,.265,.682,.302)
    r.drum(navy,0,-1.114,0,.426,.163)
    r.mesh('drop',gold,0,-1.518,0,.348,.517+.153*sin(t*13),.362,PI,0,0,-.364)
    r.mesh('drop',sun,0,-1.566,.22,.157,.297,.179,PI,0,0,-.691)
  })
}
function sat(r,x,y,z,s,q){
  r.group(x,y,z,0,-.236,.255+.257*sin(q),s,()=>{
    r.box(metal,0,0,0,.754,.764,.759)
    r.rod(cream,[0,.171,0],[0,.757,0],.059)
    r.ball(milk,0,.707,.023,.588,.117,.564)
    r.ball(gold,0,.962,0,.122)
    for(const d of sides){
      r.rod(steel,[.243*d,0,0],[.871*d,0,0],.101)
      r.box(cream,d*1.185,0,0,1.157,.825,.117)
      for(let a=0;a<6;a++)r.box('0e52b5',d*(.814+.368*(a%3)),a>2?.191:-.191,.077,.318,.341,.071)
    }
  })
}
function helicopter(v,x,y,z,s){
  const {r,t}=v
  r.group(x,y,z,0,-.212,.079*sin(t*3.1416),s,()=>{
    r.ball(red,.354,0,0,1.535,.921,.719)
    r.ball(aqua,.988,.172,0,1.056,.743,.745)
    r.box(cream,-1.416,.22,0,2.734,.304,.364,0,0,-.18)
    r.box(red,-2.638,.757,0,.453,1.31,.312,0,0,.317)
    r.box(milk,-2.588,.812,.179,1.178,.147,.067,0,0,t*13)
    r.drum(steel,.133,1.038,0,.157,.531)
    for(const d of sides){
      r.box(navy,.147,1.309,0,4.98,.096,.162,0,t*12.567+d*.785)
      r.rod(steel,[-1.053,-1.162,.496*d],[1.677,-1.163,.496*d],.071)
      for(const e of sides)r.rod(steel,[.162+e*.718,-.667,d*.236],[.218+e*.708,-1.162,d*.496],.076)
    }
    cap(r,milk,.081,-.166,.723,.314)
    r.mesh('star',gold,.081,-.177,.774,.236,.226,.069)
    v.eyes(.24,.109,1.092,.14)
  })
}
function pad(r,x,y,z,s,q){
  r.group(x,y,z,.084,0,.027,s,()=>{
    r.box(cream,0,.132,0,2.324,1.216,.741)
    for(const d of sides){
      r.ball(milk,d*1.128,-.137,0,.621,.911,.492,0,0,d*.381)
      cap(r,navy,.481*d,-.216,.387,.226)
      cap(r,steel,.481*d+.063*cos(q),-.211+.052*sin(q),.49,.157)
    }
    for(const angle of [0,halfPi])r.box(navy,-1.07,.198,.486,.187,.718,.136,0,0,angle)
    radial(4,(u,v,i)=>cap(r,[sun,pink,blue,mint][i],1.103+u*.263,.177+.284*v,.522+.038*sin(2*q+i),.125,.101))
    cap(r,aqua,0,.214,.394,.153)
  })
}
function keyboard(r,x,y,z,s,t){
  r.group(x,y,z,1.133,0,0,s,()=>{
    r.box(steel,0,0,0,3.639,.175,1.512)
    for(let i=0;i<40;i++){
      const col=i%10,j=Math.floor(i/10)
      if(j===3&&col>1&&col<8)continue
      const down=(Math.floor(t*12)%30)===i
      r.box(down?gold:i===0?red:milk,(col-4.5)*.342,down?.103:.187,(j-1.5)*.344,.315,.181,.298)
    }
    r.box(gold,0,.189,.504,1.994,.156,.287)
  })
}
function monitor(v,x,y,z,s,show='电脑'){
  const {r,t}=v,tv=show==='电视',code=show==='程序员'
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(steel,0,-1.09,0,.477,.694,.27)
    r.box(navy,0,-1.355,0,1.477,.126,.829)
    r.box(tv?cocoa:navy,0,0,0,3.65,2.168,.43)
    r.box(code?'1a3466':'56c5ff',0,.008,.234,3.412,1.917,.162)
    if(code){
      for(let j=0;j<5;j++){
        const k=.471+.599*((j+t*.79)%3)
        r.box(j%2?sun:mint,-1.33+.5*k,.544-j*.267,.344,k,.109,.046)
      }
    }else{
      r.box('64bd47',0,-.457,.331,3.308,.714,.114)
      r.ball(sun,-.984,.509,.334,.351,.351,.079)
      v.cloud(.537+.383*sin(t*2.094),.393,.342,.531)
      r.group(.194,.132+.144*sin(t*3.14),.426,0,0,0,.827,()=>v.smile(.122,.147))
    }
    cap(r,mint,1.497,-1.016,.231,.041)
    if(tv)for(const a of sides)r.rod(metal,[0,1,0],[.751*a,1.676,0],.044)
  })
}
function camera(r,x,y,z,s,cine=false){
  r.group(x,y,z,0,-.284,0,s,()=>{
    r.box(navy,0,.065,0,2.491,1.594,.931)
    r.box(steel,-.968,.114,.417,.417,1.506,.297)
    cap(r,metal,.148,0,.531,.804,.426)
    cap(r,navy,.148,0,.785,.696,.278)
    cap(r,'2267bc',.144,0,.929,.519,.131)
    cap(r,'103471',.144,0,1.008,.379,.041)
    r.ball('a9f5fd',.014,.194,1.026,.141)
    cap(r,red,.987,.569,.491,.119)
    if(cine){
      for(const d of sides){
        cap(r,steel,d*.608,1.322,0,.623,.482)
        radial(5,(u,v)=>cap(r,ink,d*.608+.374*u,1.321+.374*v,.234,.131))
      }
    }else{
      r.drum(metal,-.756,.905,0,.195,.178)
      r.box(steel,.053,.846,0,.698,.512,.395)
    }
  })
}
function phone(r,x,y,z,s,k){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(red,0,-.228,0,2.091,1.535,1.044,-.178)
    ring(r,milk,0,-.176,.512,.484,.114)
    radial(10,(u,v)=>cap(r,navy,.477*u,-.163+.479*v,.629,.042))
    r.group(0,.465+.582*k,0,0,0,k*.315,1,()=>{
      r.box('d41e49',0,.219,0,2.119,.342,.706)
      for(const d of sides)r.ball(rose,1.078*d,0,0,.427,.424,.448)
    })
    r.rope(navy,Array.from({length:28},(_,i)=>[-1.038-.429*sin(i*.116)-.059*sin(i*3),.496+.291*k-i*(.063+.009*k),.152*cos(i*2)]),.041)
  })
}
function clock(r,x,y,z,s,q,w='时间',hour=1){
  const stopwatch=w==='秒表',alarm=w==='闹钟',watch=w==='手表',tick=alarm?.094*sin(q*25):0
  r.group(x,y,z,0,0,tick,s,()=>{
    if(stopwatch){
      ring(r,metal,0,1.29,0,.361,.086)
      r.drum(red,0,1.133,0,.155,.3)
      r.rod(steel,[.566,.721,0],[.869,1.074,0],.127)
    }
    if(watch)for(const d of sides){
      r.box(blue,0,d*1.217,0,1.16,1.851,.371)
      for(let j=0;j<3;j++)r.box('1860c5',0,d*(1.243+j*.291),.17,1.09,.135,.062)
    }
    if(alarm)for(const d of sides){
      r.ball(red,d*.893,1.02,0,.492,.287,.456,0,0,d*-.54)
      r.rod(steel,[.52*d,-.639,0],[.866*d,-1.163,0],.126)
      r.rod(steel,[.535*d,.661,0],[.742*d,.964,0],.067)
    }
    cap(r,alarm?red:watch?blue:mint,0,0,0,1.101,.559)
    cap(r,cream,0,0,.297,.949,.103)
    radial(stopwatch?30:12,(u,v,i,a)=>r.box(i%3?navy:blue,.797*u,.797*v,.358,.057,i%3?.109:.2,.036,0,0,-a))
    for(const [c,a,d,z] of [[navy,q*.224+hour,.45,.394],[red,stopwatch?3*q:q,.723,.432]]){
      if(!stopwatch||c===red)r.rod(c,[0,0,z],[d*sin(a),d*cos(a),z],c===red?.045:.072)
    }
    cap(r,gold,0,0,.472,.114)
  })
}
function reel(r,x,y,z,s,q){
  cap(r,metal,x,y,z,s,.441*s)
  radial(5,(u,v)=>cap(r,ink,x+s*.611*u,y+s*.611*v,z+s*.222,.222*s,.033*s),q)
  cap(r,cocoa,x,y,z+s*.241,.119*s)
}
function film(r,x,y,z,s,q){
  r.group(x,y,z,0,0,.085,s,()=>{
    r.box(navy,0,0,0,3.866,1.3,.143)
    for(let i=-7;i<=7;i++){
      const u=.231*i+.179*(q%1)
      for(const d of sides)r.box(milk,u,.534*d,.076,.114,.134,.037)
      if(i%5===0){
        r.box('fff4c1',u,0,.081,1.066,.771,.042)
        r.mesh('star',gold,u+.132*cos(q+i),.101*sin(q+i),.133,.258,.267,.064,0,0,q*.51)
      }
    }
  })
}
function media(v,w,t,q){
  const {r}=v
  if(w==='胶片')return film(r,0,0,0,1,q)
  if(w==='放映机'){
    for(const d of sides){
      reel(r,d*.777,.785,.027,.756,q*2)
      r.rod(navy,[d*.486,-.636,0],[d*.951,-1.376,0],.079)
    }
    r.box(blue,0,-.35,0,2.353,1.084,.968)
    r.drum(ink,1.256,-.352,0,.348,.679,0,0,halfPi)
    cap(r,gold,-.673,-.359,.504,.163)
    return
  }
  if(w==='录像带'){
    r.box(navy,0,0,0,3.547,2.141,.483)
    for(const a of sides)reel(r,a*1.074,.249,.193,.452,q)
    r.box(milk,0,.201,.243,.973,.726,.053)
    r.box(red,0,.325,.268,.944,.138,.043)
    r.box(steel,0,-.763,.235,3.468,.299,.097)
    return
  }
  const rev=w==='快退',p=w==='暂停'?min(1,t):rev?(5.99-t):t
  r.box(navy,0,0,0,3.926,2.296,.354)
  r.box('0b589c',0,.141,.213,3.714,1.708,.135)
  if(w==='暂停')for(const a of sides)r.box(sun,.282*a,.154,.399,.33,1.062,.176)
  else for(const u of rev?[.434,-.434]:[0])r.mesh('cone',mint,u,.126,.418,.611,.419,.169,0,0,rev?halfPi:-halfPi)
  r.box(steel,0,-.914,.197,3.349,.082,.048)
  const x=-1.545+3.099*(p%3)/3
  cap(r,red,x,-.915,.251,.149)
  v.star(x,.808,.363,.186,p)
}
function labTube(r,x,y,z,s,u,q,c=mint){
  r.group(x,y,z,0,0,u,s,()=>{
    r.drum('c8f4ff',0,.125,0,.312,1.941)
    r.drum(milk,0,1.114,0,.404,.154)
    r.drum(c,0,-.231,0,.323,1.307)
    r.ball(c,0,-.864,0,.323)
    r.rod(milk,[-.183,-.702,.266],[-.183,.809,.266],.031)
    for(let i=0;i<3;i++){
      const k=(q*1.27+.314*i)%1
      r.ball(k<.664?cream:c,.147*sin(i*3.34),-.723+2.622*k,.294,.081)
    }
  })
}
function microscope(r,x,y,z,s,q){
  r.group(x,y,z,0,-.16,0,s,()=>{
    r.box(navy,0,-1.172,0,2.356,.246,1.392)
    arcTube(r,blue,-.048,-.19,0,1.036,.963,.234,-1.579,1.441)
    cap(r,navy,.822,.094,.188,.311,.206)
    cap(r,metal,.822,.094,.338,.192)
    r.box(steel,-.397,-.448,0,1.682,.132,.926)
    r.drum(milk,-.297,-.874,0,.372,.247)
    r.group(-.154,.546+.127*sin(q),0,0,0,-.306,1,()=>{
      r.drum(navy,0,.511,0,.197,.537)
      r.drum(cream,0,.244,0,.303,.815)
      r.drum(steel,0,-.222,0,.388,.188)
      r.drum(ink,0,-.357,0,.17,.329)
    })
  })
}
function register({model,action,idea}){
  model('night','地球仪与旋转轨道','地球 卫星',(v,t,q,w)=>{
    const satMode=w==='卫星'
    earth(v.r,satMode?-1.78:0,2.22,0,satMode?1.524:1.904,q)
    if(satMode)sat(v.r,1.432+.489*sin(q),2.267+1.094*cos(q),.638,1.214,q)
  })
  model('room','地图架与地球轮廓','世界地图 非洲',(v,t,q,w)=>{
    const {r}=v
    // Interrupted equirectangular globe on a classroom rail.
    const africa=w==='非洲',zoom=africa?1.234:1
    r.group(0,2.222,0,0,.082*sin(q),0,zoom,()=>{
      r.box(aqua,0,0,0,6.36,3.217,.174)
      for(const d of sides)r.drum(wood,0,1.644*d,0,.104,6.773,0,0,halfPi)
      for(const [x,y,a,b,tilt] of [[-1.993,.811,.84,.516,.186],[-1.752,.328,.419,.464,.512],[-1.226,-.448,.553,.545,-.181],[-1.294,-.915,.271,.484,-.201],[.188,.864,.481,.287,.336],[1.431,.813,1.156,.44,-.072],[1.489,.389,.581,.434,.223],[2.322,-.721,.451,.338,.311],[-1,1.168,.374,.26,.24],[-.914,-1.419,1.562,.084,0],[1.254,-1.423,1.463,.087,0]])r.ball(leaf,x,y,.129,a,b,.089,0,0,tilt)
      r.group(.283,.033,.143,0,0,0,africa?1.195+.173*sin(q*2):1,()=>{
        r.ball(africa?gold:leaf,-.051,.083,0,.553,.42,.107)
        r.ball(africa?gold:leaf,.112,-.246,0,.324,.554,.111,0,0,-.241)
        r.ball(africa?gold:leaf,.529,-.551,0,.059,.15,.082,0,0,-.289)
      })
    })
  })
  model('night','火箭喷口火焰','火箭',(v,t,q)=>rocket(v,1.343*sin(q),2.49-.324*cos(q),.273,1.095,-.58*cos(q)))
  model('night','舷窗与飞碟','飞碟',(v,t,q)=>{
    const {r}=v
    r.group(1.988*sin(q),2.198+.664*sin(q*2),0,0,.123,.245*cos(q),1.196,()=>{
      r.ball(aqua,0,.325,0,1.036,.958,1.036)
      r.ball(blue,0,0,0,2.167,.547,1.982)
      r.ball(metal,0,-.187,0,1.986,.479,1.973)
      radial(13,(u,v,i)=>r.ball(i%2?sun:pink,u*1.946,-.095,v*1.932,.143),q*2)
      face(v,0,.771,.969,.72)
    })
  })
  model('night','太空服失重翻滚','航天员',(v,t,q)=>{
    const {r}=v
    earth(r,3.416,.245,-1.241,1.781,q)
    r.group(-.44+1.126*sin(q),2.244+.471*sin(q*2),0,0,.131,.764*sin(q),1,()=>{
      r.box(steel,0,0,-.658,1.883,1.77,.621)
      r.ball(cream,0,-.252,0,.912,.988,.758)
      r.ball(milk,0,.848,0,1.142,1.13,1.044)
      r.ball(navy,0,.797,.701,.964,.806,.603)
      r.ball('3174a5',0,.812,.79,.875,.715,.555)
      r.ball(milk,-.266,1.149,1.281,.311,.13,.086,0,0,.387)
      face(v,0,.712,1.329,.883)
      r.box(metal,0,-.394,.736,.929,.513,.141)
      for(const d of sides){
        cap(r,d===1?red:mint,.202*d,-.42,.818,.096)
        r.group(.68*d,.084,0,.19,0,d*(.991+.371*sin(q*2)),1,()=>{
          r.rod(milk,[0,0,0],[0,-.899,0],.28)
          r.drum(red,0,-.707,0,.294,.106)
          r.ball(cream,0,-1.056,0,.347)
        })
        r.group(.372*d,-.981,0,d*.627*sin(q),0,d*.313,1,()=>{
          r.rod(cream,[0,0,0],[0,-.623,0],.331)
          r.ball(navy,0,-.657,.097,.384,.261,.559)
        })
      }
    })
  })
  model('night','月光与流星尾迹','流星 夜晚',(v,t,q,w)=>{
    moon(v,-2.691,3.067,-1.155,1.129)
    if(w==='流星'){
      const p=(t%3)/3,x=4.462-8.61*p,y=4.263-3.718*p
      for(let j=1;j<=9;j++)v.r.ball(j%2?gold:sun,x+j*.232,y+j*.104,0,.3-.029*j,.231-.022*j,.078)
      v.star(x,y,.067,.725,q,true)
    }else{
      v.pet('cat',.743,0,0,.87,{squint:1,tilt:.168*sin(q)})
      for(let i=0;i<3;i++)v.star(i*.791+.423,3.348+.399*sin(i+q),0,.173+.061*sin(q*2+i),q*.523)
    }
  })
  model('sky','旋翼与起落架','直升机',(v,t,q)=>helicopter(v,1.213*sin(q),2.2+.662*sin(q*2),0,1.21))
  action('road','轮子逐渐着地','降落',(v,t,q)=>{
    const p=wave(t,.073,3.129,4.767,5.927)
    v.plane(-2.842+4.267*p,3.667-2.682*p,0,1.083,-.187*sin(PI*p),-.351)
  })
  exhibit(model,'room','手柄摇杆与彩键','游戏手柄',(v,w,t,q)=>pad(v.r,0,0,0,1.455,q))
  exhibit(model,'room','成排的键帽','键盘',(v,w,t)=>keyboard(v.r,0,0,0,1.413,t),1,{turn:.205})
  exhibit(model,'room','屏幕、支架与外设','电脑 显示器 电视',(v,w,t,q)=>{
    monitor(v,0,w==='电脑'?.289:0,0,1.152,w)
    if(w==='电脑')keyboard(v.r,0,-1.493,.969,.754,t)
  },1,{turn:.216})
  action('room','编程与敲击按键','程序员',(v,t,q)=>{
    monitor(v,1.398,2.623,-.4,1.114,'程序员')
    keyboard(v.r,.796,.633,.638,.846,t)
    v.person(-1.8,.046,0,.954,true,{yaw:.273,tilt:.096*sin(4*q),right:.631+.217*sin(6*q)})
  })
  exhibit(model,'room','摇杆底座和转轴','操纵杆',(v,w,t,q)=>{
    const {r}=v
    r.box(navy,0,-.694,0,2.546,.681,1.864)
    r.drum(metal,0,-.362,0,.571,.265)
    r.group(0,-.297,0,.193*cos(q),0,.544*sin(q),1,()=>{
      r.drum(steel,0,.51,0,.145,1.326)
      r.ball(red,0,1.162,0,.496)
    })
    r.drum(sun,.832,-.325,.426,.241,.214)
  },1.328)
  exhibit(model,'room','鼠标移动与按键','鼠标',(v,w,t,q)=>{
    const {r}=v
    r.group(.379*sin(q*2),-.257,0,1.114,0,0,1.285,()=>{
      r.rope(navy,[[0,0,-.881],[0,0,-1.416],[.569,0,-1.718],[1.521,0,-1.604]],.051)
      r.ball(navy,0,0,0,.808,.416,1.179)
      for(const d of sides)r.box(d<0&&sin(q*4)>.19?mint:milk,.362*d,.275,-.443,.716,.332,1.081,-.134)
      r.ball(cream,0,.141,.266,.791,.417,.931)
      r.ball(blue,0,.464,-.671,.105,.133,.289)
    })
  })
  exhibit(model,'room','插脚与弯曲的电线','插头',(v,w,t,q)=>{
    const {r}=v
    r.box(cream,0,-.203,0,1.646,1.264,1.119)
    for(const d of sides)r.box(metal,d*.389,.892,0,.161,1.006,.375)
    r.drum(blue,0,-.897,0,.308,.344)
    r.rope(navy,[[0,-.895,0],[0,-1.311,0],[.587,-1.547,.14],[1.41,-1.412,.116],[1.764,-.896+.238*sin(q),0]],.117)
    v.r.mesh('star',gold,0,-.23,.581,.379,.376,.105)
  },1.18)
  exhibit(model,'room','磁盘、护片与标签','软盘',({r},w,t,q)=>{
    r.box('244e8b',0,0,0,2.451,2.507,.221)
    r.box(metal,.181+.173*sin(q),.717,.124,1.393,.927,.071)
    r.box(navy,.49+.173*sin(q),.707,.17,.31,.66,.062)
    r.box(cream,0,-.636,.124,1.832,1.169,.068)
    r.box(red,0,-.907,.18,1.824,.236,.058)
    for(const a of sides)r.box(steel,0,-.476+.101*a,.164,1.479,.036,.048)
  },1.288)
  idea('room','电池最后一格闪烁','电量低',(v,t,q)=>{
    const {r}=v
    r.box(steel,0,2.302,0,4.66,2.571,.734)
    r.box(navy,0,2.302,.266,4.289,2.234,.447)
    r.box(metal,2.419,2.302,0,.418,1.357,.623)
    r.box(sin(5*q)>.166?red:'852842',-1.703,2.302,.497,.683,1.983,.104)
    v.bot(3.095,.043,.759,.653,{tilt:.36,nod:.28})
  })
  exhibit(model,'room','镜头与卷轴','摄影机 摄像机',(v,w)=>camera(v.r,0,w==='摄影机'?-.521:0,0,1.193,w==='摄影机'))
  action('park','镜头对准小猫，按下快门','拍照',(v,t,q)=>{
    v.pet('cat',1.666,.036,0,1.068,{tilt:.122*sin(q*2)})
    camera(v.r,-1.489,2.183+.133*sin(q),0,1.241)
    for(const u of [1.318,3.731])if(t>u)v.sparkle(-.298,2.898,.942,1.212,t-u)
  })
  exhibit(model,'room','影片与放映设备','录像带 胶片 放映机',(v,w,t,q)=>media(v,w,t,q),1.19)
  idea('room','播放条与进度变化','播放 暂停 快退',(v,t,q,w)=>v.r.group(0,2.241,0,0,.138*sin(q),0,1.412,()=>media(v,w,t,q)))
  exhibit(model,'room','听筒和拨号盘','电话',(v,w,t,q)=>phone(v.r,0,0,0,1,wave(t)),1.248)
  exhibit(model,'room','送纸滚轮和听筒','传真机',({r},w,t,q)=>{
    r.box(cream,0,-.41,0,2.927,1.333,1.743)
    r.box(navy,0,.31,-.291,2.459,.36,.333)
    r.box(milk,.171,.422+.231*sin(q),-.25,1.63,1.739,.107,-.287)
    for(let i=0;i<4;i++)r.box(steel,.179,.616+.155*i+.231*sin(q),-.246-.042*i,1.181,.051,.149)
    r.box(metal,0,-.596,.821,2.448,.266,.188)
    for(let i=0;i<8;i++)r.box(i===3?mint:navy,(i%4)*.296-.114,-.31+.209*(i>>2),.87,.228,.133,.088)
    r.ball(navy,-1.296,0,.321,.349,.477,1.155)
  },1.217)
  exhibit(model,'room','表针与表盘','时间 秒表 手表 闹钟',(v,w,t,q)=>clock(v.r,0,0,0,1,q,w),w=>w==='手表'?.838:1.287)
  exhibit(model,'room','玻璃管里冒出气泡','试管',(v,w,t,q)=>labTube(v.r,0,0,0,1.454,.258*sin(q),q))
  exhibit(model,'room','调焦和移动物镜','显微镜',(v,w,t,q)=>microscope(v.r,0,0,0,1.336,q))
  action('room','实验与观察','科学家',(v,t,q)=>{
    v.person(-1.356,.044,0,.97,true,{tee:milk,yaw:.303,hands:.382,tilt:.088*sin(q)})
    labTube(v.r,-.286,1.94,.798,.692,-.25,q,pink)
    microscope(v.r,1.966,1.781,0,1.153,q)
  })
}
module.exports=Object.assign(register,{clock,earth,sat,rocket,helicopter,pad,keyboard,monitor,camera,phone,film,reel,labTube,microscope})
