// Six-second performances. The same cast and scenery move into the playable
// story after the narrated demonstration. Time is in seconds, independent of FPS.
const World=require('./world')
const {items}=require('./stories')
const {TAU,halfPi,pulse,ramp,arc,clamp,lerp}=require('./diorama')
const {milk,cream,sun,ink,navy,blue,aqua,leaf,red,gold,pink,rose,mint,steel,sides,palette,curved}=require('./toys')
const {sin,cos,PI,abs,max,min,floor}=Math
const apples=[[-1.87,2.4],[-1.18,3.51],[-.27,2.66],[.45,3.73],[1.28,2.72]]
const balloons=[[-2.91,3.06],[-2.05,3.74],[-1.14,2.89],[-.19,3.68],[.86,3.12],[1.95,3.71],[2.88,2.94]]
const rows=(n,cols,x,y,dx,dy)=>Array.from({length:n},(_,i)=>[x+i%cols*dx,y-floor(i/cols)*dy])
const wave=(a,b,c,d,t)=>ramp(a,b,t)-ramp(c,d,t)
const loop=(t,d=1)=>(t%d+d)%d/d
class Scene extends World{
  paint(h,t,{talk=0,react=0,prop=null}={}){
    const r=this.r,scene=items[h],q=TAU*t/6
    this.tick(t,talk)
    this.react=react
    r.begin((h==='飞'?6.31:h==='八'?5.67:5.45)-.15*react,2+.025*sin(q),.044*sin(q),.145+.016*cos(q))
    this.world(scene?scene.theme:'room',t,h)
    if(scene)this.perform(h,t%6,q)
    else this.surprise(prop,t%6,q)
    if(react)this.sparkle(0,2.18,2.2,2.76,1-react,10)
    r.end()
  }
  music(x,y,z,f,d=1,s=1){
    for(let i=0;i<5;i++){
      const u=loop(f-i*.193),a=sin(u*TAU+i)
      this.note(x+d*s*(.66+2.36*u+.132*a),y+(1.21*u+.25*sin(u*5+i))*s,z,
        (.33+.151*sin(i))*s*sin(PI*u)**.44,[gold,pink,blue,mint,'9946e8'][i],-.24+.23*a)
    }
  }
  mountain(x,y,z,s,cap=0,face=false){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.mesh('cone','4285c3',0,1.601,0,1.843,1.849,1.46)
      r.mesh('cone','55c2d8',-.297,1.404,.019,1.364,1.605,1.494)
      r.group(.34*cap,2.77+cap,0,0,0,-.36*cap,1,()=>{
        r.mesh('cone',milk,0,-.064,0,.946,.924,.831)
        for(let i=0;i<5;i++)r.ball(milk,.786*sin(i*.732-1.462),-.542,.591*cos(i*.732-1.462),.231,.325+.106*cos(i*3),.229)
      })
      if(face)r.group(0,1.254,1.064,-.46,0,0,1,()=>this.smile(0,0,1.03,.45+.34*cap))
    })
  }
  landing(x,y,z,s,open=0,word='入口'){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      for(const a of sides){
        r.drum('ed6841',1.644*a,1.48,0,.161,2.96)
        r.drum(gold,1.644*a,.126,0,.282,.252)
        r.group(1.5*a,.798,0,0,-1.48*a*open,0,1,()=>{
          r.box('248e9d',-.757*a,0,0,1.526,1.244,.201)
          for(let i=0;i<4;i++)r.box(mint,-(.217+i*.369)*a,.032,.072,.325,1.452,.151)
          r.ball(sun,-1.281*a,.16,.206,.118)
        })
      }
      r.box('167087',0,3.041,0,3.843,.371,.579)
      r.box('35c7bd',0,3.227,0,4.096,.216,.699)
      this.sign(word,0,3.097,.388,2.132,.847,gold,word[0])
    })
  }
  podium(labels){
    for(const [i,x] of [-2.44,0,2.44].entries()){
      const h=[.816,1.426,1.085][i]
      this.r.box(['d88048','f0a31a','789cc7'][i],x,h/2,0,2.464,h,1.829)
      this.r.box(['ffb975','ffe563','cce3fa'][i],x,h,0,2.564,.154,1.939)
      this.sign(labels[i],x,h*.48,.933,1.84,.692,cream,labels[i][1])
    }
  }
  medal(x,y,z,s){
    const r=this.r
    r.drum('738aad',x,y,z,s,.181,halfPi)
    r.drum('d4e7ff',x,y,z+.1,s*.918,.121,halfPi)
    r.mesh('ring','ffffff',x,y,z+.152,s*.81,.34*s,s*.81,halfPi)
    r.label('二',x,y,z+.19,s*1.18,s*1.18,'285886')
  }
  goal(x,y,z,s){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      for(let i=0;i<=14;i++){
        const k=-2.8+i*.4
        r.rod('cce3ff',[k,.03,-.932],[k,2.93,-.36],.018,.07,false)
      }
      for(let i=0;i<8;i++)r.rod('cce3ff',[-2.8,.104+i*.39,-.91+i*.077],[2.8,.104+i*.39,-.91+i*.077],.018,.07,false)
      for(const a of sides){
        r.rod(milk,[a*2.839,0,0],[a*2.839,3,0],.109)
        for(let i=0;i<4;i++)r.drum(red,a*2.839,.28+.728*i,0,.114,.324)
      }
      r.rod(milk,[-2.88,3,0],[2.88,3,0],.136)
    })
  }
  autumnLeaf(x,y,z,s,angle,i,spin=0){
    const r=this.r
    r.group(x,y,z,0,spin,angle,s,()=>{
      r.mesh('leaf',['ec5134','ffc425','f47516','fa4874','b2c93a'][i%5],0,0,0,.945,.553,.157)
      r.rod('894329',[-1.037,0,0],[-.478,0,.147],.036)
      r.rod('ffd784',[-.68,0,.125],[.639,0,.136],.029)
      for(const a of sides)for(let j=0;j<2;j++)r.rod('ffe78a',[-.436+j*.418,0,.161],[-.137+j*.38,.314*a,.108],.024)
    })
  }
  perform(h,t,q){
    const {r,react}=this,b=sin(q),c=cos(q),bob=sin(3*q)
    switch(h){
      case '车':{
        const u=wave(.84,2.21,3.56,4.89,t),v=arc((t-.84)/1.37)+arc((t-3.56)/1.33)
        const jump=pulse(.6,1.47,t)*.36+pulse(4.58,5.34,t)*.36
        const x=-.32-1.04*u+.18*b,y=.075+jump
        this.car(x,y,-.18,1.196,{missing:true,tip:-.054*u+.052*jump,spin:-q*5,squint:pulse(4.67,5.08,t)})
        this.wheel(x+.776+3.831*u,y+.849+v*(.28+1.48*abs(sin(q*3))),1.925-.684*u,1.196,-5*q-4*u,-.61+.817*u)
        this.puff(x-2.64,.486,-.683,.84,loop(t,.886))
        if(u>.68)this.sparkle(2.723,1.334,1.543,1.173,loop(t,1.265),6)
        break
      }
      case '狗':{
        const up=arc((t-1.32)/1.31)+arc((t-3.67)/1.27),hop=abs(sin(q*3))*.085
        const spin=ramp(1.32,2.63,t)-ramp(3.67,4.94,t),a=b*.118
        this.pet('dog',0,.014,0,1.165,{tilt:a,arms:.41+up*.68,squint:pulse(1.05,1.67,t)+pulse(3.49,4.05,t),wag:1,ears:up*.754,jump:hop})
        r.group(-a*.44+.884*up*sin(2*q),2.985+.937*up+hop,1.685,0,spin*TAU,a+spin*PI,.626,()=>{
          r.drum('b56a24',0,0,0,.732,.33,halfPi)
          r.drum('ffbe59',0,0,.04,.69,.337,halfPi)
          for(let j=0;j<5;j++)r.ball('bc712e',.414*cos(j*TAU/5),.414*sin(j*TAU/5),.211,.09,.083,.026)
          r.ball('cb7435',0,0,.211,.107,.114,.034)
        })
        this.sparkle(0,3.021,1.747,1.159,loop(t-2.66,2.31)*2.4,6)
        break
      }
      case '猫':{
        const go=wave(.34,1.957,3.843,5.548,t),pounce=pulse(1.28,2.55,t)+pulse(3.381,4.66,t)
        this.pet('cat',-.866+go*.644,.041,.031,1.055,{yaw:.24*(1-go),jump:.42*pounce,tilt:.156*sin(4*q)*go+.09*b,nod:.192*go,squint:.922*pounce,arms:go*(.753+.316*sin(q*6)),look:.55-go*.44})
        this.yarn(2.819-go*2.638,.735+.16*abs(sin(8*q))*go,1.625,.746,go*6+b*.29)
        this.puff(-1.384,.239,1.104,.76,(t-2.535)/.689)
        for(const a of sides)this.note(-.514+a*2.204,2.284+go*.783+.26*sin(q*5+a),.57,.377*go,pink,a*.39)
        break
      }
      case '山':{
        const lift=arc((t-1.451)/1.75),sneeze=pulse(1.062,1.785,t),x=.165*sneeze*sin(q*16)
        for(const a of sides)this.mountain(a*2.492,.009,-.614,.745+a*.085)
        this.mountain(x,.026,.837,1-.09*sneeze,.663*lift,true)
        for(const a of sides)this.puff(a*(1.157+lift),1.697,.878,1.327,(t-1.52)/1.282)
        this.puff(0,2.533,.842,.969,(t-3.146)/.871)
        break
      }
      case '水':{
        const u=loop(t,3),d=ramp(.167,.551,u),splash=clamp((u-.527)/.437)
        r.mesh('leaf','339e45',-2.253,3.743,-.201,2.637,.397,.529,.421,.05,-.306+.047*b)
        r.rod('ade736',[-4,4.241,.297],[.143,3.142,.101],.053)
        r.group(.164,2.352-2.14*d,.694,0,0,-.071*b,1,()=>{
          this.drop(0,0,0,.976*(1-ramp(.47,.581,u)+ramp(.775,1,u)),true)
        },1+.196*arc(d),1)
        if(splash>0&&splash<1){
          r.mesh('ring','b2fcff',.16,.123,.694,.2+splash*3,.12,.2+splash*3)
          for(let i=0;i<11;i++){
            const a=i*2.4
            this.drop(.16+3.204*cos(a)*splash,.125+arc(splash)*(1.323+1.365*cos(a*3)**2),.694+sin(a)*splash, (.17+.154*sin(a)**2)*(1-splash**4),i%3===0)
          }
        }
        this.flower(2.846,.066,-.496,1.016,pink,1,true,.056*b)
        break
      }
      case '火':{
        for(const a of sides)r.rod('a96649',[-1.351,.283,a*.468],[1.351,.283,-a*.468],.282)
        this.fire(0,1.695,.14,1.22+.058*bob)
        for(let i=0;i<5;i++){
          const u=loop(t+i*1.2,6),p=clamp((u-.217)/.783),a=i%2?-1:1
          r.group(a*(.5+p*(3.1+.618*sin(i))),3.602-.961*ramp(0,.22,u)+2.014*p-4.323*p*p,.688+.224*sin(i),0,p*TAU,p*PI,.184+.201*ramp(.206,.247,u),()=>{
            r.ball(gold,0,0,0,.85,1,.78)
            if(p>0)for(let j=0;j<5;j++)r.ball(cream,cos(j*TAU/5)*.628,sin(j*TAU/5)*.622,.287,.687)
          })
          this.puff(.275*a,2.718,.486,.786,p*4)
        }
        break
      }
      case '星':
      case '一':{
        const single=h==='一',x=single?0:-.916+.263*b,y=2.1+.187*bob
        const blink=wave(.69,1.266,1.33,1.598,t)+wave(3.381,3.846,4.436,4.713,t)
        this.blink*=1-blink
        this.star(x,y,.118,2.013+.193*sin(2*q)+react*.217,.176*b,true,sun,.39*c+TAU*ramp(2.031,2.833,t))
        this.sparkle(x,y,.873,2.226,loop(t,2),9)
        if(!single){
          r.group(2.545,2.686+.255*c,-.545,0,0,.187*b,1.226,()=>{
            r.ball('ffed9c',0,0,0,1,1,.85)
            this.smile(-.107,.835,.846,.214)
            r.ball('ffbf5c',-.469,.511,.547,.196,.189,.136)
          })
          this.cloud(2.468,.739+.221*b,-.584,1.278,'bfbdff')
        }
        break
      }
      case '小':{
        r.rod('a15c32',[-5,.161,0],[2.556,.58,.01],.284)
        for(let i=0;i<3;i++)r.mesh('leaf','53c534',2.519+i*.281,.729+i*.204,.043,.777,.274,.211,0,.07,.318*(1+i))
        const v=(1-sin(8*q))*.5
        this.bird(-.889,.766+.267*abs(bob),0,1.722,{yaw:.278,sky:true,roll:.124*bob,flap:v,nod:-.139+.068*bob,open:max(v,this.talk)})
        this.music(.13,2.229,1.137,q/PI,1,1.29)
        break
      }
      case '大':{
        const sprout=wave(.737,1.839,5.11,5.917,t),size=.174+.827*sprout+.093*pulse(1.549,2.037,t)
        this.tree(-.67,.025,-.557,size,'50d061',.036*b)
        this.bot(1.007+.723*c,.02,.927,.622,{walk:sin(q*7),happy:sprout>.72,look:-1,tilt:.157*b,nod:-.273,arms:sprout*1.193,jump:.449*pulse(1.365,2.065,t)})
        this.puff(-.74,.535,.131,1.145,(t-.892)/1.056)
        if(sprout>.813)this.sparkle(-.701,2.733,.777,1.965,loop(t-1.45,2.3),8)
        break
      }
      case '飞':{
        const roll=ramp(1.978,3.516,t)
        this.plane(1.174*b,2.114-.398*c,.04+.937*sin(q*2),1.114-.226*pulse(1.839,3.656,t),.24*b,-.687+.313*c,TAU*roll-.254*sin(2*q))
        for(let j=0;j<4;j++){
          const x=4.96-10*loop(t+j*.576,2.304)
          this.cloud(x,.338+.762*sin(4*j+q),-1.837,.493+j*.134)
        }
        this.puff(1.174*b-1.811,2.318-.398*c,-1,1.076,loop(t,.75))
        break
      }
      case '二':{
        this.podium(['第三名','第一名','第二名'])
        const up=wave(.576,1.694,4.61,5.759,t),x=-1.365+3.801*up
        const jump=arc((t-.576)/1.118)+arc((t-4.61)/1.149),y=.057+up*1.119+jump*1.151
        this.bot(x,y,1.48*(1-up),.796,{arms:up*.911+jump,tilt:-.121*b,wow:true,walk:jump*sin(13*q)})
        if(up>.7){
          const v=wave(1.49,1.941,4.424,4.793,t),lift=pulse(2.169,3.835,t)
          for(const a of sides)r.rod(a<0?blue:red,[x+a*.453,y+1.249,.363],[x,y+.764,1.119],.069)
          this.medal(x,y+.757+lift*1.171,1.239,(.465+.425*lift)*v)
          this.confetti(x,y+1.374,.49,1.577,(t-1.693)/1.981)
        }
        break
      }
      case '三':{
        for(let i=0;i<3;i++){
          const x=(i-1)*2.536,go=wave(.422+i*.51,.939+i*.51,5.023+i*.178,5.562+i*.162,t)
          this.planter(x,0,-.026,1.117,[pink,blue,mint][i])
          this.flower(x,.981,-.131,i===1?1.61:1.33,[pink,'9266ef','ff9543'][i],go,true,.147*sin(5*q+i)*go)
          this.puff(x,2.278,0,.93,(t-.517-i*.51)/.652)
          if(go>.91)this.sparkle(x,2.886,.413,1.091,loop(t+i*.198,2),4)
        }
        break
      }
      case '四':{
        for(const [i,[x,y]] of rows(4,2,-1.133,3.191,2.266,1.989).entries()){
          const u=loop(t+i*.076,3),bounce=arc((u-.176)/.548)
          const xx=x*(1+.624*bounce),v=y+(i<2?.294:.492)*bounce
          const jump=.052*abs(sin(3*q+i))
          this.ball('basket',xx,v+jump,0,.892,TAU*ramp(.19,.692,u),true)
          if(i>=2)this.puff(xx,.151,.39,.698,(u-.705)*3.86)
        }
        break
      }
      case '五':{
        const fall=wave(1.163,1.999,4.606,5.425,t),flip=arc((t-2)/.814)+.43*arc((t-2.814)/.551)
        this.tree(-.321,.009,-1,1.054,'47c555',.02*b)
        const x=1.637+.283*c
        this.bot(x,.045,1.515,.474,{tilt:.071*sin(7*q)*fall,arms:.37+fall,look:-1,nod:-.235,wow:fall>.8})
        for(const [i,[ax,ay]] of apples.entries()){
          const p=i===4?fall:0
          this.apple(lerp(ax,x,p)+.063*b,lerp(ay,2.152,p)+flip*.575,.521+p*1.238,.489, .181*sin(2*q+i)+p*TAU,i===4)
        }
        this.sparkle(x,2.339,1.894,.883,(t-2.014)/1.178,7)
        break
      }
      case '六':{
        for(const [i,[x,y]] of rows(6,3,-2.68,3.018,2.68,1.957).entries()){
          const a=2*q+i*.743,xx=x+.419*sin(a),yy=y+.295*cos(a)
          this.fish(xx,yy,.193*sin(a),1.074,[gold,pink,'9dd027','c384f5','f86627','27e5d4'][i],-.43+.178*cos(a),true,i)
          const t=loop(q/PI+.64*i)
          this.bubble(xx+.808+.344*t,yy+1.57*t,.791,.179*arc(t))
        }
        break
      }
      case '七':{
        const rise=wave(.388,2.555,3.353,5.687,t)
        const x=.63*b,y=.558*rise-.226
        this.bot(x,y,.34,.567,{walk:sin(q*8),arms:1.912,tilt:-b*.192,wow:true})
        for(const [i,[u,v]] of balloons.entries()){
          const xx=u+.46*b,yy=v+.114*sin(2*q+i)+.177*rise-.225
          r.rod(milk,[x+Math.sign(u)*.731,y+1.123,.5],[xx,yy,-.368],.016,.17,false)
          this.balloon(xx,yy,-.328,.641,palette[i],-.08*u+.087*b,i===3)
        }
        break
      }
      case '八':{
        // Three rows, 3 + 2 + 3, leaving a lane for the somersault.
        const chicks=[[-2.43,2.64],[0,2.64],[2.43,2.64],[-1.214,1.35],[1.214,1.35],[-2.43,.076],[0,.076],[2.43,.076]]
        for(const [i,[x,y]] of chicks.entries()){
          const v=loop(t+i*.651,6),hop=.138*abs(sin(3*q+i*1.76))+.191*arc((v-.37)/.128)
          r.group(x+.116*b,y+.76+hop,(2-y)*.299,0,0,TAU*ramp(.364,.491,v),1,()=>{
            this.bird(0,-.76,0,.717,{yaw:.258*b,roll:.126*sin(3*q+i),flap:hop*1.494,open:hop})
          })
        }
        break
      }
      case '九':{
        const jump=pulse(3.859,4.919,t)
        this.bot(0,.001,-.594,.794,{arms:1.427*jump,tilt:.146*b,wow:true,jump:.848*jump,ears:.667*jump})
        for(const [i,[x,y]] of rows(9,3,-1.517,2.924,1.517,1.157).entries()){
          const over=wave(.083+i*.232,1.439+i*.204,3.953,5.44,t)
          const u=loop(t-.4*i,6)
          this.autumnLeaf(lerp(3.41*sin(i*2.39),x,over)+sin(4*q+i)*.154,
            lerp(3.95+.233*sin(i*4),y,over)+.124*sin(7*q+i),.937+i*.084,.823,.61*sin(2*q+i),i,.34*c+TAU*ramp(.28,.77,u))
        }
        break
      }
      case '十':{
        for(const [i,[x,y]] of rows(10,5,-3.354,3.117,1.677,2.047).entries()){
          const phase=3*q-i*.846,turn=loop(t-i*.151,6)
          this.star(x+.214*b,y+.246*sin(phase),.233*cos(phase),.762+.046*cos(phase),.212*sin(phase),true,i%2?'ffb72c':sun,TAU*ramp(.281,.409,turn))
        }
        break
      }
      case '人':{
        for(let i=-4;i<=4;i++)r.box(milk,i*1.123,.068,.017,.589,.028,4.206)
        const walk=sin(q*8),x=1.32*b
        // World positions of both hands coincide, despite their different strides.
        this.person(x-1.036,.094+.054*abs(walk),-.118,1.014,true,{walk,tilt:-.087,right:.86,joy:.447})
        this.person(x+1.026,.098+.141*abs(walk),0,.804,false,{walk,left:1.638,tilt:.123,joy:.61,right:.216})
        this.sparkle(x+.187,1.868,.542,.39,loop(t,3)*2.115,6)
        break
      }
      case '入':{
        const go=wave(.74,2.65,3.417,5.54,t),door=wave(.15,1.059,4.986,5.71,t)
        const duck=wave(1.058,1.692,2.514,2.88,t)+wave(3.39,3.662,4.274,4.987,t)
        const x=.361*b,y=.03+.083*abs(sin(q*8)),s=.837
        this.landing(0,.031,0,1.149,door)
        this.bot(x,y,1.766-go*4.831,s,{yaw:PI*wave(.284,.864,2.531,3.34,t),walk:sin(q*8),tilt:.102*b,nod:duck*.577,ears:-.917*duck,arms:1.25*go,wow:duck>.7})
        r.rod(steel,[x,y+2.735,1.766-go*4.831],[x+duck*.753,y+3.452-duck*.614,1.766-go*4.831],.052)
        r.ball(red,x+duck*.753,y+3.46-duck*.614,1.766-go*4.831,.143)
        break
      }
      case '口':{
        const sing=max(.157+.843*abs(sin(4*q)),this.talk)
        this.hippo(0,.076+.109*sing,0,1.181,sing)
        for(const a of sides)this.music(1.112*a,1.725,1.065,q/PI+.123*a,a,1.11)
        r.rod(navy,[-2.166,0,1.124],[-1.827,1.914,1.591],.092)
        r.ball('666689',-1.856,1.863,1.628,.268,.267,.283)
        r.drum(steel,-2.183,.079,1.124,.422,.151)
        break
      }
      case '手':{
        const stamp=wave(.774,1.476,1.859,2.761,t),u=wave(1.379,2.23,5.073,5.907,t)
        r.box('ad663b',-1.561,2.142,-.891,4.224,4.22,.399)
        r.box('fffdf4',-1.564,2.142,-.656,3.953,3.989,.139)
        r.group(-1.524,2.046,-.533,0,0,.117*u,u,()=>{
          r.rod(leaf,[0,-1.504,0],[0,.011,0],.067)
          for(const a of sides)r.mesh('leaf',mint,.404*a,-.996,0,.524,.234,.063,0,0,a*.583)
          for(let i=0;i<5;i++){
            const a=(i-2)*.59
            r.ball([pink,red,gold,blue,'a97cf8'][i],1.1*sin(a),.153+1.296*cos(a),.04,.279,.421,.07,0,0,-a)
          }
          r.ball('ffc624',0,0,.088,.779,.683,.079)
          this.smile(0,.148,.884,.64)
        })
        this.hand(1.843-3.288*stamp,1.692+.254*stamp+.122*b,1.353-1.53*stamp,1.38-.157*stamp,.277*sin(4*q)*(1-stamp),1,.217*b)
        this.confetti(-1.544,2.14,.011,1.81,(t-1.437)/1.84)
        break
      }
      case '足':{
        const kick=wave(.929,2.034,3.982,5.714,t)
        const bounce=arc((t-.929)/1.105)+arc((t-3.982)/1.732)
        const hat=arc((t-1.783)/2.056),fly=.329*pulse(1.733,2.657,t)
        this.goal(1.038,0,-2.066,1.037)
        this.bot(1.763-.42*hat,fly,-1.739,.621,{arms:1.976*hat,tilt:.444*hat,wow:true})
        r.group(1.763-.466*hat,2.143+2.055*hat,-1.739,0,.31,hat*PI*2,.644,()=>{
          r.ball('fa363b',0,.076,0,1.012,.531,.812)
          r.ball(red,0,-.07,.741,1.139,.104,.581)
        })
        this.person(-2.443,.019+.194*pulse(.746,1.484,t),.173,.962,false,{yaw:.803,walk:1.481*pulse(.631,1.373,t),hands:.255+kick,joy:kick})
        this.ball('soccer',-1.304+3.021*kick,.57+1.653*bounce,1.262-4.144*kick,.574,TAU*kick*2)
        this.confetti(1.714,2.412,-1.693,1.116,(t-1.89)/1.696)
        break
      }
      case '耳':{
        const flap=.386-.37*sin(q*6)
        this.pet('rabbit',-1.157,.018,0,.862,{ears:flap,look:.883,tilt:-.06*bob,arms:.327+.456*flap,jump:.354*flap})
        this.bird(2.324,.051+.32*abs(bob),.484,1.039,{yaw:-.567,sky:true,flap:abs(bob),open:flap})
        this.music(2.32,1.85,.377,t/2,-1,.751)
        break
      }
      case '孩':{
        const flight=wave(.613,2.194,3.417,5.898,t),x=-.534+.612*b,y=-.063+flight*.622
        this.person(x,y,0,.89,false,{joy:.826,walk:sin(6*q),right:1.963,left:1.173+.345*b,tilt:.148*c})
        const bx=x+2.374+.19*b,by=3.213+.337*flight+.128*c
        r.rod('ad6c34',[x+1.068,y+2.093,.461],[bx,by-.885,-.277],.028)
        this.balloon(bx,by,-.277,.993,red,-.186,true)
        this.music(x-1.092,y+2.447,.083,t/2,-1,.745)
        break
      }
      case '目':{
        const up=wave(.647,1.399,4.551,5.431,t),zoom=pulse(1.387,4.522,t)
        const x=.387*b,yy=1.077+1.621*up
        this.person(x,.036,0,.959,false,{hands:.483+1.045*up,joy:.482*(1-up)})
        for(const a of sides)this.star(2.5*a+.281*b,2.912+.683*sin(2*q+a),-.367,.879,.144*sin(3*q+a),true)
        r.group(x,yy,1.156,0,0,.04*b,1+.377*zoom,()=>{
          this.telescope(0,0,0,1.021)
          if(up>.813)for(const a of sides)this.star(a*.607,-.024,1.304,.241+.115*zoom,.274*b,true,sun)
        })
        break
      }
      case '牙':{
        const rub=wave(.347,1.21,4.057,4.793,t),clean=wave(.321,3.153,5.069,5.98,t)
        this.tooth(-.511,.084,0,1.354,.871*pulse(3.687,4.269,t))
        for(let i=0;i<6;i++){
          const u=loop(t+i*.238,2.957)
          const x=-1.937+(i%3)*1.354,y=i<3?3.562:1.406
          r.ball('774333',x,y,1.241,.177*(1-clean),.124*(1-clean),.071*(1-clean))
          if(rub>.08)this.bubble(x+u*.626,y+1.896*u,.883+.13*i,.187*arc(u)*rub)
        }
        this.brush(2.726+rub*(-2.035+.531*sin(13*q)),1.414+rub*(.752+1.084*sin(4*q)),1.694,1.13,-.106-.418*(1-rub))
        if(clean>.82)this.sparkle(-.511,2.178,1.358,2.041,loop(t,1.3),10)
        break
      }
      case '心':{
        const embrace=wave(.576,1.891,4.946,5.753,t),beat=.133*max(pulse(.057,.336,t%1),.843*pulse(.351,.589,t%1))
        for(const a of sides)this.hand(a*(2.879-1.367*embrace),1.586+.194*bob,1.159,1.13,a*(.496+.515*embrace),a,embrace*1.008)
        r.group(0,2.414+.145*b,0,0,TAU*ramp(1.126,2.222,t),-.106*b,1.077+.738*embrace+beat,()=>{
          r.mesh('heart','fb3165',0,0,0,1,1,.523,0,0,0,.49)
          this.smile(.097,.495,.836,.54)
        })
        if(embrace>.4)this.sparkle(0,2.386,.843,2.237,loop(t,2),9)
        break
      }
    }
  }
  // For lessons without their own playlet, Starbean presents the matching
  // sculpted example. The mechanism, hands and reaction vary between shows.
  surprise(prop,t,q){
    const {r}=this,b=sin(q),kind=(prop?.rank||0)%3
    const pop=wave(.447,1.263,5.155,5.931,t),hop=pulse(.669,1.554,t)
    const x=-1.464+.17*b,y=2.336+.134*sin(3*q)
    const scale=1.826+.182*hop
    if(kind===0){
      r.drum('1963b8',x,.175,0,1.817,.351)
      r.drum('43ddff',x,.391,0,1.644,.125)
      for(let i=0;i<8;i++)this.gleam(x+1.38*cos(i*TAU/8+q),.541,.96*sin(i*TAU/8+q),.123,sun)
    }else if(kind===1){
      this.cloud(-1.5,.238+.152*b,-.178,1.526,'ffdee3')
      for(const a of sides)this.balloon(-1.53+a*2.033,2.712+.384*b*a,-1.861,.572,a>0?mint:gold,a*.221)
    }else{
      r.box('ffb328',x,.267,0,3.065,.554,1.906)
      r.box('f72b61',x,.26,0,.42,.576,1.928)
      r.box('ff7f32',x,.556,-.039,3.339,.245,2.12)
    }
    this.bot(1.902+.164*b,.033,.061,.961,{yaw:-.361,tilt:.144*sin(3*q),arms:.215+hop,
      left:.876*pop,look:-1,ears:.419*hop,wow:hop>.46,happy:t>4.143&&t<5.337,jump:hop*.328})
    if(prop&&r.souvenir(prop,x,y-hop*.055,.212,scale*(.818+.182*pop),-.087+.071*b,.365*sin(q*2),.081*b-.161*hop)){
      this.sparkle(x,y,.901,2.133,loop(t,3))
      this.puff(x,.687,.481,1.653,(t-.617)/.819)
      this.confetti(x,1.671,-.873,1.394,(t-.731)/1.266,11)
    }else this.star(x,2.4,0,1.376,b*.174,true)
  }
}
module.exports=Object.assign(Scene,{loop,wave,rows,apples,balloons})
