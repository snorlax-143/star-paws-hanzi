const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke}=require('./kit')
const {mound,seedling}=require('./earth')
function shoot(r,x,y,z,s=1,ripe=0,angle=0){
  r.group(x,y,z,0,0,angle,s,()=>{
    const c=ripe?'c7a630':'479d39'
    for(let i=-1;i<=1;i++){
      const u=i*.227,g=1.363+.259*cos(i*2)
      r.rod(c,[0,0,0],[u,g,0],.053)
      for(let j=0;j<3;j++){
        const d=j%2?1:-1,a=.284+.301*j
        r.ball(ripe?'d8bd33':i?'8acc29':'4ec648',u*.65+.243*d,a+.098,.081*i,.105,.461,.058,.121,0,-d*.702)
      }
      if(ripe){
        for(let n=0;n<6;n++){
          const k=n/6,dx=u+.456*ripe*k*k*k,dy=g+.832*k-.416*k**3
          r.rod('be9827',[u,g,0],[dx,dy,0],.027)
          for(const d of sides)r.ball(n%2?gold:'ffe149',dx+d*.071,dy,.041,.082,.149,.087,0,0,-.432*d-.83*k)
        }
      }else r.ball('b4de2a',u,g-.114,0,.076,.471,.061,0,0,-u)
    }
  })
}
function field(v,p,ripe=false){
  const {r}=v
  r.group(0,1.21,-.15,.39,0,0,1,()=>{
    const size=2.637
    r.box('b66c2a',0,0,0,size*2+.168,.343,size*2+.167)
    for(let j=0;j<4;j++){
      const x=(j%2?1:-1)*size*.5,z=(j<2?-1:1)*size*.5,f=typeof p==='function'?p(j):p
      r.box(ripe?'b7b945':'855331',x,.159,z,2.506,.125,2.496)
      if(f>.003)r.box(ripe?'bfd844':water,x,.218+.054*f,z,2.496,.112*f,2.484*f)
      if(v.job?.h==='田')v.tap(j,x,.53,z,2.52,1.503)
      for(let k=0;k<4;k++)shoot(r,x+(k%2-.5)*.987,.314,z+(k<2?-.522:.522),.11+.402*f,Number(ripe),.072*sin(v.t*3+j+k))
    }
    for(const d of [-1,0,1]){
      r.box('cb8947',d*size,.347,0,.147,.441,5.499)
      r.box('d89143',0,.348,d*size,5.55,.449,.153)
    }
  })
}
function sunFace(v,x,y,z,s=1){
  const {r,t}=v
  r.group(x,y,z,0,0,0,s,()=>{
    radial(12,(u,w,i,a)=>r.ball(i%2?'ff9815':gold,1.346*u,1.346*w,0,.105,.199+.051*sin(t*3.142+i*3.142),.109,0,0,-a),t*PI/6)
    r.ball('ffb918',0,0,0,1.05,1.05,.749)
    r.ball('ffdf3c',0,0,.084,.972,.972,.721)
    face(v,0,.084,.752,1.039)
  })
}
function moon(v,x,y,z,s=1,full=false){
  const {r}=v
  r.group(x,y,z,0,0,-.21,s,()=>{
    if(full){
      r.ball('fff3a0',0,0,0,1,1,1,0,0,0,-.327)
      for(let j=0;j<4;j++){
        const a=j*1.57+.45
        r.ball('f4d766',.721*sin(a),.721*cos(a),.649,.151,.132,.104)
      }
      face(v,0,.065,.93,1.027)
    }else{
      for(let i=0;i<32;i++){
        const u=i/31,a=1.123+4.107*u,l=.018+.385*sin(u*PI)
        r.ball('ffe365',.953*cos(a)+.297,1.141*sin(a),0,l+.03,l+.047,l,0,0,0,-.18)
      }
      face(v,-.678,.073,.387,.599)
      v.star(.638,.124,.051,.517,.051,true)
    }
  })
}
function snowflake(r,x,y,z,s=1,rot=0,c='e4fcff'){
  if(s<.27){
    for(let k=0;k<3;k++){
      const a=rot+k*1.047
      r.rod(c,[x-cos(a)*s,y-sin(a)*s,z],[x+cos(a)*s,y+sin(a)*s,z],s*.154,.1,false)
    }
    return
  }
  r.group(x,y,z,-.087,.097,rot,s,()=>{
    radial(6,(a,b,i,t)=>{
      r.group(0,0,0,0,0,t,1,()=>{
        r.rod(c,[0,0,0],[0,.98,0],.055)
        for(const d of sides)for(const k of [.403,.625])r.rod(c,[0,k,0],[.192*d,k+.181,0],.046)
      })
    })
    r.ball(milk,0,0,0,.165)
  })
}
function rain(v,x,y,z,s,p=1){
  const {r,t}=v
  if(p<=0)return
  for(let i=0;i<13;i++){
    const k=(t*1.018+i*.381)%1
    v.drop(x+1.173*s*sin(6.95*i),y-k*s*2.423,z+.361*cos(i*5.01),s*p*.109*sin(k*PI)**.434,false)
  }
}
function windy(v,k=1){
  const {r,t}=v
  for(let i=0;i<8;i++){
    const p=(t/3+i*.368)%1,x=-6.23+p*12.672
    const y=1.379+2.546*abs(sin(i*3.65))+.421*sin(p*TAU+i)
    r.group(x,y,.163*sin(i*3.29),0,0,-.093,.576*k,()=>{
      r.rod(milk,[-.77,0,0],[.12,0,0],.062)
      r.rod(milk,[-.161,-.157,0],[.588,-.157,0],.043)
      arcTube(r,milk,.576,0,0,.142,.158,.047,-1.571,2.37)
    })
    if(i%2)blade(r,x-.759,y+.319,-.55,.318*k,i%3?'ace346':gold,t*3.14+3*i)
  }
}
function parasol(r,x,y,z,s,c=red,tilt=0,open=1){
  r.group(x,y,z,0,-.084,tilt,s,()=>{
    r.rod(metal,[0,-1.255,0],[0,.963,0],.055)
    arcTube(r,navy,-.207,-1.24,0,.204,.251,.082,PI,TAU)
    r.ball(gold,0,1.009,0,.082,.164,.084)
    r.group(0,.839,0,0,0,0,1,()=>{
      const k=.189+.811*open
      radial(10,(u,w,i,a)=>{
        r.group(0,0,0,0,a,0,1,()=>{
          const y=.675-.373*k
          r.ball(i%2?cream:c,0,-y,.598*k,.425*k,.226,.832,.302+.883*(1-k),0,0)
          r.ball(sun,0,-2*y,1.342*k,.047)
          r.rod(steel,[0,-.856,0],[0,-2*y,1.339*k],.021)
        })
      })
      r.ball(c,0,-.165,0,.739*k,.218,.74*k)
    })
  })
}
function kite(r,x,y,z,s,col=red,tilt=0){
  r.group(x,y,z,0,0,tilt,s,()=>{
    r.box(sun,0,0,0,1.224,1.224,.116,0,0,.785)
    r.box(col,.238,.238,.091,.566,.566,.058,0,0,.785)
    r.box(aqua,-.238,-.238,.091,.566,.566,.058,0,0,.785)
    r.rod(wood,[0,-.902,.124],[0,.897,.124],.029)
    r.rod(wood,[-.876,0,.124],[.876,0,.124],.029)
    for(let i=0;i<3;i++){
      const px=.217*sin(i*.846)
      r.rod(cream,[0,-.815,0],[px,-1.09-i*.325,0],.031)
      for(const a of sides)r.ball(i%2?gold:red,px+.121*a,-1.09-i*.326,.037,.143,.093,.063,0,0,.304*a)
    }
  })
}
function bloom(v,w,x,y,z,s,tone=pink,p=1){
  const {r,t}=v
  if(w==='向日葵'){
    r.group(x,y,z,0,0,.097*sin(t*2.094),s,()=>{
      r.rod('388c21',[0,0,0],[0,1.606,0],.074)
      for(const a of sides)blade(r,.34*a,.61+.16*a,.02,.416,leaf,.501*a)
      radial(15,(u,k,i,a)=>r.ball(i%2?sun:gold,.61*u,1.633+.61*k,0,.118,.339,.083,0,0,-a))
      r.ball('a35b22',0,1.62,0,.47,.47,.218)
      radial(16,(u,k)=>r.ball('d48c3d',u*.393,1.621+.393*k,.106,.055))
      face(v,0,1.665,.213,.446)
    })
  }else if(w==='玫瑰'||w==='荷花'){
    const lotus=w==='荷花'
    r.group(x,y,z,0,0,.09*sin(t*2.094),s,()=>{
      r.rod('358834',[0,0,0],[0,1.23,0],.044)
      for(const d of sides)blade(r,.341*d,lotus?.056:.465,.069,.433,leaf,.51*d)
      for(let j=0;j<3;j++)radial(9,(a,b,i,k)=>{
        const d=.179+j*.183*p
        r.group(d*a,1.41+.143*(2-j),d*b,0,k,0,1,()=>{
          r.ball((lotus?['fff7ed','ffbedc','ff72b8']:['b91437','fe1c45','ff4763'])[j],0,0,0,.279,.416,.108,.227+j*p*(lotus?.506:.21),0,0)
        })
      },j*.37)
      if(lotus)r.ball(gold,0,2.062,0,.192,.087,.185)
    })
  }else v.flower(x,y,z,s,tone,p,true,.109*sin(t*2.095+.5*x))
}
function register({model,action,idea}){
  model('park','禾叶与谷粒','禾苗 稻穗 丰收',(v,t,q,w)=>{
    const young=w==='禾苗',ripe=young?0:1,scale=young?1.95:1.556
    for(let i=-2;i<=2;i++){
      const k=1-abs(i)*.181
      shoot(v.r,i*1.351,.027,-.294*abs(i),k*scale*(.91+.103*wave(t)),ripe,.109*sin(q*2+i))
    }
    if(w==='丰收')v.bot(-2.576,.023,.789,.864,{wave:1})
  })
  model('park','田埂与水渠','水田 稻田',(v,t,q,w)=>field(v,i=>ramp(.18+i*.56,1.036+i*.57,t)*(1-ramp(5.457,5.98,t)),w==='稻田'))
  action('park','泥土里的种子','发芽',(v,t,q)=>{
    mound(v.r,0,0,0,1.449)
    seedling(v,0,1.366,0,1.133,wave(t,.341,2.545,5.073,6),q*2)
  })
  model('park','细长草叶','小草',(v,t,q)=>{
    for(let j=0;j<14;j++){
      const x=3.166*cos(2.399*j)
      grass(v.r,x,.049,sin(2.399*j),min(3.388,4.232-abs(x)*.77)*(.618+.383*wave(t)),j%2?'3ebe69':'66ca24',.131*sin(q*3+j))
    }
    v.bird(-1.29,.169+.655*abs(sin(q*2)),1.314,.726)
  })
  model('park','圆茎竹节 · 竹叶','竹子',(v,t,q)=>{
    const {r}=v
    for(let j=-2;j<3;j++){
      r.group(j*1.101,0,cos(2*j),0,0,-j*.107+.029*sin(q),1,()=>{
        for(let i=0;i<5;i++){
          if(i===4&&abs(j)===2)continue
          r.drum('48ac3c',0,.452+i*.841,0,.224,.866)
          r.drum('acda59',0,i*.841,0,.247,.131)
          if(i>0)for(const d of sides)r.ball('4bc343',d*.484,i*.838+.195,0,.453,.093,.106,0,0,d*.578)
        }
      })
    }
  })
  model('park','树丛与林间小径','森林',(v,t,q)=>{
    for(let i=0;i<12;i++){
      const a=i*2.4
      if(i%2)v.pine(3.346*cos(a),0,1.872*sin(a),.97+.209*sin(i*2))
      else v.tree(3.442*cos(a),0,1.904*sin(a)-.443,.696,'4dbd49',.071*sin(q))
    }
    v.pet('rabbit',.84*sin(q),.067+.26*abs(sin(q*3)),1.883,.461)
  })
  model('snow','松枝与装饰','松树 圣诞树',(v,t,q,w)=>{
    v.pine(0,0,0,1.111,w==='松树')
    if(w==='圣诞树'){
      for(let i=0;i<26;i++){
        const f=i/26
        v.r.ball(palette[i%8],1.38*(1-.81*f)*sin(10*f+q),.74+f*3,1.38*(1-.84*f)*cos(10*f+q),.168)
      }
      v.star(0,4.054,0,.55,.15*sin(q),true)
    }
  })
  for(const w of ['花朵','向日葵','荷花','玫瑰','鲜花','花束','花园','春天','樱花','采花','枯萎','盆栽','浇水']){
    const single=['花朵','向日葵','荷花','玫瑰','枯萎','盆栽','浇水'].includes(w)
    const pot=w==='盆栽'||w==='浇水'
    const scene=['浇水','枯萎','采花'].includes(w)?action:model
    scene(w==='荷花'?'pond':'park',w+' · 茎叶与花瓣',w,(v,t,q)=>{
      const {r}=v
      const p=wave(t,1.316,3.177,4.93,5.954)
      if(w==='樱花'){
        v.tree(-1.49,0,-.832,.964,'ff89b5',.038*sin(q))
        v.tree(1.922,0,-1.32,.868,'ffadcf',.024*sin(q))
        for(let i=0;i<26;i++){
          const u=(t/3+i*.328)%1
          r.mesh('heart','ff82b7',3.386*cos(i*4.77)+.553*sin(6.28*u),4.38-4.238*u,1.454*sin(i*7),.085,.141,.062,0,q+i,q*2+i)
        }
      }else if(w==='花束'){
        for(let i=-3;i<=3;i++)r.group(0,.455,0,0,0,-i*.241,1.411,()=>bloom(v,w,0,0,cos(i)*.412,1.315,palette[i+3]))
        cone(r,'ffb855',0,1.03,.407,1.051,1.087,.793,true)
        for(const d of sides)r.ball(rose,.367*d,1.054,1.118,.446,.239,.192,0,0,.286*d)
      }else if(!single){
        for(let i=-4;i<5;i++){
          const picking=w==='采花'&&i===2?p:0
          bloom(v,w,i*.938,.031+1.721*picking,cos(i*4),1.214+cos(i*7)*.315,palette[i+4],.718+p*.282)
        }
        if(w==='春天')v.bird(-2.65+5.287*wave(t),3.333+.448*sin(q*4),0,.687)
        if(w==='采花')v.hand(2.295,2.833+1.082*p,1.306,.725,-.352)
      }else{
        if(pot)v.planter(-.664,.043,0,1.429,'e37841')
        r.group(pot?-.664:0,pot?1.093:.043,0,0,0,w==='枯萎'?-p*.814:0,1,()=>{
          bloom(v,w,0,0,0,pot?1.493:w==='向日葵'?1.687:1.872,pink,w==='枯萎'?1-p*.85:.65+p*.35)
        })
        if(w==='浇水'){
          v.cloud(1.863,3.881,0,1.03)
          rain(v,1.615,3.631,.31,1.224,p)
        }
      }
    })
  }
  model('park','带刺肉质茎','仙人掌',(v,t,q)=>{
    const {r}=v
    v.planter(0,.023,0,1.24,'f27b39')
    for(const i of [-1,0,1]){
      r.group(i*.863,i?1.937:2.324,0,0,0,-i*(.473+.178*sin(q*2)),i?.78:1,()=>{
        r.ball('4cb858',0,0,0,.714,1.475,.614)
        for(let j=0;j<12;j++)r.rod(cream,[.47*sin(j*5),sin(j*3.712),.366],[.52*sin(j*5),sin(j*3.712)+.15,.619],.024)
        if(i===0)face(v,0,.416,.597,.853)
      })
    }
    v.flower(0,3.216,0,.579,pink)
  })
  model('fall','叶片和叶脉','一片叶子 枫叶 落叶',(v,t,q,w)=>{
    if(w==='枫叶'){
      const {r}=v
      r.group(0,1.712+.188*sin(q),0,0,.23*sin(q),.219,1,()=>{
        r.rod(wood,[0,-1.32,0],[0,1.82,0],.074)
        for(let j=-2;j<=2;j++){
          const a=j*.723
          r.group(0,0,0,0,0,-a,1-abs(j)*.173,()=>{
            r.mesh('leaf',j%2?'ec4a1e':'ff6a22',0,1.037,.015*j,1.326,.634,.128,0,0,halfPi)
            r.rod(gold,[0,0,.181],[0,2.052,.177],.035)
          })
        }
      })
    }else if(w==='一片叶子')blade(v.r,0,2.057+.25*sin(q),0,2.846,'62bd32',.348+.17*sin(q))
    else for(let i=0;i<(w==='落叶'?14:1);i++){
      const u=(i*.457+t/6)%1
      v.autumnLeaf(w==='落叶'?3.47*sin(i+q):0,w==='落叶'?4.64-4.459*u:2.266,0,w==='落叶'?.753:3.061,.153*sin(q),i,q*.16)
    }
  })
  model('night','月面与月牙','月亮 满月 弯月',(v,t,q,w)=>moon(v,0,2.088+.172*sin(q),.273,w==='满月'?1.85:1.591,w==='满月'))
  model('sky','太阳升起与光线','太阳 日出 早上 清晨 朝阳 东方 晴天 阳光 明亮',(v,t,q,w)=>{
    const rise='日出 早上 清晨 朝阳 东方'.includes(w)
    const p=rise?wave(t,.055,2.412,4.671,5.976):.865
    sunFace(v,1.21*(p-1),.125+p*2.713,0,rise?1.112:1.47)
    if(rise){
      for(const i of sides) v.r.ball(i===1?'39aa64':'3198b0',2.994*i,-.825,1.61,3.897,2.403,1.019)
      v.bird(-1.771,1.68+arc(ramp(1.18,2.316,t))*.645,1.417,.683)
    }
    if(w==='阳光'||w==='明亮')for(let j=0;j<6;j++){
      const x=cos(q+j)*2.456
      v.gleam(x,2.17+sin(q+j)*1.978,.061,.125+.062*sin(3*q))
    }
  })
  model('sky','远空与积云','天空 白云 阴天 无云',(v,t,q,w)=>{
    if(w==='天空'||w==='无云'){
      v.plane(3.592*sin(q),2.363+.397*sin(q*2),.217,1.078,.061,-.407)
    }else{
      v.cloud(0,1.971+.277*sin(q),0,2.436,w==='阴天'?'94a5c7':milk)
      face(v,0,2.176+.277*sin(q),1.174,1.388)
    }
  })
  action('park','云层、闪电和降雨','下雨 闪电 雷雨 雨点',(v,t,q,w)=>{
    const {r}=v
    for(const a of sides)v.cloud(a*1.377,3.573+.166*sin(q+a),0,1.554,'8b9cbf')
    if(w==='闪电'||w==='雷雨'){
      const p=wave(t,.347,.51,1.21,1.418)+wave(t,2.28,2.358,4.136,4.586)
      r.group(0,2.141,.636,0,0,0,.66+.38*p,()=>{
        stroke(r,p>.5?sun:gold,[[.61,1.382],[-.492,.093],[.414,.073],[-.61,-1.671]],.208)
      })
    }
    if(w!=='闪电')for(const d of sides)rain(v,d*1.968,3.293,.573,1.383)
    if(w==='雨点')v.drop(0,2.381+.572*sin(2*q),.443,1.01,true)
  })
  model('park','伞骨、伞面与弯柄','雨伞 一把伞 遮阳伞',(v,t,q,w)=>{
    const outdoor=w==='遮阳伞'
    parasol(v.r,0,2.42,0,1.638,outdoor?blue:red,.11*sin(q*2),.531+.469*wave(t))
    if(!outdoor)for(const d of sides)rain(v,3.39*d,4.267,0,1.249)
    else v.pet('cat',1.173,.1,.39,.542)
  })
  action('park','迎风飘动的叶片','大风',(v,t,q)=>{
    v.tree(-2.136,0,-1.54,.906,'47b735',.26*wave(t))
    v.pet('dog',.65,0,0,.975,{tilt:-.191,ears:.94})
    windy(v)
  })
  model('park','弧形七色光带','彩虹',(v,t,q)=>{
    for(let j=0;j<7;j++)arcTube(v.r,['fb4a4c','ff9635','ffef38','44c457','22d8da','3370ee','af49d3'][j],0,.333,0,4.217-j*.238,3.874-j*.221,.136,0,PI)
    for(const d of sides)v.cloud(d*3.383,.551,.333,1.164)
    v.pet('cat',.034,.134+.443*arc(ramp(1.177,2.394,t)),.085,.58)
  })
  model('snow','六角雪晶与积雪','雪花 冬天 寒冷 冰块',(v,t,q,w)=>{
    for(let i=0;i<18;i++)snowflake(v.r,4.456*sin(i*4.7+q*.29),4.66-4.44*((i*.273+t/3)%1),-.378,.092+.051*cos(i),q*2+i)
    if(w==='雪花')snowflake(v.r,0,2.259+.29*sin(2*q),0,1.956,q)
    else if(w==='冰块'){
      v.r.box('8adfff',0,1.738,.07,2.765,2.724,2.716,0,.528+.22*sin(q),0,.641)
      v.r.box(milk,-.552,2.635,1.761,.166,.72,.061,0,.37,-.466)
    }else{
      const x=w==='寒冷'?.086*sin(q*28):0
      if(w==='冬天')v.pine(-1.937,0,0,1.379,true)
      v.pet('rabbit',x+.674,.082,0,.884,{squint:.377,ears:.73})
      v.puff(x+.447,1.981,1.343,.466,(t%2)/2)
    }
  })
  model('sky','竹条风筝 · 放线','风筝 放风筝',(v,t,q,w)=>{
    const hold=w==='放风筝',x=(hold?.911:0)+sin(q)*1.43,y=2.934+.28*cos(2*q)
    kite(v.r,x,y,0,hold?1.31:1.612,red,-.166+.239*sin(q*2))
    if(hold){
      v.person(-2.514,0,0,.786,false,{wave:.87})
      v.r.rod(cream,[-2.011,1.266,0],[x,y,.224],.023)
    }
  })
  model('park','漂浮气球','气球',(v,t,q)=>{
    for(const j of [-1,0,1])v.balloon(j*1.872+.241*sin(q+.832*j),3.299-.721*abs(j)+.258*sin(q*2+j),0,.917,palette[j+1],.116*sin(q+j),true)
  })
}
module.exports=Object.assign(register,{shoot,field,moon,sunFace,snowflake,rain,windy,kite,parasol,bloom})
