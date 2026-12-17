const {TAU,PI,halfPi,sin,cos,abs,max,min,arc,ramp,milk,cream,ink,navy,steel,gold,sun,mint,aqua,blue,red,pink,rose,leaf,sides,
  metal,oak,wood,cocoa,water,peach,ring,arcTube,cap,face,radial,exhibit,bow,wave,grass,blade,fruitStem,cone}=require('./kit')
// Each row encodes the coat, hoof, snout, mane and neck of the toy. These
// are rig presets, not a colour swap: antlers, tusks, humps, tail, mask,
// horn, ears and locomotion are all driven by the actual species.
const herds={
  奶牛:[milk,ink,'ffb2af',ink,.13],小马:['c06b32','663024','ffd69f','75342c',.42],
  小羊:[milk,cocoa,'ffc7a8',milk,0],绵羊:[cream,wood,'fcd4a8',milk,0],
  毛驴:['989bb4','37394d',milk,'575465',.17],斑马:[milk,ink,'716c74',ink,.34],
  小猪:['ffa7b5','cb6873','ff7586','ffa2b6',0],小鹿:['d88132','77452f','ffe8ba','8b4120',.267],
  驼鹿:['99613c','633c30','ca9065','603526',.424],野牛:['784231','3c2220','cd8a65','472524',.09],
  骆驼:['dda05d',wood,'ffe0a9','c77539',.81],双峰驼:['e4a35b',wood,'ffe0a9','ae592f',.75],
  独角兽:['fffafe','8d5ce8','ffccde','fa66af',.47],长颈鹿:['ffcb39',wood,'fff1b3',wood,1.52],
  犀牛:['8898bb','526585','9dadc5','283753',-.15],大象:['86a7d8','5f79af','8caadc','465593',.04],
  猛犸象:['a26043',cocoa,'b57351','844226',.103]
}
function hoof(v,w,x,y,z,s,props={}){
  const {r,t}=v,[coat,boot,nose,hair,neck]=herds[w],{eat=0,sheared=0,shoe=null,stride=.08,yaw=0}=props
  const cow=w==='奶牛',sheep=w==='小羊'||w==='绵羊',ele=w.endsWith('象'),pig=w==='小猪',horse=['小马','斑马','毛驴','独角兽'].includes(w),
    deer=w.endsWith('鹿'),giraffe=w==='长颈鹿',moose=w==='驼鹿',camel=['骆驼','双峰驼'].includes(w),wild=w==='野牛',rhino=w==='犀牛',zebra=w==='斑马'
  const step=sin(t*6.283)*stride
  const wool=(x,y,z,k)=>{if(sheared<.996)r.ball(milk,x,y,z,k*(1-.87*sheared))}
  r.group(x,y,z,0,-.35+yaw,0,s,()=>{
    for(const a of sides)for(const b of sides){
      const foot=a*b*step,dy=max(0,foot*.24),cx=.85*a+foot*.3,cz=b*.41
      r.rod(coat,[a*.817,1.18,cz],[cx,.205+dy,cz],ele||rhino?.313:.178)
      r.ball(boot,cx+.041,.164+dy,cz,ele?.316:.225,.16,ele?.306:.198)
      if(shoe?.[(a>0?1:0)+(b>0?2:0)])r.drum(metal,cx,.101+dy,cz,.256,.182)
    }
    r.ball(coat,0,1.187,0,1.415,.859,.782)
    r.ball(sheep?'e4be8c':cow?milk:coat,-.782,1.038,0,.502,.439,.566)
    if(cow||deer){
      for(let n=0;n<(cow?4:13);n++){
        const px=-.945+((n*1.174)%1.65),a=.49+.33*cos(n*3.8)
        const z=.759*Math.sqrt(max(.06,1-(px/1.41)**2-((a-.314)/.96)**2))
        const c=cow?ink:giraffe?wood:cream
        r.ball(c,px,1.023+a*.512,z,cow?.36:giraffe?.178:.099,cow?.28:giraffe?.163:.087,.121,0,.51,-n*.9)
      }
    }
    if(cow){
      r.ball(nose,-.253,.582,0,.461,.281,.492)
      for(const d of sides)r.ball(pink,-.164+.19*d,.342,.186,.074,.133,.078)
    }
    if(sheep)for(let j=0;j<32;j++){
      const a=j*2.399,b=(j/32-.5)*2,k=Math.sqrt(1-b*b)
      wool(b*1.21,1.257+sin(a)*.672*k,.628*cos(a)*k,.436)
    }
    if(zebra)for(let n=0;n<6;n++){
      const px=-1.024+n*.366
      r.ball(ink,px,1.201,.01,.094,.888*Math.sqrt(1-(px/1.62)**2),.815*Math.sqrt(1-(px/1.526)**2),0,0,.204*sin(n))
    }
    if(camel){
      const double=w==='双峰驼'
      for(let k=0;k<(double?2:1);k++){
        const u=double?k-.582:0
        r.ball(coat,u,1.899,0,double?.515:.72,.753,.633)
        r.ball(hair,u,2.489,.036,.26,.198,.27)
      }
    }
    if(wild)r.ball(hair,.404,1.795,0,.893,.683,.828)
    const wag=sin(4.19*t)
    if(pig){
      ring(r,'e45883',-1.494,1.59,0,.172,.066)
      r.rod(pink,[-1.366,1.406,0],[-1.468,1.616,0],.064)
    }else if(!sheep){
      r.group(-1.143,1.408,0,.162*wag,0,-.135*wag,1,()=>{
        r.rod(coat,[0,0,0],[-.569,-.348,0],.076)
        r.ball(hair,-.673,-.597,.098,horse?.213:.116,horse?.527:.243,horse?.184:.101,0,0,-.4)
      })
    }
    const length=neck+.715,hx=1.116+.282*eat,hy=1.423+length-1.015*eat+.044*sin(t*3.1416)
    r.rod(coat,[.848,1.327,0],[hx,hy,0],.367)
    if(horse||camel||giraffe){
      for(let n=0;n<6;n++){
        const k=n/5,u=.575+(hx-.84)*k,py=1.542+(hy-1.49)*k
        r.ball(hair,u,py,-.14,.232,.248,.314)
        if(giraffe)r.ball('a05226',u+.23,py,.306,.133,.107,.04)
      }
    }
    r.group(hx,hy,0,.205*eat,-.626+sin(t*2.094)*.074,-.074+.058*sin(t*4.19),ele?1.151:1,()=>{
      r.ball(sheep?nose:coat,0,0,0,.864,.809,.746)
      for(const d of sides){
        const ears=ele?.71:w==='毛驴'?.638:horse?.377:.317
        r.group(.055,.439,d*.611,d*(ele?.94:horse?.414:1.168),0,-.176,1,()=>{
          r.ball(coat,0,ears*.65,0,ele?.285:.167,ears,ele?.552:.204)
          r.ball(ele?'d397aa':pink,ele?.195:.133,ears*.723,0,.068,.671*ears,ele?.365:.14)
        })
        if(cow||wild||giraffe){
          const a=[-.068,.621,d*.381],b=[.01,.989,d*(giraffe?.369:.564)]
          r.rod(giraffe?coat:'ffe2a9',a,b,.114)
          if(giraffe)r.ball(wood,...b,.152)
          else r.rod('fff5dc',b,[.119,1.127,d*.556],.076)
        }
        if(deer&&!giraffe){
          const c=moose?'e7ac66':'915029'
          r.rod(c,[0,.561,.362*d],[-.167,1.314,.716*d],.081)
          if(moose)r.ball(c,-.096,1.103,.66*d,.146,.288,.484,-d*.39)
          for(let n=0;n<3;n++)r.rod(c,[-.074,.932,.554*d],[.091,1.152+.188*sin(n*2),d*(.49+n*.29)],.075)
        }
      }
      if(sheep)for(let j=0;j<10;j++)r.ball(milk,.357*cos(j*2.4)+.153,.666+sin(j*2.4)*.126,.528*sin(j*.671),.292)
      if(horse||wild||w==='猛犸象')for(let n=0;n<3;n++)r.ball(hair,.456,.66,n*.247-.232,.353,.235,.202,0,0,-.524)
      if(w==='独角兽'){
        cone(r,gold,.596,1.098,0,.179,.557)
        for(let j=0;j<3;j++)r.drum(cream,.596,.835+j*.155,0,.149-.027*j,.041)
      }
      r.group(0,0,0,0,halfPi,0,1,()=>{
        v.eyes(.342,.089,.723,.193,-.174,0)
        if(ele){
          for(let j=0;j<12;j++){
            const u=j/11
            r.ball(coat,.148*sin(u*PI)*sin(t*2.09),-.221-.877*sin(u*2.17),.661+.865*u*u,.224-.077*u)
          }
          for(const a of sides)r.rope(cream,Array.from({length:8},(_,j)=>[.356*a+.143*a*sin(j*.37),-.344-.36*sin(j*.468),.583+j*(w==='猛犸象'?.15:.098)]),.078)
        }else{
          r.ball(nose,0,-.293,.676,.577,.374,horse?.591:.357)
          const depth=horse?1.24:1.009
          for(const e of sides)r.ball(cocoa,e*.163,-.248,depth,.059,.078,.032)
          v.mouth(0,-.449,depth-.025,.496,.324+eat*.361)
          if(rhino)cone(r,cream,0,.036,1.063,.176,.41,.16)
        }
      })
    })
  })
}
function register({model}){
  for(const w of Object.keys(herds))model('park',w+' · 四足运动',w,(v,t,q)=>{
    const horse=['小马','斑马','独角兽','毛驴'].includes(w),eat=horse?0:wave(t,1.26,2.46,3.86,4.927)
    const s=w==='长颈鹿'?.873:w==='独角兽'?.908:horse?.983:w==='驼鹿'?1.033:w==='猛犸象'||w.endsWith('驼')||w==='大象'?1.123:1.213
    const x=horse?-1.474+2.467*wave(t,.294,2.117,3.33,5.92):-.748
    const jump=horse?.646*arc(ramp(1.12,2.15,t)):0
    const leg=horse?.866:.136
    hoof(v,w,x,.039+jump,0,s,{eat,stride:leg,yaw:.14*sin(q)})
    if(!horse)for(let j=0;j<4;j++)grass(v.r,1.872+.441*j,.014,.712+sin(j*2.4)*.703,1.04-.152*sin(q*2+j)-.205*eat)
    if(horse)v.puff(x-1.723,.614,0,.789,ramp(1.06,1.732,t))
  })
}
module.exports=Object.assign(register,{hoof})
