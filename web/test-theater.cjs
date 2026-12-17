// In-browser checks, using the actual HTML teacher and gamepad adapter. Audio
// decode is tested separately. Simulate cue boundaries to avoid long real waits.
module.exports=async function storyWalk(expected){
  const {g,poll}=window.sim,ui=g.teacher,stage=ui.theater
  const check=(ok,msg)=>{if(!ok)throw Error([msg,ui.active,stage.card.hanzi].join(' / '))}
  const tick=n=>{for(let i=0;i<n;i++)g.step(.05)}
  const query=s=>document.querySelector(s)
  const events=[]
  g.opts.sound=g.opts.music=false
  g.opts.voice=g.opts.teach=true
  g.audio.queue=(ids,delay,callback)=>{
    for(const id of ids){
      const name=String(id)
      check(!/^e\d+$/.test(name)||ui.active==='lesson','English outside the lesson')
      events.push(name)
      callback?.(name,1)
    }
    callback?.('',0)
  }
  const pad={index:2,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  poll()
  const press=k=>{
    pad.buttons[k].pressed=true;poll()
    pad.buttons[k].pressed=false;poll()
  }
  const [A,B,X,Y,LB,RB,L,R]=[0,1,2,3,4,5,14,15]
  g.draw()
  check(g.zones.some(([,name])=>name==='theater'),'map entry')
  const original=[g.book,g.half,g.last_game].join(',')
  g.activate('theater')
  check(ui.active==='gallery'&&stage.group===0,'first chapter')
  press(RB);press(R);check(stage.card.hanzi==='木','pad chapter and word')
  press(L);press(LB)
  let total=0,picks=0
  for(let group=0;group<expected.length/5;group++){
    check(ui.active==='gallery'&&stage.deck[0].hanzi===expected[total],'chapter order')
    press(A)
    for(let i=0;i<5;i++){
      const d=stage.card
      check(ui.active==='lesson'&&ui.origin==='story'&&d.hanzi===expected[total],'teach the same word')
      const classic='车狗猫山水火星小大飞一二三四五六七八九十人入口手足耳孩目牙心'.includes(d.hanzi)
      check(ui.lines.join(',')===[d.rank,'e'+d.rank,...(classic?['j'+d.rank,'k'+d.rank]:['m'+d.rank,'h'+d.rank]),'s'+d.rank].join(','),'one English aside')
      check(query('.example h2').textContent===d.word&&query('.english').textContent===d.english,'word card')
      check(query('.subtitles span:not([hidden])').textContent===d.sentence,'narration and example together')
      check(!query('.english.reading'),'cue finished')
      if(total===0){
        press(X);press(Y);tick(170)
        check(!ui.auto&&ui.active==='lesson','manual replays hold the lesson')
        press(12)
        g.pad.has_focus=false;tick(163);g.pad.has_focus=true
        check(ui.active==='lesson','background freeze')
        tick(124)
      }else press(A)
      const j=stage.job
      check(ui.active==='showtime'&&j.h===d.hanzi,'launch playable scene')
      check(events.at(-1)===(classic?'t'+d.rank:'site/noun'+d.hanzi),'game has a Chinese instruction')
      check(!query('.english')&&query('.spokenWord').textContent===d.word,'only Chinese in gameplay')
      if(ui.film.active){
        check(j.points.length===j.labels.length&&j.points.every(({u,v,width,height})=>
          u>0&&u<1&&v>0&&v<1&&width>.047&&height>.07),'targets in frame')
        check((ui.film.scene.r.gl?.getError()??0)===0,'WebGL error')
      }else check(false,'interactive 3D unavailable')
      if(!j.many&&j.labels.length>1){
        if(j.selected===j.goal)press(R)
        press(A)
        check(!j.solved&&j.misses===1&&g.money===2*total&&!g.stats[d.hanzi],'gentle retry')
        for(let k=0;k<3&&j.selected!==j.goal;k++)press(R)
      }
      press(X);press(Y)
      for(let k=0;k<j.need;k++){
        press(A);picks++
        if('三四五七九十'.includes(j.h)&&k<j.need-1)
          check(events.at(-1).startsWith('act/n')&&events.at(-1).endsWith('_'+(k+1)),'spoken counter')
      }
      check(j.solved&&g.money===2*(total+1)&&g.stats[d.hanzi]===1,'award exactly once')
      check(g.faults.includes(d.rank)===!!j.misses,'review mistakes')
      press(A);check(g.stats[d.hanzi]===1&&ui.active==='showtime','prevent duplicate completion')
      if(j.h==='土'){
        stage.pointer={id:4}
        tick(145)
        check(stage.job===j&&ui.active==='showtime','long hold before releasing a prop')
        query('.playbox .screen').dispatchEvent(new PointerEvent('pointercancel',{pointerId:4}))
        tick(12)
        check(ui.active==='showtime'&&!stage.pointer,'result remains visible on release')
      }
      total++
      tick(51)
    }
    check(ui.active==='curtain'&&query('.prizes').children.length===5,'chapter complete')
    if(total<expected.length)press(A)
  }
  g.restore()
  check(g.shows.length===expected.length&&g.money===2*expected.length&&Object.keys(g.stats).length===expected.length,'theater save')
  check(original===[g.book,g.half,g.last_game].join(','),'theater must leave normal progress alone')
  press(B);press(B)
  check(!ui.active&&g.scene==='map','pad return')
  ui.learn('大')
  ui.action('storyFor')
  check(ui.active==='showtime'&&stage.single&&stage.card.hanzi==='大','practice from lookup')
  stage.pick(0);tick(51)
  check(ui.active==='curtain'&&g.stats.大===2&&!g.faults.includes(22),'single word and clear review')
  ui.action('search');check(ui.active==='finder','back to lookup')
  ui.action('back')
  stage.open(4);g.opts.teach=false
  press(A)
  check(ui.active==='showtime'&&stage.job.h==='人','respect teaching toggle')
  press(B);press(B)
  ui.teach([g.by_char.雨],'lookup')
  check(ui.lines.join(',')===[g.by_char.雨.rank,...['e','m','h','s'].map(p=>p+g.by_char.雨.rank)].join(','),'other lessons')
  const samples=new Map()
  for(const d of g.cards){
    const part=ui.film.cast(d)
    check(part.line&&part.voice&&(!part.actor||g.by_char[part.actor]),'missing character voice '+d.word)
    if(part.type)samples.set(part.type+part.theme,d)
    if(['挖','土','机','激','字','火','钻','让'].includes(d.hanzi))samples.set(d.hanzi,d)
  }
  check(samples.size>=23,'representative models and settings')
  for(const d of samples.values()){
    ui.teach([d],'lookup')
    const film=ui.film
    ui.action('movie')
    check(events.at(-1)===ui.part.voice,'character voice '+d.word)
    check(query('.subtitles span:not([hidden])').textContent===ui.part.line,'spoken caption '+d.word)
    if(film.active){
      for(const t of [.25,film.beat[0]+.1,3.24,6.11]){
        film.t=t
        film.paint()
        check(!film.scene.r.gl?.getError(),'WebGL loop '+d.word)
      }
    }
  }
  if(ui.film.scene.r.gl){
    stage.open(2)
    stage.play(4)
    const film=ui.film,r=film.scene.r,width=r.canvas.width
    const before=stage.job.points[0]
    for(let i=0;i<8;i++)g.step(.09)
    film.paint()
    const after=stage.job.points[0]
    check(r.compact&&r.canvas.width<width,'adapt to a slow device')
    check(Math.abs(before.u-after.u)<.002&&Math.abs(before.v-after.v)<.002,'alignment in low resolution')
    check(film.t>.71&&r.gl.getError()===0,'slow device keeps narration time')
    ui.teach([g.by_char.字],'lookup')
    film.paint()
    check(r.gl.getError()===0,'low-resolution word mesh')
  }
  // Refuse all image lookups. The full teaching scene still has to run.
  const image=g.image_for
  g.image_for=()=>{throw Error('image lookup in a 3D lesson')}
  for(const h of ['土','挖','机','灯','齿','拉','车']){
    const d=g.by_char[h]
    ui.teach([d],'lookup')
    for(const t of [.118,2.633,4.461]){
      ui.film.t=t;ui.film.paint()
      const r=ui.film.scene.r
      check(ui.film.active&&query('.screen canvas.movie')&&!query('.screen .wordpic')&&!r.shapes.has('souvenir'),'solid subject '+h)
      if(!r.gl)check(r.depth.some(v=>v>0),'software image '+h)
    }
  }
  g.image_for=image
  // The reprise shows the same flying plane, but the lesson must teach 机.
  const other=g.by_char.机
  ui.teach([other],'lookup')
  check(ui.film.h==='飞'&&query('.paper span').textContent==='机','new character in familiar word')
  check(ui.lines[0]===other.rank&&!query('[data-do=storyFor]'),'reprise keeps its own reading')
  return {stories:total,sets:samples.size,actions:picks,render:ui.film.scene.r.gl?'WebGL':'software',cues:events.length}
}
