extends RefCounted
# Every tile is physical and can be consumed only once. Equal glyphs are
# interchangeable, including repeated syllables such as 爸爸 or 看一看.
var g
var word=""
var tiles=[]
var used=[]
var made=0
var flying=-1
var phase=0.0
var shake=0.0
var hint=0.0
var missed=-1
var selected=0
var perfect=true
var time=0.0
var sparks=0.0
const STEEL=Color("234479")
const BLUE=Color("0c89de")
const ORANGE=Color("ff942b")
const MINT=Color("1ac399")

func _init(host):g=host
func start():pass

func question():
	word=g.card().word
	tiles=Array(word.split(""))
	var pool=g.choices()
	for d in pool:
		if tiles.size()>=word.length()+(2 if g.opts.level==2 else 1) or tiles.size()>=7:break
		if not word.contains(d.hanzi):tiles.append(d.hanzi)
	tiles.shuffle()
	if "".join(tiles).begins_with(word) and tiles.size()>1:tiles.push_front(tiles.pop_back())
	perfect=true
	used=[]
	made=0
	phase=0
	hint=0
	missed=-1
	sparks=0
	shake=0
	flying=-1
	selected=0

func next_free(i,direction):
	for _k in tiles.size():
		var n=posmod(i,tiles.size())
		if not n in used:return n
		i+=direction
	return 0

func key(k):
	if k==KEY_LEFT or k==KEY_RIGHT:
		var step=1 if k==KEY_RIGHT else -1
		selected=next_free(selected+step,step)
	elif k in [KEY_SPACE,KEY_ENTER]:click(str(selected))
	elif k>=KEY_1 and k<=KEY_7:click(str(k-KEY_1))
	elif k==KEY_X:click("hint")

func click(id):
	if g.next_delay>0 or flying!=-1 or made>=word.length():return
	if id=="hint":
		hint=3.15
		g.sound("shimmer",1.4,-14)
		if g.opts.voice:g.speak(g.card().rank)
		return
	var i=int(id)
	if i in used or i<0 or i>=tiles.size():return
	selected=i
	if tiles[i]!=word[made]:
		perfect=false
		missed=i
		shake=.36
		hint=2.25
		if i in g.wrong:g.sound("turn")
		g.bad(i,point(i))
		return
	hint=0
	missed=-1
	flying=i
	phase=0
	g.sound("pick",1.0+made*.12,-13)

func tick(dt):
	time+=dt
	shake=maxf(0,shake-dt)
	sparks=maxf(0,sparks-dt)
	hint=maxf(0,hint-dt)
	if flying<0:return
	phase+=dt
	if phase<.33:return
	used.append(flying)
	flying=-1
	g.burst(slot(made),g.MINT,10,.38)
	g.sound("guard",1.6,-16)
	made+=1
	if made==word.length():
		sparks=1.39
		if perfect:g.collect(Vector2(1089,434))
		g.success(g.card(),Vector2(800,454),1.44)
		g.floaty("组装成功！",Vector2(800,379),g.GOLD)
		if g.opts.voice:g.speak(g.card().rank,.04)
	else:
		selected=next_free(selected+1,1)
		if g.pad.active:g.pad.pick("game_"+str(selected))

func slot(i):
	var step=minf(143,847.0/word.length())
	return Vector2(800+(i-(word.length()-1)*.5)*step,447)

func point(i):
	var step=minf(197,1220.0/tiles.size())
	return Vector2(800+(i-(tiles.size()-1)*.5)*step,668)

func cube(p,letter,w,col,border):
	g.pill(p+Vector2(0,10),w,w,g.NIGHT,22)
	g.pill(p+Vector2(0,6),w,w,col.darkened(.35),22)
	g.pill(p,w,w,col,22,4,border)
	g.pill(p,w-18,w-18,g.PALE,16)
	g.text(letter,p-Vector2(0,2),w*.7,g.INK,w-24,1)

func paint():
	g.wallpaper("workshop")
	var d=g.card()
	var t=g.clock
	var finished=made==word.length()
	var see=g.cue or finished
	g.pill(Vector2(800,155),450,280,Color("102959"),34,4,Color("75d6fc"))
	g.pill(Vector2(800,153),431,263,Color("f1fcff"),29)
	g.art(d.image,Vector2(797,124),242,191)
	g.text(d.word_pinyin,Vector2(800,245),32,STEEL,384,2)
	g.button("listen",Vector2(974,74),"",58,58,BLUE,24,"sound")
	g.art("pet"+str(g.pet),Vector2(451,218+sin(t*3)*8),206,202,.07*sin(t*2))
	g.art("gear",Vector2(1150,218),119,115,t*.61)
	g.pill(Vector2(800,336),617,49,Color("0c2456d9"),24)
	g.text("词语装好了！" if finished else "按顺序装好 %d 个字块   ·   第 %d 个"%[word.length(),made+1],Vector2(800,335),24,g.GOLD)
	var w=minf(127,847.0/word.length()-12)
	for i in word.length():
		var p=slot(i)
		g.pill(p,w+8,w+9,Color("092049f3"),21,4,g.GOLD if i==made else STEEL.lightened(.1))
		if i<made:cube(p,word[i],w,MINT,g.MINT)
		elif see or (i==made and hint>0):
			g.text(word[i],p,int(w*.67),g.GOLD if i==made else Color("9bbade"),w-8,1)
		else:g.text("？",p+Vector2(9,1),57,g.GOLD if i==made else g.SKY,w-16)
		if i==made:
			g.draw_colored_polygon(PackedVector2Array([p+Vector2(-16,w/2+30),p+Vector2(0,w/2+12),p+Vector2(16,w/2+30)]),g.GOLD)
	g.pill(Vector2(800,729),1412,103,g.NIGHT,50,6,Color("74a2be"))
	for i in 17:
		var p=Vector2(172+i*78.6,736)
		g.circle(p,27,Color("6588ab"))
		g.circle(p,18,STEEL)
		g.seg(p-Vector2.from_angle(t*2)*11,p+Vector2.from_angle(t*2)*11,g.SKY,5)
	g.pill(Vector2(800,698),1351,20,Color("78b5dc"),9)
	for i in tiles.size():
		if i in used or i==flying:continue
		var p=point(i)
		var over=g.tap_area("game_"+str(i),p,152,154)
		var on=over or (not g.pad.active and i==selected)
		var glow=hint>0 and not finished and tiles[i]==word[made]
		if on:p.y-=6
		if glow:
			g.halo(p,140,g.GOLD)
			g.twinkle(p+Vector2(51,-74),15+4*sin(t*7),g.GOLD)
		if i==missed and shake>0 and not g.opts.calm:p.x+=sin(t*53)*shake*42
		cube(p,tiles[i],142,ORANGE if glow else ([BLUE,MINT,Color("9663e1")][i%3]),g.GOLD if on or glow else Color.WHITE)
		g.circle(p+Vector2(-57,55),17,g.NIGHT)
		g.text(i+1,p+Vector2(-57,55),20,g.WHITE,27,2)
	if flying>=0:
		var f=smoothstep(0,.33,phase)
		var p=point(flying).lerp(slot(made),f)-Vector2(0,66*sin(f*PI))
		g.halo(p,123,g.GOLD)
		cube(p,tiles[flying],lerpf(142,w,f),ORANGE,Color.WHITE)
	if sparks>0:
		for i in 2:g.art("star",Vector2(315+970*i,427+sin(t*5)*10),96)
	g.button("game_hint",Vector2(187,839),"提示",203,64,g.ui.LILAC,28,"sound")
	g.ui.footnote("看图听词，按顺序选字块，把整个词装好",813,844,795)
