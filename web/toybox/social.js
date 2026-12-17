const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,lerp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke,beam,clamp,bottle}=require('./kit')
const {girl,mom,grandpa,granny,bus}=require('./family')
const {paper,book,backpack}=require('./school')
const {arrow}=require('./math')
const {trophy}=require('./sport')
const {pencil}=require('./life')
const {animal}=require('./wild')
const {doorway}=require('./town')
const {truck}=require('./workshop')
const {cushion}=require('./furniture')
function speak(r,x,y,z,s,d,p,c=milk){
  if(p<.012)return
  r.group(x,y,z,0,0,0,s*p,()=>{
    for(let i=0;i<3;i++)arcTube(r,c,0,0,0,.239+i*.228,.239+i*.228,.057,-.769+(d<0?PI:0),.769+(d<0?PI:0))
  })
}
function tears(v,x,y,z,s,q){
  for(const d of sides){
    const k=(q*.621+(d+1)*.233)%1
    v.drop(x+.537*d*s,y-k*s*1.283,z,s*.173,false)
  }
}
function front(v,q,raised=false){
  const {r}=v
  r.box(wood,0,.124,0,7.216,.232,3.157)
  for(const d of sides){
    for(let i=0;i<5;i++){
      const x=(4.596-.322*i)*d
      r.box(i%2?rose:'c82752',x,2.732,-.386,.408,5.597,.731)
    }
    r.box(gold,d*3.962,2.422,.033,1.706,.238,.138)
  }
  for(let i=-3;i<=3;i++)r.ball(rose,1.27*i,5.023,-.894,.893,.667,.491)
}
function register({model,action,idea,reenact}){
  reenact('快乐','生日')
  reenact('想一想','回答')
  idea('room','镜中人物和指向自己的小手','我自己 自己',(v,t,q,w)=>{
    const {r}=v,k=wave(t)
    if(w==='自己'){
      r.box(mint,0,2.416,-1.36,3.734,4.287,.165)
      r.box('bcf3ff',0,2.398,-1.216,3.483,4.012,.152)
      v.person(.373,.536,-.502,.917,false,{...girl,yaw:-.617,right:1.856*k})
      v.person(-1.582,.047,.953,.932,false,{...girl,yaw:2.599,right:1.856*k})
    }else{
      v.person(0,.018,0,1,false,{tee:blue})
      r.rod(peach,[.967,1.203,.336],[.403,1.556,.804],.177)
      v.hand(.578,1.573,.866,.384,1.13,1,.876)
      v.sparkle(0,1.576,.954,.617,(t/2)%1)
    }
  })
  idea('park','两人同行与三人一起玩','他们 她们 我们 朋友 我与你 好伙伴 走吧',(v,t,q,w)=>{
    const bags=w==='他们'||w==='走吧',girls=w==='她们',trio=w==='我们',play=w==='好伙伴'||trio
    for(let i=0;i<(trio?3:2);i++){
      const girlRole=girls||(!bags&&i===1),x=trio?(i-1)*2.66:(i-.5)*3.176+(bags?1.279*sin(q):0),y=.073+(play?.187:.061)*abs(sin(4*q+i))
      v.person(x,y,0,.876,false,{...girlRole?girl:{},tee:[blue,rose,mint][i],yaw:bags?1.073:.231-i*.226,walk:bags?sin(6*q+i):0,hands:play?.314+.3*sin(q*3+i):.522,joy:.945})
      if(bags)backpack(v.r,x-.662,y+1.234,.181,.568,i?gold:rose)
    }
    if(play)v.ball('basket',1.751*cos(q*2),1.173+1.247*abs(sin(q*2)),1.211,.441,q*2)
    else if(!bags)v.r.mesh('heart',pink,0,2.561+.152*sin(q*3),.331,.511,.497,.168)
  })
  idea('road','自己和心爱的小卡车','这是我的',(v,t,q)=>{
    v.person(-1.975,.164,-.273,.984,false,{right:.346*wave(t)})
    truck(v,'卡车',1.435,.18,.851,1.019)
    v.r.mesh('heart',rose,.043,3.363+.103*sin(q*3),.118,.366,.353,.074)
  })
  action('park','单脚站立与模仿','我也会',(v,t,q)=>{
    for(const a of sides){
      const u=a<0?wave(t,.14,.943,4.351,5.074):wave(t,1.665,2.429,5.034,5.942)
      v.person(1.798*a,.083,0,.959,false,{...a<0?girl:{},hands:1.06*u,lift:1.478*u,roll:.119*u})
    }
  })
  idea('park','交叉两手表示拒绝','不要',(v,t,q)=>{
    const {r}=v,p=wave(t)
    v.person(0,.014,-.481,1.061,false,{...girl,sad:1,look:.328*sin(q*4)})
    for(const a of sides){
      const x=a*(1.288-1.917*p),y=1.56+.796*p
      r.rod(peach,[.923*a,1.073,.133],[x,y,.993+.193*a],.161)
      v.hand(x,y,1.074+.202*a,.452,.644*a*p,a,.123)
    }
  })
  action('park','相向走来、挥手或道别','你好 您好 见面 认识 来了 好久 总是 再见',(v,t,q,w)=>{
    const part=w==='再见',arrival=['来了','见面','好久','认识'].includes(w),p=wave(t,.066,2.629,4.023,5.96)
    const away=part?p:arrival?1-p:0,grand=w==='您好',late=w==='认识'
    for(const d of sides){
      const older=grand&&d>0,k=late&&d>0?wave(t,2.36,3.228,4.584,5.932):wave(t,.588,1.648,4.74,5.942)
      const x=d*(1.388+(d>0?2.287:.759)*away),y=.07+.086*abs(sin(6*q))*away
      const n=(1.677+.361*sin(q*5+d))*k
      v.person(x,y,0,older?.999:.923,older,{...older?grandpa:d>0?girl:{},yaw:-.483*d,walk:sin(q*6)*bow(away),right:d<0?n:0,left:d>0?n:0,joy:w==='总是'?1:k,nod:grand&&d<0?.294*bow(p):0})
    }
    if(w==='好久')v.confetti(0,2.331,1.264,2.071,ramp(2.167,4.252,t))
  })
  action('park','说话、倾听与轮流回应','说话 语言 对话 一句话 吵架',(v,t,q,w)=>{
    const bot=w==='对话',argue=w==='吵架'
    for(const d of sides){
      const p=argue?.734:wave((t+(d<0?0:3))%6,.13,.641,2.328,2.944),x=d*1.957
      if(bot&&d>0)v.bot(x,0,0,1.126,{yaw:-.583,left:.39+p*.661,tilt:.092*sin(q*3),happy:p<.111})
      else v.person(x,.052,0,.954,false,{...d<0?girl:{},yaw:-d*.831,open:.12+.754*p*abs(sin(q*7)),tilt:p*.089*sin(q*5),sad:argue,right:d<0?.793*p:0,left:d>0?.793*p:0})
      speak(v.r,d*.924,2.493,.766,.942,-d,p,argue?red:cream)
    }
    if(w==='语言')v.r.mesh('heart',rose,0,3.538,0,.452,.443,.134)
  })
  action('park','公鸡昂头打鸣','叫声',(v,t,q)=>{
    const {r}=v,k=wave(t%3,.291,1.093,2.098,2.386)
    v.bird(-.846,.041,0,1.784,{open:k,yaw:.596,flap:k*.817,nod:-.198*k})
    for(let j=-1;j<=1;j++)r.ball(red,-.592+.336*j,3.318-.12*abs(j)+.147*k,0,.221,.411,.195)
    r.ball(red,.174,1.659,.914,.189,.357,.139)
    speak(r,.873,2.136,1.132,1.928,1,k)
  })
  idea('park','提出邀请后轮流踢球','好吗 你呢 可以 好呀',(v,t,q,w)=>{
    const k=wave(t,1.674,3.226,4.037,5.671)
    for(const d of sides){
      const p=d<0?wave(t,.131,.521,1.543,1.924):wave(t,2.671,3.341,4.367,4.824)
      v.person(2.152*d,.036,0,.924,false,{...d>0?girl:{},yaw:-d*.654,hands:.512*p,joy:d>0?k:.614,nod:d>0?.136*p*sin(q*5):0,lift:d<0?.612*bow(k):0})
      speak(v.r,1.061*d,2.532,.844,.891,-d,p)
    }
    v.ball('soccer',-1.103+2.128*k,.658+.479*bow(k),1.034,.551,k*5)
  })
  action('room','门开了，小伙伴探头招手','这是谁 欢迎',(v,t,q,w)=>{
    const p=wave(t),k=ramp(.293,.983,p)
    doorway(v.r,.123,.031,-1.119,1.574,p)
    if(k>.017)v.person(.115+.497*k,.097,.39,.447+.469*k,false,{...girl,right:.379+1.304*k,joy:k})
    if(w==='欢迎')v.pet('dog',2.842,.081,0,.858,{yaw:-.347,arms:.442*p,wag:k})
  })
  idea('room','点点头与想问题','不知道 同意 思考',(v,t,q,w)=>{
    const yes=w==='同意',think=w==='思考'
    if(think)animal(v,'棕熊',-.597,.043,0,1.291,{wave:.638,tilt:.213})
    else for(let i=-1;i<=1;i++){
      if(!yes&&i)continue
      v.person(2.655*i,.061,0,i?.769:.95,false,{tee:[mint,rose,blue][i+1],braids:!!i,nod:yes?.321*sin(4*q+i):.12,look:yes?0:.921*sin(q*2),hands:yes?.32:.873,open:.227})
    }
    if(!yes){
      const {r}=v
      for(let j=0;j<3;j++)r.ball(cream,1.07+.291*j,2.994+j*.274,0,.089+.066*j)
      v.sign('?',2.373,3.987,0,1.073,1.246,blue)
    }
  })
  action('road','先后到站排队上车','排队 顺序 拥挤 失望',(v,t,q,w)=>{
    const {r}=v,p=wave(t,.206,3.124,4.394,5.922),late=w==='失望',full=w==='拥挤'
    if(full){
      r.box(gold,0,2.28,-1.516,8.798,4.419,.626)
      r.box(aqua,0,2.618,-.989,8.337,3.121,.313)
      for(let j=0;j<7;j++){
        const x=(j-3)*1.171+.157*sin(q*3)
        v.person(x,.227+(j%2)*.389,j%2?-.668:1.051,j%2?.949:.794,j%2!==0,{tee:palette[j],braids:j%3===0})
      }
      r.box(red,0,.723,1.969,9.744,1.352,.27)
      return
    }
    if(w!=='顺序')bus(v,late?1.066+p*6.265:3.04,.112,-.897,.775,p)
    for(let i=0;i<(late?1:3);i++){
      const k=wave(t,.077+i*.713,1.536+i*.721,4.322,5.947)
      const x=late?-1.549:1.139-i*2.081-2.537*(1-k)
      v.person(x,.12,.67,.771,false,{braids:i%2===1,tee:palette[i],yaw:late?.441:1.084,sad:late?p:0,walk:bow(k)*sin(5*q)})
      if(w==='顺序'&&k>.829)v.sign(String(i+1),x,3.946,.227,.764,.784,gold)
    }
  })
  action('stadium','舞台、观众与谢幕','害怕 鞠躬 戏剧 鼓励 很棒',(v,t,q,w)=>{
    const {r}=v,bowDown=w==='鞠躬',shy=w==='害怕',show=w==='戏剧',p=wave(t),jump=w==='很棒'
    front(v,q)
    r.group(show?-1.312:shy?.216*sin(5*q):0,1.271+(jump?1.051*abs(sin(q*3)):0),.157,bowDown?.843*p:0,0,0,1,()=>{
      v.person(0,-.934,0,.87,false,{...girl,sad:shy,rest:bowDown?p:0,tilt:shy?.227:.024,hands:jump?.973:show?.586:.051,joy:jump?.986:0})
    })
    if(show)v.bot(1.343,.269,0,.934,{yaw:-.674,arms:p*.657,happy:true})
    if(jump||w==='鼓励'){
      v.confetti(0,3.128,.942,2.364,(t/2)%1)
      for(const d of sides)for(const a of sides)v.hand(d*2.073+a*(.242+.352*abs(sin(5*q))),.711,1.515+.213*a,.493,.161*d,a,.517)
    }
  })
  idea('park','朋友离开与找不到小狗','难过 伤心 大哭',(v,t,q,w)=>{
    const p=wave(t,.231,2.662,4.778,5.952),bear=w==='大哭'
    if(bear){
      animal(v,'棕熊',0,.048,0,1.287,{yaw:0})
      tears(v,0,3.234,1.634,1.484,q)
    }else{
      v.person(-.842,.043,0,.976,false,{...girl,sad:p,nod:.163*p,look:.563})
      if(w==='伤心'){
        if(p<.927)v.pet('dog',1.933+3.848*p,.046,.311,.794,{yaw:.88})
        v.bone(1.418,.361,.646,.564,.135)
      }else v.person(1.243+4.341*p,.036,.362,.876,false,{yaw:1.188,walk:sin(q*6)})
      if(p>.646)tears(v,-.568,2.36,1.277,.978,q)
    }
  })
  idea('park','微笑与高兴的表情','心情 微笑 兴奋',(v,t,q,w)=>{
    const teacher=w==='微笑',trip=w==='兴奋',k=wave(t)
    v.person(0,.09+(trip?.568*abs(sin(3*q)):0),0,trip?.898:1.066,teacher,{...teacher?mom:girl,hands:trip?.96:.162,tilt:.13*sin(q*2),joy:k})
    if(trip)backpack(v.r,-1.518,1.441,.149,.653,gold)
    else if(k>.361)for(const a of sides)v.r.mesh('heart',rose,a*1.818,3.226+.309*sin(q*3+a),0,.322*k,.31*k,.098)
  })
  action('room','把笑脸画在纸上','笑脸',(v,t,q)=>{
    const {r}=v
    paper(r,0,2.228,0,1.404)
    cap(r,sun,0,2.239,.113,1.374)
    for(const a of sides)r.ball(navy,.461*a,2.559,.189,.144,.207,.071)
    const a=PI+.287,b=a+2.564*wave(t)+.001
    arcTube(r,wood,0,2.069,.204,.859,.611,.068,a,b)
    pencil(r,.859*cos(b)+.817,2.967+.611*sin(b),.466,.773,-.758)
  })
  action('stadium','队员举起双手庆祝','庆祝 欢呼',(v,t,q,w)=>{
    for(let i=-1;i<2;i++)v.person(2.32*i,.04+.437*abs(sin(3*q+i)),0,.832,false,{hands:1.623+.478*sin(3*q+i),tee:palette[i+1],joy:1,braids:!!i})
    if(w==='庆祝')trophy(v,0,1.106,1.196,.539)
    v.confetti(0,3.985,.931,2.923,(t/2)%1,29)
  })
  idea('room','在图书馆轻轻翻书','安静',(v,t,q)=>{
    const {r}=v
    for(const d of sides){
      r.box(wood,d*2.723,1.96,-.879,2.337,3.967,.844)
      for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
        r.box(palette[j+3+i],d*2.72+.291*i,.484+.914*j,-.386,.243,.699,.326)
      }
    }
    v.person(0,.076,-.139,.979,false,{...girl,rest:.86,tilt:.127*sin(q),nod:.13})
    book(r,0,1.443,1.02,.839,.866+.093*sin(q))
  })
  action('park','小鸟飞到同伴身边','同伴',(v,t,q)=>{
    const k=wave(t)
    for(const a of sides)v.bird((1.257+(1-k)*1.738)*a,.239+(1-k)*(1.322+.657*a)+.143*abs(sin(q*4)),0,1.559,{yaw:-.481*a,flap:sin(q*7),sky:a<0})
  })
  action('park','给树苗浇水','爱护',(v,t,q)=>{
    const {r}=v,k=wave(t)
    v.tree(1.479,0,0,.585+.443*k)
    v.person(-1.978,.111,0,.883,false,{right:.429+.301*k,yaw:.661})
    r.group(-.701,1.637,.834,0,0,-.458*k,.678,()=>{
      r.drum(blue,0,0,0,.732,1.09)
      ring(r,mint,-.722,0,0,.499,.096)
      r.rod(blue,[.536,-.13,0],[1.638,.595,0],.116)
    })
    if(k>.174)for(let i=0;i<6;i++){
      const p=(t*1.859+.148*i)%1
      v.drop(.356+.902*p,1.649-1.424*p*p,.841,.143,false)
    }
  })
  action('room','妈妈和孩子张开双臂拥抱','拥抱',(v,t,q)=>{
    const k=wave(t)
    v.person(1.776-1.254*k,.069,-.427,1.022,true,{...mom,hands:.797-.593*k,yaw:-.541,joy:k})
    v.person(-1.823+1.58*k,.072,.82,.781,false,{hands:.812,joy:k,yaw:.734+1.283*k,tee:gold})
    if(k>.123)v.r.mesh('heart',rose,-1.611,3.667,.814,.615*k,.571*k,.172)
  })
  action('room','摸摸小狗、照料小猫','照顾 喜爱',(v,t,q,w)=>{
    const cat=w==='照顾',k=wave(t)
    v.person(-1.391,.023,0,.922,cat,{...cat?granny:girl,yaw:.531,right:.858+.183*sin(4*q),joy:k})
    v.pet(cat?'cat':'dog',1.142,.086,.143,.888,{tilt:-.136,arms:.423*k,wag:1})
    v.r.mesh('heart',rose,.338,3.243+.334*sin(q*2),.928,.373,.353,.129)
  })
  idea('room','墙上的影子随人挥动','人影',(v,t,q)=>{
    const {r}=v,k=wave(t)
    r.box('fff2bd',.07,2.431,-.961,7.226,4.892,.176)
    r.group(1.124,0,-.811,0,0,0,1.066,()=>{
      r.ball(steel,0,2.941,0,1.139,1.259,.113)
      r.ball(steel,0,1.449,0,.818,.887,.115)
      for(const d of sides){
        const a=.372+(d>0?1.793*k:.341)
        r.rod(steel,[d*.464,1.679,0],[d*(.582+.862*sin(a)),1.679-.93*cos(a),0],.154)
        r.rod(steel,[d*.31,1.012,0],[d*.368,.137,0],.226)
      }
    })
    v.person(-1.377,.04,.531,.922,false,{right:1.793*k,left:.341})
  })
}
module.exports=Object.assign(register,{speak,tears,front})
