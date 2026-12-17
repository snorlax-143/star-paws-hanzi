const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {clock}=require('./tech')
const {cog}=require('./workshop')
const {pebble}=require('./earth')
function windowPane(r,x,y,z,s,open=0,tone='5fcfff'){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(milk,0,0,0,2.017,1.675,.119)
    r.box(open?'89dafc':tone,0,0,.061,1.861,1.497,.082)
    r.box(wood,0,-.841,.123,2.232,.154,.351)
    for(const d of sides)r.group(.944*d,0,.077,0,1.432*d*open,0,1,()=>{
      r.box(cream,-.452*d,.023,.053,.962,1.604,.115)
      for(const a of sides){
        r.box(tone,-.461*d,.366*a+.019,.091,.801,.652,.093)
        r.box('b2efff',-.517*d,.362*a,.134,.062,.518,.03,0,0,-.533)
      }
    })
  })
}
function doorway(r,x,y,z,s,k=0,c=oak){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(milk,0,1.344,0,2.229,2.926,.168)
    r.box('59384e',0,1.326,.093,2.014,2.752,.092)
    r.group(-.976,.012,.177,0,-1.681*k,0,1,()=>{
      r.box(c,.957,1.327,0,1.964,2.596,.158)
      r.box(wood,.957,1.889,.086,1.396,1.004,.073)
      r.box(aqua,.957,1.882,.121,1.224,.847,.071)
      r.box(oak,.957,1.882,.16,.086,.879,.083)
      r.ball(gold,1.58,1.135,.147,.151)
      r.box(wood,.925,.536,.081,1.352,.591,.046)
      r.box(c,.925,.536,.121,1.257,.493,.043)
    })
  })
}
function house(v,x,y,z,s,w='房子',open=0,roof='ef5039'){
  const {r,t}=v,garage=w==='车库',ivy=w==='旧房子'
  r.group(x,y,z,0,-.156+.141*sin(1.047*t),0,s,()=>{
    r.box(ivy?'dba561':'ffda77',0,1.114,0,3.842,2.222,2.461)
    r.box(milk,0,.214,0,3.946,.387,2.524)
    r.box('ffdb86',0,2.157,0,1.927,1.917,2.428,0,0,.785)
    for(const d of sides)r.box(roof,1.108*d,2.768,0,2.868,.344,3.029,0,0,-d*.556)
    r.box(wood,1.119,3.129,-.473,.522,1.25,.738)
    r.box(cream,1.119,3.698,-.473,.692,.317,.897)
    cap(r,cream,0,2.678,1.243,.401)
    cap(r,blue,0,2.678,1.291,.31)
    r.box(cream,0,2.679,1.338,.077,.628,.05)
    if(garage){
      r.box(navy,0,1.124,1.251,3.443,2.211,.233)
      const k=ramp(.28,.99,open),lift=ramp(0,.29,open)
      v.car(2.551*(1-k),.026,1.766+1.779*(1-k),.592,{yaw:-.164-.689*(1-k),spin:k*6.2,body:red})
      for(let j=0;j<7;j++)r.box('52bacc',0,2.234-(j+.5)*.307*(1-lift),2.158,3.811,.041+.319*(1-lift),.114)
    }else{
      doorway(r,0,.048,1.261,.714,open)
      for(const d of sides)windowPane(r,1.322*d,1.133,1.267,.453)
      if(ivy)for(let i=0;i<22;i++){
        const xx=-1.55+.2*sin(i*.521),yy=i*.149,b=i%2?1:-1
        r.ball(i%2?leaf:'4eac31',xx+.283*b,yy,1.514,.341,.156,.098,0,0,b*.461)
      }
    }
  })
}
function tower(r,x,y,z,s,n,cols,c,p){
  const h=n*.776+.637,w=cols*.626+.35
  r.group(x,y,z,0,-.167,0,s,()=>{
    r.box(c,0,h*.5,0,w,h,1.712)
    r.box(milk,0,h,0,w+.22,.199,1.817)
    r.box(steel,w*.186,h+.133,0,w*.467,.337,1.391)
    for(let j=0;j<n;j++){
      for(let i=0;i<cols;i++){
        const u=(i-(cols-1)*.5)*.62
        r.box((i*5+j*7+Math.floor(p*2))%8===0?sun:'268ac4',u,.982+j*.779,.876,.437,.513,.092)
        r.box(milk,u,.701+j*.779,.926,.542,.089,.083)
      }
    }
    r.box(navy,0,.311,.892,.826,.61,.101)
    r.box(cream,0,.309,.948,.04,.583,.059)
    r.box(red,0,.641,.961,1.108,.105,.524)
  })
}
function fountain(v,x,y,z,s){
  const {r,t}=v
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(cream,0,.25,0,1.895,.5)
    r.drum(blue,0,.505,0,1.707,.141)
    r.drum(metal,0,.979,0,.247,1.146)
    r.ball(cream,0,1.483,0,.957,.229,.961)
    r.drum(water,0,1.589,0,.859,.115)
    radial(8,(u,w,i)=>{
      const path=k=>[1.554*u*k,1.603+(.727+.087*sin(t*2.094))*4*k*(1-k)-1.051*k,1.557*w*k]
      r.rope(water,Array.from({length:13},(_,j)=>path(j/12)),.045)
      const [px,py,pz]=path((t+i*.393)%1)
      r.ball(milk,px,py,pz,.077)
    })
    r.drum(aqua,0,2.168,0,.102,1.352)
    v.drop(0,2.843+.275*abs(sin(t*3.14)),0,.333,false)
  })
}
function landmark(v,x,y,z,s){
  const {r,t}=v
  r.group(x,y,z,0,.159*sin(t*1.047),0,s,()=>{
    for(let j=0;j<3;j++)r.drum(cream,0,.128+j*.181,0,2.266-j*.192,.205)
    r.drum(red,0,1.308,0,1.306,1.512)
    for(let j=0;j<3;j++){
      const a=1.875-j*.26,b=1.554+j*.682
      r.drum('004e9a',0,b-.076,0,a,.147)
      cone(r,'186cc4',0,b+.247,0,a,.321)
      r.drum(gold,0,b-.174,0,a-.247,.062)
      radial(14,(u,w)=>{
        r.drum(j?'0483a1':'df2b1d',(a-.318)*u,b-.479,(a-.318)*w,.099,.639)
      })
    }
    r.ball(gold,0,3.542,0,.145,.258,.145)
    for(let j=0;j<6;j++)r.box(milk,0,.041+.083*j,2.773-.13*j,.906,.166,.27)
  })
}
function wallFlag(r,x,y,z,s,q){
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(steel,0,.944,0,.043,1.887)
    r.ball(sun,0,1.917,0,.083)
    for(let i=0;i<9;i++){
      const a=q*3-i*.824
      r.box('ec2344',.09+.134*i,1.472+.046*sin(a),.073*cos(a),.175,.783,.075,0,-.102*sin(a))
    }
    r.mesh('star',sun,.278,1.567+.043*sin(q*3-1.62),.162,.164,.165,.034)
    for(let j=0;j<4;j++){
      const a=-.981+.644*j
      r.mesh('star',sun,.276+.337*cos(a),1.562+.294*sin(a),.162,.046,.048,.021)
    }
  })
}
function envelope(r,x,y,z,s,angle=0,addr=''){
  r.group(x,y,z,0,0,angle,s,()=>{
    r.box(cream,0,0,0,2.639,1.758,.193)
    if(!addr){
      for(const d of sides)beam(r,oak,[1.201*d,-.736,.107],[.194*d,-.04],.051,.046)
      stroke(r,wood,[[-1.18,.715],[0,-.094],[1.18,.715]],.036,.151)
      r.mesh('heart',red,0,-.104,.181,.334,.318,.117)
    }else{
      r.box(red,.898,.498,.122,.486,.487,.077)
      r.mesh('star',sun,.893,.495,.174,.151,.153,.033)
      for(let i=0;i<6;i++)r.box(rose,-1.102+.182*i,.622,.129,.118,.148,.048)
      r.label(addr,0,-.161,.138,2.246,.52,navy)
      r.box(blue,0,-.48,.121,2.21,.046,.042)
    }
  })
}
function shop(v,x,y,z,s,w,q){
  const {r}=v,veg=['菜市场','买菜','卖菜'].includes(w),market=veg||w==='集市',post=w==='邮局',sign=post?'邮局':market?'':w==='便利店'?'便利店':'商店'
  r.group(x,y,z,0,.165*sin(q),0,s,()=>{
    if(!market){
      r.box(post?'7ddc9b':'ffcf73',0,1.642,0,4.605,3.274,1.578)
      windowPane(r,-.857,1.176,.821,1.033)
      doorway(r,1.225,.057,.793,.793,.068)
      v.sign(sign,0,3.369,.759,2.278,.908,post?'16b77f':blue)
    }
    for(const d of sides)r.rod(wood,[d*2.124,0,1.142],[d*2.124,2.634,1.142],.081)
    for(let i=-4;i<=4;i++){
      const c=i%2?milk:post?mint:red
      r.box(c,i*.531,2.685,.677,.54,.174,2.079,.251)
      r.ball(c,i*.531,2.391,1.579,.269,.284,.121)
    }
    const wide=market?4.31:2.426,center=market?0:-.838
    r.box(oak,center,.542,1.327,wide,1.092,.794)
    r.box(wood,center,1.071,1.341,wide+.21,.189,.936)
    if(post)envelope(r,center,.629,1.743,.428,-.18)
    if(market){
      for(let i=0;i<14;i++){
        const j=i%7,b=i<7?0:1,xx=(j-3)*.54,yy=1.297+.071*sin(i*2+q)+b*.369
        if(veg&&j<3){
          r.ball('88d449',xx,yy,1.456,.291,.246,.273)
          for(const d of sides)r.ball(leaf,xx+d*.199,yy+.055,1.522,.127,.274,.18,0,0,-d*.433)
        }else if(veg&&j>4){
          cone(r,'ff7824',xx,yy,1.261,.189,.385,.179,true)
          grass(r,xx,yy+.266,1.301,.25)
        }else v.apple(xx,yy,1.443,.251,0,false)
      }
    }else if(!post){
      for(let i=0;i<4;i++)bottle(r,-1.699+.537*i,1.573,1.493,.424,i===0?gold:water)
    }
  })
}
function castle(r,x,y,z,s,q){
  r.group(x,y,z,0,.313*sin(q),0,s,()=>{
    r.box('ffc474',0,.918,0,4.181,1.819,1.864)
    for(let j=-2;j<=2;j++)r.box('ffd689',j*.621,1.836,.645,.391,.431,.531)
    cap(r,wood,0,1.034,.925,.516)
    r.box(wood,0,.528,.922,1.038,1.033,.141)
    for(let i=-1;i<=1;i++){
      const h=i?2.211:3.047,z=i?.517:-.23,x=i*1.897
      r.drum('fabc61',x,h*.499,z,.683,h)
      r.drum('ffde81',x,h-.211,z,.79,.449)
      cone(r,'ff803b',x,h+.432,z,.843,.64)
      r.box(cocoa,x,h-.807,z+.663,.283,.551,.124)
      if(!i)r.rod(wood,[0,h,z],[0,h+1.439,z],.053)
    }
    r.box(red,.381,4.185,-.221,.803,.476,.146,0,.324*sin(q*3))
  })
}
function register({model,action,idea}){
  model('park','尖顶小屋与庭院','房子 旧房子 车库 庭院',(v,t,q,w)=>{
    const court=w==='庭院'
    house(v,court?-1.641:0,.041,court?-.977:-.609,court?.851:1.178,w,w==='车库'?wave(t,.327,2.297,4.221,5.916):0)
    if(court){
      v.tree(2.527,.087,-1.575,1.023)
      for(let j=-5;j<=5;j++)v.flower(.771*j,0,1.557-.719*sin(j*2),.714+.176*sin(j*3.78),j%2?pink:gold,1,false,.104*sin(q*2+j))
    }
  })
  model('park','村落与邻里','村庄 住宅区 社区',(v,t,q,w)=>{
    for(let j=-1;j<=1;j++){
      const x=j*2.935
      if(w==='村庄')house(v,x,.061,abs(j)-1.71,j?.652:.887,'房子',0,'f23529')
      else tower(v.r,x,0,-1.19,.875,j?3:5,4,j?'ffaf6a':'8bcdff',q)
    }
    if(w==='社区'){
      v.person(-.808,.04,1.153,.6,false,{hands:.823+.546*sin(4*q)})
      v.person(.893,.058,1.153,.589,false,{tee:pink,hands:.85-.54*sin(4*q)})
    }else v.tree(-1.419,.038,.718,.615)
  })
  model('road','层层叠起的楼房','城市 办公楼 酒店 住房 建筑',(v,t,q,w)=>{
    const {r}=v,build=w==='建筑'
    if(w==='城市'){
      for(let i=-2;i<=2;i++)tower(r,i*1.956,.061,-.522,.801,[4,5,3,6,4][i+2],3,i%2?'8ae4ff':peach,q+i)
      v.car(3.312*sin(q),.126,1.234,.393,{yaw:cos(q)>.01?-.193:2.873})
    }else{
      const n=build?1+Math.floor(wave(t,.041,3.255,4.731,5.986)*4):5
      tower(r,0,.06,0,.936,n,6,w==='住房'?peach:'84d4ec',q)
      if(w==='酒店')v.sign('酒店',1.913,2.458,.997,1.248,.82,gold)
      if(w==='办公楼')v.person(-2.261,.121,.562,.623,true,{walk:sin(5*q)})
      if(build)for(const a of sides){
        r.box(gold,2.46*a,2.234,.235,.18,4.302,.194)
        for(let i=0;i<5;i++)r.box(steel,2.43*a,i*.789+.5,.205,1.212,.104,.379)
      }
    }
  })
  model('park','学校钟楼与图书馆门廊','学校 图书馆 大门',(v,t,q,w)=>{
    const {r}=v,gate=w==='大门',lib=w==='图书馆'
    tower(r,0,.014,-1.423,1.323,3,8,'ffc077',q)
    if(!lib)clock(r,0,3.958,-.066,.631,q)
    for(const a of sides){
      r.box(milk,a*1.607,1.428,.163,.401,2.857,.657)
      if(lib)r.drum(cream,2.311*a,1.53,.199,.174,3.093)
      if(gate)for(let j=0;j<9;j++){
        r.drum(steel,a*(1.822+j*.373),.824,1.147,.064,1.637)
        if(j<2)r.box(steel,3.229*a,.421+j*.714,1.126,3.476,.104,.074)
      }
    }
    v.sign(lib?'图书馆':'学校',0,2.918,.563,lib?5.351:3.751,.884,lib?blue:rose)
    for(const a of sides)doorway(r,.722*a,.03,.293,.657,.916)
    if(gate)v.person(1.452,.031,1.231,.691,false,{right:1.433+.442*sin(3*q)})
  })
  model('park','祈年殿三重圆顶','北京 首都',(v,t,q,w)=>{
    landmark(v,w==='首都'?-.567:0,.013,-.341,1.214)
    if(w==='首都')wallFlag(v.r,2.346,.044,.761,1.74,q)
  })
  model('park','飘起的红旗','红旗',(v,t,q)=>wallFlag(v.r,-1.134,.018,.364,2.237,q))
  model('park','沙堡城门与塔楼','城堡',(v,t,q)=>castle(v.r,0,.016,0,1.038,q))
  model('road','厂房烟囱与齿轮','工厂',(v,t,q)=>{
    const {r}=v
    for(let n=0;n<3;n++){
      const u=-2+n*1.998
      r.box('ffab4e',u,1.236,0,2.125,2.332,1.854)
      r.box(blue,u,2.591,0,2.087,.28,2.146,0,0,-.272)
      windowPane(r,u,1.367,.984,.791)
      if(n===2)continue
      r.drum(red,u,1.726,-1.626,.41,3.479)
      for(const a of sides)r.drum(milk,u,3.497+.315*a,-1.615,.416,.41)
      v.puff(u,3.853,-1.622,1.121,(t+n*.5)%1)
    }
    cog(r,1.948,1.421,1.291,.852,steel,q)
  })
  model('park','有遮阳篷的街边小铺','邮局 便利店 商店 菜市场 集市',(v,t,q,w)=>shop(v,0,.044,-.696,1.142,w,q))
  action('park','菜摊挑菜、递菜','买菜 卖菜',(v,t,q,w)=>{
    const buying=w==='买菜',p=wave(t)
    shop(v,-1.667,.036,-1.596,1.002,w,q)
    v.person(2.214,.048,0,.96,true,{yaw:-.527,tee:buying?blue:mint,left:.411+.242*p})
    const a=buying?p:1-p,x=.207+1.073*a,y=1.527+.132*a+.435*bow(a)
    v.r.ball(leaf,x,y,1.193,.42,.395,.387)
    grass(v.r,x,y+.18,1.173,.413)
  })
  model('park','广场的水池和弧形水柱','喷泉 广场',(v,t,q,w)=>{
    if(w==='广场'){
      v.r.drum(metal,0,.035,0,4.354,.088)
      for(const d of sides){
        v.tree(3.251*d,.095,-.898,.732)
        v.person(d*(2.193+.482*sin(q)),.094,1.012,.511,false,{walk:cos(5*q),tee:d<0?blue:rose})
      }
    }
    fountain(v,0,.138,0,w==='广场'?1.077:1.398)
  })
  model('room','窗框和两扇窗叶','窗户',(v,t,q)=>{
    const k=wave(t),r=v.r
    windowPane(r,0,2.434,0,2.18,k)
    v.cloud(.123+.622*sin(q),2.728,.245,.562)
    if(k>.6)for(let i=0;i<5;i++)blade(r,2.021*sin(q*2+i),2.38+.919*cos(i+q),1.079,.396,leaf,i+q*2)
  })
  action('room','门把手与门轴','开门 关门 进门 出口 请进',(v,t,q,w)=>{
    const p=wave(t,.789,1.98,4.732,5.943),k=w==='关门'?1-p:p,inward=w==='进门',outside=w==='出口',enter=inward||outside
    const step=wave(t,1.848,3.639,4.051,4.911),s=outside?step:1-step
    doorway(v.r,-.392,.084,-.856,1.546,k,oak)
    if(outside)v.sign('出口',-.39,4.16,-.125,1.854,.844,mint)
    const yaw=inward?3:enter?.38:-.533
    if(enter){
      if(s>.015)v.person(-.424+2.639*s,.038,1.702*s-.397,.659+.235*s,false,{walk:.879*sin(q*6),yaw})
    }else v.person(2.354,.052,.66,.98,w!=='请进',{yaw,left:.39+.527*p,right:w==='请进'?1.31+.53*sin(4*q):.07})
  })
  action('park','走到家门口','回家',(v,t,q)=>{
    const k=wave(t,.236,3.283,4.381,5.922)
    house(v,1.594,0,-1.693,1.124,'房子',ramp(.352,.716,k))
    v.person(2.146,.07,.448,.809,true,{tee:rose,yaw:-.53,left:1.588+.267*sin(q*3)})
    v.person(-3.41+4.113*k,.06,.883+.631*(1-k),.693,false,{yaw:.973,walk:.954*sin(6*q)})
  })
  idea('room','小猫在箱子里探头','里面',(v,t,q)=>{
    const {r}=v,k=wave(t)
    r.box(oak,0,1.212,-.721,3.61,2.171,.189)
    for(const d of sides)r.box(wood,1.7*d,1.212,.086,.161,2.171,1.89)
    v.pet('cat',0,1.16*k-.565,0,1.025,{tilt:.191*sin(q*2)})
    r.box(oak,0,1.219,1.114,3.609,2.163,.153)
    r.box(cream,0,1.226,1.181,.625,2.166,.089)
    v.star(0,1.175,1.239,.621,.126,true)
    r.group(0,2.311,-.766,-1.654*ramp(.019,.422,k),0,0,1,()=>r.box(gold,0,0,1,3.786,.193,2.034))
  })
  exhibit(model,'room','信封折角与邮票','信封 地址',(v,w,t,q)=>envelope(v.r,0,0,0,1.487,.046*sin(q),w==='地址'?'星星路 8 号':''),1,{turn:.165})
  model('road','投信口和落下的信封','邮筒 寄信',(v,t,q,w)=>{
    const {r}=v,k=ramp(.41,2.363,t)-ramp(5.37,5.989,t),x=w==='寄信'?-1.427:0
    r.drum(steel,x,.176,0,1.302,.362)
    r.drum('099e6c',x,1.828,0,1.121,3.019)
    r.ball(mint,x,3.304,0,1.258,.51,1.238)
    r.box(cream,x,2.623,1.055,1.931,.586,.287)
    r.box(navy,x,2.623,1.206,1.768,.256,.161)
    envelope(r,x,1.324,1.145,.484)
    if(w==='寄信')v.person(1.752,.089,.467,.944,false,{yaw:-.69,left:.971})
    if(k<.961)r.group(x+1.794*(1-k),2.622+.374*bow(k),1.855-.819*k,1.528*k,0,.232*(1-k),.602,()=>envelope(r,0,0,0,1))
  })
}
module.exports=Object.assign(register,{house,doorway,windowPane,shop,castle,fountain,tower,wallFlag,envelope,landmark})
