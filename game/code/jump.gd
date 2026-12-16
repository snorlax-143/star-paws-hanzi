extends RefCounted
# Feet rest at the top of the grass. A tap makes the same run and jump that
# a player can perform directly with an analog stick and a face button.
const GROUND=661.0
const GRAVITY=2130.0
const JUMP=-1120.0
const PINK=Color("ed569e")
var g
var pet=Vector2(800,GROUND)
var velocity=Vector2.ZERO
var running=0.0
var facing=1
var aim=-1
var pending=false
var input_buffer=0.0
var dash=0.0
var recharge=0.0
var hit=-1
var sparkle=0.0
var guest=0
var points=[]
var hit_pos=Vector2.ZERO
var squish=0.0
var trail=[]
var homes=[]

func _init(host):g=host
func start():pass

func question():
	g.choices()
	guest=(g.pet+g.current+1)%6
	aim=-1
	hit=-1
	pending=false
	sparkle=0
	input_buffer=0
	dash=0
	homes=[364,383,364]
	homes.shuffle()
	# Stars are deliberately independent of which bubble is correct.
	points=[Vector2(528,543),Vector2(1072,535)]
	if g.current%2:
		points=[Vector2(463,626),Vector2(1137,618)]

func ball(i):
	var t=g.clock*2.1+i*1.8
	return Vector2(287+513*i,homes[i]+(0 if g.opts.calm else 14*sin(t)))

func click(id):
	if g.next_delay>0:return
	if id=="dash":
		if recharge<=0:
			dash=.19
			recharge=.91
			if abs(g.pad.steer().x)>.1:facing=1 if g.pad.steer().x>0 else -1
			g.sound("zoom",1.48,-11)
		return
	var i=int(id)
	if i in g.wrong:return
	aim=i
	pending=true

func key(k):
	if k in [KEY_UP,KEY_W,KEY_SPACE,KEY_ENTER]:
		input_buffer=.18
		aim=-1
		pending=false
	elif k in [KEY_X,KEY_SHIFT]:click("dash")
	elif k>=KEY_1 and k<=KEY_3:click(str(k-KEY_1))

func jump():
	input_buffer=0
	velocity.y=JUMP
	g.sound("boing",1.38,-8)
	g.burst(pet+Vector2(0,52),g.SKY,10,.5)

func bump(i):
	aim=-1
	pending=false
	velocity.y=280
	hit_pos=ball(i)
	var right=g.game_order[i].hanzi==g.card().hanzi
	g.burst(hit_pos,g.MINT if right else Color.WHITE,30)
	if right:
		hit=i
		sparkle=1.53
		g.sound("paw",1.2)
		g.success(g.card(),hit_pos,1.55)
		g.floaty("救出"+g.PET_NAMES[guest]+"！",hit_pos-Vector2(0,55),g.GOLD)
		if g.opts.voice:g.speak("rescue",.12)
	else:
		g.bad(i,hit_pos)
		g.sound("turn",1.45,-16)

func tick(dt):
	sparkle=maxf(0,sparkle-dt)
	input_buffer=maxf(0,input_buffer-dt)
	recharge=maxf(0,recharge-dt)
	dash=maxf(0,dash-dt)
	squish=maxf(0,squish-dt)
	for i in range(trail.size()-1,-1,-1):
		trail[i][1]-=dt
		if trail[i][1]<=0:trail.remove_at(i)
	var axis=0.0
	if g.next_delay<=0:
		axis=g.pad.steer().x
		if not g.pad.active:
			axis=float(Input.is_key_pressed(KEY_RIGHT) or Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_LEFT) or Input.is_key_pressed(KEY_A))
		if absf(axis)>.1:
			aim=-1
			pending=false
		if aim>=0:
			var dx=ball(aim).x-pet.x
			axis=clampf(dx/79,-1,1)
			if absf(dx)<47 and pending and pet.y>=GROUND:
				pending=false
				input_buffer=.16
		if input_buffer>0 and pet.y>=GROUND:jump()
	if absf(axis)>.1:facing=1 if axis>0 else -1
	velocity.x=move_toward(velocity.x,axis*584,dt*4600)
	if dash>0:
		velocity.x=1230*facing
		if not g.opts.calm:trail.append([pet,.16])
	pet.x=clampf(pet.x+velocity.x*dt,82,1518)
	velocity.y+=GRAVITY*dt
	pet.y+=velocity.y*dt
	if pet.y>=GROUND:
		if velocity.y>230:
			g.burst(pet+Vector2(0,53),Color("fff9c4"),7,.38)
			squish=.125
		pet.y=GROUND
		velocity.y=0
		running+=absf(velocity.x)*dt*.022
	if g.next_delay>0:return
	for i in range(points.size()-1,-1,-1):
		if points[i].distance_to(pet)<103:
			g.collect(points[i])
			points.remove_at(i)
	if velocity.y<=0 or pet.y<GROUND-99:
		for i in 3:
			if i in g.wrong:continue
			var v=pet-ball(i)
			if absf(v.x)<143 and v.y<144:
				bump(i)
				break

func paint():
	g.wallpaper("skypark")
	var t=g.clock
	for i in 3:
		var p=ball(i)
		var col=[Color("00a9d7"),PINK,Color("865be8")][i]
		if i in g.wrong or hit==i:
			g.circle(p,61,Color("4176ae42"))
			g.symbol_at("check" if hit==i else "paw",p,57,Color("e9ffffc0"))
			continue
		var on=g.tap_area("game_"+str(i),p-Vector2(0,34),255,307)
		var targeted=on or aim==i or abs(pet.x-p.x)<143
		var r=112 if targeted else 102
		g.halo(p,r+43,Color("adfcff"))
		g.art("pet"+str(guest),p-Vector2(65,105),130,124,-.28+.08*sin(t*2.3+i))
		g.circle(p,r+4,g.NIGHT)
		g.circle(p,r,col)
		g.circle(p,r-6,Color("d0f8ff"))
		g.circle(p,r-16,Color("ffffff"))
		g.draw_arc(p,r-10,-2.78,-1.62,28,Color.WHITE,9,true)
		g.text(g.game_order[i].hanzi,p,116,g.INK,153,1)
		g.twinkle(p+Vector2(79,-72),14+3*sin(t*3+i),g.WHITE)
		if targeted:
			g.draw_arc(p,r+6,0,TAU,74,Color("ffde50"),7,true)
			g.symbol_at("prev",p+Vector2(145+sin(t*6)*5,4),32,g.GOLD)
		g.circle(p+Vector2(-87,78),21,col)
		g.text(i+1,p+Vector2(-87,77),24,g.WHITE,36,2)
	if g.bonus<5:
		for p in points:
			g.halo(p,65,g.GOLD)
			g.art("star",p+Vector2(0,9*sin(t*3+p.x)),73,74,.14*cos(t*2))
	var scale=1-(GROUND-pet.y)/840
	g.ellipse(Vector2(pet.x,729),162*scale,28*scale,Color("324d657e"))
	for a in trail:g.halo(a[0],104,Color("ffe885",a[1]*3))
	var bob=abs(sin(running))*14 if pet.y>=GROUND else 3
	var rot=velocity.x*.00016+sin(running)*.055
	g.art("pet"+str(g.pet),pet+Vector2(0,4-bob+squish*51),169,158-squish*158,rot,Color.WHITE,facing<0)
	if sparkle>0:
		var a=clampf(1-sparkle/1.53,0,1)
		var side=1 if pet.x<800 else -1
		var p=hit_pos.lerp(pet+Vector2(side*146,-6),smoothstep(.04,.75,a))-Vector2(0,147*sin(PI*a))
		g.halo(p,103,g.GOLD)
		g.art("pet"+str(guest),p,136,127,.21*sin(a*11))
		g.art("heart",p-Vector2(0,88),73)
	g.button("game_dash",Vector2(174,840),"冲刺" if recharge<=0 else "蓄力中",200,66,g.ui.LILAC if recharge<=0 else g.ui.DIM,27,"play")
	g.ui.footnote("点泡泡自动跑跳，或用左右键跑动、空格跳起来",800,842,798)
	g.text("救出 %d / 5"%g.done.size(),Vector2(1418,838),31,g.WHITE,249,0,6)
