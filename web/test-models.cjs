const assert=require('node:assert/strict')
const {Geometry,shapes,mul,apply}=require('./diorama')
const {work}=require('./toybox/vehicles')
const Scene=require('./scene')
const {items}=require('./stories')
const {castRoutine,reprises}=require('./casting')
const {models}=require('./toybox/catalog')
const cards=require('../game/data/cards.json')
const {Job}=require('./job')
const Jobs=require('./jobs')
const {playbills}=require('./siteplay/bills')
const {jobs,readings}=require('./siteplay/fleet')
class Probe extends Geometry{
  canvas={width:1056,height:574,style:{}}
  begin(...args){
    this.count=0
    this.subject=false
    super.begin(...args)
  }
  draw(id,m,c,gloss){
    assert(shapes[id]&&id!=='souvenir',id)
    assert(m.every(Number.isFinite)&&this.matrix.every(Number.isFinite),'nonfinite '+id+' '+m)
    if(this.subject){
      const a=mul(this.matrix,m),[x,y,,w]=apply(this.vp,a[12],a[13],a[14])
      if(w>0&&Math.abs(x)<w&&Math.abs(y)<w){
        this.inView++
        this.pose+=a[12]+a[13]*1.716+a[14]*2.361+a[0]*.162+a[1]*.317
      }
    }
    assert(Number.isFinite(gloss))
    assert(/^[\da-f]{6}$/i.test(c),'bad colour '+c)
    this.count++
  }
  label(word,...params){
    assert(typeof word==='string'&&word.length>0,'empty sign')
    assert(params.slice(0,5).every(Number.isFinite))
  }
  end(){assert(this.count>5)}
}
const r=new Probe(),scene=new Scene(r)
for(let i=0;i<jobs.length;i++){
  const job=jobs[i]
  assert(job.deck.length===5&&new Set(job.deck).size===5)
  for(const h of job.deck)assert(cards.some(d=>d.hanzi===h),h)
  assert(job.steps.length===3&&job.steps.every(w=>readings[w]))
  for(const t of [0,.397,1,1.768,2,2.5,3]){
    try{
      r.begin()
      scene.tick(t)
      work(scene,i,t)
      r.end()
    }catch(e){throw Error('Vehicle '+i+' phase '+t+': '+e.stack)}
  }
}
if(!process.argv.includes('--fleet')){
  const {Ride,required}=require('./rescue/ride')
  const {RideScene}=require('./rescue/scenery')
  const {chapters}=require('./rescue/route')
  const camera=new RideScene(r)
  for(let level=6;level<chapters.length;level++){
    const g=new Ride(level)
    for(let i=0;i<g.items.length;i++){
      g.index=i
      const o=g.item
      if(o.name==='+')continue
      g.cargo=o.name==='shelf'?'pallet':o.name==='mail'?'parcel':''
      for(const k of [-1,0,.24,.62,.96,1,1.6]){
        g.t=3+k
        g.side=k<0?1-required(o):required(o)
        g.tool=g.side
        g.x=o.x-require('./rescue/expansion').obstacles[o.name][2]
        o.amount=Math.min(1,Math.max(0,k))
        o.done=k>=1?4:-1
        camera.paint(g)
      }
    }
  }
  const {Party,Band}=require('./rescue/parade')
  const band=new Band(r)
  for(const count of [1,6]){
    const p=new Party({clears:Array(count).fill(1),paws:Array(12).fill(7)})
    for(const mode of [6,7,8,9,10,11]){
      p.mode=mode
      for(const side of [0,1,0]){
        p.since=p.action=p.t;p.from=p.mix;p.side=side
        for(const dt of [.013,.119,.278,.473]){
          p.tick(dt);band.dance(p,false)
          assert(band.instrumentTop>0&&band.instrumentBottom<.49)
          assert.equal(band.centers.length,count)
          for(const [u,v] of band.centers)assert(u>0&&v>band.instrumentBottom&&u<1&&v<1)
        }
      }
    }
  }
  const stage=new Jobs(r)
  for(const [h,[,word]] of Object.entries(playbills)){
    const j=new Job(h)
    assert.equal(cards.find(d=>d.hanzi===h).word,word)
    for(let n=0;n<=j.need;n++){
      if(n)j.hit(n-1)
      for(const t of [.02,.27,.62,1.44,1.92,2.46]){
        stage.jobFrame(j,j.changed+t,0)
        assert.equal(j.points.length,j.need,h)
        for(const {u,v,width,height} of j.points)
          assert([u,v,width,height].every(Number.isFinite)&&u>0&&v>0&&u<1&&v<1,h+' '+u+' '+v)
      }
    }
  }
  let total=0,peak=0,complex=''
  const seen=new Set()
  const backdrop=scene.world.bind(scene)
  scene.world=(...args)=>{backdrop(...args);r.inView=0;r.pose=0;r.subject=true}
  for(const d of cards){
    const h=items[d.hanzi]?d.hanzi:reprises[d.word]
    if(!h&&!models.has(d.word)&&process.argv.includes('--partial'))continue
    const prop=h?null:castRoutine(d)
    const poses=new Set()
    for(const t of [0,.64,1.315,2,2.736,3.39,4.186,5.09,5.945]){
      try{
        scene.paint(h||d.hanzi,t,{talk:1,react:.2,prop})
        if(r.inView>=2)poses.add(Math.round(1000*r.pose))
        if(r.count>peak){peak=r.count;complex=d.word}
      }catch(e){throw Error(d.rank+' '+d.word+' '+t+'s\n'+e.stack)}
    }
    assert(poses.size>=2,'Missing or static 3D subject for '+d.word)
    total++
    if(!h)seen.add(d.word)
  }
  for(const word of models.keys())assert(seen.has(word),'Unused model '+word)
  if(!process.argv.includes('--partial'))assert.equal(total,cards.length)
  console.log(total+' cards, '+seen.size+' prop words, peak '+peak+' instances ('+complex+')')
}
console.log('18 work vehicles, seven poses each OK')
