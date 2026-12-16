extends RefCounted
var g
var tiles=[]
var flipped=[]
var matched=[]
var settle=0.0
var show_time=2.8
var last_idx=-1
var feed=0.0
var snack=Vector2.ZERO
var joy=0.0
var guest=1
var turns=0
var peek_count=0
var sel=-1
var ages=[]
var order_mistakes={}
var chomp=false
func _init(host):g=host

func start():
	guest=g.pet if g.pet else (1+int(g.clears[1])%2)
	var pics=range(5)
	var chars=range(5)
	pics.shuffle()
	chars.shuffle()
	if chars==pics:chars.reverse()
	for i in pics:tiles.append(i)
	for i in chars:tiles.append(i+5)
	for k in 10:ages.append(1.0)
	if g.opts.level==2:show_time=1.3

func place(i):return Vector2(527+(i%5)*226,307+int(i/5.0)*316)

func number_row():
	return 1 if flipped.size()==1 and flipped[0]<5 else 0

func key(k):
	if k>=KEY_1 and k<=KEY_5:
		sel=number_row()*5+(k-KEY_1)
		click(str(sel))
		return
	if k==KEY_SPACE:
		click("peek")
		return
	if k==KEY_ENTER:
		click(str(maxi(0,sel)))
		return
	if k<KEY_LEFT or k>KEY_DOWN:return
	if sel<0:sel=0
	elif k==KEY_LEFT:sel=posmod(sel-1,10)
	elif k==KEY_RIGHT:sel=(sel+1)%10
	else:sel=(sel+5)%10

func face(i):
	return i in matched or i in flipped or show_time>0

func click(id):
	if g.next_delay>0:return
	if id in ["left","right"]:
		var count=g.PET_NEED.filter(func(n):return g.money>=n).size()
		guest=posmod(guest+(1 if id=="right" else -1),count)
		last_idx=-1
		joy=.54
		g.sound("paw",1+guest*.11)
		return
	if id=="pet":
		joy=.6
		g.sound("paw")
		g.burst(Vector2(211,427),Color("ff618d"),10)
		return
	if id=="peek":
		if settle>0:return
		show_time=2.7
		peek_count+=1
		g.speak("peek")
		g.sound("turn")
		return
	var i=int(id)
	if i in matched or settle>0:return
	sel=i
	if show_time>0:
		show_time=0
	if i in flipped:
		flipped.clear()
		return
	if flipped and int(flipped[0]/5.0)==int(i/5.0):
		flipped.clear()
	flipped.append(i)
	last_idx=tiles[i]%5
	g.sound("turn",1.16)
	if g.opts.voice:g.speak(g.pack[last_idx].rank,.08)
	if flipped.size()==2:
		turns+=1
		settle=.82

func tick(dt):
	joy=maxf(0,joy-dt)
	feed=maxf(0,feed-dt)
	if chomp and feed<=.04:
		chomp=false
		g.burst(Vector2(197,486),Color("ff83af"),12,.69)
		g.sound("paw",1.3,-14)
	show_time=maxf(0,show_time-dt)
	for i in 10:ages[i]=move_toward(ages[i],1.0 if face(i) else 0.0,dt*6)
	if settle<=0:return
	settle-=dt
	if settle>0:return
	var a=flipped[0]
	var b=flipped[1]
	if tiles[a]%5==tiles[b]%5:
		matched.append_array(flipped)
		var d=g.pack[tiles[a]%5]
		g.success(d,place(a))
		g.burst(place(b),g.GOLD)
		if turns<=matched.size()/2.0+2:g.collect(place(b))
		feed=.76
		chomp=true
		joy=1.45
		snack=place(b)
	else:
		g.sound("oops",1.27,-14)
		g.floaty("再翻翻看",Vector2(826,473))
		var id=int(g.pack[tiles[a]%5].rank)
		order_mistakes[id]=int(order_mistakes.get(id,0))+1
		if order_mistakes[id]>=2 and not id in g.active_faults:g.active_faults.append(id)
	flipped.clear()

func paint():
	g.wallpaper("meadow")
	var tt=g.clock
	g.pill(Vector2(767,71),548,63,Color("075342db"),32,3,Color("affee7"))
	g.text("先记一记，翻牌就开始！" if show_time>0 else "上面翻图片，下面找汉字",Vector2(767,70),31,g.WHITE,502)
	var q=Vector2(201,519)
	var p=q+Vector2(0,sin(tt*3)*6-sin(joy*PI*1.8)*30)
	g.ellipse(q+Vector2(0,143),262,39,Color("07734270"))
	g.tap_area("game_pet",q,311,341)
	g.art("pet"+str(guest),p,337,340,sin(tt*2.2)*.047)
	var phrase=g.PET_NAMES[guest]+"想吃饼干！" if last_idx<0 else g.pack[last_idx].pinyin
	g.button("game_left",Vector2(55,371),"",55,55,Color("139c76"),26,"prev")
	g.button("game_right",Vector2(349,371),"",55,55,Color("139c76"),26,"next")
	g.pill(Vector2(207,283),294,75,Color("ffffee"),30,4,Color("5baea1"))
	g.text(phrase,Vector2(207,280),32,g.INK,266)
	g.pill(Vector2(199,697),289,58,Color("22563ee7"),30)
	for i in 5:
		var pos=Vector2(99+i*50,696)
		if i<g.done.size():g.art("heart",pos,48)
		else:g.circle(pos,14,Color("588467"))
	for i in 10:
		var loc=place(i)
		var card=g.pack[tiles[i]%5]
		if i in matched:
			g.pill(loc,196,258,Color("1a603864"),30,3,Color("d4ffda94"))
			g.symbol_at("check",loc,46,g.WHITE)
			continue
		var active=g.tap_area("game_"+str(i),loc,202,273)
		var amount=maxf(.025,abs(ages[i]-.5)*2)
		if active or (not g.pad.active and sel==i):loc.y-=6
		var front=ages[i]>.50
		var tint=Color("1cbf9e") if i<5 else Color("4382ed")
		var edge=Color("ffbc39") if active or (not g.pad.active and sel==i) or i in flipped else Color("fffce8")
		g.pill(loc+Vector2(0,7),202*amount,268,Color("072b6180"),27)
		g.pill(loc,202*amount,268,Color("fffdf7") if front else tint,27,6 if amount>.2 else 0,edge)
		if amount<.49:continue
		if front:
			if i<5:
				g.art(card.image,loc-Vector2(0,19),177*amount,163)
				var cap=card.word
				if g.opts.voice and (g.opts.level==2 or (g.opts.level==1 and g.stats.has(card.hanzi))):cap=cap.replace(card.hanzi,"？")
				var sz=mini(35,int(173*amount/cap.length()))
				for n in cap.length():
					var cp=loc+Vector2((n-(cap.length()-1)*.5)*sz,92)
					var focus=cap[n]==card.hanzi or cap[n]=="？"
					if focus:g.pill(cp,sz,sz*1.25,Color("ffe399"),8)
					g.text(cap[n],cp,sz,Color("bf420e") if focus else g.INK,sz,1)
			else:
				g.text(card.hanzi,loc-Vector2(0,14),123,g.INK,160*amount,1)
				g.text(card.pinyin,loc+Vector2(0,81),29,tint,165*amount,2)
		else:
			g.pill(loc,175*amount,240,tint.darkened(.065),23,3,tint.lightened(.4))
			g.circle(loc,65*amount,tint.darkened(.17))
			if i<5:g.symbol_at("paw",loc,79*amount,Color("dffff8"))
			else:g.text("字",loc,83,Color.WHITE,125*amount,1)
			for offs in [Vector2(-54,-82),Vector2(54,82)]:g.twinkle(loc+offs,11,Color("ffffff9d"))
		if not g.pad.active and int(i/5.0)==number_row() and settle<=0:
			g.circle(loc+Vector2(-76,-108),17,g.NIGHT)
			g.text(i%5+1,loc+Vector2(-76,-108),21,g.WHITE,28,2)
	if joy>0 and feed<=0:
		g.art("heart",Vector2(289,350+joy*92),64*minf(joy*4,1))
	if feed>0:
		var f=1.0-feed/.76
		var at=snack.lerp(q,f)+Vector2.UP*203*sin(PI*f)
		g.art("snack",at,124-38*f,116,f*TAU)
	g.button("game_peek",Vector2(201,808),"再看一眼",263,70,Color("169e88"),30)
	g.ui.footnote("点卡片或按 1 到 5 翻牌   ·   空格偷看",966,841,633)


