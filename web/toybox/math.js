const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {melon}=require('./life')
const {pebble}=require('./earth')
const {bird,feather}=require('./wild')
const {bridge,waterway}=require('./outdoors')
const {bug}=require('./aquatic')
function coin(r,x,y,z,s,q=0){
  r.group(x,y,z,0,q,0,s,()=>{
    cap(r,'e68b15',0,0,0,1.014,.269)
    for(const d of sides){
      cap(r,sun,0,0,d*.138,.914,.051)
      ring(r,gold,0,0,d*.162,.849,.037)
      r.group(0,0,.193*d,0,d<0?PI:0,0,1,()=>r.label('1',0,0,0,.959,1.28,'9c4f08'))
    }
  })
}
function diamond(r,x,y,z,s,q){
  r.group(x,y,z,0,q,0,s,()=>{
    cone(r,'138ddd',0,-.326,0,1.197,.797,1.182,true)
    r.drum(water,0,.393,0,1.198,.206)
    cone(r,aqua,0,.655,0,1.171,.256)
    r.drum('7afbff',0,.744,0,.738,.221)
    radial(8,(u,v,i)=>{
      r.rod(i%2?'a9ebff':'59fcff',[0,-1.097,0],[1.164*u,.386,1.164*v],.037)
      r.rod('d7fdff',[1.166*u,.386,1.166*v],[.707*u,.817,.707*v],.057)
    })
  })
}
function spring(r,x,y,z,s,h,q,c=steel){
  r.rope(c,Array.from({length:77},(_,i)=>{
    const a=q+TAU*i/12
    return [x+s*cos(a),y+i*h/76,z+s*sin(a)]
  }),s*.13)
}
function balance(v,p,weigh=false){
  const {r}=v,a=.351*p
  r.drum(blue,0,.221,0,.811,.329)
  r.drum(oak,0,1.636,0,.165,2.918)
  r.box(gold,0,2.993,0,4.693,.233,.294,0,0,-a)
  cap(r,red,0,2.976,.196,.261)
  for(const d of sides){
    const x=d*2.127*cos(a),y=2.993-sin(a)*d*2.127
    for(const b of sides)r.rod(steel,[x,y,.029],[x+b*1.092,y-1.771,.041],.043)
    r.ball(gold,x,y-1.793,0,1.199,.164,.871)
    if(weigh){
      if(d>0)v.apple(x,y-1.041+(1-p)*1.619,0,.721)
      else r.drum(steel,x,y-1.335,0,.399,.642)
    }else if(d<0)feather(r,x,y-1.005,.341,.738,cream,-.468)
    else pebble(r,x,y-1.208+(1-p)*.877,.121,.776,4)
  }
}
function arrow(r,x,y,z,s,a,c=gold){
  r.group(x,y,z,0,0,a,s,()=>{
    r.box(c,0,-.405,0,.462,1.787,.329)
    for(const d of sides)beam(r,c,[.842*d,.158,0],[0,1.136],.438,.33)
  })
}
function paint(r,x,y,z,s,q,selected){
  r.group(x,y,z,0,.073,.266,s,()=>{
    r.ball(oak,0,0,0,2.315,1.638,.266)
    r.ball(cocoa,-.785,-.339,.181,.452,.289,.174)
    radial(8,(u,v,i)=>{
      const c=['ed2725','ff7411','ffe623','4cb925','2a99ff','8145de','191835',milk][i],k=selected===i?.549+.077*sin(q*2):.357
      r.ball(c,1.622*u,1.099*v,.262,k,.926*k,.224)
    })
  })
}
function halves(v,w,k){
  const {r}=v,citrus=w==='半个'
  for(const a of sides){
    const s=citrus?1.279*(1.079-.748*k*max(0,a)):1.256
    r.group(a*(.754+1.173*k),2.12,.01,0,1.551*a*k,0,s,()=>{
      r.ball(citrus?'ff9315':red,.155*a,0,0,.617,1.116,1.071)
      r.group(-.477*a,0,0,0,-halfPi*a,0,1,()=>{
        cap(r,citrus?'ff8217':red,0,0,-.037,1.082,.122)
        cap(r,cream,0,0,.022,1.017,.091)
        if(citrus){
          cap(r,'ffab27',0,0,.084,.966,.074)
          radial(9,(u,v)=>r.rod(cream,[0,0,.143],[.97*u,.97*v,.143],.024))
        }else{
          for(const d of sides)r.mesh('drop',cocoa,.139*d,0,.121,.086,.183,.085,0,0,d*.425)
          r.rod(wood,[0,.912,0],[.092,1.361,0],.069)
          blade(r,.326,1.252,.057,.437,leaf,.373)
        }
      })
    })
  }
}
function hourglass(r,x,y,z,s,q){
  const k=(q/PI)%1
  r.group(x,y,z,0,0,PI*ramp(.81,1,k),s,()=>{
    for(const d of sides){
      r.drum(wood,0,d*1.296,0,1.003,.202)
      r.drum(oak,d*.879,0,0,.064,2.467)
      const a=d>0?1-min(1,k*1.248):min(1,k*1.248)
      for(const j of sides)r.rod(metal,[.081*j,0,0],[.774*j,1.228*d,0],.049)
      if(a>.001)cone(r,gold,0,d*(d===1?.624*a:1.196-.579*a),0,.749*(d===1?a:1),.581*a,.722*(d===1?a:1),d===1)
    }
    for(let j=0;j<8;j++)r.ball(sun,0,-((k*5+j/8)%1),.068,.054)
  })
}
function register({model,action,idea}){
  exhibit(model,'room','转动的硬币','一元 硬币',(v,w,t,q)=>{
    if(w==='一元')coin(v.r,0,0,0,1.565,q)
    else for(let i=-1;i<=1;i++)coin(v.r,i*1.762,.299*sin(q*2+i),0,.841,.524*sin(q+i))
  })
  model('room','打开宝箱，金币飞出','财富',(v,t,q)=>{
    const k=wave(t,.276,1.522,4.199,5.692)
    v.box(0,0,0,1.716,wood,'',k)
    for(let j=0;j<7;j++)coin(v.r,2.449*k*sin(2.44*j+q),1.182+k*(1.667+.865*cos(q*3+j)),.659,.443,q*2+j)
  })
  exhibit(model,'room','镶嵌与切面','钻石 戒指',(v,w,t,q)=>{
    if(w==='戒指'){
      ring(v.r,gold,0,-.476,0,.843,.134)
      diamond(v.r,0,.696,0,.675,q)
    }else diamond(v.r,0,0,0,1.064,q)
    v.sparkle(.569,.727,1.008,.471,t%1,4)
  },1.231)
  exhibit(model,'room','上下两端的沙量变化','沙漏',(v,w,t,q)=>hourglass(v.r,0,0,0,1.29,q))
  model('room','线圈受压弹起小车','弹簧',(v,t,q)=>{
    const h=.274+1.655*abs(sin(q*2))
    spring(v.r,0,.213,0,.751,h,q)
    v.car(0,.263+h,0,.705,{yaw:-.297})
  })
  idea('room','天平两端的重量','轻重 称重',(v,t,q,w)=>balance(v,wave(t,.417,2.241,4.425,5.991),w==='称重'))
  idea('room','箭头转向不同方向','向上 向下 相反',(v,t,q,w)=>{
    if(w==='相反'){
      const p=wave(t)
      for(const d of sides)arrow(v.r,(1.474+.831*p)*d,2.22,0,1.166,-d*halfPi,d===1?red:blue)
    }else{
      const d=w==='向上'?1:-1,k=wave(t,.154,2.179,3.519,5.942)
      arrow(v.r,1.267,2.144+.507*(2*k-1)*d,0,1.146,d===1?0:PI,red)
      v.balloon(-1.479,2.439+.974*(2*k-1)*d,0,.981,blue,.125,true)
    }
  })
  idea('park','苹果依次跳起','几个 数一数 多少',(v,t,q,w)=>{
    const split=w==='多少',n=split?5:w==='几个'?4:5
    for(let i=0;i<n;i++){
      const x=split?(i<2?-2.969+i*1.528:.757+(i-2)*1.368):(i-(n-1)/2)*1.671
      const k=arc(ramp(i+.142,i+.999,t))
      v.apple(x,1.521+k*.71,0,.696+.191*k,.109*sin(2*q+i),true)
      if(!split&&t>i+.477)v.sign(String(i+1),x,3.519,.313,.918,.989,cream)
    }
    if(split)v.r.box(cream,-.212,2.192,0,.133,3.864,.261)
  })
  idea('park','小鸭按大小排成行','从小到大 最小',(v,t,q,w)=>{
    for(let j=0;j<3;j++)bird(v,'鸭子',j*2.719-2.896,.12+.25*abs(sin(3*q+j)),0,.689+.336*j)
    if(w==='最小')arrow(v.r,-2.932,3.218+.166*sin(2*q),0,.593,PI,red)
  })
  idea('road','两辆小车并排开来','相同 一样',(v,t,q,w)=>{
    for(const d of sides)v.car(d*2.277+.44*sin(q),.242+.092*sin(q*4),0,.811,{yaw:-.491,body:w==='一样'?gold:red})
  })
  idea('park','两个西瓜的个头','又大又圆',(v,t,q)=>{
    melon(v,-1.581,1.853+.096*sin(q*2),0,1.596)
    melon(v,2.179,.986,0,.893)
  })
  action('room','切面和种子','半个 切开 分开',(v,t,q,w)=>halves(v,w,wave(t,.651,2.417,4.396,5.928)))
  idea('room','杯中水位变化','有水',(v,t,q)=>{
    const {r}=v,h=1.066+wave(t)*1.414
    r.drum(water,0,.493+h*.5,0,1.078,h)
    for(const d of sides){
      r.drum('cff7ff',0,1.976+d*1.54,0,1.171,.127)
      r.drum(milk,d*1.13,1.987,0,.047,3.103)
    }
    for(let i=0;i<4;i++)v.bubble(-.673+.447*i,.739+(h-.376)*((q+i*.27)%1),1.038,.116)
    v.drop(0,3.895+.254*sin(4*q),.432,.392,false)
  })
  idea('park','两棵树的远近','远近',(v,t,q)=>{
    const a=.42*sin(q)
    v.tree(-1.753,.02,1.271,1.094+a*.257)
    v.tree(1.667,1.116,-3.731,.547-a*.258)
    for(let i=0;i<8;i++)v.r.ball(cream,-.818+.344*i,.11,.671-i*.596,.169,.091,.116)
  })
  idea('pond','两岸接起来','连接',(v,t,q)=>{
    const k=wave(t)
    waterway(v.r,q)
    for(const d of sides)v.r.box(leaf,d*4,.611,0,2.317,1.362,2.573)
    v.r.group(0,.169,0,0,0,0,.06+.789*k,()=>bridge(v.r,0,0,0,1),.73,.701)
  })
  idea('room','边、角和闭合的线条','正方形 菱形 三角形 圆圈',(v,t,q,w)=>{
    const {r}=v,tri=w==='三角形',square=w==='正方形'
    r.group(0,2.242,0,0,.241*sin(q),0,1,()=>{
      if(w==='圆圈'){
        ring(r,red,0,0,0,1.659,.173)
        v.star(1.659*cos(q),1.659*sin(q),.112,.351,q)
        return
      }
      const pts=tri?[[0,1.738],[-1.954,-1.388],[1.954,-1.388]]:square?[[-1.545,1.545],[-1.545,-1.545],[1.545,-1.545],[1.545,1.545]]:[[0,1.931],[-1.421,0],[0,-1.931],[1.421,0]]
      const n=pts.length
      pts.forEach(([x,y],i)=>{
        const b=pts[(i+1)%n]
        r.rod(palette[i],[x,y,0],[...b,0],.161)
        r.ball(gold,x,y,.017,.218)
        const k=t*n/6-i
        if(k>=0&&k<1)v.star(lerp(x,b[0],k),lerp(y,b[1],k),.218,.374,q*2)
      })
    })
  })
  idea('room','符号由各自的笔画组成','加号 减号 除号 正确 错误 禁止',(v,t,q,w)=>{
    const {r}=v
    r.group(0,2.214,0,0,.25*sin(q),.101*sin(q*2),1.179+.032*cos(4*q),()=>{
      cap(r,milk,0,0,-.124,1.713,.461)
      switch(w){
        case '正确':stroke(r,mint,[[-1.064,.004],[-.267,-.729],[1.033,.836]],.211,.264);break
        case '错误':for(const d of sides)r.box(red,0,0,.201,.357,2.704,.237,0,0,.785*d);break
        case '禁止':ring(r,red,0,0,.119,1.519,.184);r.box(red,0,0,.182,.337,3.127,.256,0,0,.785);break
        default:
          r.box(blue,0,0,.176,2.562,.397,.276)
          if(w==='加号')r.box(blue,0,0,.194,.399,2.563,.281)
          if(w==='除号')for(const d of sides)r.ball(blue,0,d*.839,.212,.276)
      }
    })
  })
  const colors={红色:0,橙色:1,黄色:2,绿色:3,蓝色:4,紫色:5,黑色:6}
  idea('room','从调色板到物体的颜色','颜色 '+Object.keys(colors).join(' '),(v,t,q,w)=>{
    if(w==='颜色')return paint(v.r,0,2.196,0,1.409,q,Math.floor(q*8/TAU))
    paint(v.r,-2.143,2.193,0,.881,q,colors[w])
    const x=1.933,k=.113*sin(2*q)
    if(w==='紫色')bug(v,'蝴蝶',x,2.049+k,.61,1.071,true)
    if(w==='绿色')v.tree(x,0,0,1.049)
    if(w==='黄色')bird(v,'鸭子',x,.281+k,0,1.339)
    if(w==='黑色'){
      const look=wave(t,.438,1.837,4.365,5.84),s=.981+.512*look
      v.pet('dog',x,.123-1.236*look,.18,s,{tilt:k*.58,look:-.34})
      for(const d of sides)v.sparkle(x+d*.54*s,.123-1.236*look+2.627*s,2.132,.421*look,(t*.813)%1,5)
    }
    if(w==='红色')v.apple(x,2.126+k,0,1.517,.19,true)
    if(w==='橙色')v.cloud(x,2.14+k,0,1.494,'ff7817')
    if(w==='蓝色')v.balloon(x,2.671+k,0,1.219,blue,.133,true)
  })
}
module.exports=Object.assign(register,{balance,coin,diamond,spring,paint,arrow,hourglass})
