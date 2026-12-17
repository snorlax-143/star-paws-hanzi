const palette=new Map()
class Tint {
  constructor(r,g,b,a=1){
    Object.assign(this,{r,g,b,a})
    this.css=`rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${a})`
  }
  darkened(k){return new Tint(this.r*(1-k),this.g*(1-k),this.b*(1-k),this.a)}
  lightened(k){return new Tint(this.r+(1-this.r)*k,this.g+(1-this.g)*k,this.b+(1-this.b)*k,this.a)}
}
function color(r,g,b,a){
  if(typeof r==='string'){
    let col=palette.get(r)
    if(!col){
      const bytes=r.match(/../g).map(x=>parseInt(x,16)/255)
      col=new Tint(...bytes)
      palette.set(r,col)
    }
    return g===undefined?col:color(col,g)
  }
  if(r instanceof Tint)return new Tint(r.r,r.g,r.b,g)
  return new Tint(r,g,b,a)
}
color.WHITE=color('ffffff')
color.TRANSPARENT=color('00000000')

class BrowserCanvas {
  images=new Map()
  gradients=new Map()
  read_data(name){return this.data[name]}
  image_for(name){
    if(name?.getContext)return name
    if(typeof name==='number')name='w'+(name>>6)
    if(name.endsWith('.png'))name=name.split('/').pop().slice(0,-4)
    if(!this.images.has(name)){
      const img=new Image()
      if(!ASSET[name])throw Error('Missing sprite '+name)
      img.src=ASSET[name]
      this.images.set(name,img)
    }
    return this.images.get(name)
  }
  preload(names){
    return Promise.all(names.map(n=>this.image_for(n).decode?.()))
  }
  draw_set_transform(p,angle=0,scale={x:1,y:1}){
    const cos=Math.cos(angle),sin=Math.sin(angle)
    this.ctx.setTransform(scale.x*cos,scale.x*sin,-scale.y*sin,scale.y*cos,p.x,p.y)
  }
  draw_texture_rect(img,{position:p,size:s}){
    if(img.naturalWidth)this.ctx.drawImage(img,p.x,p.y,s.x,s.y)
  }
  wallpaper(name){
    const img=this.image_for(name)
    if(img.naturalWidth)this.ctx.drawImage(img,0,0,1600,900)
    else{this.ctx.fillStyle='#091e50';this.ctx.fillRect(0,0,1600,900)}
  }
  art(name,p,w,h=0,angle=0,tint=this.WHITE,flip=false){
    const img=this.image_for(name)
    const iw=img.naturalWidth??img.width,ih=img.naturalHeight??img.height
    if(!iw||w<=0)return
    const c=this.ctx
    const tile=typeof name==='number'
    const sw=tile?iw/8:iw
    const sh=tile?sw:ih
    const f=Math.min(w/sw,(h||w)/sh)
    c.save()
    c.translate(p.x,p.y)
    if(angle)c.rotate(angle)
    if(flip)c.scale(-1,1)
    if(tint!==this.WHITE){
      c.globalAlpha=tint.a
      if(tint.r!==1||tint.g!==1||tint.b!==1)c.filter=`brightness(${(tint.r+tint.g+tint.b)/3})`
    }
    const sx=tile?name%8*sw:0,sy=tile?((name>>3)%8)*sh:0
    c.drawImage(img,sx,sy,sw,sh,-sw*f/2,-sh*f/2,sw*f,sh*f)
    c.restore()
  }
  text(value,p,size,col=this.WHITE,max=0,face=0,outline=0,edge=this.NIGHT){
    const c=this.ctx,s=String(value)
    const fonts=['bold |"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif','500 |"KaiTi","STKaiti","Kaiti SC","Microsoft YaHei",serif','bold |"Segoe UI","Microsoft YaHei",sans-serif']
    let px=Math.floor(size)
    const font=()=>fonts[face].replace('|',px+'px ')
    c.font=font()
    if(max>0){
      const w=c.measureText(s).width
      if(w>max){px=Math.max(10,Math.floor(px*max/w));c.font=font()}
    }
    c.textAlign='center'
    c.textBaseline='middle'
    const x=Math.round(p.x),y=Math.round(p.y+px*.034)
    if(outline){
      c.lineWidth=outline*1.12
      c.strokeStyle=edge.css
      c.lineJoin='round'
      c.strokeText(s,x,y)
    }
    c.fillStyle=col.css
    c.fillText(s,x,y)
  }
  panel({position:p,size:s},col,r=22,b=0,edge=this.WHITE){
    const c=this.ctx
    const inset=Math.min(b/2,s.x/2,s.y/2)
    c.beginPath()
    c.roundRect(p.x+inset,p.y+inset,s.x-2*inset,s.y-2*inset,Math.max(0,r-inset))
    if(col.a){c.fillStyle=col.css;c.fill()}
    if(b){c.lineWidth=b;c.strokeStyle=edge.css;c.stroke()}
  }
  circle(p,r,col){
    if(r<=0)return
    const c=this.ctx
    c.fillStyle=col.css;c.beginPath();c.arc(p.x,p.y,r,0,2*Math.PI);c.fill()
  }
  ellipse(p,w,h,col){
    const c=this.ctx
    c.fillStyle=col.css;c.beginPath();c.ellipse(p.x,p.y,w/2,h/2,0,0,2*Math.PI);c.fill()
  }
  halo(p,r,col){
    if(r<=0)return
    const c=this.ctx
    const key=col.r+','+col.g+','+col.b
    let glow=this.gradients.get(key)
    if(!glow){
      const temp=document.createElement('canvas')
      temp.width=temp.height=192
      const g=temp.getContext('2d'),grad=g.createRadialGradient(96,96,0,96,96,96)
      grad.addColorStop(0,color(col,.66).css);grad.addColorStop(1,color(col,0).css)
      g.fillStyle=grad;g.fillRect(0,0,192,192)
      glow=temp
      this.gradients.set(key,glow)
    }
    c.globalAlpha=col.a
    c.drawImage(glow,p.x-r,p.y-r,2*r,2*r)
    c.globalAlpha=1
  }
  draw_arc(p,r,start,end,steps,col,width){
    const c=this.ctx
    c.beginPath();c.arc(p.x,p.y,r,start,end)
    c.strokeStyle=col.css;c.lineWidth=width;c.stroke()
  }
  draw_rect({position:p,size:s},col){
    this.ctx.fillStyle=col.css;this.ctx.fillRect(p.x,p.y,s.x,s.y)
  }
  seg(a,b,col,w=3){
    const c=this.ctx
    if(w<=0)return
    c.lineWidth=w;c.strokeStyle=col.css;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
  }
  draw_dashed_line(a,b,col,w,dash){
    this.ctx.setLineDash([dash,dash]);this.seg(a,b,col,w);this.ctx.setLineDash([])
  }
  draw_polyline(list,col,w){
    const c=this.ctx
    c.beginPath()
    for(const v of list)c.lineTo(v.x,v.y)
    if(w){c.lineWidth=w;c.strokeStyle=col.css;c.stroke()}
    else{c.fillStyle=col.css;c.fill()}
  }
  draw_colored_polygon(points,col){this.draw_polyline(points,col)}
}
module.exports={BrowserCanvas,color}
