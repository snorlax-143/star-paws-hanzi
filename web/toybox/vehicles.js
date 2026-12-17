// Toy worksite, local +X is the driver's forward direction and Y is up.
// All booms, buckets and scissor links use their actual pivots. The same
// poses work for a six-second cartoon and direct manipulation.
const {halfPi,TAU,clamp,ramp,arc,lerp}=require('../diorama')
const {milk,cream,gold,sun,ink,steel,blue,red,aqua,pink,leaf,sides}=require('../toys')
const {pebble,mound,crate,log,stone,dirt}=require('./earth')
const {sin,cos,PI,atan2,hypot}=Math
const orange='ff8611',yellow='ffb916',navy='16344d',metal='a5bdc9',slate='3a5067',rubber='25303d'
const tones=[yellow,orange,yellow,red,'ffbd19','1389df',yellow,'f26a22','50c6fd','1371e0',yellow,orange,'ffac0a','48b491',orange,'4ac799','f84d36','1687dc']
function beam(r,a,b,w,d,c){
  r.box(c,(a[0]+b[0])/2,(a[1]+b[1])/2,a[2],hypot(a[0]-b[0],a[1]-b[1])+w*.52,w,d,0,0,atan2(b[1]-a[1],b[0]-a[0]))
}
function hinge(r,x,y,z,w=.194){
  r.drum(navy,x,y,z,w,.148,halfPi)
  r.drum(metal,x,y,z+.054,w*.63,.104,halfPi)
  r.drum('fff6d4',x,y,z+.106,w*.36,.061,halfPi)
}
function piston(r,a,b){
  const p=a.map((u,i)=>lerp(u,b[i],.58))
  r.rod(metal,a,b,.061,.63)
  r.rod(slate,a,p,.104,.32)
  r.rod(cream,p,p.map((u,i)=>lerp(u,b[i],.093)),.104)
}
function stripe(r,x,y,z,w){
  r.box(yellow,x,y,z,w,.18,.043)
  for(let i=0;i<4;i++)r.box(navy,x+(i-1.5)*w*.223,y,z+.025,w*.105,.186,.025,0,0,-.48)
}
function cabin(v,x,y,z,s,c){
  const {r,t}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(c,0,.32,0,1.34,.66,1.21)
    r.box(navy,0,.984,0,1.286,.998,1.154)
    r.box('45cbef',.064,1.006,0,1.268,.743,1.205)
    r.box('247fb8',.083,.781,0,1.26,.32,1.207)
    for(const d of sides){
      for(const e of sides)r.box(c,.57*e,1,.58*d,.096,1,.094)
      r.box('bffffd',-.284,1.131,d*.616,.058,.366,.024,0,0,-.38)
      r.box('bffffd',-.127,1.193,d*.616,.041,.207,.024,0,0,-.38)
      r.box(navy,-.281,.481,d*.623,.238,.067,.048)
      r.box('ffe8a5',.675,.377,d*.442,.072,.18,.274)
      r.rod(slate,[.54,1.14,.6*d],[.54,1.243,.766*d],.039)
      r.box(ink,.53,1.12,.786*d,.128,.294,.155)
      r.ball(milk,.704,1.04,d*.211,.039,.16,.123)
      r.ball(navy,.734,1.033,d*.199,.039,.131*v.blink,.085)
      r.ball(milk,.762,1.089,d*.204,.021,.036,.036)
    }
    r.box(slate,.69,.26,0,.065,.218,.49)
    r.box(c,0,1.502,0,1.418,.212,1.287)
    r.drum(navy,-.357,1.629,.311,.15,.141)
    r.ball(sin(6*t)>0?'ff5e18':sun,-.357,1.736,.311,.127,.168,.127,0,0,0,-.26)
    r.ball(milk,-.339,1.807,.394,.049)
  })
}
function base(v,c,spin,options={}){
  const {r}=v
  const {tracks=false,w=3.65,axles=[-1.113,1.113],radius=.477,level=.824}=options
  r.box(slate,0,level-.164,0,w,.341,1.23)
  r.box(c,0,level+.043,0,w+.085,.246,1.535)
  for(const d of sides){
    r.box(steel,d*w*.48,level-.115,0,.216,.237,1.605)
    if(tracks){
      const width=w-.45
      for(const dx of sides)r.drum(rubber,(width*.5-.392)*dx,.414,.747*d,.408,.496,halfPi)
      r.box(rubber,0,.414,.747*d,width-.755,.812,.502)
      for(let i=0;i<6;i++){
        const x=(i/5-.5)*(width-.784)
        r.drum('617184',x,.409,d*1.003,.273,.11,halfPi)
        r.drum(i===0||i===5?yellow:metal,x,.409,d*1.063,.155,.081,halfPi)
      }
      for(let j=0;j<12;j++)for(const e of sides)
        r.box(slate,((j+spin%1+12)%12/12-.5)*(width-.56),.412+e*.377,d*.762,.159,.105,.544)
    }else for(const px of axles)v.wheel(px,radius,d*.746,radius/.693,spin,d===1?0:PI)
  }
}
function scoop(r,x,y,angle,c,load=0,rocks=dirt,width=1.73){
  r.group(x,y,0,0,0,angle,1,()=>{
    r.box(slate,.23,-.401,0,1.014,.158,width)
    r.box(c,-.229,-.063,0,.17,.815,width,0,0,.219)
    for(const e of sides)r.box(c,.148,-.081,width*.47*e,.888,.571,.115,0,0,-.35)
    for(let i=-2;i<=2;i++)r.box(metal,.754,-.387,i*width*.187,.301,.147,.149)
    if(load>.006)mound(r,.221,-.29,0,.415*load,rocks)
    hinge(r,-.117,-.12,width*.5,.144)
  })
}
function tipper(r,x,y,angle,c,load=0,rocks=stone){
  r.group(x,y,0,0,0,angle,1,()=>{
    r.box(c,1.09,.442,0,2.39,.822,1.554)
    r.box(c,1.077,.881,0,2.503,.187,1.71)
    for(let i=0;i<5;i++)r.box(c,.151+i*.464,.453,.803,.124,.711,.108,0,0,-.129)
    stripe(r,.432,.265,.898,.814)
    r.box(c,2.157,.715,0,.182,1.35,1.615)
    r.box(c,2.333,1.328,0,.657,.128,1.68)
    if(load>.001)mound(r,1.021,.858,0,.621*load,rocks,.72)
  })
}
function receiver(v,x,fill,palette=stone){
  v.r.group(x,0,-.224,0,-.082,0,.84,()=>{
    base(v,red,0)
    cabin(v,1.18,.936,0,1,red)
    tipper(v.r,-1.82,.978,0,yellow,fill,palette)
  })
}
function falling(r,x1,y1,x2,y2,t,palette=stone){
  for(let i=0;i<11;i++){
    const u=clamp((t-i*.037)*1.59)
    if(u<=0||u>=1)continue
    const x=lerp(x1,x2,u)+sin(i*4)*.248
    const y=lerp(y1,y2,u*u)+.121*arc(u)
    pebble(r,x,y,sin(i*2.43)*.461,.14+.068*cos(i),i,palette)
  }
}
function excavate(v,p,q,f){
  const {r}=v
  const c=tones[0]
  base(v,c,0,{tracks:true})
  r.drum(slate,0,1,0,1.01,.36)
  r.box(c,-.585,1.42,0,2.515,.741,1.61)
  r.box(navy,-1.483,1.902,0,.663,.551,1.423)
  for(let i=0;i<4;i++)r.box(slate,-1.656+i*.139,1.956,.741,.073,.264,.066)
  stripe(r,-1.351,1.365,.815,.872)
  cabin(v,-.475,1.347,.04,1.023,c)
  const sx=.37,sy=1.492, dx=3.298-.724*p+.496*q+.242*f,dy=1.418-.675*p+2.169*q-.091*f
  const hx=1.286+.196*p+.42*q,hy=3.528-.45*p+.86*q
  for(const d of sides){
    const z=.392*d
    const a=[sx,sy,z],b=[hx,hy,z],e=[dx,dy,z]
    beam(r,a,b,.438,.263,c)
    beam(r,b,e,.368,.26,c)
    piston(r,[sx+.233,sy,.535*d],[hx+.185,hy-.4,.535*d])
    piston(r,[hx-.25,hy+.13,.543*d],[dx-.357,dy+.623,.543*d])
  }
  hinge(r,sx,sy,.612);hinge(r,hx,hy,.597)
  r.group(dx,dy,0,0,PI,0,1,()=>scoop(r,.082,-.157,.15-.605*p+1.835*f,c,p-f,dirt,1.353))
  if(p<1)mound(r,3.042,0,0,.811*(1-.73*p))
  if(q>.009)receiver(v,8.046-4.58*q,ramp(.3,1,f),dirt)
  falling(r,2.719,2.416,3.048,1.59,f,dirt)
}
function loader(v,i,p,q,f){
  const {r}=v,c=tones[i],skid=i===14,twin=i===12
  const lift=skid?f*.61:twin?.4*f:q
  const turn=skid?1-p:twin?1-q:0
  const dig=skid?q:twin?f:p,tip=skid?f:twin?0:f
  r.group(0,0,0,0,-turn*PI,0,skid?.894:1,()=>{
    base(v,c,2.6*turn,{w:skid?2.47:3.42,axles:skid?[-.718,.719]:[-1.087,1.06],radius:skid?.445:.563})
    r.box(c,-.59,1.127,0,skid?1.324:2.186,.571,1.355)
    stripe(r,-.97,1.25,.703,.904)
    cabin(v,skid?-.052:-.285,1.02,0,1.152,c)
    const bx=2.26-.42*lift+.258*tip-(skid?.31:0),by=.57+2.16*lift
    for(const z of [-.728,.728]){
      beam(r,[.103,1.425,z],[bx,by,z],.237,.185,c)
      piston(r,[.867,.94,z],[bx-.28,by+.041,z])
    }
    hinge(r,.103,1.425,.794)
    scoop(r,bx,by,.297*dig-.978*tip,c,skid?0:dig-tip,twin?dirt:stone)
    if(twin){
      const u=1.23*p
      beam(r,[-1.546,1.514,0],[-2.15,3.217-.686*u,0],.335,.43,c)
      beam(r,[-2.15,3.217-.686*u,0],[-3.105,1.716-.812*u,0],.293,.345,orange)
      scoop(r,-3.184,1.606-.798*u,.31*p,c,.55*p,dirt,1.21)
      hinge(r,-2.15,3.217-.686*u,.236)
    }
  })
  if(skid){
    // The ball stays on the ground until the scoop reaches it. Once the
    // arm tips, it rolls out to the puppy and bounces at the puppy's paws.
    const u=1-ramp(0,.96,q)
    const x=1.947+.996*u+1.644*f
    const y=.478+.341*(1-u)+.567*arc(f)-.231*f+.158*arc(ramp(.72,1,f))
    v.ball('basket',x,y,.041,.453,2.522*q-4.728*f)
    v.pet('dog',4.32,.097+.427*arc(f),-.05,.586,{yaw:-.43,arms:.5*f})
    if(f>.441)v.sparkle(3.74,.733,.411,1.013,(f-.441)*1.82)
  }else{
    if(dig<1)mound(r,2.748,0,0,.688*(1-dig),twin?dirt:stone)
    if(twin){
      r.ball('834c39',-2.746,.063,.005,.849*p,.131,.493)
      mound(r,-2.836,0,0,.631*(1-.88*p))
    }else{
      receiver(v,6.325-2.928*q,ramp(.27,1,f))
      falling(r,2.635,2.404,3.036,1.51,f)
    }
  }
}
function roads(v,i,p,q,f){
  const {r}=v,c=tones[i]
  const roller=i===4,grade=i===10,plane=i===11,sweep=i===15,bull=i===1
  const travel=(p+q+f)*1.314,dx=travel-2.136
  const blade=bull?2.03:grade?.226:plane?-1.72:roller?1.16:1.703
  const front=dx+blade
  for(let j=-10;j<11;j++){
    const x=.445*j,u=ramp(x-.44,x+.442,front)
    if(sweep){
      if(u<1)r.mesh('leaf',j%2?'e16b1d':'ffad0e',x+.158*sin(j)+.37*u,.092+.22*arc(u),(.635*sin(7*j))*(1-u),.193*(1-u),.297*(1-u),.082,halfPi,0,j+u*9)
    }else if(!bull){
      const h=.172+(plane?0:(.281+.055*sin(j*2))*(1-u))
      r.box(grade?'daa05c':plane?'424963':'7794ad',x,h*.5,-.03,.474,h,2.151)
      if(plane)r.box(slate,x,.131,0,.469,.17+u*.05,2.293)
      if((plane||roller)&&j%2===0)r.box(milk,x,h+.065,1.038,.358*u,.047,.126)
      if(grade&&u<1)pebble(r,x,h,cos(j*6.719)*.536,.206*(1-u),j+10,dirt)
    }else if(u>.001)r.box('ce9451',x,.048,0,.485,.141*u,2.128)
  }
  r.group(dx,bull||sweep?0:.169,0,0,0,0,1,()=>{
    if(roller){
      base(v,c,-travel*2,{w:2.74,axles:[-.96],radius:.576})
      cabin(v,-.482,1,0,1.15,c)
      r.box(c,-1.26,1.221,0,.731,.544,1.327)
      r.drum(metal,1.197,.796,0,.799,1.918,halfPi)
      for(const z of [-.983,.983]){
        r.drum(slate,1.197,.796,z,.583,.107,halfPi)
        beam(r,[.054,.919,z],[1.215,.798,z],.378,.168,c)
        hinge(r,1.197,.796,1.081,.293)
      }
      for(let j=0;j<5;j++)r.drum(metal,1.197+sin(j*1.257-travel)*.443,.796+cos(j*1.257-travel)*.443,1.052,.061,.05,halfPi)
    }else if(grade){
      base(v,c,-travel*2,{w:2.62,axles:[-1.247,-.255,2.181]})
      cabin(v,-.69,.956,0,1.11,c)
      r.box(c,-1.596,1.184,0,.551,.724,1.197)
      beam(r,[-.341,1.521,0],[2.197,.787,0],.266,.594,c)
      const h=.765-.394*p+.373*f
      r.rod(steel,[.534,1.165,0],[.534,h,0],.174)
      r.box(c,.54,h,0,.169,.731,2.29,0,.44,-.183)
      r.box(metal,.521,h-.312,0,.197,.187,2.331,0,.44,-.183)
    }else if(plane){
      base(v,c,-travel*2,{tracks:true,w:3.289})
      cabin(v,-.485,1.016,0,1.04,c)
      r.box(c,.975,1.495,0,1.572,.917,1.743,0,0,.208)
      mound(r,1.055,1.874,0,.617*(.43+.61*p-.736*f),stone,.63)
      falling(r,1.164,3.923,1.047,2.118,p)
      r.box(slate,-1.798,.366,0,.524,.551,2.38)
      stripe(r,1.01,1.483,.884,1.276)
    }else if(sweep){
      base(v,c,-travel*2)
      cabin(v,1.18,.954,0,1,c)
      r.box(cream,-.624,1.55,0,2.159,1.324,1.522)
      r.box(c,-.694,1.246,0,2.05,.447,1.582)
      for(const a of sides){
        const x=1.883,z=a*.851
        r.drum(slate,x,.318,z,.539,.167)
        r.drum(c,x,.419,z,.328,.193)
        for(let n=0;n<12;n++){
          const b=n*PI/6+v.t*(7*p)*(1-f*.971)
          r.rod(n%2?steel:navy,[x+.376*sin(b),.252,z+.376*cos(b)],[x+.624*sin(b),.058,z+.624*cos(b)],.083)
        }
      }
    }else{
      base(v,c,-travel*2,{tracks:true,w:3.132})
      cabin(v,-.494,1.017,0,1.133,c)
      r.box(c,.966,1.335,0,1.131,.781,1.395)
      r.box(navy,1.509,1.353,0,.14,.635,1.091)
      for(let j=0;j<4;j++)r.box(navy,.569+j*.17,1.342,.711,.081,.488,.05)
      for(const d of sides){
        const z=d*.877
        piston(r,[.435,1.193,z],[1.935,.644,z])
        beam(r,[.38,.449,z],[2.007,.385,z],.189,.157,slate)
      }
      r.box(c,2.023,.749,0,.311,1.374,2.485,0,0,.092)
      r.box(metal,2.138,.172,0,.323,.296,2.63)
      stripe(r,2.071,1.117,1.265,.253)
      mound(r,2.949,0,0,.912,dirt,1-.794*f)
    }
  })
}
function unload(v,i,p,q,f){
  const {r}=v,c=tones[i],mixer=i===5
  const reverse=mixer?0:1.18*(1-p)
  r.group(reverse,0,0,0,0,0,1,()=>{
    base(v,c,mixer?0:p*2.474,{w:4.129,axles:[-1.465,-.457,1.449]})
    cabin(v,1.398,.981,0,1.058,c)
    if(!mixer){
      piston(r,[.35,.956,0],[1.362*cos(q*.828)-1.952,1.226+1.362*sin(q*.828),0])
      tipper(r,-1.954,1.026,.886*q,yellow,1-f)
      for(const d of sides)r.ball(p>.03&&p<1?sun:red,-2.118,.874,d*.729,.084)
    }
  })
  if(mixer){
    r.group(-.714,1.964,0,0,0,-.336,1,()=>{
      r.ball(milk,0,0,0,1.442,1.123,1.123)
      r.drum(blue,-.014,0,0,1.138,.391,0,0,halfPi)
      for(let j=0;j<6;j++){
        const a=j*TAU/6+9*q+f
        r.group(0,0,0,a,0,0,1,()=>{
          r.box(j%2?red:blue,0,.936,0,1.67,.201,.389,0,0,0)
          r.ball(j%2?gold:aqua,0,1.126,.049,.134)
        })
      }
      r.drum(slate,-1.226,0,0,.621,.359,0,0,halfPi)
      r.drum(metal,-1.427,0,0,.578,.138,0,0,halfPi)
    })
    r.box(steel,-2.278,1.764,0,1.24,.192,.817,0,0,.397)
    falling(r,-2.093,3.823,-1.773,2.537,p)
    // A continuous ribbon of wet mix turns into a smooth slab.
    for(let j=0;j<16;j++){
      const u=j/15,k=ramp(u*.345,u*.345+.07,f)*(1-ramp(.611+u*.281,.715+u*.281,f))
      if(k>.001)r.ball('8794a8',-2.794-.41*u,1.495-1.293*u,.019,.188*k,.19*k,.264*k)
    }
    if(f>.009)r.box('9faec1',-3.146,.176,.016,2.465*f,.331,2.181*f)
  }else{
    falling(r,-2.563,1.766,-3.213,.331,f)
    if(f>.005)mound(r,-3.119,0,.06,.873*f,stone,.934)
  }
}
function raise(v,i,p,q,f){
  const {r}=v,c=tones[i],truss=i===16
  base(v,c,0,{tracks:truss,w:3.711})
  cabin(v,-.921,1.02,0,1.019,c)
  const x=2.459-.78*f,y=4.152+.576*q
  if(truss){
    for(const z of [-.266,.266]){
      const a=[.217,1.318,z],b=[x,y,z],dx=b[0]-a[0],dy=b[1]-a[1]
      for(const d of sides)beam(r,[a[0]+.191*d,a[1]-.136*d,z],[x+.191*d,y-.136*d,z],.111,.124,c)
      for(let j=0;j<8;j++){
        const u=j/8,d=j%2?1:-1
        beam(r,[a[0]+dx*u+.187*d,a[1]+dy*u-.14*d,z],[a[0]+dx*(u+.125)-.187*d,a[1]+dy*(u+.125)+.14*d,z],.079,.09,c)
      }
    }
    r.rod(navy,[-1.421,1.742,-.5],[x,y,-.163],.035)
  }else{
    for(const d of sides){
      r.box(metal,.732,.582,1.175*d,.324,1.066,.317)
      r.drum(slate,.732,.081,1.175*d,.349,.166)
    }
    beam(r,[.233,1.175,0],[x,y,0],.346,.321,slate)
    beam(r,[.233,1.175,0],[.197+x*.625,1.127+(y-1.1)*.654,0],.581,.551,c)
    piston(r,[1.172,1.027,0],[x*.58,1.172+(y-1.2)*.57,0])
  }
  r.box(c,.151,1.361,0,.91,.842,1.381)
  hinge(r,x,y,.167,.262)
  const high=1.622*q-1.07*f,hy=1.477+1.628*(1-p)+high
  r.rod(slate,[x,y,0],[x,hy,0],.032)
  r.box(yellow,x,hy,0,.451,.374,.405)
  stripe(r,x,hy,.216,.405)
  r.rope(ink,[[x,hy-.17,0],[x+.117,hy-.415,0],[x-.057,hy-.454,0],[x-.139,hy-.347,0]],.061)
  if(p>.895)for(const d of sides)r.rod(steel,[x,hy-.392,0],[x+d*.936,.369+high,0],.041)
  if(truss){
    r.box(steel,x,.38+high,0,2.646,.537,.415)
    for(const d of sides)r.box(metal,x,.38+high+d*.248,0,2.722,.122,.738)
  }else log(r,x,.38+high,0,1)
  if(f>.02)for(const d of sides)r.box('ad7746',x+d*.831,.274,-1.145*(1-f),.261,.568,1.169)
}
function lift(v,p,q,f){
  const {r}=v,c=tones[7],h=.162+1.796*q-1.758*f
  r.group(-.967*(1-p),0,0,0,0,0,1,()=>{
    base(v,c,-2.015*p,{w:2.851})
    cabin(v,-.35,.949,0,1.146,c)
    for(const d of sides){
      r.box(slate,1.34,1.791,.541*d,.168,3.371,.157)
      r.box(metal,1.53,1.786,.541*d,.103,3.415,.117)
      r.box(slate,1.647,h+.585,.406*d,.159,1.318,.189)
      r.box(slate,2.274,h,.406*d,1.466,.17,.225)
    }
    r.box(c,1.602,h+.532,0,.25,.241,1.268)
  })
  const x=2.362
  r.box('bd7340',x,h+.186,0,1.451,.142,1.213)
  crate(r,x,h+.794,0)
  for(let j=0;j<3;j++)v.apple(x+(j-1)*.38,h+1.344,.12,.229+.041*sin(j*4))
}
function rain(v,p,q,f){
  const {r}=v,c=tones[8]
  base(v,c,0)
  cabin(v,1.158,.968,0,.99,c)
  r.drum(cream,-.746,1.77,0,.783,2.18,0,0,halfPi)
  for(const d of sides)r.drum(c,-.746+.772*d,1.77,0,.812,.186,0,0,halfPi)
  v.drop(-.74,1.797,.794,.373,false)
  r.drum(steel,-.764,2.583,0,.278,.206)
  r.rod(slate,[-1.767,1.766,0],[-2.249,1.936+.29*p,0],.119)
  r.group(-.763,2.864,0,0,0,-p*4.71,1,()=>{
    for(const d of sides)r.box(red,0,0,0,.681,.091,.091,0,0,d*.785)
    r.mesh('hoop',red,0,0,0,.361,.17,.361,halfPi)
  })
  for(let j=0;j<4;j++){
    const x=-3.235+cos(j*3.61)*.624,z=sin(j*2.14)*.566
    v.flower(x,.01,z,.921+.11*sin(j*5),j%2?pink:sun,-.188+.22*q+.949*f,f>.48)
  }
  const wet=(.26*ramp(.84,1,p)+.74*q)*(1-f)
  if(wet>0)for(let j=0;j<36;j++){
    const k=(v.t*1.39+j*.207)%1
    r.ball(aqua,-2.205-k*(.44+1.043*q+sin(j*2.183)*.511),2.183-1.8*k*k+.388*arc(k),cos(j*3.19)*k*.716,wet*.068,wet*.121,wet*.069,0,0,-.521+k*1.567)
  }
}
function platform(v,i,p,q,f){
  const {r}=v,scissor=i===17,c=tones[i]
  base(v,c,0,{w:scissor?2.92:3.67})
  if(scissor){
    const height=.596+1.82*(p-f),px=cos(v.t*1.047)*.023
    for(let j=0;j<3;j++){
      const y=1+j*height/3,d=Math.sqrt(1.52**2-(height/3)**2)
      for(const side of sides)beam(r,[-d*.5*side,y,.51],[d*.5*side,y+height/3,.51],.142,.234,side===1?steel:metal)
      hinge(r,0,y+height/6,.632,.116)
    }
    r.box(blue,0,1+height,0,2.52,.17,1.451)
    for(let j=-1;j<=1;j++)r.box(orange,1.189*j,1.395+height,.568,.082,.751,.082)
    r.box(orange,0,1.767+height,.568,2.489,.086,.093)
    v.pet('dog',px,1.114+height,0,.423,{yaw:.31,nod:-.14*q,arms:.853*q})
    v.tree(2.406,0,-.953,1.018)
    v.apple(1.387-.715*q,3.653+.245*q-1.85*f,.183,.374,.16)
  }else{
    cabin(v,-.991,.971,0,1.043,c)
    const x=1.97+.517*p,y=1.394+1.706*p
    beam(r,[-.047,1.281,0],[.722,2.261+p*1.473,0],.373,.391,c)
    beam(r,[.722,2.261+p*1.473,0],[x,y,0],.33,.352,'fd8227')
    hinge(r,.722,2.261+p*1.473,.21)
    r.box(gold,x,y,0,1.161,.583,1.023)
    v.bot(x,y+.23,0,.383,{yaw:.41,wave:q})
    r.drum(steel,3.623,1.979,0,.094,3.94)
    r.drum(slate,3.623,.325,0,.182,.642)
    r.box(slate,3.314,3.931,0,.891,.152,.343)
    r.ball(f?sun:metal,3.082,3.805,0,.285,.221,.298,0,0,0,f?-.83:.179)
    if(f)v.sparkle(3.083,3.823,.33,.841,(v.t*.89)%1)
  }
}
function drill(v,p,q,f){
  const {r}=v
  base(v,tones[13],0,{tracks:true})
  cabin(v,-.738,.996,0,1.032,tones[13])
  r.box(tones[13],1.177,2.211,0,.481,4.437,.514)
  for(let j=0;j<9;j++)r.box(slate,1.177,.245+j*.455,.265,.437,.098,.097)
  const x=1.947,y=1.355-1.93*q+2.316*f
  r.box(yellow,x-.277,y+2.328,0,1.167,.463,.538)
  r.drum(slate,x,y+.951,0,.127,2.32)
  for(let i=0;i<36;i++){
    const a=i*.584+v.t*5*p*(1-f)
    r.rod(i%12<6?metal:steel,[x+.267*sin(a),y+.049*i,.267*cos(a)],[x+.267*sin(a+.59),y+.049*(i+1),.267*cos(a+.59)],.143)
  }
  if(q>.118){
    r.drum('56321d',x,.04,0,.517*q,.102)
    for(let i=0;i<14;i++){
      const a=i*2.394
      pebble(r,x+.816*sin(a),.079+.21*arc(q),.891*cos(a),.174*q,i,dirt)
    }
  }
}
const layout=[
  [-1.91,.99],[-.37,1.08],[-1.668,.935],[1.048,1.064],[-.05,1.17],[1.032,1.013],[-.85,.945],[-.674,1.107],
  [1.12,1.14],[-.924,.992],[0,1.16],[.08,1.152],[-.072,1.024],[-.638,1.031],[-.96,.976],[-.103,1.144],[-.984,.947],[-.636,.943]
]
function work(v,i,pose,yaw=-.203,scale=1){
  const {r}=v,[x,s]=layout[i]
  const p=clamp(pose),q=clamp(pose-1),f=clamp(pose-2)
  r.group(x*scale,.043,0,0,yaw,0,s*scale,()=>{
    switch(i){
      case 0:return excavate(v,p,q,f)
      case 2:case 12:case 14:return loader(v,i,p,q,f)
      case 1:case 4:case 10:case 11:case 15:return roads(v,i,p,q,f)
      case 3:case 5:return unload(v,i,p,q,f)
      case 6:case 16:return raise(v,i,p,q,f)
      case 7:return lift(v,p,q,f)
      case 8:return rain(v,p,q,f)
      case 9:case 17:return platform(v,i,p,q,f)
      case 13:return drill(v,p,q,f)
      default:throw Error('No vehicle '+i)
    }
  })
}
function cycle(t){return ramp(.37,1.45,t)+ramp(1.83,3.29,t)+ramp(3.52,4.68,t)-3*ramp(5.18,6,t)}
const siteTheme=i=>[8,9,17,14].includes(i)?'park':'road'
module.exports={work,cycle,siteTheme,cabin,base,beam,hinge,piston,scoop,tipper,tones,stripe}
