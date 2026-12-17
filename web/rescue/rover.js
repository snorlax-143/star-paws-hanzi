const {gear}=require('./rigs')
const World=require('../world')
const {cream,milk,navy,steel,sun,gold,red,blue,aqua,mint,pink,sides,palette}=require('../toys')
const {halfPi,TAU,ramp,clamp,pulse,arc,lerp}=require('../diorama')
const {min,max,abs,sin,cos,PI}=Math
const brass='ff9b1b',turquoise='05bdbb',midnight='1b3156'

// The five chassis share the same wheelbase, cockpit and pilot. All the
// attachments move in the local frame of the car, including during a flip.
class Rover extends World{
  paw(x,y,z,s,c=brass,rot=0){
    const r=this.r
    r.group(x,y,z,0,0,rot,s,()=>{
      r.ball(c,0,-.17,0,.38,.28,.085)
      for(const a of sides){
        r.ball(c,.212*a,-.28,0,.208,.199,.085)
        r.ball(c,.441*a,.131,0,.139,.19,.075,0,0,-a*.47)
        r.ball(c,.166*a,.328,0,.139,.192,.075,0,0,-a*.18)
      }
    })
  }
  gear(x,y,z,s,color,rot=0){
    const r=this.r
    r.group(x,y,z,0,0,rot,s,()=>{
      for(let i=0;i<8;i++){
        const a=TAU*i/8
        r.box(color,.754*sin(a),.754*cos(a),0,.325,.411,.294,0,0,-a)
      }
      r.drum(color,0,0,0,.783,.37,halfPi)
      r.drum('ffd75a',0,0,.19,.564,.068,halfPi)
      r.drum(navy,0,0,.223,.306,.095,halfPi)
      r.drum('74b1d1',0,0,.265,.214,.076,halfPi)
    })
  }
  part(kind,x,y,z,s,rot){
    const r=this.r
    if(kind==='gear')this.gear(x,y,z,s,brass,rot)
    else r.group(x,y,z,0,0,rot,s,()=>{
      r.box(midnight,0,0,0,1.13,1.65,.67)
      r.box('9af839',0,0,.04,.98,1.43,.66)
      r.box(steel,0,.881,0,.608,.213,.45)
      for(const i of [1,-1])r.mesh('cone',milk,-i*.083,i*.211,.397,.196,.39,.076,0,0,i===1?-.46:PI-.46)
    })
  }
  pilot(x,y,z,s){
    const {t,g}=this
    const surprise=pulse(0,.55,t-g.bonk)
    this.bot(x,y,z,s,{yaw:.51+.06*sin(t*4),tilt:-.043+.09*sin(t*3)+surprise*.22,nod:.04*sin(t*4),
      arms:g.active?.057+.13*sin(t*4):1.38+.5*sin(t*7),left:g.airborne?.86:.05,
      look:.35,wow:surprise>.16||g.airborne,happy:g.end>=0||g.charge>0,ears:.067*sin(t*6)+surprise*.53})
  }
  tires(){
    const {r,g}=this
    for(const a of sides){
      r.drum(steel,a*.972,.468,0,.14,1.54,halfPi)
      for(const k of sides){
        r.group(a*.972,.477,.63*k,0,k<0?PI:0,-g.spin,.705,()=>{
          r.drum('213255',0,0,0,.671,.546,halfPi)
          r.mesh('ring','354465',0,0,.22,.636,.48,.636,halfPi)
          if(k===-1)return
          r.drum(milk,0,0,.252,.472,.087,halfPi)
          r.drum('ffad1c',0,0,.317,.382,.108,halfPi)
          r.drum('f46826',0,0,.373,.234,.064,halfPi)
          this.star(0,0,.429,.226,.12,false,'fff9bd')
          if(!r.compact)for(let i=0;i<8;i++){
            const q=i*TAU/8
            r.box('394967',.626*sin(q),.626*cos(q),0,.156,.128,.503,0,0,-q)
          }
        })
      }
    }
  }
  sub(tint){
    const {r,t,g}=this
    const k=g.side?-1:1
    r.ball(brass,0,.963,.021,1.66,.77,.74)
    r.ball('ffdf42',0,1.064,0,1.615,.745,.765)
    r.box(cream,0,.645,.021,2.68,.544,1.337,0,0,0,.26,'pillow')
    r.ball('5bdeff',1.086,1.342,.07,.532,.391,.574,0,0,-.22,.62)
    r.drum(tint,-1.425,1.09,0,.419,.57,0,0,halfPi)
    r.group(-1.8,1.09,0,t*17,0,0,1,()=>{
      for(const a of sides)r.ball(red,0,a*.35,0,.098,.384,.192,0,0,0,.46)
      r.ball(milk,-.04,0,0,.16)
    })
    r.group(.785,1.06,.672,0,0,k*.49,.71,()=>{
      r.ball(tint,0,0,0,.55,.255,.178,0,0,0,.52)
      r.ball(milk,.216,0,.056,.27,.116,.142)
    })
    for(let i=0;i<6;i++){
      const u=(i*.35+t*.99)%1
      this.bubble(-1.77-u*1.75,.944+u*.96+sin(i*4)*.34,-.05,(1-u)*.122+.042)
    }
  }
  magnet(){
    const {r,t,g}=this,active=g.side===0
    const pull=g.inRange&&g.item&&['gear','battery'].includes(g.item.name)
    const arm=active?.52+.07*sin(t*6):.03
    r.group(-1.04,1.18,-.12,0,.04,arm,1,()=>{
      r.box(navy,0,.52,0,.285,1.29,.324)
      for(let i=0;i<3;i++)r.box(sun,0,.39+i*.236,.16,.273,.139,.076)
      r.drum(brass,0,1.18,0,.293,.431,halfPi)
      r.group(0,1.22,.037,0,0,-arm+.087*sin(t*7.3),1,()=>{
        r.drum(midnight,0,0,0,.61,.184,halfPi)
        r.drum(active?'fff68a':'72a5d4',0,0,.112,.55,.111,halfPi)
        r.box(active?red:steel,0,.198,.18,.665,.264,.183)
        for(const a of sides){
          r.box(active?red:steel,a*.27,-.01,.18,.211,.545,.183)
          r.box(milk,a*.27,-.21,.185,.213,.192,.195)
        }
      })
    })
    if(g.cargo){
      const prev=g.items[g.index-1],u=ramp(0,.61,t-prev.done)
      this.part(g.cargo,lerp(prev.x-g.x,-1.59,u),lerp(1.55,active?1.645:.952,u)+arc(u)*2.1+sin(t*8)*.043,.67,lerp(.88,.532,u),u*TAU+.066*sin(t*4))
    }
    if(active&&pull&&!g.cargo){
      for(let j=0;j<6;j++){
        const u=(j/6+t*1.33)%1
        this.gleam(lerp(g.remaining,-1.235,u),1.394+sin(u*PI)*1.64+.16*sin(u*9),.14,.088+.019*sin(u*23),sun)
      }
    }
  }
  stream(tint){
    const {r,g,t}=this,fire=g.side===1,casting=g.active&&(g.inRange||g.age<.86&&g.t-(g.items[g.index-1]?.done??-2)>.27)
    const k=fire?'f63327':'008fee'
    r.drum(milk,.8,1.348,0,.35,.365)
    r.group(.91,1.641,0,0,0,.21+.032*cos(t*7),1,()=>{
      r.drum(k,.345,0,0,.239,.88,0,0,halfPi)
      r.drum('fff9cc',.545,0,0,.26,.128,0,0,halfPi)
      r.drum(midnight,.827,0,0,.329,.212,0,0,halfPi)
      r.drum(fire?'ff9e00':'71efff',.942,0,0,.244,.052,0,0,halfPi)
    })
    r.box(tint,-1.033,1.453,0,.69,1.32,1.07,0,0,0,.383,'pillow')
    r.drum(milk,-1.033,2.076,0,.304,.129)
    if(fire)this.fire(-1.057,1.418,.557,.37,false)
    else this.drop(-1.057,1.52,.554,.37,false)
    if(!casting)return
    const d=min(6.54,g.remaining),v=g.y
    for(let j=0;j<18;j++){
      const u=(t*2.02+j/18)%1,q=PI*u,a=t*16+j*2.4
      const x=lerp(1.84,d-.15,u),y=lerp(1.81,1.18-v,u)+sin(q)*(.55+.374*(d/6))+.11*sin(a)*u
      const s=.105+.078*u+.066*sin(a*4.4)*u
      r.ball(fire?['ff5419','ffac0a','ffeb45'][j%3]:['5ffbff','2ebffa','beeaff'][j%3],x,y,.183+.155*cos(a),s*1.48,s,s,0,0,.19,.46)
    }
  }
  turbo(tint){
    const {t,r,g}=this
    const speed=g.throttle
    r.group(-1.06,1.35,.081,0,0,-.27*speed,1,()=>{
      r.box(tint,.027,.262,0,.227,.704,.58)
      r.box(milk,-.145,.593,0,.619,.153,1.393)
      r.box(tint,-.145,.675,0,.585,.146,1.394)
      r.drum(midnight,-.317,-.223,.11,.341,.684,0,0,halfPi)
      r.drum(brass,-.651,-.223,.11,.312,.192,0,0,halfPi)
      const p=.06+(.75+.1*sin(t*48))*speed
      r.ball('ff6228',-.69-p*.8,-.223,.117,p,.225,.223)
      r.ball(sun,-.683-p*.51,-.223,.195,p*.81,.148,.168)
    })
    r.box(tint,.95,1.21,0,1.135,.393,1.21,0,0,-.16,.366,'pillow')
  }
  carShell(tint){
    const {r,g}=this
    r.box(midnight,.019,.606,0,2.823,.345,1.363)
    r.box('f88219',-.022,.961,0,2.776,.819,1.448,0,0,0,.36,'pillow')
    r.box('ffcc22',-.023,1.102,.004,2.887,.665,1.481,0,0,0,.42,'pillow')
    r.box(cream,-.051,1.211,.013,2.866,.116,1.522)
    r.box(tint,1.39,.907,0,.358,.496,1.342,0,0,0,.37,'pillow')
    r.box(cream,1.512,.618,.001,.292,.214,1.414)
    r.box('ffffff',-.997,1.272,.014,.347,.328,1.361)
    for(const a of sides){
      r.drum(milk,1.585,.959,a*.423,.17,.1,0,0,halfPi)
      r.drum('ffe988',1.651,.96,a*.423,.124,.061,0,0,halfPi,-1)
      r.box(red,-1.373,.845,a*.48,.22,.248,.29)
    }
    r.ball('67e9ff',.5,1.45,0,.273,.356,.609,0,0,.21,.49)
    if(g.mode===0){
      const scoop=g.side?.31:0
      for(const a of sides)r.rod(navy,[1.01,.875,a*.495],[1.65,.412,a*.598],.095)
      r.group(1.632,.568,.014,0,0,-.17-scoop,1,()=>{
        r.box('ed6927',0,0,0,.167,.849,1.642)
        r.box('ffc12a',.086,.024,0,.153,.765,1.683)
        r.box('ffe57a',.121,-.393,.02,.362,.118,1.744)
      })
      r.box(tint,-1.012,1.459,0,.653,.824,1.154,0,0,-.082,.426,'pillow')
      this.paw(-1.028,1.514,.593,.612,milk)
    }
    if(g.mode>=6)gear(this,tint)
    if(g.mode===2)this.stream(tint)
    if(g.mode===3)this.magnet()
    if(g.mode===4)this.turbo(tint)
  }
  rover(x){
    const {g,r,t}=this,sub=g.mode===1,calm=this.calm
    const tint=g.powerSet.colors[g.side]
    const bump=pulse(0,.5,t-g.bonk),squish=pulse(0,.29,t-g.blast),poof=pulse(0,.32,g.age)
    const flip=calm?0:-TAU*ramp(0,sub?.52:.56,t-g.flip)
    const scale=g.size,stretch=calm?1:1+.11*poof-.17*squish+.12*bump
    const tilt=(calm?0:flip+.176*bump+.021*sin(t*6)+Math.min(.21,g.vy*.022))
    const yaw=.25+.079*sin(t*2.4)+.25*ramp(.3,1.51,g.elapsed)
    const dy=1.19*scale
    if(g.y>.1)r.ball(this.g.mode===1?'34759b':'41536b',x,.009,0,max(.51,1.284-g.y*.18)*scale,.019,.498*scale)
    r.group(x-(calm?0:bump*.4),g.y+dy,.12,0,yaw,tilt,scale/stretch,()=>{
      r.group(0,-1.19,0,0,0,0,1,()=>{
        if(!sub)this.tires()
        r.group(0,.028*sin(t*5)+.025*sin(g.spin*2.8),0,0,0,0,1,()=>{
          this.pilot(-.178,.753,-.023,.542)
          if(sub)this.sub(tint)
          else this.carShell(tint)
          r.drum(midnight,0,1.022,.737,.615,.164,halfPi)
          r.drum(tint,0,1.022,.827,.558,.127,halfPi)
          r.drum('fffde2',0,1.022,.9,.476,.076,halfPi)
          r.label(g.glyph,.003,1.036,.954,.835,.838,navy)
        })
      })
    },scale*stretch,scale)
  }
}
module.exports=Rover
