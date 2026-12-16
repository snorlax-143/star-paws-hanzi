extends SceneTree
# Use Godot --write-movie, with --fixed-fps 30 and -- --test
var g
func _initialize():
	run.call_deferred()
func frames(n):
	for j in n:
		g.step(1.0/30.0)
		g.queue_redraw()
		await process_frame
func target():
	return str(g.game_order.find(g.card()))
func button(k,down=true):
	var e=InputEventJoypadButton.new()
	e.device=21
	e.button_index=k
	e.pressed=down
	g._input(e)
func tap(k):
	button(k)
	button(k,false)
func choose(n):
	for j in 8:
		if g.pad.focus=="game_"+str(n):break
		tap(JOY_BUTTON_DPAD_RIGHT)
		await frames(5)
	await frames(7)
	tap(JOY_BUTTON_A)
func mode(id):
	g.navigate("map")
	g.activate("isle"+str(id))
	if id!=1:g.activate("listen")
func run():
	if not OS.get_cmdline_user_args().has("--test"):
		quit(1)
		return
	g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.set_process(false)
	g.set_process_input(false)
	g.opts.level=0
	g.cursor=Vector2(-40,-40)
	g.pad.use(21)
	await frames(56)
	tap(JOY_BUTTON_DPAD_RIGHT)
	await frames(10)
	tap(JOY_BUTTON_DPAD_DOWN)
	await frames(12)
	tap(JOY_BUTTON_Y)
	await frames(105)
	tap(JOY_BUTTON_A)
	await frames(15)
	tap(JOY_BUTTON_A)
	await frames(49)
	await choose(target())
	await frames(58)
	mode(5)
	await frames(45)
	var direction=JOY_BUTTON_DPAD_RIGHT if g.game.ball(int(target())).x>g.game.pet.x else JOY_BUTTON_DPAD_LEFT
	if absf(g.game.ball(int(target())).x-g.game.pet.x)>60:
		button(direction)
		for j in 45:
			await frames(1)
			if absf(g.game.ball(int(target())).x-g.game.pet.x)<40:break
		button(direction,false)
		await frames(5)
	tap(JOY_BUTTON_A)
	await frames(51)
	mode(6)
	await frames(43)
	for c in g.game.word:
		for k in g.game.tiles.size():
			if g.game.tiles[k]==c and k not in g.game.used:
				await choose(k)
				await frames(14)
				break
	await frames(33)
	mode(1)
	await frames(90)
	var i=g.game.tiles.find(1)
	await choose(i)
	await frames(25)
	await choose(g.game.tiles.find(6))
	await frames(57)
	mode(4)
	await frames(37)
	tap(JOY_BUTTON_DPAD_UP)
	await frames(40)
	tap(JOY_BUTTON_DPAD_DOWN)
	await frames(24)
	tap(JOY_BUTTON_DPAD_UP)
	await frames(76)
	mode(2)
	g.pad.stick=Vector2(-.4,-1)
	await frames(27)
	g.pad.stick=Vector2(.27,.8)
	await frames(26)
	g.pad.stick=Vector2.ZERO
	tap(JOY_BUTTON_X)
	await frames(9)
	await choose(target())
	await frames(40)
	mode(3)
	await frames(107)
	tap(JOY_BUTTON_X)
	await frames(17)
	for move in 5:
		await choose(target())
		for j in 115:
			await frames(1)
			if g.current!=move or g.overlay=="done":break
		if g.overlay=="done":break
		await frames(39)
	await frames(92)
	g.silence()
	g.music.stop()
	await frames(5)
	print("DEMO COMPLETE ",g.overlay," ",g.done.size())
	quit()
