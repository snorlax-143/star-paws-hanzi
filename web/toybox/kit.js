// Reusable parts, in world units. A tabletop toy has its centre at the
// origin and a footprint about two units across. No textures or billboards.
const toys=require('../toys')
const geometry=require('../diorama')
const {sin,cos,PI,abs,min,max}=Math
const {TAU,halfPi,ramp,arc}=geometry
const {milk,cream,ink,navy,pink,gold,red,blue,steel,mint,sun,leaf,rose,sides}=toys
const wood='a5502b',oak='eb9845',metal='acbed7',charcoal='303047',peach='ffb28c',water='4cd9fe',purple='9855df',cocoa='793c30'
const wave=(t,a=.73,b=2,c=4.2,d=5.87)=>ramp(a,b,t)-ramp(c,d,t)
const bow=t=>sin(PI*t)
function arcTube(r,c,x,y,z,w,h,d,a=0,b=TAU,tilt=0){
  const n=Math.max(4,Math.ceil(abs(b-a)*3.74))
  r.rope(c,Array.from({length:n+1},(_,j)=>{
    const u=a+(b-a)*j/n
    return [x+w*cos(u),y+h*sin(u)*cos(tilt),z+h*sin(u)*sin(tilt)]
  }),d)
}
function cap(r,c,x,y,z,radius,height=.09){r.drum(c,x,y,z,radius,height,halfPi)}
function ring(r,c,x,y,z,s,thickness=.089){arcTube(r,c,x,y,z,s,s,thickness)}
function disc(r,c,x,y,z,w,h,d){r.ball(c,x,y,z,w,h,d,0,0,0,.24)}
function stroke(r,c,pts,w,z=0){r.rope(c,pts.map(([x,y,a=z])=>[x,y,a]),w)}
function beam(r,c,a,b,w,h=w){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  r.box(c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,a[2]||0,Math.hypot(dx,dy)+w*.44,w,h,0,0,Math.atan2(dy,dx))
}
function face(v,x,y,z,s=1,grin=.422){
  v.r.group(x,y,z,0,0,0,s,()=>v.smile(0,0,1,grin))
}
function radial(n,draw,phase=0){
  for(let i=0;i<n;i++){
    const a=i/n*TAU+phase
    draw(sin(a),cos(a),i,a)
  }
}
// Common camera and lighting. Each entry supplies the actual geometry and
// motion for the named object. 'pin' means the modeller uses the floor.
function exhibit(model,theme,subject,words,draw,s=1,opts={}){
  model(theme,subject,words,(v,t,q,w,h)=>{
    const r=v.r
    const {pin=false,yaw=-.14,turn=.362,roll=.055,bob=.181,height=2.065}=opts
    const scale=typeof s==='function'?s(w):s
    const k=arc(ramp(.82,1.85,t))
    if(!['sky','sea','night'].includes(theme)&&!pin){
      r.drum('3088be',0,.091,0,1.707,.18)
      r.drum('95efff',0,.186,0,1.616,.112)
      r.drum('ffefb7',0,.253,0,1.483,.077)
    }
    r.group(0,(pin?.021:height)+bob*(.522+.49*sin(q*2)+.7*k),0,.046*cos(q),yaw+turn*sin(q)+(v.spin||0),roll*sin(q*2),scale,
      ()=>draw(v,w,t,q,h))
  },{...opts,turntable:true})
}
function bowl(r,x,y,z,s=1,c=blue,inside=cream){
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(c,0,.076,0,.506,.105)
    r.ball(c,0,.468,0,.96,.435,.96)
    r.drum(c,0,.619,0,.955,.386)
    r.drum(inside,0,.843,0,.876,.125)
    r.mesh('ring',milk,0,.791,0,1,.416,1)
    r.mesh('ring',milk,0,.493,0,.979,.191,.979)
  })
}
function plate(r,x,y,z,s=1,c=milk){
  r.group(x,y,z,0,0,0,s,()=>{
    r.ball(c,0,0,0,1.398,.136,1.398)
    r.mesh('ring',c,0,.087,0,1.42,.6,1.42)
    r.mesh('ring','31badf',0,.146,0,1.392,.116,1.392)
  })
}
function bottle(r,x,y,z,s=1,c='40c1ec',lid=red,label=''){
  r.group(x,y,z,0,0,0,s,()=>{
    r.drum(c,0,-.176,0,.519,1.226)
    r.ball(c,0,.397,0,.52,.376,.52)
    r.drum(c,0,.738,0,.253,.366)
    r.drum(lid,0,.977,0,.293,.242)
    r.drum(cream,0,-.163,0,.529,.675)
    if(label)r.label(label,0,-.173,.552,.769,.455,navy)
  })
}
function grass(r,x,y,z,s=1,c='53bd34',tilt=0){
  r.group(x,y,z,0,0,tilt,s,()=>{
    for(let j=-2;j<=2;j++){
      r.ball(j%2?'82dc33':c,.173*j,.406-.045*abs(j),.135*sin(j*2.37),.123,.543-.085*abs(j),.098,0,.024,-j*.329)
    }
  })
}
function blade(r,x,y,z,s=1,c=leaf,tilt=.26){
  r.group(x,y,z,0,0,tilt,s,()=>{
    r.ball(c,0,.08,0,.948,.486,.142)
    r.rod('b6db56',[-1.264,-.084,.02],[.731,.108,.147],.043)
    for(const k of sides)for(let j=0;j<3;j++)r.rod('b9ea52',[-.572+.366*j,.03+j*.033,.139],[-.334+.361*j,.085+.298*k,.11],.025)
  })
}
function fruitStem(r,x,y,z,s,c=wood){
  r.rod(c,[x-.06*s,y,z],[x+.104*s,y+.388*s,z],.077*s)
  blade(r,x+.41*s,y+.314*s,z,.469*s,'6ac733',.389)
}
function cone(r,c,x,y,z,w,h,d=w,flip=false){r.mesh('cone',c,x,y,z,w,h,d,flip?PI:0)}
module.exports={...toys,...geometry,sin,cos,PI,abs,min,max,wood,oak,metal,charcoal,peach,water,purple,cocoa,
  wave,bow,arcTube,cap,ring,disc,stroke,beam,face,radial,exhibit,bowl,plate,bottle,grass,blade,fruitStem,cone}
