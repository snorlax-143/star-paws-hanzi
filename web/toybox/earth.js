const {TAU,halfPi,ramp}=require('../diorama')
const {steel,sides}=require('../toys')
const {sin,cos,max}=Math
const dirt=['8d4626','a45731','c3763b','9c4f29','b96234']
const sand=['ffbd50','ec8e37','ffcd68','ffab4e','e7882d']
const stone=['6c82a4','a4b8cc','8e9fb9','62718b','8991a9']
function pebble(r,x,y,z,s,i=0,palette=stone){
  r.mesh('clod',palette[i%5],x,y,z,.89*s,(.742+.11*sin(i*2.1))*s,.763*s,.14,i*2.4,sin(i)*.25,.04)
}
function mound(r,x,y,z,s=1,pile=dirt,lift=1){
  r.group(x,y,z,0,.12,0,s,()=>{
    r.ball(pile[0],0,.22,0,1.58,.4,1.19,0,0,0,.04)
    r.ball(pile[1],0,.61,0,1.13,.52,.91,0,0,0,.04)
    for(let i=0;i<51;i++){
      const u=(i+.5)/51,b=1.56*Math.sqrt(u),a=i*2.39996
      const px=b*cos(a),pz=b*.76*sin(a),py=.095+.958*(1-u)+.062*cos(i*3)
      const k=.17+.083*sin(i*7.5)+.05*cos(i*.232)+.094*(1-u)
      r.mesh('clod',pile[i%5],px,py,pz,k*1.438,k,k*1.23,.18,a,.251*sin(3*i),.024)
    }
    for(let i=0;i<9;i++){
      const a=i*2.399
      pebble(r,1.97*cos(a),.052,1.53*sin(a),.084+.038*sin(a*4),i,pile)
    }
  },s*lift,s)
}
// Leaves unfold from a curved, tapered stem. A few clods hop out of its way.
function seedling(scene,x,y,z,s,k,phase=0){
  if(k<=.003)return
  const {r,t}=scene
  const h=(2.22+.131*sin(phase))*k,lean=.185*sin(phase)*k
  r.group(x,y,z,0,0,0,s,()=>{
    const path=u=>[lean*u+.16*sin(u*3.1416)*k,h*u,.096*sin(u*3.1416)]
    for(let i=0;i<9;i++)r.rod('74a939',path(i/9),path((i+1)/9),(.128-.0048*i)*k)
    for(const side of sides){
      const open=ramp(.15,1,k)
      r.group(lean,h-.04,0,0,.14*side,-side*(.19+open*(.96+.14*sin(phase+side))),k,()=>{
        r.ball(side===1?'71d935':'91e332',0,.625,0,.46,.842,.202,.03,.09,0)
        r.rod('d5f67a',[0,.008,.19],[0,1.18,.211],.044)
        for(const a of sides)for(let i=0;i<3;i++)
          r.rod('b0ed55',[0,.28+.219*i,.216],[a*(.29-.03*i),.51+.219*i,.198],.023)
      })
    }
    r.ball('a6e952',lean,h+.1*k,-.095,.1*k,.27*k,.14*k,0,.08,-.35)
    if(k>.82)scene.drop(lean+.94*k,h+.15,.31,.12+.013*sin(t*3.14),false)
  })
}
function soil(scene,t,growth){
  const {r}=scene
  const pop=ramp(1.15,1.79,t),out=ramp(5.31,5.99,t),spring=sin(max(0,t-1.1)*10)*Math.exp(-max(0,t-1.6)*2.3)
  const k=growth??(ramp(.76,2,t)+.2*spring*(1-pop*.55)-out)
  r.group(0,0,0,0,.28*sin(t*TAU/6),0,1,()=>{
    mound(r,0,0,0,1.44,dirt,.78+.115*sin(t*TAU*1.5)*(1-pop))
    for(let i=0;i<49;i++){
      const u=(i+.31)/49,a=i*2.4,b=2.281*Math.sqrt(u)
      const y=(1.336-1.127*u+.123*cos(i*3))*(.988+.117*sin(t*TAU*1.5)*(1-pop))
      pebble(r,b*cos(a),y,b*.801*sin(a),.081+.025*sin(4*i),i+2,dirt)
    }
    seedling(scene,0,1.12,0,1.07,Math.max(.002,k),t*TAU/3)
    for(let i=0;i<10;i++){
      const a=i*2.4,u=ramp(.82+i*.038,1.89+i*.047,t)
      const b=.09+1.58*u,h=(1-u)*1.05+u*.137+(1+.56*sin(i))*sin(u*Math.PI)
      pebble(r,b*cos(a),h,b*sin(a),.13*(1-out),i,dirt)
    }
  })
}
function log(r,x,y,z,s=1,angle=0){
  r.group(x,y,z,0,-.36,angle,s,()=>{
    r.drum('ac582e',0,0,0,.36,2.82,0,0,halfPi)
    for(let j=0;j<9;j++){
      const a=j*TAU/9
      r.drum(j%2?'8f4222':'c07339',sin(j)*.056,.34*cos(a),.34*sin(a),.041,2.61,0,0,halfPi)
    }
    for(const d of sides){
      for(let i=0;i<5;i++)r.drum(i%2?'c7844a':'ffd499',d*(1.417+i*.008),0,0,.326-.064*i,.02,0,0,halfPi)
    }
  })
}
function crate(r,x,y,z,s=1){
  r.group(x,y,z,0,0,0,s,()=>{
    r.box('c67738',0,0,0,1.3,.99,1.1)
    for(const d of sides){
      for(let i=0;i<3;i++)r.box(i===1?'d38537':'ed9e44',0,(i-1)*.267,d*.564,1.24,.24,.069)
      for(const e of sides){
        r.box('ffbf6a',.59*e,0,d*.578,.158,1.04,.131)
        r.box('ffbf6a',0,.436*e,d*.63,1.29,.151,.107)
        r.drum(steel,.565*e,.435*d,.692,.037,.036,halfPi)
      }
      r.box('ffd186',0,0,d*.641,1.148,.143,.103,0,0,.55*d)
    }
  })
}
module.exports={dirt,sand,stone,mound,pebble,soil,seedling,log,crate}
