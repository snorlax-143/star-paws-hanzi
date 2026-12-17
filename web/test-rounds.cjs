// Isolated browser session. The same game instance survives map navigation,
// and its saved cursor is explicitly read back to simulate a browser restart.
module.exports=async function testRounds(){
  const {g}=sim
  const check=(ok,label)=>{if(!ok)throw Error(label)}
  const chars=deck=>deck.map(d=>d.hanzi).join('')
  const next=()=>chars(g.schedule())
  const pack=()=>chars(g.pack)
  const tick=n=>{for(let i=0;i<n;i++)g.step(1/60)}
  const ready=async()=>{
    await g.ready
    await Promise.resolve()
    check(!g.loading&&!g.teacher.active&&g.scene==='game'&&!g.overlay,'round ready')
  }
  const first='车狗猫山水',second='火星小大飞'
  g.opts.sound=g.opts.music=g.opts.voice=false
  check(next()===first,'introduction')
  const draw=mode=>{
    // Choose a known position in the test bag, then commit through the map.
    g.bag=[mode];g.activate('shuffle')
    check(g.overlay==='draw'&&g.roll.mode===mode,'preview on map')
    g.activate('finishRoll')
  }
  draw(0)
  check(pack()===first&&next()===second,'reserve new hand on start')
  tick(384)
  check(g.teacher.index===1&&g.clock===0,'auto teaching without audio')
  g.teacher.action('auto')
  tick(700)
  check(g.teacher.index===1&&!g.teacher.auto,'pause for reading')
  g.teacher.action('auto')
  g.pad.has_focus=false;tick(900)
  check(g.teacher.index===1,'do not launch in background')
  g.pad.has_focus=true
  g.teacher.action('back')
  tick(900)
  check(g.scene==='map'&&next()===second&&!g.teacher.active,'cancel auto lesson')
  g.book=50;g.half=0;g.restore()
  check(next()===second&&!g.money&&!Object.keys(g.stats).length,'persistent cursor without free rewards')
  draw(2)
  check(pack()===second&&next()==='一二三四五','switch games')
  tick(1950)
  await ready()
  check(g.current===0&&!g.done.length,'automatic launch')
  g.press(27);g.activate('home')
  g.pad.remembered='isle0'
  g.restore()
  check(g.last_game===2&&g.pad.remembered==='rescue','remember ordinary game separately from home selection')
  draw(1)
  check(pack()==='一二三四五','new hand after unfinished flight')
  g.teacher.pad(0)
  await ready()
  const match=()=>{
    for(let i=0;i<5;i++){
      const j=g.game.tiles.indexOf(g.game.tiles[i]+5)
      g.press(49+i);tick(3);g.press(49+j-5);tick(58)
      check(g.done.length===i+1,'matching by number '+i)
    }
    tick(96)
    check(g.overlay==='done','matching result')
  }
  match()
  check(next()==='六七八九十','completed round advances exactly once')
  g.activate('retry')
  await ready()
  check(pack()==='一二三四五'&&next()==='六七八九十','explicit retry')
  match()
  g.press(13)
  check(g.overlay==='draw','draw again from results')
  tick(86)
  check(pack()==='六七八九十'&&g.teacher.auto&&next()==='人入口手足','one press for new characters')
  g.teacher.action('back')
  g.faults=[2,4,7]
  g.activate('review')
  check(pack().startsWith('二四七'),'targeted review')
  g.teacher.action('back')
  check(!g.review&&next()==='人入口手足','review does not stick')
  g.activate('missions');g.activate('launch')
  check(g.travel.active&&pack()===chars(g.travel.deck()),'story uses designed deck')
  g.teacher.action('back')
  g.activate('home')
  check(next()==='人入口手足','story keeps normal cursor')
  g.navigate('book')
  g.ui.page=110;g.activate('take1')
  const last=g.cards.slice(-5)
  draw(5)
  check(pack()===chars(last)&&next()==='一二三四五','final group wraps to lesson one')
  g.teacher.action('back')
  const save=g.store_progress
  g.store_progress=()=>{}
  const cycle=new Set()
  for(let group=0;group<220;group++){
    const hand=g.schedule()
    check(hand.length===5&&new Set(hand).size===5,'five distinct characters')
    for(const d of hand)cycle.add(d.hanzi)
    g.advance_lesson()
  }
  g.store_progress=save
  check(cycle.size===1100&&next()==='一二三四五','full rotation')
  return cycle.size
}
