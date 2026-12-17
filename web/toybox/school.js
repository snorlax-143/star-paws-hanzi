const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {pencil}=require('./life')
const {monitor,clock}=require('./tech')
const {sunFace}=require('./nature')
const {tower}=require('./town')
function lines(r,x,y,z,s,n=5,c='627d9b'){
  for(let i=0;i<n;i++){
    const a=i===n-1?.61:i%2?.84:1
    r.box(c,x-.5*s*(1-a),y-i*s*.178,z,s*a,.057*s,.026)
  }
}
function book(r,x,y,z,s,open=1,c=blue,mode=''){
  r.group(x,y,z,-.206,0,0,s,()=>{
    r.box(c,0,0,0,.163,2.12,.251)
    for(const d of sides){
      r.group(0,0,0,0,-d*(1-open)*1.453,0,1,()=>{
        r.box(c,d*.739,0,0,1.512,2.117,.132)
        r.box(cream,d*.706,.022,.125,1.363,1.943,.188)
        if(mode==='相册'){
          r.box(metal,d*.701,.116,.239,1.204,1.363,.053)
          r.box(water,d*.703,.145,.27,1.09,1.197,.053)
          for(const a of sides){
            r.ball(a>0?red:mint,d*.704+.267*a,-.162,.29,.266,.219,.092)
            r.ball(wood,d*.704+.267*a,.351+.139*a,.291,.242,.248,.101)
            r.ball(peach,d*.704+.267*a,.288+.139*a,.333,.226,.217,.092)
          }
        }else{
          if(d===-1)r.mesh('star',gold,-.728,.514,.229,.326,.327,.059)
          lines(r,d*.712,d<0?-.066:.654,.236,.989,d<0?4:8)
        }
      })
    }
  })
}
function flipping(r,x,y,z,s,k,c=blue){
  r.group(x,y,z,-.206,0,0,s,()=>{
    book(r,0,.059,-.219,1,1,c)
    r.group(0,0,.3,0,-k*PI,0,1,()=>{
      r.box(milk,.676,0,0,1.371,1.945,.055)
      for(const a of sides)lines(r,.665,.672,a*.042,.987,8)
    })
  })
}
function backpack(r,x,y,z,s,c=gold,k=0){
  r.group(x,y,z,0,.317,0,s,()=>{
    for(const d of sides)arcTube(r,blue,d*.612,-.025,-.416,.498,.911,.099)
    arcTube(r,navy,0,1.017,0,.386,.462,.109,0,PI)
    r.box(c,0,0,0,2.155,2.448,1.004,0,0,0,.2,'pillow')
    r.box(navy,0,1.123,.032,1.682,.189,.559)
    if(k>0)r.box(mint,0,1.147+.28*k,0,1.427,.988*k,.401)
    r.box('f68917',0,-.405,.561,1.806,1.064,.661,0,0,0,.2,'pillow')
    r.box(cream,0,-.207,.893,1.514,.136,.044)
    r.mesh('star',sun,0,-.594,.934,.291,.297,.066)
    for(const d of sides)r.box(blue,d*.618,.601,.548,.222,.844,.133)
    r.box(c,0,.956,.588,2.024,.447,.272)
  })
}
function board(r,x,y,z,s){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(wood,0,0,0,4.355,2.68,.309)
    r.box('17645b',0,0,.156,4.103,2.433,.117)
    r.box(oak,0,-1.345,.17,4.581,.183,.51)
    r.box(milk,-1.073,-1.178,.236,.433,.102,.102)
    r.box(gold,1.181,-1.178,.289,.629,.173,.258)
  })
}
function desk(r,x,y,z,s){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(oak,0,1.367,0,3.811,.216,1.619)
    r.box(wood,0,1.026,0,3.437,.496,1.363)
    for(const d of sides){
      for(const a of sides)r.box(wood,1.538*d,.57,.48*a,.223,1.135,.206)
      r.box(oak,.833*d,1.027,.665,1.554,.38,.113)
      r.ball(metal,.835*d,1.032,.729,.13,.089,.085)
    }
  })
}
function ruler(r,x,y,z,s,a=0){
  r.group(x,y,z,0,0,a,s,()=>{
    r.box(sun,0,0,0,3.327,.657,.153)
    for(let i=0;i<=30;i++){
      const h=i%5?.164:.332
      r.box(navy,-1.408+.095*i,.288-h*.5,.084,.022,h,.021)
    }
    for(let i=0;i<=6;i++)r.label(String(i),-1.405+.475*i,-.179,.101,.199,.193,ink)
  })
}
function eraser(r,x,y,z,s,angle=0){
  r.group(x,y,z,0,0,angle,s,()=>{
    r.box(cream,0,0,0,1.91,1.107,.548)
    r.box(blue,.209,0,0,1.146,1.126,.592)
    r.box(water,.354,.013,.313,.15,1.059,.042)
    r.mesh('star',gold,-.029,0,.352,.242,.243,.054)
  })
}
function paper(r,x,y,z,s,mode=''){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box(milk,0,0,0,2.222,2.817,.103)
    if(mode==='文件'||mode==='一百分'||mode==='报纸'||mode==='写作'){
      lines(r,0,.616,.073,1.773,6)
      r.box(blue,0,1.063,.073,1.757,.177,.071)
      if(mode==='一百分'){
        r.label('100',.244,.789,.116,1.146,.827,red)
        arcTube(r,red,.222,.798,.145,.759,.495,.035)
      }
      if(mode==='报纸'){
        r.label('日报',-.094,1.061,.109,1.05,.348,milk)
        r.box(aqua,-.491,-.312,.114,.686,.856,.073)
        r.ball(sun,-.569,-.273,.154,.214,.228,.052)
      }
    }
  })
}
function calendar(v,x,y,z,s,n,q){
  const {r}=v
  r.group(x,y,z,0,0,.028*sin(q),s,()=>{
    r.box(n===2?red:blue,0,0,0,2.163,2.384,.351)
    r.box(milk,0,-.167,.216,1.935,1.828,.144)
    for(const d of sides)ring(r,navy,.534*d,1.108,.186,.187,.05)
    r.label(n===0?'1月':String(5)+'月',0,.953,.213,1.09,.378,cream)
    r.label(String(n||1),0,-.131,.302,1.712,1.632,n===2?red:navy)
  })
}
function register({model,action,idea}){
  exhibit(model,'room','拉链、背带和装进书包的书','书包 背包',(v,w,t,q)=>backpack(v.r,0,-.168,0,1.228,w==='书包'?blue:'ff820b',w==='书包'?1-wave(t):0))
  exhibit(model,'room','书页与书脊','书本 日记本 相册 书签 书页',(v,w,t,q)=>{
    const {r}=v,k=wave(t)
    if(w==='书页')return flipping(r,0,0,0,1.395,k)
    book(r,0,0,0,1.43,1,w==='日记本'?rose:blue,w)
    if(w==='书签'||w==='日记本')blade(r,.844* k,1.306-.811*k,.561,.821,leaf,1.058+.32*k)
  },1,{turn:.304})
  action('room','把书合起来','合上',(v,t,q)=>book(v.r,0,2.147,.214,1.535,1-wave(t)))
  exhibit(model,'room','书面、纸张与分栏','文件 一张纸 一百分 报纸',(v,w)=>paper(v.r,0,0,0,1.241,w))
  exhibit(model,'room','活页文件夹','文件夹',(v,w,t,q)=>{
    const {r}=v
    r.box(blue,0,0,0,3.021,2.178,.273)
    r.box(blue,-.857,.998,0,1.327,.689,.246)
    paper(r,.304,.446+.42*sin(q),.157,.812,'文件')
    r.box('299bfe',0,-.193,.378,3.077,1.753,.189)
    r.box(cream,-.541,.207,.489,1.392,.427,.053)
  },1.078)
  exhibit(model,'room','笔、尺和橡皮','文具 橡皮 直尺 铅笔盒',(v,w,t,q)=>{
    const {r}=v
    if(w==='橡皮')return eraser(r,0,0,0,1.762,.326)
    if(w==='直尺')return ruler(r,0,0,0,1.513,.444)
    if(w==='文具'){
      ruler(r,-1.363,.069,0,.974,-1.262)
      eraser(r,.763,-.559,0,1.056,-.193)
      pencil(r,1.016,.615,0,.86,-1.267)
    }else{
      const k=wave(t)
      r.box(blue,0,.437,-.546,4.101,1.262,.287)
      r.box(mint,0,.438,-.373,3.732,1.023,.144)
      r.box(blue,0,-.609,0,4.113,.379,1.34)
      for(let i=0;i<3;i++)pencil(r,0,-.213+(1-ramp(.271*i,.458+.242*i,k))*1.677,-.226+i*.346,.918,-halfPi,[gold,pink,blue][i])
    }
  },1,{turn:.232})
  action('room','铅笔写下木的四笔','写字 用笔 写作',(v,t,q,w)=>{
    const {r}=v,p=ramp(.127,4.131,t),composition=w==='写作'
    paper(r,-.407,2.26,0,1.391)
    const strokes=composition?Array.from({length:6},(_,i)=>[[-1.531,3.593-.511*i],[.881-.111*(i%2),3.593-.511*i]]):
      [[[-1.519,2.68],[.671,2.68]],[[-.394,3.687],[-.394,.991]],[[-.452,2.603],[-1.533,1.422]],[[-.297,2.602],[.726,1.418]]]
    let point
    for(let i=0;i<strokes.length;i++){
      const [a,b]=strokes[i],k=clamp(strokes.length*p-i)
      if(k<=0&&i)break
      point=[lerp(a[0],b[0],k),lerp(a[1],b[1],k),.15]
      if(k>0)r.rod(ink,[...a,.15],point,composition?.043:.094)
    }
    pencil(r,point[0]+.979,point[1]+1.051,.353,.866,-.748)
  })
  model('room','桌腿、抽屉与桌面','书桌',(v,t,q)=>{
    const {r}=v
    r.group(0,0,0,0,.248*sin(q),0,1.599,()=>{
      desk(r,0,.044,0,1)
      r.box(blue,-.669,1.581,.093,1.502,.115,1.057)
      r.box(milk,-.673,1.626,.097,1.461,.067,1.011)
      r.drum(red,1.186,1.756,0,.213,.568)
      for(let j=-1;j<2;j++)pencil(r,1.191+.087*j,2.066,.092,.341,-j*.18,palette[j+2])
    })
  })
  model('room','画框中的山水','图画',(v,t,q)=>{
    const {r}=v
    r.box(wood,0,2.31,-.337,5.424,3.981,.212)
    r.box(aqua,0,2.312,-.221,5.138,3.631,.11)
    r.box('347ddd',0,1.22,-.121,5.137,1.402,.117)
    for(let j=0;j<3;j++)cone(r,j%2?leaf:mint,-1.365+j*1.33,2.42-.154*j,.011,1.014,.989-.081*j,.217)
    cap(r,sun,1.418,3.196,.109,.542)
    v.cloud(-.672+.417*sin(q),3.524,.177,.609)
  })
  action('room','捧书朗读与翻页','看书 念书 经常看书 读书 学习',(v,t,q,w)=>{
    const {r}=v,deskMode=w==='学习'
    v.person(0,.037,-.913,1.061,false,{tilt:.116*sin(q*2),tee:w==='念书'?rose:blue,hands:-.196})
    if(deskMode)desk(r,0,0,.846,1.09)
    flipping(r,0,deskMode?2.077:1.518,.851,.94,wave(t),w==='读书'?mint:rose)
    if(w==='念书')v.music(1.127,2.416,.343,t/2,1)
    if(w==='经常看书')clock(r,2.375,3.182,0,.977,q*2)
  })
  action('road','背上书包去学校','上学 去上学 迟到',(v,t,q,w)=>{
    const fast=w==='迟到',k=wave(t,.1,fast?1.997:3.686,4.286,5.933)
    tower(v.r,2.953,0,-1.451,.971,3,4,peach,q)
    v.sign('学校',2.852,3.082,-.299,2.133,.748,gold)
    const x=-2.668+4.147*k,y=.148+.116*abs(sin(q*(fast?8:5)))
    v.person(x,y,.374,.892,false,{walk:sin(q*(fast?8:5)),yaw:1.296,roll:fast?-.152:-.042})
    backpack(v.r,x-.65,y+1.27,.291,.561,red)
    if(fast)clock(v.r,-2.411,3.166,-.111,.987,q*3)
  })
  model('room','星形粉笔画','黑板',(v,t,q)=>{
    const {r}=v,k=wave(t,.167,3.13,4.572,5.995)*5
    board(r,0,2.353,0,1.414)
    const pt=i=>[1.344*sin(i*TAU*.4),2.246+1.307*cos(i*TAU*.4),.387]
    for(let i=0;i<k;i++){
      const a=pt(i),b=pt(i+1)
      r.rod(milk,a,a.map((n,j)=>lerp(n,b[j],clamp(k-i))),.053)
    }
  })
  model('room','木字的笔画','汉字',(v,t,q)=>{
    board(v.r,0,2.251,0,1.443)
    v.r.label('木',0,2.309,.384,2.92,2.919,cream)
    v.tree(2.553,0,.519,.79)
  })
  action('room','老师、学生与黑板','班级 上课 老师 听讲 回答 教室',(v,t,q,w)=>{
    const {r}=v,student=['听讲','回答','班级'].includes(w),room=w==='教室',p=wave(t)
    board(r,-.49,3.31,-1.454,1.011)
    r.label('1 + 2',-.743,3.37,-1.215,2.17,1.176,milk)
    if(!room)v.person(2.112,.071,-.216,student?.838:.998,true,{left:1.241+.351*sin(q*3),yaw:-.284,tee:mint})
    if(w!=='老师'){
      for(let i=0;i<(room?3:2);i++){
        const x=-2.496+2.415*i
        if(!room)v.person(x,.078,.583,w==='回答'&&i===1?.75:.581,false,{tee:i?pink:blue,right:i&&w==='回答'?2.287*p:.109,yaw:student&&w!=='听讲'?0:3.097})
        desk(r,x,.04,room?.741:1.674,.613)
      }
      if(room)for(let i=0;i<3;i++)desk(r,-2.491+2.403*i,.04,-1.046,.506)
    }
    if(w==='回答'&&p>.5)v.sign('3',1.075,2.688,.863,.833,.943,sun)
  })
  action('park','毕业帽抛上天空','毕业',(v,t,q)=>{
    const {r}=v,p=arc(ramp(.83,3.299,t))
    v.person(.153,.081,0,.89,true,{hands:p*1.77,tee:navy,joy:p})
    r.group(.153+.25*p,3.279+.918*p,0,.224,.88*p,.313*p,1,()=>{
      r.drum(navy,0,.116,0,.771,.311)
      r.box(ink,0,.331,0,1.868,.124,1.858,0,.786,0)
      r.rod(gold,[1.16,.293,0],[1.218,-.287,0],.051)
    })
    v.confetti(0,2.414,.611,2.61,ramp(1,3.323,t))
  })
  exhibit(model,'room','算盘珠沿轴拨动','算盘',({r},w,t,q)=>{
    for(const d of sides){
      r.box(wood,2.145*d,0,0,.231,2.65,.381)
      r.box(wood,0,d*1.262,0,4.417,.227,.412)
    }
    r.box(wood,0,.424,0,4.232,.142,.312)
    for(let j=-4;j<=4;j++){
      const x=j*.429
      r.drum(oak,x,0,0,.054,2.461)
      const k=ramp(0,.87,.541+.556*sin(q*2+j))
      for(let i=0;i<5;i++)r.ball(j%2?wood:'d55d1d',x,-1.041+i*.21+(i>abs(j)?.347*k:0),.017,.207,.129,.204)
      for(let i=0;i<2;i++)r.ball(navy,x,1.042-i*.196-.187*(1-k),.022,.209,.128,.205)
    }
  },1.194)
  idea('room','翻动日历与圈出日期','日历 日期 元旦',(v,t,q,w)=>{
    const n=w==='元旦'?0:w==='日期'?1+Math.floor(wave(t)*4):2
    calendar(v,0,2.33,0,1.538,n,q)
    if(w==='日历')arcTube(v.r,red,0,2.067,.588,1.111,1.047,.063,0,.021+wave(t)*TAU)
    if(w==='元旦'){
      v.confetti(0,3.554,.554,2.91,(t/3)%1,27)
      v.confetti(.104,3.4,.79,2.989,(t/3+.543)%1)
    }
  })
  idea('room','前一天、今天与后一天','昨天 今天 明天 每天',(v,t,q,w)=>{
    const {r}=v,n=w==='每天'?Math.floor(t/2):['昨天','今天','明天'].indexOf(w)
    for(let i=0;i<3;i++){
      const x=(i-1)*2.921,p=i===n?wave(t%2,.121,.416,1.667,1.931):0
      calendar(v,x,1.544+.28*p,0,1.059+.152*p,i+1,q)
      if(i===1)sunFace(v,x,3.832,-.516,.621)
      else v.cloud(x,3.697,-.156,.806,i?'fff7fb':'98aac7')
      if(i===0)for(let j=0;j<5;j++)v.drop(x-.684+j*.331,3.482-(t*2+j*.428)%1,.068,.129,false)
      if(i===n)v.star(x,.279,.536,.293+.078*sin(q*3),.088)
    }
  })
  idea('room','弯弯的问号与感叹号','问号 感叹号',(v,t,q,w)=>{
    const {r}=v
    r.group(0,2.238+.163*sin(q*2),0,0,.322*sin(q),.164*sin(2*q),1,()=>{
      if(w==='问号'){
        arcTube(r,blue,0,.864,0,.811,.733,.266,-1.364,PI-.129)
        r.rod(blue,[.167,.173,0],[0,-.462,0],.262)
      }else r.rod(red,[0,1.329,0],[0,-.435,0],.31)
      r.ball(w==='问号'?blue:red,0,-1.253,0,.397)
    })
  })
  model('room','电视台的新闻画面','新闻',(v,t,q)=>{
    monitor(v,0,2.367,0,1.489,'电视')
    v.sign('新闻',-1.33,1.479,.639,1.944,.643,rose)
    v.person(.826,.977,.566,.626,true,{left:.577+.289*sin(q*2)})
  })
}
module.exports=Object.assign(register,{book,desk,backpack,eraser,board,flipping,ruler,calendar,paper})
