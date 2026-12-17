// Runtime for the game-specific subset emitted by compile.py. Vector arithmetic
// creates new values, while arrays and dictionaries keep reference semantics.
const {BrowserCanvas, color} = require('./canvas')
const clampf = (x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const posmod = (x,m)=>((x%m)+m)%m
const integer = x=>Math.trunc(Number(x))||0
const rounded = x=>x<0?-Math.round(-x):Math.round(x)
const lerpf = (a,b,f)=>a+(b-a)*f
function smoothstep(a,b,x) {
  const t=clampf((x-a)/(b-a),0,1)
  return t*t*(3-2*t)
}
const move_toward=(a,b,d)=>a+clampf(b-a,-d,d)
const randf_range=(a,b)=>lerpf(a,b,Math.random())
const randi_range=(a,b)=>Math.floor(randf_range(a,b+1))
function shuffle(items) {
  for(let i=items.length-1;i>0;i--){
    const j=randi_range(0,i)
    ;[items[i],items[j]]=[items[j],items[i]]
  }
}
class Vector {
  constructor(x,y){this.x=x;this.y=y}
  get 0(){return this.x}
  set 0(n){this.x=n}
  get 1(){return this.y}
  set 1(n){this.y=n}
  angle(){return Math.atan2(this.y,this.x)}
  length(){return Math.hypot(this.x,this.y)}
  normalized(){return div(this,this.length()||1)}
  limit_length(max=1){return mul(this,Math.min(1,max/(this.length()||1)))}
  rotated(n){
    const c=Math.cos(n),s=Math.sin(n)
    return vec(this.x*c-this.y*s,this.x*s+this.y*c)
  }
  distance_to(v){return Math.hypot(this.x-v.x,this.y-v.y)}
  lerp(v,f){return vec(lerpf(this.x,v.x,f),lerpf(this.y,v.y,f))}
  clamp(a,b){return vec(clampf(this.x,a.x,b.x),clampf(this.y,a.y,b.y))}
  move_toward(v,dt){
    const dist=this.distance_to(v)
    return dist<=dt?vec(v.x,v.y):this.lerp(v,dt/dist)
  }
}
const vec=(x=0,y=0)=>new Vector(x,y)
vec.from_angle=n=>vec(Math.cos(n),Math.sin(n))
const valueCopy=v=>v instanceof Vector?vec(v.x,v.y):v
const add=(a,b)=>a instanceof Vector?vec(a.x+b.x,a.y+b.y):a+b
const sub=(a,b)=>a instanceof Vector?vec(a.x-b.x,a.y-b.y):a-b
const mul=(a,b)=>a instanceof Vector?vec(a.x*b,a.y*b):b instanceof Vector?vec(b.x*a,b.y*a):a*b
const div=(a,b)=>a instanceof Vector?vec(a.x/b,a.y/b):a/b
function mod(a,b){
  if(typeof a!=='string')return a%b
  const args=Array.isArray(b)?b:[b]
  let i=0
  return a.replace(/%(0?\d*)d/g,(_,w)=>String(args[i++]).padStart(+w,'0'))
}
function makeRect(x=0,y=0,w=0,h=0){
  const position=x instanceof Vector?x:vec(x,y),size=y instanceof Vector?y:vec(w,h)
  return {position,size,
    grow(d){return makeRect(position.x-d,position.y-d,size.x+2*d,size.y+2*d)},
    has_point(p){return p.x>=position.x&&p.x<position.x+size.x&&p.y>=position.y&&p.y<position.y+size.y},
    has_area(){return size.x>0&&size.y>0},
    get_center(){return add(position,div(size,2))}
  }
}
const truth=t=>Array.isArray(t)?!!t.length:!!t
const equal=(a,b)=>a===b||a instanceof Vector&&b instanceof Vector&&a.x===b.x&&a.y===b.y||
  Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>equal(v,b[i]))
const has=(obj,item)=>Array.isArray(obj)?obj.includes(item):Object.hasOwn(obj,item)
const getItem=(obj,key,fallback)=>obj[key]??fallback
const lengthOf=obj=>obj instanceof Vector?obj.length():obj.length??Object.keys(obj).length
const clearItems=obj=>Array.isArray(obj)?obj.length=0:Object.keys(obj).forEach(k=>delete obj[k])
const trimPrefix=(s,p)=>s.startsWith(p)?s.slice(p.length):s
function erase(arr,x){const i=arr.indexOf(x);if(i!==-1)arr.splice(i,1)}
function range(first,last,step=1){
  if(last===undefined){last=first;first=0}
  const count=Math.max(0,Math.ceil((last-first)/step))
  return Array.from({length:count},(_,i)=>first+i*step)
}
const each=value=>typeof value==='number'?range(value):value[Symbol.iterator]?value:Object.keys(value)
const Input={
  keys:new Set(), controllers:[], MOUSE_MODE_VISIBLE:'auto', MOUSE_MODE_HIDDEN:'none',
  CURSOR_ARROW:'default', CURSOR_POINTING_HAND:'pointer',
  is_key_pressed:k=>Input.keys.has(k),
  get_connected_joypads:()=>Input.controllers,
  set_default_cursor_shape(c){Input.shape=c}
}
class PadButton {
  constructor(device,button_index,pressed){Object.assign(this,{device,button_index,pressed})}
}
class PadAxis {
  constructor(device,axis,axis_value){Object.assign(this,{device,axis,axis_value})}
}

// GDSCRIPT_CLASSES
gameTypes[0]=require('./cargo').crane(gameTypes[0],vec)
module.exports={Rules,Menus,Missions,Controller,Input,PadButton,PadAxis,vec}
