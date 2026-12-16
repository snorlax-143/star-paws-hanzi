const origins={
 大:'古人画下正面站立、张开双臂的人，用来表示大。',小:'古人画几个细小的点，表示东西很小。',
 人:'古字像一个侧身站着的人。',口:'古字像一张张开的嘴。',山:'古字像高低不同、连在一起的山峰。',
 水:'古字中间是流动的水，两旁是小水花。',车:'古字画出了车轮和车轴。',火:'古字像向上跳动的火苗。',
 目:'古字画的是一只眼睛。',田:'古字像一块块用田埂隔开的田地。',林:'两棵树并排站，就成了林。',一:'古人画一条横线，表示一个。'
}
const hints={
 天:'“大”的头顶添一横，头顶上方就是天。',二:'两条横线，上短下长。',三:'三横排排坐，最下面一横最长。',十:'一横一竖在中心交朋友。',上:'短横在长横上面。',下:'一点落在长横下面。',日:'像一扇小窗，中间还有一横。',月:'想象弯月里住着两条小横线。',木:'一竖像树干，撇和捺向两边伸展。',森:'三个“木”挤在一起，树可真多！',
 星:'上面是“日”，下面是“生”。',明:'太阳和月亮一起照，真亮啊！',飞:'斜钩像身体，右边两笔像小翅膀。',猫:'左边反犬旁，右边的“苗”和“猫”读起来像。',狗:'左边是反犬旁，右边是个“句”。',好:'左边一个“女”，右边一个“子”。',休:'一个人靠在树旁，歇一歇。',看:'把手放在眼睛上方，往远处看。',鱼:'上面像鱼头，中间像鱼肚，下面像鱼尾。',爸:'上面是“父”，下面是“巴”。',男:'上面一个“田”，下面一个“力”。',工:'上下两横，一竖把它们连起来。',土:'上横短，下横长，竖笔站在正中央。',石:'长撇下面藏着一个“口”。',字:'宝盖头像小屋，下面住着“子”。',机:'左边一个“木”，右边一个“几”。',雷:'“雨”落在“田”上，轰隆隆。',手:'上面一撇，两横下面弯个钩。',门:'第一笔是小点，最后一笔横折钩。',王:'三条横线被一竖串起来。',本:'在“木”的下方加一小横。',尖:'上面小，下面大，就像尖尖的笔头。'
}
const parts=[
 ['河江海沙洲汽汁汤洋泪波池洗游泳温流油洒泥浪清滴满漏浇汗消洁深淋浓浴酒滑湾湖汤滩渡液湿漠混澡','氵','左边三点水，想想它和水有什么联系。'],
 ['挑找打推拉搬抱拍指挂挤扫拖摸抬掉挖捡排拌插接摇扳握投擦掘搅摘操拼播托技摄提护拧','扌','提手旁在左边，试着用手做动作。'],
 ['你他休住体什伙位候们伴作做件像使修信保便倒低仙借仔传但','亻','单人旁在左边，像一个侧身站着的人。'],
 ['花草芽苹菜葡萄莲药荷蓝葵葱茄菱菇蕉蒜蘑落芦菠萝蔬薯葫藕茶英芒萨','艹','最上面是草字头，像两棵并排的小草。'],
 ['桔桃树林松枫板桥校椅样根棒梯杆柜楼柄橘桶棉枝橡极枕柠檬柳柿棕棚棋械村','木','木字旁在左边，最后一笔捺变成了点。'],
 ['话讲说请谢认词让读谁语许课诗该试记识订误计诉诊调','讠','左边言字旁，先写点，再写横折提。'],
 ['叫吃喝吧吗呢哪呼呀啊吹唱响吵听嘴哈咖啡味喷','口','看左边的小“口”，像一张嘴。'],
 ['蛙蚁蜗蜘蝴蝶蚂蜂虾蟀蚊蛇蜡蝇螺虹蟋蝙蝠蚯蚓蛛','虫','虫字旁在左边，找找它的最后一点。'],
 ['跑跳跟路踢蹦','足','左边是足字旁，想想我们的小脚。'],['饭饮饺饼饿饱馒','饣','左边食字旁，想一想吃东西的情景。'],
 ['钢镜银针锁铜铁钥铃钱铛钻铅链锯锤锅错锚钩钟','钅','左边是金字旁，许多金属物品都有它。'],
 ['睡睛眼盯','目','左边是“目”，想一想眼睛能做什么。'],
 ['猪独猴狮猛狼狐狸猩','犭','左边是反犬旁，右边藏着另一个部件。'],
 ['姐妈妹她奶姨娃','女','左边有个女字旁，最末一横向右上提。'],
 ['晴明晚昨时暖映晒','日','左边是个“日”，像挂在天上的太阳。'],
 ['脚脸脏肚腿胖膀脑肥腰','月','左边是月字旁，找找身体上的这个部位。'],
 ['心想总您思志忘恐感意忠','心','下面有个“心”，想象心里的感受。'],
 ['雪雷雾露','雨','上面是雨字头，四个小点像雨滴。'],
 ['轻较转软轮输轨辆','车','左边是车字旁，最后一笔向右上提。'],
 ['运连送过进近远这迎迟道造退递迷','辶','找找下面的走之，最后一捺托起整个字。'],
 ['情怕忙快惊慢怪惯','忄','左边是竖心旁，想一想心里的感受。'],
 ['红绿纸线织级细给结绳终组经续练绵','纟','绞丝旁像绕起来的丝线，最后一笔是提。'],
 ['空家宝室实它安字寒宅官害察完','宀','上面有个宝盖头，想象下面的部件住在小屋里。'],
 ['篇第笔筒筝篮管算筷笛签笼竿箭','竹','竹字头在上面，两边都从一撇开始。'],
 ['蛋蚕螃蟹蠢','虫','在字里找一找，哪里藏着一个“虫”？'],
 ['鸭鸡鹅鸽鹦鹉鸥','鸟','右边有个“鸟”，看看里面的一点像不像眼睛。'],
 ['问间闹闻闭闪','门','看一看，哪个部件藏在“门”里面？'],
 ['园因图团国回困圆围','囗','大口框包住里面的部分，最后再写底下的一横。'],
 ['孩孙','子','左边是子字旁，最后一横向右上提。'],
 ['站部亲音童竞','立','在字形上方或左边找一找“立”。'],
 ['肌臂','月','找找字里的“月”，再指指身体的这个部位。'],
 ['太犬','丶','把那个小点遮住，再看一看字形有什么变化。']
]
function explain(h,n) {
  if(origins[h])return ['字的来历',origins[h]]
  if(hints[h])return ['记字妙招',hints[h]]
  for(const [chars,part,text] of parts)if(chars.includes(h)&&part!==h)return ['记字妙招',text]
  return ['动手写',`跟着蓝色的笔画写一遍，数一数是不是${n}画？`]
}
function roman(s){
  const raw=s.toLowerCase().replace(/u:/g,'v').normalize('NFD').replace(/u\u0308/g,'v')
  const tone=[...raw].map(c=>'\u0304\u0301\u030c\u0300'.indexOf(c)+1).find(Boolean)
  return raw.replace(/[\u0300-\u036f]/g,'')+(tone&&!/\d/.test(raw)?tone:'')
}
function lookup(cards,text){
  const q=text.normalize('NFKC').replace(/[\s“”‘’。，！?？]/g,'').replace(/^(我想认识|我想学|我想查|我想读|教我读|教我|学写|认识)(?=.)/,'')
  if(!q)return []
  if(/^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ:]+[1-5]?$/i.test(q)){
    const p=roman(q)
    return cards.filter(d=>{
      const v=roman(d[1])
      return /\d/.test(p)?p===(/\d/.test(v)?v:v+'5'):p===v.replace(/\d/g,'')
    })
  }
  if(!/^[\u3400-\u9fff]+$/.test(q))return []
  const chars=/的.$/.test(q)?q.slice(-1):q
  const letters=Array.from(chars,h=>cards.find(d=>d[0]===h)).filter(Boolean)
  return [...new Set([...letters,...(q.length>1?cards.filter(d=>d[2]===q):[])])]
}
let pens
function loadPen(cards){
  return pens??=(async()=>{
    const data=PEN?Uint8Array.from(atob(PEN),c=>c.charCodeAt(0)):new Uint8Array(await (await fetch('pen.bin')).arrayBuffer())
    const map=new Map()
    let pos=data.indexOf(10)+1
    for(const d of cards){
      const paths=[]
      for(let i=0;i<d[6];i++){
        const len=data[pos++]*2
        paths.push(data.subarray(pos,pos+len));pos+=len
      }
      map.set(d[0],paths)
    }
    if(pos!==data.length)throw Error('pen.bin')
    return map
  })().catch(()=>{pens=undefined;return null})
}
function paint(canvas,d,promise,seconds=0){
  let frame,cancel=false
  canvas.hidden=true
  canvas.nextElementSibling.hidden=false
  promise.then(all=>{
    if(cancel||!all)return
    const paths=all.get(d[0])
    const ctx=canvas.getContext('2d')
    canvas.hidden=false;canvas.nextElementSibling.hidden=true
    ctx.setTransform(600/256,0,0,600/256,0,0)
    ctx.lineWidth=15;ctx.lineCap='round';ctx.lineJoin='round'
    const start=performance.now()+(seconds?100:320)
    const perStroke=seconds?Math.min(430,(seconds*1000-540)/paths.length):paths.length>12?310:470
    const draw=now=>{
      const t=Math.max(0,(now-start)/perStroke)
      ctx.clearRect(0,0,256,256)
      function stroke(p,f,color){
        ctx.beginPath()
        ctx.moveTo(p[0],p[1])
        const end=f*(p.length/2-1)
        for(let j=1;j<=Math.ceil(end);j++){
          const a=Math.min(1,end-j+1),k=j*2
          ctx.lineTo(p[k-2]*(1-a)+p[k]*a,p[k-1]*(1-a)+p[k+1]*a)
        }
        ctx.strokeStyle=color;ctx.stroke()
      }
      paths.forEach(p=>stroke(p,1,seconds?'#a9bfdc':'#d7e5f5'))
      paths.forEach((p,i)=>{if(t>i)stroke(p,Math.min(1,(t-i)*1.23),t-i<1?'#168cfc':'#183d78')})
      if(t<paths.length)frame=requestAnimationFrame(draw)
      else{
        canvas.hidden=true
        canvas.nextElementSibling.hidden=false
      }
    }
    frame=requestAnimationFrame(draw)
  })
  return ()=>{cancel=true;cancelAnimationFrame(frame)}
}
module.exports={paint,loadPen,explain,lookup,roman}
