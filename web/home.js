// The two main toys play short demonstrations directly on the map. They
// share one renderer, draw at a reduced rate and never touch the save.
const {vec}=require('./engine')
const {color}=require('./canvas')
const {ToyStage}=require('./diorama')
const {Ride}=require('./rescue/ride')
const {RideScene}=require('./rescue/scenery')
const SoftStage=require('./rescue/soft')
const Scene=require('./jobs')
const {Job}=require('./job')
const {work}=require('./toybox/vehicles')
const {sin,PI}=Math
const primary=['rescue','theater']
const secondary=['yard','shuffle','missions','garage']
const titles=['汉字变形车','字词剧场','工程车学字','随机小游戏','星球任务','萌宠伙伴']
const tones=['fa751d','ef4e73','e58011','645ce8','237ddb','0ba986']
const canvas=()=>Object.assign(document.createElement('canvas'),{width:720,height:365})
class Demo{
  constructor(){
    let target=canvas()
    try{
      this.r=new ToyStage(target)
      target.addEventListener('webglcontextlost',e=>{e.preventDefault();this.software()})
      this.track=new RideScene(this.r)
      this.stage=new Scene(this.r)
    }catch{this.software()}
    this.frames=[canvas(),canvas()]
    this.at=[-10,-10]
    this.slow=0
  }
  software(){
    this.r=new SoftStage(canvas())
    this.r.res=540;this.r.ratio=365/720
    this.track=new RideScene(this.r)
    this.stage=new Scene(this.r)
  }
  // Show a different moment of the actual job for each picture in a
  // matching round. Only the current hand needs these five small canvases.
  snapshots(pack){
    for(const [i,d] of pack.entries()){
      if(d.image?.getContext)continue
      const {r,stage}=this
      stage.tick(1+d.pose,0)
      r.begin(5.75,2.18,0,.23)
      work(stage,d.yard,d.pose,-.39+i*.145,.984)
      r.end()
      const pic=Object.assign(document.createElement('canvas'),{width:384,height:244})
      const c=pic.getContext('2d'),source=r.canvas
      const width=source.height*pic.width/pic.height
      c.drawImage(source,(source.width-width)/2,0,width,source.height,0,0,pic.width,pic.height)
      d.image=pic
    }
  }
  // A short, wordless preview of the actual action. Tapping this picture
  // plays the story on screen. The title always opens the whole gallery.
  story(t){
    const reel='狗土木伞马球石瓜雨云'
    const h=this.showing=reel[Math.floor(t/6)%reel.length]
    const u=t%6
    if(h==='狗')return this.stage.paint(h,(u+.98)%6)
    const job=new Job(h,false)
    for(let i=0;i<job.need;i++){
      const at=1.58+i*.53
      if(u>=at){job.time=at;job.hit(i)}
    }
    this.stage.jobFrame(job,u)
  }
  drive(t,level){
    const clock=t%6.4+1.36
    if(!this.car||this.car.level!==level||this.car.t>clock){
      this.car=new Ride(level)
      this.car.start()
    }
    const g=this.car
    while(clock-g.t>.00001){
      if(g.inRange&&g.remaining<(g.instruction?4.4:4.72)&&g.side!==g.instruction)g.power(g.instruction)
      g.tick(Math.min(.04,clock-g.t))
    }
    this.track.paint(g)
  }
  image(n,t,still,level){
    const frame=this.frames[n]
    if(this.at[n]>=0&&(n||this.car?.level===level)&&(still||t-this.at[n]<(this.r.compact?.33:.084)))return frame
    this.at[n]=t
    const start=performance.now()
    if(n)this.story(t)
    else this.drive(t,level)
    const ctx=frame.getContext('2d')
    const gradient=ctx.createLinearGradient(0,0,0,frame.height)
    gradient.addColorStop(0,n?'#3baaff':'#6ed4ff')
    gradient.addColorStop(.77,n?'#edfff4':'#fff4da')
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,frame.width,frame.height)
    ctx.drawImage(this.r.canvas,0,0,frame.width,frame.height)
    // Both previews run on the same thread as input. Keep the full detail
    // on fast GPUs, scale back when just copying one preview blocks a frame.
    if(!this.r.compact){
      this.slow=performance.now()-start>34?this.slow+1:Math.max(0,this.slow-1)
      if(this.slow>=5){
        this.r.simplify()
        this.r.canvas.height=Math.round(this.r.canvas.width*frame.height/frame.width)
      }
    }
    return frame
  }
}
function hero(g,f,n,t){
  const x=n?1180:420,id=primary[n],c=color(tones[n])
  const over=n?g.tap_area(id,vec(x,540),727,107)||g.hover==='storyDemo':g.tap_area(id,vec(x,365),727,459)
  const y=362-(over?5:0)
  const ctx=g.ctx,edge=c.darkened(.46)
  g.pill(vec(x,y+14),734,469,color('061336bf'),45)
  g.pill(vec(x,y+6),731,462,edge,43,4,g.NIGHT)
  g.pill(vec(x,y),729,461,over?g.GOLD:g.WHITE,42)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x-357,y-223,714,446,35)
  ctx.clip()
  ctx.drawImage(f.image(n,t,g.opts.calm||!!g.overlay,g.rescue.next),x-357,y-223,714,362)
  const grad=ctx.createLinearGradient(0,y+125,0,y+224)
  grad.addColorStop(0,c.lightened(.26).css)
  grad.addColorStop(.2,c.css)
  grad.addColorStop(1,c.darkened(.1).css)
  ctx.fillStyle=grad
  ctx.fillRect(x-358,y+132,716,95)
  g.seg(vec(x-357,y+132),vec(x+357,y+132),color('ffffffdb'),5)
  ctx.restore()
  if(n)g.tap_area('storyDemo',vec(x,y-45),711,349)
  const ck=vec(x+247,y-183)
  g.pill(ck,174,49,color('0d3263d9'),26,2,color('ffffffda'))
  g.text(n?'60 个故事':'12 关 · 选关',vec(ck.x-8,ck.y),23,g.WHITE,134)
  g.symbol_at('next',vec(ck.x+66,ck.y),16,g.WHITE)
  g.tap_area(n?'theater':'station',ck,176,55)
  g.text(titles[n],vec(x,y+174),52,g.WHITE,474,0,8,edge)
  if(!g.pad.active&&!matchMedia('(pointer:coarse)').matches){
    g.pill(vec(x-289,y+177),57,53,c.darkened(.29),17,2,c.lightened(.6))
    g.text(9*n,vec(x-289,y+176),32,g.WHITE,45,2)
  }
  const px=x+290+(over?sin(t*6)*5:0)
  g.circle(vec(px,y+179),30,c.darkened(.45))
  g.circle(vec(px,y+175),30,g.WHITE)
  g.symbol_at('play',vec(px+2,y+175),32,c)
}
function dice(g,x,y,a){
  const c=g.ctx
  c.save();c.translate(x,y);c.rotate(a)
  for(const [base,offset] of [['162369',9],['9eb8ff',5],['fffff6',0]]){
    g.pill(vec(0,offset),79,79,color(base),20)
  }
  for(let i=0;i<4;i++)g.circle(vec(i&1?19:-19,i&2?19:-19),8,color('5848cb'))
  g.circle(vec(0,0),9,color('fe5557'))
  c.restore()
}
function map(ui){
  const g=ui.g,time=g.opts.calm?0:g.age
  g.wallpaper('orbit')
  g.stars()
  g.art('logo',vec(261,69),435,116,-.025)
  const retry=g.faults.length>0
  g.button('lookup',vec(retry?585:655,65),'我想学',retry?170:224,64,ui.TEAL,28,'book')
  if(retry)g.button('review',vec(784,65),'再练 '+g.faults.length+' 字',184,62,color('1987b6'),24)
  ui.startitle(vec(1019,65),g.money)
  g.button('book',vec(1286,65),'识字本',234,64,ui.BLUE,29,'book')
  g.button('settings',vec(1500,65),'',73,64,color('4366b2'),26,'settings')
  for(let i=0;i<2;i++)hero(g,ui.demo,i,time)
  const pics=[g.trucks[g.truck].image,null,'isle7','pet'+g.pet]
  for(const [i,id] of secondary.entries()){
    const x=229+i*380,over=g.tap_area(id,vec(x,697),348,123)
    const y=693-(over?5:0),c=color(tones[2+i])
    g.pill(vec(x,y+9),348,122,c.darkened(.47),34,4,g.NIGHT)
    g.pill(vec(x,y),347,119,over?c.lightened(.1):c,34,4,over?g.GOLD:c.lightened(.72))
    const cy=y-6+sin(time*2.7+i*1.4)*3.4
    if(i===1)dice(g,x-105,cy,-.2+.08*sin(time*2))
    else g.art(pics[i],vec(x-107,cy-6),i===0?144:139,131)
    g.text(titles[i+2],vec(x+61,y-(i===2?16:1)),35,g.WHITE,198,0,5,c.darkened(.5))
    if(i===2)g.text(g.travel.count()+' / 36',vec(x+62,y+28),24,g.GOLD,140,2,4,g.NIGHT)
  }
  const deck=g.schedule().map(d=>d.hanzi).join('  ')
  g.pill(vec(800,820),590,66,color('0c245bdd'),33,2,color('619ef1'))
  g.text(g.priority>=0?'工程车':'这次学',vec(590,819),26,g.SKY,128)
  g.text(deck,vec(847,817),36,g.WHITE,341,1)
  g.symbol_at('next',vec(1050,819),19,g.SKY)
  g.tap_area('lesson',vec(800,820),590,66)
  if(!g.overlay&&!g.warned&&(g.pad.active||!matchMedia('(pointer:coarse)').matches))
    g.text(g.pad.active?g.pad.caption():'方向键选择   ·   回车开始   ·   空格随机玩   ·   直接打拼音查字',vec(800,878),21,g.WHITE,1310,0,4)
}
function pets(ui){
  const g=ui.g,j=ui.select,chosen=j===g.pet,owned=g.money>=ui.requirement(j)
  g.wallpaper('orbit');g.stars()
  ui.top('萌宠伙伴')
  g.pill(vec(804,482),1504,667,color('10295aec'),43,3,color('589cdb'))
  g.pill(vec(334,478),503,600,color('d9f6ff'),38,5,g.WHITE)
  const y=364+(g.opts.calm?0:sin(g.age*3)*7-42*sin(PI*Math.min(1,(g.age-(ui.patAt??-5))*1.8)))
  g.ellipse(vec(333,506),285,36,color('accce3'))
  g.art('pet'+j,vec(333,y),395,321)
  g.tap_area('pat',vec(333,364),399,331)
  g.text(g.PET_NAMES[j],vec(334,564),37,ui.NAVY,457)
  g.text(['机械汪','柯基犬','小橘猫','工程犬','星星猫','飞行龙'][j],vec(334,618),27,ui.DIM)
  const label=owned?(chosen?'正在同行':'带上出发'):'还差 '+(ui.requirement(j)-g.money)+' 颗星'
  g.button('equip',vec(337,707),label,343,73,owned?(chosen?ui.TEAL:ui.BLUE):ui.DIM,30,chosen?'check':owned?'play':'lock')
  for(let i=0;i<6;i++){
    const x=752+i%3*305,y=328+Math.floor(i/3)*290,p=vec(x,y)
    const active=g.tap_area('item'+i,p,293,278),can=g.money>=ui.requirement(i)
    g.pill(p,291,274,can?(i===j?color('fff1c3'):g.PALE):color('bccde7'),22,4,i===j?ui.AMBER:active?g.SKY:color('739bd3'))
    g.art('pet'+i,vec(x,y-16),274,211,0,can?g.WHITE:color('7e93ab'))
    if(can)g.text(g.PET_NAMES[i],vec(x,y+106),28,ui.NAVY,260)
    else{
      g.art('star',vec(x-27,y+106),28)
      g.text(ui.requirement(i),vec(x+14,y+106),24,ui.NAVY,77,2)
    }
    if(i===g.pet){
      const check=vec(x+120,y-114)
      g.circle(check,17,ui.TEAL)
      g.symbol_at('check',check,22,g.WHITE)
    }
  }
  g.text(g.pad.active?g.pad.caption():'攒够星星就能解锁，带上萌宠不扣星星',vec(800,856),24,g.WHITE,1270,0,5)
}
// Draw each toy once per bag. Resuming a save halfway through a bag keeps
// the same order. Repeat requests can still replay the last actual round.
function deal(g){
  const bag=g.bag
  if(!bag.length){
    for(let i=0;i<7;i++){
      const j=Math.floor(Math.random()*(i+1))
      bag[i]=bag[j];bag[j]=i
    }
    if(bag[6]===g.last_game&&g.dealt){
      const i=Math.floor(Math.random()*6)
      ;[bag[i],bag[6]]=[bag[6],bag[i]]
    }
  }
  g.dealt=true
  return bag.pop()
}
function drawing(ui){
  const g=ui.g,{age,mode}=g.roll
  const u=g.opts.calm?1:Math.min(1,age/.86)
  const left=4*(1-u)**2
  const chosen=left<.046
  const offset=Math.ceil(left-.5)
  g.pill(vec(800,461),812,603,color('10256b'),54,5,color('6dafff'))
  g.text(chosen?'抽到啦！':'随机小游戏',vec(800,235),47,chosen?g.GOLD:g.WHITE,445,0,6)
  g.button('cancelRoll',vec(481,237),'',69,62,ui.DIM,24,'back')
  const ctx=g.ctx
  ctx.save()
  ctx.beginPath();ctx.rect(422,262,756,337);ctx.clip()
  for(let j=offset-2;j<=offset+2;j++){
    const dist=j-left,k=Math.max(.48,1-Math.abs(dist)*.48)
    const p=vec(800+dist*283,429+41*(1-k))
    const index=(mode+j+14)%7
    g.halo(p,k*215,j?g.SKY:g.GOLD)
    const pic='isle'+index
    if(g.image_for(pic).naturalWidth)g.art(pic,p,347*k,337*k)
    else{
      ctx.save()
      ctx.translate(p.x,p.y);ctx.scale(1.98*k,1.98*k)
      dice(g,0,0,index*.676+age*5)
      ctx.restore()
    }
  }
  ctx.restore()
  if(chosen){
    for(const d of [-1,1]){
      g.twinkle(vec(800+d*224,323),22,g.GOLD)
      g.twinkle(vec(800+d*189,508),16,g.WHITE)
    }
  }
  g.button('finishRoll',vec(800,659),chosen?g.TITLES[mode]:'开始玩',421,88,ui.AMBER,40,'play')
}
function guide(ui){
  const g=ui.g
  g.pill(g.CENTER,1370,766,ui.NAVY,43,4,g.SKY)
  g.text('手柄操作',vec(800,132),46,g.GOLD)
  g.text('左摇杆或十字键选择      A 确认      B 返回      START 暂停',vec(800,198),28,g.WHITE,1296)
  const learn=[
    ['汉字变形车','左右变形，A 跳跃或转圈，LB / RB 换字'],
    ['字词剧场','上下换组，左右选词，A 开演'],
    ['剧场互动','移动选道具，A 动手，X 听任务'],
    ['工程车学字','A 开工，X 看字，LB / RB 换车'],
    ['课前教学','左右选字，X 笔顺，Y 听讲解'],
    ['看动画','右摇杆转动模型或快进、倒放'],
    ['萌宠伙伴','LB / RB 换萌宠，X 带上出发']
  ]
  const play=['选宝藏，A 抓取','A 翻牌，Y 再看，LB / RB 换伙伴',
    '左摇杆驾驶，十字键选字，A 发射，X 震荡波','左右选字，A 出拳，X 护盾','上飞下落，A 切换',
    '左右跑动，A 跳跃，X 冲刺','左右选字，A 装配，X 提示']
  for(let side=0;side<2;side++){
    const x=474+side*652,tint=side?g.SKY:g.MINT
    g.pill(vec(x,456),633,427,color('071c49a8'),29,2,color('416c9e'))
    const rows=side?play.map((text,i)=>[g.TITLES[i],text]):learn
    for(const [i,[name,text]] of rows.entries()){
      const y=289+i*55
      g.text(name,vec(x-216,y),26,tint,179)
      g.text(text,vec(x+88,y),23,g.WHITE,424)
    }
  }
  g.text('A 在下，B 在右，X 在左，Y 在上',vec(800,707),25,g.SKY)
  g.button('close',vec(800,769),'知道了',239,60,ui.TEAL,26,'check')
}
module.exports={Demo,primary,secondary,map,pets,deal,drawing,guide}
