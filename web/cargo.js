// Keep the desktop rules, collisions and controls. The HTML crane carries
// illustrated consignments in the story lessons, with the target in its word.
const {color}=require('./canvas')
const {items}=require('./stories')
const {sin,cos,PI,min}=Math
const night=color('182c55'),paper=color('fff6db'),warm=color('dd461b')
const paints=['e06e25','297dd9','1eaa92'].map(c=>color(c))
function print(g,d,p,w,h,P){
  const size=min(h,Math.floor(w/d.word.length))
  for(let k=0;k<d.word.length;k++){
    const accent=d.word[k]===d.hanzi
    g.text(d.word[k],P(p.x+(k-(d.word.length-1)/2)*size,p.y),size,accent?warm:night,size,1,1,accent?warm:night)
  }
}
function crane(Mine,P){
  return class extends Mine{
    goal_text(){
      return items[this.g.card().hanzi]?'运到啦！　'+this.g.card().word:super.goal_text()
    }
    hint(){
      return items[this.g.card().hanzi]?'点货箱，或等吊爪对准了按空格':super.hint()
    }
    rock(i,p,size,glow){
      const g=this.g
      if(!items[g.card().hanzi])return super.rock(i,p,size,glow)
      const d=g.game_order[i],s=size/210,c=paints[this.rock_type[i]]
      const at=(x,y)=>P(p.x+x*s,p.y+y*s)
      g.circle(at(0,-88),23,night)
      g.circle(at(0,-88),16,g.GOLD)
      g.circle(at(0,-88),9,night)
      g.pill(at(0,5),208*s,181*s,night,20)
      g.pill(p,201*s,175*s,c,18,4,glow?g.GOLD:g.WHITE)
      g.pill(at(0,-1),179*s,151*s,c.darkened(.28),13)
      for(const a of [-1,1])for(const b of [-1,1])g.circle(at(93*a,76*b),4,g.WHITE)
      if(g.cue){
        g.pill(at(0,-31),165*s,83*s,paper,9)
        g.art(d.image,at(0,-31),149*s,82*s)
        g.pill(at(0,47),193*s,70*s,paper,13,3,night)
        print(g,d,at(0,47),177*s,57*s,P)
      }else{
        // On listening rounds don't give the answer away with a duplicate
        // picture. The stamp and its cargo are revealed after recognition.
        g.pill(p,163*s,142*s,paper,13)
        g.text(d.hanzi,p,108*s,night,140*s,1)
      }
    }
  }
}
function reward(g,P){
  const a=g.delivery
  if(!a||a.at>g.clock||g.current!==a.current||g.mode!==a.mode)return
  const {card:d,mode,p,duration}=a,t=(g.clock-a.at)/duration
  if(t>=1)return
  const u=t*t*(3-2*t),hop=sin(PI*t)
  if(mode===0){
    // Follow the hook back to the truck. The box opens on arrival.
    const x=p.x+(475-p.x)*u,y=p.y-(p.y-151)*u-69*hop
    g.halo(P(x,y),116*hop,g.GOLD)
    g.art(d.image,P(x,y),129*hop+44,146,-.247*hop)
    return
  }
  if(g.opts.calm)return
  // Rescue, flight, racing and battle all pay off with the word's object.
  // Anchor it to the rescued pet, the ship trail, the car or the point of impact.
  let x=p.x,y=p.y,w=121
  if(mode===2){
    x=p.x+(728-p.x)*u
    y=p.y+(479-p.y)*u-139*hop
  }else if(mode===3){
    x+=196*hop
    y-=197*hop
    w=156
  }else if(mode===4){
    x=148+107*hop
    y+=cos(PI*t)*26
  }else if(mode===5){
    x+=(800-x)*u
    y+=157*hop
  }else return
  const q=P(x,y),z=w*hop
  g.halo(q,z*.959,g.GOLD)
  g.art(d.image,q,z,z,.109*sin(t*PI*2))
  if(t>.17&&t<.9){
    const center=P(x,y+z*.54+19)
    g.pill(center,172,55,paper,24,4,night)
    print(g,d,center,151,39,P)
  }
}
module.exports={crane,reward}
