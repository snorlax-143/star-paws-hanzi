extends SceneTree
# Drives the same JoypadButton and JoypadMotion events as the game, with no
# dependency on a connected device, frame timing, or the user's save files.
var g
var pad
var failed=0
var ticks=0
var rootdir
const A=JOY_BUTTON_A
const B=JOY_BUTTON_B
const X=JOY_BUTTON_X
const Y=JOY_BUTTON_Y
const START=JOY_BUTTON_START
const L=JOY_BUTTON_DPAD_LEFT
const R=JOY_BUTTON_DPAD_RIGHT
const U=JOY_BUTTON_DPAD_UP
const D=JOY_BUTTON_DPAD_DOWN
const LB=JOY_BUTTON_LEFT_SHOULDER
const RB=JOY_BUTTON_RIGHT_SHOULDER

func _initialize():run.call_deferred()
func expect(test,label):
	if not test:
		failed+=1
		if failed<30:print("FAIL ",label," ",g.scene," ",g.overlay," ",pad.focus)
	return test

func tick(n=1):
	for j in n:
		g.step(1.0/60)
		ticks+=1

func push(k,pressed):
	var e=InputEventJoypadButton.new()
	e.device=12
	e.button_index=k
	e.pressed=pressed
	g._input(e)

func btn(k):
	push(k,true)
	push(k,false)
	tick()

func axis(which,value):
	var e=InputEventJoypadMotion.new()
	e.device=12
	e.axis=which
	e.axis_value=value
	g._input(e)

func to_id(id,direction=R):
	for i in 12:
		if pad.focus==id:return true
		btn(direction)
	return expect(false,"unreachable "+id)

func test_menus():
	axis(0,.17)
	expect(not pad.active,"dead zone")
	axis(0,.91)
	tick(5)
	expect(pad.focus=="isle1","stick right")
	axis(0,.49)
	expect(pad.focus=="isle1","no jitter")
	tick(23)
	expect(pad.focus=="isle2","hold to repeat")
	axis(0,0)
	tick(31)
	expect(pad.focus=="isle2","release stops repeat")
	btn(L)
	btn(L)
	btn(START)
	expect(g.overlay=="settings","settings shortcut")
	btn(A)
	expect(not g.opts.music,"toggle music")
	btn(A)
	btn(D)
	btn(D)
	btn(A)
	expect(g.opts.level==0,"show glyphs")
	btn(D)
	to_id("guide")
	btn(A)
	expect(g.overlay=="guide","guide")
	btn(B)
	btn(B)
	btn(LB)
	expect(g.scene=="book","study")
	btn(RB)
	expect(g.ui.page==1 and pad.focus=="learn0","page")
	btn(R)
	btn(D)
	btn(A)
	expect(g.ui.focus==6,"select letter")
	btn(Y)
	expect(g.voice_wait.begins_with("s") or g.speaker.stream!=null,"read sentence")
	btn(X)
	expect(g.scene=="map" and g.book==1 and g.half==1,"choose lesson")
	btn(RB)
	btn(R)
	btn(A)
	btn(X)
	expect(g.pet==1,"pet equip")
	btn(RB)
	btn(R)
	btn(A)
	btn(X)
	expect(g.ui.select==1 and g.truck==0,"locked vehicle")
	btn(B)
	btn(B)
	expect(g.overlay=="exit" and pad.focus=="close","exit safe default")
	btn(A)
	expect(g.overlay=="" and g.scene=="map","back to map")
	btn(A)
	expect(g.scene=="game","controller launches game")
	push(R,true)
	pad.connection(12,false)
	tick(20)
	expect(g.overlay=="pause" and pad.steer()==Vector2.ZERO and pad.held==Vector2.ZERO,"controller removed")
	btn(START)
	expect(g.overlay=="","resume on reconnect")
	btn(B)
	btn(D)
	btn(A)
	btn(B)
	expect(g.overlay=="pause","settings return to pause")
	btn(D)
	btn(D)
	btn(A)
	expect(g.scene=="map","pause -> map")
	var m=InputEventMouseMotion.new()
	m.relative=Vector2(14,21)
	m.position=Vector2(600,600)
	g._input(m)
	expect(not pad.active,"mouse takeover")
	btn(Y)
	expect(pad.active and g.scene=="missions","joypad takeover")
	btn(RB)
	expect(g.travel.leg==0,"previous stage required")
	btn(Y)
	btn(B)
	if not failed:print("PASS controller menus, deadzone, repeat, study, garage, disconnect, focus and settings")

func turn(i):
	tick(2)
	var m=g.mode
	var o=g.game
	var right=g.game_order.find(g.card())
	if m==0:
		if i==0 and not g.travel.active:
			btn(R)
			btn(A)
			tick(78)
			expect(g.bonus==1,"mine star")
		to_id("game_"+str(right))
		btn(A)
	elif m==1:
		if i==0:
			var guest=o.guest
			btn(RB)
			expect(o.guest!=guest,"pair companion")
			btn(Y)
		var left=o.tiles.find(i)
		var bottom=o.tiles.find(i+5)
		to_id("game_"+str(left))
		btn(A)
		to_id("game_"+str(bottom))
		btn(A)
	elif m==2:
		axis(1,-.92)
		tick(17)
		axis(1,0)
		expect(o.ship.y<=o.goal.y+20,"fly stick")
		if i==0:
			btn(X)
			expect(o.cooldown>0,"pulse")
		to_id("game_"+str(right),D)
		btn(A)
	elif m==3:
		if i==0:
			tick(200)
			expect(o.ready,"shield warning")
			btn(X)
			expect(o.block,"counter")
		to_id("game_"+str(right))
		btn(A)
	elif m==4:
		if i==0:
			btn(A)
			expect(o.sky,"toggle flight")
		btn(U if o.target_lane==0 else D)
	elif m==5:
		if i==0:
			btn(X)
			expect(o.dash>0,"dash")
			tick(37)
		var dx=o.ball(right).x-o.pet.x
		if abs(dx)>42:
			var key=R if dx>0 else L
			push(key,true)
			for j in 190:
				if abs(o.ball(right).x-o.pet.x)<43:break
				tick()
			push(key,false)
		tick(12)
		btn(A)
		expect(o.velocity.y<0,"jump")
	elif m==6:
		if i==0:
			btn(X)
			expect(o.hint>0,"factory hint")
		for c in o.word:
			for j in o.tiles.size():
				if o.tiles[j]==c and not j in o.used:
					to_id("game_"+str(j))
					btn(A)
					tick(22)
					break
		if o.made!=o.word.length():print("FAIL factory ",o.word," ",o.tiles," ",o.used," motion=",o.flying," made=",o.made," delay=",g.next_delay)
		expect(o.made==o.word.length(),"assembled "+o.word)
	for j in 730:
		tick()
		if g.overlay=="done" or (m==1 and i<4 and g.done.size()>i) or (m!=1 and g.current!=i):break
	return expect(g.done.size()==i+1,"mode %d card %d, actual %d"%[m,i,g.done.size()])

func full_round():
	if not expect(g.scene=="game" and g.overlay=="","round launch"):return false
	tick(5)
	if g.mode!=1:btn(Y)
	for i in 5:
		if not turn(i):return false
	return expect(g.overlay=="done","won")

func free_modes():
	btn(LB)
	btn(LB)
	btn(A)
	btn(X)
	for m in 7:
		if m==4:btn(D)
		to_id("isle"+str(m))
		btn(A)
		if not expect(g.mode==m,"launch "+str(m)):return
		if not full_round():return
		btn(U)
		btn(A)
		expect(g.overlay=="done","listen after win")
		btn(B)
		print("PASS pad round ",g.TITLES[m])
	btn(RB)
	btn(RB)
	btn(R)
	btn(A)
	btn(X)
	expect(g.truck==1,"unlocked vehicle")
	btn(B)

func travel_all():
	var b=g.book
	var h=g.half
	btn(Y)
	for i in 12:
		if not expect(g.scene=="missions" and g.travel.selected==i,"auto-select planet "+str(i)):return
		btn(A)
		btn(A)
		for j in 3:
			if j>0:
				if not expect(g.scene=="missions" and pad.focus=="launch","next mission briefing"):return
				btn(A)
			if not expect(g.travel.active and g.travel.leg==j and g.pack==g.travel.deck(),"mission deck"):return
			if not full_round():return
			expect(g.travel.score(i,j)>=10 and g.travel.new_badge==(j==2),"badge timing")
			expect(g.book==b and g.half==h,"separate course and adventure saves")
			btn(A)
		expect(g.travel.stamped(i),"stamp "+str(i))
	expect(g.travel.count()==36,"all missions")
	g.travel.best={}
	g.restore()
	expect(g.travel.count()==36,"stored progress")
	print("PASS 36 levels with 12 badges. All progress stored and regular course untouched.")

func all_words():
	g.navigate("map")
	g.play(6)
	g.opts.voice=false
	g.opts.sound=false
	g.save_file="user://not-used.json"
	for d in g.cards:
		g.pack[0]=d
		g.done=[]
		g.current=0
		g.next_prompt()
		var o=g.game
		expect(1<o.word.length() and o.tiles.size()<=7,"tile count")
		for c in o.word:
			var index=-1
			for j in o.tiles.size():
				if o.tiles[j]==c and not j in o.used:
					index=j
					break
			if not expect(index>=0,"missing glyph "+c):return
			o.click(str(index))
			o.tick(.38)
		if not expect(g.done.size()==1 and o.made==o.word.length(),"assemble "+o.word):return
		g.fx.clear()
		g.fxtext.clear()
	print("PASS 1100 assembled word prompts with repeated glyphs")

func legacy_save():
	# Preserve the actual 1.0 layout. This fixture has no expedition or extra game slots.
	var path=rootdir.path_join("v10-test.json")
	var fixture={"stats":{"车":3},"money":48,"pet":3,"truck":4,"book":42,"half":1,"faults":[28],"clears":[2,1,1,0,0],"opts":{"level":2}}
	var f=FileAccess.open(path,FileAccess.WRITE)
	f.store_string(JSON.stringify(fixture))
	f.close()
	g.save_file=path
	g.restore()
	expect(g.clears==[2,1,1,0,0,0,0] and g.travel.count()==0,"old save schema")
	expect(g.book==42 and g.half==1 and g.truck==4 and g.money==48 and g.stats["车"]==3 and g.faults==[28],"old progress")
	if not failed:print("PASS legacy 1.0 migration")

func engine_input():
	# In addition to deterministic frame simulation, deliver input through the engine.
	g.set_process_input(true)
	for k in [R,D,A,START]:
		for pressed in [true,false]:
			var event=InputEventJoypadButton.new()
			event.device=12
			event.button_index=k
			event.pressed=pressed
			Input.parse_input_event(event)
			Input.flush_buffered_events()
			tick()
	expect(g.scene=="game" and g.mode==5 and g.overlay=="pause","engine input routing")
	g.set_process_input(false)
	g.navigate("map")
	pad.remembered="isle0"
	pad.pointer()
	pad.device=-1
	if not failed:print("PASS engine joypad events via Input.parse_input_event")

func run():
	if not OS.get_cmdline_user_args().has("--test"):
		quit(2)
		return
	rootdir=OS.get_cmdline_user_args()[-1]
	g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.set_process(false)
	g.set_process_input(false)
	pad=g.pad
	g.save_file=rootdir.path_join("pad-test.json")
	g.backup_file=rootdir.path_join("pad-backup.json")
	print("Controller hardware count ",Input.get_connected_joypads().size())
	for i in Input.get_connected_joypads():print("Controller ",Input.get_joy_name(i)," mapped=",Input.is_joy_known(i))
	for r in g.travel.routes:
		expect(g.image_for(r.art)!=null,"planet art")
		for s in r.stages:
			var deck={}
			for c in s.chars:
				expect(g.by_char.has(c),"unknown character "+c)
				deck[c]=true
			expect(deck.size()==5 and s.mode>=0 and s.mode<7,"mission data")
	for d in g.cards:
		if not expect(d.sentence.contains(d.word) and g.recordings.has("s"+str(d.rank)),"sentence "+d.hanzi):break
	engine_input()
	test_menus()
	if not failed:free_modes()
	if not failed:travel_all()
	if not failed:legacy_save()
	if not failed:all_words()
	g.silence()
	g.music.stop()
	for v in g.voices:v.stop()
	print("TEST END | ",failed," failures | ",ticks," controller frames")
	await create_timer(.22).timeout
	quit(1 if failed else 0)
