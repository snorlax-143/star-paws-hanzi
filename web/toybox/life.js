const {TAU,PI,halfPi,sin,cos,abs,min,max,ramp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,bowl}=require('./kit')
function lamp(r,x,y,z,s,on,t){
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum('287bcd',0,.087,0,.776,.201)
    r.ball(aqua,0,.141,0,.659,.124,.643)
    stroke(r,'2672c8',[[0,.205],[-.683,1.354],[.261,2.264]],.112)
    cap(r,sun,-.681,1.354,0,.162,.316)
    r.group(.396,2.193,0,0,0,.287+.081*sin(t*2.09),1,()=>{
      r.mesh('pot','ff922a',0,0,0,.694,.481,.614,PI)
      r.drum(cream,0,-.437,0,.672,.077)
      r.ball(on?sun:'b1bfcb',0,-.487,0,.327,.307,.341,0,0,0,on?-1:.212)
      if(on)for(let i=-2;i<=2;i++)r.rod(sun,[.199*i,-1.128+.075*i*i,0],[.344*i,-1.476+.096*i*i,0],.048)
    })
  })
}
function pencil(r,x,y,z,s,angle=-.67,tone=gold){
  r.group(x,y,z,0,0,angle,s,()=>{
    r.drum(tone,0,.072,0,.226,2.289)
    r.drum(metal,0,1.157,0,.239,.231)
    r.drum(pink,0,1.338,0,.216,.226)
    cone(r,'ffda94',0,-1.309,0,.224,.308,.224,true)
    cone(r,ink,0,-1.553,0,.084,.143,.084,true)
    r.rod('fff091',[.139,-.859,.148],[.139,1.05,.148],.036)
  })
}
function nest(r,x,y,z,s=1){
  r.group(x,y,z,0,0,0,s,()=>{
    r.ball('894626',0,.342,0,1.094,.482,.927)
    for(let j=0;j<22;j++){
      const a=j*2.399
      r.box(j%2?'b9733b':'e69942',cos(a)*.91,.387+.144*sin(j*3.74),sin(a)*.83,.174,.179,.796,.19*cos(j),-a,.257)
    }
    for(const n of [-1,0,1])r.ball(cream,n*.414,.814,-.098,.251,.396,.251,0,0,-n*.398)
  })
}
function paw(r,x,y,z,s=1,angle=0,c=cream){
  r.group(x,y,z,0,0,angle,s,()=>{
    r.ball(c,0,-.131,0,.865,.701,.568)
    r.ball('ff839d',0,-.241,.48,.464,.323,.133)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.471,v=.741-.178*abs(i-1.5)
      r.ball(c,u,v,0,.294,.406,.343,0,0,-u*.672)
      r.ball('ff96ac',u,v+.078,.299,.171,.237,.086,0,0,-u*.671)
    }
  })
}
function rice(r,x,y,z,s,full=1,c=blue){
  r.group(x,y,z,.16,0,0,s,()=>{
    bowl(r,0,0,0,1,c)
    if(full<.01)return
    r.ball(cream,0,.891,0,.84,.422*full,.817)
    for(let j=0;j<58;j++){
      const a=2.4*j,h=Math.sqrt(j/58)*.804
      r.ball(milk,h*cos(a),.906+full*.432*(1-h*h*1.163),h*sin(a),.114,.066*full,.081,0,a,.317*sin(j))
    }
  })
}
function melon(v,x,y,z,s=1,open=0){
  const {r}=v
  r.group(x,y,z,0,0,0,s,()=>{
    if(open<.08){
      r.ball('71c735',0,0,0,1.263,1.04,1.017)
      for(let i=0;i<10;i++){
        const a=i*TAU/10
        r.rope('279053',Array.from({length:13},(_,j)=>{
          const u=PI*j/12,rot=a+.039*cos(j*2.6)
          return [1.249*sin(u)*cos(rot),1.025*cos(u),1.011*sin(u)*sin(rot)]
        }),.051)
      }
      fruitStem(r,0,.976,0,.646)
    }else for(const d of sides)r.group(d*(.664+.946*open),-.053,0,0,-.471*d*(1-open),d*.143*open,1,()=>{
      const pts=Array.from({length:21},(_,i)=>[Math.cos(i*PI/20),.293-Math.sin(i*PI/20),0])
      r.rope('298c38',pts,.217)
      for(let i=0;i<21;i++){
        const [px,py]=pts[i],h=.321-py
        r.rod(cream,[px,py+.04,.093],[px,.363,.091],.131)
        r.rod('fd4150',[px*.91,py+.139,.219],[px*.91,.422,.219],.128)
      }
      for(let j=-2;j<=2;j++)r.ball(ink,j*.32,.114-.213*cos(j*2),.356,.031,.087,.037,0,0,.27*j)
    })
  })
}
function register({model,action}){
  model('park','西瓜条纹与切面','西瓜',(v,t,q)=>melon(v,0,2.013+.15*sin(2*q),0,1.427,wave(t,1.274,2.464,4.337,5.811)))
  model('room','折臂灯罩和灯泡','台灯',(v,t,q)=>lamp(v.r,0,.193,0,1.524,wave(t)>.36,t))
  model('room','笔杆和笔尖','铅笔',(v,t,q)=>pencil(v.r,0,2.093+.239*sin(3*q),.136,1.488,-.762+.13*sin(q*2)))
  model('park','小爪子 · 肉垫','爪子',(v,t,q)=>{
    v.pet('cat',1.783,0,0,.973,{yaw:-.34,arms:1})
    paw(v.r,-1.653,1.92+.167*sin(q*2),.561,1.783,.267*sin(3*q))
  })
  model('park','树枝、鸟巢与蛋','鸟窝',(v,t,q)=>{
    const {r}=v
    r.rod(wood,[-4.374,.294,0],[3.324,1.142,0],.303)
    nest(r,-.561,.866,0,1.372)
    v.bird(.168,2.406+.32*wave(t),.2,1.146)
  })
  action('park','鸡蛋开裂与出壳','破壳',(v,t,q)=>{
    const p=wave(t,1.038,1.992,4.349,5.87)
    v.bird(0,.141+1.472*p,0,1.392)
    for(const d of sides)v.r.ball(cream,1.133*d*p,1.256-.35*p,.227,.82,.967,.739,0,0,-d*p)
    if(p>0)v.sparkle(0,2.073,1.013,1.221,p)
  })
  model('room','米粒与饭碗','大米 米饭 米粒',(v,t,q,w)=>{
    if(w==='米粒')for(let i=0;i<5;i++)
      v.r.ball(cream,(i-2)*1.206,2.218+sin(q*3+i)*.572,0,.468,1.113,.452,0,0,.428*sin(2*q+i))
    else rice(v.r,0,.349,.042,2.292,.663+.338*wave(t),w==='大米'?red:blue)
  })
  model('park','骨头与小狗','骨头',(v,t,q)=>{
    const k=wave(t)
    v.pet('dog',1.817,.056+.249*k,0,1.011,{yaw:-.532,arms:k})
    v.bone(-1.814+.939*k,2.08+.324*sin(q*2),.318,1.704,.339*sin(2*q))
  })
  model('stadium','拍球与回弹','篮球 网球 乒乓球',(v,t,q,w)=>{
    const kind=w==='篮球'?'basket':'tennis'
    const y=abs(sin(2*q))
    v.ball(kind,-.648+1.125*cos(q),1.1+y*1.97,0,1.066+.241*y,t*2,true)
    if(w==='网球'||w==='乒乓球'){
      const r=v.r
      r.group(2.416,2.471,0,0,.041,.236*sin(q*2)-.322,1,()=>{
        cap(r,w==='乒乓球'?red:aqua,0,0,0,1.024,.159)
        if(w==='网球'){
          ring(r,cream,0,0,0,1,.108)
          for(let i=-3;i<=3;i++){
            const a=i*.229,l=Math.sqrt(1-a*a)
            r.rod(cream,[-l,a,.109],[l,a,.109],.024)
            r.rod(cream,[a,-l,.106],[a,l,.106],.025)
          }
        }
        r.box(wood,0,-1.314,0,.27,1.229,.222)
      })
    }
  })
  model('park','带叶红苹果','苹果',(v,t,q)=>v.apple(.167*sin(q),1.938+.401*abs(sin(q*2)),0,1.628,.164*sin(2*q),true))
  model('room','齿轮伙伴','机器人',(v,t,q)=>v.bot(0,.038+.318*abs(sin(q*2)),0,1.096,{wave:1,yaw:.33*sin(q)}))
  model('dusk','跳动的音符','音符',(v,t,q)=>{
    for(let i=0;i<3;i++)v.note((i-1)*2.307,2.06+.592*sin(3*q+i),0,1.344,palette[i+1],.186*sin(q*2+i))
  })
}
module.exports=Object.assign(register,{nest,pencil,paw,rice,melon,lamp})
