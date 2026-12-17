// The focus character always keeps its own narration and writing, even
// when a related card can share an existing six-second film.
const {models}=require('./toybox/catalog')
const reprises={小鸟:'小',飞机:'飞',高山:'山',爱心:'心',汽车:'车',八只小鸡:'八',一颗星:'一',
  刷牙:'牙',车轮:'车',种树:'大',摘苹果:'五',望远镜:'目',爆米花:'火'}
function castRoutine(d){
  const model=models.get(d.word)
  if(!model)throw Error('Missing teaching scene: '+d.word)
  return model
}
module.exports={reprises,castRoutine}
