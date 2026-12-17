const assert=require('node:assert/strict')

// Use the offline release in a real mobile layout. A desktop window resized
// to the same dimensions won't reproduce innerWidth inflation on first load.
module.exports=async function touchRide(browser,url){
  const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2,offline:true})
  try{
    const p=await context.newPage()
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(15000)
    const tap=id=>p.tap('[data-do="'+id+'"]')
    const gate=n=>p.waitForFunction(n=>JSON.parse(localStorage.getItem('starpaws:journey:2'))?.rescue.trips[0]?.index===n,n)
    const checkLayout=async()=>assert(await p.evaluate(()=>[...document.querySelectorAll('.power')].every(b=>{
      const rect=b.getBoundingClientRect()
      const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)
      return rect.top>=0&&rect.bottom<=document.documentElement.clientHeight&&rect.left>=0&&rect.right<=document.documentElement.clientWidth&&b.contains(hit)
    })))
    await p.goto(url+'#rescue/1')
    await p.waitForSelector('.warming')
    await checkLayout()
    await p.keyboard.press('Tab');await p.keyboard.press('Enter')
    await p.waitForSelector('.rideDialog')
    await tap('playOn');await tap('power1');await gate(1)
    await p.reload()
    await p.waitForSelector('.warming')
    await tap('pause');await tap('learn小')
    await p.waitForSelector('.lesson')
    await tap('next');await tap('power0');await gate(2)
    await p.setViewportSize({width:852,height:393})
    await p.waitForSelector('#stage:not(.portrait)')
    await checkLayout()
    await tap('pause');await tap('station');await tap('drive2');await tap('power0')
    assert.equal(await p.getAttribute('[data-do=power0]','aria-pressed'),'true')
    assert.equal(await p.textContent('.rideName'),'爆米花谷')
    assert.deepEqual(errors,[])
    console.log('PASS offline rescue by touch, portrait deep link, reload, study and rotation')
  }finally{await context.close()}
}
