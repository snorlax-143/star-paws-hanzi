const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {dad,girl,lens}=require('./family')
const {bird,animal}=require('./wild')
const {bug}=require('./aquatic')
const {clock}=require('./tech')
const {counter,pot,steam}=require('./pantry')
const {rain,sunFace,parasol}=require('./nature')
const {arrow}=require('./math')
const {toyBlock}=require('./festival')
const {rice}=require('./life')
const {boot}=require('./wardrobe')
const {truck}=require('./workshop')
const {work,cycle}=require('./vehicles')
const {pebble}=require('./earth')
function basket(r,x,y,z,s){
  r.group(x,y,z,.206,0,0,s,()=>{
    arcTube(r,oak,0,1.043,0,1.451,1.356,.103,0,PI)
    r.mesh('pot',wood,0,.642,0,1.389,.697,1.071)
    r.drum(cocoa,0,1.078,0,1.331,.114)
    for(let j=0;j<4;j++)r.mesh('ring',oak,0,.253+j*.269,0,1.257+.103*j,.361,1.191+.107*j)
    for(const d of sides)r.box(oak,1.134*d,.677,.421,.13,1.017,.182,0,0,-.265*d)
  })
}
function register({model,action,idea,reenact}){
  reenact('幸福','全家')
  reenact('使用','用笔')
  reenact('一定','让座')
  reenact('但是','领先')
  reenact('之后','切开')
  reenact('做事','收拾')
  reenact('怎么','系鞋带')
  reenact('真美啊','彩虹')
  reenact('时候','起床')
  idea('room','橙色积木落在两块灰积木之间','中间',(v,t,q)=>{
    for(const a of sides)toyBlock(v.r,a*2.239,1.386,0,2.081,metal)
    toyBlock(v.r,0,3.713-2.309*wave(t),0,2.07,'ff8117')
  })
  idea('pond','鸭妈妈带着小鸭过河','前面 后面 它们',(v,t,q,w)=>{
    const pair=w==='它们',ahead=w==='前面'
    for(let j=0;j<(pair?2:3);j++){
      const target=ahead?j===0:j>0,x=(pair?1.316:2.411)-2.347*j-1.191*cos(q),size=pair?1.114:j?.713:1.156
      bird(v,'鸭子',x,.144+.077*abs(sin(q*5+j)),0,size)
      if(target&&!pair)arrow(v.r,x,2.842*size+.656+.142*sin(q*3),0,.382,PI,rose)
    }
  })
  idea('park','伸手指向远处的小树','那边',(v,t,q)=>{
    v.person(-1.668,.056,.187,1,false,{right:.976*wave(t),look:1})
    v.tree(2.691,.449,-2.072,.944)
    v.sparkle(2.156,2.174,.399,1.562,(t/2)%1)
  })
  idea('room','苹果依次拿走后只剩空篮','没有 却没有',(v,t,q,w)=>{
    const {r}=v,k=wave(t,.21,2.196,4.619,5.958)
    basket(r,0,.541,0,w==='没有'?1.297:1.587)
    for(let j=-1;j<=1;j++){
      const p=ramp(.141*(j+1),.671+.124*j,k)
      if(p<.968)v.apple(j*.916+1.6*p,1.987+2.426*p,.754,.546*(1-.572*p),.352*p)
    }
  })
  idea('park','这些苹果在同一个篮子里','这些',(v,t,q)=>{
    basket(v.r,0,.141,0,1.433)
    for(let i=-2;i<=2;i++)v.apple(.686*i,1.712+.665*(i%2===0?0:1)+.073*sin(q*3+i),i%2===0?.827:.46,.526,.093)
    for(const d of sides)v.person(3.053*d,.046,.192,.741,false,{braids:d>0,tee:d>0?pink:mint,hands:.557})
  })
  idea('room','两个球或三个球轮流弹起','哪一个 或是',(v,t,q,w)=>{
    const n=w==='或是'?2:3
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*2.796,y=1.271+1.316*max(0,sin(2*q-TAU*i/n))
      if(n===3)v.ball(['soccer','basket','tennis'][i],x,y,0,1.121,q)
      else{
        v.r.ball(i?blue:red,x,y,0,1.278)
        face(v,x,y,1.236,.988)
      }
    }
  })
  idea('room','打开箱盖发现里面的物品','是什么 还能 找一找',(v,t,q,w)=>{
    const p=wave(t,.546,2.621,4.413,5.946),car=w==='找一找'
    if(car){
      for(let i=-1;i<=1;i++)v.box(i*2.689,.099,-.494,1.292,oak,'',i===0?min(1,p*2):0)
      v.car(0,.086+1.713*p,-.147,.529,{yaw:-.341})
    }else{
      v.box(0,.041,-.443,1.777,oak,'',1)
      const a=w==='还能'?1-p:p
      v.ball(w==='还能'?'soccer':'basket',a*.231,.741+2.527*a,0,.914,4*p)
    }
  })
  idea('park','跳出来的小瓢虫','发现',(v,t,q)=>{
    const {r}=v,p=wave(t),s=.253+.883*p
    blade(r,-.71,1.41,0,2.21,leaf,.167)
    bug(v,'瓢虫',-.69,2.32,.397,s)
    lens(r,1.738-2.559*p,2.391,1.463,1.578+.586*p,.929)
  })
  action('park','从头顶披下的雨滴到撑开雨伞','为什么 所以 由于 如果 不必 两人',(v,t,q,w)=>{
    const dry=w==='不必',wet=w==='由于',pair=w==='两人',ifRain=w==='如果'
    const p=wave(t,ifRain?1.288:.29,ifRain?2.446:1.391,4.817,5.987),k=wave(t,1.167,2.396,4.479,5.91),{r}=v
    if(dry)sunFace(v,2.556,3.413,-.349,.874)
    else{
      for(const d of sides){
        v.cloud(d*1.644,4.249,-.231,1.387,'91afcd')
        rain(v,d*2.213,4.164,.098,1.841,p)
      }
      if(p>.023)r.ball(water,0,.081,0,3.797*p,.076,2.071*p)
    }
    if(wet){
      v.car(-2.277+4.557*k,.214,.157,.777)
      v.puff(-1.571+4.557*k,.161,.744,.937,(t*2)%1,'c6f8ff')
    }else{
      v.person(pair?.883:-.454,.164,-.161,.748,false,{right:.351,walk:dry?.622*sin(4*q):0})
      if(pair)v.person(-1.018,.157,-.253,.684,false,{...girl,left:.364})
      if(dry)parasol(r,-2.99,1.261,.214,.933,blue,-.277,.024)
      else parasol(r,-.166,2.636,.332,pair?1.818:1.518,red,.09*sin(q),pair?1:max(.019,k))
    }
  })
  idea('road','修路和提醒行人注意','当心 注意',(v,t,q,w)=>{
    const {r}=v
    if(w==='当心'){
      work(v,4,cycle(t),-.287,.826)
      for(const x of [-2.242,2.335]){
        r.box(red,x,.121,1.3,1.014,.156,1.074)
        cone(r,'ff5716',x,.741,1.299,.481,.745)
        r.drum(cream,x,.689,1.312,.262,.263)
      }
    }else{
      v.person(-2.317,.127,1.114,.853,false,{look:sin(q*2),yaw:.727})
      v.car(-4.492+9.337*((t/3)%1),.176,-1.221,.886)
    }
    v.sign('!',-2.546,3.793,.88,.759,.904,gold)
  })
  idea('room','三点整和出门前看时间','此时 将要',(v,t,q,w)=>{
    const hurry=w==='将要'
    clock(v.r,hurry?1.721:0,2.328,0,hurry?1.433:1.873,hurry?q:0,'时间',halfPi)
    if(hurry)v.person(-1.626,.024,0,.961,false,{yaw:.495,walk:.52*sin(q*7),open:.917,left:.439})
  })
  idea('sky','起飞前的滑行与爬升','就要',(v,t,q)=>{
    const k=wave(t,.158,4.263,4.697,5.96)
    v.r.box(steel,0,.043,0,10,.36,3.384)
    v.plane(-2.693+5.113*k,1.217+2.052*ramp(.471,1,k),0,1.152,.383*k,-.473)
  })
  idea('room','先洗手再吃饭，饭碗慢慢空了','然后 已经 能干',(v,t,q,w)=>{
    const k=wave(t,.684,3.337,4.782,5.943),cook=w==='能干',wash=w==='然后',p=ramp(1.976,2.677,t)
    if(wash&&t<2.496){
      for(const d of sides)v.hand(.614*d,2.157,d*.134,.886,-.517*d,d,.891)
      for(let j=0;j<7;j++)v.bubble(.814*sin(j*3.83+t),1.517+1.846*((j*.42+t)%1),.724,.234)
      return
    }
    v.person(-.591,.026,-1.173,1.041,cook,{...cook?dad:girl,joy:k,right:.379*k})
    counter(v,cook)
    if(cook){
      pot(v.r,.626,2.209,.489,.927)
      steam(v,.712,2.892,.492,1.563)
    }else{
      rice(v.r,1.058,1.634,.433,.94,wash?1-p*.189:1-k)
      const u=.021+.952*abs(sin(2*q))
      v.r.rod(wood,[1.718-1.157*u,2.613,.758],[.855-.851*u,2.462+.406*u,.566],.072)
    }
  })
  action('room','把松开的鞋带系成蝴蝶结','帮忙 帮助',(v,t,q,w)=>{
    const p=wave(t)
    v.person(-1.683,0,-.187,.975,false,{...girl,nod:.156,right:.304+.227*p})
    v.person(1.614,.013,.148,.779,false,{sit:1,tee:blue})
    boot(v.r,.686,1.104,1.029,.923,'系鞋带',q,p)
  })
  action('room','一只手托起苹果','拿起',(v,t,q)=>{
    const y=.909+1.698*wave(t)
    v.hand(.373,y,.187,1.197,.157,-1,.744)
    v.apple(-.494,y+.347,.918,1.136,.083)
  })
  action('park','两人共同抬起箱子','共同 干活',(v,t,q,w)=>{
    const p=wave(t),x=w==='干活'?1.353*sin(q):0
    for(const d of sides)v.person(x+2.146*d,.102,0,.944,false,{braids:d>0,yaw:-.657*d,tee:d>0?mint:blue,left:d>0?.588*p:0,right:d<0?.588*p:0,sit:1-p})
    v.box(x,.052+.936*p,.311,1.112,oak,'')
  })
  idea('park','交接礼物与惊喜','送给 谢谢 惊讶',(v,t,q,w)=>{
    const k=wave(t,.317,2.679,4.289,5.931),{r}=v
    for(const d of sides)v.person(1.985*d,.023,0,.912,false,{yaw:-.47*d,braids:d>0,tee:d>0?pink:mint,joy:w==='谢谢'?k:.368,open:w==='惊讶'?k:.44,nod:w==='谢谢'&&d>0?.454*bow(k):0})
    const x=-1.168+2.264*k,y=1.462+.437*bow(k)
    r.box(rose,x,y,1.081,1.276,1.079,.946)
    r.box(gold,x,y,1.12,.167,1.161,.976)
    r.box(red,x,y+.451,1.141,1.379,.212,1.001)
    for(const d of sides)ring(r,gold,x+.206*d,y+.713,1.377,.151,.064)
    if(w==='惊讶'&&k>.63)v.sparkle(x,2.176,1.294,1.436,(t/2)%1)
  })
  idea('room','两辆小车并排停放','并排',(v,t,q)=>{
    const k=wave(t)
    for(const d of sides)v.car(1.849*d,.089,1.738*d*(1-k),1.192,{yaw:-1.464+.131*d,body:d<0?blue:red})
  })
  idea('park','把最后一块积木放到塔顶','成功',(v,t,q)=>{
    const k=wave(t)
    for(let j=0;j<4;j++)toyBlock(v.r,j===3?-2.516*(1-k):0,.54+1.069*j,0,1.062,palette[j])
    v.bot(2.175,.112+.214*abs(sin(q*4))*k,0,.842,{arms:k,happy:k>.491})
    v.confetti(0,3.162,1.026,2.931,ramp(1.986,4.588,t))
  })
  idea('park','花瓣逐渐打开','美丽',(v,t,q)=>{
    v.flower(0,.102,0,1.782,rose,.342+.66*wave(t),true,.063*sin(q*2))
    v.sparkle(0,2.735,1.196,1.838,(t/2)%1)
  })
  idea('park','圆滚滚的熊猫和长耳朵的兔子','胖乎乎 可爱',(v,t,q,w)=>{
    if(w==='胖乎乎')v.r.group(0,0,0,0,0,0,1.422,()=>animal(v,'熊猫',0,.038,0,1.094),1,1.163)
    else v.pet('rabbit',0,.139+.331*abs(sin(3*q)),0,.941,{ears:.194*sin(2*q),tilt:.251*sin(q*2)})
  })
  idea('park','小猫躲到花盆后面','胆小',(v,t,q)=>{
    const k=wave(t)
    v.pet('cat',2.238*(1-k),.03,-1.251,.892,{tilt:-.212*k})
    v.planter(0,.033,.296,2.347,oak)
    v.flower(-.334,2.082,.341,1.083,rose,1,false,.128)
  })
}
module.exports=Object.assign(register,{basket})
