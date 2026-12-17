const assert=require('node:assert/strict')
const {Ride,required}=require('./ride')
const {route,chapters,medals,rescueSave}=require('./route')
const lines=require('./voices')
function advance(run,dt){
  for(let i=0;i<dt-.00001;i+=.05)run.tick(Math.min(.05,dt-i))
}
function pilot(run){
  const o=run.item
  const paw=run.stars.find(s=>s.kind==='paw'&&!s.gone&&s.x>run.x-.8)
  if(paw&&paw.x-run.x<5.5&&paw.x-run.x<run.remaining&&run.mode===1){
    const side=Number(paw.y<2)
    if(run.side!==side)run.power(side)
  }else if(o&&o.name!=='+'&&run.remaining<8&&run.mode===o.mode&&run.side!==required(o))run.power(required(o))
  if(run.mode!==1&&paw&&paw.x-run.x<run.speed*.53&&paw.x>run.x+.25&&(!run.airborne||run.y<.96&&run.vy<0))run.jump()
}
function complete(run,lazy,dt){
  run.start()
  for(let i=0;i<188/dt&&run.phase!=='done';i++){
    if(!lazy)pilot(run)
    else if(run.hint)run.power(run.instruction)
    const x=run.x
    run.tick(dt)
    assert(run.x>=x&&run.y>=0&&Number.isFinite(run.size),'stable movement')
  }
  assert.equal(run.phase,'done',JSON.stringify([run.level,run.lap,run.item?.name,run.cargo,run.x]))
}
function verify(){
  const seen=new Set()
  let checkpoints=0
  assert.equal(chapters.length,6)
  for(let level=0;level<6;level++)for(let lap=0;lap<2;lap++){
    const course=route(level,lap),alt=route(level,lap+1)
    assert.notDeepEqual(course.items.map(c=>c.name),alt.items.map(c=>c.name))
    assert.deepEqual(course.stars.filter(s=>s.kind==='paw').map(s=>s.id),[0,1,2])
    assert(lines['intro'+level]&&lines['rescue'+level])
    for(const item of course.items){
      assert(item.name==='+'||lines[item.name])
      assert(lines['try'+item.mode]&&lines['band'+item.mode])
    }
    const events=[],saves=[]
    const run=new Ride(level,lap,(event,v)=>{
      events.push(event)
      if(event==='solve'){
        saves.push(run.checkpoint())
        seen.add(v.name)
      }
    })
    run.tick(.22)
    assert.equal(run.x,0)
    complete(run,false,.05)
    assert.equal(run.mask,7,'All medals attainable in '+level+'/'+lap)
    assert(run.reward>=9&&run.reward<35)
    run.power(1);run.jump();advance(run,2)
    for(const name of ['rescue','done'])assert.equal(events.filter(s=>s===name).length,1)
    assert.equal(saves.length,course.items.length)
    assert.equal(run.checkpoint(),null)
    // A child can finish by waiting for a hint and using only the two
    // glyphs. No timing challenges or collectible is required for rescue.
    complete(new Ride(level,lap),true,.143)
    for(const cp of saves){
      const save=rescueSave({clears:{[level]:lap},trips:{[level]:cp}})
      assert.deepEqual(save.trips[level],cp)
      const other=new Ride(level,lap,()=>{},save.trips[level])
      assert(other.resumed)
      assert.equal(other.index,cp.index)
      assert.equal(other.mask,cp.mask)
      complete(other,true,.191)
      checkpoints++
    }
  }
  assert.equal(seen.size,18)
  const run=new Ride(0)
  run.start()
  advance(run,1.91)
  const wait=run.x
  assert.equal(run.hint,false)
  run.power(0)
  advance(run,5)
  assert.equal(run.hint,true)
  assert.equal(run.x,wait)
  assert.equal(run.notes,0)
  assert.equal(run.used.size,0)
  run.jump();advance(run,1.14)
  assert.equal(run.items[0].result,'over')
  const big=new Ride(0)
  big.power(1);advance(big,2.63)
  assert.equal(big.items[0].result,'biscuit')
  assert.equal(big.used.has('大'),true)
  const sprout=new Ride(2,1)
  sprout.power(0);advance(sprout,2)
  assert.equal(sprout.items[0].result,'sprout')
  const pop=new Ride(2,1)
  pop.power(1);advance(pop,2)
  assert.equal(pop.items[0].result,'popcorn')
  const magnet=new Ride(3)
  magnet.power(0);advance(magnet,2.19);magnet.power(1)
  assert.equal(magnet.cargo,'gear')
  advance(magnet,5)
  assert.equal(magnet.cargo,'')
  assert.equal(magnet.index,2)
  const corrupt=rescueSave({next:57,clears:[-2],paws:[99,-1,3],trips:[{level:0,index:934,lap:0},null]})
  assert.equal(corrupt.next,5);assert.equal(medals(corrupt),5)
  assert.equal(corrupt.trips.filter(Boolean).length,0)
  assert.equal(corrupt.clears[0],0)
  console.log('PASS 6 rescues, 12 routes with perfect and assisted runs,',checkpoints,'safe restarts, vault and sprouting corn')
}
if(require.main===module)verify()
module.exports=verify
