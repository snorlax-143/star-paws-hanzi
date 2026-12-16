extends RefCounted

var g
var sky=false
var height=0.0
var x=1450.0
var scroll=0.0
var impact=0.0
var combo=0
var level_time=0.0
var star_set=[]
var speed=0.0
var target_lane=0
var picks=[]
var retry=0.0
var jumps=0
var grace=0.0
const TILE=Color("295285")
const GOLD=Color("ffc54c")
const MINT=Color("5afbe2")

func _init(host):g=host
func start():pass

func question():
	grace=0.0
	if g.pad.active and g.current==0 and g.clears[g.mode]==0:grace=2.55
	var letters=g.choices()
	var bad=letters.filter(func(d):return d.hanzi!=g.card().hanzi)
	target_lane=0 if g.current==0 else randi_range(0,1)
	picks=[g.card(),bad[0]] if target_lane==0 else [bad[0],g.card()]
	restart()
	
func restart():
	x=1436
	level_time=0.0
	star_set=[false,false,false]

func click(id):
	if g.next_delay>0 or retry>0:return
	var new_sky=id=="up"
	if sky==new_sky:return
	jumps+=1
	sky=new_sky
	g.burst(Vector2(286,640-338*height),MINT,9,.51)
	g.sound("zoom" if sky else "drive",1.62,-13)

func key(k):
	if k==KEY_SPACE:click("down" if sky else "up")
	if k in [KEY_UP,KEY_W,KEY_1]:click("up")
	if k in [KEY_DOWN,KEY_S,KEY_2]:click("down")

func tick(dt):
	level_time+=dt
	height=move_toward(height,1 if sky else 0,dt*2.86)
	impact=maxf(0,impact-dt)
	if retry>0:
		retry-=dt
		if retry<=0:restart()
	speed=470 if impact>0 else (268+g.current*21 if g.opts.level!=2 else 358)
	scroll+=speed*dt*(.5 if g.opts.calm else 1)
	if g.next_delay>0 or retry>0:return
	if grace>0:grace-=dt
	elif level_time>(1.7 if g.current==0 and g.clears[g.mode]==0 else .37):
		x-=speed*dt
	var idx=0 if sky else 1
	for i in 3:
		if not star_set[i] and abs(x-732+189*i-316)<50 and height==int((i+g.current)%2==0):
			star_set[i]=true
			g.collect(Vector2(285,594-height*322))
	if x<=426:
		if idx==target_lane:
			combo+=1
			g.success(g.card(),Vector2(414,640-338*int(sky)),.94)
			impact=.93
			g.sound("drive",1.19,-11)
			g.floaty("加速！" if combo<2 else str(combo)+" 连击！",Vector2(572,426),g.GOLD)
		else:
			combo=0
			g.bad(idx,Vector2(521,595-308*int(sky)))
			retry=1.06
			g.burst(Vector2(412,642-height*339),g.SKY)

func track(y,air):
	var offset=fposmod(scroll,180)
	var c=Color("00ddbfb4") if air else Color("344869")
	if air:
		g.seg(Vector2(0,y),Vector2(1600,y),Color("a3ffff88"),28)
		g.seg(Vector2(0,y),Vector2(1600,y),Color("24b8da9c"),18)
		g.seg(Vector2(0,y-9),Vector2(1600,y-9),Color("e5fffe"),5)
	else:
		g.draw_rect(Rect2(0,y,1600,192),Color("253655"))
		g.draw_rect(Rect2(0,y,1600,76),Color("546484"))
		g.seg(Vector2(0,y+3),Vector2(1600,y+3),Color("fcdd91"),8)
		g.seg(Vector2(0,y+74),Vector2(1600,y+74),GOLD,6)
	for i in 11:
		var a=Vector2(180*i-offset,y+(0 if air else 39))
		g.seg(a,a+Vector2(81,0),Color("ffffffcc"),5 if air else 8)
		if not air:
			for m in [0,1]:
				var p=a+Vector2(13*m,82)
				g.draw_polyline(PackedVector2Array([p-Vector2(13,24),p,p-Vector2(13,-24)]),Color("448fbf"),8,true)

func paint():
	var tt=g.clock
	var off=sin(scroll*.00029)*97
	g.draw_texture_rect(g.image_for("racing"),Rect2(-105-off,-55,1810,1018),false)
	track(733,false)
	track(395,true)
	g.tap_area("game_up",Vector2(800,241),1600,462)
	g.tap_area("game_down",Vector2(800,692),1600,436)
	for i in 2:
		var up=i==0
		var p=Vector2(103,305+333*i)
		var active=up==sky
		g.pill(p,123,89,Color("1686ae") if active else Color("26417fdc"),24,4,g.GOLD if active else Color.WHITE)
		g.text("起飞" if up else "落地",p,30,g.WHITE,106)
		if not g.pad.active:
			g.circle(p+Vector2(-50,-38),18,g.NIGHT)
			g.text(i+1,p+Vector2(-50,-38),23,g.WHITE,30,2)
	if g.next_delay<=0 and retry<=0:
		for i in 3:
			var p=Vector2(x-732+189*i,635-332*int((i+g.current)%2==0))
			if star_set[i] or p.x<188 or g.bonus>=5:continue
			g.halo(p,65,GOLD)
			g.art("star",p+Vector2(0,7*cos(tt*4+i)),74,75,.08*sin(tt*6))
		for i in 2:
			var p=Vector2(x,300+337*i)
			g.halo(p,112,MINT if i==0 else GOLD)
			g.pill(p+Vector2(0,6),157,166,g.NIGHT,34)
			g.pill(p,158,164,Color("21bcaa") if i==0 else Color("fa9533"),34,5,g.WHITE)
			g.pill(p,134,141,g.PALE,24)
			g.text(picks[i].hanzi,p,111,TILE,128,1)
			for j in 2:
				g.twinkle(p+Vector2(-70+j*147,64-128*j),8+3*sin(tt*6),g.WHITE)
	var lift=smoothstep(0,1,height)
	var car=Vector2(315+150*sin(impact*PI),634-lift*338+sin(tt*12)*3)
	if retry>0:car.x-=53*sin(retry*PI)
	if lift>0 or impact>0:
		g.halo(car,152,g.SKY)
		for i in 5:
			var p=car+Vector2(-61,i*22-31)
			g.seg(p,p-Vector2(78+57*abs(sin(tt*17+i)),0),Color("bbfffee3"),9)
		g.pill(car+Vector2(0,81),210,18,MINT,9,4,Color.WHITE)
	g.ellipse(Vector2(car.x,731),204,29,Color(.07,.1,.27,.4-.27*height))
	var pitch=(.16 if not sky else -.16)*sin(PI*height)
	g.art(g.trucks[g.truck].image,car,253,222,pitch,Color.WHITE,true)
	g.art("pet"+str(g.pet),car+Vector2(-67,-96+sin(tt*8)*3),84,90,pitch)
	g.ui.footnote("点上面起飞，点下面落地，接住正确的字！",800,842,683)
	g.text("A 切换路线" if g.pad.active else "空格切换路线",Vector2(1370,843),26,g.SKY,237,0,4)

