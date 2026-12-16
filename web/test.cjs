const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {strict:assert}=require('node:assert')
const {chromium}=require('playwright-core')
const {lookup,roman}=require('./learn')
const cards=require('../game/data/cards.json').map(d=>[d.hanzi,d.pinyin])
const root='https://example.test/star-paws-hanzi/'
const local=pathToFileURL(path.resolve(__dirname,'../game-build/StarPaws.html')).href
const dist=path.join(__dirname,'dist')
const stat=fs.readdirSync(dist)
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
assert.equal(lookup(cards,'').length,0)
for(const name of [local,pathToFileURL(path.resolve(dist,'index.html')).href]){
  const html=fs.readFileSync(new URL(name),'utf8')
  assert(!/getUserMedia|SpeechRecognition|mediaDevices|麦克风|语音点字|语音输入|webkitSpeechRecognition/i.test(html))
}
async function run(){
  const b=await chromium.launch({headless:true})
  const failures=[]
  try{
    for(const url of [root,local]){
      const p=await b.newPage({viewport:{width:1440,height:850},reducedMotion:'reduce'})
      p.setDefaultTimeout(4000)
      p.on('pageerror',e=>failures.push(e.message))
      const requests=[]
      await p.route('**/*',async route=>{
        let link=route.request().url()
        if(link===local)return route.continue()
        assert(url===root&&link.startsWith(root),link.slice(0,100))
        const file=link.slice(root.length)||'index.html'
        assert(stat.includes(file),file)
        requests.push(file)
        await route.fulfill({path:path.join(dist,file)})
      })
      await p.goto(url)
      const loaded=requests.reduce((s,f)=>s+fs.statSync(path.join(dist,f)).size,0)
      console.log(url===root?'site':'single HTML','initial files',requests.length,'uncompressed',loaded)
      assert(loaded<420000)
      await p.keyboard.press('/')
      assert(await p.locator('#lookup').evaluate(el=>el.matches(':focus')))
      await p.locator('#lookup').evaluate(input=>{
        input.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}))
        input.value='da'
        input.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}))
        input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))
        input.form.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))
      })
      assert.equal(await p.locator('.home').count(),1)
      assert.equal(await p.locator('.candidate').count(),0)
      await p.locator('#lookup').evaluate(input=>input.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})))
      assert.equal(await p.locator('.candidate').count(),3)
      await p.keyboard.press('Enter')
      await p.waitForSelector('.lesson canvas:visible')
      assert.equal(await p.locator('.example h2').textContent(),'大树')
      assert((await p.locator('.meaning').textContent()).includes('双臂'))
      if(url===root)assert(requests.includes('pen.bin'))
      await p.keyboard.press('Enter')
      await p.waitForSelector('.mode0')
      await p.locator('.token').filter({hasText:'大'}).click()
      await p.waitForSelector('.finish')
      await p.click('[data-do=advance]')
      assert(await p.locator('#lookup').evaluate(el=>el.matches(':focus')))
      await p.fill('#lookup','zzzzz')
      await p.keyboard.press('Enter')
      assert.equal(await p.locator('.lesson').count(),0)
      await p.fill('#lookup','da')
      await p.keyboard.press('ArrowDown')
      await p.keyboard.press('ArrowRight')
      await p.keyboard.press('Enter')
      assert.equal(await p.locator('.paper span').textContent(),'打')
      await p.reload()
      assert.equal(await p.locator('.stars b').textContent(),'2')
      await p.click('[data-do=book]')
      await p.click('[data-do="tab:2"]')
      assert.equal(await p.locator('.letter').count(),2)
      await p.fill('#lookup','猫')
      await p.click('[data-do=search]')
      assert.equal(await p.locator('.paper span').textContent(),'猫')
      await p.setViewportSize({width:390,height:844})
      await p.click('[data-do=back]')
      for(const q of ['式','搅','大','蟀','最']){
        await p.fill('#lookup',q)
        await p.press('#lookup','Enter')
        assert(await p.evaluate(()=>document.querySelector('.primary').getBoundingClientRect().bottom<=document.getElementById('stage').getBoundingClientRect().bottom),q)
        await p.keyboard.press('Escape')
      }
      assert(await p.evaluate(()=>Object.values(ASSET).every(Boolean)))
      if(url===root){
        const images=await p.evaluate(async()=>await Promise.all(Object.values(ASSET).map(async src=>{
          const i=new Image();i.src=src;await i.decode();return i.naturalWidth
        })))
        assert(images.every(w=>w>0))
      }
      await p.close()
    }
    const p=await b.newPage()
    p.on('pageerror',e=>failures.push(e.stack))
    // Simulate a standard gamepad and step game time deterministically, without changing game code.
    await p.addInitScript(()=>{
      const queue=new Map()
      let seq=0,now=0
      window.requestAnimationFrame=fn=>{queue.set(++seq,fn);return seq}
      window.cancelAnimationFrame=id=>queue.delete(id)
      window.step=ms=>{
        for(let i=0;i<ms;i+=50){
          now+=50
          for(const [id,fn] of [...queue])if(queue.delete(id))fn(now)
        }
      }
      window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]}
      Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})
      window.press=i=>{pad.buttons[i].pressed=true;step(50);pad.buttons[i].pressed=false;step(50)}
      window.AudioContext=undefined
      Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){window.said=u.text}}})
    })
    await p.goto(local)
    const result=await p.evaluate(()=>{
      const $=q=>document.querySelector(q)
      const all=q=>[...document.querySelectorAll(q)]
      const click=a=>$(`[data-do="${a}"]`).click()
      const state=()=>JSON.parse(localStorage.getItem('starpaws:web:1'))
      const check=(v,m)=>{if(!v)throw Error(m+' '+$('#app').className)}
      const cards=DATA[0],missions=DATA[1]
      const byChar=h=>cards.find(d=>d[0]===h)
      const course=()=>$('.course b').textContent.replace(/\s/g,'')
      function solve(mode,chars,mistake=false){
        for(const h of chars){
          check($('.paper span').textContent===h,'pre-game lesson '+h)
          check($('.meaning').textContent.includes(byChar(h)[7]),'meaning '+h)
          press(0)
        }
        check($('.mode'+mode),'mode '+mode)
        press(9);step(400);check($('dialog[open]'),'start pause');press(1)
        check(!$('dialog[open]'),'back resume')
        if(mode===1){
          step(2100)
          for(const h of chars){
            const d=byChar(h)
            const fronts=all('.card:enabled .front')
            const pair=fronts.find(el=>el.textContent===h)
            const picture=fronts.filter(el=>el.textContent===d[1]).find(el=>{
              const test=document.createElement('div')
              test.style.backgroundPosition=`${d[5]%8*100/7}% ${((d[5]>>3)%8)*100/7}%`
              return test.style.backgroundPosition===el.querySelector('.wordpic').style.backgroundPosition
            })
            check(pair&&picture,'memory pair '+h)
            pair.click();picture.click()
          }
          step(1200)
        }else for(let n=0;n<chars.length;n++){
          if(mode===2){pad.axes[0]=.8;step(250);pad.axes[0]=0;check(parseFloat($('.actor').style.left)>50,'left stick')}
          if(mode===6){
            const word=said.split('，')[1].split('。')[0]
            for(const letter of word){
              press(2)
              const t=$('.token.chosen')
              check(t&&t.textContent===letter,'factory hint '+word)
              press(0)
            }
          }else{
            const h=said.split('。')[1][0]
            check(chars.includes(h),'prompt '+h)
            if(mistake&&n===0){
              all('.token').find(t=>t.textContent!==h).click();step(700)
              check(state().miss.includes(h),'miss')
            }
            press(2)
            const items=all('.token')
            const target=items.find(t=>t.textContent===h)
            check(target,'correct option '+h)
            if(mode===0)press(0)
            else target.click()
          }
          step(1800)
        }
        check($('.finish'),'results '+mode)
      }
      press(15);check($('.chosen.c1'),'d-pad')
      press(14);check($('.chosen.c0'),'d-pad return')
      press(4);check($('.book'),'LB');press(1);press(5);check($('.garage'),'RB');press(1)
      for(let i=0;i<7;i++){
        const text=course()
        click('isle:'+i)
        solve(i,text,i===0)
        if(i===0){
          const lastRound=state().round
          click('retry');step(300)
          check($('.mode0'),'replay');press(1);click('home')
          check(lastRound===state().round,'round')
        }else click('home')
      }
      check(state().round===7,'course progress')
      for(let i=0;i<36;i++){
        const m=Math.floor(i/3),s=missions[m].stages[i%3]
        if(i===0){press(3);click('quest:'+m);click('stage:0')}
        else click('advance')
        solve(s.mode,s.chars)
        check(state().wins.length===i+1,'mission '+i)
      }
      click('home');click('garage');click('garagePage:2');click('truck:17');click('pet:5')
      check(state().truck===17&&state().pet===5,'garage')
      return [state().stars,state().wins.length,state().round]
    })
    console.log('stars, missions, course progress',result)
    assert.deepEqual(failures,[])
    console.log('OK — keyboard, IME, strokes, assets, save, seven games, 36 missions, simulated gamepad')
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
