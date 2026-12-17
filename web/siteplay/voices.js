const {jobs}=require('./fleet')
const lines={
  pets:'选一只喜欢的萌宠，一起出发吧！',
  yard:'今天想开什么车？点一点，让它动起来！',
  done:'完工啦！又认识了一组字。',
  turn:'换辆车，再试一试吧。',
  pause:'点一下，看看会发生什么。',
  sprout:'小芽钻出泥土，伸了一个大懒腰！',
  ready:'轮到你啦！'
}
const calls=[
  '挖起泥土 再举高一点 泥土装车啦',
  '推土机出发 再往前推 把土坡推平',
  '铲起石头 举高一点 石头装车啦',
  '倒车请注意 车斗抬起来 卸下石料',
  '向前进 滚筒来压路 路面压实啦',
  '加点材料 搅拌起来 把它倒出来',
  '挂上钩子 吊起木头 轻轻放下',
  '叉起箱子 再抬高一点 稳稳放下',
  '打开水阀 开始洒水 花儿开花了',
  '慢慢升高 修好路灯 路灯点亮了',
  '放下铲子 刮平土坡 抬起铲子',
  '倒入材料 摊开铺好 把小路铺平',
  '挖一条沟 转过身来 装满泥土',
  '钻头旋转 向下钻孔 提起钻头',
  '小车转弯 装上皮球 送球给小狗',
  '刷子转起来 清扫落叶 树叶收好了',
  '挂好钩子 钢梁起吊 慢慢落下',
  '平台升高 摘个苹果 平台下降'
]
for(const [i,job] of jobs.entries()){
  lines['intro'+i]=job.cue
  for(let j=0;j<3;j++)lines['act'+i+'_'+j]=calls[i].split(' ')[j]+'！'
}
for(const [h,[,,prompt]] of Object.entries(require('./bills').playbills))lines['noun'+h]=prompt
for(const [k,v] of Object.entries(require('../rescue/expansion').voices))lines['run_'+k]=v
module.exports=lines
