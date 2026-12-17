// Runs inside Chromium with a deterministic 60 Hz clock. Keep these checks in
// sync with game-source/tools/test_game.gd and test_pad.gd.
module.exports=async function testRules(){
  const {g,poll,Input}=window.sim
  const pad=g.pad
  const gamepad={index:2,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  let connected=false
  Object.defineProperty(navigator,'getGamepads',{value:()=>connected?[gamepad]:[]})
  const check=(ok,label)=>{
    if(!ok)throw Error([label,g.scene,g.mode,g.overlay,pad.focus,g.current,g.done.length,g.teacher.active].join(' / '))
  }
  const tick=(n=1)=>{for(let i=0;i<n;i++)g.step(1/60)}
  const choose=id=>{
    g.draw()
    const button=g.zones.find(z=>z[1]===id)
    check(button,'missing zone '+id)
    const p=button[0].get_center()
    check(g.hit(p)===id,'wrong target '+id+' '+g.hit(p))
    g.activate(id)
  }
  const push=(b,v)=>{gamepad.buttons[b].pressed=v;poll()}
  const press=b=>{push(b,true);push(b,false);tick()}
  const axis=(i,v)=>{gamepad.axes[i]=v;poll()}
  const [A,B,X,Y,LB,RB,START,U,D,L,R]=[0,1,2,3,4,5,9,12,13,14,15]
  const focus=(id,k=R)=>{
    for(let j=0;j<14&&pad.focus!==id;j++)press(k)
    check(pad.focus===id,'unreachable '+id)
  }
  const start=async()=>{
    await g.ready
    await Promise.resolve()
    tick(2);g.draw()
    check(!g.loading&&g.scene==='game'&&!g.overlay,'expected game')
  }
  // Exercise the real Web Audio decoder and the bridge used by the desktop voice queue.
  g.audio.init()
  for(const key of ['1','s1100','m1100','h22','v17','q11_2','start','pad5','fx/pick','home.ogg','rush.ogg']){
    const clip=await g.audio.clip(key)
    check(clip.duration>.07,'decode '+key)
  }
  g.audio.music(null)
  g.opts.music=false
  g.opts.sound=false
  check(g.opts.teach&&g.cards.length===1100&&g.trucks.length===18,'initial state')
  connected=true;poll();axis(0,.16);tick()
  check(pad.focus==='rescue','dead zone')
  axis(0,.94);tick(5);check(pad.focus==='theater','stick direction')
  axis(0,.49);tick(23);check(pad.focus==='rescue','held direction')
  axis(0,0);tick(26);check(pad.focus==='rescue','stick release')
  press(L);press(L);press(START)
  check(g.overlay==='settings','settings')
  press(D);press(D);press(A)
  check(g.opts.level===0,'always show characters')
  press(D);focus('guide');press(A);check(g.overlay==='guide','controls')
  press(B);press(B);press(LB);press(RB)
  check(g.ui.page===1&&pad.focus==='learn0','book pages')
  press(R);press(D);press(A);press(Y)
  check(g.ui.focus===6&&g.audio.pending?.[0]==='s7','sentence')
  press(X)
  check(g.scene==='map'&&g.book===1&&g.half===1,'choose second half')
  press(RB);press(R);press(A);press(X)
  check(g.pet===1,'pet')
  press(RB)
  check(g.ui.select===2&&g.ui.tab===0&&!g.truck,'shoulder selects another pet')
  press(LB);check(g.ui.select===1,'shoulder goes back')
  press(B);press(B);check(g.overlay==='exit'&&pad.focus==='close','safe exit');press(A)
  check(pad.focus==='garage','return to the last map button')
  focus('shuffle');press(A)
  check(g.overlay==='draw','lottery on the map')
  press(A)
  check(g.teacher.active==='lesson','teaching before game')
  tick(90);check(g.clock===0,'teaching freezes clock')
  press(X);press(Y);press(RB);check(g.teacher.index===1&&!g.teacher.auto,'teaching controls')
  press(LB);press(START)
  await start()
  push(R,true);connected=false;poll();tick(10)
  check(g.overlay==='pause'&&!pad.steer().length()&&!pad.held.length(),'disconnect')
  gamepad.buttons[R].pressed=false;connected=true;poll();press(START)
  check(!g.overlay,'reconnect')
  press(B);press(D);press(A);press(B)
  check(g.overlay==='pause','settings -> pause')
  press(D);press(D);press(A);check(g.scene==='map','pause -> map')
  press(Y);press(RB);check(g.travel.leg===0,'locked stage')
  g.travel.action('leg2');check(g.travel.leg===0,'no skipping')
  press(B)
  g.opts.teach=false
  g.book=g.half=0
  g.opts.level=2
  pad.pointer()
  const visited=[]
  g.bag=[6,5,4,3,2,1,0]
  for(let m=0;m<7;m++){
    const begin=g.money
    choose('shuffle')
    check(g.roll.mode===m,'next draw')
    choose('finishRoll')
    await start()
    tick(28);choose('pause')
    const clock=g.clock
    tick(100);check(g.clock===clock,'pause freeze')
    choose('settings');choose('level2');choose('close');choose('continue')
    for(let i=0;i<5;i++){
      tick(28);g.draw()
      const o=g.game
      if(m!==1){
        choose('listen')
        check(g.cue,'reveal answer')
      }
      const right=g.game_order.indexOf(g.card()),bad=(right+1)%3
      if(m===0){
        if(!i){
          choose('game_3');tick(37)
          check(o.taking&&o.length>110,'grab star')
          tick(42);check(g.bonus===1,'mining bonus')
          choose('game_'+bad);tick(75)
          check(g.wrong.length===1&&!g.done.length,'wrong ore')
        }
        choose('game_'+right)
      }else if(m===1){
        if(!i){
          const pet=o.guest;choose('game_right');check(o.guest!==pet,'change guest')
          choose('game_peek');check(o.show_time>0,'peek')
          choose('game_0');choose('game_'+o.tiles.indexOf((o.tiles[0]+1)%5+5));tick(51)
          check(!o.flipped.length&&!o.matched.length,'mismatch')
        }
        choose('game_'+o.tiles.indexOf(i));tick(16);choose('game_'+o.tiles.indexOf(i+5))
      }else if(m===2){
        if(!i){
          check(o.bolts.length>0&&o.enemy.length>0,'flight enemies')
          const x=o.ship.x;Input.keys.add(65);tick(5);Input.keys.delete(65)
          check(o.ship.x<x,'flight WASD')
          g.press(32);check(o.cooldown>0&&!o.enemy.length,'pulse')
          g.press(49+bad);tick(220)
          check(g.wrong.length===1,'wrong shot')
        }
        if(i===4)check(o.boss_hp>0,'boss')
        g.press(49+right)
      }else if(m===3){
        check(o.move_id===i,'combo index')
        if(!i){
          g.press(49+bad);tick(152);check(o.ready,'warning')
          g.press(32);check(o.block&&o.guard>0,'perfect counter')
        }
        g.press(49+right)
      }else if(m===4){
        if(!i){
          choose('game_down');tick(345)
          check(g.wrong.length>0&&g.current===0,'missed lane')
        }
        g.press(o.target_lane?40:38)
      }else if(m===5){
        if(!i){
          choose('game_'+bad);tick(142)
          check(g.wrong.length===1,'missed bubble')
        }
        choose('game_'+right)
      }else{
        if(!i){
          choose('game_hint');check(o.hint>0,'factory hint')
          choose('game_'+o.tiles.findIndex(c=>c!==o.word[0]))
          check(!o.perfect&&g.wrong.length===1,'factory penalty')
        }
        for(const c of o.word){
          choose('game_'+o.tiles.findIndex((t,j)=>c===t&&!o.used.includes(j)))
          tick(22)
        }
        check(o.made===o.word.length,'word')
      }
      for(let t=0;t<680;t++){
        tick()
        if(t===12||t===35||t===81)g.draw()
        if(g.overlay==='done'||(m===1?i<4&&g.done.length>i:g.current!==i))break
      }
      check(g.done.length===i+1,'answer count')
      if(m===1)check(o.matched.length===(i+1)*2,'feed')
    }
    check(g.overlay==='done'&&g.money-begin>=10&&g.money-begin<=15,'award')
    visited.push(g.money-begin)
    choose('recap0')
    if(!m){
      choose('garage')
      check(g.ui.tab===0&&g.ui.select===g.pet,'prize link to pets')
      choose('item2');choose('equip');check(g.pet===2&&!g.truck,'equip kitten')
    }
    choose('home')
  }
  check(g.book===3&&g.half===1&&g.faults.length>=3,'schedule and mistakes')
  const total=g.money
  g.money=0;g.restore()
  check(g.money===total&&g.pet===2&&!g.truck&&g.stats['车']>0,'restore')
  choose('review');await start()
  check(g.faults.slice(0,5).every(i=>g.pack.includes(g.cards[i-1])),'wrong character deck')
  g.navigate('book');choose('seen');choose('next');choose('all')
  for(let i=0;i<12;i++)g.ui.action('next10')
  choose('learn9');check(g.ui.rows()[9].rank===1100,'last letter')
  choose('take1');check(g.book===110&&g.half===1&&!g.review,'late chapter')
  g.navigate('garage');g.draw()
  check(g.ui.tab===0&&!g.zones.some(([,id])=>id==='cars'||id==='item17'),'no car tabs')
  const old=g.money
  g.money=0;choose('item5');choose('equip');check(g.pet===2,'last pet locked')
  g.money=200;choose('equip');check(g.pet===5&&!g.truck,'equip dragon')
  g.money=old
  g.navigate('map');g.opts.voice=false
  const turn=(m,i)=>{
    tick(3)
    const o=g.game,right=g.game_order.indexOf(g.card())
    if(m===0||m===2||m===3){
      if(m===2&&!i){axis(1,-.92);tick(15);axis(1,0);press(X);check(o.cooldown>0,'pad pulse')}
      if(m===3&&!i){tick(200);check(o.ready,'pad warning');press(X);check(o.block,'pad shield')}
      focus('game_'+right,m===2?D:R);press(A)
    }else if(m===1){
      if(!i){press(RB);press(Y)}
      focus('game_'+o.tiles.indexOf(i));press(A)
      focus('game_'+o.tiles.indexOf(i+5));press(A)
    }else if(m===4){
      if(!i){press(A);check(o.sky,'pad lift')}
      press(o.target_lane?D:U)
    }else if(m===5){
      if(!i){press(X);check(o.dash>0,'pad dash');tick(37)}
      const dx=()=>o.ball(right).x-o.pet.x
      if(Math.abs(dx())>42){
        const k=dx()>0?R:L
        push(k,true)
        for(let j=0;j<190&&Math.abs(dx())>=43;j++)tick()
        push(k,false)
      }
      tick(12);press(A)
      check(o.velocity.y<0,'pad jump')
    }else{
      if(!i){press(X);check(o.hint>0,'pad hint')}
      for(const c of o.word){
        focus('game_'+o.tiles.findIndex((t,j)=>c===t&&!o.used.includes(j)))
        press(A);tick(22)
      }
    }
    for(let t=0;t<750;t++){
      tick()
      if(g.overlay==='done'||(m===1?i<4&&g.done.length>i:g.current!==i))break
    }
    check(g.done.length===i+1,'pad answer')
  }
  press(Y)
  for(let i=0;i<12;i++){
    check(g.scene==='missions'&&g.travel.selected===i,'auto-planet '+i)
    press(A);press(A)
    for(let j=0;j<3;j++){
      if(j){check(pad.focus==='launch','mission continue');press(A)}
      await start()
      check(g.travel.active&&g.travel.leg===j&&g.pack.every((d,k)=>d===g.travel.deck()[k]),'mission deck')
      for(let n=0;n<5;n++)turn(g.mode,n)
      check(g.overlay==='done'&&g.travel.score(i,j)>=10&&g.travel.new_badge===(j===2),'medal')
      check(g.book===110&&g.half===1,'independent campaign')
      g.draw();press(A)
    }
    check(g.travel.stamped(i),'badge '+i)
  }
  g.travel.best={};g.restore()
  check(g.travel.count()===36,'stored missions')
  g.navigate('map');g.play(6);await start()
  g.store_progress=()=>{}
  for(const d of g.cards){
    g.pack[0]=d;g.done=[];g.current=0;g.next_prompt()
    const o=g.game
    check(o.tiles.length<=7,'tile count')
    for(const c of o.word){
      const i=o.tiles.findIndex((t,j)=>c===t&&!o.used.includes(j))
      check(i>=0,'word '+o.word)
      o.click(String(i));o.tick(.38)
    }
    check(g.done.length===1&&o.made===o.word.length,'assemble '+o.word)
    g.fx=[];g.fxtext=[]
  }
  return {visited,missions:g.travel.count(),words:g.cards.length,stars:total}
}
