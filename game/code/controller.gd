extends RefCounted
# Physical face positions use Godot's cross-platform joypad mapping.
var g
var active=false
var device=-1
var focus=""
var context=""
var remembered="isle0"
var stick=Vector2.ZERO
var buttons=Vector2.ZERO
var held=Vector2.ZERO
var wait=0.0
var has_focus=true
var armed=true

func _init(host):
	g=host
	remembered="isle"+str(g.last_game)
	Input.joy_connection_changed.connect(connection)
	var ids=Input.get_connected_joypads()
	if not ids.is_empty() and not g.testing:connection(ids[0],true)

func clear_motion():
	held=Vector2.ZERO
	stick=Vector2.ZERO
	buttons=Vector2.ZERO
	wait=0.0
	armed=true

func connection(id,connected):
	if connected and device<0:
		use(id)
		g.floaty("手柄已连接",Vector2(800,202),g.MINT)
	elif not connected and id==device:
		if active and g.scene=="game" and g.overlay=="":g.pause_game()
		device=-1
		pointer()
		g.floaty("手柄已断开",Vector2(800,212))
		for next in Input.get_connected_joypads():
			if next!=id:
				use(next)
				break

func pointer():
	if active:
		active=false
		clear_motion()
		g.hover=""
		if not g.testing:Input.mouse_mode=Input.MOUSE_MODE_VISIBLE

func use(id):
	if not active or device!=id:
		clear_motion()
		device=id
		active=true
		g.hover=""
		g.cursor=Vector2(-100,-100)
		context=""
		if not g.testing:Input.mouse_mode=Input.MOUSE_MODE_HIDDEN
	sync()

func playing():
	return g.scene=="game" and g.overlay==""

func steer():
	if not active or not playing():return Vector2.ZERO
	var v=stick
	if g.mode!=2:v+=buttons
	return v.limit_length(1.0)

func input(e):
	if not has_focus:return
	if e is InputEventJoypadMotion:
		if e.axis not in [JOY_AXIS_LEFT_X,JOY_AXIS_LEFT_Y]:return
		var v=e.axis_value
		if not active or device!=e.device:
			if abs(v)<.59:return
			use(e.device)
		stick[e.axis]=0.0 if abs(v)<.24 else signf(v)*(abs(v)-.24)/.76
		if playing() and g.mode in [2,5]:return
		check_direction()
	elif e is InputEventJoypadButton:
		var b=e.button_index
		if e.pressed:use(e.device)
		if not active or device!=e.device:return
		if b in [JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_RIGHT,JOY_BUTTON_DPAD_UP,JOY_BUTTON_DPAD_DOWN]:
			var v={JOY_BUTTON_DPAD_LEFT:Vector2.LEFT,JOY_BUTTON_DPAD_RIGHT:Vector2.RIGHT,JOY_BUTTON_DPAD_UP:Vector2.UP,JOY_BUTTON_DPAD_DOWN:Vector2.DOWN}[b]
			var axis=0 if v.x else 1
			if e.pressed:buttons[axis]=v[axis]
			elif buttons[axis]==v[axis]:buttons[axis]=0
			check_direction()
		elif e.pressed:press(b)

func check_direction():
	var v=buttons
	if v==Vector2.ZERO and not (playing() and g.mode in [2,5]):
		var limit=.28 if held!=Vector2.ZERO else .55
		if maxf(abs(stick.x),abs(stick.y))>limit:
			v=Vector2(signf(stick.x),0) if abs(stick.x)>abs(stick.y) else Vector2(0,signf(stick.y))
	if v==Vector2.ZERO:armed=true
	if v==held:return
	held=v
	wait=.38
	if v!=Vector2.ZERO and armed:move(v)

func tick(dt):
	if not active:return
	sync()
	if held==Vector2.ZERO or not armed or (playing() and g.mode in [4,5]):return
	wait-=dt
	if wait<=0:
		move(held)
		wait=.155

func row(prefix,first,count):
	var r=[]
	for i in range(first,first+count):r.append(prefix+str(i))
	return r

func menu_rows():
	match g.overlay:
		"pause":return [["continue"],["settings"],["home"]]
		"settings":return [["music","sound"],["voice","calm"],["level0","level1","level2"],["screen","guide","close"]]
		"guide":return [["close"]]
		"exit":return [["close","quit"]]
		"done":return [row("recap",0,5),["home","retry","garage","more"]]
	match g.scene:
		"map":
			var top=["book","settings"]
			if g.faults.size():top.push_front("review")
			return [top,row("isle",0,4),["isle4","isle5","isle6","missions"],["buddy","lesson","garage"]]
		"book":
			var a=[["home","all","seen"],["read","prev10","prev","next","next10"]]
			var n=g.ui.rows().size()
			a.append(row("learn",0,mini(n,5)))
			if n>5:a.append(row("learn",5,n-5))
			var tail=[]
			if g.ui.rows()[g.ui.focus].sentence!="":tail.append("sentence")
			if not g.ui.collection:tail.append_array(["take0","take1"])
			if not tail.is_empty():a.append(tail)
			return a
		"garage":
			var a=[["home","pets","cars"]]
			var cols=3 if not g.ui.tab else 6
			for i in (2 if not g.ui.tab else 3):a.append(row("item",i*cols,cols))
			a.append(["pat","equip"])
			return a
		"missions":
			var rows=[["home","resume"]]
			for i in 3:rows.append(row("quest",i*4,4))
			rows.append(row("leg",0,3))
			rows.append(["brief","launch"])
			return rows
	return []

func pick(id,noise=false):
	if id==focus:return
	focus=id
	if g.overlay=="":
		if g.scene=="book" and id.begins_with("learn"):g.ui.focus=int(id.trim_prefix("learn"))
		if g.scene=="garage" and id.begins_with("item"):g.ui.select=int(id.trim_prefix("item"))
	if noise:g.sound("tap",1.32,-19)
	if g.scene=="map" and g.overlay=="" and (id.begins_with("isle") or id=="missions"):remembered=id

func sync():
	if not active:return
	var screen=g.overlay if g.overlay!="" else g.scene
	if playing():screen+=str(g.mode)+"/"+str(g.current)+"/"+str(g.done.size())
	if context==screen:
		if playing() and g.mode==0 and g.game.pick==-1 and g.next_delay<=0 and focus not in ore_ids():
			pick(ore_ids().front())
		return
	context=screen
	if held!=Vector2.ZERO:armed=false
	match screen:
		"map":pick(remembered)
		"book":pick("learn"+str(g.ui.focus))
		"garage":pick("item"+str(g.ui.select))
		"missions":pick("launch" if g.travel.preview_next else "quest"+str(g.travel.selected))
		"settings":pick("music")
		"pause":pick("continue")
		"guide","exit":pick("close")
		"done":pick("more")
		_:
			if not playing():return
			match g.mode:
				0:pick("game_1")
				1:
					for i in 10:
						if i not in g.game.matched:
							pick("game_"+str(i))
							break
				2,3:pick("game_1")
				6:pick("game_"+str(g.game.next_free(0,1)))
				_:pick("")

func ore_ids():
	var r=[]
	for i in [0,3,1,4,2]:
		if i not in g.game.found and (i<3 or g.bonus<5):r.append("game_"+str(i))
	return r

func cycle(ids,step):
	if ids.size()>0:pick(ids[posmod(ids.find(focus)+step,ids.size())],true)

func move(d):
	sync()
	var step=1 if d.x+d.y>0 else -1
	if playing():
		match g.mode:
			0:
				if g.game.pick<0:cycle(ore_ids(),step)
			1:
				var i=int(focus.trim_prefix("game_"))
				if d.y:i=(i+5)%10
				else:i=i-i%5+posmod(i+step,5)
				pick("game_"+str(i),true)
			2,3:cycle(["game_0","game_1","game_2"],step)
			4:g.game.click("up" if step<0 else "down")
			6:
				var i=int(focus.trim_prefix("game_"))
				pick("game_"+str(g.game.next_free(i+step,step)),true)
		return
	var rows=menu_rows()
	for y in rows.size():
		var x=rows[y].find(focus)
		if x<0:continue
		if d.x:cycle(rows[y],step)
		else:
			var next=rows[posmod(y+step,rows.size())]
			var col=roundi((x+.5)*next.size()/rows[y].size()-.5)
			pick(next[clampi(col,0,next.size()-1)],true)
		if g.scene=="missions" and g.overlay=="" and focus.begins_with("quest"):g.travel.action(focus)
		return
	if rows.size():pick(rows[0][0])

func press(b):
	sync()
	if b==JOY_BUTTON_B:
		g.escape()
		return
	if b==JOY_BUTTON_START:
		if g.overlay=="pause":g.activate("continue")
		elif playing():g.pause_game()
		elif g.overlay=="" and g.scene=="map":g.activate("settings")
		elif g.overlay=="done":g.activate("more")
		return
	var lb=b==JOY_BUTTON_LEFT_SHOULDER
	var shoulder=lb or b==JOY_BUTTON_RIGHT_SHOULDER
	if playing():
		if b==JOY_BUTTON_Y:
			g.activate("game_peek" if g.mode==1 else "listen")
		elif b==JOY_BUTTON_A:
			match g.mode:
				4,5:g.game.key(KEY_SPACE)
				1:
					g.activate(focus)
					if g.game.flipped.size()==1:
						var n=g.game.flipped[0]
						pick("game_"+str((n+5)%10))
				_:g.activate(focus)
		elif b==JOY_BUTTON_X:
			match g.mode:
				0:g.game.key(KEY_SPACE)
				1:g.activate("game_pet")
				2,3:g.game.key(KEY_SPACE)
				5:g.game.click("dash")
				6:g.game.click("hint")
		elif shoulder:
			if g.mode==1:g.game.click("left" if lb else "right")
			elif g.mode in [0,2,3,6]:move(Vector2.LEFT if lb else Vector2.RIGHT)
		return
	if g.overlay=="":
		match g.scene:
			"map":
				if shoulder:
					g.activate("book" if lb else "garage")
					return
				if b==JOY_BUTTON_Y:g.activate("missions");return
				if b==JOY_BUTTON_X and not g.faults.is_empty():g.activate("review");return
			"book":
				if shoulder:
					g.activate("prev" if lb else "next")
					pick("learn0")
					return
				if b==JOY_BUTTON_X and not g.ui.collection:
					g.activate("take0" if g.ui.focus<5 else "take1")
					return
				if b==JOY_BUTTON_Y:g.activate("sentence");return
			"garage":
				if shoulder:
					g.activate("pets" if lb else "cars")
					pick("item"+str(g.ui.select))
					return
				if b==JOY_BUTTON_X:g.activate("equip");return
			"missions":
				if shoulder:
					var n=g.travel.unlocked(g.travel.selected)+1
					g.travel.action("leg"+str(posmod(g.travel.leg+(-1 if lb else 1),n)))
					pick("leg"+str(g.travel.leg))
					return
				if b==JOY_BUTTON_X:g.activate("launch");return
				if b==JOY_BUTTON_Y:g.activate("brief");return
	if b==JOY_BUTTON_A:
		var id=focus
		var locked=id.begins_with("leg") and int(id[-1])>g.travel.unlocked(g.travel.selected)
		g.activate(id)
		if g.overlay!="":return
		if id in ["pets","cars"]:pick("item"+str(g.ui.select))
		elif id in ["all","seen"]:pick("learn0")
		elif id.begins_with("quest") or (id.begins_with("leg") and not locked) or id=="resume":pick("launch")

func caption():
	if device==-2:return "方向键选择     回车确认     Esc 返回"
	match g.overlay:
		"pause","exit","settings","guide":return "方向键 选择       A 确认       B 返回"
		"done":return "方向键 选择       A 确认或听字音       B 回地图"
	match g.scene:
		"map":return "A 进入    B 返回    Y 星球任务    LB 识字本    RB 车库    START 设置"
		"book":return "A 听字音      Y 听例句      LB / RB 翻页      X 选这组字      B 返回"
		"garage":return "LB / RB 换分类      A 查看      X 带上出发      B 返回"
		"missions":return "方向键 选星球      LB / RB 换关      Y 听故事      X 出发      B 返回"
	if playing():
		return [
			"左右 选宝藏    A 抓取    Y 听读    B 暂停",
			"方向键 选牌    A 翻牌    Y 偷看    LB / RB 换伙伴    B 暂停",
			"左摇杆 驾驶    十字键 选字    A 发射    X 震荡波    Y 听读",
			"左右 选字      A 出拳      X 护盾      Y 听读      B 暂停",
			"上下 选路线    A 切换    Y 听读    B 暂停",
			"左右 跑动    A 跳跃    X 冲刺    Y 听读    B 暂停",
			"左右 选字块    A 装配    X 提示    Y 听读    B 暂停"
		][g.mode]
	return ""

func paint():
	if not active:return
	sync()
	if g.overlay!="":g.ui.footnote(caption(),800,847,785)
	if playing() and (g.next_delay>0 or g.mode in [4,5]):return
	var rect=Rect2()
	for pair in g.zones:
		if pair[1]==focus:
			rect=pair[0]
			if focus not in ["close","read"]:break
	if not rect.has_area() and playing() and g.mode==1 and focus.begins_with("game_"):
		rect=g.center_rect(g.game.place(int(focus.trim_prefix("game_"))),202,273)
	if not rect.has_area():return
	if g.scene=="map" and g.overlay=="" and (focus.begins_with("isle") or focus=="missions"):
		rect=g.center_rect(rect.get_center()+Vector2(0,92),262,63)
	var pulse=0 if g.opts.calm else 1.6*sin(g.age*5)
	var edge=rect.grow(5+pulse)
	var radius=mini(29,roundi(edge.size.y*.42))
	g.panel(edge.grow(3),Color.TRANSPARENT,radius+3,8,g.NIGHT)
	g.panel(edge,Color.TRANSPARENT,radius,5,g.GOLD)
	var tag=Vector2(edge.position.x+11,edge.position.y+5)
	g.circle(tag,21,g.NIGHT)
	g.circle(tag,17,Color("0a965f"))
	g.text("↵" if device==-2 else "A",tag,23,g.WHITE,27,2)
