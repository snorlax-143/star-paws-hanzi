const assert=require('node:assert/strict')

// Exercise the production DOM and its projected hit targets. Moving in large
// steps also checks the interpolation used for fast swipes on a touch screen.
module.exports=async function gestures(p){
  await p.keyboard.press('9')
  await p.waitForSelector('.gallery')
  const action=id=>p.click('[data-do="'+id+'"]')
  const center=async selector=>{
    const rect=await p.locator(selector).boundingBox()
    return [rect.x+rect.width/2,rect.y+rect.height/2]
  }
  const target=i=>center('.hot[data-index="'+i+'"]')
  async function start(chapter,story){
    if(!await p.locator('.gallery').count())await p.keyboard.press('Escape')
    await action('chapter:'+chapter)
    await action('start:'+story)
    await p.keyboard.press('Enter')
    await p.waitForSelector('.playbox')
    return await p.locator('.screen.still').count()===0
  }
  async function stroke(from,through,hold=false){
    const word=await p.textContent('.spokenWord')
    await p.mouse.move(...from)
    await p.mouse.down()
    for(const i of through)await p.mouse.move(...await target(i),{steps:3})
    if(hold){
      assert(await p.locator('.playbox.won').count(),word)
      // The normal auto-advance interval is 2.5s. Hold the final sweep
      // longer than that so it cannot silently start the next lesson.
      await p.waitForTimeout(2890)
      assert(await p.locator('.playbox.won').count(),'still holding '+word)
    }
    await p.mouse.up()
    assert(await p.locator('.playbox.won').count(),word)
  }
  assert(await start(3,4),'web and software both render a 3D stage')
  await stroke(await target(0),[4,9,5],true)
  await start(3,3)
  await stroke(await target(0),[2,5,3,6,8])
  await start(5,3)
  await stroke(await center('.glove'),[0,1,2,4,3])
  for(const [chapter,story] of [[0,1],[5,0],[5,1],[5,2]]){
    await start(chapter,story)
    await stroke(await center('.glove'),[0])
  }
  await start(0,0)
  const rect=await p.locator('.playbox .screen').boundingBox()
  await p.mouse.move(...await target(0))
  await p.mouse.down()
  await p.mouse.move(rect.x+rect.width*.4,rect.y+rect.height*.65,{steps:4})
  await p.mouse.up()
  assert(await p.locator('.playbox.won').count())
  const status=await p.evaluate(()=>JSON.parse(localStorage.getItem('starpaws:journey:2')))
  assert.deepEqual(status.shows,Array.from('十九牙狗耳孩目车'))
  assert.equal(status.money,16)
  const {playbills}=require('./siteplay/bills')
  const nouns=Object.keys(playbills)
  for(const [i,h] of nouns.entries()){
    assert(await start(6+Math.floor(i/5),i%5))
    assert.equal(await p.locator('.spokenWord strong').textContent(),h)
    const count=playbills[h][3]||1
    const tool=await p.locator('.glove').isVisible()
    const sequence=Array.from({length:count},(_,k)=>k)
    await stroke(await (tool?center('.glove'):target(0)),sequence)
  }
  const current=await p.evaluate(()=>JSON.parse(localStorage.getItem('starpaws:journey:2')))
  assert.deepEqual(current.shows.slice(8),nouns)
  assert.equal(current.money,76)
  return '38 swipes, taps and drags'
}
