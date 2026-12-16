extends RefCounted

var g
var focus=0
var page=0
var tab=0
var select=0
var pet_jump=0.0
var islands=[Vector2(234,350),Vector2(598,525),Vector2(990,307),Vector2(1366,489)]
var greeting=["矿石里藏着宝贝！","来帮我找饼干吧！","我们一起飞向太空！","准备好变形了吗？"]
var collection=false
var seen=[]
var cursor_pos=0
const BLUE=Color("258af1")
const TEAL=Color("15b792")
const NAVY=Color("112e64")
const LILAC=Color("8760ee")
const AMBER=Color("ff942b")
const RED=Color("f45b69")
const DIM=Color("496599")
const MILK=Color("fffdf1")
const W=Color.WHITE

func _init(root):
	g=root

func startitle(p,amount):
	g.pill(p,156,60,Color("102659e8"),30,3,Color("769deb"))
	g.art("star",p+Vector2(-54,-3),66)
	g.text(amount,p+Vector2(19,0),35,g.GOLD,98,2)

func top(title):
	g.button("home",Vector2(78,68),"",75,70,BLUE,26,"back")
	g.text(title,Vector2(280,66),46,W,290,0,8,g.NIGHT)
	startitle(Vector2(1470,66),g.money)

func path_point(j,t):
	var a=islands[j]
	var b=islands[j+1]
	return a.bezier_interpolate(a+Vector2(210,-164 if j!=1 else 68),b+Vector2(-194,144 if j!=1 else -91),b,t)

func map():
	g.wallpaper("orbit")
	g.stars()
	var tt=g.age if not g.opts.calm else 1.0
	for i in 3:
		var before=path_point(i,0.0)
		for j in 48:
			var p=path_point(i,(j+1)/48.0)
			g.seg(before,p,Color("64caff36"),12)
			g.seg(before,p,Color("7ec6ff6c"),4)
			if j%2==0:g.circle(p,4,Color("d6faffcb"))
			before=p
		var u=fposmod(tt*.11+i*.33,1)
		g.halo(path_point(i,u),21,g.SKY)
		g.circle(path_point(i,u),5,W)
	g.art("logo",Vector2(279,83),485,132,-.035)
	startitle(Vector2(1156,70),g.money)
	g.button("book",Vector2(1365,70),"识字本",194,67,BLUE,29,"book")
	g.button("settings",Vector2(1521,70),"",69,67,Color("395ba6"),26,"settings")
	var sel=-1
	for i in 4:
		var center=islands[i]
		var is_over=g.tap_area("isle"+str(i),center+Vector2(0,24),349,418)
		var p=center+Vector2(0,8*sin(tt*1.69+i*1.8)-(8 if is_over else 0))
		if is_over:sel=i
		var size=366 if is_over else 336
		g.halo(p,size*.59,g.COLORS[i])
		g.art("isle"+str(i),p,size,size)
		var a=p+Vector2(0,150)
		var col=g.COLORS[i]
		g.pill(a+Vector2(0,8),265,72,Color("031b48dc"),34)
		g.pill(a+Vector2(0,4),265,72,col.darkened(.38),33,4,g.NIGHT)
		g.pill(a+Vector2(0,-3),262,68,col.lightened(.1 if is_over else 0),32,4,W if is_over else col.lightened(.71))
		g.text(g.TITLES[i],a+Vector2(-10,-5),36,W,207,0,6,col.darkened(.5))
		g.symbol_at("play",a+Vector2(104,-4),23,W)
		if g.clears[i]>0:
			g.art("star",a+Vector2(-117,-21),49)
		if is_over:
			g.twinkle(p+Vector2(139,-105),15,g.GOLD)
			g.twinkle(p+Vector2(-123,-119),21,W)
	var pet_p=Vector2(117,786+sin(tt*2.5)*7)
	var b=clampf(g.age-pet_jump,0,1)
	if pet_jump>0:pet_p.y-=sin(PI*b)*55
	g.art("pet"+str(g.pet),pet_p,203,203,sin(tt*2)*.038)
	g.tap_area("buddy",Vector2(105,780),178,203)
	var action_text=greeting[sel] if sel>=0 else ("选个星球，一起出发！" if g.money==0 else "今天想去哪儿冒险？")
	if pet_jump>0 and b<1:action_text="我叫"+g.PET_NAMES[g.pet]+"！"
	g.pill(Vector2(374,777),344,62,Color("f1fbff"),30)
	g.draw_colored_polygon(PackedVector2Array([Vector2(215,775),Vector2(188,794),Vector2(245,790)]),Color("f1fbff"))
	g.text(action_text,Vector2(374,775),25,NAVY,312)
	var next=g.schedule()
	var line="  ".join(PackedStringArray(next.map(func(d):return d.hanzi)))
	var q=Vector2(491,847)
	g.pill(q,559,61,Color("09225cd9"),31,2,Color("62affd"))
	g.text("再练一练" if g.review else g.book_name(g.book),q+Vector2(-198,-1),24,g.SKY,134)
	g.seg(q+Vector2(-114,-16),q+Vector2(-114,16),Color("65b9e8"),2)
	g.text(line,q+Vector2(60,0),35,W,323,1)
	g.symbol_at("next",q+Vector2(247,0),20,g.SKY)
	g.tap_area("book",q,559,61)
	var chest=Vector2(1366,819)
	g.button("garage",chest+Vector2(24,0),"  伙伴车库",269,76,LILAC,33)
	g.art("box",chest+Vector2(-113,-10),116,114,.04*sin(tt*3.6))
	g.tap_area("garage",chest+Vector2(-108,-5),111,104)
	g.button("isle4",Vector2(993,836),"    飞车赛道",281,71,AMBER,29)
	g.art(g.trucks[g.truck].image,Vector2(880,811),126,128,-.13,W,true)
	g.tap_area("isle4",Vector2(888,823),130,111)
	if g.faults.size()>0:
		g.button("review",Vector2(762,73),"再练  "+str(g.faults.size())+" 字",227,61,TEAL,25)

func hud():
	g.button("pause",Vector2(69,63),"",69,65,BLUE,24,"pause")
	g.pill(Vector2(251,62),256,61,Color("0e295bdf"),30,2,Color("6696da"))
	g.text(g.TITLES[g.mode],Vector2(250,60),32,W,223)
	g.medal(Vector2(1241,62))
	startitle(Vector2(1466,62),g.earned+g.bonus)
	if g.mode!=1:g.paint_hint(Vector2(786,90),423)

func footnote(s,x=800,y=852,w=725):
	g.pill(Vector2(x,y),w,55,Color("09254cde"),28,2,Color("bcdfff7c"))
	g.text(s,Vector2(x,y-1),25,W,w-32)

func open_book():
	page=g.book
	focus=g.half*5
	collection=false
	seen=[]
	for d in g.cards:
		if g.stats.has(d.hanzi):seen.append(d)
	cursor_pos=0
	if g.opts.voice:g.speak("book",.15)

func rows():
	if collection:return seen.slice(cursor_pos*10,cursor_pos*10+10)
	return g.course(page)

func study():
	g.wallpaper("orbit")
	g.stars()
	top("我的识字本")
	g.button("all",Vector2(665,68),"选课程",190,60,BLUE if not collection else DIM,26)
	g.button("seen",Vector2(927,68),"已学  %d 字"%seen.size(),275,60,TEAL if collection else DIM,26)
	g.pill(Vector2(801,479),1490,673,Color("102b62f2"),48,3,Color("598ed3"))
	var deck=rows()
	var d=deck[focus]
	var cp=Vector2(318,475)
	g.pill(cp,466,609,g.PALE,29,5,g.SKY)
	g.text("%d 画"%int(d.strokes),Vector2(165,216),23,DIM)
	g.button("read",Vector2(484,229),"",64,60,BLUE,22,"sound")
	var h=Vector2(317,290)
	g.pill(h,169,167,Color("fff9ec"),14,3,Color("edb59d"))
	for dv in [Vector2(80,0),Vector2(0,80),Vector2(79,79),Vector2(79,-79)]:g.draw_dashed_line(h-dv,h+dv,Color("eec7b6"),1.8,6)
	g.text(d.hanzi,h+Vector2(0,-1),139,NAVY,159,1)
	g.text(d.pinyin,h+Vector2(0,113),33,BLUE,245,2)
	g.art(d.image,Vector2(318,526),201,166)
	g.text(d.word,Vector2(318,641),41,g.INK,423)
	g.text(d.word_pinyin,Vector2(318,687),24,DIM,420,2)
	g.tap_area("read",cp,461,600)
	if d.sentence!="":
		g.pill(Vector2(318,740),418,54,Color("dcecfc"),21)
		g.text(d.sentence,Vector2(301,739),22,NAVY,360)
		g.symbol_at("sound",Vector2(503,740),22,BLUE)
		g.tap_area("sentence",Vector2(318,740),419,55)
	var label=g.book_name(page) if not collection else "第 %d / %d 页"%[cursor_pos+1,ceili(seen.size()/10.0)]
	g.text(label,Vector2(1047,216),37,g.GOLD,310)
	for i in 4:
		var id=["prev10","prev","next","next10"][i]
		var p=Vector2([658,792,1302,1436][i],220)
		if i in [0,3]:g.button(id,p,"−10" if i==0 else "+10",111,57,DIM,24)
		else:g.button(id,p,"",77,58,BLUE,25,id)
	for i in deck.size():
		var a=deck[i]
		var p=Vector2(680+i%5*183,372+int(i/5.0)*189)
		var on=g.tap_area("learn"+str(i),p,166,174)
		var active=focus==i
		g.pill(p+Vector2(0,5),166,172,Color("071c47"),24)
		g.pill(p,166,172,Color("ffefb9") if active else Color("f6fcff"),24,5,AMBER if active else (g.SKY if on else W))
		g.text(a.hanzi,p+Vector2(0,-20),84,NAVY,131,1)
		g.text(a.pinyin,p+Vector2(0,51),24,Color("3064a6"),149,2)
		if g.stats.has(a.hanzi):g.art("star",p+Vector2(60,-65),37)
		if int(a.rank) in g.faults:g.circle(p+Vector2(-61,-64),8,AMBER)
	if not collection:
		g.button("take0",Vector2(820,726),"前五字出发",344,75,TEAL if focus<5 else BLUE,31,"play")
		g.button("take1",Vector2(1257,726),"后五字出发",344,75,TEAL if focus>=5 else BLUE,31,"play")
	else:
		g.text("点字听读音，点例句听完整的一句话",Vector2(1045,726),26,g.SKY,863)
	g.text("启航课   +   110 课      /      点汉字听读音     ·     橙点表示还要练一练",Vector2(800,855),23,W,1300,0,5)

func open_garage():
	tab=0
	select=g.pet
	if g.opts.voice:g.speak("garage",.1)

func item_art(i):
	return "pet"+str(i) if tab==0 else g.trucks[i].image

func requirement(i):
	return g.PET_NEED[i] if tab==0 else g.vehicle_cost(i)

func label_item(i):
	return g.PET_NAMES[i] if tab==0 else g.trucks[i].name

func garage():
	g.wallpaper("orbit")
	g.stars()
	top("伙伴车库")
	g.button("pets",Vector2(689,70),"小伙伴",224,66,TEAL if tab==0 else DIM,28,"paw")
	g.button("cars",Vector2(960,70),"工程车",220,66,AMBER if tab==1 else DIM,28)
	g.pill(Vector2(804,493),1504,667,Color("10295aec"),43,3,Color("589cdb"))
	g.pill(Vector2(334,489),503,600,Color("d9f6ff"),38,5,W)
	var p=Vector2(333,383)
	g.ellipse(p+Vector2(0,135),285,36,Color("accce3"))
	g.art(item_art(select),p+Vector2(0,sin(g.age*3)*7),395,321)
	g.tap_area("pat",p,399,331)
	g.text(label_item(select),Vector2(334,575),37,NAVY,457)
	if tab==0:
		g.text(["机械汪","柯基犬","小橘猫","工程犬","星星猫","飞行龙"][select],Vector2(334,629),27,DIM)
	else:
		g.text(g.trucks[select].sentence,Vector2(332,632),23,DIM,450)
	var owned=g.money>=requirement(select)
	var chosen=select==(g.pet if tab==0 else g.truck)
	var message=("正在同行" if chosen else "带上出发") if owned else "还差 %d 颗星"%(requirement(select)-g.money)
	g.button("equip",Vector2(337,717),message,343,73,(TEAL if chosen else BLUE) if owned else DIM,30,"check" if chosen else ("play" if owned else "lock"))
	var cols=3 if not tab else 6
	for i in (6 if not tab else 18):
		var cw=916.0/cols
		var hh=579.0/(2 if not tab else 3)
		var center=Vector2(600+(i%cols+.5)*cw,193+(floori(float(i)/cols)+.5)*hh)
		var active=g.tap_area("item"+str(i),center,cw-12,hh-12)
		var can=g.money>=requirement(i)
		g.pill(center,cw-14,hh-16,(Color("fff1c3") if i==select else g.PALE) if can else Color("bccde7"),22,4,AMBER if i==select else (g.SKY if active else Color("739bd3")))
		g.art(item_art(i),center-Vector2(0,14),cw-28,hh-79,0,W if can else Color("7e93ab"))
		var pos=center+Vector2(0,hh*.5-38)
		if can:g.text(label_item(i),pos,23 if tab else 28,NAVY,cw-23)
		else:
			g.art("star",pos+Vector2(-26,0),28)
			g.text(requirement(i),pos+Vector2(14,0),24,NAVY,77,2)
		if i==(g.pet if not tab else g.truck):
			g.circle(center+Vector2(cw/2-29,-hh/2+30),17,TEAL)
			g.symbol_at("check",center+Vector2(cw/2-29,-hh/2+30),22,W)
	g.text("星星攒够就能解锁，换伙伴和工程车不会扣星星",Vector2(800,863),24,W,1270,0,5)

func modal():
	match g.overlay:
		"pause":
			g.pill(g.CENTER,615,509,NAVY,42,4,g.SKY)
			g.text("休息一下",Vector2(800,280),50,g.GOLD)
			g.button("continue",Vector2(800,399),"继续玩",370,81,TEAL,34,"play")
			g.button("settings",Vector2(800,506),"游戏设置",370,73,BLUE,31,"settings")
			g.button("home",Vector2(800,606),"回星球地图",370,73,DIM,30,"back")
		"settings":
			g.pill(g.CENTER,835,678,NAVY,42,4,g.SKY)
			g.text("游戏设置",Vector2(800,180),43,g.GOLD)
			g.button("close",Vector2(1137,181),"",63,61,RED,28,"x")
			for i in 4:
				var label=["背景音乐","游戏音效","语音领读","减少晃动"][i]
				var opt=["music","sound","voice","calm"][i]
				var yes=g.opts[opt]
				var p=Vector2(621+352*(i%2),284+int(i/2.0)*99)
				g.button(opt,p,label+"   "+("开" if yes else "关"),319,69,TEAL if yes else DIM,28)
			g.text("识字提示",Vector2(800,475),30,W)
			for i in 3:
				g.button("level"+str(i),Vector2(567+233*i,550),["跟着认","慢慢学","听音找"][i],202,65,AMBER if g.opts.level==i else DIM,28)
			g.text(["每次都显示目标字，适合刚开始认字","新字先看字形，遇到学过的字试着听音找","藏住目标字，点小喇叭可以看答案"][g.opts.level],Vector2(800,626),25,g.SKY,756)
			g.button("screen",Vector2(645,706),"切换全屏  F11",273,59,BLUE,24)
			g.button("close",Vector2(951,706),"完成",242,59,TEAL,25,"check")
		"exit":
			g.pill(g.CENTER,685,366,NAVY,42,4,g.SKY)
			g.art("pet"+str(g.pet),Vector2(800,284),184,178)
			g.text("今天玩到这里吗？",Vector2(800,428),42,W)
			g.button("close",Vector2(646,531),"继续玩",233,71,TEAL)
			g.button("quit",Vector2(950,531),"退出游戏",233,71,DIM)
		"done":result()

func result():
	g.pill(g.CENTER,1090,674,NAVY,44,5,Color("89e2ff"))
	g.halo(Vector2(802,154),189,g.GOLD)
	for i in 3:
		g.art("star",Vector2(800+(i-1)*104,143+abs(i-1)*39),133 if i==1 else 86,130,sin(g.age*2+i)*.09)
	g.text("任务完成！",Vector2(811,268),58,g.GOLD,760,0,8,Color("904317"))
	g.text("收集了 %d 颗星     ·     点字再听一遍"%(g.earned+g.bonus),Vector2(800,341),27,g.SKY)
	for i in 5:
		var p=Vector2(410+i*195,459)
		var d=g.pack[i]
		var on=g.tap_area("recap"+str(i),p,165,158)
		g.pill(p,165,158,g.PALE,25,4,g.GOLD if on else W)
		g.text(d.hanzi,p-Vector2(0,17),88,NAVY,119,1)
		g.text(d.pinyin,p+Vector2(0,53),23,BLUE,150,2)
		if int(d.rank) in g.active_faults:g.circle(p-Vector2(61,56),8,AMBER)
	if g.prize_tab>=0:
		var reward_art=g.trucks[g.prize_index].image if g.prize_tab==1 else "pet"+str(g.prize_index)
		var prize_at=Vector2(1175,227+sin(g.age*3.6)*6)
		g.halo(prize_at,122,g.GOLD)
		g.art(reward_art,prize_at,169,149,.07*sin(g.age*3))
		g.twinkle(prize_at+Vector2(-73,-43),12,g.GOLD)
		g.twinkle(prize_at+Vector2(86,24),14,W)
	var note=g.bonus_item if g.bonus_item!="" else ("这次有 %d 个字可以再练一练"%g.active_faults.size() if g.active_faults else "五个字全部找到了！")
	g.text(note,Vector2(800,589),31,g.GOLD,911)
	g.button("home",Vector2(437,694),"回地图",216,78,BLUE,29,"back")
	g.button("retry",Vector2(683,694),"再玩一次",215,78,DIM,29)
	g.button("garage",Vector2(927,694),"看奖励",215,78,LILAC,29)
	g.button("more",Vector2(1174,694),"下一局",226,78,TEAL,30,"play")

func key(k):
	if k==KEY_LEFT:action("prev")
	if k==KEY_RIGHT:action("next")
	if k==KEY_ENTER or k==KEY_SPACE:action("equip" if g.scene=="garage" else ("take0" if focus<5 else "take1"))

func action(id):
	if id.begins_with("isle"):
		g.play(int(id[-1]))
	elif id.begins_with("learn"):
		focus=int(id[5])
		g.speak(rows()[focus].rank)
	elif id.begins_with("recap"):g.speak(g.pack[int(id[-1])].rank)
	elif id.begins_with("level"):
		g.opts.level=int(id[-1])
		if g.opts.level>0:g.opts.voice=true
	elif id.begins_with("item"):
		select=int(id.substr(4))
		action("pat")
	else:
		match id:
			"pause":g.pause_game()
			"close","continue":g.escape()
			"home":g.navigate("map")
			"garage":
				var finished=g.overlay=="done"
				g.navigate("garage")
				if finished and g.prize_tab>=0:
					tab=g.prize_tab
					select=g.prize_index
			"quit":g.shutdown()
			"buddy":
				pet_jump=g.age
				g.burst(Vector2(129,746),g.GOLD,13)
				g.speak("pet")
			"review":
				g.review=true
				g.play(g.mode)
			"book":g.navigate("book")
			"all":
				collection=false
				focus=0
			"seen":
				if seen.is_empty():g.floaty("先去星球探险吧！",Vector2(923,145))
				else:
					collection=true
					cursor_pos=0
					focus=0
			"prev","next","prev10","next10":
				var delta=(-1 if id.begins_with("prev") else 1)*(10 if id.ends_with("10") else 1)
				if g.scene=="garage":
					select=posmod(select+delta,6 if tab==0 else 18)
					return
				if not collection:page=clampi(page+delta,0,g.LESSONS)
				else:cursor_pos=clampi(cursor_pos+delta,0,ceili(seen.size()/10.0)-1)
				focus=0
				g.silence()
			"read":g.speak(rows()[focus].rank)
			"sentence":g.speak("s"+str(int(rows()[focus].rank)),0,"",true)
			"take0","take1":
				if collection:return
				g.half=int(id[-1])
				g.book=page
				g.review=false
				g.store_progress()
				g.navigate("map")
			"more":g.play(g.mode)
			"retry":g.play(g.mode,true)
			"pets","cars":
				tab=0 if id=="pets" else 1
				select=g.pet if tab==0 else g.truck
			"equip":
				if requirement(select)<=g.money:
					if tab==0:g.pet=select
					else:g.truck=select
					g.sound("shimmer")
					g.burst(Vector2(329,392),g.GOLD)
					g.store_progress()
					g.floaty("一起出发！",Vector2(333,330))
				else:g.floaty("再去收集星星吧！",Vector2(334,317))
			"pat":
				if tab==0:
					g.sound("paw",1+.08*select)
					g.burst(Vector2(327,338),Color("ff7899"))
				else:g.speak("v"+str(select),0,"",true)
			"settings":g.overlay="settings"
			"screen":g.toggle_screen()
			"music","voice","sound","calm":
				g.opts[id]=not g.opts[id]
				if id=="music":g.play_music(g.scene=="game" and g.mode>=2)
				if id=="voice":
					if not g.opts.voice:
						g.silence()
						g.opts.level=0
						g.cue=true
					else:g.speak("go")
	if id in ["music","voice","sound","calm"] or id.begins_with("level"):g.store_progress()

