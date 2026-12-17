// A card with one target is a bring-the-prop job. With several targets,
// the child can sweep across the objects in any order, including with a pad.
const {groups:old,items}=require('../stories')
const groups=old.concat([
  ['小小农场','土木石田禾'],['天气魔法','日月云雨雪'],['动物朋友','牛马羊鱼虫'],
  ['花园厨房','花草果米叶'],['生活发明','灯伞船球笔'],['海边野餐','瓜骨鸟贝爪']
])
// Keep the original deep-link numbers, but put the concrete nouns on
// the first row, ahead of the counting and mixed starter collections.
const showOrder=[0,6,7,8,9,10,11,1,4,5,2,3]
const playbills={
  土:['park','泥土','给泥土浇点水，看看谁会钻出来！'],
  木:['park','木头','把木头搭在小河上，帮小狗过河。'],
  石:['park','石头','搬开三块石头，找找小螃蟹。',3],
  田:['pond','水田','把水引到四块水田里！',4],
  禾:['park','禾苗','扶起风吹倒的禾苗吧！',3],
  日:['sky','日出','拉太阳一把，让它从山后升起来。'],
  月:['night','月亮','把三颗小星星送到月亮身边。',3],
  云:['sky','白云','把白云送到小兔子的头顶。'],
  雨:['park','下雨','挤一挤三朵云，给小花下点雨！',3],
  雪:['snow','雪花','接住雪花，堆一个大雪人！',4],
  牛:['park','奶牛','奶牛饿了，请它吃青草吧！'],
  马:['park','小马','给小马装上四只小马蹄铁。',4],
  羊:['park','小羊','帮小羊剪羊毛，织一条围巾。',4],
  鱼:['pond','小鱼','送小鱼回池塘，可别溅我一身水呀！',3],
  虫:['park','虫子','找找叶子上的小虫子！',3],
  花:['park','花朵','帮蜜蜂采花蜜，让每朵花都笑起来。',3],
  草:['park','小草','给小草浇浇水，长高高！',4],
  果:['park','苹果','摇一摇苹果树，把苹果装进篮子里。'],
  米:['room','大米','把大米倒进锅里，香喷喷的米饭就好啦！'],
  叶:['fall','落叶','扫起落叶，让小狗跳进去吧！',5],
  灯:['room','台灯','拉一下灯绳，点亮台灯。'],
  伞:['park','雨伞','下雨啦！快把雨伞送给小猫！'],
  船:['pond','小船','给小船扬起帆，出发去小岛！'],
  球:['stadium','篮球','把篮球投进篮筐里！'],
  笔:['room','铅笔','动动铅笔，画出一颗星星！',5],
  瓜:['park','西瓜','切开西瓜，和小伙伴分着吃吧！'],
  骨:['park','骨头','把骨头送给小狗，看看它的尾巴！'],
  鸟:['park','小鸟','把小鸟送回树上的鸟窝。'],
  贝:['pond','贝壳','打开三个贝壳，找一找珍珠！',3],
  爪:['park','爪子','给每只小爪子洗洗泥巴吧！',4]
}
const shows={...items}
for(const [h,[theme,word,job,n]] of Object.entries(playbills))shows[h]={theme,word,job,n}
const prompt=d=>playbills[d.hanzi]?'site/noun'+d.hanzi:'t'+d.rank
module.exports={groups,showOrder,playbills,shows,prompt}
