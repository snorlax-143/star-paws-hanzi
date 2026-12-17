// A word is a physical job, never a separate quiz. Indices represent objects,
// not screen positions, so moving the bowls around doesn't change the rules.
const tasks={
  车:['车轮'],狗:['小狗','小猫'],猫:['小猫','小兔'],山:['高山','小河'],水:['水滴','石头'],
  火:['火苗','冰块'],星:['星星','月亮'],小:['小鸟','小猫'],大:['大树','小草'],飞:['起飞','降落'],
  一:['一颗星'],二:['第三名','第一名','第二名'],三:3,四:4,五:5,六:['六号','九号'],七:7,八:['八号','六号'],九:9,十:10,
  人:['大人的手'],入:['入口','出口'],口:['开口','闭口'],手:['小手','小脚'],足:['足球','篮球'],
  耳:['耳朵'],孩:['孩子','大人'],目:['眼睛'],牙:5,心:2
}
const things={三:'花',四:'篮球',五:'苹果',七:'气球',九:'树叶',十:'星星',牙:'黑点',心:'半颗爱心'}
for(const [h,[,word,,n]] of Object.entries(require('./siteplay/bills').playbills)){
  tasks[h]=n||[word]
  if(n)things[h]=word
}
const count=n=>'零一二三四五六七八九十'[n]
const measure={三:'朵',四:'个',五:'个',七:'个',九:'片',十:'颗'}
const quantity=n=>n===2?'两':count(n)
const countId=(h,n)=>measure[h]?'act/n'+('朵个片颗'.indexOf(measure[h])+1)+'_'+n:''
class Job{
  constructor(h,flip=Math.random()<.5){
    this.h=h
    const a=tasks[h]
    this.many=typeof a==='number'
    this.labels=this.many?Array.from({length:a},(_,i)=>h==='心'?'爱心'[i]:things[h]+count(i+1)):a
    this.need=this.many?a:1
    this.flip=flip&&this.labels.length===2&&!this.many
    this.goal=h==='二'?2:0
    this.swipe=this.many
    this.reached=new Map()
    this.order=[]
    this.time=0
    this.changed=0
    this.misses=0
    this.miss=-1
    this.points=[]
    this.solved=false
    this.selected=-1
    this.handle=null
    this.drag=null
  }
  get n(){return this.order.length}
  get elapsed(){return this.time-this.changed}
  get word(){return count(this.n)}
  get amount(){return quantity(this.n)}
  side(i){return (i===0?-1:1)*(this.flip?-1:1)}
  hit(i){
    if(this.solved||!this.labels[i]||this.reached.has(i))return 'ignore'
    this.changed=this.time
    if(!this.many&&i!==this.goal){
      this.miss=i
      this.misses++
      return 'wrong'
    }
    this.miss=-1
    this.reached.set(i,this.time)
    this.order.push(i)
    this.solved=this.n===this.need
    this.placed=this.solved&&!this.swipe&&Boolean(this.drag)
    return this.solved?'done':'more'
  }
  after(i,seconds=.7){
    return this.reached.has(i)?Math.min(1,(this.time-this.reached.get(i))/seconds):0
  }
  wiggle(i){
    return this.miss===i&&this.elapsed<.5?.128*Math.sin(this.elapsed*43)*(1-this.elapsed*2):0
  }
}
module.exports={Job,tasks,count,measure,quantity,countId}
