const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {pebble}=require('./earth')
const {wallFlag,windowPane}=require('./town')
const {sunFace,parasol}=require('./nature')
const {boat,shell,crab,frog}=require('./aquatic')
const {bird}=require('./wild')
const {steam}=require('./pantry')
const {hoof}=require('./herd')
function tent(r,x,y,z,s,q){
  r.group(x,y,z,0,.354+.141*sin(q),0,s,()=>{
    for(const d of sides){
      r.box(d<0?'ffa824':'f47832',d*.958,1.29,0,3.415,.141,3.37,0,0,-d*.938)
      for(const e of sides)r.rod(wood,[1.989*d,.064,1.728*e],[-.117*d,2.841,e*1.728],.079)
    }
    for(let j=0;j<22;j++){
      const k=j/22
      r.box(gold,0,2.582*k+.056,1.467,3.736*(1-k),.148,.122)
      r.box(navy,0,2.061*k+.052,1.525,1.922*(1-k),.13,.096)
    }
    r.rod(steel,[0,2.592,0],[0,3.502,0],.041)
    r.box(rose,.522,3.137,0,1.073,.68,.104,0,.367*sin(q*2))
  })
}
function bridge(r,x,y,z,s){
  r.group(x,y,z,0,.086,0,s,()=>{
    r.box(wood,0,1.406,0,8.357,.373,2.036)
    for(const d of sides){
      r.box(red,d*2.536,1.736,0,.396,3.56,.588)
      r.box(cream,d*2.536,3.555,0,.531,.213,.659)
      r.box(steel,d*2.536,.339,0,1.203,.626,1.021)
      for(let j=1;j<=5;j++){
        const u=d*(2.535-.536*j)
        r.rod(gold,[d*2.536,3.415,0],[u,1.467,0],.042)
      }
      r.rod(gold,[d*2.536,3.415,0],[d*4.078,1.489,0],.061)
    }
    for(let j=-10;j<=10;j++)r.box('ffd982',j*.401,1.588,0,.383,.103,2.106)
  })
}
function waterway(r,q,h=.61,c='0da4ec'){
  r.box(c,0,h-.502,0,14,1,8)
  for(let j=0;j<27;j++)r.ball(j%3?'48e4ff':milk,-5.348+(j*.657+q*1.702)%10.696,h,.764+2.439*sin(j*4.006),.382+.297*sin(q*2+j),.041,.091)
}
function coast(v,q,surf=false){
  const {r}=v
  waterway(r,q,.626)
  if(!surf)r.ball('ffd875',-1.113,.281,3.216,8.408,.698,3.526)
  for(let i=0;i<4;i++){
    const k=(i/4+q/PI)%1,h=.48+(surf?.759:.371)*sin(PI*k),z=5.63*k-3.294
    for(let j=-4;j<=4;j++){
      r.ball(i%2?'08b6de':'26c0fa',j*1.403,.49,z,.947,h,.656)
      r.ball(milk,j*1.406,h+.391,z+.37,.829,.15+.07*sin(q*2+j),.164)
    }
  }
}
function signal(r,x,y,z,s,n){
  r.group(x,y,z,0,.084,0,s,()=>{
    r.drum(steel,0,.679,0,.136,1.577)
    r.drum(navy,0,.126,0,.511,.211)
    r.box(navy,0,2.552,0,1.171,2.714,.631)
    for(let i=0;i<3;i++)cap(r,n===i?[red,gold,'40f563'][i]:'495775',0,3.333-.782*i,.323,.345,.229)
  })
}
function anchor(r,x,y,z,s,q){
  r.group(x,y,z,0,.273*sin(q),.079*sin(2*q),s,()=>{
    ring(r,steel,0,1.263,0,.273,.101)
    r.rod(navy,[0,-.98,0],[0,.979,0],.107)
    r.box(steel,0,.686,0,1.481,.19,.199)
    arcTube(r,navy,0,.036,0,1.104,1.05,.121,PI+.116,TAU-.116)
    for(const a of sides)r.group(1.091*a,0,0,0,0,-.22*a,1,()=>cone(r,steel,0,.031,0,.299,.315))
  })
}
function register({model,action,idea}){
  model('park','草地与帐篷支架','帐篷 平地 露营',(v,t,q,w)=>{
    const solo=w==='帐篷'
    v.r.box('8ed033',0,.077,0,8.961,.149,4.648)
    tent(v.r,solo?0:-1.568,.154,-.607,solo?1.214:1.016,q)
    if(w==='露营'){
      v.fire(.962,.141,1.316,.732)
      v.pet('dog',2.418,.16,.116,.797,{yaw:-.305,wag:q*3})
    }else if(!solo)v.person(2.166,.146,.176,.853,false,{left:.588+.432*sin(q*3)})
  })
  model('park','蜿蜒的溪水和两岸','长江 小河 石块 山谷',(v,t,q,w)=>{
    const {r}=v,valley=w==='山谷',wide=w==='长江',rock=w==='石块'
    if(wide||valley)for(const d of sides)v.mountain(d*3.224,.022,-2,1.298)
    r.group(0,.296,-.48,.294,0,0,1,()=>{
      for(let i=0;i<44;i++){
        const a=i/44,f=(a+q/TAU)%1
        r.ball(i%2?'35b6e6':'47c2f1',1.476*sin(a*5.891),.356,9.25*a-5.172,wide?2.419:1.169,.198,.51)
        if(i%5===0)r.ball(milk,1.409*sin(f*5.891),.551,9.25*f-5.172,.118,.079,.29)
      }
      if(rock)pebble(r,.119,1.201,-.793,1.825,4)
    })
    if(valley){
      v.person(.46,.284,.821,.642,false,{hands:.958})
      if(t%2>0)arcTube(r,cream,0,2.633,0,.583+t%2,.345+t%2,.051,.23,2.912)
    }else if(wide)boat(r,1.296*sin(q),.691,.551,.573,'帆船')
    else if(!rock)v.tree(2.396,.124,-.168,1.152)
  })
  model('park','群山与峰顶','山顶 铁塔 缆车',(v,t,q,w)=>{
    const {r}=v
    v.mountain(-2.871,0,-1.588,.679)
    v.mountain(2.951,0,-1.741,1.24)
    if(w==='缆车'){
      r.rod(steel,[-6,2.342,.392],[6,5.433,.392],.051)
      const x=-3.15*cos(q)
      r.group(x,3.881+x*.258,.381,0,0,.062*sin(q*3),1,()=>{
        r.drum(steel,0,-.348,0,.089,.724)
        r.box(red,0,-1.439,0,2.321,1.834,1.317)
        r.box(aqua,0,-1.237,0,2.337,.953,1.387)
        r.box(milk,0,-1.28,.721,.097,1.089,.141)
        for(const a of sides)cap(r,navy,a*.162,0,.022,.124)
      })
    }else{
      const tower=w==='铁塔'
      v.mountain(-.756,0,.164,tower?.611:.864)
      if(!tower)wallFlag(r,-.693,2.706,.244,1.012,q)
      else{
        for(const a of sides){
          r.rod(steel,[-.756+.893*a,1.487,.358],[-.754,4.247,.403],.081)
          for(let i=0;i<4;i++)r.rod(navy,[-.752+a*(.766-.151*i),1.916+i*.507,.453],[-.758-a*(.571-.151*i),2.412+i*.507,.441],.051)
        }
        r.ball(sin(q*4)>0?red:sun,-.751,4.281,.438,.179)
      }
    }
  })
  action('park','踩稳脚下的台阶与岩点','爬山 攀岩',(v,t,q,w)=>{
    const {r}=v,k=wave(t,.05,3.823,4.631,5.984),wall=w==='攀岩'
    if(wall){
      r.box('bbacda',0,2.399,-.383,6.718,4.684,.85)
      for(let j=0;j<7;j++)for(let n=0;n<5;n++)r.ball(palette[(n*3+j)%10],(n-2)*1.28+.364*sin(j*6.941),.325+j*.647,.167,.301,.165,.24,0,0,j+n*2)
      v.person(.472*sin(k*13),.18+1.966*k,.697,.643,false,{yaw:PI,walk:sin(q*6),hands:1.842+.391*sin(q*6),tee:pink})
    }else{
      v.mountain(.537,0,-.889,1.119)
      for(let j=0;j<9;j++)r.box(leaf,-3.49+.509*j,.15+j*.125,1.062,.512,.264+.25*j,.899)
      v.person(-3.435+4.033*k,.331+2.014*k+.134*abs(sin(k*PI*8)),1.121,.552,false,{yaw:.916,walk:sin(k*16*PI)})
    }
  })
  model('park','隧道口与公路','公路 隧道 交通',(v,t,q,w)=>{
    const {r}=v,p=wave(t,.327,3.781,4.227,5.992),traffic=w==='交通',tunnel=w==='隧道'
    if(traffic){
      r.box(steel,0,.074,0,13,.174,5)
      r.box('506182',0,.104,0,13,.166,4.419)
      signal(r,2.559,.156,-.707,1.116,t<2?0:t<2.77?1:2)
      v.car(-1.403+6.962*ramp(2.842,5.613,t),.189,.239,.901,{spin:t<2.8?0:-t*5})
      return
    }
    v.mountain(tunnel?0:-.975,0,-2.149,1.469)
    if(tunnel){
      cap(r,navy,0,1.217,-.332,1.547,.271)
      r.box(navy,0,.721,-.329,3.082,1.444,.242)
      arcTube(r,metal,0,1.254,-.221,1.568,1.552,.186,0,PI)
      for(const d of sides)r.box(metal,1.57*d,.594,-.237,.35,1.352,.322)
    }
    for(let j=0;j<23;j++){
      const a=j/22,x=tunnel?0:2.772*cos(a*4.741),z=-3.72+7.738*a
      r.box('525f79',x,.21,z,3.756,.211,.696)
      if(j%3===0)r.box(milk,x,.326,z,.153,.042,.451)
    }
    v.car(tunnel?0:2.74*cos(4.741*p),.338,-.161+2.346*p,.481+.256*p,{yaw:-1.352,spin:-5*t})
  })
  model('pond','桥墩、桥面与拉索','大桥 过桥',(v,t,q,w)=>{
    waterway(v.r,q)
    bridge(v.r,0,.31,0,1)
    if(w==='过桥')v.person(-3.181*cos(q),1.958,.516,.612,false,{walk:sin(8*q),yaw:1.221*sin(q)})
    else boat(v.r,2.416*sin(q),.686,1.781,.479)
  })
  model('sky','小岛和棕榈树','小岛',(v,t,q)=>{
    const {r}=v
    waterway(r,q,.782)
    r.ball('ffc45b',0,.759,0,3.066,.814,1.972)
    r.ball(leaf,0,1.247,-.091,2.437,.417,1.504)
    v.tree(-.742,1.357,-.031,.864)
    for(let i=0;i<4;i++)grass(r,.578+.363*i,1.488,.231,.622)
    crab(v,1.089,1.481,1.041,.421,.531)
  })
  model('sky','浪花与留在岸上的贝壳','海浪 海边 沙滩',(v,t,q,w)=>{
    coast(v,q)
    if(w!=='海浪'){
      parasol(v.r,-2.187,2.674,.879,1.446,red,-.314)
      shell(v.r,1.142,1.011,2.069,1.127,wave(t))
      if(w==='海边')v.person(2.942,.902,1.653,.759,false,{tilt:.171,hands:.241})
    }else boat(v.r,2.064*cos(q),1.293+.129*sin(3*q),-.749,.811,'帆船')
  })
  action('sky','脚踩浪板越过浪头','冲浪',(v,t,q)=>{
    coast(v,q,true)
    v.r.group(2.417*sin(q),1.578+.387*sin(4*q),.551,0,.258,.238*cos(q*4),1,()=>{
      v.r.ball(gold,0,0,0,2.353,.215,.724)
      v.r.ball(rose,0,-.062,.106,2.356,.143,.664)
      v.person(.114,.172,0,.631,false,{hands:1.063+.236*sin(2*q),roll:.122*sin(4*q)})
    })
  })
  exhibit(model,'sea','锚环、长柄和锚爪','船锚',(v,w,t,q)=>anchor(v.r,0,0,0,1.25,q))
  model('pond','荷叶上的青蛙','池塘',(v,t,q)=>{
    v.r.group(-.749,0,0,0,0,0,.811,()=>frog(v,t,q))
    v.music(.371,1.211,1.051,t/3,1,.985)
    for(let i=-1;i<2;i++)v.r.ball(leaf,2.267+i*.878,.042,-.791-i,.987,.084,.764)
  })
  model('pond','热泉水冒出蒸汽','温泉',(v,t,q)=>{
    const {r}=v
    r.drum(water,0,.411,0,2.948,.744)
    radial(18,(a,b,i)=>pebble(r,2.953*a,.684,2.28*b,.599,i))
    v.r.group(0,.849,0,0,0,0,1,()=>{
      for(let i=0;i<4;i++){
        v.bubble(1.462*cos(i*4.22),.212+1.512*((q*.641+i*.232)%1),.258,.197)
        steam(v,-1.529+i*1.036,.673,0,1.894)
      }
    })
  })
  action('pond','小鸭跟游与太阳下戏水','游泳 炎热',(v,t,q,w)=>{
    const hot=w==='炎热'
    waterway(v.r,q,1.368)
    if(hot)sunFace(v,-2.606,3.497,-.442,.931)
    for(let j=0;j<(hot?1:3);j++){
      const x=1.532*sin(q)+1.419-1.816*j,y=1.17+.143*sin(q*4+j)
      bird(v,'鸭子',x,y-.776*(j?.597:1),0,j?.664:1.091)
      v.r.mesh('ring',milk,x,1.427,0,j?.852:1.193,.239,.877)
    }
  })
  action('sea','小鱼自由转向','自由',(v,t,q)=>{
    v.fish(-2.516*cos(q),2.226+.981*sin(2*q),0,1.271,'ff8b21',-PI*.5-1.412*sin(q))
    for(let i=0;i<4;i++)v.bubble(3.012-i*.126,.438+3.712*((t/3+.244*i)%1),0,.131+.043*i)
  })
  model('dusk','夕阳沉下山坡','黄昏',(v,t,q)=>{
    v.mountain(-2.913,0,-.434,.776)
    sunFace(v,1.434,3.459-2.956*wave(t,.115,4.051,4.521,5.984),-1.034,1.089)
    v.r.ball('9762a8',2.34,-.292,.399,4.076,1.693,1.247)
  })
  model('room','朦胧的水汽与水珠','雾气',(v,t,q)=>{
    windowPane(v.r,0,2.321,0,2.379)
    for(let i=-2;i<=2;i++){
      v.cloud(.846*i,2.631+.393*sin(q*2+i),.627,.767,'dbfbff')
      v.drop(i*.891,.892+2.731*((2.42-t/3+i*.18)%1),.854,.132,false)
    }
  })
  model('dusk','起伏的沙丘与骆驼','沙漠',(v,t,q)=>{
    for(let i=-2;i<=2;i++)v.r.ball(i%2?'ed913c':'ffc95b',i*3.92,.046,-1.756,3.992,1.094+.616*cos(i*4),4.684)
    hoof(v,'骆驼',-2.371+4.771*wave(t,.03,3.791,4.162,5.96),1.015,1.32,.961,{stride:.886})
  })
  model('sky','白鸽和橄榄枝','鸽子 和平',(v,t,q,w)=>{
    const {r}=v,x=1.194*sin(q),y=1.132+.426*sin(2*q)
    bird(v,'鸽子',x,y,0,1.129)
    if(w==='和平'){
      r.rod(wood,[x-.17,y+2.081,1.239],[x+1.983,y+1.286,1.252],.036)
      for(let i=1;i<5;i++)blade(r,x+.419*i,y+2.133-.244*i,1.261,.351,leaf,i%2?.382:-.799)
    }
  })
}
module.exports=Object.assign(register,{bridge,signal,anchor,coast,tent,waterway})
