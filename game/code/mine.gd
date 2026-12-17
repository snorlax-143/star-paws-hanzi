extends RefCounted

var g
var ore=[]
var found=[]
var phase=0.0
var pick=-1
var origin=Vector2(800,229)
var angle=0.0
var from_angle=0.0
var length=92.0
var taking=false
var throw_clock=0.0
var rock_type=[]
var glow_time=0.0

func _init(host):g=host
func start():pass

func question():
	g.choices()
	rock_type=[0,1,2]
	rock_type.shuffle()
	ore=[Vector2(311,randi_range(469,604)),Vector2(798,randi_range(624,696)),Vector2(1292,randi_range(462,614)),Vector2(538,randi_range(532,691)),Vector2(1070,randi_range(473,680))]
	found=[]
	phase=0
	pick=-1
	taking=false
	length=92
	throw_clock=0.0

func aim(i):
	return (ore[i]-origin).angle()-PI/2

func nearest():
	var index=-1
	var diff=99.0
	for i in ore.size():
		if i in found or (i>=3 and g.bonus>=5):continue
		var space=abs(angle-aim(i))
		if space<diff:
			diff=space
			index=i
	return index

func click(id):
	if pick!=-1 or g.next_delay>0:return
	var i=int(id)
	if i in found or i<0 or i>=ore.size():return
	pick=i
	from_angle=angle
	phase=0
	g.sound("drive",1.25,-12)

func key(k):
	if k==KEY_SPACE:click(nearest())
	if k>=KEY_1 and k<=KEY_3:click(k-KEY_1)

func tick(dt):
	glow_time=maxf(glow_time-dt,0)
	if pick==-1:
		if g.next_delay<=0:
			angle=1.08*sin(g.clock*1.38)
			if g.hover.begins_with("game_"):angle=aim(int(g.hover.trim_prefix("game_")))
		return
	phase+=dt
	var target=aim(pick)
	var gap=origin.distance_to(ore[pick])-36
	angle=lerpf(from_angle,target,smoothstep(0,.16,phase))
	if phase<.56:length=lerpf(92,gap,smoothstep(.15,.56,phase))
	elif phase<1.21:
		if not taking:
			g.sound("pick")
			taking=true
			g.burst(ore[pick],g.GOLD,9,.54)
		length=lerpf(gap,71,smoothstep(.63,1.21,phase))
		angle=lerpf(target,0,smoothstep(.72,1.2,phase))
	else:
		var idx=pick
		var point=origin+Vector2(0,110)
		taking=false
		pick=-1
		length=92
		if idx>=3:
			found.append(idx)
			g.collect(point)
		elif g.game_order[idx].hanzi==g.card().hanzi:
			found.append(idx)
			g.floaty(goal_text(),Vector2(804,451))
			g.success(g.card(),point,.89)
			glow_time=.84
		else:
			found.append(idx)
			g.bad(idx,ore[idx])

func paint():
	g.wallpaper("mine")
	var tt=g.clock
	var bounce=sin(tt*7)*2
	g.ellipse(Vector2(475,217),228,22,Color("6c431c5a"))
	g.art(g.trucks[g.truck].image,Vector2(476,138+bounce),227,185,0,Color.WHITE,true)
	g.art("pet"+str(g.pet),Vector2(1139,166+sin(tt*3)*5),112,116)
	g.pill(Vector2(800,220),348,38,Color("33394c"),12,3,Color("19233c"))
	for x in 12:
		var a=Vector2(646+27*x,233)
		g.seg(a,a+Vector2(13,-26),Color("ffba3e"),13)
	g.pill(Vector2(800,221),104,66,Color("3e4e65"),18,6,Color("182537"))
	g.circle(origin,20,Color("8fabc6"))
	for i in 16:
		var p=Vector2(144+fposmod(i*143+cos(i+tt)*32,1330),298+fposmod(i*117-tt*16,510))
		g.circle(p,2+sin(tt*3+i),Color("ffce7880"))
	if not g.opts.calm:
		for i in 3:
			g.arc_pulse(ore[i],109,Color("ffdc81"),i)
	var end=origin+Vector2.DOWN.rotated(angle)*length
	var near=nearest()
	if pick==-1 and g.next_delay<=0:
		var col=Color("ffe38e75")
		g.draw_dashed_line(end,origin+Vector2.DOWN.rotated(angle)*558,col,4,10)
	for i in ore.size():
		if i in found or (i>=3 and g.bonus>=5):continue
		var target=i==pick and taking
		var p=end+Vector2.DOWN.rotated(angle)*50 if target else ore[i]
		var glow=i==near and pick==-1 and g.next_delay<=0
		var active=g.tap_area("game_"+str(i),p,206 if i<3 else 120,191 if i<3 else 120) if pick==-1 and g.next_delay<=0 else false
		if i>=3:
			g.halo(p,75,g.GOLD)
			g.art("star",p+Vector2(0,8*sin(tt*3+i)),99 if active else 76,100,sin(tt*3+i)*.15)
			continue
		var size=184 if target else (228 if glow or active else 210)
		if not target:g.ellipse(p+Vector2(0,88),198,34,Color("2411198e"))
		if glow or active:g.halo(p,142,g.GOLD)
		rock(i,p,size,glow)
		if not target:
			g.circle(p+Vector2(-76,75),20,g.NIGHT)
			g.text(i+1,p+Vector2(-76,75),23,g.GOLD,37,2)
	if glow_time>0:g.halo(end,180*glow_time,g.GOLD)
	g.seg(origin,end,Color("241d2b"),16)
	g.seg(origin,end,Color("9ea6b5"),8)
	g.seg(origin,end,Color("3e4a57"),3)
	g.circle(origin,10,Color("1e3050"))
	g.art("claw",end,122,122,-angle*-.97)
	g.ui.footnote(hint(),800,848,631)


func goal_text():return "挖到「"+g.card().hanzi+"」啦！"

func hint():return "点有这个字的矿石，或等吊爪对准了按空格"

func rock(i,p,size,glow):
	g.art("gem"+str(rock_type[i]),p,size,size)
	var m=p+Vector2(-2,13)
	g.circle(m,66,Color("39200ebe"))
	g.circle(m,60,Color("ffdc77") if glow else Color("faefd5"))
	g.circle(m,54,Color("fff9e4"))
	g.text(g.game_order[i].hanzi,m,92,g.INK,100,1)
