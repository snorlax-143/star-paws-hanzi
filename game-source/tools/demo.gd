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
func action(arg):
	g.activate("game_"+arg)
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
	await frames(93)
	mode(0)
	await frames(52)
	action(target())
	await frames(62)
	mode(1)
	await frames(100)
	var i=g.game.tiles.find(1)
	action(str(i))
	await frames(25)
	action(str(g.game.tiles.find(6)))
	await frames(57)
	mode(4)
	await frames(37)
	action("up")
	await frames(40)
	action("down")
	await frames(24)
	action("up")
	await frames(35)
	mode(2)
	g.game.mouse(Vector2(201,265))
	await frames(27)
	g.game.mouse(Vector2(391,628))
	await frames(26)
	action("pulse")
	await frames(9)
	action(target())
	await frames(40)
	mode(3)
	await frames(107)
	g.press(KEY_SPACE)
	await frames(17)
	for move in 5:
		action(target())
		for j in 115:
			await frames(1)
			if g.current!=move or g.overlay=="done":break
		if g.overlay=="done":break
		await frames(47)
	await frames(92)
	g.silence()
	g.music.stop()
	await frames(5)
	print("DEMO COMPLETE ",g.overlay," ",g.done.size())
	quit()
