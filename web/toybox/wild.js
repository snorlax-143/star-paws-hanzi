const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke}=require('./kit')
const fur={
  灰狼:['7887a0',cream,navy],老虎:['ff9326',cream,ink],狐狸:['e26527',cream,cocoa],豹子:['efa538','ffd093',cocoa],
  狮子:['e89a2e',cream,cocoa],猴子:['ac5727','ffbe7f',wood],棕熊:['8d5231','eaa568',cocoa],
  猩猩:['573634','cc8b71','342335'],熊猫:[milk,milk,ink],北极熊:['f2f6ff',milk,steel],
  兔子:[milk,cream,pink],树懒:['a88563','fbd59b','54382f'],刺猬:['99522a',cream,cocoa],老鼠:['9597ad','ffdcbe',pink],
  仓鼠:['e39651',cream,wood],臭鼬:['393549',cream,milk]
}
function animal(v,w,x,y,z,s,options={}){
  const [c,b,d]=fur[w]
  const {r,t}=v,fox=w==='狐狸'||w==='灰狼',cat=['老虎','豹子','狮子'].includes(w),panda=w==='熊猫',lion=w==='狮子',
    bear=w.includes('熊'),ape=w==='猩猩'||w==='猴子',slow=w==='树懒',spiny=w==='刺猬',mouse=w==='老鼠',skunk=w==='臭鼬',ham=w==='仓鼠'
  const {yaw=.249*sin(t*TAU/6),wave=0,tilt=.08*sin(t*2.094)}=options
  if(w==='兔子')return v.pet('rabbit',x,y,z,s*.861,{yaw,tilt,arms:wave})
  const feet=panda?ink:c
  r.group(x,y,z,0,yaw,0,s,()=>{
    if(fox||skunk){
      const a=sin(t*5.235)*.236
      r.group(-.465,.532,-.48,0,.13,-.858+a,1,()=>{
        r.ball(c,-1.046,.123,0,1.321,.56,.441)
        r.ball(skunk?cream:b,-1.981,.076,0,.617,.422,.381)
        if(skunk)r.ball(milk,-1.37,.478,.136,.821,.236,.261)
      })
    }else if(mouse||w==='猴子'||cat){
      r.rope(mouse?pink:c,Array.from({length:19},(_,n)=>{
        const u=n/18
        return [-.702-1.402*sin(u*2.41)+.361*u*sin(t*4.18),.538+u*1.329-.459*sin(2*PI*u),-.19]
      }),mouse?.053:.112)
      if(lion)r.ball(wood,-1.643+.353*sin(t*4.18),1.91,-.197,.265)
    }
    if(spiny)for(let k=0;k<46;k++){
      const a=k*2.399,b=k/23-1
      r.group(0,1.492,-.249,0,b*PI,a,1,()=>cone(r,k%2?wood:cocoa,0,1.019,-.25,.162,.532))
    }
    r.mesh('pear',spiny?b:c,0,1.096,0,ham?1.081:.848,1.019,.751)
    r.ball(b,0,.879,.311,.69,.777,.413)
    for(const a of sides){
      r.ball(feet,.594*a,.337,.226,.472,.367,.623)
      r.ball(b,.607*a,.322,.789,.272,.222,.084)
      r.group(.714*a,1.472,.092,0,-.174*a,a*(.378+.29*sin(t*4.18+a)+(a>0?wave:0)*(slow?.611:2.137)),1,()=>{
        r.ball(feet,0,-.333,0,.252,ape?.716:.564,.299)
        r.ball(slow?cream:feet,0,ape?-.892:-.644,.126,.273,.26,.267)
        if(slow)for(let j=-1;j<=1;j++)r.ball(cream,j*.139,-.914,.257,.047,.182,.049)
      })
    }
    r.group(0,2.276,0,0,-.096,tilt,1,()=>{
      if(lion)radial(13,(u,k)=>r.ball('a64e24',u*1.057,k*.977,-.148,.516,.491,.436))
      for(const a of sides){
        if(fox||cat&&!lion||skunk){
          r.group(.78*a,.736,0,0,0,-a*.437,1,()=>{
            cone(r,c,0,0,0,fox?.516:.441,fox?.707:.493,.366)
            cone(r,'ff989a',0,.043,.119,.291,fox?.503:.322,.268)
          })
        }else if(!spiny&&!slow){
          const k=mouse?.563:ape?.487:.349
          const dx=a*(ape?1.123:.891),dy=ape?.031:.754
          r.ball(panda?ink:c,dx,dy,0,k,k,.236)
          if(!panda)r.ball(mouse?pink:b,dx,dy,.167,k*.714,k*.716,.101)
        }
      }
      r.ball(spiny?b:c,0,0,0,1.19,.989,.936)
      if(ape||slow){
        r.ball(b,0,-.099,.469,1,.793,.53)
        for(const a of sides)r.ball(b,.326*a,.273,.535,.445,.493,.437)
      }
      if(skunk)r.ball(cream,0,.635,.508,.139,.453,.276,-.53)
      if(w==='老虎')for(let j=-1;j<=1;j++)r.ball(ink,.286*j,.721,.627,.081,.293-.056*abs(j),.059,-.279,0,-.141*j)
      for(const a of sides){
        if(w==='老虎'||w==='豹子')for(let j=0;j<3;j++)r.ball(d,(.959-.046*j)*a,.276*j-.331,.609,w==='老虎'?.237:.073,.064,.073,0,.434*a,a*.139)
        if(panda||slow)r.ball(d,a*.478,.081,.814,slow?.478:.344,slow?.223:.443,.177,0,.298*a,-a*.451)
        if(ham)r.ball(cream,a*.631,-.302,.594,.562,.458,.433)
      }
      const z=ape||slow||panda?.994:.854
      v.eyes(.413,.123,z,ape?.229:.231,0,.054)
      const snout=fox||spiny?.341:bear?.256:.132
      r.ball(b,0,-.321,.819,cat?.718:.559,.411,.174+snout)
      r.ball(mouse||ham?pink:ink,0,-.179,.951+snout,.154,.119,.104)
      v.mouth(0,-.415,.981+snout,.63,.587)
      if(mouse||cat||ham)for(const a of sides)for(let j=0;j<2;j++)r.rod(cocoa,[.581*a,-.274-j*.109,.986],[a*1.189,-.177-j*.314,.947],.017)
    })
  })
}
const fowl='孔雀 鸭子 火烈鸟 白鹅 企鹅 鹦鹉 老鹰 蝙蝠'
function feather(r,x,y,z,s,c=cream,a=0){
  r.group(x,y,z,0,0,a,s,()=>{
    for(const d of sides)for(let n=0;n<9;n++)
      r.ball(c,d*.173,(n-4)*.172,0,.117,(.43-.046*abs(n-4)),.067,0,0,-d*.817)
    r.rod(c===cream?oak:gold,[0,-1.25,.062],[0,.981,.058],.029)
  })
}
function bird(v,w,x,y,z,s){
  const {r,t}=v,bird=w==='孔雀',duck=w==='鸭子',goose=w==='白鹅',flam=w==='火烈鸟',
    bat=w==='蝙蝠',parrot=w==='鹦鹉',peng=w==='企鹅',eagle=w==='老鹰'
  const c=flam?'ff8d9b':bird?'1772d1':parrot?'58c430':bat?'5e518c':peng?navy:eagle?'7b4931':duck?sun:milk
  r.group(x,y,z,0,.245*sin(t*1.047),0,s,()=>{
    if(bird){
      for(let i=-7;i<=7;i++){
        r.group(0,.378,-.465,0,0,i*.212+.055*sin(t*2.094+i*.81),1,()=>{
          r.ball(i%2?'05b68a':'0fa36b',0,1.332,0,.391,1.846,.15)
          r.ball('89d449',0,2.385,.133,.293,.515,.091)
          r.ball(blue,0,2.381,.213,.231,.311,.065)
          r.ball(navy,0,2.357,.264,.156,.172,.062)
        })
      }
    }
    const h=flam?1.674:1.014
    for(const d of sides){
      r.rod('e16b39',[.324*d,.035,0],[.279*d,h,0],.062)
      r.ball('ff9725',.282*d,.079,.193,.231,.113,.356)
    }
    r.ball(c,0,h,0,.796,peng?1.054:.806,.687)
    r.ball(bat?'b390ce':cream,0,h-.063,.316,.589,.748,.483)
    for(const d of sides)r.group(d*.566,h+.149,0,0,.269*d,d*(bat||eagle?.38+.436*sin(t*8.378):-.48+.163*sin(t*5.235)),1,()=>{
      r.ball(bat?'7362a6':c,.324*d,-.066,0,.717,.415,.301)
      if(eagle||bat)for(let i=0;i<5;i++){
        const dx=(.644+.315*i)*d
        r.ball(bat?'4b3979':wood,dx,-.122+.13*i,0,.365,.727-.076*i,.109,0,0,d*.474)
      }
      if(parrot)for(let i=0;i<3;i++)r.ball([gold,red,blue][i],.34*d,-.17*i,.248,.495,.115,.112)
    })
    const long=flam||goose,head=long?2.99:1.92
    if(long)r.rope(c,[[0,h,0],[-.278,2.017,0],[.091,2.407,0],[0,head,0]],.296)
    if(bat)for(const d of sides)cone(r,c,d*.476,2.535,0,.267,.411)
    r.ball(eagle?milk:c,0,head,0,.834,.733,.823)
    if(bird||parrot)for(let i=-1;i<2;i++)r.ball(i?c:sun,.137*i,head+.859,.023,.083,.33,.104,0,0,-.381*i)
    if(peng)r.ball(milk,0,head-.128,.469,.734,.569,.433)
    v.eyes(.309,head+.04,peng?.857:.763,.172)
    if(bat)v.mouth(0,head-.244,.843,.895)
    else{
      r.ball(flam?pink:'ff8d1b',0,head-.24,.812,duck||goose?.517:.277,.159,.369)
      r.ball(flam?ink:gold,0,head-.346,.938,.208,.147,.186)
    }
  })
}
function dino(v,w,t,q){
  const {r}=v,croc=w==='鳄鱼',rex=w==='霸王龙',c=croc?'4aa347':rex?'58b44c':'17af97',y=croc?.772:1.352
  r.group(-.047,.091*abs(sin(q*4)),0,0,-.341+.109*sin(q),0,1.084,()=>{
    for(let i=0;i<12;i++){
      const u=i/12
      r.ball(c,-.689-u*2.635,y-.439*u,.38*u*sin(q*3+u),.738-.626*u)
      cone(r,gold,-.673-u*2.587,y+.745-1.094*u,.33*u*sin(q*3+u),.183,.23-.144*u)
    }
    r.ball(c,0,y,0,1.441,croc?.637:1.156,.83)
    r.ball('bde764',.296,y-.288,.34,1.028,croc?.414:.856,.546)
    for(const d of sides){
      for(const k of sides){
        const a=k*d
        const x=(k<0?-.689:rex?.854:1.033)+.159*sin(q*4+a)
        const py=rex&&k>0?1.195:.29
        r.ball(c,x,py+.219, .587*d,.334,k>0&&rex?.199:y*.493,.275)
        r.ball(c,x+.143,py,.621*d,.489,.231,.309)
        for(const i of [-1,0,1])r.ball(cream,x+.446,py-.031,.57*d+i*.14,.153,.097,.084)
      }
    }
    const h=croc?1.057:2.833
    r.rod(c,[.514,y+.113,0],[1.043,h,0],.712)
    r.group(1.093,h,0,0,-.252,0,1,()=>{
      const L=croc?1.154:.897
      r.ball(c,0,0,0,1.062,.789,.797)
      r.ball(c,L*.727,.014,0,L,.394,.719)
      for(const d of sides){
        r.ball(milk,.234,.366,.74*d,.221)
        r.ball(ink,.325,.364,.848*d,.148)
        r.ball(wood,L*1.47,.227,.243*d,.082)
        for(let i=0;i<5;i++)cone(r,cream,.417+L*.211*i,-.334,d*.469,.089,.165,.092,true)
      }
      r.group(.022,-.42,0,0,0,-.112-.369*wave(t),1,()=>{
        r.ball('d2e67a',L*.766,-.062,0,L,.227,.634)
        r.ball(pink,L*.818,.082,0,L*.837,.131,.493)
      })
    })
  })
}
function register({model}){
  for(const w of Object.keys(fur))model(w==='北极熊'?'snow':'park',w+' · 耳尾和面部',w,(v,t,q)=>{
    const s=w==='兔子'?1.145:1.183
    animal(v,w,0,.042+.391*arc(ramp(1.36,2.16,t)),0,s,{wave:wave(t)})
    if(w==='熊猫')for(let j=0;j<5;j++)v.r.drum(leaf,-2.363,.417+j*.773,.022,.189,.745)
    if(w==='仓鼠')v.r.ball(wood,-.426,1.326,1.254,.436,.622,.391)
  })
  model('road','导盲犬与引导鞍','导盲犬',(v,t,q)=>{
    const {r}=v
    v.pet('dog',-1.254,0,0,.957,{yaw:.182})
    r.box(gold,-1.235,1.09,.836,1.247,.766,.315)
    v.sign('导盲犬',-1.224,1.082,1.029,1.725,.646,gold)
    r.rod(wood,[-.39,1.362,.708],[.902,2.101,.521],.071)
    v.person(1.613,0,0,.942,true,{walk:.28*sin(q*3)})
  })
  for(const w of fowl.split(' ')){
    const fly=['蝙蝠','老鹰','鹦鹉'].includes(w),swim=['鸭子','白鹅','火烈鸟'].includes(w)
    model(w==='企鹅'?'snow':w==='蝙蝠'?'night':fly?'sky':swim?'pond':'park',w+' · 翅膀与羽毛',w,(v,t,q)=>{
      const x=.829*sin(q),s=w==='孔雀'?1.182:swim?1.047:fly?1.063:1.389
      bird(v,w,x,fly?.897+.379*sin(q*2):.031+.164*abs(sin(3*q)),0,s)
      if(swim)v.r.mesh('hoop',milk,x,.131,0,1.582,.286,1.021)
    })
  }
  model('park','恐龙与鳄鱼的尾巴、嘴和牙齿','恐龙 鳄鱼 霸王龙',(v,t,q,w)=>dino(v,w,t,q))
  model('park','卷曲的蛇身与舌头','小蛇',(v,t,q)=>{
    const {r}=v
    for(let j=0;j<54;j++){
      const u=j/54,a=u*3*PI
      r.ball(j%4?'6fca41':'b0d940',(.93+1.325*u)*sin(a),.171+(1-u)*1.154,(.729+.545*u)*cos(a),.447-.35*u)
    }
    r.rope('67bc38',[[0,1,0],[-.427,1.668,0],[.392*sin(2*q),2.679,0]],.367)
    r.group(.392*sin(2*q),2.817,0,0,.371*sin(q),.143,1,()=>{
      r.ball('65cf44',0,0,0,1.162,.867,.916)
      v.eyes(.386,.075,.827,.196)
      for(const a of sides)r.rod(red,[0,-.394,.776],[.194*a,-.629,1.399+.251*sin(4*q)],.044)
    })
  })
  exhibit(model,'sky','羽轴与羽片','羽毛 翅膀',(v,w,t,q)=>{
    if(w==='羽毛')feather(v.r,0,0,0,1.674,milk,-.684+.396*sin(q))
    else for(const d of sides)v.r.group(0,0,0,0,0,d*(.194+.443*sin(3*q)),1,()=>{
      for(let j=0;j<5;j++)feather(v.r,(j*.446+.627)*d,.139*j,0,1.129-j*.084,j%2?milk:'9aeaff',-d*.576)
    })
  },1.113)
}
module.exports=Object.assign(register,{animal,bird,dino,feather})
