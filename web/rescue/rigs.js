const {TAU,PI,halfPi,sin,cos,arc,ramp,pulse,clamp,max,min,abs,lerp,metal,navy,milk,cream,aqua,blue,red,rose,
  pink,sun,gold,steel,mint,leaf,wood,oak,sides,arcTube,ring,cap,cone,stroke,radial,fruitStem,grass}=require('../toybox/kit')
const {crate,pebble}=require('../toybox/earth')
const {snowflake}=require('../toybox/nature')
const {obstacles}=require('./expansion')
// A six-position tool rack. The controls change the tool even in open
// stretches, so a child can play with it before the first obstacle.
function gear(v,tint){
  const {r,g,t}=v,k=g.tool,s=g.side,a=g.item?.mode===g.mode?g.item.amount:0
  const near=g.item&&g.item.name!=='+'?ramp(6.611,2.701,g.remaining):0
  switch(g.mode){
    case 6:{
      const h=3.271-2.469*k+.19*arc(a)
      r.drum(navy,1.127,1.56,0,.234,.587)
      r.drum(metal,1.127,1.714+h*.5,0,.121,h)
      r.drum(tint,1.127,1.586+h*.298,0,.188,h*.774)
      const x=1.86+.24*a,y=1.468+h
      r.rod(steel,[1.127,y,0],[x,y,0],.093)
      cap(r,gold,1.128,y,0,.243,.344)
      v.hand(x,y+.137,0,.453,-1.494,1,a)
      break
    }
    case 7:{
      if(k<.996){
        for(const d of sides){
          const x=d*.803-.335+.114*sin(t*3.6+d),h=2.89+1.328*(1-k)+.111*sin(t*2.11)
          r.rod(milk,[d*.831-.332,1.393,0],[x,h,-.011],.022)
          v.balloon(x,h,-.023,.677*(1-k),d>0?rose:aqua,.109*d,true)
        }
      }
      if(k>.002)for(const d of sides){
        const x=1.205*d-.078
        r.group(x,1.89+.12*k,.16,0,0,0,k,()=>{
          r.mesh('pot',navy,0,0,0,.409,.456,.55,PI)
          r.mesh('hoop',steel,0,.423,0,.204,.386,.204,halfPi)
          r.label('重',0,0,.498,.468,.409,milk)
        })
      }
      break
    }
    case 8:{
      for(const d of sides)r.rod(metal,[1.251,.86,d*.387],[1.736+.32*a,.781,d*.409],.088)
      if(!s){
        r.box('dd4920',1.746+a*.597,.84,0,.187,1.451,1.715,0,0,.065)
        r.box(gold,1.813+a*.597,.818,0,.183,1.276,1.744)
        r.box(metal,1.933+a*.597,.282,0,.324,.263,1.857)
      }else{
        const len=.475+near*(.988-.95*a)
        r.rod(navy,[1.51,1.324,.057],[1.51+len,1.319,.057],.057)
        arcTube(r,tint,1.51+len,1.492,.064,.279,.286,.099,-PI,1.089)
        r.drum(navy,1.634,1.331,.13,.334,.689,halfPi)
        r.drum(gold,1.634,1.331,.49,.196,.091,halfPi)
      }
      break
    }
    case 9:{
      const y=.313+(1-k)*2.112
      for(const d of sides){
        r.box(navy,1.708,1.603,.411*d,.143,3.138,.149)
        r.box(metal,2.245,y,.32*d,1.376,.126,.167)
      }
      r.box(tint,1.814,y+.269,0,.149,.682,1.094)
      r.box(sun,1.728,3.179,0,.345,.176,1.207)
      if(g.cargo&&a<.99)shipment(r,g.cargo,2.392+.442*a,y+.626+.155*arc(a),-.194*a,.873)
      break
    }
    case 10:{
      r.box(tint,-1.205,1.541,0,.606,.937,1.258)
      r.drum(navy,1.422,1.679,0,.436,.855,0,0,halfPi)
      r.drum(tint,1.854,1.679,0,.49,.206,0,0,halfPi)
      if(k>.423)v.fire(-1.217,1.638,.657,.35,false)
      else snowflake(r,-1.183,1.549,.681,.33)
      const d=near?min(4.74,g.remaining-1.776):.758
      for(let i=0;i<12;i++){
        const u=(t*2.014+i/12)%1,h=1.664+.268*sin(i*2.421+u*9.2)-u*.448
        if(s)v.fire(1.947+u*d,h,.159*sin(i*4.562),(.08+.233*near)*arc(u),false)
        else snowflake(r,1.947+u*d,h,.178*sin(i*4.562),(.05+.128*near)*arc(u),i+u*3.73)
      }
      break
    }
    case 11:{
      // A low lob and a high lob are visible without reading the labels.
      const reach=4.299+1.896*k,angle=.811+.236*k
      r.group(1.329,1.438,0,0,0,angle,1,()=>{
        r.drum(navy,.446,0,0,.361,.961,0,0,halfPi)
        r.drum(tint,.919,0,0,.422,.219,0,0,halfPi)
      })
      cap(r,red,1.287,1.547,.268,.312,.274)
      cap(r,sun,1.287,1.547,.44,.149)
      for(let i=1;i<7;i++){
        const f=i/7
        r.ball('fff7a6',lerp(1.937,reach,f),2.172+.298*f+(.849+.971*k)*arc(f),0,.063+.019*sin(t*9+i),.077,.077,0,0,0,-.74)
      }
      const far=g.item?.name?.startsWith('far')
      const right=far===Boolean(s)
      const u=right?a:near?(t*1.189)%1:0
      const y=2.172+.298*u+(.849+.971*k)*arc(u)-(right?0:.947*u**3)
      v.ball('basket',lerp(1.937,reach,u),y,.001,.372,t*4)
      break
    }
  }
}
function shipment(r,type,x,y,z,s){
  if(type==='pallet')crate(r,x,y,z,s)
  else{
    r.box('f2ad51',x,y,z,s*1.442,s*1.064,s)
    r.box(cream,x,y,z,.236*s,1.08*s,s*1.036)
    r.box(red,x,y,z,1.455*s,.15*s,1.046*s)
  }
}
function obstacle(v,o,x){
  const {r,t,g}=v,[side,tag]=obstacles[o.name],name=o.name
  const age=o.done<0?-1:t-o.done,k=easeOut(o.amount),u=ramp(0,.852,age)
  const wrong=o.done<0&&o.play>0?pulse(0,.41,t-o.play):0
  const color=g.powerSet.colors[side],c=side?rose:mint
  const board=(x,y,z=1.055,w=1.836)=>v.sign(tag,x,y,z,w,.754,color)
  const retract=['drawbar','carrot','shelf','mail','toast','popsicle','stamp','hive','peach','nearhoop','farhoop','nearbell','farbell'].includes(name)
  r.group(x,0,retract?-2.735*u:0,0,0,wrong*.083,1,()=>{
    switch(name){
      case 'hive':
      case 'peach':{
        const y=4.479-.667*k
        r.rod(wood,[.694,-.067,-1.655],[.643,5.075,-1.345],.159)
        r.box(wood,.023,5.244,-.666,2.79,.217,1.617)
        r.rod(wood,[0,5.267,0],[0,y+.301,0],.069)
        if(name==='hive'){
          for(let n=0;n<4;n++)r.ball(n%2?gold:'eb8f17',0,y-.377+n*.289,0,.788-.165*abs(1.461-n),.304,.649)
          v.drop(0,y-.651-1.443*k,.166,.218+.093*arc(k),false)
        }else{
          for(const d of sides)r.ball(pink,.198*d,y-.119,0,.471,.579,.521)
          fruitStem(r,0,y+.223,0,.779)
        }
        if(u<.818)board(.627,2.025,-1.261)
        if(k>.129)v.sparkle(.015,y,.671,1.077,k)
        break
      }
      case 'awning':
      case 'ribbon':{
        for(const a of sides){
          r.box(wood,0,1.79,a*1.632,.259,3.562,.219)
          r.ball(sun,0,3.654,a*1.631,.217)
        }
        if(name==='awning')r.box(oak,0,3.522,0,2.69,.531,3.853)
        else{
          for(let j=-3;j<=3;j++)r.box(j%2?pink:sun,j*.404,3.542,0,.431,.426,3.532)
        }
        board(0,3.656,1.952)
        break
      }
      case 'cloudstep':
      case 'balloonbridge':{
        if(name==='cloudstep'){
          for(const d of sides)v.cloud(.545*d,.351+.481*k,0,1.139)
        }else for(const d of sides)v.balloon(.627*d,.94+.565*k,.075,.671,d>0?gold:aqua,-d*.113,true)
        board(0,.518+.42*k,1.036)
        break
      }
      case 'pedal':case 'stamp':{
        r.box(steel,0,.211,0,2.768,.349,1.826)
        r.mesh('ring',gold,0,.479,0,.57,.75,.57)
        r.drum(c,0,.964-.679*k,0,1.028,.34)
        if(name==='stamp')v.paw(0,1.329-.671*k,.294,.673,sun)
        board(0,.557,1.079)
        break
      }
      case 'boulder':case 'blockcar':{
        const dx=k*.912+u*7.136
        if(name==='boulder')r.group(dx,1.098,.021,0,0,-dx,1,()=>pebble(r,0,0,0,1.235,3))
        else r.group(dx,0,0,0,-.132,0,.829,()=>{
          r.box(blue,0,.989,0,2.48,.991,1.558)
          for(const a of sides)v.wheel(a*.759,.463,.763,.663,-dx)
        })
        board(dx,1.031,1.131)
        break
      }
      case 'drawbar':{
        for(const d of sides)r.box(blue,.521,1.822,d*1.468,.297,3.642,.273)
        r.box(gold,.505,1.389+k*2.987,0,.329,2.678,2.622)
        r.box(navy,-.043-.442*k,1.283,0,1.414+.947*k,.292,.321)
        ring(r,gold,-.566-.931*k,1.298,.097,.524,.137)
        board(.479,3.591,1.597)
        break
      }
      case 'carrot':{
        r.ball('944a23',0,.048,0,.977,.159,.898)
        r.group(-k*.875,k*1.418,0,0,0,k*.248,1,()=>{
          cone(r,'ff7d24',0,.115,0,.622,1.159,.538,true)
          grass(r,0,1.049,0,1.207)
          board(.049,.934,.584)
        })
        break
      }
      case 'pallet':case 'parcel':{
        if(o.done<0){
          shipment(r,name,-.224*k,1.091-.067*k,0,1.029)
          r.box(wood,0,.368,0,1.948,.173,1.386)
          board(0,1.101,.789)
        }
        break
      }
      case 'shelf':case 'mail':{
        r.box(name==='mail'?red:mint,.549,2.216,-.816,2.491,.256,1.738)
        for(const d of sides)r.box(steel,.655+d*.946,1.122,-1.207,.156,2.29,.146)
        if(name==='mail'){
          r.box(red,.617,3.039,-1.249,2.412,1.557,.549)
          r.box(cream,.615,3.412,-.967,1.843,.295,.143)
        }
        if(age>=0)shipment(r,name==='mail'?'parcel':'pallet',.219,2.854,-.135,.873)
        board(.513,1.622,.014)
        break
      }
      case 'stream':{
        r.box('267dc4',0,.196,0,3.138,.368,3.409)
        if(k>0)r.box('b6f4ff',0,.416,0,3.134*k,.23,3.394)
        for(const d of sides){
          if(k<.897)v.drop(.734*d,1.223+.246*sin(t*4+d),0,.447*(1-k),false)
          if(k>.126)snowflake(r,.847*d,.715,.069,.351*k)
        }
        board(0,.546,1.692)
        break
      }
      case 'popsicle':{
        r.box(wood,0,.878,0,.312,1.763,.233)
        r.box(k>.544?pink:'f99533',0,2.079,0,1.391,1.574+.431*k,.834)
        if(k>.237)snowflake(r,0,2.47,.459,.431*k)
        else v.drop(0,2.354,.472,.321,false)
        board(0,1.456,.561)
        break
      }
      case 'snowball':{
        const s=1.256*(1-k)
        r.ball('aee9ff',0,.124,0,1.313*k,.14,1.27*k)
        if(s>.01){
          r.ball(milk,0,s,0,s)
          board(0,s+.046,s)
        }
        break
      }
      case 'toast':{
        r.box(red,0,.654,0,2.006,1.267,1.184)
        r.box(navy,0,1.296,0,1.737,.158,.54)
        const h=1.133+.36*k+1.471*pulse(.448,1.394,o.amount)
        const crust=k>.447?'b95823':'d5964d'
        r.box(crust,0,h,0,1.266,1.572,.423)
        r.ball(crust,0,h+.634,0,.769,.474,.216)
        r.box(k>.447?'ffb63c':cream,0,h,.221,1.101,1.432,.094)
        v.r.group(0,h+.266,.329,0,0,0,.735,()=>v.smile(0,0))
        board(0,.692,.629)
        break
      }
      case 'nearhoop':case 'farhoop':case 'nearbell':case 'farbell':{
        const bell=name.endsWith('bell')
        r.box(steel,0,1.477,-1.43,.171,3.037,.186)
        if(bell){
          v.bell(0,2.536,-.229,1.344,gold)
          if(k>.73)for(let i=0;i<3;i++)v.note(-.836+i*.869,2.961+i*.296,.016,.426,pink)
          board(0,.733,-.804)
        }else{
          r.box(milk,0,2.863,-1.024,2.434,1.674,.196)
          board(0,3.187,-.886)
          r.mesh('ring',red,0,2.21,-.054,.838,.366,.843)
          for(let j=1;j<=4;j++)r.mesh('hoop',cream,0,2.187-.167*j,0,.764-.093*j,.338,.734-.087*j)
        }
        if(age>=0&&u<.871)v.ball('basket',bell?u*2.19:0,2.424-(bell?1.061:2.384)*u,.014,.349,u*7)
        break
      }
    }
  })
}
const easeOut=p=>p*(2-p)
module.exports={obstacle,gear}
