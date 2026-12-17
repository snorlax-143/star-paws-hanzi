// Each example is registered by its full spelling, never inferred from the
// character, a card number, or an image. Fail on unknown or duplicate words.
const models=new Map()
const effects={
  sea:'drop',park:'jump',room:'bell',road:'knock',fall:'jump',snow:'sneeze',
  sky:'fly',pond:'drop',stadium:'jump',night:'shine',dusk:'sing'
}
function register(type,theme,subject,words,draw,opts={}){
  const fx=effects[theme]
  if(!fx)throw Error('Unknown setting '+theme)
  for(const word of words.trim().split(/\s+/)){
    if(models.has(word))throw Error('Duplicate model '+word)
    models.set(word,{type,theme,subject,draw,word,turntable:!!opts.turntable,beat:[opts.at??1.48,opts.fx||fx],voice:opts.voice})
  }
}
const model=(...args)=>register('实物模型',...args)
const action=(...args)=>register('动作场景',...args)
const idea=(...args)=>register('关系演示',...args)
// A second vocabulary item can genuinely describe the same action. List
// those pairings explicitly and keep the source word in the audit trail.
function reenact(words,source,category=idea){
  const target=models.get(source)
  if(!target)throw Error('Unknown scene to reuse '+source)
  category(target.theme,'与「'+source+'」共用 · '+target.subject,words,
    (v,t,q,_word,h)=>target.draw(v,t,q,source,h),
    {at:target.beat[0],fx:target.beat[1],voice:target.voice,turntable:target.turntable})
}
const kit={model,action,idea,reenact}
require('./site')(kit)
require('./herd')(kit)
require('./nature')(kit)
require('./aquatic')(kit)
require('./life')(kit)
require('./pantry')(kit)
require('./wild')(kit)
require('./workshop')(kit)
require('./tech')(kit)
require('./town')(kit)
require('./outdoors')(kit)
require('./school')(kit)
require('./math')(kit)
require('./wardrobe')(kit)
require('./furniture')(kit)
require('./body')(kit)
require('./festival')(kit)
require('./sport')(kit)
require('./family')(kit)
require('./causes')(kit)
require('./social')(kit)
module.exports={models}
