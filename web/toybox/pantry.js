const {TAU,PI,lerp,halfPi,sin,cos,abs,max,min,arc,ramp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,bowl,plate,bottle}=require('./kit')
const {rice}=require('./life')
const lime='85c338',orange='ff8714',bun='ffc996',tea='b96328',brown='813729'
const fruits='豆子 胡萝卜 玉米 芒果 西兰花 茄子 南瓜 白菜 生姜 桃子 柠檬 香蕉 洋葱 栗子 西红柿 莲藕 甜瓜 菠萝 梨子 葡萄 椰子 青椒 蘑菇 橄榄 大蒜 辣椒 橘子 豌豆'
function crown(r,k=1,c=leaf){
  radial(7,(u,v,i,a)=>r.ball(i%2?lime:c,u*.337,.16+.164*cos(i)*k,v*.336,.158,.574*k,.169,.464*v,0,-.486*u))
}
function fruit(v,w,t=0,q=0){
  const {r}=v
  switch(w){
    case '胡萝卜':case '茄子':case '辣椒':{
      const carrot=w==='胡萝卜',c=carrot?orange:w==='茄子'?'722bd2':red
      r.group(0,-.256,0,0,0,-.383+.066*sin(q),1,()=>{
        if(carrot){
          cone(r,c,0,0,0,.635,1.236,.623,true)
          for(let i=0;i<4;i++)r.box('cd580f',.067*sin(i),.679-.36*i,.559-.094*i,.396-.041*i,.043,.062)
          r.group(0,1.17,0,0,0,0,.805,()=>crown(r))
        }else{
          if(w==='茄子')r.mesh('pear',c,0,0,0,.748,1.269,.748)
          else for(let i=0;i<12;i++)r.ball(c,-.293+.005*i*i,.838-.177*i,0,.467-.031*i)
          r.ball(leaf,w==='茄子'?0:-.28,1.186,0,.391,.15,.39)
          r.rod('409d42',[0,1.467,0],[w==='茄子'?0:-.28,1.219,0],.086)
        }
      })
      break
    }
    case '西兰花':case '白菜':{
      const green=w==='西兰花'
      cone(r,green?'96ce4b':cream,0,-.465,0,.488,.826,.566,true)
      for(let i=0;i<13;i++){
        const u=i*2.399,k=Math.sqrt(i/13)
        const x=k*.991*sin(u),z=k*.991*cos(u),y=.932-.556*k
        r.rod(green?lime:cream,[0,-.884,0],[x,y,z],green?.122:.222)
        if(green)r.ball(i%2?'249d34':'48bf28',x,y,z,.477)
        else r.ball(i%2?'97d32e':'5dc842',x*.75,y,z*.75,.289,.729,.286,.307*cos(u),0,-.35*sin(u))
      }
      break
    }
    case '玉米':case '菠萝':{
      const corn=w==='玉米',count=corn?11:6
      r.group(0,corn?0:-.221,0,0,q*.248,-.15,1,()=>{
        r.ball(gold,0,0,0,corn?.554:.805,1.171,corn?.54:.815)
        for(let j=0;j<count;j++){
          const y=(j/(count-1)-.5)*2,d=Math.sqrt(1-.748*y*y)*(corn?.49:.718)
          radial(10,(u,k,i,a)=>r.ball(corn?i%3?sun:'ffcc26':(j+i)%2?'efa920':'ffcb36',d*u,y,d*k,corn?.147:.24,corn?.116:.256,corn?.145:.261,0,a,.763),j*.104)
        }
        if(corn)for(const d of sides)r.ball(leaf,.612*d,-.717,.035,.224,.938,.294,0,0,-.539*d)
        else r.group(0,.943,0,0,0,0,.88,()=>crown(r))
      })
      break
    }
    case '橘子':{
      const peel=wave(t,.89,2.522,4.372,5.91)
      // The peel opens from the top to uncover the individual segments.
      radial(9,(x,z,i,a)=>{
        const m=.383+.326*peel
        r.ball('fff1b7',m*x,0,m*z,.274,.758,.422,0,a,0)
        r.ball('ffae21',(m+.044)*x,.014,(m+.044)*z,.256,.731,.432,0,a,0)
        for(let j=-1;j<=1;j++)r.ball('ffc543',(m+.392)*x,j*.191,(m+.392)*z,.081,.072,.054,0,a,0)
        r.group(0,-.709,0,0,a,0,1,()=>{
          r.group(0,0,.298,1.694*peel,0,0,1,()=>{
            for(let j=0;j<9;j++){
              const b=-1.194+j*.286
              r.ball(j%3===0?'ff9514':'ff8a0c',0,.744+.772*sin(b),-.318+.95*cos(b),.365*cos(b),.219,.1,-b,0,0)
            }
          })
        })
      })
      if(peel<.982)blade(r,.353,.863-.486*peel,0,.477*(1-peel),leaf,.279)
      break
    }
    case '南瓜':case '洋葱':case '青椒':case '大蒜':case '西红柿':{
      const c={南瓜:orange,洋葱:'b34594',青椒:'36a744',大蒜:cream,西红柿:'ee3720'}[w]
      const flat=w==='南瓜'||w==='西红柿',garlic=w==='大蒜',bulb=w==='洋葱'||garlic
      radial(w==='青椒'?4:10,(x,y,j,a)=>r.mesh(bulb?'pear':'ball',c,.533*x,-.109,.531*y,.452,flat?.758:w==='青椒'?1.081:.914,.543,0,a,garlic?.102:0))
      if(bulb){
        cone(r,c,0,.587,0,.527,.702)
        for(let i=0;i<7;i++)r.rod('cd9957',[0,-.93,0],[.317*sin(i),-1.08,.257*cos(i)],.027)
      }else{
        r.rod(w==='南瓜'?wood:leaf,[0,.427,0],[.121,1.143,0],.118)
        if(w==='西红柿')radial(6,(x,y,i,a)=>r.ball(leaf,x*.353,.618,y*.353,.175,.07,.432,.07,a))
      }
      break
    }
    case '豌豆':case '豆子':case '橄榄':{
      if(w==='豌豆')for(const d of sides)r.ball('46ad44',0,d*.47-.11,-.203,1.721,.383,.203,0,0,d*.066)
      for(let j=-1;j<=1;j++){
        const y=(w==='豌豆'?-.084:.29*sin(2*q+2*j))
        r.ball(w==='豌豆'?'96dc3b':w==='豆子'?'e59649':'799334',j*.926,y,.107,.461,w==='豌豆'?.478:.637,.455,0,0,.272*j)
        if(w==='豆子')r.ball(cream,j*.926+.17,y-.063,.512,.059,.245,.064,0,0,.27*j)
        if(w==='豌豆')face(v,j*.926,y,.555,.421)
      }
      if(w==='橄榄')blade(r,0,.932,0,.732)
      break
    }
    case '香蕉':{
      for(let i=-1;i<2;i++){
        const k=i+1,m=.847+.141*i
        for(let j=0;j<21;j++){
          const a=.294+2.516*j/20
          r.ball(j===0||j===20?wood:k===1?'ffcb15':'ffde19',m*1.39*cos(a),.514+.275*i-m*1.237*sin(a),-.347*i,.143+.087*sin(a))
        }
      }
      break
    }
    case '生姜':
      for(let j=-2;j<=2;j++){
        r.ball('efb76d',j*.507,.133*cos(j*3),0,.486,.513,.406)
        if(j%2)r.ball('f0c97a',j*.649,.593,0,.305,.577,.312,0,0,-.323*j)
      }
      break
    case '莲藕':{
      const draw=()=>{
        cap(r,'dda469',0,0,0,.919,.625)
        cap(r,'fff0cb',0,0,.328,.861,.051)
        radial(7,(a,b)=>cap(r,'985522',.583*a,.583*b,.373,.138))
        cap(r,'965321',0,0,.371,.17)
      }
      for(const d of sides)r.group(.647*d,.286*d,.36*d,0,.346,.19,.876,draw)
      break
    }
    case '葡萄':{
      for(let i=0;i<20;i++){
        const a=i*2.4,h=i/20
        r.ball(i%2?'a752d4':'7028aa',(.899-.765*h)*sin(a),.775-1.978*h,(.834-.787*h)*cos(a),.392)
      }
      fruitStem(r,0,1.017,0,.871)
      break
    }
    case '梨子':
      r.mesh('pear','d3de39',0,-.112,0,.941,1.191,.909)
      fruitStem(r,0,.964,0,.812)
      break
    case '椰子':case '栗子':{
      const nut=w==='椰子'
      r.ball(nut?'96542c':'a94926',0,0,0,1.139,1.095,.964)
      if(nut){
        for(const d of [-1,0,1])r.ball('572d16',d*.365,.226+.338*abs(d),.912-.149*abs(d),.121)
        for(let i=-2;i<=2;i++)r.ball('814321',i*.379,-.39,.896-.106*i*i,.025,.403,.031)
      }else{
        r.ball('f7b561',0,-.661,.041,1.026,.511,.978)
        cone(r,'9c4126',0,.887,0,.679,.573)
      }
      break
    }
    case '蘑菇':{
      r.mesh('pear','ffe5b2',0,-.434,0,.553,.876,.542)
      r.ball(red,0,.549,0,1.238,.773,1.244)
      radial(9,(u,k,i)=>r.ball(milk,u*1.087,.776+.223*sin(i*3),k*1.108,.193))
      face(v,0,-.456,.469,.567)
      break
    }
    case '甜瓜':{
      r.ball('96c550',0,0,0,1.102,1.141,1.103)
      for(let i=0;i<8;i++)r.mesh('hoop','daef8e',0,0,0,1.177,.362,1.213,halfPi,i*.393)
      fruitStem(r,0,1.023,0,.791)
      break
    }
    case '芒果':case '柠檬':case '桃子':{
      const mango=w==='芒果',lemon=w==='柠檬'
      if(mango)r.mesh('pear','ffb216',0,0,0,.981,1.256,.835,0,0,.547)
      else if(lemon){
        r.ball('ffdf1a',0,0,0,1.206,.859,.854)
        for(const d of sides)r.ball('ffdf22',d*1.113,0,0,.23,.193,.185)
      }else{
        for(const d of sides)r.mesh('pear','ff91a5',.311*d,-.139,0,.829,1.139,.881,0,0,.239*d)
      }
      fruitStem(r,0,lemon?.693:.896,0,.955)
      break
    }
    default:throw Error('fruit '+w)
  }
}
function mug(r,x,y,z,s,c,inside){
  r.group(x,y,z,.161,0,0,s,()=>{
    r.drum(c,0,0,0,.714,1.398)
    r.mesh('ring',cream,0,.695,0,.764,.411,.764)
    r.drum(inside,0,.682,0,.656,.064)
    ring(r,c,.77,.032,0,.466,.126)
    r.drum(cream,0,-.458,0,.723,.093)
    cap(r,gold,0,.044,.715,.272,.073)
  })
}
function pot(r,x,y,z,s=1,c=blue){
  r.group(x,y,z,0,0,0,s,()=>{
    for(const d of sides)ring(r,navy,1.17*d,.171,0,.326,.109)
    r.drum(c,0,0,0,1.147,1.203)
    r.mesh('ring',metal,0,.584,0,1.244,.497,1.248)
    r.drum('f9b953',0,.61,0,1.016,.041)
  })
}
function steam(v,x,y,z,s){
  for(let j=-1;j<=1;j++)v.puff(x+.37*j,y,z,s,(v.t*.766+j*.647+1)%1)
}
function chips(r,x,y,z,s=1){
  r.group(x,y,z,0,0,0,s,()=>{
    for(let j=-5;j<=5;j++)r.box(j%2?gold:sun,j*.139,.59+.174*sin(j*4),sin(j)*.113,.163,1.611,.157,0,0,-j*.041)
    r.mesh('pot',red,0,-.419,0,.846,.624,.446)
    cap(r,sun,0,-.441,.414,.273)
  })
}
const sweets='饼干 布丁 寿司 饭团 鸡蛋 巧克力 春卷 月饼 油条 糖葫芦 三明治 饺子 炸虾 培根 冰激凌 刨冰 奶酪 煎蛋 馒头 薯条 小蛋糕 糖果 牛肉 烤肉'
function snack(v,w,t,q){
  const r=v.r
  switch(w){
    case '饼干':
      cap(r,'be6b30',0,0,0,1.118,.391)
      cap(r,'ffcd82',0,0,.13,1.063,.218)
      radial(10,(x,y)=>cap(r,cocoa,.79*x,.79*y,.259,.078))
      for(const d of sides)cap(r,brown,.312*d,.217,.238,.108)
      arcTube(r,cocoa,0,-.076,.264,.419,.306,.066,PI,TAU)
      break
    case '布丁':
      plate(r,0,-.77,0)
      r.mesh('pot','ffe17a',0,-.027,0,1.03,.738,1.03,PI)
      r.drum('af5620',0,.653,0,.738,.156)
      r.ball(red,-.061,.933,0,.264)
      face(v,0,.012,.932,.931)
      break
    case '寿司':
      for(const d of sides){
        r.box(milk,.653*d,-.315,0,1.187,.988,1.426,0,0,0,.183,'pillow')
        r.box(d>0?'ff7d55':sun,.653*d,.262,0,1.338,.331,1.601)
        if(d<0)r.box('173832',-.653,-.164,0,.373,1.272,1.718)
        else for(let j=-1;j<=1;j++)r.box(cream,.663+.29*j,.424,0,.084,.048,1.552,0,.21,0)
      }
      break
    case '饭团':
      r.mesh('pear',milk,0,0,0,1.136,1.28,.544)
      r.box('1d382a',0,-.741,0,.789,.948,1.073)
      face(v,0,.172,.476,.839)
      break
    case '鸡蛋':
      for(const d of sides)r.mesh('pear',d>0?milk:bun,d*.548,0,.031,.589,.869,.609,0,0,.246*d)
      break
    case '巧克力':
      r.box('692d22',0,0,0,2.017,2.24,.3)
      for(let j=0;j<12;j++)r.box('934533',(j%3-1)*.663,(Math.floor(j/3)-1.5)*.542,.238,.614,.512,.269)
      break
    case '春卷':case '油条':
      for(const d of sides)r.group(.362*d,0,.124*d,.271,0,-.456+.092*d,1,()=>{
        const c=w==='春卷'?'ec9942':'d98125'
        if(w==='春卷'){
          r.drum(c,0,0,0,.371,2.332)
          r.drum(bun,0,.763,0,.396,.211)
          r.drum(lime,0,1.184,0,.319,.099)
        }else for(const a of sides)r.ball(c,a*.122,0,0,.201,1.416,.219)
      })
      break
    case '月饼':
      radial(15,(x,y)=>cap(r,tea,.954*x,.954*y,0,.242,.476))
      cap(r,'dc802e',0,0,0,1.011,.585)
      ring(r,'ffbd60',0,0,.292,.855,.064)
      r.label('月',0,0,.307,1.27,1.27,'ffe5ad')
      break
    case '糖葫芦':case '烤肉':
      r.rod(wood,[0,-1.318,0],[0,1.331,0],.042)
      for(let j=-2;j<=2;j++){
        const y=j*.45+.251
        if(w==='糖葫芦')r.ball('e62b31',0,y,0,.329,.29,.324,0,0,0,.67)
        else r.box(j%2===0?'aa4330':lime,0,y,0,1.169,.396,.726,.109*j,.289*j,.08)
      }
      break
    case '三明治':
      for(const [i,c] of [bun,lime,red,sun,cream,bun].entries())r.box(c,0,(i-2.5)*.226,0,i%5?2.166:1.994,i%5?.191:.361,1.546,0,sin(i*4)*.236,0)
      break
    case '饺子':
      plate(r,0,-.781,0)
      for(let j=-1;j<=1;j++)r.group(.73*j,-.146,j?.044:.521,0,j?.419:-.671,0,.632,()=>{
        r.ball(cream,0,0,0,.918,.736,.55)
        for(let i=-3;i<=3;i++)r.ball('fff7e6',i*.287,.613-.069*i*i,0,.123,.382,.196,0,0,-.242*i)
      })
      break
    case '炸虾':
      for(let j=-1;j<=1;j++){
        r.group(j*.613,.064,.12,-.045,0,-.319*j,1,()=>{
          r.ball('f6a429',0,-.176,0,.301,.966,.353)
          for(let n=0;n<13;n++)r.ball(gold,.243*sin(n),-.869+.116*n,.278,.081)
          for(const d of sides)r.ball('ff521e',.139*d,.921,.009,.139,.363,.163,0,0,-.447*d)
        })
      }
      break
    case '牛肉':
      r.ball('9a3727',0,0,0,1.433,.873,.356)
      r.ball('e95b53',0,.031,.131,1.322,.811,.292)
      for(let i=-2;i<=2;i++)r.ball('ffba97',i*.436,0,.41-.055*i*i,.041,.541,.023,0,0,-.435)
      break
    case '培根':
      for(const d of sides)for(let j=-3;j<=3;j++){
        const h=.383*d+.166*sin(j*1.369)
        r.box('de523e',j*.363,h,0,.488,.634,.139,0,0,.19*cos(j))
        r.box('ffd8b5',j*.363,h+.082,.061,.481,.161,.088,0,0,.19*cos(j))
      }
      break
    case '冰激凌':
      cone(r,'dc902c',0,-.516,0,.647,.991,.647,true)
      for(let j=0;j<4;j++)r.drum('ffbb64',0,.184-j*.33,0,.565-.109*j,.064)
      r.ball(pink,0,.645,0,.762)
      r.ball(red,.209,1.387,0,.207)
      face(v,0,.687,.727,.689)
      break
    case '刨冰':
      bowl(r,0,-1.011,0,1.249,'47bcec')
      r.ball('f6feff',0,.158,0,1.089,.847,1.081)
      r.ball(pink,0,.698,0,.813,.461,.812)
      radial(8,(u,w)=>r.ball(rose,.697*u,.559,.721*w,.146,.412,.134))
      break
    case '奶酪':
      r.box('ffcb20',0,0,0,2.18,1.854,1.37)
      for(let j=0;j<7;j++)cap(r,'e48c15',.779*sin(j*3.927),.634*cos(j*2.311),.694,.113+.071*(j%3))
      break
    case '煎蛋':
      r.drum(navy,0,-.156,0,1.138,.243,halfPi)
      r.box(steel,1.063,.592,0,1.654,.314,.181,0,0,.626)
      radial(9,(x,y,i)=>r.ball(milk,.461*x,.429*y-.118,.105,.46+.091*sin(i),.417,.091))
      r.ball(sun,-.002,-.061,.254,.453,.446,.223)
      break
    case '馒头':
      plate(r,0,-.819,0)
      for(let j=0;j<3;j++)r.ball(cream,(j-1)*.678,j===1?.328:-.219,0,.649,.598,.639)
      break
    case '薯条':chips(r,0,0,0);break
    case '小蛋糕':
      r.mesh('pot','ec5489',0,-.468,0,.918,.668,.904)
      radial(10,(x,z)=>r.ball('ffbad4',x*.703,-.474,z*.713,.112,.579,.103))
      for(let j=0;j<4;j++)r.ball(cream,0,.273+.207*j,0,.908-.175*j,.277,.907-.174*j)
      r.ball(red,0,1.271,0,.267)
      break
    case '糖果':
      r.ball(pink,0,0,0,.795)
      for(const d of sides)r.group(d*.998,0,0,0,0,d*halfPi,1,()=>cone(r,d===1?mint:gold,0,0,0,.636,.568))
      for(let j=-1;j<=1;j++)r.mesh('hoop',cream,.32*j,0,0,.833-.087*abs(j),.395,.843-.087*abs(j),0,0,halfPi+.296)
      break
    default:throw Error('snack '+w)
  }
}
function cutlery(r,w,t){
  if(w==='筷子'||w==='餐具')for(const k of sides){
    const x=w==='餐具'?.884:.071
    r.rod('985127',[x+.103*k,-1.193,0],[x+k*(.211+.111*sin(t*4.18)),1.263,0],.069)
    r.rod(red,[x+.183*k,.953,0],[x+k*(.211+.111*sin(t*4.18)),1.263,0],.079)
  }
  if(w!=='筷子'){
    const x=w==='餐具'?-.582:0
    r.ball(metal,x,.587,0,.47,.667,.17)
    r.ball(steel,x,.636,.064,.402,.583,.132)
    r.rod(metal,[x,.197,0],[x,-1.23,0],.13)
  }
}
function noodle(v,s,t){
  const {r}=v
  const up=wave(t,.48,2.414,3.896,5.88)
  r.group(0,.071,0,0,0,0,s,()=>{
    bowl(r,0,0,0,1.49,red,tea)
    const y=1.795+1.343*up
    for(let j=0;j<15;j++){
      const lift=j<5?up:0,x=.773*sin(j*3.62)
      arcTube(r,'ffda66',x,1.332,.563*cos(j*2.49),.393,.265,.039,0,TAU,halfPi-.217)
      if(j<5)r.rope('ffdf79',Array.from({length:12},(_,k)=>[.109*(j-2)+.053*sin(1.45*k+t*3),lerp(1.362,y,k/11),.061*j]),.046)
    }
    for(const d of sides)r.rod(wood,[-.502,y,d*.13],[1.997,y+.227+d*.109,d*.149],.071)
    steam(v,-.697,1.806,0,.372)
  })
}
function counter(v,stove=true){
  const {r}=v
  r.box('c47d3b',0,.75,.117,6.296,1.47,1.624)
  r.box('ffecb4',0,1.524,.154,6.639,.168,1.824)
  for(const d of sides){
    r.box('e7944e',1.48*d,.739,.922,2.718,1.248,.148)
    r.ball(metal,.42*d,.786,1.058,.117)
    if(stove)r.drum(navy,1.327*d,1.649,0,.846,.129)
  }
}
function register({model,action}){
  for(const word of fruits.split(' '))exhibit(model,'room',word+' · 外形与切面',word,fruit,1.294,{turn:.631,roll:.105})
  for(const word of sweets.split(' '))exhibit(model,'room',word+' · 食物造型',word,snack,word==='小蛋糕'?1.262:1.341,{turn:.557,roll:.174})
  exhibit(model,'room','瓷碗与餐具','小碗 勺子 筷子 餐具',(v,w,t)=>{
    if(w==='小碗')v.r.group(0,-.63,0,.276,0,0,1.491,()=>bowl(v.r,0,0,0,1))
    else cutlery(v.r,w,t)
  },1.323,{roll:.313,turn:.673})
  exhibit(model,'room','带盖水壶和壶嘴','茶壶 水壶',(v,w,t)=>{
    const r=v.r,c=w==='茶壶'?tea:mint
    r.ball(c,0,-.206,0,.957,.877,.91)
    r.drum(c,0,.539,0,.702,.202)
    r.ball(c,0,.728,0,.201,.168,.202)
    ring(r,c,.84,-.114,-.064,.642,.114)
    stroke(r,c,[[-.515,-.378],[-1.086,-.122],[-1.391,.497]],.172)
    r.drum(c,-1.406,.486,0,.244,.109,0,0,.238)
    steam(v,-1.384,.816,0,.237)
  },1.36,{roll:.211})
  exhibit(model,'room','杯、果片和吸管','果汁 水杯 饮料 咖啡 豆浆',(v,w,t)=>{
    const r=v.r
    if(w==='饮料'){bottle(r,0,0,0,1.193,'ff682b',blue,'果汁');return}
    const cold=w==='果汁'||w==='水杯'
    mug(r,-.11,-.291,0,1.12,w==='水杯'?aqua:w==='咖啡'?cream:gold,w==='咖啡'?cocoa:w==='果汁'?orange:cold?water:cream)
    if(cold){
      stroke(r,rose,[[.127,.178],[.26,1.015],[.61,1.25]],.065)
      if(w==='果汁'){
        cap(r,sun,-.683,.558,.31,.396)
        ring(r,orange,-.683,.558,.361,.386,.056)
      }
    }else steam(v,0,.663,0,.487)
  },1.507)
  exhibit(model,'room','调味瓶、纸袋与拉环罐','食盐 面粉 蜂蜜 罐头',(v,w,t,q)=>{
    const {r}=v
    if(w==='食盐'){
      bottle(r,0,-.048,0,1.19,milk,metal,'盐')
      radial(5,(x,z)=>r.drum(navy,.136*x,1.269,.136*z,.036,.034))
    }else if(w==='面粉'){
      r.box('edd7ac',0,-.013,0,1.527,1.946,1.047,0,0,0,.23,'pillow')
      r.box('ceac75',0,1.039,0,1.386,.206,.268)
      r.drum(red,0,-.093,.534,.56,.093,halfPi)
      r.label(w,0,-.068,.598,.965,.52,milk)
    }else if(w==='蜂蜜'){
      bottle(r,-.09,-.114,0,1.271,'ffbd14',gold,'蜜')
      r.rod(wood,[.987,-.03,0],[.39,1.034,0],.053)
      for(let j=0;j<4;j++)r.drum('ed8e22',1.023+.055*j,.026-.128*j,0,.265,.081,0,0,.348)
    }else{
      r.drum(red,0,-.172,0,.825,1.499)
      for(const d of sides)r.drum(metal,0,-.173+d*.717,0,.867,.143)
      const k=wave(t)
      r.drum(metal,.298*k,.645+.298*k,0,.781,.046,0,0,k)
      r.mesh('hoop',navy,.357*k,.717+.385*k,0,.263,.313,.261,0,0,k)
      v.fish(0,-.237,.833,.428,'ffcd54',-.163,false)
    }
  },1.435)
  model('room','锅与漂浮的丸子、蔬菜','汤圆 一锅菜 浓汤',(v,t,q,w)=>{
    const {r}=v,balls=w==='汤圆'
    r.group(0,1.598,0,.243,0,0,1.418,()=>{
      pot(r,0,0,0,1,balls?blue:red)
      for(let i=0;i<9;i++){
        const x=.673*sin(i*2.42),z=.682*cos(i*2.427),c=balls?milk:[leaf,'ffe38a',orange][i%3]
        r.ball(c,x,.672+.347*abs(sin(q*3+i)),z,.248,balls?.241:.137,.243)
      }
      steam(v,0,1.084,0,.466)
    })
  })
  model('room','面条与筷子','面条',(v,t)=>noodle(v,1.264,t))
  action('room','火苗、灶台和炒锅','炒菜 做饭 煮面 厨房',(v,t,q,w)=>{
    const {r}=v,k=wave(t)
    counter(v)
    for(let i=0;i<4;i++)v.fire(-1.429+.257*i,1.714,.244,.239+.107*abs(sin(q*3+i)),false)
    if(w==='煮面'){
      r.group(-1.317,1.668,0,0,0,0,.79,()=>noodle(v,1,t))
    }else{
      const p=w==='炒菜'?abs(sin(3*q)):.127
      r.group(-1.317,2.002+.45*p,0,0,0,-p*.24,.872,()=>{
        pot(r,0,0,0,1,red)
        for(let j=0;j<9;j++)r.ball(palette[j%4],.726*sin(j),.652+p*(.78+.457*sin(j*4)),.691*cos(j),.217,.134,.237)
      })
    }
    if(w==='厨房'){
      for(let j=0;j<3;j++)r.box('eff7f4',(j-1)*2.029,3.828,-2.54,1.962,1.225,.756)
      mug(r,1.338,2.196,.052,.804,blue,water)
    }else v.bot(1.784,.09,-.971,1.044,{wave:k})
  })
  action('room','用餐前后 · 餐桌','午饭 吃饭 吃饱 肚子饿 喝水',(v,t,q,w)=>{
    const {r}=v,p=wave(t),eat=w==='吃饭'||w==='吃饱',hungry=w==='肚子饿'
    v.person(-.861,.007,-.807,1.049,false,{hands:eat?p:0,joy:eat?p:0})
    r.box(wood,0,.316,.89,6.117,.671,1.811)
    if(w==='喝水'){
      mug(r,.838-p,1.372+1.183*p,1.018+.164*p,.838,aqua,water)
      v.drop(.352-.493*p,2.991,.971,.299,false)
    }else{
      rice(r,1.461,.713,.989,1.041,hungry?0:1-.987*p*Number(eat))
      if(!hungry)r.group(1.514-2.358*p,1.899+.241*p,1.61,0,0,1.224,.644,()=>cutlery(r,'筷子',t))
      if(w==='午饭'){
        plate(r,-2.365,.807,.854,.92)
        v.apple(-2.451,1.416,.817,.468)
      }else if(hungry){
        for(const d of sides)v.r.mesh('drop',water,-.971+d*.545,2.396+.23*sin(q*3),.416,.123,.192,.121)
        v.note(.462,3.33,.114,.61,blue)
      }else if(eat)v.r.ball(milk,lerp(1.35,-.676,p),1.894+.661*p,1.277,.218*(1-p))
    }
  })
  action('room','剥开的果皮','果皮',(v,t,q)=>{
    const {r}=v,p=wave(t)
    r.ball('ffd569',0,1.989+.688*p,0,1.009)
    radial(8,(u,k,i,a)=>r.group(0,1.264,0,0,a,0,1,()=>{
      r.group(0,.11,.655,-.251+2*p,0,0,1,()=>r.ball(orange,0,.762,.351,.486,1.084,.236))
    }))
  })
}
module.exports=Object.assign(register,{fruit,mug,pot,steam,chips,snack,cutlery,noodle,counter})
