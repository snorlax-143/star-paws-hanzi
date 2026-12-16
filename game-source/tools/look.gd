extends SceneTree
var main
var dir
func _initialize():
	run.call_deferred()
func shot(key):
	main.queue_redraw()
	await process_frame
	await RenderingServer.frame_post_draw
	var img=root.get_texture().get_image()
	img.save_png(dir.path_join(key+".png"))
	print("CAPTURE ",key)
func tick(n):
	for i in n:main.step(1.0/60)
func run():
	dir=OS.get_cmdline_user_args()[-1]
	main=load("res://main.tscn").instantiate()
	root.add_child(main)
	main.set_process(false)
	main.set_process_input(false)
	main.cursor=Vector2(-50,-50)
	tick(160)
	await shot("map")
	for i in 5:
		main.play(i)
		tick(95)
		await shot(["mine","pairs","flight","arena","race"][i])
		if i==0:
			main.game.click("0")
			tick(41)
			await shot("claw")
		if i==1:
			tick(128)
			main.game.click("1")
			tick(20)
			await shot("flipped")
		if i==3:
			tick(122)
			await shot("warn")
			main.game.click("guard")
			tick(15)
			await shot("guard")
			main.game.click(str(main.game_order.find(main.card())))
			tick(29)
			await shot("punch")
	main.navigate("book")
	tick(30)
	await shot("book")
	main.ui.page=42
	tick(19)
	await shot("book2")
	main.navigate("garage")
	tick(45)
	await shot("garage")
	main.ui.action("cars")
	tick(10)
	await shot("trucks")
	main.navigate("map")
	main.ui.action("settings")
	tick(23)
	await shot("settings")
	main.overlay=""
	main.play(3)
	main.done=[1,2,3,4,5]
	main.earned=10
	main.finish()
	tick(57)
	await shot("done")
	main.shutdown()
