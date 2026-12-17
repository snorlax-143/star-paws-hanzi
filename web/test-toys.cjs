const assert=require('node:assert/strict')

// Use genuine browser touch events on the released single file. These checks
// intentionally know nothing about the classes exposed in the test harness.
module.exports=async function touchToys(browser,url){
  const ctx=await browser.newContext({isMobile:true,hasTouch:true,offline:true,
    viewport:{width:390,height:844},deviceScaleFactor:2})
  try{
    const p=await ctx.newPage()
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(13000)
    const cdp=await ctx.newCDPSession(p)
    const tap=id=>p.tap('[data-do="'+id+'"]')
    const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('starpaws:journey:2')))
    async function fits(selector){
      const bad=await p.locator(selector).evaluateAll(buttons=>{
        if(!buttons.length)return ['missing controls']
        return buttons.filter(b=>{
          const {x,y,width:w,height:h}=b.getBoundingClientRect()
          return x<0||y<0||x+w>document.documentElement.clientWidth+.5||y+h>document.documentElement.clientHeight+.5||
            !b.contains(document.elementFromPoint(x+w/2,y+h/2))
        }).map(b=>b.dataset.do||b.className)
      })
      assert.deepEqual(bad,[],selector+' outside the touch area: '+bad)
    }
    async function move(selector,from,to){
      const box=await p.locator(selector).boundingBox()
      const finger=(type,u,v)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
        {x:box.x+box.width*u,y:box.y+box.height*v,id:4,radiusX:4,radiusY:4}
      ]})
      await finger('touchStart',...from)
      for(let i=1;i<=6;i++)await finger('touchMove',from[0]+(to[0]-from[0])*i/6,from[1]+(to[1]-from[1])*i/6)
      await finger('touchEnd')
    }
    await p.goto(url+'#learn/'+encodeURIComponent('土'))
    await p.waitForSelector('.lesson .screen canvas')
    assert.equal(await p.textContent('.example h2'),'泥土')
    assert.equal(await p.locator('.screen .wordpic').count(),0)
    await fits('.lesson header button,.lessonNav button')
    await tap('workFor')
    await p.waitForSelector('.crew button.bookmarked')
    assert.equal(await p.textContent('.truckName h2'),'挖掘机')
    assert((await p.textContent('.bookmarked')).endsWith('土'))
    await tap('detail:1')
    await tap('next');await tap('fleet');await tap('return')
    assert.equal(await p.textContent('.example h2'),'泥土')
    await move('.teach .screen',[.28,.65],[.28,.27])
    assert.equal(await p.locator('.handling').count(),0)
    await tap('storyFor')
    await p.waitForSelector('.glove:visible')
    const source=await p.locator('.glove').boundingBox(),screen=await p.locator('.playbox .screen').boundingBox()
    await move('.playbox .screen',[(source.x+source.width/2-screen.x)/screen.width,(source.y+source.height/2-screen.y)/screen.height],[.34,.74])
    await p.waitForSelector('.playbox.won')
    assert.equal((await save()).stats.土,1)
    await p.goto(url+'#yard')
    await p.waitForSelector('.engine')
    await fits('.engine')
    await tap('truck:17')
    await p.waitForSelector('.workToy canvas')
    await fits('.worksite header button,.jobList button,.workKeys button')
    await move('.workToy .screen',[.43,.71],[.43,.32])
    await p.waitForSelector('[data-do="action:1"].now')
    await tap('detail:0')
    assert.equal(await p.textContent('.example h2'),'升高')
    await tap('next')
    await p.setViewportSize({width:844,height:390})
    await p.waitForSelector('#stage:not(.portrait)')
    await fits('.worksite header button,.jobList button,.workKeys button')
    await tap('step');await p.waitForSelector('[data-do="action:2"].now')
    await tap('step');await p.waitForSelector('.repeatSite')
    assert.equal((await save()).siteStamps[0],17)
    await tap('step')
    await p.waitForSelector('.lesson .steps .now')
    assert.equal(await p.textContent('.example h2'),'升高')
    assert.equal((await save()).priority,-1)
    await p.goto(url+'#yard/14')
    await p.waitForSelector('.workToy canvas')
    assert.equal(await p.textContent('.truckName h2'),'旋挖钻机')
    await tap('detail:0')
    assert.equal(await p.textContent('.teach aside>h2'),'zuān')
    await p.goto(url+'#learn/'+encodeURIComponent('钻'))
    await p.waitForSelector('.screen.turntable')
    assert.equal(await p.textContent('.teach aside>h2'),'zuàn')
    await move('.teach .screen',[.6,.51],[.18,.52])
    await p.goto(url+'#theater/7')
    await p.waitForSelector('.marquee')
    await fits('.chapters button,.ticket')
    await tap('fleet')
    await tap('return')
    assert.equal(await p.textContent('.chapters .current'),'小小农场')
    assert.deepEqual(errors,[])
    console.log('PASS offline gestures, deep links, all fleet buttons, portrait, rotation, construction priority and polyphones')
  }finally{await ctx.close()}
}
