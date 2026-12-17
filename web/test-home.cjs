const assert=require('node:assert/strict')

// Use the actual hit regions. The picture, title and the small selector
// above the picture intentionally have different destinations.
module.exports=async function home(p){
  const tap=(x,y)=>p.mouse.click(.8*x,.8*y)
  const active=()=>p.evaluate(()=>sim.g.teacher.active)
  const goHome=()=>p.evaluate(()=>{
    const {g}=sim
    g.navigate('map');g.draw()
  })
  const words=await p.evaluate(()=>{
    const {g}=sim,seen=[]
    const old=g.rescue.next,coins=g.money
    for(let i=0;i<12;i++){
      g.age=i*6+2.2
      g.rescue.next=i
      g.draw()
      const demo=g.ui.demo
      if(demo.car.level!==i)throw Error('Wrong home ride')
      if(!seen.includes(demo.showing))seen.push(demo.showing)
    }
    g.rescue.next=old
    if(g.money!==coins||g.siteStamps.length||g.shows.length||g.rescue.clears.some(Boolean))throw Error('Preview changed the save')
    return seen.join('')
  })
  assert.equal(words,'狗土木伞马球石瓜雨云')
  await tap(1180,335)
  assert.equal(await active(),'lesson')
  assert.equal(await p.textContent('.example h2'),'泥土')
  const contextLoss=await p.evaluate(async()=>{
    const {g}=sim,film=g.teacher.film,home=g.ui.demo
    const lose=async stage=>{
      const ext=stage.gl?.getExtension('WEBGL_lose_context')
      if(!ext)return false
      await new Promise((resolve,reject)=>{
        const id=setTimeout(()=>reject(Error('Lost context was never handled')),4000)
        stage.canvas.addEventListener('webglcontextlost',()=>{clearTimeout(id);resolve()},{once:true})
        ext.loseContext()
      })
      return true
    }
    const lesson=await lose(film.scene.r)
    if(lesson&&(film.scene.r.gl||!film.active||!film.canvas.isConnected))throw Error('No model after WebGL loss')
    film.moveToy(.4);film.paint()
    const map=await lose(home.r)
    if(map&&home.r.gl)throw Error('No previews after WebGL loss')
    return {lesson,map}
  })
  await goHome()
  await tap(1180,538)
  assert.equal(await active(),'gallery')
  await goHome();await tap(673,179)
  assert.equal(await active(),'station')
  await goHome();await tap(420,337)
  assert.equal(await active(),'rescue')
  await goHome();await tap(229,697)
  assert.equal(await active(),'fleet')
  await goHome();await tap(1369,697)
  assert.equal(await p.evaluate(()=>sim.g.scene),'garage')
  await goHome();await tap(609,697)
  assert.equal(await p.evaluate(()=>sim.g.overlay),'draw')
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(()=>sim.g.overlay),'')
  return {previews:words.length,routes:12,contextLoss}
}
