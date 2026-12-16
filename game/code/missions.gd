extends RefCounted
# Each planet has three independent five-character decks. Its stamp records
# the best run of each leg, independently of the ten-character lesson cursor.
var g
var routes=[]
var best={}
var selected=0
var leg=0
var active=false
var new_badge=false
var preview_next=false
const COLORS=[Color("367ad3"),Color("ce6941"),Color("13917a"),Color("7756d3")]

func _init(host):
	g=host
	routes=g.read_data("missions")

func save():return {"best":best,"planet":selected,"leg":leg}

func load_progress(data):
	if not data is Dictionary:return
	best.clear()
	if data.get("best") is Dictionary:
		for id in data.best:
			if id.is_valid_int() and int(id)>=0 and int(id)<routes.size()*3 and int(data.best[id])>=10:
				best[id]=clampi(int(data.best[id]),10,15)
	selected=clampi(int(data.get("planet",0)),0,routes.size()-1)
	leg=clampi(int(data.get("leg",0)),0,unlocked(selected))

func count():return best.size()
func score(i,j):return int(best.get(str(i*3+j),0))
func stamped(i):return score(i,0)>0 and score(i,1)>0 and score(i,2)>0
func unlocked(i):
	for j in 3:
		if not score(i,j):return j
	return 2

func open():
	if not preview_next:
		if not stamped(selected):leg=unlocked(selected)
		elif count()<routes.size()*3:resume()
	if g.opts.voice:brief(.22)

func resume():
	for offset in routes.size():
		var i=(selected+offset)%routes.size()
		if stamped(i):continue
		selected=i
		leg=unlocked(i)
		return

func stage():return routes[selected].stages[leg]
func deck():
	var picked=[]
	for c in stage().chars:picked.append(g.by_char[c])
	return picked

func complete(points):
	var was=stamped(selected)
	best[str(selected*3+leg)]=maxi(score(selected,leg),points)
	new_badge=not was and stamped(selected)

func advance():
	if leg<2:
		leg+=1
		preview_next=true
	g.navigate("missions")

func result_title():
	if new_badge:return "获得星球勋章！"
	return routes[selected].name+"  "+str(leg+1)+" / 3"

func result_note():
	if new_badge:return "新勋章  "+routes[selected].badge
	return "本关纪录  %d 颗星"%score(selected,leg)

func brief(delay=0.0):
	g.speak("q%d_%d"%[selected,leg],delay,"",true)

func action(id):
	if id.begins_with("quest"):
		selected=int(id.trim_prefix("quest"))
		leg=unlocked(selected)
	elif id.begins_with("leg"):
		var index=int(id[-1])
		if index>unlocked(selected):
			g.floaty("先完成前一关吧",Vector2(1227,562))
			return
		leg=index
	elif id=="resume":resume()
	elif id=="launch":
		launch()
		return
	elif id=="brief":
		brief()
		return
	if g.opts.voice:brief(.26)

func launch():
	preview_next=false
	g.review=false
	g.store_progress()
	g.play(int(stage().mode),false,true)

func key(k):
	if k in [KEY_ENTER,KEY_SPACE]:launch()
	elif k==KEY_R:brief()
	elif k in [KEY_1,KEY_2,KEY_3]:action("leg"+str(k-KEY_1))
	elif k in [KEY_RIGHT,KEY_LEFT,KEY_DOWN,KEY_UP]:
		action("quest"+str(posmod(selected+{KEY_RIGHT:1,KEY_LEFT:-1,KEY_DOWN:4,KEY_UP:-4}[k],routes.size())))

func paint():
	g.wallpaper("orbit")
	g.stars()
	g.ui.top("星球任务")
	var n=0
	for i in routes.size():
		if stamped(i):n+=1
	g.art("isle7",Vector2(531,67),87,89)
	g.text("勋章 %d / 12     ·     完成 %d / 36 关"%[n,count()],Vector2(828,64),28,g.GOLD,478,0,4)
	g.button("resume",Vector2(1216,67),"继续探险",211,62,g.ui.TEAL,26,"play")
	for i in routes.size():
		var p=Vector2(142+217*(i%4),242+221*floori(i/4.0))
		var curr=i==selected
		var on=g.tap_area("quest"+str(i),p,199,202)
		var base=COLORS[i%4]
		g.pill(p+Vector2(0,5),199,202,g.NIGHT,27)
		g.pill(p,199,201,base.darkened(.15 if curr else .42),27,5 if curr else 2,g.GOLD if curr else (g.SKY if on else base.lightened(.22)))
		var q=p-Vector2(0,38)
		g.halo(q,85,base.lightened(.5))
		g.art(routes[i].art,q,133 if curr else 120,119)
		if stamped(i):
			g.art("star",p+Vector2(64,-63),62)
		else:
			g.text("%02d"%(i+1),p+Vector2(-71,-74),19,g.SKY,39,2)
		g.text(routes[i].name,p+Vector2(0,41),27,g.WHITE,184,0,4)
		for j in 3:
			var slot=p+Vector2((j-1)*39,78)
			if score(i,j):g.art("star",slot,35)
			else:g.circle(slot,9,Color("193357"))
	var item=routes[selected]
	g.pill(Vector2(1232,464),637,657,Color("0a2353f5"),39,4,Color("658bce"))
	g.text(item.name,Vector2(1234,197),43,g.GOLD,436)
	g.button("brief",Vector2(1475,197),"",65,59,g.ui.BLUE,24,"sound")
	for i in 3:
		var p=Vector2(1050+i*182,307)
		var label="第 %d 关"%(i+1)
		var can=i<=unlocked(selected)
		g.button("leg"+str(i),p,label,160,65,g.ui.AMBER if i==leg else (g.ui.TEAL if can else g.ui.DIM),23,"lock" if not can else ("check" if score(selected,i) else ""))
	var m=int(stage().mode)
	g.art("isle"+str(m),Vector2(1039,447),203,185)
	g.text(g.TITLES[m],Vector2(1320,405),38,g.MINT,325)
	g.text("  ".join(PackedStringArray(stage().chars.split(""))),Vector2(1320,475),40,g.WHITE,345,1)
	g.text(stage().story,Vector2(1233,565),26,g.WHITE,568)
	g.text(("已获得勋章  " if stamped(selected) else "过三关得勋章  ")+item.badge,Vector2(1232,630),25,g.GOLD,575)
	g.button("launch",Vector2(1231,717),"再次挑战" if score(selected,leg) else "出发",399,81,g.ui.TEAL,35,"play")
	g.ui.footnote("选一个喜欢的星球，完成三关，收集专属勋章！",800,852,1084)
