extends RefCounted

var g
var atk=-1.0
var guard=0.0
var cooldown=0.0
var flash=0.0
var recoil=0.0
var shake=0.0
var block=false
var phase=0.0
var hit_at=0.0
var landed=false
var counter=false
var clash=0.0
var drive=0.0
var ready=false
var move_id=0
var power=0
var hearts=3
var refill=0.0
const BLUE=Color("52eeff")
const PINK=Color("ff84c3")

func _init(host):g=host
func start():drive=1.06

func question():
	g.choices()
	atk=-1.0
	landed=false
	ready=false
	counter=false
	phase=0.0
	hit_at=3.55 if g.current==0 else 2.28
	move_id=g.current
	block=false

func key(k):
	if k==KEY_SPACE:click("guard")
	elif k>=KEY_1 and k<=KEY_3:click(str(k-KEY_1))

func click(id):
	if g.next_delay>0 or atk>=0:return
	if id=="guard":
		if cooldown<=0:
			guard=1.02
			cooldown=1.18
			g.sound("guard")
			if ready:reflect()
		return
	var i=int(id)
	if g.game_order[i].hanzi!=g.card().hanzi:
		g.bad(i,Vector2(284+i*332,719))
		return
	if ready and guard>0:reflect()
	atk=0.0
	g.sound("drive" if move_id in [2,4] else "zoom",1.33,-11)
	if move_id==4 and g.opts.voice:g.speak("super")

func reflect():
	hearts=mini(3,hearts+1)
	block=true
	ready=false
	phase=0
	hit_at=4.5
	clash=.71
	power=1
	g.collect(Vector2(693,448))
	g.sound("guard",1.41,-7)
	g.burst(Vector2(751,474),BLUE,25)
	g.floaty("完美反击！",Vector2(704,387),g.GOLD)

func tick(dt):
	for keyname in ["drive","guard","flash","cooldown","recoil","shake","clash"]:
		set(keyname,maxf(0,get(keyname)-dt))
	if refill>0:
		refill-=dt
		if refill<=0:
			hearts=3
			g.floaty("伙伴补给！",Vector2(359,330),g.MINT)
			g.burst(Vector2(379,223),g.MINT,12)
	if drive>0.46 and drive-dt<=.46:
		g.burst(Vector2(439,476),BLUE,28)
		g.sound("zoom",1.52,-13)
	if atk>=0:
		atk+=dt
		var strike_at=1.05 if move_id==4 else (.78 if move_id==2 else .48)
		if atk>strike_at and not landed:
			landed=true
			hearts=mini(3,hearts+1)
			flash=.16
			shake=.38
			var p=Vector2(1000,468)
			g.burst(p,BLUE,46,1.3)
			g.burst(p,g.GOLD,37)
			g.sound("smash",.85 if move_id==4 else 1.24,-5)
			if g.answer_time<2.55 or power>0:g.collect(Vector2(1226,433))
			g.success(g.card(),p,1.27 if move_id==4 else .94)
			g.floaty(["星光拳！","飞天重拳！","变形冲刺！","旋风拳！","星爪合体！"][move_id],Vector2(869,352),g.GOLD)
			power=0
		return
	if drive>.2 or clash>0:return
	phase+=dt
	if phase>=hit_at-1.24 and phase<hit_at:
		if not ready:
			ready=true
			g.sound("turn",.88,-10)
		if guard>0:reflect()
	if phase>=hit_at:
		ready=false
		if guard>0:reflect()
		else:
			g.burst(Vector2(628,497),PINK,17)
			g.sound("boing",.87,-9)
			hearts=maxi(0,hearts-1)
			if hearts==0:refill=1.1
			g.floaty("护甲接住了！",Vector2(479,446),g.SKY)
			recoil=.5
		phase=0
		hit_at=4.45

func paint():
	var tt=g.clock
	g.wallpaper("arena")
	g.pill(Vector2(344,175),377,74,Color("142f64e6"),28,3,BLUE)
	g.art("pet"+str(g.pet),Vector2(178,169),101,99)
	g.text("星爪号",Vector2(310,174),30,g.WHITE,164)
	for i in 3:g.art("heart",Vector2(397+i*45,175),39,40,0,Color.WHITE if i<hearts else Color("455779"))
	g.pill(Vector2(1258,175),391,74,Color("3f2464eb"),29,3,PINK)
	g.text("牛角王",Vector2(1147,172),29,g.WHITE,145)
	g.meter(Vector2(1328,173),192,28,(5-g.done.size())/5.0,Color("ff6595"))
	var h=Vector2(438,465+6*sin(tt*3.5))
	var e=Vector2(1156,463+6*cos(tt*3))
	var jump=0.0
	var hero="hero"
	var rival="foe"
	var scale=379.0
	var hrot=0.0
	var er=0.0
	var z=0.0
	if ready and atk<0:
		var a=smoothstep(hit_at-.69,hit_at,phase)
		e.x-=368*a
		rival="strike" if a>.18 else "foe"
		g.halo(e,210,Color("fe5d6c"))
		g.pill(Vector2(796,282),364,67,Color("a32247f2"),32,4,g.GOLD)
		g.text("快按护盾！",Vector2(799,280),34,g.WHITE)
	if recoil>0 and atk<0:
		h.x-=80*sin(PI*recoil*2)
		hrot=-.27*sin(PI*recoil*2)
		e.x-=405*recoil*2
		rival="strike"
		hero="guard"
	if clash>0 and atk<0:
		rival="hurt"
		e.x+=111*sin(PI*clash/.71)
		e.y-=86*sin(PI*clash/.71)
	if guard>0 and atk<0:
		hero="guard"
		g.circle(h,205,Color("49f6fc61"))
		g.draw_arc(h,205,0,TAU,62,BLUE,9,true)
	if drive>.46 or (move_id in [2,4] and atk>=0 and atk<.47):
		hero=g.trucks[g.truck].image
		h.y+=34
		scale=395
		h.x=430-485*maxf(0,(drive-.46)/.60) if drive>.46 else 435+425*atk
		g.halo(h,234,BLUE)
		for i in 6:g.seg(h+Vector2(-135,21*i-64),h+Vector2(-362-37*sin(tt*18+i),21*i-64),Color("a8eaffb5"),7)
	elif atk>=0:
		var hit=1.05 if move_id==4 else (.78 if move_id==2 else .48)
		var a=clampf(atk/hit,0,1)
		z=(smoothstep(.1,1,a)-smoothstep(.08,.64,atk-hit))
		if move_id in [2,4]:z=maxf(z,.4*(1-smoothstep(.0,.25,atk-hit)))
		h.x+=431*z
		if move_id in [1,3,4]:jump=162*sin(a*PI)
		hero="punch" if z>.07 else "hero"
		if move_id==3:hrot=TAU*a
		if move_id==4:
			scale=381+119*z
			if atk<1.7:
				for i in 2:
					var ally=Vector2(394,h.y-120+173*i)
					g.art("pet"+str(i+1),ally,142,142)
					g.halo(ally,90,BLUE)
					if landed:g.seg(ally,Vector2(1109,462),Color("affeeda0"),22)
		if landed:
			rival="hurt"
			var force=minf(1,(atk-hit)*3.2)
			if move_id!=4:force*=1-smoothstep(.42,.86,atk-hit)
			e.x+=force*(685 if move_id==4 else 142)
			e.y-=sin(force*1.69)*125
			er=force*(3.9 if move_id==4 else .22)
			if flash>0:
				g.halo(Vector2(998,453),286,g.GOLD)
				g.twinkle(Vector2(1020,440),172,Color.WHITE)
		if z>.22:
			for i in 9:g.seg(h+Vector2(-107,-111+i*23-jump),h+Vector2(-120-z*317,-111+i*23-jump),Color("88faffb8"),4)
	if power==1:g.halo(h,238,g.GOLD)
	if not g.opts.calm and shake>0:
		var n=Vector2(sin(tt*150),cos(tt*101))*shake*23
		e+=n
		h+=n
	g.ellipse(Vector2(h.x,639),317,52,Color("0a2f567b"))
	g.ellipse(Vector2(e.x,639),301,50,Color("2c163e73"))
	var fh=1.65 if flash>.07 else 1.0
	g.art(rival,e,414 if rival=="strike" else 391,390,er,Color(fh,fh,fh))
	g.art(hero,h-Vector2(0,jump),scale,scale,hrot,g.WHITE,hero.ends_with(".png"))
	if flash>0:
		g.twinkle(Vector2(1022,467),145,g.GOLD)
		g.twinkle(Vector2(1022,467),110,g.WHITE)
	for i in 3:
		var p=Vector2(284+i*332,760)
		var col=g.COLORS[[2,1,0][i]]
		if i in g.wrong:col=Color("7382a2")
		var on=g.tap_area("game_"+str(i),p,281,146)
		g.pill(p+Vector2(0,9),278,141,g.NIGHT,31)
		g.pill(p,278,141,col,31,5,g.GOLD if on else g.WHITE)
		g.pill(p,257,121,g.PALE,24)
		g.circle(p+Vector2(-100,-31),21,col)
		g.text(i+1,p+Vector2(-100,-31),23,g.WHITE,30,2)
		g.text(g.game_order[i].hanzi,p,104,g.INK,142,1)
	g.button("game_guard",Vector2(1312,757),"护盾",254,112,Color("fa4e62") if ready else (Color("6582ae") if cooldown>0 else Color("2571db")),38,"shield")
	g.text("X" if g.pad.active else "空格",Vector2(1313,851),24,g.WHITE,200,0,5)
	g.text(g.pad.caption() if g.pad.active else "点对汉字发动连击      ·      对手冲过来时，按护盾反击",Vector2(663,868),24,g.WHITE,1003,0,5)

