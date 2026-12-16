extends SceneTree
# External runner. Run with -- --test <a dedicated existing QA directory>.
var g
var failures=0
var seconds=0
var rootdir
func _initialize():later.call_deferred()
func check(truth,key):
	if not truth:
		failures+=1
		print("FAIL ",key)
func tick(frames):
	for i in frames:
		g.step(1.0/60)
		seconds+=1
func paint():
	g.queue_redraw()
	await process_frame
	await process_frame
func mouse(p):
	var e=InputEventMouseButton.new()
	e.position=p
	e.button_index=MOUSE_BUTTON_LEFT
	e.pressed=true
	g._input(e)
func choose(id):
	for i in range(g.zones.size()-1,-1,-1):
		var a=g.zones[i]
		if a[1]==id:
			mouse(a[0].get_center())
			return
	check(false,"missing click zone "+id+" scene "+g.scene+" "+g.overlay)
func key(code):
	var e=InputEventKey.new()
	e.keycode=code
	e.pressed=true
	g._input(e)
func inspect_assets():
	var images={}
	for d in g.cards:
		images[d.image]=true
		check(g.recordings.has(str(d.rank)),"voice/rank "+d.hanzi)
		check(d.word[int(d.target_index)]==d.hanzi,"data "+d.hanzi)
	for vehicle in g.trucks:images[vehicle.image]=true
	for p in images:
		var t=load("res://data/"+p)
		check(t!=null and t.get_width()>0,p)
	for k in g.recordings:
		var pair=g.recordings[k]
		g.bank.seek(int(pair[0]))
		var clip=AudioStreamOggVorbis.load_from_buffer(g.bank.get_buffer(int(pair[1])))
		check(clip!=null and clip.get_length()>.1,"audio "+k)
	print("Checked ",images.size()," illustrations and ",g.recordings.size()," speech recordings.")
	for l in 111:
		g.book=l
		g.half=l%2
		g.pack=g.schedule()
		g.round_book=l
		for i in 5:
			g.current=i
			var choices=g.choices()
			check(choices.size()==3 and choices.count(g.card())==1,"distractors "+str(l))
	g.book=0
	g.half=0
	g.current=0
func later():
	check(OS.get_cmdline_user_args().has("--test"),"test flag")
	if failures:quit(2);return
	rootdir=OS.get_cmdline_user_args()[-1]
	g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.set_process(false)
	g.set_process_input(false)
	g.save_file=rootdir.path_join("save-test.json")
	g.backup_file=rootdir.path_join("save-backup.json")
	g.cursor=Vector2(-1,-1)
	tick(41)
	await paint()
	check(g.testing and g.cards.size()==1100 and g.trucks.size()==18,"init")
	check(g.speaker.stream!=null,"intro")
	inspect_assets()
	for m in 7:
		await paint()
		choose("isle"+str(m))
		tick(39)
		await paint()
		check(g.scene=="game" and g.mode==m,"mode/start "+str(m))
		key(KEY_ESCAPE)
		var t=g.clock
		tick(120)
		check(g.clock==t and g.overlay=="pause","pause")
		await paint()
		choose("settings")
		await paint()
		choose("level2")
		choose("close")
		await paint()
		choose("continue")
		check(g.overlay=="" and g.opts.level==2,"resume")
		var begin=g.money
		for i in 5:
			tick(39)
			await paint()
			var game=g.game
			if m!=1:
				choose("listen")
				tick(7)
				check(g.cue and g.speaker.stream!=null,"narrate "+str(i))
			var right=g.game_order.find(g.card())
			if m==0:
				if i==0:
					choose("game_3")
					tick(87)
					check(g.bonus==1,"mine bonus")
					await paint()
					choose("game_"+str((right+1)%3))
					tick(85)
					check(g.wrong.size()==1 and g.done.size()==0,"mine wrong")
					await paint()
				choose("game_"+str(right))
			if m==1:
				if i==0:
					var a=game.guest
					choose("game_right")
					check(game.guest!=a,"pet change")
					choose("game_peek")
					choose("game_0")
					choose("game_"+str(game.tiles.find((game.tiles[0]+1)%5+5)))
					tick(59)
					check(game.matched.size()==0 and game.flipped.is_empty(),"memory mismatch")
				choose("game_"+str(game.tiles.find(i)))
				tick(15)
				choose("game_"+str(game.tiles.find(i+5)))
			if m==2:
				game.mouse(Vector2(152,279))
				if i==0:
					key(KEY_SPACE)
					check(game.cooldown>0,"nova")
					key(KEY_1+(right+1)%3)
					tick(215)
					check(g.wrong.size()==1,"flight wrong")
				key(KEY_1+right)
			if m==3:
				if i==0:
					key(KEY_1+(right+1)%3)
					tick(144)
					check(game.ready,"counter warning")
					key(KEY_SPACE)
					check(game.guard>0 and game.block,"guard timing")
				key(KEY_1+right)
			if m==4:
				if i==0:
					choose("game_down")
					tick(342)
					check(g.wrong.size()>0 and g.current==0,"race retry on miss")
				key(KEY_UP if game.target_lane==0 else KEY_DOWN)
			if m==5:
				if i==0:
					choose("game_"+str((right+1)%3))
					tick(142)
					check(g.wrong.size()==1,"rescue miss")
					await paint()
				choose("game_"+str(right))
			if m==6:
				if i==0:
					choose("game_hint")
					check(game.hint>0,"see next glyph")
					for k in game.tiles.size():
						if game.tiles[k]!=game.word[0]:
							choose("game_"+str(k))
							break
					check(not g.wrong.is_empty(),"factory mistake")
				for c in game.word:
					for k in game.tiles.size():
						if game.tiles[k]==c and k not in game.used:
							await paint()
							choose("game_"+str(k))
							tick(22)
							break
				check(game.made==game.word.length(),"assemble")
			for j in 630:
				tick(1)
				if j%26==0:await paint()
				if g.overlay=="done":break
				if m==1 and i<4 and g.done.size()>i:break
				if g.current!=i and m!=1:break
			check(g.done.size()==i+1,"step %d.%d (actual: %d)"%[m,i,g.done.size()])
		check(g.overlay=="done" and g.money>=begin+10 and g.money<=begin+15,"earned "+str(m))
		print("Finished ",g.TITLES[m]," with ",g.money-begin," stars, chapter ",g.book," half ",g.half)
		await paint()
		choose("recap0")
		if m==0:
			choose("garage")
			check(g.ui.tab==1 and g.ui.select>0,"reward link")
			await paint()
			choose("equip")
			check(g.truck>0,"equip")
			await paint()
		choose("home")
		tick(16)
		await paint()
		check(g.scene=="map","return")
	check(g.stats.size()>=24 and g.faults.size()>=3,"progress")
	check(g.book==3 and g.half==1,"schedule")
	check(not g.warned,"save warnings")
	var saved_money=g.money
	var stored_pet=g.pet
	var truck=g.truck
	var learned=g.stats.size()
	g.money=0
	g.stats={}
	g.truck=0
	g.book=0
	g.restore()
	check(g.money==saved_money and g.stats.size()==learned and g.pet==stored_pet and g.truck==truck and g.book==3,"read-back")
	print("Saved and restored ",g.money," stars, ",learned," different characters, ",g.faults.size()," practice targets.")
	await paint()
	choose("review")
	for id in g.faults.slice(0,5):check(g.pack.has(g.cards[id-1]),"review "+str(id))
	g.navigate("book")
	await paint()
	choose("seen")
	await paint()
	choose("next")
	await paint()
	choose("all")
	for i in 12:g.ui.action("next10")
	await paint()
	choose("learn9")
	check(g.ui.rows()[9].rank==1100,"last character")
	choose("take1")
	check(g.book==110 and g.half==1 and not g.review,"late chapter")
	key(KEY_KP_3)
	check(g.mode==2 and g.pack[4].rank==1100,"keypad launches selected final group")
	check(g.book==1 and g.half==0,"final group wraps immediately")
	tick(115)
	await paint()
	key(KEY_ESCAPE)
	key(KEY_DOWN)
	key(KEY_DOWN)
	key(KEY_KP_ENTER)
	check(g.scene=="map","pause keyboard navigation")
	key(KEY_LEFT)
	key(KEY_ENTER)
	check(g.mode==1 and g.pack[0].rank==1 and g.half==1,"arrows start another game with new characters")
	g.navigate("map")
	g.restore()
	check(g.schedule()[0].rank==6 and g.money==saved_money,"uncompleted round persists next group without credit")
	g.navigate("garage")
	await paint()
	choose("cars")
	await paint()
	choose("item17")
	choose("equip")
	check(g.truck==truck,"locked truck")
	g.money=200
	choose("equip")
	check(g.truck==17,"unlocked truck")
	print("TEST END | ",failures," failures | ",seconds," simulated frames.")
	g.silence()
	g.music.stop()
	for p in g.voices:p.stop()
	await create_timer(.28).timeout
	quit(1 if failures else 0)

