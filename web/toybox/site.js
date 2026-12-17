const {work,cycle}=require('./vehicles')
const {mound,soil,pebble,log,sand}=require('./earth')
const {arc,ramp,TAU}=require('../diorama')
const {sin,cos}=Math
module.exports=({model,action})=>{
  for(const [i,w] of [[0,'挖掘机'],[2,'装载机'],[3,'自卸车'],[4,'压路机'],[5,'混凝土搅拌车'],[7,'叉车'],[8,'洒水车'],[11,'摊铺机'],[14,'滑移装载机'],[16,'履带起重机'],[17,'剪叉式升降平台']]){
    model([8,14,17].includes(i)?'park':'road',w+' · 作业机构',w,
      (v,t,q)=>work(v,i,cycle(t),-.241+.086*sin(q),.966),{voice:'site/intro'+i})
  }
  action('road','摊铺机铺路面','铺路',(v,t)=>work(v,11,cycle(t)))
  action('road','推土机推土坡','施工',(v,t)=>work(v,1,cycle(t)))
  model('park','土块 · 嫩芽破土','泥土',(v,t,q)=>{
    v.r.group(-.974,0,0,0,0,0,1,()=>soil(v,t))
    v.pet('dog',2.59,.025+.433*arc(ramp(1.22,2.14,t)),-.088,.927,{yaw:-.417,tilt:.142*sin(q)})
  },{voice:'site/sprout',at:1.33,fx:'pop'})
  model('park','年轮与树皮','木头',(v,t,q)=>{
    for(const d of [-1,1])log(v.r,.01,.59,d*.698,1.681)
    log(v.r,.21,1.645+.376*arc(ramp(1.27,2.19,t)),0,1.741,.13*sin(q))
    v.bird(-.213,2.362+1.133*arc(ramp(1.15,2.72,t)),.06,1.15)
  })
  model('park','棱角石块 · 石堆','石头',(v,t,q)=>{
    for(let i=0;i<4;i++)pebble(v.r,1.98*cos(i*TAU/4),.434,.866*sin(i*TAU/4),.86,i)
    pebble(v.r,-.51,1.385+.41*arc(ramp(.77,1.52,t)),0,1.321,1)
    v.pet('cat',1.637,.026,.816,.691,{yaw:-.37})
    v.bird(-.815,2.346+.701*arc(ramp(.61,1.52,t)),.045,1.009)
  })
  model('park','细沙 · 沙堡','沙堆',(v,t,q)=>{
    const {r}=v
    mound(r,-1.15,0,0,1.773,sand)
    for(let i=0;i<3;i++){
      const x=-2.315+i*1.238,y=(i===1?2.97:2.196)+.09*sin(q*2)
      r.drum('efa93a',x,y/2,-.314,.56,y)
      for(let j=0;j<6;j++)r.box('ffca66',x+.367*cos(j*1.047),y,-.314+.367*sin(j*1.047),.313,.476,.316)
    }
    v.pet('dog',2.363,.06,.11,.906,{yaw:-.31})
    r.rod('944423',[-1.081,3.131,-.34],[-1.081,4.384,-.34],.043)
    r.box('fb4f50',-.615,4.128,-.372,.909,.456,.101,0,.15*sin(2*q),0)
  })
}
