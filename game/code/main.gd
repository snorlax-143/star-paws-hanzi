extends "res://code/canvas.gd"

const Menu=preload("res://code/menus.gd")
const Controller=preload("res://code/controller.gd")
const Missions=preload("res://code/missions.gd")
const Games=[preload("res://code/mine.gd"),preload("res://code/pairs.gd"),preload("res://code/flight.gd"),preload("res://code/arena.gd"),preload("res://code/race.gd"),preload("res://code/jump.gd"),preload("res://code/factory.gd")]
const TITLES=["挖宝工地","萌宠翻翻乐","星舰出击","机甲对决","飞车赛道","弹跳救援","造词工厂"]
const INTROS=["mine","pairs","fly","fight","race","jump","factory"]
const PET_NAMES=["星豆","布丁","橘子","阿巧","棉花糖","小青龙"]
const PET_NEED=[0,0,0,15,42,80]
var save_file="user://journey.json"
var backup_file="user://backup.json"
const LESSONS=110
var cards=[]
var trucks=[]
var first=[]
var stats={}
var faults=[]
var money=0
var book=0
var half=0
var pet=0
var truck=0
var clears=[0,0,0,0,0,0,0]
var pad
var travel
var by_char={}
var scene="map"
var overlay=""
var ui
var mode=0
var last_game=0
var game
var pack=[]
var current=0
var done=[]
var earned=0
var bonus=0
var next_delay=0.0
var answer_time=0.0
var cue=false
var wrong=[]
var active_faults=[]
var bonus_item=""
var prize_tab=-1
var prize_index=-1
var review=false
var fade=0.0
var focus_guard=0.0
var warned=false
var game_order=[]
var round_book=0
var closing=false

func _ready():
	texture_filter=CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	testing=OS.get_cmdline_user_args().has("--test")
	if testing:seed(7329)
	setup_canvas()
	cards=read_data("cards")
	for item in cards:
		item.rank=int(item.rank)
		by_char[item.hanzi]=item
	trucks=read_data("trucks")
	for c in "车狗猫山水火星小大飞":
		for d in cards:
			if d.hanzi==c:
				first.append(d)
				break
	ui=Menu.new(self)
	travel=Missions.new(self)
	restore()
	pad=Controller.new(self)
	play_music()
	if opts.voice:speak("start",.38)
	if not testing:
		get_tree().auto_accept_quit=false
		get_window().min_size=Vector2i(800,450)
		get_viewport().gui_disable_input=false
		DisplayServer.window_set_title("星爪识字队")
		if not opts.voice:opts.level=0

func shutdown():
	if closing:return
	closing=true
	silence()
	music.stop()
	for ap in voices:ap.stop()
	await get_tree().create_timer(.19).timeout
	get_tree().quit()

func _notification(what):
	if what==NOTIFICATION_WM_CLOSE_REQUEST and is_node_ready():shutdown()
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready() and not testing:
		pad.has_focus=false
		pad.clear_motion()
		if scene=="game" and overlay=="":pause_game()
		if is_instance_valid(music):music.stream_paused=true
	if what==NOTIFICATION_APPLICATION_FOCUS_IN and is_node_ready():
		if pad:pad.has_focus=true
		if is_instance_valid(music):music.stream_paused=false
		focus_guard=.12

func store_progress():
	if testing and save_file.begins_with("user://"):return
	var d={"stats":stats,"money":money,"pet":pet,"truck":truck,"book":book,"half":half,"faults":faults,"clears":clears,"opts":opts}
	d["expedition"]=travel.save()
	d["last_game"]=last_game
	var temp=FileAccess.open(save_file+".tmp",FileAccess.WRITE)
	if temp==null:
		warned=true
		return
	temp.store_string(JSON.stringify(d))
	temp.close()
	var folder=DirAccess.open(save_file.get_base_dir())
	var fname=save_file.get_file()
	if folder.file_exists(fname):
		if folder.rename(fname,backup_file.get_file())!=OK:
			warned=true
			return
	warned=folder.rename(fname+".tmp",fname)!=OK

func restore():
	if testing and save_file.begins_with("user://"):return
	for path in [save_file,backup_file]:
		if not FileAccess.file_exists(path):continue
		var d=JSON.parse_string(FileAccess.get_file_as_string(path))
		if not d is Dictionary or not d.has("stats"):continue
		stats=d.stats
		money=int(d.money)
		pet=clampi(d.pet,0,5)
		truck=clampi(d.truck,0,17)
		book=clampi(d.book,0,LESSONS)
		half=clampi(d.half,0,1)
		last_game=clampi(int(d.get("last_game",0)),0,Games.size()-1)
		if pad:pad.remembered="isle"+str(last_game)
		clears=d.clears.map(func(i):return int(i))
		while clears.size()<Games.size():clears.append(0)
		faults=d.faults.map(func(i):return int(i))
		opts.merge(d.opts,true)
		opts.level=clampi(opts.level,0,2)
		travel.load_progress(d.get("expedition",{}))
		return

func vehicle_cost(i):
	return i*8

func course(n):
	if n==0:return first.duplicate()
	return cards.slice((n-1)*10,n*10)

func book_name(n):
	return "启航课" if not n else "第 %d 课"%n

func schedule():
	if review and faults.size()>0:
		var chosen=[]
		for i in faults:
			chosen.append(cards[i-1])
			if chosen.size()==5:break
		for d in course(book):
			if chosen.size()==5:break
			if not d in chosen:chosen.append(d)
		return chosen
	return course(book).slice(half*5,half*5+5)

func advance_lesson():
	# book/half point at the NEXT deal. Giving out a hand does not give
	# credit for any of its characters, stars, or completed rounds.
	if half==0:
		half=1
	else:
		half=0
		book=1 if book==LESSONS else book+1
	store_progress()

func navigate(page):
	if page!="missions":travel.preview_next=false
	travel.active=false
	review=false
	scene=page
	overlay=""
	silence()
	zones.clear()
	fx.clear()
	fxtext.clear()
	clock=0
	fade=.17
	game=null
	play_music()
	if page=="book":ui.open_book()
	if page=="garage":ui.open_garage()
	if page=="missions":travel.open()

func play(which,replay=false,quest=false):
	if not replay:
		travel.active=quest
		pack=travel.deck() if quest else schedule()
		round_book=book
		if not quest and not review:
			last_game=which
			pad.remembered="isle"+str(which)
			advance_lesson()
	mode=which
	scene="game"
	overlay=""
	clock=0
	fade=.22
	earned=0
	bonus=0
	done=[]
	current=0
	wrong=[]
	active_faults=[]
	bonus_item=""
	prize_tab=-1
	prize_index=-1
	fx.clear()
	fxtext.clear()
	zones.clear()
	game=Games[which].new(self)
	game.start()
	next_prompt(true)
	pad.context=""
	play_music(mode>=2)
	if opts.voice:
		if pad.active and clears[mode]==0:speak("pad"+str(mode),.12,card().rank if mode!=1 else "")
		elif mode!=1 and not cue:speak(card().rank,.18)
		elif clears[mode]==0:
			speak(INTROS[mode],.18,card().rank if mode!=1 else "")
		elif mode!=1:speak(card().rank,.26)
		else:speak("match",.24)

func next_prompt(initial=false):
	pad.context=""
	answer_time=0.0
	wrong=[]
	next_delay=0.0
	cue=opts.level==0 or not opts.voice or (opts.level==1 and not stats.has(card().hanzi))
	if mode==1:return
	game.question()
	if not initial and opts.voice:speak(card().rank,.16)

func card():
	return pack[mini(current,4)]

func choices():
	var rest=[]
	for d in pack:
		if d.hanzi!=card().hanzi and d.pinyin!=card().pinyin:rest.append(d)
	var pool=first if travel.active else course(round_book)
	for d in pool:
		if not d in rest and d.hanzi!=card().hanzi and d.pinyin!=card().pinyin:rest.append(d)
	if rest.size()<2:rest.append_array(first.filter(func(d):return d.hanzi!=card().hanzi and not d in rest))
	rest.shuffle()
	game_order=[card(),rest[0],rest[1]]
	game_order.shuffle()
	return game_order

func bad(index,p):
	if not index in wrong:
		wrong.append(index)
		if not int(card().rank) in active_faults:active_faults.append(int(card().rank))
		cue=true
		sound("oops")
		floaty("再试一次",p+Vector2(0,-44),Color("ffcf9d"))
		if opts.voice:speak(card().rank,.25)

func collect(p):
	if bonus>=5:return
	bonus+=1
	burst(p,GOLD,10)
	sound("star",1+bonus*.05)
	floaty("+1",p,GOLD)

func success(d,p,delay=1.0):
	if int(d.rank) in done:return
	var id=int(d.rank)
	var retry=id in active_faults
	if retry and not id in faults:faults.append(id)
	elif not retry:faults.erase(id)
	done.append(id)
	stats[d.hanzi]=int(stats.get(d.hanzi,0))+1
	store_progress()
	earned+=2
	burst(p,MINT,24)
	burst(p,GOLD,12,.76)
	sound("good",.96+done.size()*.055)
	if mode!=1:
		cue=true
		next_delay=delay
	else:
		if opts.voice:speak(d.rank)
		if done.size()==5:next_delay=1.5

func finish():
	overlay="done"
	zones.clear()
	var before=money
	money+=earned+bonus
	clears[mode]+=1
	for i in trucks.size():
		if before<vehicle_cost(i) and money>=vehicle_cost(i):
			bonus_item="新车  "+trucks[i].name
			prize_tab=1
			prize_index=i
	for i in PET_NEED.size():
		if before<PET_NEED[i] and money>=PET_NEED[i]:
			bonus_item+="    " if bonus_item!="" else ""
			bonus_item+="新伙伴  "+PET_NAMES[i]
			prize_tab=0
			prize_index=i
	if travel.active:travel.complete(earned+bonus)
	store_progress()
	sound("finish",1,-7)
	speak("badge" if travel.active and travel.new_badge else "win",.28)
	burst(Vector2(270,230),GOLD,58,1.55)
	burst(Vector2(1310,240),MINT,58,1.55)

func pause_game():
	overlay="pause"
	zones.clear()
	silence()

func resume_game():
	overlay=""
	if opts.voice and mode!=1 and next_delay<=0:speak(card().rank,.12)
	if mode==4:game.grace=maxf(game.grace,1.15)

func _process(delta):
	step(minf(delta,.05))
	queue_redraw()

func step(dt):
	if closing:return
	age+=dt
	fade=maxf(0,fade-dt)
	focus_guard=maxf(0,focus_guard-dt)
	audio_tick(dt)
	tick_fx(dt)
	pad.tick(dt)
	if overlay!="":return
	clock+=dt
	if scene=="game":
		answer_time+=dt
		game.tick(dt)
		if next_delay>0:
			next_delay-=dt
			if next_delay<=0:
				if done.size()==5:finish()
				else:
					current+=1
					next_prompt()

func _draw():
	zones.clear()
	if scene=="game":
		game.paint()
		ui.hud()
	elif scene=="map":ui.map()
	elif scene=="book":ui.study()
	elif scene=="garage":ui.garage()
	elif scene=="missions":travel.paint()
	if overlay!="":
		zones.clear()
		shade(.66)
		ui.modal()
	pad.paint()
	draw_fx()
	if warned:text("无法保存进度，请检查磁盘空间",Vector2(800,878),24,GOLD,800,0,4)
	if fade>0:shade(fade*2.15)
	var now=pad.focus if pad.active else hit(cursor)
	if now!=hover:
		hover=now
		Input.set_default_cursor_shape(Input.CURSOR_POINTING_HAND if now!="" else Input.CURSOR_ARROW)

func toggle_screen():
	var w=get_window()
	w.mode=Window.MODE_WINDOWED if w.mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN

func escape():
	if overlay=="done":navigate("map")
	elif overlay=="pause":resume_game()
	elif overlay=="guide":overlay="settings"
	elif overlay!="":
		overlay="pause" if overlay=="settings" and scene=="game" else ""
		zones.clear()
	elif scene=="game":pause_game()
	elif scene!="map":navigate("map")
	else:overlay="exit"
	zones.clear()

func _input(event):
	if closing:return
	if event is InputEventJoypadButton or event is InputEventJoypadMotion:
		pad.input(event)
		return
	if event is InputEventMouseMotion:
		if pad.active and event.relative.length_squared()<4:return
		pad.pointer()
		cursor=event.position
		if scene=="game" and mode==2 and overlay=="":game.mouse(cursor)
	if event is InputEventMouseButton and event.pressed and focus_guard<=0:
		pad.pointer()
		cursor=event.position
		if event.button_index==MOUSE_BUTTON_LEFT:activate(hit(cursor))
		elif event.button_index==MOUSE_BUTTON_RIGHT:escape()
		elif scene=="book" and overlay=="":
			if event.button_index==MOUSE_BUTTON_WHEEL_UP:ui.action("prev")
			if event.button_index==MOUSE_BUTTON_WHEEL_DOWN:ui.action("next")
	elif event is InputEventKey and event.pressed and not event.echo:
		var k=event.keycode
		if k>=KEY_KP_1 and k<=KEY_KP_8:k=KEY_1+k-KEY_KP_1
		elif k==KEY_KP_ENTER:k=KEY_ENTER
		if scene=="map" or overlay!="":
			var arrows={KEY_LEFT:Vector2.LEFT,KEY_RIGHT:Vector2.RIGHT,KEY_UP:Vector2.UP,KEY_DOWN:Vector2.DOWN}
			if k in arrows:
				pad.use(-2)
				pad.move(arrows[k])
				return
			if k in [KEY_ENTER,KEY_SPACE]:
				pad.use(-2)
				var selected=pad.focus
				pad.pointer()
				activate(selected)
				return
		pad.pointer()
		press(k)

func press(k):
	if k==KEY_F11:
		toggle_screen()
		return
	if k==KEY_ESCAPE:
		escape()
		return
	if overlay!="":
		if k==KEY_ENTER or k==KEY_SPACE:
			if overlay=="done":activate("more")
			elif overlay=="pause":activate("continue")
		return
	if scene=="map" and k in [KEY_ENTER,KEY_SPACE]:
		activate(pad.remembered)
	elif scene=="map" and k>=KEY_1 and k<=KEY_7:
		play(k-KEY_1)
	elif scene=="map" and k==KEY_8:navigate("missions")
	elif scene=="missions":travel.key(k)
	elif scene=="game":
		if k==KEY_R and mode!=1:activate("listen")
		elif k==KEY_P:pause_game()
		else:game.key(k)
	elif scene=="book" or scene=="garage":ui.key(k)

func activate(id):
	if id=="":return
	if id.begins_with("game_"):
		if scene=="game" and overlay=="":game.click(id.trim_prefix("game_"))
		return
	if id=="listen":
		cue=true
		speak(card().rank)
		if mode==4:game.grace=maxf(game.grace,1.75)
		return
	sound("tap",randf_range(.94,1.06),-14)
	if scene=="missions" and overlay=="" and id!="home":
		travel.action(id)
		return
	ui.action(id)

func paint_hint(p,width=384):
	var d=card()
	var target=d.word.replace(d.hanzi,"？") if not cue else d.word
	var h=140
	pill(p+Vector2(0,7),width,h,Color("051b50ac"),34)
	pill(p,width,h,PALE,34,5,Color("77dcff"))
	var left=p+Vector2(-width*.5+72,0)
	art(d.image,left,109,108)
	var cx=p.x+37
	text(d.pinyin,Vector2(cx,p.y-38),26,Color("2468b5"),width-185,2)
	if target.length()<=8:
		var sz=mini(49,int((width-190)/target.length()))
		for i in target.length():
			var q=Vector2(cx+(i-(target.length()-1)*.5)*sz,p.y+18)
			var hl=target[i]==d.hanzi or target[i]=="？"
			if hl:pill(q,sz,sz*1.25,Color("ffe195"),11)
			text(target[i],q,sz,Color("ce5211") if hl else INK,sz,1)
	else:
		text(target,Vector2(cx,p.y+15),32,INK,width-182)
	button("listen",p+Vector2(width*.5-36,0),"",52,54,Color("2189ed"),24,"sound")

func arc_pulse(p,r,col,i):
	var a=clock*1.6+i*2
	draw_arc(p,r,a,a+.8,20,Color(col,.35),3,true)

func medal(p):
	pill(p,230,57,Color("0b2359df"),29,2,Color("507cc0"))
	for j in 5:
		var q=p+Vector2((j-2)*41,0)
		if j<done.size():art("star",q,40)
		else:
			circle(q,13,Color("46639a"))
			circle(q,10,Color("142b54"))
			if j==done.size():circle(q,7,Color("7cedff"))

