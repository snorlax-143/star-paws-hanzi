// These are alternate uses of existing characters, never separate ranks.
// Each row pairs the five characters in fleet.js with five different things
// to notice on that vehicle. The optional number is the pose of the mechanism
// that best illustrates the word (0 at rest, 1/2/3 after each of the moves).
const {jobs}=require('./fleet')
const vocabulary=[
  '挖土 泥土 挖掘 挖掘机 装车',
  '推土 土坡 推平 地面 推土机',
  '装车 装载机 石头 石料 机器',
  '卸料 车斗 自卸车 石子 石料',
  '压路 路面 压路机 压实 平坦',
  '搅动 搅拌 混合 凝固 混凝土',
  '吊起 重物 汽车 起重机 吊车',
  '叉起 举起 货物 叉车 箱子',
  '洒水 水滴 洒水车 开花 马路',
  '举高 升高 高空 工作 作业车',
  '刮平 地面 平地机 泥土 修路',
  '铺路 路面 摊开 铺平 摊铺机',
  '挖沟 挖掘 装土 装载 机器',
  '钻孔 圆孔 旋转 旋挖钻机 钻机',
  '转弯 拐弯 滑移 移动 装球',
  '清扫 路面 清洁 扫路车 落叶',
  '履带 履带起重机 起吊 重物 起重机',
  '升高 下降 剪刀 交叉 平台'
].map(row=>row.split(' '))

const sense={
  机:'能帮人干活的机器',起:'从低处往高处去',实:'紧紧地挤在一起',自:'不用人帮忙就能做到',
  空:'离地面很高的地方',作:'做事情，干活',业:'这里说的是要做的活儿',钻:'一边转，一边往里打洞',
  孔:'小洞',转:'改变方向',扫:'用刷子把脏东西弄走',清:'这里是干净的意思',剪:'这里指两片刀刃开合的样子',
  台:'可以站人或放东西的平面'
}
const dictionary={
  挖土:['wā tǔ','dig','长臂弯一弯，铲斗来挖土。',.76],
  泥土:['ní tǔ','some soil','看，棕色的泥土堆起来了。',.08],
  挖掘:['wā jué','dig','铲斗向下挖掘，挖出一堆土。',.95],
  挖掘机:['wā jué jī','excavator','挖掘机伸出长长的手臂。',1.84],
  装车:['zhuāng chē','load a truck','铲斗举高，准备装车啦！',2.5],
  推土:['tuī tǔ','push dirt','大铲子在前面推土。',1],
  土坡:['tǔ pō','a dirt hill','前面有个小土坡。',.05],
  推平:['tuī píng','flatten','再推一下，土坡就推平了。',2.91],
  地面:['dì miàn','ground','铲子贴着地面走。',1.73],
  推土机:['tuī tǔ jī','bulldozer','推土机推着泥土往前走。',1.3],
  装载机:['zhuāng zài jī','wheel loader','装载机的铲子真大！',1.6],
  石头:['shí tou','rocks','一铲子能装几块石头呢？',.72],
  石料:['shí liào','stone','这些石料可以用来修路。',2.71],
  机器:['jī qì','machine','有了这台机器，干活儿快多了。',1.35],
  卸料:['xiè liào','unload','车斗翘起来，开始卸料。',2.4],
  车斗:['chē dǒu','truck bed','石头都装在车斗里。',.1],
  自卸车:['zì xiè chē','dump truck','自卸车能自己把石头倒出来。',1.77],
  石子:['shí zi','pebbles','小石子骨碌碌地滚下来了。',2.95],
  压路:['yā lù','roll the road','胖滚筒在前面压路。',1.18],
  路面:['lù miàn','road surface','你看，车子开过的路面变样了。',2.48],
  压路机:['yā lù jī','road roller','压路机有一个大滚筒。',.22],
  压实:['yā shí','pack down','滚筒把松松的石子压实了。',2.21],
  平坦:['píng tǎn','flat','小路变得真平坦！',2.98],
  搅动:['jiǎo dòng','stir','大罐子一转，里面的材料就搅动起来。',1.33],
  搅拌:['jiǎo bàn','mix','搅拌车边走边搅拌。',1.86],
  混合:['hùn hé','mix together','水泥、沙子和水混合在一起。',.41],
  凝固:['níng gù','harden','等它凝固了，摸起来就硬硬的。',2.96],
  混凝土:['hùn níng tǔ','concrete','灰色的混凝土从槽里流出来。',2.52],
  吊起:['diào qǐ','lift','钩子把大木头吊起来了。',1.6],
  重物:['zhòng wù','heavy load','吊臂把重物送到高处。',1.98],
  汽车:['qì chē','truck','这辆汽车背着一根长吊臂。',.23],
  起重机:['qǐ zhòng jī','crane','起重机的钩子慢慢落下来。',2.62],
  吊车:['diào chē','mobile crane','吊车伸出长长的吊臂。',.9],
  叉起:['chā qǐ','pick up','用两根长叉子叉起木箱。',1.29],
  举起:['jǔ qǐ','lift up','苹果箱被高高举起。',1.94],
  货物:['huò wù','cargo','这箱苹果就是要运走的货物。',.32],
  叉车:['chā chē','forklift','叉车前面有两根长叉子。',.09],
  箱子:['xiāng zi','box','把箱子轻轻放下来。',2.91],
  洒水:['sǎ shuǐ','spray water','打开水阀，开始洒水！',1.26],
  水滴:['shuǐ dī','water drops','亮晶晶的水滴飞出来了。',1.84],
  洒水车:['sǎ shuǐ chē','water truck','洒水车肚子里装满了水。',.15],
  开花:['kāi huā','bloom','小苗喝饱水，开花啦！',2.98],
  马路:['mǎ lù','road','洒水车沿着马路洒水。',2.25],
  举高:['jǔ gāo','lift up','把小小修理工举高一点。',.67],
  升高:['shēng gāo','go up','小平台慢慢升高。',.92],
  高空:['gāo kōng','high up','小平台把修理工送到了高空。',1.19],
  工作:['gōng zuò','work','修理工的工作是修路灯。',1.88],
  作业车:['zuò yè chē','bucket truck','作业车帮忙把路灯修好了！',2.98],
  刮平:['guā píng','level','长长的刀片把泥土刮平了。',1.88],
  平地机:['píng dì jī','grader','平地机的肚子下面藏着一把刮刀。',1.25],
  修路:['xiū lù','build a road','平地机来帮忙修路。',2.73],
  铺路:['pū lù','pave a road','把材料倒进去，开始铺路！',.49],
  摊开:['tān kāi','spread out','把一堆材料摊开，铺成薄薄的一层。',1.87],
  铺平:['pū píng','pave flat','小路一点一点铺平了。',2.94],
  摊铺机:['tān pū jī','road paver','摊铺机把材料铺在路上。',1.16],
  挖沟:['wā gōu','dig a ditch','小铲斗弯下来挖沟。',.61],
  装土:['zhuāng tǔ','scoop dirt','车子转个身，用大铲子装土。',2.55],
  装载:['zhuāng zài','load','前面的大铲子能装载泥土。',2.95],
  钻孔:['zuān kǒng','drill a hole','钻头往下钻，正在钻孔呢！',1.69],
  圆孔:['yuán kǒng','round hole','钻头提起来，露出一个圆孔。',2.99],
  旋转:['xuán zhuǎn','spin','钻头像陀螺一样旋转。',.95],
  旋挖钻机:['xuán wā zuàn jī','rotary drilling rig','旋挖钻机能把地下的泥土挖出来。',2.56],
  钻机:['zuàn jī','drilling rig','钻机上有一根高高的杆子。',.12],
  转弯:['zhuǎn wān','turn','小车转弯，去找小狗。',.5],
  拐弯:['guǎi wān','turn a corner','小车一拐弯，就看见小狗了。',.84],
  滑移:['huá yí','skid','车轮在地上滑移，小车就转过来了。',.39],
  移动:['yí dòng','move','看，铲子带着皮球一起移动。',2.39],
  装球:['zhuāng qiú','load the ball','把铲子放低，来装球！',1.83],
  清扫:['qīng sǎo','sweep','两把圆刷子在清扫落叶。',1.51],
  清洁:['qīng jié','clean','刷子转一转，马路真清洁。',2.92],
  扫路车:['sǎo lù chē','street sweeper','扫路车一边走，一边扫。',1.03],
  落叶:['luò yè','fallen leaves','路上铺满了金黄的落叶。',.08],
  履带:['lǚ dài','tracks','一圈履带包住了小轮子。',.29],
  履带起重机:['lǚ dài qǐ zhòng jī','crawler crane','履带起重机稳稳地站在地上。',1.14],
  起吊:['qǐ diào','hoist','挂好钩子，准备起吊！',1.41],
  下降:['xià jiàng','go down','摘到苹果，平台慢慢下降。',2.86],
  剪刀:['jiǎn dāo','scissors','支架一张一合，像把大剪刀。',.37],
  交叉:['jiāo chā','cross','两根支架交叉在一起。',1.08],
  平台:['píng tái','platform','小狗站在平台上摘苹果。',1.95]
}

function deckFor(g,i){
  const truck=g.trucks[i]
  return vocabulary[i].map((word,n)=>{
    const h=jobs[i].deck[n],d=g.by_char[h],target_index=word.indexOf(h)
    const [word_pinyin,english,sentence,pose]=dictionary[word]
    const pinyin=word_pinyin.split(' ')[target_index]
    // The course record stays unchanged. Sharing rank and strokes means
    // that learning 钻孔 still counts towards 钻 in the ordinary book.
    return {...d,yard:i,pose,word,word_pinyin,pinyin,target_index,english,sentence,
      image:word===d.word?d.image:truck.image,meaning:sense[h]||d.meaning,
      say:'site/word'+h+word,example:'site/ex'+word,en:'esite/'+word,
      meaningId:sense[h]?'site/sense'+h:'m'+d.rank}
  })
}

module.exports={vocabulary,dictionary,sense,deckFor}
