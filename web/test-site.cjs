// Walk the actual DOM via the Gamepad adapter. No scenes or stages are
// mocked. Audio has separate decode tests, so only check its cue order here.
module.exports=async function worksite(){
  const {g,poll}=sim,ui=g.teacher,yard=ui.yard
  const check=(ok,s)=>{if(!ok)throw Error([s,g.scene,g.overlay,ui.active,yard.i,yard.step].join(' / '))}
  const q=s=>document.querySelector(s),chars=a=>a.map(d=>d.hanzi).join('')
  const tick=n=>{for(let i=0;i<n;i++)g.step(.05)}
  const pad={index:0,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  const press=k=>{
    pad.buttons[k].pressed=true;poll()
    pad.buttons[k].pressed=false;poll()
  }
  const events=[]
  g.opts.sound=g.opts.music=false
  g.opts.teach=g.opts.voice=true
  g.audio.queue=(ids,delay,callback)=>{
    for(const id of ids){events.push(String(id));callback?.(String(id),1)}
    callback?.('',0)
  }
  const [A,B,X,Y,LB,RB,L,R]=[0,1,2,3,4,5,14,15]
  const ordinary=chars(g.schedule()),old=g.pet
  g.activate('yard');poll()
  check(q('.fleet')&&document.querySelectorAll('.engine').length===18,'full unlocked fleet')
  press(13);check(yard.i===6,'fleet down')
  press(12);press(L);check(yard.i===17,'fleet wrap')
  press(R)
  let terms=0
  for(let i=0;i<18;i++){
    press(A)
    const cards=yard.deck
    check(ui.active==='worksite'&&g.truck===i&&yard.i===i&&old===g.pet,'chosen vehicle never equips a pet')
    check(g.priority===i&&chars(g.schedule())===chars(cards),'save the next five')
    check(events.slice(-2).join(' ')==='v'+i+' site/intro'+i,'spoken vehicle introduction')
    check(q('.workToy canvas')&&ui.film.active&&!q('.screen img'),'real moving vehicle')
    press(X)
    const words=new Set()
    for(const [j,d] of cards.entries()){
      if(j)press(R)
      check(ui.active==='lesson'&&ui.index===j&&d.yard===i,'open relevant card')
      check(q('.example h2').textContent===d.word&&q('.example strong').textContent===d.hanzi,'highlight target')
      check(ui.lines.join(' ')===[d.say,d.en,d.meaningId,'h'+d.rank,d.example].join(' '),'contextual cue order')
      check(q('.subtitles span:not([hidden])').textContent===d.sentence,'contextual spoken caption')
      check(ui.film.active&&ui.film.prop.word===d.word&&!ui.film.h&&!q('.screen .wordpic'),'model carries over')
      check(g.by_char[d.hanzi].yard===undefined,'dictionary is unchanged')
      if(d.hanzi==='钻')check(d.pinyin==='zuān'&&d.word==='钻孔'&&g.by_char.钻.pinyin==='zuàn','polyphone')
      if(d.hanzi==='孔')check(d.word==='圆孔'&&d.meaning==='小洞','correct meaning')
      if(d.hanzi==='箱')check(d.word==='箱子','forklift cargo')
      words.add(d.word);terms++
      if(i===13&&j===0){
        for(const [id,key] of [['sentence',d.example],['word',d.say],['english',d.en],['movie','site/intro13']]){
          ui.action(id)
          check(events.at(-1)===key,'button '+id)
        }
      }
    }
    check(words.size===5,'five distinct words')
    press(B)
    for(let j=0;j<3;j++){
      press(A);press(A)
      check(yard.busy&&yard.step===j,'ignore repeated press')
      tick(24)
      check(!yard.busy&&yard.step===j+1&&events.includes('site/act'+i+'_'+j),'three work steps')
    }
    ui.film.paint()
    check(g.money===(i+1)*3&&g.siteStamps.includes(i),'reward once')
    check(q('.workKeys .primary').textContent.includes('玩这五个字'),'direct play')
    press(B)
    if(i!==17)press(R)
  }
  press(B)
  check(!ui.active&&g.scene==='map','return from fleet')
  g.restore()
  check(g.siteStamps.length===18&&g.priority===17&&g.pet===old&&g.money===54,'persist selection')
  g.activate('lesson')
  check(ui.origin==='priority'&&ui.deck[0].word==='升高','inspect hand on map')
  press(B)
  g.faults=[1,2]
  g.activate('review')
  check(g.review&&chars(g.pack).startsWith('一二')&&g.priority===17,'review keeps priority')
  ui.action('back')
  g.activate('missions');g.activate('launch')
  check(g.travel.active&&chars(g.pack)===chars(g.travel.deck())&&g.priority===17,'missions keep priority')
  ui.action('back');g.activate('home')
  ui.learn('大');ui.action('next')
  await g.ready;await Promise.resolve()
  check(g.solo&&g.priority===17&&g.pack[0].hanzi==='大','single practice keeps priority')
  g.navigate('map')
  g.activate('yard');press(A)
  press(RB);check(yard.i===0,'next vehicle')
  press(LB);check(yard.i===17,'previous vehicle')
  for(let j=0;j<3;j++){press(A);tick(23)}
  check(g.money===54,'repeat visit does not grant three more')
  const cursor=g.book+' '+g.half
  g.bag=[4,6,1]
  press(A)
  check(!ui.active&&g.overlay==='draw'&&g.roll.mode===1,'finish task to draw')
  g.escape()
  check(g.bag.length===3&&g.priority===17,'cancel never consumes a game or the five words')
  for(const mode of [1,6,4]){
    g.teacher.yard.start(mode===6?13:17,'home')
    const cards=yard.deck
    g.navigate('map')
    g.activate('shuffle');g.activate('finishRoll')
    check(g.mode===mode&&chars(g.pack)===chars(cards)&&g.priority===-1,'consume one hand')
    check(ui.active==='lesson'&&ui.origin==='round'&&ui.deck[0].yard===cards[0].yard,'teaching before game')
    check(g.pack.every(d=>d.image instanceof HTMLCanvasElement),'job-based picture cards')
    check(new Set(g.pack.map(d=>d.image.toDataURL())).size===5,'distinct poses')
    press(A);await g.ready;await Promise.resolve()
    g.draw()
    for(const d of g.pack){
      g.speak(d.rank)
      check(events.at(-1)===d.say,'same pronunciation in game')
    }
    if(mode===1){
      for(let n=0;n<5;n++){
        const j=g.game.tiles.indexOf(g.game.tiles[n]+5)
        g.press(49+n);tick(1);g.press(49+j-5);tick(19)
      }
      tick(34)
      check(g.overlay==='done'&&cards.every(d=>g.stats[d.hanzi]),'real matching round')
    }
    g.navigate('map')
    check(chars(g.schedule())===ordinary&&cursor===g.book+' '+g.half,'course untouched')
  }
  yard.start(7);g.navigate('book');g.ui.page=1;g.activate('take0')
  check(g.priority===-1&&chars(g.schedule())==='一二三四五','explicit book choice overrides truck')
  g.bag=[]
  g.opts.teach=g.opts.voice=false
  let last=-1
  for(let cycle=0;cycle<2;cycle++){
    const seen=new Set()
    for(let i=0;i<7;i++){
      if(i===3)g.restore()
      const before=g.bag.join()
      g.activate('shuffle');g.escape()
      check(g.bag.join()===before,'cancelled draw')
      g.activate('shuffle');tick(30)
      await g.ready;await Promise.resolve()
      check(g.scene==='game'&&!g.overlay&&!ui.active&&g.mode!==last,'automatic draw and no adjacent duplicate')
      seen.add(g.mode);last=g.mode
      g.navigate('map')
    }
    check(seen.size===7&&g.bag.length===0,'all seven in one bag')
  }
  // Go from a dictionary card to its job, inspect the other word and
  // follow Back all the way to the same dictionary reading and position.
  const related=g.cards.filter(d=>yard.related(d.hanzi)>=0)
  check(related.length===53,'related construction shortcuts')
  for(const d of related){
    check(g.siteCards(yard.related(d.hanzi)).some(c=>c.hanzi===d.hanzi),'shortcut '+d.hanzi)
  }
  ui.teach([g.by_char.孔],'book')
  check(q('[data-do=workFor]')&&g.priority===-1,'just looking does not queue a truck')
  press(8)
  check(yard.i===13&&q('.crew button.bookmarked').textContent.endsWith('孔'),'mark the requested letter')
  press(X);check(ui.deck[ui.index].word==='圆孔','inspect hole on drill')
  press(B);press(B);press(B)
  check(ui.active==='lesson'&&ui.origin==='book'&&ui.deck[0].word==='孔雀'&&g.priority===13,'return to dictionary after site')
  press(B)
  // Direct manipulation via the right stick does not turn the lesson page.
  const toy=g.cards.find(d=>ui.film.cast(d).turntable)
  ui.teach([toy,g.by_char.土],'round')
  pad.axes[2]=.86;poll();tick(6)
  check(ui.film.spin>.5&&ui.index===0,'turntable')
  pad.axes[2]=0;poll();tick(58)
  check(Math.abs(ui.film.spin)<.01,'return to original angle')
  press(R);const film=ui.film
  pad.axes[2]=-.82;poll();tick(4)
  check(ui.index===1&&film.t>4.7&&film.t<6,'rewind a story')
  pad.axes[2]=0;poll();press(B)
  return {vehicles:g.siteStamps.length,actions:54,terms,bags:2,stage:film.scene.r.gl?'WebGL':'software'}
}
