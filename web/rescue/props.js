const {obstacle}=require('./rigs')
const Rover=require('./rover')
const {cream,milk,navy,steel,sun,gold,red,blue,aqua,mint,pink,rose,leaf,sides,palette}=require('../toys')
const {TAU,halfPi,ramp,clamp,arc,pulse,lerp}=require('../diorama')
const {tags,chapters}=require('./route')
const {sin,cos,abs,min,max,PI}=Math
const cocoa='ab5227',honey='ffad42',wood='d77c40'
class Props extends Rover{
  roller(x,y,z,s,angle,color=blue){
    const r=this.r
    r.group(x,y,z,-.08,-.31,angle,s,()=>{
      r.mesh('hoop',color,0,0,0,1.29,1.08,1.29,halfPi)
      for(let i=0;i<4;i++){
        r.group(0,0,0,0,0,halfPi*i,1,()=>{
          r.ball(i%2?color:milk,.214,.689,0,.364,.552,.146,.36,0,.21,.44)
        })
      }
      r.drum('fff6cd',0,0,.196,.35,.23,halfPi)
      r.drum(gold,0,0,.359,.237,.184,halfPi)
      this.star(0,0,.46,.187)
    })
  }
  cookie(x,y,z,s,rot=0,color=honey,face=false){
    const r=this.r
    r.group(x,y,z,face?0:-.096,face?0:.29,rot,s,()=>{
      r.drum(cocoa,0,0,-.031,1,.416,halfPi)
      r.drum(color,0,0,.1,.991,.29,halfPi)
      for(let i=0;i<9;i++){
        const a=i*TAU/9
        r.ball('a44d26',.776*cos(a),.776*sin(a),.25,.095,.103,.057)
      }
      if(!face)for(let i=0;i<4;i++)r.ball('bc642c',.36*sin(i*halfPi),.36*cos(i*halfPi),.24,.052,.081,.032)
    })
  }
  biscuit(p){
    const {r,t}=this
    // A low stack is just short enough for a little car to vault.
    for(let j=0;j<3;j++){
      const dy=j*.689
      const c=j===1?'ffcc73':'f9a13e'
      r.group(.02+sin(j*10)*.06,.364+dy,0,0,-.08+.17*j,.033*sin(j*6.9),1,()=>{
        r.box('ad5431',0,0,0,1.42,.598,2.51)
        r.box('ffe4ac',0,.126,0,1.43,.191,2.537)
        r.box(c,.019,.236,0,1.53,.246,2.572)
        r.box(c,0,-.169,0,1.478,.318,2.582)
        for(const a of sides){
          for(let i=0;i<4;i++)r.ball(cocoa,.732*a,-.131,-.88+i*.607,.06,.07,.098)
          r.ball('ab4824',a*.489,-.134,1.283,.116,.079,.061)
        }
      })
    }
    r.group(-.123,2.576+.067*sin(t*3),.188,0,-.34,.141*sin(t*3)+p*.32,1,()=>{
      this.cookie(0,0,0,.843,0,'ffc155',true)
      this.smile(.04,.256,.718,.21+p*.67)
    })
    this.sign('饼干',0,1.064,1.46,1.427,.78,'c66126')
  }
  arch(){
    const {r,t}=this
    {
      const z=-1.112
      r.box('139c9b',0,1.21,z,2.172,2.582,.401)
      r.box('63dfba',0,1.29,z+.013,1.976,2.52,.448)
      r.box(cream,0,.28,z,2.176,.53,.498)
      r.box('ed7056',0,2.613,z,2.52,.555,.604)
      for(let k=0;k<3;k++)r.box('ffefaf',0,.779+k*.507,z+.255,1.73,.235,.063,0,0,.05)
    }
    for(const a of sides){
      r.box('0d938f',a*.997,1.196,1.247,.19,2.42,.258)
      for(let k=0;k<3;k++)r.box(cream,a*.997,.29+.798*k,1.255,.204,.416,.278)
    }
    r.box('ff9671',0,2.656,0,2.444,.496,2.836)
    r.box('fff0b0',0,2.965,0,2.624,.32,2.967)
    for(let i=0;i<7;i++)r.ball(i%2?'ffe0a0':'ff7963',-1.157+i*.381,3.12,1.296,.232,.207,.259)
    for(const a of sides)r.ball('fc7e64',a*.62,3.665,0,.328,.519,.34,-.36,0,-a*.63)
    r.ball('ffc157',0,3.432,0,1.074,.642,1.09)
    this.smile(3.524,1.041,.712,.339+.138*sin(t*3))
    this.sign('小洞',0,2.535,1.604,1.794,.873,'038d83','小')
  }
  coral(x,y,z,s,c){
    const r=this.r
    r.group(x,y,z,0,0,0,s,()=>{
      r.rod(c,[0,0,0],[.016,1.663,0],.162)
      r.ball('ffa29a',.022,1.704,0,.192)
      for(const a of sides){
        const h=a>0?.811:.514
        r.rod(c,[0,h,0],[a*.511,h+.246,.039],.155)
        r.rod(c,[a*.511,h+.246,.039],[a*.54,h+.759,.03],.149)
        r.ball('ffa29a',a*.54,h+.768,.032,.164)
      }
    })
  }
  jelly(x,y,z,s){
    const {r,t}=this
    r.group(x,y,z,0,-.19,.115*sin(t*3.18),s,()=>{
      for(let i=0;i<7;i++){
        const u=i/6,a=u*2-1,h=1.13+.209*sin(i*7.4+t*3)
        const curve=.105*sin(t*5+i*.85)
        r.rope(i%2?'f9a0ee':'a271e4',[[a,-.14,0],[a+curve,-h*.46,.1],[a-curve,-h*.77,0],[a+curve,-h,.13]],.11)
        r.ball('ffb8d7',a+curve,-h,.13,.142)
      }
      r.ball('df78ee',0,.241,0,1.358,1.071,.91,0,0,0,.6)
      r.ball('ff96cc',0,-.085,0,1.472,.42,.978,0,0,0,.62)
      r.ball('ffd3fd',-.556,.94,.538,.338,.168,.125,0,.19,.597)
      this.smile(.33,.911,.938,.16)
    })
  }
  maize(u){
    const r=this.r
    r.group(0,.17,-u*.84,0,.13,.11*sin(this.t*3),1,()=>{
      if(!u){
        r.ball('ff9f15',0,1.124,0,.721,1.282,.68)
        for(let row=0;row<6;row++){
          const h=row*.344+.391,rad=.631*max(.61,1-.211*(row-2.2)**2/3)
          for(let i=0;i<7;i++){
            const a=i*.51-1.478
            r.box((row+i)%3?'ffd537':'ffb421',rad*sin(a),h,rad*cos(a),.292,.304,.211,0,a,0,.31,'pillow')
          }
        }
        this.smile(1.393,.738,.821,.58)
      }else{
        r.rod(leaf,[0,0,-.541],[0,3.44*u,-.541],.111)
        r.group(-.24,2.013*u,-.47,-.073,.299,.412,.683*u,()=>this.maize(0))
        for(const a of sides)r.mesh('leaf','79cf4c',a*.531*u,1.648*u,-.51,.71*u,.249,.171,0,0,.42*a)
      }
      for(const a of sides)r.mesh('leaf',a>0?leaf:'89dc37',a*.621,.692,.165,0.96,.352,.174,0,0,.854*a)
    })
  }
  popcorn(age){
    const r=this.r
    const k=.28+.72*ramp(0,.214,age)
    const height=1.712+1.886*arc(age/.86)+.817*pulse(.86,1.53,age)-2*ramp(1.441,2.31,age)
    r.group(1.487*age,height,-1.21*ramp(.49,.95,age),0,-.237,.46*sin(age*9.16),k,()=>{
      for(let i=0;i<6;i++){
        const a=i*TAU/6
        r.ball(i%2?'fff9de':'ffed9f',.572*sin(a),.516*cos(a),.069,.485,.439,.421)
      }
      r.ball('fff4b8',0,.023,.211,.667,.61,.536)
      this.smile(.112,.729,.632,.69)
    })
  }
  mill(u){
    const {r,t}=this
    r.box('a95831',0,1.176,-.516,.491,2.671,.5)
    r.group(0,1.72,-.093,-.06,-.262,-.27-this.nowSpin,1,()=>{
      for(let i=0;i<8;i++)r.group(0,0,0,0,0,i*TAU/8,1,()=>{
        r.box('d17438',0,.729,0,.168,1.514,.226)
        r.box(i%2?blue:aqua,0,1.477,.02,.623,.26,.709)
      })
      r.mesh('ring','f79a42',0,0,.047,1.373,.653,1.373,halfPi)
      r.drum('f58926',0,0,.16,.514,.28,halfPi)
      this.drop(0,.034,.317,.341,false)
    })
    if(u>.46){
      for(let i=0;i<8;i++){
        const a=(t*1.82+i/8)%1
        this.bubble(.847+a*1.583,2.33+sin(a*PI)-a*1.682,.072,.092+.103*sin(a*PI))
      }
    }
  }
  socket(name,age){
    const {g,r,t}=this
    const u=ramp(0,.55,age)
    const kind=name==='socket'?'gear':'battery',color=u>.71?mint:blue
    r.box(steel,0,.311,-.239,2.464,.63,1.63)
    r.box('294668',0,1.493,-.31,2.284,2.471,1.051)
    r.box(color,0,1.541,-.201,2.14,2.337,1.08)
    r.drum(navy,0,1.55,.367,.942,.268,halfPi)
    r.drum('38547d',0,1.549,.51,.781,.167,halfPi)
    if(age<0){
      for(let k=0;k<8;k++){
        const a=TAU*k/8
        r.ball('fffbc7',.827*sin(a),1.548+.827*cos(a),.64,.063+.016*sin(t*4+k))
      }
      r.label(tags[name],0,1.543,.618,1.32,.737,'c6fbff')
    }else this.part(kind,-(g.x<g.finish?3.668:0)*(1-u),1.55+arc(u)*1.484,.763,.601+.205*u,kind==='gear'?(age+u)*4:.161*sin(t*4)*(1-u))
    for(const a of sides)r.ball(u>.64?'ebff66':'ffda23',a*.762,.552,.354,.124,.123,.082)
    r.rod(steel,[0,2.56,-.49],[0,3.11,-.488],.139)
    this.roller(0,3.135,-.35,.729,-.1*t-5*max(0,age),pink)
  }
  snoozer(age,p){
    const {r,t}=this,w=this.blink
    r.ball('de8045',0,.32,0,1.526,.432,.946)
    r.mesh('ring','ffae44',0,.526,0,1.469,.872,.931)
    this.blink=p>.34?w:.11
    this.bird(0,.47+p*.36,.125,1+.025*sin(t*4),{roll:.084*sin(t*2)+p*.23,nod:.23,flap:p,open:p,sky:true})
    this.blink=w
    r.ball('e0ffff',.493,1.89,.968,.158+.124*sin(t*2))
    if(p<.29)this.note(.834,2.67+.14*sin(t*4),.1,.417,pink,.29)
    else this.star(.934,2.612+p*.391,0,.325,t)
    if(age<0)this.sign('慢行',0,.48,1.014,1.597,.764,'9152d9','慢')
  }
  prop(o,x){
    if(o.mode>=6&&o.name!=='+')return obstacle(this,o,x)
    const {r,t,g}=this
    const {name,amount}=o
    const age=o.done<0?-1:t-o.done
    const u=ramp(0,.51,age),p=o.play<0||age>=0?0:pulse(0,.557,t-o.play)
    const d=.051*sin(t*4)
    let back=0
    if(['bud','wheel','socket','charger','sneak','wind','fan','bell','sprout'].includes(o.result))back=-1.855*u
    r.group(x,0,back,0,0,-p*.072,1,()=>{
      switch(name){
        case '+':{
          const q=pulse(0,.38,age)
          r.box(navy,0,.027,0,1.65,.137,1.793)
          for(let k=0;k<3;k++)r.mesh('ring',steel,0,.058+(k+1)*(.045+.286*q),0,.397,.33,.388)
          r.box('fa4668',0,.206+.891*q,0,1.506,.237,1.722)
          r.box(sun,0,.235+.891*q,.886,.773,.146,.105)
          break
        }
        case 'biscuit':
          if(age<0)this.biscuit(p)
          else if(o.result==='biscuit'&&age<1.272){
            const u=age/1.272
            r.group(u*4.787,2.676+2.843*arc(u)-3.375*u,-1.044*u,0,-.364,-TAU*u,1-.514*u,()=>{
              this.cookie(0,0,0,.841,0,'ffbc54',true)
              this.smile(.032,.256,.704,.756)
            })
          }else if(o.result==='over')r.group(0,0,0,0,0,0,1,()=>this.biscuit(.9),1-.57*ramp(0,.225,age),1)
          break
        case 'arch':this.arch();break
        case 'bell':
          r.rod(wood,[0,.012,-.675],[0,3.34,-.71],.161)
          r.box(honey,.05,3.4,-.443,1.991,.325,.852)
          r.group(0,2.201+u+.31*sin(t*14)*pulse(0,1.34,age),0,0,0,p*.186+u*.344*sin(t*15),1,()=>{
            this.bell(0,0,0,1.835,'ffb020')
            this.smile(.031,1.024,.789,.451)
          })
          for(const a of sides)this.note(a*(1.087+u*.531),2.08+d+u*1.65,0,.336+u*.217,a>0?rose:blue,a*.173)
          break
        case 'fan':
        case 'wind':{
          const k=name==='fan'
          r.box(steel,0,.76,-.477,.376,1.613,.49)
          r.box(aqua,0,.192,-.381,1.841,.32,.957)
          this.roller(0,1.981,0,1.282,t*(k?6:-8),k?'18c3af':'6c78ef')
          for(let i=0;i<6;i++){
            const v=(i*.43+t*1.264)%1
            const a=1.518+sin(i*2.13)
            if(k)this.gleam(-.22+sin(i)*.86,2.21+v*2.32,.39,.149*arc(v),milk)
            else r.ball('d8feff',-.724-v*2.723,a,-.561,.522*arc(v),.062,.068,0,0,.043,-1)
          }
          if(age<0)this.sign(tags[name],0,.491,.631,1.848,.795,'268be1')
          break
        }
        case 'reef':
          for(let j=0;j<3;j++)this.coral((j-1)*.594,0,-.426+.61*j,[.895,1.09,.836][j],['e64c62','ff7065','ec557f'][j])
          r.ball('f9bd76',0,.16,0,1.197,.265,1.279)
          this.star(-.189,.506,1.193,.488,-.43,true)
          break
        case 'jelly':
          this.jelly(0,4.355+.12*sin(t*2.51)+p*.36,0,1.018)
          break
        case 'ice':
          if(u<1){
            const shrink=1-amount*.59-u*.41
            r.group(0,1.285*shrink,0,0,-.27,.064*sin(t*4),1,()=>{
              r.box('33b4f2',0,0,0,2.364,2.54,1.95,0,0,0,.62)
              r.box('97ebff',0,.796,.073,2.391,1.062,1.981,0,0,0,.54)
              r.box(milk,0,1.136,0,2.457,.591,2.077,0,0,0,.24,'pillow')
              for(const a of sides)r.ball('ddffff',a*.838,.11,.937,.096,.534,.072,0,0,-.428)
              this.smile(.043,1.003,1.057,.87*amount)
            },shrink,1)
          }
          r.ball('61c6ef',0,.03,0,1.27*amount,.097,1.377*amount)
          break
        case 'bud':
          this.flower(0,.135,0,1.831,pink,amount,true,-.12+.065*sin(t*3))
          if(u>.26)for(const a of sides)this.flower(a*1.159,.22,-.19,.853,a>0?sun:milk,u,false,a*.26)
          r.mesh('pot','f2973b',0,.287,0,.727,.425,.692)
          break
        case 'corn':
          if(o.result!=='popcorn')this.maize(u)
          else if(age<2.31)this.popcorn(age)
          break
        case 'wheel':
          this.nowSpin=age<0?amount*2:2+age*4
          this.mill(amount)
          break
        case 'gear':
        case 'battery':
          if(age<0){
            this.part(name,0,1.637+d,0,1.217,.268*sin(t*2.3))
            this.sign(tags[name],0,.467,.65,1.71,.776,'2394d1')
          }
          break
        case 'socket':case 'charger':this.socket(name,age);break
        case 'sneak':this.snoozer(age,p);break
        case 'ramp':
          r.box('6234ac',-.606,.212,0,1.846,.254,2.862,0,0,.356)
          r.box('fc5b79',-.622,.301,0,1.808,.127,2.946,0,0,.356)
          for(let k=0;k<3;k++)r.box(sun,-1.176+k*.55,.211+.2*k,0,.203,.062,2.44,0,0,.356)
          this.sign('起飞',.058,1.57,-1.494,1.879,.849,'f56632','飞',.192)
          r.rod(steel,[.054,0,-1.513],[.054,1.45,-1.513],.067)
          break
      }
    },1-.088*p,1)
  }
  portal(x,mode){
    const {r,t}=this,chapter=chapters[mode]
    for(const a of sides){
      r.rod(milk,[x+a*.91,0,-1.592],[x+a*.91,3.389,-1.59],.084)
      for(let j=0;j<4;j++)r.box(chapter.colors[+(a>0)],x+a*.917,j*.807+.369,-1.59,.214,.433,.212)
      const u=(t*.89+(a+1)*.29)%1
      this.gleam(x+1.441*a,u*3.826,-1.174,.202*arc(u),sun)
      this.sign(chapter.pair[+(a>0)],x+.631*a,3.663+.104*sin(t*3),-1.443,1.256,1.29,chapter.colors[+(a>0)])
    }
    r.mesh('ring',mint,x,.12,0,1.17,.653,1.491)
  }
}
module.exports=Props
