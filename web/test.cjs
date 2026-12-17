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
  const {groups,items}=require('./stories')
  const lessonChars=groups.map(([,chars])=>chars).join('')
  assert.equal(lessonChars,'车狗猫山水火星小大飞'+cards.slice(0,20).map(d=>d[0]).join(''))
  assert.equal(new Set(lessonChars).size,30)
  for(const h of lessonChars)assert(items[h]&&items[h].hint&&items[h].joke&&items[h].job)
  const html=read('index.html').toString()
  const one=fs.readFileSync(new URL(offline),'utf8')
  for(const content of [html,one]){
    assert(!/getUserMedia|SpeechRecognition|mediaDevices|麦克风|语音点字|语音输入/.test(content))
    assert(!content.includes('window.sim='))
  }
  // Each released entry must point to the reviewed, independently
  // decodable Opus clip. No synthesis service or OS voice is required.
  const {clips}=require('./pack-audio.cjs').unpack()
  const lines=require('./pack-audio.cjs').lines
  assert.deepEqual(require('../game-source/tools/narration.cjs'),require('../game-source/narration.json'))
  const records=JSON.parse(html.split('RECORDINGS=')[1].split(',AUDIO=')[0])
  const embedded=JSON.parse(one.split(',AUDIO=')[1].split('};')[0]+'}')
  const files=new Map()
  for(const s of [html,one])assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(s))
  for(let n=1;n<=1100;n++)for(const p of ['','s','m','h','e'])assert(lines[p+n])
  for(const [i,[h]] of cards.entries()){
    const n=i+1
    assert(/^[a-zA-Z '\-!?.,]+$/.test(lines['e'+n]),lines['e'+n])
    if(items[h])for(const code of 'jkt')assert(lines[code+n])
  }
  for(const [id,text] of Object.entries(lines)){
    const [file,start,size]=records[id]
    if(!files.has(file)){
      files.set(file,read('sound/'+file))
      assert(files.get(file).equals(Buffer.from(embedded[file],'base64')),file)
    }
    const chunk=files.get(file).subarray(start,start+size)
    assert(chunk.equals(clips.get(text)),id)
  }
  console.log('PASS 1100 keyboard lookups and',Object.keys(lines).length,'speech cues in both releases')
}

async function run(){
  verify()
  execFileSync(process.execPath,['test-models.cjs'],{stdio:'inherit'})
  require('./rescue/test.cjs')()
  execFileSync(process.execPath,['build.cjs','--quick','--test'])
  const b=await chromium.launch({headless:true})
  const errors=[]
  async function open(sim=false,isLocal=false,legacy=false,noGL=false){
    const p=await b.newPage({viewport:{width:1280,height:720}})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(10000)
    const requests=[]
    await p.route('**/*',route=>{
      const u=route.request().url()
      if(isLocal&&u===offline)return route.continue()
      if(isLocal||!u.startsWith(web)){errors.push(u.slice(0,100));return route.abort()}
      const file=u.slice(web.length).split('?')[0]||'index.html'
      requests.push(file)
      const where=sim&&file==='index.html'?'../game-tests/sim.html':path.join('dist',file)
      return route.fulfill({path:path.resolve(where)})
    })
    if(noGL)await p.addInitScript(()=>{
      const context=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        return kind==='webgl2'?null:context.call(this,kind,...args)
      }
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
    const {p:map}=await open(true)
    console.log('PASS home buttons, live previews and renderer fallback',await require('./test-home.cjs')(map))
    await map.close()
    const {p:rounds}=await open(true)
    const count=await rounds.evaluate(require('./test-rounds.cjs'))
    console.log('PASS automatic teaching, exit, replay, review and',count,'characters in rotation')
    // Exercise the release audio loader, including its cache eviction and
    // Chromium's actual Opus decoder, for each distinct recording once.
    const lines=require('./pack-audio.cjs').lines
    const voiceIds=Array.from(new Map(Object.entries(lines).map(([id,text])=>[text,id])).values())
    const seconds=await rounds.evaluate(async ids=>{
      const {audio}=sim.g
      audio.init()
      let total=0
      for(let start=0;start<ids.length;start+=8){
        await Promise.all(ids.slice(start,start+8).map(async id=>{
          const buffer=await audio.clip(id)
          if(buffer.duration<.3||buffer.duration>15||!buffer.getChannelData(0).some(x=>Math.abs(x)>.02)){
            throw Error('Bad speech recording '+id)
          }
          total+=buffer.duration
        }))
      }
      return Math.round(total)
    },voiceIds)
    console.log('PASS Web Audio decoded',voiceIds.length,'speech recordings,',seconds,'seconds')
    await rounds.close()
    const {showOrder,groups}=require('./siteplay/bills')
    const sequence=showOrder.map(i=>groups[i][1]).join('')
    assert.equal(sequence.length,60)
    assert.equal(new Set(sequence).size,60)
    for(const noGL of [false,true]){
      const {p:site}=await open(true,false,false,noGL)
      const worksite=await site.evaluate(require('./test-site.cjs'))
      if(noGL)assert.equal(worksite.stage,'software')
      console.log('PASS fleet, priority lessons, toy controls and random draws',worksite)
      await site.close()
      const {p:theater}=await open(true,false,false,noGL)
      const result=await theater.evaluate(require('./test-theater.cjs'),sequence)
      if(noGL)assert.equal(result.render,'software')
      console.log('PASS story lessons, jobs, save and controller',result)
      await theater.close()
      const {p:ride}=await open(true,false,false,noGL)
      const rideResult=await ride.evaluate(require('./rescue/test-browser.cjs'),noGL)
      console.log('PASS rescue missions, replay, music, controller and saved trips',rideResult)
      await ride.close()
    }
    await require('./rescue/test-touch.cjs')(b,offline)
    await require('./test-toys.cjs')(b,offline)
    const {p:controls}=await open(false,true)
    console.log('PASS offline story controls',await require('./test-gestures.cjs')(controls))
    await controls.close()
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
      await p.waitForSelector('.lesson .paper canvas:visible')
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
      await p.keyboard.type('da4')
      assert.equal(await p.locator('#lookup').inputValue(),'da4')
      await press('Enter')
      assert.equal(await p.locator('.paper span').textContent(),'大')
      await press('Escape');await press('Escape')
      await click(1364,65);await scene('book')
      await press('Escape');await scene('map')
      await press(isLocal?'Numpad6':'6');await p.waitForSelector('.lesson')
      assert.equal(await p.locator('.steps span').count(),5)
      assert.equal((await p.locator('.steps span').allTextContents()).join(''),'车狗猫山水')
      await p.click('.steps button:nth-child(4)')
      assert.equal(await p.locator('.paper span').textContent(),'山')
      assert.equal(await p.locator('[data-do=auto]').textContent(),'继续领读')
      if(isLocal)await press('Enter')
      else await p.click('[data-do=launch]')
      await scene('game')
      await press('Space');await press('Escape');await scene('pause')
      await click(800,506);await scene('settings')
      await click(567,181);await p.waitForSelector('[data-do=toggle]')
      await p.click('[data-do=toggle]')
      assert.equal((await save()).opts.teach,false)
      await press('Escape');await press('Escape');await scene('pause')
      await click(805,606);await scene('map')
      await p.reload();await scene('map')
      assert.equal((await save()).half,1)
      assert.equal((await save()).last_game,5)
      assert.equal((await save()).money,2)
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
