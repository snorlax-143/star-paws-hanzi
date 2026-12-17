// Playable set pieces reuse the actors from the teaching performance. The
// hit areas are projected from their world positions for touch, mouse and pad.
const Scene=require('./scene')
const {loop,rows,apples,balloons}=Scene
const {shows:items,playbills}=require('./siteplay/bills')
const playNoun=require('./siteplay/nouns')
const {count}=require('./job')
const {TAU,halfPi,pulse,ramp,arc,clamp,lerp,ease}=require('./diorama')
const {milk,cream,sun,ink,navy,blue,aqua,leaf,red,gold,pink,rose,mint,steel,sides,palette}=require('./toys')
const {sin,cos,PI,abs,max,min}=Math
class Jobs extends Scene{
  region(x,y,z,w,h){
    const r=this.r
    const [u,v]=r.project(x,y,z)
    const width=abs(r.project(x+w/2,y,z)[0]-r.project(x-w/2,y,z)[0])
    const height=abs(r.project(x,y+h/2,z)[1]-r.project(x,y-h/2,z)[1])
    return {u,v,width:max(.093,width),height:max(.162,height)}
  }
  tap(i,...args){
    this.job.points[i]=this.region(...args)
  }
  carry(x,y,z,w,h){
    // Children can simply tap the destination or physically drag the tool.
    const j=this.job
    j.handle=this.region(x,y,z,w,h)
    const p=j.drag
    if(!p)return [x,y,z]
    const a=this.r.project(x+1,y,z),b=this.r.project(x,y+1,z),{u,v}=j.handle
    return [x+(p.u-u)/(a[0]-u),y+(p.v-v)/(b[1]-v),z+.4]
  }
  // Push-buttons sit on an actual dashboard or appliance.
  switches(j,x=0,y=.864,z=1.858,spacing=1.436){
    const r=this.r
    r.box(navy,x,y-.056,z,spacing*2+2.69,1.348,.541)
    r.box(steel,x,y-.021,z+.237,spacing*2+2.532,1.214,.145)
    for(const i of [0,1]){
      const px=x+j.side(i)*spacing+j.wiggle(i),down=i===j.goal&&j.solved
      this.sign(j.labels[i],px,y,z+(down?.296:.442),2.393,.972,down?mint:gold,down?j.h:'')
      this.tap(i,px,y,z+.54,2.594,1.247)
    }
  }
  house(x,y,z,s,word,color,open=0){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.box('ffdf90',0,1.27,0,3.291,2.619,1.416)
      r.box('e49348',0,.103,0,3.496,.237,1.552)
      for(const a of sides)r.box(color,a*.907,2.83,0,2.299,.344,1.793,0,0,-a*.419)
      r.box('643d43',0,.987,.721,2.583,1.909,.167)
      for(const a of sides){
        r.group(a*1.316,1,.845,0,-a*open*1.443,0,1,()=>{
          r.box('ad562b',-a*.663,0,0,1.331,1.911,.129)
          for(let i=0;i<4;i++)r.box(color,-a*(.184+.316*i),0,.083,.298,1.849,.119)
          r.ball(sun,-a*1.121,.012,.173,.139)
        })
      }
      this.sign(word,0,2.494,.987,2.36,.94,color)
    })
  }
  basket(x,y,z,s,label){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.mesh('pot','bc6129',0,.559,0,1.714,.609,.954)
      for(let k=0;k<3;k++)r.mesh('ring','ffb044',0,.22+k*.354,0,1.516+k*.108,.48,.821+k*.075)
      this.sign(label,0,.499,.919,2.255,.832,gold)
    })
  }
  platform(x,y,z,w,word,tone=blue,accent=''){
    const r=this.r
    r.box(tone,x,y,z,w,.881,1.556)
    r.box(cream,x,y+.442,z,w+.092,.123,1.661)
    this.sign(word,x,y,z+.797,w-.102,.808,tone,accent)
  }
  hoop(x,y,z,s,score){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.rod(steel,[0,-2.883,-.207],[0,1.214,-.207],.128)
      r.box(red,0,.563,0,3.705,2.196,.233)
      r.box(milk,0,.568,.1,3.483,1.981,.148)
      r.label(score,0,.786,.193,2.647,.937,navy,'四')
      for(let i=0;i<15;i++){
        const a=i*TAU/15
        r.rod(milk,[.714*cos(a),-.074,.989+.714*sin(a)],[.484*cos(a+.409),-.842,.989+.484*sin(a+.409)],.027)
      }
      for(let i=0;i<4;i++)r.mesh('hoop',milk,0,-.193*i-.158,.989,.78-i*.066,.338,.78-i*.066)
      r.mesh('ring',red,0,0,.989,.929,.402,.929)
    })
  }
  jobFrame(j,t,talk=0){
    this.tick(t,talk)
    this.job=j
    j.time=t
    j.points=[]
    j.handle=null
    this.r.begin(5.56,2,0,.151)
    this.world(items[j.h].theme,t,j.h)
    if(playbills[j.h])playNoun(this,j,t)
    else this.play(j,t)
    if(j.solved){
      const f=(j.elapsed-.353)/1.642
      for(const a of sides)this.confetti(a*1.996,1.363,2.291,1.716,f,18)
    }
    this.r.end()
  }
  play(j,t){
    const r=this.r,b=sin(t*2.36),q=t*TAU/6,A=j.placed?.922+.078*j.after(j.goal,.22):j.after(j.goal,1.04),p=ease(A)
    const left=j.side(0),word=i=>j.labels[i]
    switch(j.h){
      case '车':{
        const s=1.146,x=-1.21+.337*p,y=.087+.427*arc(A)
        this.car(x,y,-.284,s,{missing:true,tip:-.068*(1-p),spin:0,plate:'汽车',squint:.838*arc(A)})
        this.platform(2.927,.401,.02,2.438,'车轮',blue,'车')
        const [wx,wy,wz]=this.carry(2.921,1.997+.074*b,.126,2.47,2.817)
        this.wheel(lerp(wx,x+.746,p),lerp(wy,y+.808,p)+1.315*arc(A),lerp(wz,1.73,p),1.477-.331*p,-TAU*p,-.61*p,'')
        this.tap(0,2.918,1.699,.323,2.492,3.278)
        if(j.solved)this.sparkle(x+.746,y+.808,2.047,1.211,(j.elapsed-.913)/.913)
        break
      }
      case '狗':{
        this.pet('dog',left*1.929*p,0,-1.033,.994,{wag:1,arms:.41+.29*b,look:left*.89,jump:.283*arc(A)})
        for(const i of [0,1]){
          const x=j.side(i)*2.184+j.wiggle(i),color=i===0?blue:pink
          r.mesh('pot',color,x,.546,1.366,1.314,.476,1.012)
          r.drum('863821',x,.947,1.366,.856,.059)
          this.sign(word(i),x,.541,2.236,2.078,.809,cream)
          this.tap(i,x,.867,1.733,2.83,1.884)
        }
        const [u,v,z]=this.carry(0,1.045+.086*b,2.219,1.805,1.152)
        this.bone(lerp(u,left*2.184,p),lerp(v,1.128,p)+arc(A)*1.568,lerp(z,1.41,p),.914,PI*p+b*.083)
        break
      }
      case '猫':
      case '小':{
        const boxes=j.h==='猫'
        for(const i of [0,1]){
          const x=j.side(i)*2.012+j.wiggle(i),open=i===0?p:0
          if(boxes){
            const y=-1.485+open*2.919+.357*arc(A)+.087*b
            if(i===0)this.pet('cat',x,y,-.343,.863,{arms:.83*p,tilt:.16*b})
            this.box(x,.037,.347,1.271,gold,word(i),open)
            this.tap(i,x,1.103,.638,3.051,2.575)
          }else{
            this.house(x,.075,-.392,1.104,word(i),i===1?'ec6855':'16b9ac',open)
            if(open>.236){
              this.bird(x,.203+.735*arc(A),.388+open*.874,1.007,{sky:true,flap:.818+.313*b,open:.633})
              this.music(x,.986,1.181,t*.8,-left,.713)
            }
            this.tap(i,x,1.793,.648,3.687,3.811)
          }
        }
        if(!p)this.bot(0,.045,-2.356,.864,{tilt:.17*b,look:b,arms:.311})
        break
      }
      case '山':{
        for(const i of [0,1]){
          const x=j.side(i)*2.753+j.wiggle(i),y=i?.537:1.017
          if(i===0)this.mountain(x,.024,-.548,1.117)
          else{
            r.drum('3497ee',x,.022,-.269,1.877,.119)
            this.fish(x,1.57+.173*b,0,.951,gold,-.39)
          }
          r.rod('a06130',[x,0,.989],[x,y,1.067],.121)
          this.sign(word(i),x,y,1.114,2.294,1.046,'a66230')
          this.tap(i,x,y+.491,.924,3.348,3.014)
        }
        const x=left*2.612*p,y=1.209+p*1.505
        r.rod(navy,[-left*5.716,1.249,.555],[left*5.482,5.069,.555],.049)
        r.rod(steel,[x,y,.561],[x,y+1.935,.559],.085)
        r.group(x,y,.586,0,0,.077*b,1,()=>{
          r.box('f84e24',0,0,0,1.871,1.644,1.062)
          r.box('87e5ff',0,.203,.426,1.584,.96,.273)
          r.box(gold,0,.849,0,1.937,.218,1.175)
          this.bot(0,-.243,.535,.31,{arms:1.224})
          r.label('缆车',0,-.511,.549,.999,.427,cream)
        })
        break
      }
      case '水':
      case '火':{
        const water=j.h==='水',z=water?.074:-.245
        if(water){
          this.planter(0,.037,.31,1.426,'f0564b')
          this.flower(0,1.314,0,1.484,'ff7c8d',.074+.926*p,true,-.03*b)
        }else{
          this.platform(0,.482,-.164,2.428,'玉米','dc5141')
          for(let k=0;k<7;k++){
            const a=2.4*k,f=j.solved?ramp(.543+.064*k,1.372+.062*k,j.elapsed):0
            const x=cos(a)*(.496+f*1.04),y=1.34+.155*(k%3)+f*.413+arc(f)*1.321
            r.ball(gold,x,y,z+.257*sin(a),.236,.321,.222)
            if(f>0)for(let m=0;m<4;m++)r.ball(cream,x+.236*cos(m*halfPi),y+.227*sin(m*halfPi),z+.253,.211*f)
          }
        }
        for(const i of [0,1]){
          const x=j.side(i)*3.024+j.wiggle(i),u=i?0:p
          const xx=lerp(x,0,u),yy=lerp(2.082,water?1.542:1.756,u)+1.673*arc(A)*(1-i)
          this.platform(x,.491,.42,2.269,word(i),i?steel:blue)
          if(i===1)r.box(water?'888fa4':'c4faff',x,1.797,0,1.469,1.487,1.495,0,.281,.171,.72,'pillow')
          else if(water)this.drop(xx,yy,.481,1.087*(1-ramp(.676,.97,A)))
          else this.fire(xx,yy,.219,.973-.341*p)
          this.tap(i,x,1.653,.491,2.418,3.268)
        }
        if(j.solved)this.sparkle(0,2.561,.938,1.679,(j.elapsed-.412)/1.38)
        break
      }
      case '星':
      case '一':{
        const one=j.h==='一',x=one?0:left*2.073,y=one?2.347:2.656,s=one?1.699:1.416
        const size=s+.117*b+.198*p
        this.blink*=p
        this.star(x+j.wiggle(0),y+.092*b,0,size,.103*b,true,p>.33?sun:'879bdc',TAU*p)
        if(!one){
          const mx=-x+j.wiggle(1)
          r.group(mx,2.573+.122*b,0,0,0,-.127,1.245,()=>{
            r.ball('ffefad',0,0,0,1,1,.8)
            this.smile(0,.801,.873)
          })
          this.tap(1,-x,2.114,0,3.433,4.096)
        }
        for(const i of (one?[0]:[0,1])){
          const xx=i===0?x:-x
          this.cloud(xx,.286,-.2,1.251,'9998eb')
          this.sign(word(i),xx,.59,.781,2.356,.946,'7670d8',i===0&&j.solved?j.h:'')
        }
        this.tap(0,x,2.193,0,3.899,4.33)
        if(j.solved)this.sparkle(x,y,.809,1.761,loop(j.elapsed),9)
        break
      }
      case '大':{
        this.bot(.404,0,-.341,.701,{tilt:.181*b,happy:p>.56,arms:.191+1.362*p,jump:.46*arc(A)})
        for(const i of [0,1]){
          const x=j.side(i)*2.76+j.wiggle(i)
          this.planter(x,.008,.331,1.457,i===0?'ec673d':'38a7dc',word(i))
          if(i===0)this.tree(x,1.337,0,.345+.464*p,'53ca53',-.06*b)
          else for(let k=-1;k<=1;k++)r.mesh('leaf','6bcf35',x+k*.385,1.903,0,.846,.236,.111,0,0,halfPi-k*.636)
          this.tap(i,x,1.593,.326,2.615,3.436)
        }
        break
      }
      case '飞':{
        this.plane(.708*sin(q)-.457+1.774*p,2.642+.165*b+.746*p,-.174-2.239*p,.995,.034*b+.281*p,-.712+p*.742,-.127*b+.25*p)
        this.switches(j)
        if(j.solved)this.puff(.337,2.898,0,1.663,A)
        break
      }
      case '二':{
        const jump=arc(A)
        r.group(1.016,.035,.112,0,0,0,.896,()=>{
          this.podium(j.labels)
          for(const [i,x] of [-2.44,0,2.44].entries())this.tap(i,x,.838,.713,2.44,1.878)
        })
        this.bot(-3.327+6.535*p,.076+1.007*p+1.423*jump,.074,.718,{tilt:.133*b,arms:.383+1.361*p,jump:.082*abs(b),happy:p>.79})
        if(j.solved)this.medal(3.21,1.734,1.051,.416*p)
        break
      }
      case '三':{
        for(let i=0;i<3;i++){
          const x=(i-1)*2.66,f=ease(j.after(i)),c=[pink,blue,'aa65ee'][i]
          this.planter(x,.021,.398,1.278,c,count(i+1),j.h)
          if(f>0)this.flower(x,1.178,.128,1.523,c,.193+.807*f,f>.36,.087*b)
          else{
            r.rod('339635',[x,1.021,0],[x,2.18,0],.101)
            for(const a of sides)r.mesh('leaf','69be31',x+a*.394,1.628,0,.498,.239,.158,0,0,a*.486)
            for(let k=-1;k<=1;k++)r.mesh('drop',c,x+k*.217,2.442,.076*k*k,.324,.612,.341,0,0,.19*k)
          }
          if(f>0)this.drop(x,3.695-1.492*f,.6,.56*arc(f),false)
          this.tap(i,x,1.981,.357,2.491,3.732)
        }
        break
      }
      case '四':{
        this.hoop(0,2.97,-1.82,.981,'进球 '+j.word)
        for(let i=0;i<4;i++){
          const f=j.after(i,.874),x=(i-1.5)*2.063
          if(f<1){
            const u=ramp(0,.842,f)
            this.ball('basket',lerp(x,0,u),.932+1.945*u+1.789*arc(f)-1.451*ramp(.7,1,f),1.196-1.933*u,.849-.456*u,TAU*f)
          }
          this.tap(i,x,.992,1.28,1.954,1.947)
        }
        break
      }
      case '五':{
        this.tree(-.321,.013,-.512,1.058,'56bf43',.021*b)
        this.basket(.066,.023,1.183,1.095,j.n?j.amount+'个苹果':'苹果篮')
        for(const [i,[x,y]] of apples.entries()){
          const u=j.after(i),n=j.order.indexOf(i)
          const pass=u*(.446+.55*u)
          const endX=.499*(n-2)
          this.apple(lerp(x,endX,pass),lerp(y,1.146,pass)+.58*arc(u),1.167+.267*pass,.473-.173*pass,.089*b+TAU*u)
          this.tap(i,x,y,1.263,1.141,1.103)
        }
        break
      }
      case '六':
      case '八':{
        const sea=j.h==='六'
        for(const i of [0,1]){
          const x=j.side(i)*2.294+j.wiggle(i),u=i?0:p
          if(sea){
            r.box('17426a',x,1.657,-2.367,3.479,3.026,.322)
            for(const a of sides){
              r.box('4aa8bf',x+a*1.709,1.501,-1.815,.338,3.182,.816)
              r.ball('ffca53',x+a*1.729,3.27,-1.825,.236)
            }
            for(let k=0;k<6;k++)r.box(k%2?'3f84b0':'5ccad3',x,2.717-(1-u)*k*.438,-1.608,3.172,.481*(1-u),.268)
            r.box('55bfd6',x,3.127,-1.794,3.704,.812,.882)
            this.sign(word(i),x,3.178,-1.271,2.365,1.031,gold)
          }else this.house(x,.208,-1.854,.994,word(i),'ee6236',u)
          this.tap(i,x,2.826,-.745,3.679,3.426)
        }
        for(let i=0;i<(sea?6:8);i++){
          const f=j.solved?ramp(.294+i*.075,1.187+.106*i,j.elapsed):0
          const x=lerp((i-(sea?2.5:3.5))*(sea?1.238:1.003),2.294*left,f)
          const y=lerp(sea?.712+.156*sin(q*4+i):.08+.148*abs(sin(5*q+i)),sea?1.032:.558,f)
          if(sea)this.fish(x,y,1.93-3.366*f,.621*(1-f),[gold,pink,'aecd32'][i%3],-.27+left*1.55*f,true,i)
          else this.bird(x,y,1.568-2.482*f,.547*(1-f),{walk:sin(5*q+i),flap:abs(b),yaw:PI*f})
        }
        break
      }
      case '七':{
        const lift=j.solved?ramp(0,1.481,j.elapsed):0
        this.bot(0,-.068+.213*b*lift+.335*lift,.129,.621,{arms:1.882,walk:sin(5*q),tilt:.131*b,wow:true})
        for(const [i,[x,y]] of balloons.entries()){
          const f=ease(j.after(i,.537)),xx=x*1.146,yy=y+.073*sin(2*q+i)+.187*f-.331
          r.rod(milk,[.8*Math.sign(x),1.162+.393*lift,.34],[xx,yy,0],.022,.17,false)
          this.balloon(xx,yy,0,.519+.252*f,f>.271?palette[i]:'bad4f9',-.076*x,f>.84)
          this.tap(i,xx,yy,0,1.334,1.556)
        }
        this.sign(j.n?j.amount+'个气球':'吹气球',0,.326,1.159,2.761,.753,'4687d9',j.h)
        break
      }
      case '九':{
        this.basket(0,.006,1.138,1.013,j.n?j.amount+'片树叶':'收树叶')
        const points=rows(9,3,-2.77,3.863,2.77,1.285)
        for(const [i,[x,y]] of points.entries()){
          const f=j.after(i,.577),u=ease(f),end=(j.order.indexOf(i)%5-2)*.481
          this.autumnLeaf(lerp(x,end,u),lerp(y,.957,u)+.878*arc(f),-.263+u*1.191,.942-.593*u,.304*sin(2*q+i)+PI*f,i)
          this.tap(i,x,y,-.1,2.488,1.273)
        }
        break
      }
      case '十':{
        for(const [i,[x,y]] of rows(10,5,-3.425,3.394,1.714,1.717).entries()){
          const f=j.after(i,.496)
          const lit=j.reached.has(i)
          this.star(x,y+.072*sin(q*2+i),0,.714+.149*arc(f),.104*b,lit,lit?sun:'8191c8',TAU*ease(f))
          this.tap(i,x,y,0,1.698,1.716)
        }
        this.sign(j.n?j.amount+'颗星':'点星星',0,.297,.069,2.964,.877,'9473d8',j.h)
        break
      }
      case '人':{
        for(let i=-4;i<=4;i++)r.box(milk,i*1.114,.068,0,.586,.028,4.683)
        const u=ease(j.after(0,.593)),walk=j.solved?ramp(.54,1.54,j.elapsed):0
        const step=sin(j.elapsed*9)*walk
        const x=-1.822+1.232*walk
        this.person(x,.102+.111*abs(step),0,1.003,true,{walk:step,tilt:-.091,right:.854,joy:.472,badge:'大人'})
        this.person(1.891-1.607*u+1.232*walk,.104+.139*abs(step),0,.806,false,{walk:step,left:1.653,tilt:.134,joy:u*.875})
        if(!j.solved)this.sparkle(x+1.23,1.738,.488,.57,loop(t,1.502),5)
        this.tap(0,x+.86,1.976,.424,1.877,1.769)
        break
      }
      case '入':{
        for(const i of [0,1]){
          const x=j.side(i)*2.191+j.wiggle(i)
          this.landing(x,0,-.394,1.047,i===0?p:0,word(i))
          this.tap(i,x,1.874,-.283,3.617,3.818)
        }
        const u=j.solved?ramp(.416,1.673,j.elapsed):0
        this.bot(left*2.19*p,.019+.112*abs(sin(t*8))*p,1.821-4.068*u,.581,
          {walk:p*sin(9*t),yaw:PI*p,tilt:.109*b,arms:.526})
        break
      }
      case '口':{
        this.hippo(0,.021+.073*b,-.111,1.201,(.76+.216*sin(t*8))*p)
        this.switches(j,0,.627,2.181)
        if(j.solved)for(const a of sides)this.music(a*1.176,2.265,.922,t*.871,a,.981)
        break
      }
      case '手':{
        r.box('b86742',0,2.681,-1.201,3.595,3.386,.308)
        r.box(milk,0,2.678,-.988,3.367,3.134,.171)
        if(p>.582)r.group(0,2.589,-.882,0,0,-.104,ramp(.62,.912,A),()=>{
          for(let i=0;i<5;i++)r.ball(palette[i],sin(i*.547-1.06)*.95,cos(i*.547-1.06)*1.124,.017,.197,.342,.095,0,0,1.074-.547*i)
          r.ball(pink,0,-.072,.082,.731,.645,.123)
          this.smile(.013,.177,.711)
        })
        for(const i of [0,1]){
          const x=j.side(i)*2.849+j.wiggle(i)
          this.platform(x,.433,.224,2.495,word(i),i?blue:'f18928')
          if(i===0){
            const reach=pulse(0,1.36,j.elapsed)*(j.solved?1:0)
            this.hand(x*(1-reach),2.022+.73*reach+arc(A)*.534,-.496*reach+.33,1.074,.123*b-1.37*reach,1,reach*.224)
          }else{
            r.ball('ffb270',x,1.814,.124,.547,.792,.278)
            r.ball('ffba82',x,2.438,.124,.738,.544,.286)
            for(let k=0;k<5;k++)r.ball('ffbd87',x+(k-2)*.311,2.999-.067*k,.21,.224-.017*k,.275-.025*k,.217)
          }
          this.tap(i,x,1.81,.201,2.402,3.387)
        }
        break
      }
      case '足':{
        this.goal(.068,0,-2.038,1.165)
        this.sign('球门',0,3.628,-1.832,2.229,.879,'1167b7')
        this.person(0,.037+.198*arc(A),.193,.681,false,{yaw:left*.643,walk:left*1.46*pulse(0,.71,j.elapsed)*(j.solved?1:0),hands:.294+p,joy:p})
        for(const i of [0,1]){
          const x=j.side(i)*2.817+j.wiggle(i),f=i===0?p:0
          this.ball(i?'basket':'soccer',x*(1-f)+left*f*1.456,1.398+arc(f)*1.313-.71*f,.97-3.41*f,.876-.324*f,TAU*f*2)
          this.sign(word(i),x,.473,1.682,2.26,.884,blue)
          this.tap(i,x,1.264,1.174,2.668,2.481)
        }
        break
      }
      case '耳':{
        const xx=-1.147
        this.pet('rabbit',xx,.023,.097,.916,{ears:.111,look:.62,tilt:.035*b,arms:.18+.53*p})
        const [x,y,z]=this.carry(2.478,2.451+.101*b,.307,2.998,2.535)
        r.group(lerp(x,xx,p),lerp(y,3.177,p)+.633*arc(A),lerp(z,.204,p),0,0,-.122*(1-p),1,()=>{
          r.mesh('ring',navy,0,.166,0,1.382,.696,1.218,halfPi)
          for(const a of sides){
            r.ball('152246',a*1.121,-.271,.161,.349,.616,.594)
            r.ball('337afd',a*1.373,-.207,.221,.311,.533,.486)
            this.star(a*1.39,-.241,.68,.263,0,false,sun)
          }
        })
        this.platform(2.51,.458,.417,2.672,'耳机',blue,'耳')
        this.tap(0,xx,3.469,.319,3.548,2.289)
        if(!j.solved)this.sparkle(xx,3.592,.612,1.483,loop(t,1.753),5)
        else this.music(.356,1.639,.736,t*.807,1,1.194)
        break
      }
      case '孩':{
        for(const i of [0,1]){
          const x=j.side(i)*2.27+j.wiggle(i)
          this.person(x,.105+(i?0:.181*arc(A)),0,i?.979:.766,i===1,{hands:.096,joy:i?.31:.261+p*.713,tilt:.09*b,
            left:i===0&&left>0?1.851*p:0,right:i===0&&left<0?1.851*p:0,badge:word(i)})
          this.tap(i,x,1.729,0,2.866,3.783)
        }
        const [x,y,z]=this.carry(0,2.364+.13*b,.744,1.709,2.42)
        const ax=lerp(x,.58*left,p),ay=lerp(y,3.623,p)
        this.balloon(ax,ay,z,.842,red,.124*b,true)
        r.rod('9f4a37',[ax,ay-.79,z],[left*1.393*p,lerp(.299,1.781,p),.61],.027)
        break
      }
      case '目':{
        this.person(-1.312,0,0,1.026,false,{hands:.259+p*1.408,tilt:.047*b})
        const [x,y,z]=this.carry(2.273,2.277+.13*b,1.114,2.97,1.985)
        this.telescope(lerp(x,-1.312,p),lerp(y,2.894,p)+.39*arc(A),z,1.052)
        this.platform(2.28,.48,.535,2.673,'望远镜',blue)
        this.tap(0,-1.312,2.962,1.132,2.475,1.556)
        if(!j.solved)this.sparkle(-1.312,2.856,1.212,1.059,loop(t,1.573),5)
        else for(const a of sides)this.star(-1.312+.639*a,2.894,2.498,.341*p,b*.294,true)
        break
      }
      case '牙':{
        this.tooth(-.738,.092,0,1.369,j.solved?1:.093*b)
        const points=[[-2.057,3.37],[-.759,3.62],[.674,3.343],[-1.998,1.821],[.503,1.756]]
        for(const [i,[x,y]] of points.entries()){
          const f=j.after(i,.478)
          r.ball('543446',x,y,1.396,.237*(1-f),.192*(1-f),.101*(1-f),0,0,.466)
          this.tap(i,x,y,1.231,1.324,1.434)
          if(j.reached.has(i)){
            this.bubble(x+.373*f,y+.66*f,1.546,.211*arc(f))
            this.gleam(x,y,1.531,.282*arc(f),milk,f)
          }
        }
        const [x,y]=points[j.order[j.n-1]]||[1.438,1.37]
        const [u,v,z]=this.carry(2.411,1.173,1.824,3.769,1.575)
        const f=j.n&&!j.drag?1-ramp(.18,.484,j.elapsed):0
        if(j.drag)this.brush(u+1.086,v-.427,z,1.037,-.071)
        else this.brush(lerp(u,x+1.183+.236*sin(t*34),f),lerp(v,y-.417,f),z,1.037,-.65*(1-f))
        if(j.solved)this.sparkle(-.727,2.131,1.59,2.411,loop(j.elapsed))
        break
      }
      case '心':{
        r.box('7344ae',0,2.23,-.819,4.617,4.093,.282)
        r.box('fff5de',0,2.23,-.66,4.364,3.843,.164)
        r.mesh('heart','ffc2c9',0,2.414,-.493,1.94,1.911,.073)
        for(let i=0;i<2;i++){
          const f=ease(j.after(i)),a=i?1:-1
          const x=a*(2.618-2.59*f),y=2.413+.332*arc(f)
          r.mesh(i?'heartR':'heartL',i?rose:'ff4864',x,y,-.084,1.849,1.859,.522,0,0,.073*a*b*(1-f),.491)
          r.label(word(i),x+.722*a,y+.364,.521,.927,.973,milk)
          this.tap(i,a*3.061,2.331,.121,2.123,3.331)
        }
        if(j.solved)this.sparkle(0,2.312,.831,2.348,loop(j.elapsed,1.44),9)
        break
      }
    }
  }
}
module.exports=Jobs
