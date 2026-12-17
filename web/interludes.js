// Six-second physical comedy loops for the rest of the dictionary. Each
// sketch keeps the example on the left and the moving actor on the right.
const World=require('./world')
const {TAU,halfPi,ramp,pulse,arc,lerp}=require('./diorama')
const {milk,cream,sun,navy,blue,red,gold,pink,rose,mint,steel,sides}=require('./toys')
const {sin,cos,abs,PI}=Math
const wave=(a,b,c,d,t)=>ramp(a,b,t)-ramp(c,d,t)
const cycle=(t,d=1)=>(t%d+d)%d/d
const px=-1.682,bx=2.083
class Interludes extends World{
  turntable(tone,a=cream){
    const r=this.r
    r.drum(tone,px,.193,0,1.864,.384)
    r.drum(a,px,.393,0,1.766,.106)
    r.drum(tone,px,.452,0,1.571,.074)
  }
  // The item is either an existing solid toy or a mesh sculpted from the
  // word's illustration. Keep it legible while the sight gag plays out.
  exhibit(d,t,q,{x=px,y=2.362,hop=0,yaw=.31*sin(2*q),roll=.068*sin(q),scale=1}={}){
    const r=this.r
    const s=scale*(1+.041*hop+.044*this.react)
    y+=.071*sin(q*3)+hop*.257
    const wrap=fn=>r.group(x,y,.19,-.051,yaw,roll,s,fn)
    switch(d.word){
      case '苹果':wrap(()=>this.apple(0,-.097,0,1.424,.13,true));break
      case '小鱼':wrap(()=>this.fish(-.086,0,0,1.597,'ff8e24',-.23,true));break
      case '花朵':wrap(()=>this.flower(0,-1.696,0,1.656,pink,1,true,.12*sin(q*2)));break
      case '气球':wrap(()=>{
        this.balloon(0,.127,0,1.343,red,.12,true)
        r.rod(steel,[0,-1.13,0],[.143,-1.913,0],.032)
      });break
      case '骨头':wrap(()=>this.bone(0,0,0,1.66,.42));break
      case '篮球':wrap(()=>this.ball('basket',0,0,0,1.608,.38*sin(q),true));break
      case '兔子':wrap(()=>this.pet('rabbit',0,-1.861,0,.832,{arms:.52+.52*hop,tilt:.093*sin(4*q),ears:.32*cos(3*q)}));break
      case '机器人':wrap(()=>this.bot(0,-1.783,0,1.011,{tilt:.15*sin(3*q),arms:.757+.638*sin(q*3),ears:.31*sin(5*q)}));break
      case '白云':wrap(()=>{this.cloud(0,-.29,0,1.381);this.smile(.047,.728,1.1)});break
      case '音符':wrap(()=>this.note(0,0,0,3.641,blue,-.136));break
      default:
        if(!r.souvenir(d,x,y,.216,s*1.877,-.059+.05*sin(q),yaw,roll)){
          for(let i=-1;i<=1;i++)r.ball(i?milk:gold,x+i*.49,y+.153*sin(q*8-i),0,.153)
        }
    }
    if(this.react>.01)this.sparkle(x,y,1.061,2.014,1-this.react,8)
  }
  // The crane magnet misses the cargo and picks up the robot by its antenna.
  magnet(d,t,q){
    const r=this.r,attach=wave(.41,1.52,4.43,5.436,t),lift=wave(1.54,2.362,3.817,4.446,t)
    const swing=.513*sin((t-1.532)*5.3)*lift
    const x=bx+swing,y=.162+1.293*lift,z=.043
    const bar=y+2.376+.988*(1-attach)
    this.turntable('354573',gold)
    for(let i=-3;i<=3;i++)r.box(gold,px+i*.41,.195,Math.sqrt(3.462-(i*.41)**2),.18,.312,.061,0,i*.231,-.303)
    r.rod(steel,[bx,6,z],[x,bar+.364,z],.053)
    r.drum(navy,x,bar+.287,z,.464,.241)
    r.drum('ef6231',x,bar+.136,z,.702,.295)
    r.drum(attach>.981?'ffe565':'93afcb',x,bar-.014,z,.728,.091)
    for(const a of sides)r.ball(sun,x+a*.451,bar+.185,z+.537,.075)
    this.bot(x,y,z,.678,{look:lift>.15?0:-1,nod:-.171*(1-lift),tilt:-.105*swing,arms:.16+1.326*lift,
      ears:.49*lift,walk:1.502*sin(q*10)*lift,wow:lift>.078,happy:t>4.744})
    if(attach>.97)this.sparkle(x,bar-.047,z+.667,1.083,(t-1.44)/.62,6)
    this.puff(bx,.124,.627,1.302,(t-4.435)/.726)
    this.exhibit(d,t,q,{hop:pulse(4.415,5.014,t)})
  }
  // A tiny saucer pilot turns on the lights and launches in a corkscrew.
  rocket(d,t,q){
    const r=this.r,lift=wave(.971,1.792,4.26,5.657,t),spin=ramp(2.064,3.247,t)
    const x=bx+.384*sin(3*q)*lift,y=.926+1.241*lift+.121*sin(3*q)
    this.turntable('545ac9','5ff7fb')
    for(let i=0;i<9;i++)this.gleam(px+1.563*cos(i*TAU/9+q),.567,1.14*sin(i*TAU/9+q),.129,sun)
    r.group(x,y,0,0,TAU*spin,.159*sin(q*3),1,()=>{
      r.drum('4650a9',0,-.154,0,.843,.213)
      r.ball('7561d4',0,0,0,1.613,.389,1.196)
      r.ball('b2abff',0,.097,0,1.5,.323,1.186)
      r.ball('3760ac',0,.442,0,.957,.694,.822)
      this.bot(0,.048,.174,.513,{arms:1.381+.466*sin(q*6),happy:lift>.71,wow:lift<.17})
      for(let i=0;i<11;i++){
        const a=i*TAU/11+q*3
        r.ball(i%2?sun:'5ffaff',1.569*cos(a),.029,1.176*sin(a),.091,.076,.091,0,0,0,-1)
      }
      for(const a of sides){
        r.drum(navy,a*.599,-.315,0,.292,.217)
        r.mesh('drop',a<0?'ffce56':'ffe699',a*.599,-.548-.212*lift,0,.206,.287+lift*(.383+.092*sin(q*18+a)),.202,PI,0,0,-1)
      }
    })
    if(lift>.01)for(const a of sides)this.puff(x+a*.547,y-.996,0,.599,cycle(t+.313*a,.625),'cfedff')
    this.exhibit(d,t,q,{hop:.76*lift})
  }
  diver(d,t,q){
    const r=this.r,expand=wave(.619,2.72,2.72,2.85,t),pop=arc((t-2.71)/1.423)
    const x=bx+.17*sin(q*2)
    r.ball('efd19b',px,.064,0,1.971,.387,1.241)
    this.bot(x,.387+.126*sin(q*2)+.616*pop,0,.782,{yaw:-.28,look:-1,walk:.66*sin(5*q),arms:.284+pop,ears:.269*pop,wow:expand>.543||pop>.15,happy:t>4.041})
    const s=.111+1.026*expand
    if(expand>.01)this.bubble(x-.518-.37*expand,2.14+.254*expand,1.164,s)
    for(let i=0;i<7;i++){
      const u=cycle(t+.443*i,2.997)
      this.bubble(px+1.569*cos(i*2.4+q),.347+4.64*u,.931,.052+.124*arc(u))
    }
    const burst=(t-2.72)/1.011
    if(burst>=0&&burst<1)for(let i=0;i<11;i++){
      const a=i*TAU/11
      this.bubble(x-.799+1.638*cos(a)*burst,2.423+sin(a)*burst+.751*burst,1.235,.198*arc(burst))
    }
    this.exhibit(d,t,q,{hop:pop,roll:.112*sin(q*2)})
  }
  // Lunch appears on the dish. The lid flies off and becomes a chef's hat.
  kitchen(d,t,q){
    const r=this.r,open=wave(.417,1.919,4.616,5.866,t)
    const fly=arc((t-.417)/1.502)+arc((t-4.616)/1.25)
    const shown=wave(.862,1.53,4.897,5.58,t),bonk=pulse(1.879,2.403,t)
    const hop=arc((t-2.186)/.628)
    r.drum('ca5843',px,.168,0,1.679,.318)
    r.drum(cream,px,.322,0,1.928,.151)
    r.mesh('ring',red,px,.413,0,1.954,.17,1.954)
    this.bot(bx,.057+.31*hop,.034,.827,{tilt:.104*sin(q*2)*(1-open),look:-.72+.73*open,ears:.67*bonk,
      nod:.238*bonk,arms:.331+.789*hop+.143*sin(q*3),happy:t>2.84&&t<4.756,wow:t>.68&&t<2.424})
    const x=lerp(px,bx,open),y=.498+2.408*open+1.787*fly+.31*hop-.147*bonk
    r.group(x,y,.12,0,0,-.32*fly+.134*bonk,1.009-.436*open,()=>{
      r.ball('a7d5e9',0,.143,0,1.851,1.016,1.673,0,0,0,.669)
      r.drum('6596c6',0,.093,0,1.896,.214)
      r.drum(cream,0,.176,0,1.904,.077)
      r.drum(navy,0,1.157,0,.148,.226)
      r.ball(red,0,1.294,0,.356,.199,.361)
      r.ball('dbf8ff',-.641,.846,1.031,.314,.081,.19,-.296,0,.31,-.4)
    })
    if(shown>.023)this.exhibit(d,t,q,{y:.496+1.847*shown,hop:pulse(1.23,1.99,t),scale:shown})
    for(const a of sides){
      this.puff(px+a*1.046,.541,.227,1.301,(t-.61)/.827)
      this.gleam(bx+a*1.189,3.155+.28*bonk,.828,bonk*.281,sun,.22*a)
    }
  }
  bounce(d,t,q){
    const r=this.r,prep=pulse(.589,1.051,t),flight=arc((t-1.051)/1.491)
    const hop=arc((t-2.541)/.646)+.36*arc((t-3.187)/.443)
    const turn=ramp(1.287,2.312,t),s=.774
    this.turntable('235cad',milk)
    r.drum('c33b5e',bx,.113,.054,1.336,.217)
    r.drum('ffffdd',bx,.237,.054,1.211,.087)
    const y=.269+s*1.731+1.293*flight+.484*hop
    r.group(bx+.236*sin(q*3)*flight,y,.034,0,0,TAU*turn,1,()=>{
      this.bot(0,-1.731*s,0,s,{arms:.354+flight*1.61+hop*.942,tilt:.092*sin(3*q),
        nod:.433*prep,look:-.91*(1-flight),walk:sin(q*9)*flight,happy:t>2.59&&t<5,ears:.437*flight})
    },1-.159*prep,1)
    this.puff(bx,.413,.794,1.104,(t-2.541)/.61)
    this.confetti(bx,2.123,-.284,1.312,(t-2.62)/1.917)
    this.exhibit(d,t,q,{hop:.83*hop,roll:.11*sin(q*3)})
  }
  breeze(d,t,q){
    const r=this.r,b=sin(q),rise=wave(1.33,2.444,4.044,5.328,t),x=bx+.414*sin(q*2)*rise
    this.cloud(px,.073+.052*b,-.072,1.538)
    this.cloud(bx,.062,-.483,1.37,'d0f2ff')
    for(const a of sides){
      const u=x+a*(1.112+.198*b),v=3.16+.76*rise+.126*a*sin(q*3)
      r.rod(navy,[x+a*.848,1.277+rise,.176],[u,v-.537,.172],.023)
      this.balloon(u,v,.193,.682,a<0?pink:gold,.172*a,true)
    }
    this.bot(x,.386+.947*rise+.069*b,.038,.647,{arms:1.319,walk:sin(q*12)*rise,ears:.69*rise,
      wow:rise>.3,tilt:.19*sin(4*q),look:-.863+.838*rise})
    this.puff(bx,.374,.312,1.235,(t-5.247)/.723)
    this.exhibit(d,t,q,{y:2.463,hop:.56*rise})
  }
  snow(d,t,q){
    const r=this.r,sneeze=pulse(1.715,2.251,t),ball=arc((t-2.093)/1.583)
    const shake=.152*sneeze*sin(q*24),deep=wave(.503,1.237,2.743,4.896,t)
    r.ball('eefbff',px,.073,-.349,2.193,.497,1.094)
    this.bot(bx+shake,.074,0,.829,{ears:.791*sneeze,nod:.473*sneeze-.235*deep,
      look:-.82,tilt:-.198*sin(q*2),happy:ball>.12,arms:.322+.913*sneeze,jump:.142*sneeze})
    r.group(bx+shake+.631*ball,2.831+.819*ball,0,0,0,TAU*ramp(2.11,3.63,t),1,()=>{
      r.ball(red,0,.096,0,.98,.617,.833)
      r.drum(milk,0,.049,0,1.031,.214)
      r.ball(milk,.198,.717,0,.247)
    })
    this.puff(bx,2.17,.952,1.471,(t-2.06)/.892)
    this.exhibit(d,t,q,{hop:ball*.721})
  }
  // A toy spring compresses before the jump, with two smaller rebounds.
  spring(d,t,q){
    const r=this.r,wind=pulse(.582,1.235,t)
    const boing=arc((t-1.235)/1.291)+.574*arc((t-2.526)/.857)+.232*arc((t-3.383)/.546)
    const height=.56-.312*wind+.64*boing,x=bx+.227*sin(q*4)*boing
    r.drum('b86230',px,.185,0,1.738,.368)
    r.drum('fed791',px,.388,0,1.826,.086)
    r.drum(mint,bx,.115,0,1.134,.211)
    const wire=[]
    for(let i=0;i<32;i++){
      const v=i/31
      wire.push([lerp(bx,x,v)+.68*cos(v*TAU*3.42),.207+height*v,.535*sin(v*TAU*3.42)])
    }
    r.rope('5b82c2',wire,.073)
    r.drum(gold,x,.219+height,0,1.041,.161)
    this.pet(d.rank%2?'dog':'cat',x,.302+height,0,.776,{yaw:-.237,look:-.891,tilt:.128*sin(3*q),
      wag:1,ears:.68*boing,squint:wind,arms:.124+1.316*boing,jump:.066*boing})
    this.puff(bx,.226,.226,1.213,(t-2.524)/.64)
    if(d.kind==='leaf')for(let i=0;i<6;i++){
      const f=cycle(t+i,6)
      this.autumnLeaf(bx+1.5*cos(i*2.4)+.642*sin(q*2+i),5.761-f*6.29,-.881,.329,f*TAU,i,q*3)
    }
    this.exhibit(d,t,q,{hop:boing*.916,roll:-.157*boing+.063*sin(q)})
  }
  concert(d,t,q){
    const r=this.r,beat=abs(sin(4*q)),turn=ramp(1.932,2.746,t)
    const music=d.kind==='music',x=bx+.262*sin(q*2)
    this.turntable('61338f',pink)
    const y=music?.196:.129
    if(music){
      for(const a of sides){
        const cx=bx+a*1.137
        r.box(navy,cx,.971,-1.318,1.154,1.946,.886)
        for(const h of [.657,1.506]){
          r.drum('e680f2',cx,h,-.831,.436,.089,halfPi)
          r.drum('442480',cx,h,-.774,.311+.073*beat,.114,halfPi)
          r.drum(mint,cx,h,-.712,.153,.14,halfPi)
        }
      }
      r.drum('853ccc',bx,.061,.027,1.431,.208)
    }
    const arms=.554+.592*beat
    if(music)this.pet('rabbit',x,y,0,.862,{tilt:.19*sin(4*q),arms,yaw:turn*TAU,ears:.52*sin(q*6),jump:.255*beat,squint:.65*beat})
    else this.bot(x,y,0,.933,{tilt:.229*sin(q*4),yaw:turn*TAU,walk:sin(q*6)*.833,arms,
      left:.57*cos(q*4),right:-.57*cos(q*4),look:-.513,happy:beat>.62,jump:.279*beat})
    this.music(x-.122,2.124,.058,t/2,-1,.882)
    this.music(x+.123,2.139,.076,t/2+.323,1,.917)
    this.exhibit(d,t,q,{hop:.61*beat,roll:.111*sin(q*4)})
  }
  gift(d,t,q){
    const r=this.r,open=wave(.816,1.442,4.791,5.556,t),jump=pulse(.819,1.648,t)
    // The bow leaps into the air and lands on Starbean.
    r.box('e63e63',px,.256,0,3.331,.541,1.929)
    r.box('ffd13a',px,.321,0,.489,.629,1.962)
    r.box('ee3247',px,.529,-.063,3.531,.238,2.081)
    this.bot(bx,.026,0,.877,{arms:.347+1.14*jump,tilt:-.141*sin(2*q),look:-.797*(1-open),
      jump:.398*jump,wow:jump>.144,happy:t>2.13&&t<4.91})
    const leap=arc((t-.816)/.626)+arc((t-4.791)/.765)
    r.group(lerp(px,bx,open),.639+2.351*open+1.661*leap,1.149-.359*open,0,TAU*open,-.139*sin(q*3),.843,()=>{
      for(const a of sides)r.mesh('leaf',pink,.456*a,0,0,.626,.411,.313,0,0,.21*a)
      r.ball(rose,0,0,.134,.277)
    })
    this.confetti(px,1.624,-.313,1.347,(t-1.16)/1.441)
    this.exhibit(d,t,q,{hop:jump,scale:.919+.077*open})
  }
  playmate(d,t,q){
    const go=wave(.661,1.62,3.343,5.411,t)
    const hop=arc((t-.967)/.692)+arc((t-3.343)/.799)
    this.turntable('299280','a7ee81')
    this.pet('cat',bx+.111-.351*go,.117,0,.891,{yaw:-.32+.557*go,look:.954-1.788*go,arms:1.091*go,
      squint:.426*hop,tilt:.131*sin(q*4),jump:.574*hop})
    this.yarn(3.883-2.674*go,.666+.229*abs(sin(7*q)),1.089,1.187,go*5.632)
    this.puff(1.346,.461,1.328,.984,(t-1.621)/.743)
    this.exhibit(d,t,q,{hop:pulse(1.621,2.164,t)})
  }
  trick(d,t,q){
    const r=this.r,cast=wave(.614,2.047,4.643,5.936,t),pop=pulse(2.034,2.819,t)
    this.cloud(px,.149,-.163,1.586,'dfaafb')
    this.bot(bx,.032,0,.887,{left:.104+.837*cast,look:-1,happy:cast>.9,arms:.08,tilt:.114*sin(q*2),jump:.259*pop})
    r.group(bx-.928-.434*cast,.667+.427*cast,.643,0,0,-.497+1.103*cast,1,()=>{
      r.rod(navy,[0,-.353,0],[0,1.414,0],.094)
      r.drum(gold,0,.82,0,.11,.197)
      this.star(0,1.481,0,.446+.122*pop,q*3)
    })
    this.sparkle(px,2.25,.927,2.123,(t-1.892)/1.281,12)
    this.exhibit(d,t,q,{hop:pop*.574,yaw:.156*sin(2*q),roll:.084*sin(q)+.11*pop})
  }
  surprise(d,t,q){
    switch(d.kind){
      case 'spring':case 'leaf':return this.spring(d,t,q)
      case 'music':case 'dance':return this.concert(d,t,q)
      case 'bubble':return this.diver(d,t,q)
      case 'magnet':return this.magnet(d,t,q)
      case 'rocket':return this.rocket(d,t,q)
      case 'bounce':return this.bounce(d,t,q)
      case 'kitchen':return this.kitchen(d,t,q)
      case 'snow':return this.snow(d,t,q)
      case 'breeze':return this.breeze(d,t,q)
      case 'playmate':return this.playmate(d,t,q)
      case 'trick':return this.trick(d,t,q)
      default:return this.gift(d,t,q)
    }
  }
}
module.exports=Interludes
