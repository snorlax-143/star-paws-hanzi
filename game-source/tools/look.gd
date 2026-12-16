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
	print("Controller hardware count ",Input.get_connected_joypads().size())
	main.pad.use(18)
	main.pad.move(Vector2.RIGHT)
	tick(11)
	await process_frame
	await shot("pad-map")
	main.pad.press(JOY_BUTTON_Y)
	tick(30)
	await shot("missions")
	main.pad.press(JOY_BUTTON_B)
	main.pad.press(JOY_BUTTON_START)
	tick(11)
	await shot("pad-settings")
	main.activate("guide")
	tick(9)
	await shot("pad-guide")
	main.navigate("map")
	for i in 7:
		main.play(i)
		tick(95)
		await shot(["mine","pairs","flight","arena","race","jump","factory"][i])
		if i==5:
			main.pad.press(JOY_BUTTON_A)
			tick(8)
			await shot("leap")
			tick(19)
			await shot("popped")
		if i==6:
			main.pack[0]=main.by_char["搅"]
			main.next_prompt()
			main.pad.press(JOY_BUTTON_X)
			tick(20)
			await shot("assembly")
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
	main.ui.page=110
	main.ui.focus=9
	main.pad.pick("learn9")
	tick(9)
	await shot("booklast")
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
	main.navigate("missions")
	main.travel.selected=4
	main.travel.leg=2
	main.travel.best={"12":13,"13":15}
	main.travel.launch()
	tick(54)
	await shot("mission-game")
	main.done=[1,2,3,4,5]
	main.earned=10
	main.finish()
	tick(57)
	await shot("badge")
	main.navigate("missions")
	tick(14)
	await shot("missions-plus")
	main.silence()
	main.music.stop()
	for v in main.voices:v.stop()
	await create_timer(.34).timeout
	main.shutdown()
