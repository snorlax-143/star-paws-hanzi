const Props=require('./props')
const {cream,milk,navy,steel,sun,gold,red,blue,aqua,mint,pink,rose,leaf,sides,palette}=require('../toys')
const {TAU,halfPi,ramp,clamp,arc,pulse,lerp}=require('../diorama')
const {chapters}=require('./route')
const {sin,cos,abs,min,max,PI,floor}=Math
const skies=[
  ['2ea7f0','81dcff','ffe7c4','ffd58e','f59252','c75c35'],
  ['3ce1f5','159cdd','0649a1','ffdc96','e49e65','3e7da9'],
  ['ffa533','ffe798','c3ffed','ffc269','8dc943','2f9d75'],
  ['706cec','fcadab','ffdc93','8b99c6','52649c','303e6f'],
  ['2c1b79','4454c5','f176de','8374d4','584ab9','202861'],
  ['242574','0b79c0','48d3e6','6d94d6','3362b7','253274']
]
const gradient=i=>{
  const p=skies[i]
  return 'linear-gradient(180deg,#'+p[0]+' 0%,#'+p[1]+' 40%,#'+p[2]+' 73%,#'+p[5]+' 100%)'
}
const wrap=(a,n)=>a-n*floor(a/n)
class Landscape extends Props{
  hills(i,x){
    const {r,theme}=this
    if(theme===3){
      const h=4+2.2*cos(i*7.25)
      r.box('9284bc',x,h*.5-1,-10.42,3.251,h,2.283)
      r.box('e2acc3',x-.5,h-1,-10.42,1.823,.53,2.113)
      for(let k=0;k<5;k++)r.box('ffdd94',x-1.2+k*.485,h-1.89,-9.245,.281,.628,.041)
    }else{
      const sea=theme===1,wood=theme===2
      const sets=sea?['0479b5','0087b6','1883b8']:wood?['79cc8c','64c4ac','93d389']:['58cbc6','7dddbb','50bfca']
      const h=3.7+1.86*sin(7.846*i)
      r.ball(sets[wrap(i,3)],x,-2.075,-10.259,3.367,h+1.646,2.306,0,0,0,-.36)
      if(sea)return
      r.ball(wood?'cdf18d':'abe4bd',x+1.635,-2.739,-8.337,4.246,3.993,1.866)
      if(wrap(i,3)===0)for(let k=0;k<3;k++)r.ball('b1ead4',x-.69+k*.484,h-1.285+sin(k)*.192,-8.996,.134,.298,.12)
    }
  }
  scenery(){
    const {r,g,t,theme}=this
    const sea=theme===1,space=theme>=4,factory=theme===3
    const shift=g.x
    if(space){
      for(let i=0;i<49;i++){
        const x=wrap(i*5.339-shift*.227,31)-15.5
        const y=wrap(i*3.843,10.5)-2.917
        const s=.043+(.062+.025*sin(i+t*1.492))*(1+sin(i*35.75))
        if(i%6)this.r.ball(i%4?'e2edff':'fff7b2',x,y,-12.4,s*.391,s*.391,s*.39,0,0,0,-1)
        else this.gleam(x,y,-12.44,s*1.373,'f7ffff')
      }
      for(let i=0;i<3;i++){
        const x=wrap(5+i*12-shift*.313,36)-17
        r.group(x,4.173+1.17*cos(i*10.7),-9.962,0,-.12,.271*sin(i*4.5+1),.991+.629*sin(i*2.1),()=>{
          r.ball(['fc85a7','ffb697','849ff8'][i],0,0,0,1.317)
          r.mesh('hoop',['fff1c0','ffce97','a7f4ff'][i],0,0,0,2.391,.775,2.391,.253)
          r.ball('fff8dd',-.535,.714,.96,.25,.128,.121,0,0,.392,-.5)
        })
      }
      for(let j=0;j<7;j++){
        const x=wrap(j*4.02-shift*.49,28)-14
        this.cloud(x,-1.15+.38*sin(j*7),-6.748,2.22,j%2?'a89cea':'768bdb')
      }
    }else{
      if(!sea){
        for(let i=0;i<5;i++){
          const x=wrap(i*6.3+2-shift*.201-t*.05,31)-15.5
          this.cloud(x,4.68+.956*sin(i*7.853),-11.725,1.202+.422*sin(i*8.247),factory?'ffdac9':'fffcf1')
        }
      }else{
        for(let k=0;k<17;k++){
          const y=wrap(k*2.783+t*.569,8)-1.346
          const x=wrap(k*6.846-shift*.534+.176*sin(t*3.27+k),24)-12
          this.bubble(x,y,-4.5,.047+.072*(1+sin(k*4.418)))
        }
        for(let i=0;i<3;i++){
          const x=wrap(i*9-shift*.481+t*1.1,26)-13
          this.fish(x,3.153+sin(t*1.6+i*4.11)*.46+i*.678,-6.65,.497+sin(i*7)*.083,i%2?'ff9738':'ffcd4c',.115,true,i)
        }
      }
      for(let i=-4;i<=4;i++){
        const step=factory?3.469:4.143,d=shift*.283
        this.hills(i+floor(d/step),i*step-wrap(d,step))
      }
      r.box(sea?'378fc0':factory?'8483ac':'8bcf59',0,-.68,-5.174,25,.886,8.32)
      for(let j=-2;j<=2;j++){
        const step=5.751,d=shift*.634,x=j*step-wrap(d,step)-.758,i=j+floor(d/step)
        if(abs(x)>11.516)continue
        const s=.84+.179*cos(i*46.185)
        if(sea){
          this.coral(x,-.37,-5.673,s*1.73,wrap(i,2)?'51dfae':'7f83e5')
          r.ball('2c92a9',x+.58,-.587,-4.976,1.931,1.243,1.1)
        }else if(factory){
          r.drum('645993',x,.948,-5.932,.434,2.423)
          r.drum('afa7db',x,2.14,-5.932,.561,.263)
          r.drum('ffaf78',x,1.573,-5.932,.446,.209)
          for(let k=0;k<3;k++){
            const u=(t*.423+k/3)%1
            const q=.665*arc(u)
            r.ball('ffdac9',x-u*.49,2.43+u*2.54,-6.04,q,q*.91,q)
          }
          this.gear(x+1.22,1.008,-5.594,1.397*s,'9b98ce',t*.459)
          r.box('615e99',x,-.641,-4.851,5.86,1.825,.93)
        }else{
          if(theme===0&&wrap(i,2)===0){
            const h=3.067*s
            r.rod('ffeba8',[x,-.05,-5.385],[x,h,-5.385],.149)
            this.cookie(x,h,-5.33,s,.156*sin(t+i),'ffca76')
          }else if(theme===2&&wrap(i,2)){
            this.flower(x,-.69,-5.237,2.062*s,wrap(i,3)?'ff997a':'fff4ce',1,false,.142*sin(i+t))
          }else this.tree(x,-.675,-5.372,.814*s,theme===0?'a9db3b':'63d158',.022*sin(i+t))
          for(let k=0;k<3;k++)r.ball(k%2?'7dd831':'5fc53e',x+1.054+k*1.187,-.388,-3.986,1.59,.97+.346*sin(i*6.2+k*4.01),1.218)
        }
      }
    }
  }
  plank(left,right,main,trim,deep){
    const r=this.r
    if(right-left<.061)return
    const x=(left+right)*.5,w=right-left
    r.box(deep,x,-3.694,.016,w,6.821,3.464,0,0,0,.14,'tile')
    r.box(trim,x,-.409,0,w,.617,3.695,0,0,0,.29,'tile')
    r.box(main,x,-.104,0,w,.207,3.728,0,0,0,.09,'tile')
    for(const a of sides)r.box(this.theme>=4?'8deaff':'fff0be',x,-.206,a*1.86,w,.106,.059,0,0,0,-.56)
  }
  track(){
    const {r,g,theme}=this
    const [,,,main,trim,deep]=skies[theme]
    const gap=g.items.find(o=>o.name==='ramp'&&abs(o.x-g.x+this.hx)<14)
    const start=gap?gap.x-g.x+this.hx+.622:99
    const end=start+4.97
    if(gap){
      this.plank(-14,start,main,trim,deep)
      this.plank(end,14,main,trim,deep)
      for(let k=0;k<5;k++)this.star(start+.36+k*1.082,-.454+.207*sin(k+this.t*3),-.09,.175,.1,false,'ffed73')
    }else this.plank(-13,13,main,trim,deep)
    for(let i=-8;i<=8;i++){
      const step=1.57,x=i*step-wrap(g.x,step)
      if(x>start-.41&&x<end+.41)continue
      const n=wrap(i+floor(g.x/step),2)
      if(theme===1)r.ball('ffe5b1',x,.018,-1.43,.351,.081,.188)
      else{
        r.box(n?milk:theme>=4?'80f1fb':theme===3?'ff9841':'ff7254',x,.019,-1.695,1.563,.137,.354,0,0,0,.24,'tile')
        r.box('fff4d6',x,.009,1.395,.816,.024,.097)
      }
      if(theme<3){
        r.box(theme===0?'ffb85d':theme===1?'ffc07b':'ceec6a',x,-.446,1.855,1.441,.311,.052,0,0,0,.11)
        r.drum(theme===0?'c6673c':theme===1?'db9461':'57a447',x,-.92,1.771,.122,.088,halfPi)
      }else{
        r.box(n?'75dffa':'ffe68c',x,-.474,1.863,.625,.117,.066,0,0,0,-.8)
        for(let j=0;j<3;j++)r.box('43508b',x-.38+j*.357,-.989,1.752,.145,.388,.113,0,0,-.294)
      }
    }
  }
}

// Stars and paws float on the line the car can actually reach. The camera
// glides forward on a jump and pulls in to greet the rescued friend.
class RideScene extends Landscape{
  whale(x,y,z,s,happy){
    const {r,t}=this
    r.group(x,y,z,.03,-.193,.067*sin(t*3),s,()=>{
      for(const a of sides){
        r.mesh('leaf','4bbdfd',1.725,.641+a*.133,-.195,.671,.29,.197,0,.184,.752*a+sin(t*6)*.16)
        r.ball('29afef',-.337,-.244,.778*a,.56,.226,.517,0,0,-.484+.29*sin(t*5))
      }
      r.ball('268aff',0,0,0,1.613,.978,1.113,0,0,0,.53)
      r.ball('71deff',-.175,.093,0,1.416,.998,1.097,0,0,0,.45)
      r.ball(cream,-.193,-.281,.032,1.401,.708,1.059)
      r.box(navy,-.337,.119,.956,1.53,.727,.37,0,-.207,0,.59,'pillow')
      r.group(-.349,.147,1.146,0,-.211,0,1,()=>{
        for(const a of sides){
          r.ball('69fffb',a*.344,0,0,.096,happy?.142:.029,.028,0,0,0,-1)
          r.ball('fa6998',a*.504,-.097,.017,.092,.034,.022)
        }
        this.mouth(0,-.096,.023,.386,happy?.686:0)
      })
      this.star(.942,.223,.903,.317,.117)
      for(let k=0;k<3;k++)r.ball('c2fbff',.811+k*.142,.527-.127*k,.68,.051)
      if(happy){
        for(let i=0;i<8;i++){
          const u=(t*1.374+i/8)%1,a=i%2?1:-1
          this.drop(-.183+u*.872*a,.916+arc(u)*1.117,.035,.097+.037*sin(i*4),false)
        }
      }
    })
  }
  friend(){
    const {t,r,g,theme}=this,level=g.level%6
    const age=g.elapsed,u=ramp(.08,1.34,age),happy=g.end>=0
    const dx=g.finish-g.x
    const x=this.hx+dx+3.54-.26*u
    if(x>13.94)return
    const bob=.169*sin(t*3),bounce=happy?.154+.344*abs(sin(age*6.73)):0
    const props={yaw:-.22,look:-.4,ears:happy?.24:.038,wag:1,arms:.9*u,flap:.77*sin(t*8),tilt:.092*sin(t*4),jump:bounce,open:u}
    if(level<4){
      let y=.249
      if(level===1){
        y+=(1-u)*(1.415+.211*sin(t*2.86))
        if(age<.44)this.bubble(x,y+1.14,.11,1.614+age*.962)
      }else if(level===2){
        y+=.379+u*(.893+bob)
        for(const a of sides)r.rod('814629',[x+a*.824,y,0],[x+a*.863,y+2.486,0],.034)
        r.mesh('pot','e39441',x,y-.117,0,1.022,.429,.776)
        r.mesh('ring','f2b854',x,y+.207,0,1.09,.79,.841)
        this.balloon(x,y+2.839+u*.471,-.328,1.14+u*.583,rose,.059*sin(t*4))
      }else if(level===3){
        r.rod(steel,[x+.716,0,-.776],[x+.711,2.628,-.779],.136)
        this.roller(x+.717,2.689,-.658,.963,-t*.092-age*7.22,pink)
      }else{
        r.mesh('pot','e39943',x,.407,-.923,1.172,.772,.78)
        r.box('fff2ba',x,.289,-.061,2.092,.377,.266)
      }
      if(level===3)this.bird(x,y,.036,1.123,props)
      else this.pet(chapters[level].kind,x,y,0,level===2?.618:.762,props)
    }else if(level===4){
      const w=this.blink
      if(!happy)this.blink=0
      this.star(x,1.851+bob+bounce,.078,1.421,sin(t*3)*.21,true,sun)
      this.blink=w
      this.sparkle(x,1.872,.633,1.684,(t*.74)%1)
    }else this.whale(x,1.569+bob+bounce,.038,1.126,happy)
    if(!happy){
      r.mesh('heart','ff4977',x,level===2?4.61:3.841+bob,.542,.435,.421,.148,0,.234,-.097)
    }else{
      this.confetti(x,1.682,.254,1.323,age/2.153,27)
      for(const a of sides){
        this.confetti(x+2.41*a,.912,.286,1.642,(age-.461)/2.284,18)
        r.mesh('heart',pink,x+.917*a,3.071+bob+.799*u,.541,.365,.329,.136,0,.206,a*.268)
      }
    }
  }
  coins(){
    const {r,g,t}=this
    for(const o of g.stars){
      const x=this.hx+o.x-g.x
      if(o.gone||x< -12.34||x>12.34)continue
      const q=t*3.42+o.x,y=o.y+.094*sin(q)
      if(o.kind==='paw'){
        r.group(x,y,.368,0,.369*sin(q),.11*sin(q),1,()=>{
          r.drum('e97714',0,0,0,.556,.216,halfPi)
          r.drum(sun,0,0,.105,.511,.104,halfPi)
          r.drum('fff7b9',0,0,.166,.432,.088,halfPi)
          this.paw(0,.033,.215,.724,'ed760b')
        })
        this.sparkle(x,y,.49,.702,(t*1.368)%1,6)
      }else{
        this.star(x,y,.596,.298,.191*sin(q),false,'ffbf14',.604*sin(t*5+o.x))
        this.gleam(x-.028,y+.068,.716,.109,'fffbc4')
      }
    }
  }
  particles(){
    const {g,t,r}=this
    if(g.active&&g.speed>.45){
      const rainbow=g.charge>0||g.boost>0
      if(rainbow)for(let j=0;j<4;j++){
        const color=['ff5070','ffe451','66faad','53e2ff'][j]
        const w=2.34-j*.271+.164*sin(j+t*16)
        r.ball(color,this.hx-g.size-.5*w,g.y+.349+j*.177,-.284,w*.584,.106,.107,0,0,-.027,-.676)
      }
      if(g.mode!==1&&g.y<.2)for(let j=0;j<(r.compact?3:5);j++){
        const u=(t*1.783+j*.381)%1
        r.ball('fff1ca',this.hx-1.212*g.size-u*1.471,.185+u*u*.442,.227+.244*sin(j*5),.18*arc(u))
      }
    }
    for(const b of g.fx){
      const x=this.hx+b.x-g.x,u=(t-b.start)/b.duration
      if(x< -10||x>10)continue
      const {kind,y,color}=b
      if(kind==='land'||kind==='poof')this.puff(x,y,.576,kind==='land'?1.629:1.01,u,color)
      else if(kind==='rainbow'){
        this.sparkle(x,y,1.291,1.671,u)
        this.confetti(x,y-.324,1.064,.738,u,12)
      }else if(kind==='spark')this.sparkle(x,y,.824,.71,u,5)
      else{
        for(let i=0;i<11;i++){
          const a=2.397*i,rad=u*(1.476+.934*(i%4)),s=(1-u*.666)*(.111+.047*(i%4))
          const px=x+cos(a)*rad,py=y+u*(3.517+2.187*sin(a))-u*u*5.167,pz=.884+cos(i*9.84)*u
          if(py<.11)continue
          if(kind==='crumb'){
            r.box(i%3?'ffc568':'a85626',px,py,pz,s*1.813,s*1.43,s,u*6,i,u*10)
          }else if(kind==='popcorn'){
            r.ball('fff6c9',px,py,pz,s)
            r.ball('ffda6b',px+.102,py+.078,pz,s*.815)
          }else if(kind==='bubble')this.bubble(px,py,pz,s)
          else if(kind==='leaf')r.mesh('leaf',i%2?'95da30':pink,px,py,pz,s,s*.629,s*.361,u*4,i,u*10)
          else this.star(px,py,pz,s,t*4+i,false,i%2?sun:milk)
        }
      }
    }
  }
  paint(g,talking=false,calm=false){
    const r=this.r
    this.g=g
    this.calm=!!calm
    this.tick(g.t,Number(talking))
    this.theme=chapters[g.level].theme??(g.level===5?5:g.mode)
    this.hx=lerp(-3.489,-1.587,ramp(-3,2.135,g.x-g.finish+g.elapsed))
    const near=ramp(.147,1.562,g.elapsed)
    const aspect=r.canvas.width/r.canvas.height
    // Lead the top of an airborne vehicle. This keeps even a giant
    // somersault below the HUD without pushing the track under the keys.
    const rise=min(3.58,g.y+max(0,g.vy*.162-.195))
    const target=max(g.mode===6?9.77:8.23,13.56/aspect,1.647*(rise+3.028*g.size))
    const dt=max(0,min(.22,g.t-(this.frame??g.t)))
    this.frame=g.t
    this.zoom=this.zoom==null?target:lerp(this.zoom,target,1-Math.exp(-dt*(target>this.zoom?15.7:5.6)))
    const height=calm?max(11.94,13.56/aspect):this.zoom*(1-.073*near)
    const pitch=.138,focus=height*.192+(calm?.426:.157*g.y+.064*(g.size-1))
    const bg=gradient(this.theme)
    if(this.sky!==bg){this.sky=bg;r.canvas.style.background=bg}
    r.begin(height,focus,.041,pitch)
    this.scenery()
    this.track()
    for(const part of g.sections.slice(1)){
      const x=this.hx+part.at-g.x
      if(abs(x)<13.61)this.portal(x,part.mode)
    }
    for(const o of g.items){
      const x=this.hx+o.x-g.x
      if(abs(x)<13.61)this.prop(o,x)
    }
    this.coins()
    this.rover(this.hx)
    this.friend()
    this.particles()
    if(g.portal>0)this.sparkle(this.hx,g.y+1.443,.843,1.991,ramp(0,.87,g.t-g.portal))
    if(g.age>=0&&g.age<1.194&&!calm){
      const u=g.age/1.194
      const above=g.y+g.size*3.37+.344*arc(u),limit=focus+.274*height
      const flank=above>limit
      const y=flank?min(limit,g.y+g.size*1.85):above
      const k=.77+.32*ramp(0,.132,u)-.975*ramp(.76,1,u)
      r.group(this.hx+(flank?g.size*1.83+1.099:.16),y,.935,0,.053,.048*sin(u*6.8),k,()=>{
        this.sign(g.powerSet.words[g.side],0,0,0,1.871,.912,g.powerSet.colors[g.side],g.glyph)
      })
    }
    r.end()
  }
}
module.exports={RideScene,gradient}
