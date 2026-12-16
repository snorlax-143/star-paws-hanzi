extends Node2D

const WHITE=Color.WHITE
const INK=Color("173567")
const NIGHT=Color("091e50")
const SKY=Color("aceeff")
const GOLD=Color("ffe575")
const MINT=Color("77ffcd")
const PALE=Color("f4fcff")
const FIRE=Color("ff9150")
const COLORS=[Color("ff9a26"),Color("37c890"),Color("288ffa"),Color("ff5965")]
const CENTER=Vector2(800,450)
var fonts=[]
var tex={}
var styles={}
var zones=[]
var cursor=Vector2(-100,-100)
var hover=""
var age=0.0
var clock=0.0
var fx=[]
var fxtext=[]
var particles_seed=[]
var opts={"music":true,"voice":true,"sound":true,"level":1,"calm":false}
var music=AudioStreamPlayer.new()
var speaker=AudioStreamPlayer.new()
var bank
var recordings
var tracks={}
var voices=[]
var sfx_idx=0
var fx_audio={}
var voice_wait=""
var voice_delay=0.0
var voice_after=""
var softness=GradientTexture2D.new()
var testing=false

func setup_canvas():
	softness.gradient=Gradient.new()
	softness.gradient.colors=PackedColorArray([Color(1,1,1,.66),Color(1,1,1,0)])
	softness.width=192
	softness.height=192
	softness.fill=GradientTexture2D.FILL_RADIAL
	softness.fill_from=Vector2(.5,.5)
	softness.fill_to=Vector2(1,.5)
	for n in [["Microsoft YaHei UI","Microsoft YaHei","Noto Sans SC","SimHei"],["KaiTi","STKaiti","Microsoft YaHei","Noto Sans SC"],["Segoe UI","Microsoft YaHei","Noto Sans SC"]]:
		var f=SystemFont.new()
		f.font_names=PackedStringArray(n)
		f.font_weight=700 if fonts.size()!=1 else 500
		f.antialiasing=TextServer.FONT_ANTIALIASING_GRAY
		fonts.append(f)
	for i in 92:
		particles_seed.append(Vector2(randf()*1600,randf()*900))
	add_child(music)
	add_child(speaker)
	speaker.volume_db=-1.5
	for i in 12:
		var ap=AudioStreamPlayer.new()
		voices.append(ap)
		add_child(ap)
	recordings=read_data("speech")
	bank=FileAccess.open("res://data/speech.bank",FileAccess.READ)
	for key in ["home","rush"]:
		var track=load("res://sounds/"+key+".ogg")
		track.loop=true
		tracks[key]=track
	for key in ["good","oops","tap","drive","star","turn","pick","zoom","finish","boing","blast","laser","guard","paw","shimmer","smash"]:
		fx_audio[key]=load("res://sounds/"+key+".wav")

func read_data(id):
	return JSON.parse_string(FileAccess.get_file_as_string("res://data/"+id+".json"))

func play_music(fast=false):
	var next=tracks["rush" if fast else "home"]
	if not opts.music:
		music.stop()
	elif music.stream!=next or not music.playing:
		music.stream=next
		music.volume_db=-16
		music.play()

func sound(id,pitch=1.0,volume=-8):
	if not opts.sound:return
	var ap=voices[sfx_idx%voices.size()]
	sfx_idx+=1
	ap.stream=fx_audio[id]
	ap.volume_db=volume
	ap.pitch_scale=pitch
	ap.play()

func silence():
	voice_wait=""
	voice_after=""
	speaker.stop()

func speak(id,delay=0.0,after="",manual=false):
	silence()
	if not opts.voice and not manual and not str(id).is_valid_int():return
	voice_wait=str(id)
	voice_delay=delay
	voice_after=str(after)

func audio_tick(dt):
	music.volume_db=move_toward(music.volume_db,-23 if speaker.playing else -15,dt*30)
	if voice_wait=="" or speaker.playing:return
	voice_delay-=dt
	if voice_delay>0:return
	if recordings.has(voice_wait) and bank!=null:
		var region=recordings[voice_wait]
		bank.seek(int(region[0]))
		var clip=AudioStreamOggVorbis.load_from_buffer(bank.get_buffer(int(region[1])))
		if clip:
			speaker.stream=clip
			speaker.play()
	voice_wait=voice_after
	voice_after=""
	voice_delay=.16

func image_for(name):
	if not tex.has(name):
		var path=("res://data/"+name) if name.ends_with(".png") else ("res://art/"+name+".png")
		tex[name]=load(path)
	return tex[name]

func art(name,p,w,h=0.0,angle=0.0,tint=WHITE,flip=false):
	var img=image_for(name)
	if not img or w<=0:return
	var size=img.get_size()
	size*=min(w/size.x,(h/size.y if h>0 else w/size.y))
	draw_set_transform(p,angle,Vector2(-1 if flip else 1,1))
	draw_texture_rect(img,Rect2(-size/2,size),false,tint)
	draw_set_transform(Vector2.ZERO)

func wallpaper(name):
	draw_texture_rect(image_for(name),Rect2(0,0,1600,900),false)

func center_rect(p,w,h):
	return Rect2(p-Vector2(w,h)*.5,Vector2(w,h))

func text(s,p,sz,c=WHITE,max_w=0,face=0,outline=0,oc=NIGHT):
	s=str(s)
	var f=fonts[face]
	var fs=int(sz)
	var w=f.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,fs).x
	if max_w>0 and w>max_w:
		fs=max(10,floori(fs*max_w/w))
		w=f.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,fs).x
	var pos=(p+Vector2(-w/2,(f.get_ascent(fs)-f.get_descent(fs))*.5)).round()
	if outline:draw_string_outline(f,pos,s,HORIZONTAL_ALIGNMENT_LEFT,-1,fs,outline,oc)
	draw_string(f,pos,s,HORIZONTAL_ALIGNMENT_LEFT,-1,fs,c)

func panel(rect,color,radius=22,border=0,edge=WHITE):
	var rad=mini(radius,floori(min(rect.size.x,rect.size.y)*.5))
	var key=str(color.to_rgba32())+"_"+str(rad)+"_"+str(border)+"_"+str(edge.to_rgba32())
	if not styles.has(key):
		var style=StyleBoxFlat.new()
		style.bg_color=color
		style.set_corner_radius_all(rad)
		style.corner_detail=10
		if border>0:
			style.set_border_width_all(border)
			style.border_color=edge
		if styles.size()>420:styles.clear()
		styles[key]=style
	draw_style_box(styles[key],rect)

func pill(p,w,h,c,r=30,b=0,edge=WHITE):
	panel(center_rect(p,w,h),c,r,b,edge)

func shade(alpha=.66):
	draw_rect(Rect2(0,0,1600,900),Color(.014,.045,.17,alpha))

func circle(p,r,c):
	if r>0:draw_circle(p,r,c,true,-1,true)

func halo(p,r,c):
	if r>0:draw_texture_rect(softness,center_rect(p,r*2,r*2),false,c)

func ellipse(p,w,h,c):
	draw_set_transform(p,0,Vector2(w*.5,h*.5))
	draw_circle(Vector2.ZERO,1,c)
	draw_set_transform(Vector2.ZERO)

func seg(a,b,c,width=3):
	draw_line(a,b,c,width,true)

func tap_area(id,p,w,h):
	var rect=center_rect(p,w,h)
	zones.append([rect,id])
	return rect.has_point(cursor) or hover==id and cursor.x<0

func hit(p):
	for k in range(zones.size()-1,-1,-1):
		if zones[k][0].has_point(p):return zones[k][1]
	return ""

func button(id,p,caption,w=200,h=68,c=Color("2086f4"),size=30,symbol=""):
	var over=tap_area(id,p,w,h)
	if over:
		p+=Vector2.UP*3
		c=c.lightened(.09)
	var r=mini(29,h*.48)
	pill(p+Vector2(0,7),w+4,h+3,Color("081d48bb"),r+1)
	pill(p+Vector2(0,4),w,h,c.darkened(.35),r,3,NIGHT)
	pill(p-Vector2(0,2),w,h-3,c,r,3,WHITE if over else c.lightened(.65))
	seg(p+Vector2(-w*.5+r,-h*.5+5),p+Vector2(w*.5-r,-h*.5+5),Color(1,1,1,.38),2)
	if symbol!="":
		symbol_at(symbol,p+(Vector2(-w*.5+h*.54,-1) if caption!="" else Vector2(0,-1)),h*.52,WHITE)
	if caption!="":
		var x=h*.31 if symbol!="" else 0
		text(caption,p+Vector2(x,-3),size,WHITE,w-2*x-20,0,5,c.darkened(.48))

func symbol_at(id,p,diam,c):
	var k=diam/32.0
	draw_set_transform(p,0,Vector2(k,k))
	match id:
		"back","prev","next":
			var signx=-1 if id=="next" else 1
			draw_polyline(PackedVector2Array([Vector2(5*signx,-12),Vector2(-7*signx,0),Vector2(5*signx,12)]),c,6,true)
		"pause":
			for x in [-7,7]:pill(Vector2(x,0),8,28,c,3)
		"x":
			for i in [-1,1]:seg(Vector2(-11,-11*i),Vector2(11,11*i),c,6)
		"play":
			draw_colored_polygon(PackedVector2Array([Vector2(-9,-14),Vector2(-9,14),Vector2(14,0)]),c)
		"sound":
			draw_colored_polygon(PackedVector2Array([Vector2(-16,-5),Vector2(-9,-5),Vector2(-1,-13),Vector2(-1,13),Vector2(-9,5),Vector2(-16,5)]),c)
			for rad in [8,15]:draw_arc(Vector2(-1,0),rad,-.92,.92,20,c,3.3,true)
		"check":
			draw_polyline(PackedVector2Array([Vector2(-13,-1),Vector2(-4,9),Vector2(13,-10)]),c,5,true)
		"book":
			for x in [-1,1]:
				draw_colored_polygon(PackedVector2Array([Vector2(x*1,-8),Vector2(x*9,-12),Vector2(x*16,-12),Vector2(x*16,10),Vector2(x*9,10),Vector2(x,13)]),c)
		"settings":
			for k2 in 8:seg(Vector2.from_angle(k2*PI/4)*10,Vector2.from_angle(k2*PI/4)*16,c,6)
			draw_arc(Vector2.ZERO,9,0,TAU,40,c,6,true)
		"shield":
			draw_colored_polygon(PackedVector2Array([Vector2(-13,-10),Vector2(0,-15),Vector2(13,-10),Vector2(12,4),Vector2(6,12),Vector2(0,16),Vector2(-6,12),Vector2(-12,4)]),c)
			draw_polyline(PackedVector2Array([Vector2(-6,-1),Vector2(-1,5),Vector2(7,-5)]),Color("357ace"),3,true)
		"paw":
			for q in [Vector2(-12,-4),Vector2(-5,-11),Vector2(5,-11),Vector2(12,-4)]:circle(q,4,c)
			circle(Vector2(0,5),8,c)
			for x in [-5,5]:circle(Vector2(x,8),6,c)
		"lock":
			draw_arc(Vector2(0,-4),8,PI,TAU,24,c,4,true)
			pill(Vector2(0,6),24,19,c,4)
	draw_set_transform(Vector2.ZERO)

func meter(p,w,h,value,c):
	pill(p,w,h,Color("102959"),h/2,2,Color("698fce"))
	var fill=(w-8)*clampf(value,0,1)
	if fill>1:pill(p+Vector2((fill-w+8)/2,0),fill,h-8,c,h/2)

func twinkle(p,r,c):
	if r<.78:return
	var poly=PackedVector2Array()
	for i in 8:poly.append(p+Vector2.from_angle(PI*i/4)*(r if i%2==0 else r*.26))
	draw_colored_polygon(poly,c)

func stars(speed=0.0):
	for i in particles_seed.size():
		var p=particles_seed[i]
		p.x=fposmod(p.x-speed*clock*(i%4+1),1600.0)
		var size=1.2+sin(age*2.1+i)*.9
		if i%7==0:twinkle(p,size*3.4+1.4,Color("9fe5ffd2"))
		elif speed>0:seg(p,p+Vector2(size*speed*.14,0),Color("b9e9ff80"),size*.8)
		else:circle(p,size,Color("d4efffc4"))

func burst(p,c=GOLD,n=18,strength=1.0):
	if opts.calm:n=mini(n,5)
	for k in n:
		var v=Vector2.from_angle(randf()*TAU)*randf_range(100,480)*strength
		var duration=randf_range(.42,.92)
		fx.append([p,v,duration,duration,c if k%4 else WHITE,randf_range(5,16),k%3])

func floaty(msg,p,c=GOLD):
	fxtext.append([str(msg),p,1.05,c])

func tick_fx(dt):
	for i in range(fx.size()-1,-1,-1):
		var a=fx[i]
		a[0]+=a[1]*dt
		a[1].y+=790*dt
		a[2]-=dt
		if a[2]<=0:fx.remove_at(i)
	for i in range(fxtext.size()-1,-1,-1):
		var a=fxtext[i]
		a[1].y-=75*dt
		a[2]-=dt
		if a[2]<=0:fxtext.remove_at(i)

func draw_fx():
	for a in fx:
		var rad=a[5]*minf(1,a[2]/a[3]*2)
		if a[6]==0:twinkle(a[0],rad,a[4])
		else:seg(a[0],a[0]+a[1].normalized()*rad,a[4],rad*.54)
	for a in fxtext:
		text(a[0],a[1],37,Color(a[3],minf(1,a[2]*4)),390,0,7,Color(NIGHT,minf(1,a[2]*4)))

