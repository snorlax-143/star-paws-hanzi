const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,palette,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone,stroke}=require('./kit')
const {mound,pebble,sand}=require('./earth')
const {parasol}=require('./nature')
function shell(r,x,y,z,s,open=0,tone='fd8b83'){
  r.group(x,y,z,0,.146,0,s,()=>{
    for(const d of sides){
      r.group(0,0,-.536,-.49*(d+1)*open,0,0,1,()=>{
        r.ball(tone,0,d*.157,.582,.975,.213,.789)
        r.ball('ffe1be',0,d*.032,.566,.924,.043,.727)
        for(let j=-4;j<=4;j++){
          const a=.291*j
          r.group(.297*sin(a),d*.219,.288*cos(a)+.134,0,a,0,1,()=>{
            r.ball(j%2?peach:tone,0,0,.369,.213,.171,.619)
          })
        }
      })
    }
    if(open>.03)r.ball('fffcf4',0,.314,.153,.362*open,.364*open,.362*open,0,0,0,.94)
  })
}
function crab(v,x,y,z,s,joy=0){
  const {r,t}=v
  r.group(x,y,z,0,0,0,s,()=>{
    for(const d of sides){
      for(let i=0;i<3;i++){
        const a=i*.21
        r.rope('f96c2b',[[.67*d,.43,.361-a*1.62],[(1.02+a)*d,.638, .327-a*1.613],[(1.33+a)*d,.073+.109*abs(sin(t*6+i)),.287-a*1.66]],.087)
      }
      r.rod(red,[d*.363,.76,.044],[.416*d,1.191,.042],.107)
      r.rod(red,[.852*d,.733,.104],[d*1.398,1.168+.29*joy,.224],.109)
      r.group(d*1.436,1.233+.268*joy,.223,0,0,.226*sin(t*6)*d,1,()=>{
        r.ball(red,0,0,0,.447,.331,.25)
        for(const a of sides)r.ball('ff623b',a*.225,.283,0,.178,.287,.185,0,0,-a*.392)
      })
    }
    r.ball('ff5533',0,.688,0,1.033,.551,.59)
    v.eyes(.408,1.26,.141,.227,.001)
    v.mouth(0,.609,.59,.746)
  })
}
function octopus(v,x,y,z,s){
  const {r,t}=v
  r.group(x,y,z,0,.214*sin(t*2),0,s,()=>{
    radial(8,(a,b,j,k)=>{
      r.group(0,0,0,0,k,0,1,()=>{
        for(let n=0;n<7;n++){
          const u=n/6,dy=.38*sin(t*4+j+u*4)
          r.ball('ee557a',0,-.411+dy*u-u*.43,.316+u*1.136,.267-.14*u)
          if(n%2)r.ball(peach,0,-.573+dy*u-u*.43,.324+u*1.136,.113)
        }
      })
    })
    r.ball('fc688c',0,.16,0,.974,1.016,.943)
    v.eyes(.381,.167,.866,.19)
    cap(r,cocoa,0,-.206,1.031,.147)
    r.mesh('ring','ffadb0',0,-.213,1.048,.201,.413,.201,halfPi)
  })
}
function swimmer(v,w,x,y,z,s){
  const {r,t}=v
  const puffer=w==='河豚',shark=w==='鲨鱼',whale=w==='鲸鱼',c=shark?'5478ae':puffer?'ffb328':'1889db'
  r.group(x,y,z,.053,.361,.068*sin(t*2.093),s,()=>{
    if(puffer){
      radial(18,(a,b,i,k)=>coneWithAngle(k,a,b))
      function coneWithAngle(k,a,b){r.group(a,b,0,0,0,-k,1,()=>cone(r,gold,0,.043,0,.117,.223))}
      r.ball(c,0,0,0,1.04)
      r.ball(cream,0,-.463,.021,.946,.643,.966)
      for(const a of sides)r.ball(gold,1.025*a,-.163,.141,.431,.178,.285,0,0,.461*sin(6*t))
      v.eyes(.435,.192,.932,.213)
      v.mouth(0,-.146,1.061,.642)
      return
    }
    const d=shark?1.638:1.466
    r.ball(c,0,0,0,d,.986,.919)
    r.ball(cream,0,-.363,.08,d*.911,.712,.851)
    r.ball(c,1.472,.043,0,.844,.438,.468)
    r.group(2.023,.201,0,0,.441*sin(t*TAU),.154,1,()=>{
      for(const a of sides)r.ball(c,.127,a*.305,0,.191,.526,.358,.057,0,a*-.61)
    })
    for(const a of sides)r.ball(c,.341,-.366,a*.87,.314,.146,.602,.42*sin(t*3),-.379*a,.17)
    if(shark){
      cone(r,c,.113,1.125,0,.457,.607,.181)
      r.ball(ink,-.989,-.322,.624,.461,.209,.294)
      for(let n=0;n<6;n++)cone(r,milk,-1.291+.136*n,-.261,.841,.087,.173,.077,true)
      for(let i=0;i<3;i++)r.ball(steel,.069+.127*i,.002,.894,.041,.201,.062,0,0,.144)
    }
    for(const a of sides){
      r.ball(ink,-.95,.123,.685*a,.119,.166,.147)
      r.ball(milk,-.968,.197,.788*a,.049)
    }
    if(whale){
      arcTube(r,cocoa,-.982,-.211,.744,.285,.237,.033,PI,TAU)
      for(const a of sides)for(let j=0;j<6;j++){
        const p=(t+j*.167)%1
        v.drop(.088+a*.651*p,.933+1.23*arc(p),0,.096+.029*sin(j),false)
      }
    }
  })
}
function turtle(v,x,y,z,s){
  const {r,t}=v
  r.group(x,y,z,0,-.312,0,s,()=>{
    r.ball('38865a',0,.743,0,1.284,.894,1.085)
    radial(7,(a,b,i,k)=>{
      r.ball(i%2?'65b737':'7fcc48',1.001*a,1.139,.78*b,.423,.265,.463,.396*b,0,-a*.36)
    })
    r.ball('97dd54',0,1.461,0,.577,.298,.471)
    r.mesh('ring',sun,0,.557,0,1.459,.721,1.182)
    for(const d of sides)for(const a of sides)r.ball('9dd947',.789*d+.068*sin(t*6+a*d),.271,a*.719,.281,.217,.336)
    r.group(1.21+.224*sin(t*2.094),.874,.185,0,.65,0,1,()=>{
      r.ball('b1e66a',0,0,0,.642,.617,.674)
      v.eyes(.264,.092,.607,.149)
      v.mouth(0,-.133,.671,.471)
    })
  })
}
function boat(r,x,y,z,s,kind='小船',open=1){
  const sail=kind==='帆船',ferry=kind==='渡轮',motor=ferry||kind==='游艇'
  r.group(x,y,z,0,.243,0,s,()=>{
    r.ball('ea4836',0,.392,0,1.896,.487,.792)
    r.ball(milk,-.063,.558,0,1.967,.356,.793)
    r.ball(motor?blue:oak,0,.767,0,1.686,.147,.658)
    for(let j=0;j<5;j++)cap(r,navy,-1.036+j*.482,.582,.779-.095*abs(j-2),.117,.102)
    if(sail){
      r.rod(wood,[0,.722,0],[0,3.107,0],.053)
      for(let i=0;i<14;i++){
        const w=(1-i/14)*open
        r.box(i%5===0?'ff6433':cream,-.691*w,1.068+.134*i,0,1.391*w,.176,.189)
        if(i<12)r.box(blue,.43*w,1.053+.131*i,0,.832*w,.177,.185)
      }
      r.box(red,.268,3.024,0,.597,.236,.057)
    }else if(motor){
      for(let j=0;j<(ferry?2:1);j++){
        r.box(milk,.191,1.079+j*.589,0,2.564-j*.628,.659,1.061)
        r.box(aqua,.188,1.163+j*.551,0,2.583-j*.627,.273,1.084)
        for(let n=0;n<5;n++)r.box(cream,(n-2)*.371+.131,1.16+j*.55,.543,.067,.38,.059)
      }
      if(ferry)for(const a of sides)r.drum(red,.226+a*.484,2.009,0,.198,.62)
      r.mesh('ring',red,1.279,.821,.519,.31,.589,.31,halfPi)
    }else{
      for(const a of sides)r.box('e9b565',.696*a,.885,0,.298,.146,1.19)
    }
  })
}
function bug(v,w,x,y,z,s,violet=false){
  const {r,t}=v
  r.group(x,y,z,0,-.205,0,s,()=>{
    const snail=w==='蜗牛',worm=w==='蚯蚓',butterfly=w==='蝴蝶',bee=w==='蜜蜂',fly=w==='苍蝇'||w==='蚊子',spider=w==='蜘蛛',lady=w==='瓢虫',beetle=w==='甲虫',hopper=w==='蟋蟀',ant=w==='蚂蚁'
    const c=bee||snail?sun:fly?'818599':butterfly?'8841b5':spider?'604567':lady?red:beetle?'465de4':worm?'f6919e':ant?cocoa:'90df43'
    if(worm||w==='虫子'){
      for(let i=0;i<10;i++)r.ball(c,1.209-i*.267,-.236+.236*sin(i*.763+t*4.189),0,.323-.018*i)
    }else if(snail){
      r.ball(sun,0,-.381,0,1.457,.361,.439)
      r.ball('ff9358',-.433,.312,0,.893,.899,.498)
      r.rope(cocoa,Array.from({length:49},(_,j)=>[-.433+.016*j*sin(j*.275),.324+.016*j*cos(j*.275),.501-.139*(j/48)**2]),.057)
    }else{
      r.ball(c,-.324,0,0,1.098,bee||lady||beetle?.774:.563,.632)
      if(bee)for(let j=0;j<3;j++)r.ball(ink,-.874+.474*j,0,0,.191,j===0?.705:.785,.66)
      if(lady||beetle){
        r.ball(ink,-.325,.188,.006,.974,.592,.065)
        for(let j=0;j<5;j++)r.ball(lady?ink:aqua,-1.04+.351*j,.228+.131*cos(j*3.142),.523-.148*abs(j-2),.146)
      }
      if(bee||fly||butterfly){
        for(const d of sides)r.group(-.11,.363,.041*d,d*(.652+.366*sin(t*12.57)),0,0,1,()=>{
          for(const a of sides)r.ball(butterfly?(violet?(a>0?'b658ff':'8942e2'):a>0?pink:gold):'b6effc',a*.476,1.025,.068*d,butterfly?.766:.398,1.123,.133,0,0,-a*.44)
          if(butterfly)for(const e of sides)r.ball(cream,.711*e,1.305,.156,.316,.393,.079)
        })
      }
      for(const a of sides)for(let j=0;j<(spider?4:3);j++){
        const p=(j-1.5)*.534
        const b=.25+.068*sin(t*TAU+j*3)
        r.rope(cocoa,[[p,0,.36*a],[p*1.76,hopper?.832:b,.861*a],[p*1.919+.121*sin(t*6),-.753,1.125*a]],hopper?.099:.064)
      }
    }
    const xx=butterfly?.657:1.097,y0=worm?.031:.173
    r.group(xx,y0,0,0,.636,0,1,()=>{
      r.ball(lady||beetle?ink:c,0,0,0,.522,.531,.54)
      for(const d of sides){
        if(!worm&&!fly){
          r.rod(ink,[.134*d,.261,0],[.376*d,.856,0],.038)
          r.ball(bee?ink:gold,.376*d,.856,0,.093)
        }
      }
      v.eyes(.212,.081,.467,fly?.251:.143)
      if(w==='蚊子')r.rod(ink,[0,-.133,.517],[0,-.455,1.31],.049)
      else v.mouth(0,-.14,.537,.431)
    })
  })
}
function frog(v,t,q){
    const {r}=v
    r.mesh('leaf','46ab42',0,.103,0,3.58,1.943,.148,-halfPi,0,.161)
    r.group(.374*sin(q),1.19+1.328*arc(ramp(1.115,2.308,t)),0,0,.244*sin(q),0,1.224,()=>{
      for(const d of sides){
        r.ball(leaf,.978*d,-.195,0,.611,.532,.471)
        r.ball('83ce3f',1.151*d,-.738,.305,.627,.124,.388)
        r.rod('85dc42',[.69*d,.138,.288],[.584*d,-.756,.921],.153)
        r.ball(leaf,.629*d,1.173,0,.491)
      }
      r.ball('6cd53c',0,.31,0,1.306,.941,.877)
      r.ball(cream,0,-.124,.214,1.151,.849,.794)
      v.eyes(.617,1.193,.332,.341)
      v.mouth(0,.261,1.014,1.497,.332+.41*abs(sin(2*q)))
    })
}
function register({model,action,idea}){
  model('pond','小船、风帆和船舱','小船 帆船 渡轮 游艇',(v,t,q,w)=>{
    const x=.982*cos(q)
    boat(v.r,x,.11+.127*sin(2*q),0,w==='帆船'?1.309:1.523,w,.593+.407*wave(t))
    v.r.mesh('hoop',milk,x,.055,.621,3.49,.199,1.168)
    if(w==='小船')v.pet('cat',x,1.13+.127*sin(2*q),-.143,.542)
  })
  action('pond','划桨前进','划船',(v,t,q)=>{
    const x=1.537*cos(q)
    boat(v.r,x,.111,0,1.143)
    v.person(x,.491,-.131,.827,false,{walk:.241,hands:1})
    const dx=.98*sin(q*4)
    v.r.rod(wood,[x-dx*.78,2.285,.543],[x+dx,.346,1.406],.077)
    v.r.ball(oak,x+dx,.266,1.46,.326,.39,.078,0,.12,dx*.381)
    v.r.mesh('hoop',milk,x+dx,.05,1.44,.32+abs(dx),.12,.443)
  })
  model('sea','贝壳开合与珍珠','贝壳 牡蛎',(v,t,q,w)=>{
    const {r}=v,u=wave(t,.956,2.469,4.439,5.72)
    r.group(0,1.437,0,.45,0,0,1,()=>shell(r,0,0,0,2.183,u,w==='贝壳'?'ff88a2':'aa9da1'))
    if(u>.8)v.sparkle(0,2.124,1.731,1.423,(t%2)/2)
  })
  model('sea','鱼鳍、鱼尾与喷水','小鱼 鲨鱼 鲸鱼 河豚',(v,t,q,w)=>{
    const x=.852*cos(q),y=2.083+.325*sin(q*2)
    if(w==='小鱼')v.fish(x,y,0,1.685,'ff891b',-.229,true,q)
    else swimmer(v,w,x-.297,y-.147,0,w==='河豚'?1.007+.566*wave(t):w==='鲸鱼'?1.096:1.374)
    for(let i=0;i<6;i++)v.bubble(x-2.457+.377*sin(2*q+i),.546+(t*1.33+i*.483)%3.93,.43,.132+.092*sin(i))
  })
  model('sea','八条触腕','章鱼',(v,t,q)=>octopus(v,0,2.293+.36*cos(q),0,1.443))
  model('sea','左右横行的蟹钳','螃蟹',(v,t,q)=>crab(v,1.11*sin(q),.026+.427*abs(sin(q*3)),0,1.701,wave(t)))
  model('pond','带花纹的龟甲','乌龟',(v,t,q)=>turtle(v,.746*sin(q),.016,.341,1.854))
  model('pond','青蛙蹬腿跳','青蛙',frog)
  model('sea','海底的珊瑚枝','珊瑚',(v,t,q)=>{
    const {r}=v
    for(let i=-2;i<=2;i++){
      const c=palette[(i+2)%5],h=2.712+.693*sin(i*3.74)
      r.group(i*1.224,.05,sin(i),0,0,-.232*i+.049*sin(q),1,()=>{
        r.rod(c,[0,0,0],[0,h,0],.182)
        for(let j=0;j<4;j++){
          const y=.52+.456*j,x=j%2?.585:-.623
          stroke(r,c,[[0,y],[x,y+.226],[x,y+.633]],.134)
        }
      })
    }
    v.fish(2.326*sin(q),2.134+.455*sin(q*3),1.202,.727,'ff8b22')
  })
  model('sea','弯身长须的大虾','大虾',(v,t,q)=>{
    const {r}=v
    r.group(0,2.072+.186*sin(q*2),0,0,.181*sin(q),.081*sin(2*q),1.487,()=>{
      for(let i=0;i<8;i++){
        const a=.337*i,k=.464-.032*i
        r.ball(i%2?'ff7149':'ff9963',1.51*cos(a),.875*sin(a),0,k,k,k)
        r.rod('ffc092',[1.51*cos(a),.852*sin(a),0],[1.446*cos(a),.852*sin(a)-.642,.16],.045)
      }
      for(const d of sides){
        r.ball(red,1.506+.127*d,-.314,0,.258,.473,.167,0,0,d*.474)
        r.rope('ff9164',[[-1.142,.6,0],[-1.853,.861,.13*d],[-2.116,.02,.356*d]],.038)
      }
      r.ball('ff7338',-1.206,.399,0,.743,.518,.561)
      r.ball(ink,-1.458,.565,.532,.125)
    })
  })
  for(const w of '虫子 蚯蚓 蚂蚁 蜗牛 甲虫 瓢虫 蟋蟀 蜘蛛 蚊子 苍蝇 蝴蝶 蜜蜂'.split(' ')){
    const flies=['蝴蝶','蜜蜂','蚊子','苍蝇'].includes(w)
    model('park',w+' · '+(flies?'振翅':'触角与爬行'),w,(v,t,q)=>{
      const x=1.08*sin(q),s=w==='蝴蝶'?1.117:1.518
      const h=flies?1.751+.404*sin(2*q):(w==='虫子'||w==='蚯蚓'?2.163:1.823)+(w==='蟋蟀'?1.037*arc(ramp(.941,2.077,t)):0)
      if(!flies){
        const y=['虫子','蚯蚓'].includes(w)?.643:.328
        v.r.group(0,y-.251,-.51,1.653,0,0,1,()=>blade(v.r,0,0,0,3.49,'55b02b',.012))
      }else v.flower(-2.976,0,0,.898,pink)
      bug(v,w,x,h,.08,s)
    })
  }
  model('pond','挂在叶尖的露珠','露珠',(v,t,q)=>{
    blade(v.r,-.722,1.343,.164,2.883,leaf,-.481)
    const p=wave(t,.61,3.69,5.1,5.993)
    v.drop(-1.11+2.444*p,3.266-1.452*p,0,.716,false)
    v.bubble(-1.12+2.45*p,3.24-1.45*p,0,.635)
  })
  model('sea','轮廓与高光','泡泡',(v,t,q)=>{
    radial(9,(x,y,i,a)=>v.bubble(2.816*x,2.177+1.626*y,.214*cos(a),.459+.186*cos(q*2+i)),q)
    v.bubble(0,2.324,0,1.136+.42*sin(q))
    face(v,0,2.346,.321,1.227)
  })
}
module.exports=Object.assign(register,{boat,bug,crab,shell,turtle,octopus,swimmer,frog})
