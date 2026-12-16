const {chromium}=require('playwright-core')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {lookup,roman}=require('./learn')
const cards=require('../game/data/cards.json').map(d=>[d.hanzi,d.pinyin])
process.chdir(__dirname)
const web='https://game.test/star-paws-hanzi/'
const offline=pathToFileURL(path.resolve('../game-build/StarPaws.html')).href
const read=name=>fs.readFileSync(path.join('dist',name))
function verify(){
  assert.equal(cards.length,1100)
  for(const d of cards){
    for(const q of [d[0],d[1],roman(d[1]),roman(d[1]).replace(/\d/g,'')]){
      assert(lookup(cards,q).slice(0,24).includes(d),d[0]+' '+q)
    }
  }
  for(const q of ['da','Da4','dà','ＤＡ４','大','我想认识 大','大象的大','我想学“大”'])assert.equal(lookup(cards,q)[0][0],'大',q)
  assert.equal(lookup(cards,'da3')[0][0],'打')
  assert.equal(lookup(cards,'lv4')[0][0],'绿')
  assert.equal(lookup(cards,'<script>').length,0)
  const html=read('index.html').toString()
  const one=fs.readFileSync(new URL(offline),'utf8')
  for(const content of [html,one]){
    assert(!/getUserMedia|SpeechRecognition|mediaDevices|麦克风|语音点字|语音输入/.test(content))
    assert(!content.includes('window.sim='))
  }
  // Confirm byte equality for every single reconstructed speech region.
  const bank=fs.readFileSync('../game/data/speech.bank')
  const original=require('../game/data/speech.json')
  const records=JSON.parse(html.split('RECORDINGS=')[1].split(',AUDIO=')[0])
  const common=read('sound/effects.bin').subarray(0,3321)
  const files=new Map()
  assert.equal(Object.keys(original).length,2287)
  for(const [id,[pos,len]] of Object.entries(original)){
    const [file,start,size]=records[id]
    if(!files.has(file))files.set(file,read('sound/'+file))
    const chunk=files.get(file).subarray(start,start+size)
    const data=Buffer.concat([chunk.subarray(0,125),common,chunk.subarray(125)])
    assert(data.equals(bank.subarray(pos,pos+len)),id)
  }
  console.log('PASS 1100 keyboard lookups and 2287 identical audio clips')
}

async function run(){
  verify()
  execFileSync(process.execPath,['build.cjs','--quick','--test'])
  const b=await chromium.launch({headless:true})
  const errors=[]
  async function open(sim=false,isLocal=false,legacy=false){
    const p=await b.newPage({viewport:{width:1280,height:720}})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(10000)
    const requests=[]
    await p.route('**/*',route=>{
      const u=route.request().url()
      if(isLocal&&u===offline)return route.continue()
      if(isLocal||!u.startsWith(web)){errors.push(u.slice(0,100));return route.abort()}
      const file=u.slice(web.length)||'index.html'
      requests.push(file)
      const where=sim&&file==='index.html'?'../game-tests/sim.html':path.join('dist',file)
      return route.fulfill({path:path.resolve(where)})
    })
    if(sim)await p.addInitScript(()=>{
      let state=7329
      Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
    })
    if(legacy)await p.addInitScript(()=>{
      localStorage.setItem('starpaws:web:1',JSON.stringify({stars:73,round:17,pet:3,truck:4,master:{车:3,大:2},miss:['大'],wins:[0,1,2],recent:['狗'],sound:false,voice:false}))
    })
    if(isLocal)await p.context().setOffline(true)
    await p.goto(isLocal?offline:web)
    await p.waitForSelector('#game[data-scene=map]')
    return {p,requests}
  }
  try{
    const {p}=await open(true)
    const report=await p.evaluate(require('./test-rules.cjs'))
    console.log('PASS desktop scenarios',report)
    await p.close()
    const {p:old}=await open(true,false,true)
    const migration=await old.evaluate(()=>{
      const {g}=sim
      g.store_progress()
      g.store_progress()
      localStorage.setItem('starpaws:journey:2','{')
      g.money=0;g.restore()
      return [g.money,g.book,g.half,g.stats.车,g.faults[0],g.pet,g.truck,g.opts.voice,g.travel.stamped(0),g.recent[0]]
    })
    assert.deepEqual(migration,[73,8,1,3,22,3,4,false,true,'狗'])
    await old.close()
    for(const isLocal of [false,true]){
      const {p,requests}=await open(false,isLocal)
      const click=(x,y)=>p.mouse.click(.8*x,.8*y)
      const scene=id=>p.waitForSelector(`#game[data-scene="${id}"]`)
      const press=k=>p.keyboard.press(k)
      const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('starpaws:journey:2')))
      const bytes=requests.reduce((n,f)=>n+read(f).length,0)
      console.log(isLocal?'Offline':'Site','startup bytes',bytes)
      assert(!requests.some(f=>f.includes('sound/')||f.startsWith('w')||f==='pen.bin'))
      await click(647,65)
      assert(await p.locator('#lookup').evaluate(el=>el.matches(':focus')))
      await p.locator('#lookup').evaluate(input=>{
        input.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}))
        input.value='da'
        input.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}))
        input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))
        input.form.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))
      })
      assert.equal(await p.locator('.finder').count(),1)
      await p.locator('#lookup').evaluate(input=>input.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})))
      assert.equal(await p.locator('.candidate').count(),3)
      await press('Enter')
      await p.waitForSelector('.lesson canvas:visible')
      assert.equal(await p.locator('.example h2').textContent(),'大树')
      assert((await p.locator('.meaning').textContent()).includes('双臂'))
      await press('Enter')
      await scene('game')
      // Use only public controls in the production bundle.
      for(let i=1;i<=3;i++){
        await press(String(i))
        await p.waitForFunction(()=>!document.querySelector('#loading').hidden||document.querySelector('#app.centered')||JSON.parse(localStorage.getItem('starpaws:journey:2'))?.stats.大,{},{timeout:1650}).catch(()=>{})
        if((await save()).stats.大)break
      }
      await p.waitForSelector('.centered')
      assert.equal((await save()).money,2)
      assert.equal((await save()).half,0)
      await p.click('[data-do=search]')
      await p.fill('#lookup','da')
      await press('ArrowDown');await press('ArrowRight');await press('Enter')
      assert.equal(await p.locator('.paper span').textContent(),'打')
      await p.reload();await scene('map')
      assert.equal((await save()).money,2)
      await press('/')
      await p.fill('#lookup','zzzzz');await press('Enter')
      assert.equal(await p.locator('.lesson').count(),0)
      await p.fill('#lookup','狗');await press('Enter')
      assert.equal(await p.locator('.paper span').textContent(),'狗')
      await press('Escape');await press('Escape')
      await click(1364,65);await scene('book')
      await press('Escape');await scene('map')
      await press('6');await p.waitForSelector('.lesson')
      assert.equal(await p.locator('.steps span').count(),5)
      await p.click('[data-do=launch]');await scene('game')
      await press('Space');await press('Escape');await scene('pause')
      await click(800,506);await scene('settings')
      await click(567,181);await p.waitForSelector('[data-do=toggle]')
      await p.click('[data-do=toggle]')
      assert.equal((await save()).opts.teach,false)
      await press('Escape');await press('Escape');await scene('pause')
      await click(805,606);await scene('map')
      await press('8');await scene('missions')
      await press('Enter');await scene('game')
      if(isLocal)assert.equal(requests.length,0)
      else assert(requests.some(f=>f.startsWith('sound/vfirst.')))
      await p.close()
      console.log('PASS production UI, keyboard/IME, local progress, teaching, practice and game launch')
    }
    assert.deepEqual(errors,[])
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
