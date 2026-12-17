// A second page of the station. Keeping the original route indices
// means a child can resume a saved ride after installing this version.
const cast=['小狗','小猫','小兔','小鸡','星星','星鲸']
const kinds=['dog','cat','rabbit','bird','star','whale']
const obstacles={
  hive:[0,'蜂蜜',2.28,'蜂蜜挂得高，伸长小爪子！'],
  awning:[1,'矮桥',2.04,'遇到矮桥，把长臂缩短。'],
  peach:[0,'桃子',2.34,'树上的桃子，伸长胳膊摘下来。'],
  ribbon:[1,'彩带',2.11,'彩带下面有空隙，把长臂缩短！'],
  cloudstep:[0,'云朵',2.12,'身体变轻，踩着云朵飞！'],
  pedal:[1,'踏板',1.96,'变重一点，把踏板压下去。'],
  balloonbridge:[0,'气球',2.03,'变轻，让气球带我们飞过去！'],
  stamp:[1,'印章',1.94,'变重，用力盖个小脚印！'],
  boulder:[0,'石球',2.336,'把大石球推走吧！'],
  drawbar:[1,'拉环',3.053,'拉一拉圆环，打开小门！'],
  blockcar:[0,'小车',2.401,'推着小车往前走。'],
  carrot:[1,'萝卜',3.074,'抓住叶子，把萝卜拉出来！'],
  pallet:[1,'木箱',2.614,'降下叉子，从下面叉起木箱！'],
  shelf:[0,'货架',2.569,'升高叉子，把木箱送上货架！'],
  parcel:[1,'包裹',2.61,'把叉子降下来，接住包裹。'],
  mail:[0,'邮箱',2.57,'把包裹送进上面的邮箱。'],
  stream:[0,'小河',2.488,'吹冷风，把小河冻成一座冰桥。'],
  popsicle:[0,'冰棒',2.376,'把果汁变冷，做一根冰棒！'],
  snowball:[1,'雪球',2.413,'吹热风，融化大雪球！'],
  toast:[1,'面包',2.311,'吹热风，烤面包！'],
  nearhoop:[0,'近筐',4.298,'篮筐离得近，轻轻投。'],
  farhoop:[1,'远筐',6.196,'篮筐离得远，投远一点！'],
  nearbell:[0,'近铃',4.32,'轻轻一扔，敲响近处的铃铛。'],
  farbell:[1,'远铃',6.24,'把球扔得远一点，敲响远处的铃铛。']
}
const levels=[
  ['蜂蜜树屋','长短','伸长 缩短','16b484 ff8731',2,
    'hive awning + * peach ribbon * awning hive + * peach awning',
    'peach ribbon * hive awning + * peach hive ribbon * awning',
    '小狗想吃蜂蜜，试试伸长和缩短！','伸长摘果子，缩短过矮桥。'],
  ['气球山谷','轻重','变轻 变重','1ca4dd 834bdd',0,
    'cloudstep pedal * stamp balloonbridge * cloudstep stamp + * pedal',
    'balloonbridge stamp * pedal cloudstep + * balloonbridge pedal * stamp',
    '小猫在山谷里，带它飞回家！','变轻能飞起来，变重压下去。'],
  ['萝卜农场','推拉','推开 拉回','ee9023 2cbfa4',2,
    'boulder drawbar * carrot blockcar + * drawbar boulder * carrot',
    'carrot blockcar * boulder drawbar * blockcar carrot + * boulder',
    '小兔来拔萝卜，快去帮忙吧！','往前推，往回拉。'],
  ['包裹码头','升降','升高 降下','07adaf f56e25',3,
    'pallet shelf * parcel mail + * pallet shelf * parcel mail',
    'parcel mail * pallet shelf + * parcel mail pallet * shelf',
    '帮小鸡送包裹，开动小叉车！','降下叉子接货，升高叉子放好。'],
  ['冰棒小店','冷热','变冷 加热','118bde ff5933',0,
    'stream toast * snowball popsicle + * toast stream * popsicle snowball',
    'snowball popsicle * stream toast + * popsicle snowball * stream toast',
    '星星的小店开门啦，来做冰棒吧！','吹冷风结冰，吹热风融化。'],
  ['星际投篮','近远','投近 投远','9554e3 f23e78',5,
    'nearhoop farhoop * nearbell farbell + * farhoop nearbell * farbell nearhoop',
    'farbell nearhoop * nearbell farhoop + * nearhoop farbell * farhoop nearbell',
    '快来打篮球，试试能投多远！','近处轻轻投，远处用力投。']
]
const voices=Object.fromEntries(Object.entries(obstacles).map(([id,a])=>[id,a[3]]))
const chapters=levels.map(([name,pair,words,colors,theme,course,encore,intro,guide],n)=>{
  const id=n+6,calls=['power'+id+'L','power'+id+'R']
  words=words.split(' ')
  voices['intro'+id]=intro
  voices['try'+id]=guide
  voices['rescue'+id]=n===5?'大家都平安到家了！':cast[n]+'安全到家！'
  voices[calls[0]]=['伸长！','变轻！','用力推开！','再升高一点！','变冷了！','投近一点！'][n]
  voices[calls[1]]=['缩短！','变重了！','拉回来！','降下来！','加热！','把球投远一些！'][n]
  return {name,pair,words,colors:colors.split(' '),calls,pet:cast[n],kind:kinds[n],theme,course,encore}
})
// A second context for the same two characters. The band uses sound,
// distance and small mechanical instruments instead of road obstacles.
const instruments=[
  ['长音 短音','吹一声长的，再吹一声短的！','长长的音。','短短的音。'],
  ['轻轻敲 重重敲','轻轻敲，重重地敲，听听鼓声！','轻轻敲。','重重地敲！'],
  ['推回去 拉开','推一推，拉一拉，手风琴响啦！','往里推一推！','往外拉一拉！'],
  ['上升 下降','跟着琴声，升上去，降下来！','往上升！','往下降！'],
  ['冷饮 热饮','小杯子里，冷饮加冰，热饮冒气！','冷饮加冰。','热饮冒气。'],
  ['走近 走远','小伙伴走近了，还是走远了？','走近一点。','走远一点。']
].map(([words,intro,a,b],k)=>{
  const mode=k+6,calls=['note'+mode+'L','note'+mode+'R']
  voices['band'+mode]=intro
  voices[calls[0]]=a;voices[calls[1]]=b
  return {words:words.split(' '),calls}
})
module.exports={obstacles,chapters,voices,instruments}
