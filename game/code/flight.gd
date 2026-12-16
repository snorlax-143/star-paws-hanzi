extends RefCounted

var g
var ship=Vector2(236,457)
var goal=Vector2(236,457)
var enemy=[]
var bolts=[]
var sparks=[]
var blips=[]
var fire=0.0
var spawn=0.0
var flash=0.0
var charge=0.0
var blink=0.0
var zap=0.0
var locks=-1
var boom=-1
var countdown=0.0
var shock=0.0
var cooldown=0.0
var popped=0
var boss_pos=Vector2.ZERO
var boss_hp=0
var burst_wait=0.0
var shot_start=Vector2.ZERO
var shot_end=Vector2.ZERO
var ts=0.0
const CYAN=Color("58edff")
const RED=Color("ff726c")
func _init(host):g=host
func start():pass

func question():
	g.choices()
	enemy.clear()
	bolts.clear()
	blips.clear()
	charge=0
	boom=-1
	locks=-1
	blink=0
	fire=.04
	flash=0
	spawn=.94
	zap=0
	boss_hp=7 if g.current==4 else 0
	boss_pos=Vector2(1095,452)
	goal=ship
	for i in (2 if boss_hp else 4):
		enemy.append([Vector2(644+i*152,[446,247,628,375][i]),1.3*i,100+randf()*39,randf_range(1.3,2.3)])
	burst_wait=1.65

func lane_pos(i):return Vector2(1421,234+i*215+sin(g.clock*1.4+i*.6)*9)

func mouse(p):
	if p.x<1214 and p.y>154 and locks<0 and g.next_delay<=0:
		goal=Vector2(clampf(p.x,111,718),clampf(p.y,218,769))

func key(k):
	if k>=KEY_1 and k<=KEY_3:click(str(k-KEY_1))
	if k==KEY_SPACE:click("pulse")
	if k==KEY_ENTER:click(str(clampi(roundi((ship.y-234)/215),0,2)))

func click(id):
	if g.next_delay>0 or zap>0:return
	if id=="pulse":
		if cooldown<=0:
			shock=.54
			cooldown=4.8
			g.sound("blast",1.32)
			for e in enemy:g.burst(e[0],CYAN)
			popped+=enemy.size()
			charge=minf(1,charge+.65)
			enemy.clear()
			blips.clear()
			if boss_hp>0:
				boss_hp=maxi(boss_hp-2,0)
				g.burst(boss_pos,CYAN)
				if boss_hp==0:charge=1
		return
	locks=int(id)
	countdown=.28
	g.sound("guard",.94,-15)

func blast():
	var i=locks
	locks=-1
	shot_start=ship+Vector2(76,0)
	shot_end=lane_pos(i)
	boom=i
	zap=.52
	g.sound("zoom",1.4,-10)
	if g.game_order[i].hanzi==g.card().hanzi:
		g.success(g.card(),shot_end,1.21)
		g.burst(shot_end,CYAN,40)
		for e in enemy:g.burst(e[0],g.GOLD,12)
		enemy.clear()
		blips.clear()
		g.floaty("星光发射！",Vector2(988,405),g.SKY)
	else:
		g.bad(i,shot_end)
		g.burst(shot_end,RED,7)

func pop(i):
	var p=enemy[i][0]
	g.burst(p,Color("ffd75d"),11,.7)
	enemy.remove_at(i)
	g.sound("blast",1.42,-17)
	popped+=1
	charge=minf(1.0,charge+.55)
	sparks.append([p,0.0])

func tick(dt):
	ts+=dt
	zap=maxf(0,zap-dt)
	shock=maxf(0,shock-dt)
	cooldown=maxf(0,cooldown-dt)
	blink=maxf(0,blink-dt)
	flash=maxf(0,flash-dt)
	if g.next_delay>0:return
	var dir=Vector2(float(Input.is_key_pressed(KEY_RIGHT) or Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_LEFT) or Input.is_key_pressed(KEY_A)),float(Input.is_key_pressed(KEY_DOWN) or Input.is_key_pressed(KEY_S))-float(Input.is_key_pressed(KEY_UP) or Input.is_key_pressed(KEY_W)))
	if g.pad.active:dir=g.pad.steer()
	if dir.length()>0 and locks<0:goal=(ship+dir.limit_length()*dt*520).clamp(Vector2(105,211),Vector2(713,767))
	if locks>=0:
		countdown-=dt
		goal.y=lane_pos(locks).y
	ship=ship.move_toward(goal,dt*1040)
	charge=minf(1,charge+dt*.255)
	if boss_hp>0:
		boss_pos=Vector2(1068+sin(g.clock*1.4)*66,457+sin(g.clock*1.8)*228)
		burst_wait-=dt
		if burst_wait<=0:
			burst_wait=2.4
			for j in [-1,0,1]:blips.append([boss_pos,(ship-boss_pos).normalized().rotated(.22*j)*282])
		if g.answer_time>5.9:
			boss_hp=0
			g.burst(boss_pos,g.GOLD,38)
	if locks>=0 and countdown<=0 and abs(ship.y-goal.y)<18 and charge>=1 and boss_hp==0:
		blast()
		return
	fire-=dt
	if fire<=0:
		fire=.188
		var p=ship+Vector2(86,0)
		var direct=(boss_pos-p).normalized() if boss_hp>0 else Vector2.RIGHT
		bolts.append([p,direct*1060])
		g.sound("laser",randf_range(1.16,1.46),-27)
	spawn-=dt
	if spawn<=0:
		enemy.append([Vector2(1236,randf_range(226,746)),randf()*TAU,randf_range(153,221),randf_range(1.1,2.42)])
		spawn=randf_range(.78,1.31)
	for i in range(enemy.size()-1,-1,-1):
		var e=enemy[i]
		e[1]+=dt*2.6
		e[0]+=Vector2(-e[2],sin(e[1])*87)*dt
		e[3]-=dt
		if e[3]<=0 and e[0].x>ship.x+200:
			e[3]=4.3
			blips.append([e[0],(ship-e[0]).normalized()*245])
		if e[0].x<-70:enemy.remove_at(i)
		elif e[0].distance_to(ship)<85:
			pop(i)
			shielded()
	for j in range(bolts.size()-1,-1,-1):
		var b=bolts[j]
		b[0]+=b[1]*dt
		var remove=b[0].x>1308 or b[0].y>875 or b[0].y<130
		if boss_hp>0 and b[0].distance_to(boss_pos)<107:
			remove=true
			boss_hp-=1
			g.burst(b[0],CYAN,10,.44)
			g.sound("smash",1.6,-16)
			flash=.13
			if boss_hp==0:
				g.burst(boss_pos,g.GOLD,42)
				g.collect(boss_pos)
				charge=1
		if not remove:
			for i in range(enemy.size()-1,-1,-1):
				if b[0].distance_to(enemy[i][0])<52:
					pop(i)
					remove=true
					break
		if remove:bolts.remove_at(j)
	for i in range(blips.size()-1,-1,-1):
		var a=blips[i]
		a[0]+=a[1]*dt
		if a[0].distance_to(ship)<65:
			shielded()
			blips.remove_at(i)
		elif not Rect2(-55,-55,1740,1000).has_point(a[0]):blips.remove_at(i)
	for i in range(sparks.size()-1,-1,-1):
		var a=sparks[i]
		a[1]+=dt
		a[0]=a[0].move_toward(ship,dt*minf(a[1]*1304,994))
		if a[0].distance_to(ship)<42:
			sparks.remove_at(i)
			g.collect(ship)

func shielded():
	if blink<=0:
		blink=.98
		if g.answer_time<3 and locks<0:charge=maxf(0,charge-.24)
		g.sound("boing",.8,-14)
		g.burst(ship,CYAN,9)

func paint():
	g.wallpaper("orbit")
	g.stars(92)
	for i in 3:
		var p=lane_pos(i)
		var on=g.tap_area("game_"+str(i),p,235,208)
		if g.next_delay>0 and boom==i:continue
		var col=g.COLORS[[2,1,0][i]]
		if i in g.wrong:col=Color("a68ccc")
		g.halo(p,129,col)
		g.circle(p,96,g.NIGHT)
		g.circle(p,89,col)
		g.circle(p,78,g.PALE)
		g.draw_arc(p,99,g.clock*2+i,g.clock*2+i+PI*.69,46,Color.WHITE,6,true)
		g.draw_arc(p,99,g.clock*2+i+PI,g.clock*2+i+PI*1.69,46,Color.WHITE,6,true)
		if on or locks==i:g.draw_arc(p,107,0,TAU,72,g.GOLD,6,true)
		g.text(g.game_order[i].hanzi,p,115,g.INK,131,1)
		g.circle(p+Vector2(-79,69),21,col)
		g.text(i+1,p+Vector2(-79,69),22,Color.WHITE,28,2)
	if locks>=0:g.draw_dashed_line(ship,lane_pos(locks),Color("88fff3a3"),3,15)
	for e in enemy:
		g.art("imp",e[0],136,126,.13*cos(e[1]))
	if boss_hp>0:
		g.halo(boss_pos,170,Color("ab47ed"))
		g.art("imp",boss_pos,299,264,.09*sin(ts*6),Color(1.8,1.7,1.7) if flash>0 else Color.WHITE)
		g.meter(boss_pos-Vector2(0,133),193,22,boss_hp/7.0,Color("ff6b85"))
	for b in bolts:
		var p=b[0]
		var v=b[1].normalized()
		g.seg(p,p-v*46,Color("25baff82"),16)
		g.seg(p,p-v*40,CYAN,9)
		g.seg(p,p-v*35,Color.WHITE,4)
		g.circle(p,8,CYAN)
		g.circle(p,5,Color.WHITE)
	for a in blips:
		g.halo(a[0],32,RED)
		g.circle(a[0],11,RED)
		g.circle(a[0],6,g.GOLD)
	for a in sparks:g.art("star",a[0],47)
	for j in [-1,1]:
		var p=ship+Vector2(-65,j*30)
		g.halo(p,50,CYAN)
		for k in 3:
			var w=[14,9,4][k]
			var reach=118-27*k+9*cos(ts*33)
			g.draw_colored_polygon(PackedVector2Array([p+Vector2(0,w),p-Vector2(reach,0),p-Vector2(0,w)]),[Color("53adff9f"),CYAN,Color.WHITE][k])
	g.art("ship",ship,201,177,clampf((goal.y-ship.y)*.0015,-.25,.25))
	g.art("pet"+str(g.pet),ship+Vector2(-78,-83+sin(ts*5)*5),70,70)
	if blink>0:
		g.circle(ship,108,Color("60bafc46"))
		g.draw_arc(ship,108,0,TAU,52,CYAN,6,true)
	if shock>0:g.draw_arc(ship,38+(.54-shock)*2630,0,TAU,92,Color(CYAN,shock*1.5),18,true)
	if zap>0:
		for j in 4:
			var thick=[106,60,34,14][j]*sin(PI*zap/.55)
			g.seg(shot_start,shot_end,[Color("3b97ff46"),Color("64c9ffa8"),CYAN,Color.WHITE][j],thick)
	g.button("game_pulse",Vector2(186,836),"震荡波" if cooldown<=0 else "充能 %d"%ceili(cooldown),244,67,Color("1c9dce") if cooldown<=0 else Color("385683"),27,"shield")
	g.ui.footnote("移动鼠标躲闪   ·   点汉字发射   ·   空格放震荡波",770,837,680)
	g.meter(Vector2(1341,842),322,29,charge,Color("41f3ce"))
	g.text("打败魔王" if boss_hp>0 else ("星光就绪" if charge==1 else "星光充能中"),Vector2(1339,801),23,g.SKY,300,0,4)

