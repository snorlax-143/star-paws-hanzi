const {Geometry,shapes,mul,pose}=require('../diorama')
const {min,max,floor,ceil,sqrt}=Math

// A small software path for computers with WebGL disabled. Project the same
// articulated toys into an RGBA image, with a depth buffer (the car must go
// through the arch, not in front of it). No GPU downloads or image assets.
class SoftStage extends Geometry{
  compact=true
  models=new Map()
  constructor(canvas){
    super()
    this.canvas=canvas
    this.ctx=canvas.getContext('2d')
    this.ink=document.createElement('canvas')
    this.output=new Float32Array(8192)
    this.res=760
    this.count=0
  }
  begin(...args){
    const {canvas,ctx}=this
    const ratio=this.ratio||canvas.clientHeight/(canvas.clientWidth||1)||.5625
    const w=this.res,h=Math.round(w*ratio)
    if(w!==this.w||h!==this.h){
      this.w=canvas.width=w;this.h=canvas.height=h
      this.image=ctx.createImageData(w,h)
      this.depth=new Float32Array(w*h)
    }
    super.begin(...args)
    this.image.data.fill(0)
    this.depth.fill(0)
    this.time=performance.now()
  }
  end(){
    this.ctx.putImageData(this.image,0,0)
    if(++this.count>=6&&performance.now()-this.time>54&&this.res>520){
      this.res-=120
      this.count=0
    }
  }
  label(text,x,y,z,w,h,col='183765',accent='',rx=0,ry=0,rz=0){
    const key=text+col+accent
    let img=this.signs.get(key)
    if(!img){
      const paper=this.ink
      const height=paper.height=104,width=paper.width=Math.round(104*w/h)
      const ctx=paper.getContext('2d',{willReadFrequently:true})
      ctx.textAlign='center';ctx.textBaseline='middle'
      const size=min(96,width/text.length*.972)
      ctx.font='900 '+size+'px "Microsoft YaHei","PingFang SC",sans-serif'
      for(let j=0;j<text.length;j++){
        ctx.fillStyle='#'+(text[j]===accent?'e34518':col)
        ctx.fillText(text[j],width*.5+(j-(text.length-1)/2)*size,height*.53)
      }
      img=ctx.getImageData(0,0,width,height)
      this.signs.set(key,img)
    }
    this.draw('plane',pose(x,y,z,rx,ry,rz,w*.5,h*.5,1),'ffffff',-1,img)
  }
  draw(id,m,col,gloss,stamp=null){
    let model=this.models.get(id)
    if(!model){
      const mesh=shapes[id](true)
      model={v:new Float32Array(mesh.v),i:new Uint16Array(mesh.i)}
      this.models.set(id,model)
    }
    const T=mul(this.matrix,m),p=mul(this.vp,T)
    const w=this.w,h=this.h
    const v=model.v,idx=model.i,b=this.output
    const c=parseInt(col,16),cr=c>>16,cg=c>>8&255,cb=c&255
    const kx=1/(T[0]**2+T[1]**2+T[2]**2||1),ky=1/(T[4]**2+T[5]**2+T[6]**2||1),kz=1/(T[8]**2+T[9]**2+T[10]**2||1)
    const mix=1+min(gloss,0)
    for(let n=0;n<v.length;n+=8){
      const x=v[n],y=v[n+1],z=v[n+2],q=1/(p[3]*x+p[7]*y+p[11]*z+p[15])
      b[n]=w*.5*(1+(p[0]*x+p[4]*y+p[8]*z+p[12])*q)
      b[n+1]=h*.5*(1-(p[1]*x+p[5]*y+p[9]*z+p[13])*q)
      b[n+2]=q
      const sx=v[n+3]*kx,sy=v[n+4]*ky,sz=v[n+5]*kz
      const nx=T[0]*sx+T[4]*sy+T[8]*sz,ny=T[1]*sx+T[5]*sy+T[9]*sz,nz=T[2]*sx+T[6]*sy+T[10]*sz
      const len=1/sqrt(nx*nx+ny*ny+nz*nz||1)
      const light=(-nx*.44+ny*.763+nz*.477)*len
      b[n+3]=1+mix*(-.174+min(1,light)*.225+ny*len*.104)
      b[n+4]=mix*(max(0,.81-nz*len)*21+max(0,light-.914)*222)
      b[n+5]=v[n+6];b[n+6]=v[n+7]
    }
    const data=this.image.data,dep=this.depth
    for(let n=0;n<idx.length;n+=3){
      const a=idx[n]*8,k=idx[n+2]*8,j=idx[n+1]*8
      const x=b[a],y=b[a+1],x1=b[k],y1=b[k+1],x2=b[j],y2=b[j+1]
      const ux=x1-x,uy=y1-y,vx=x2-x,vy=y2-y
      const area=ux*vy-uy*vx
      if(area<=.009)continue
      const l=max(0,ceil(min(x,x1,x2))),r=min(w-1,floor(max(x,x1,x2)))
      const top=max(0,ceil(min(y,y1,y2))),end=min(h-1,floor(max(y,y1,y2)))
      if(l>r||top>end)continue
      const du=vy/area,dv=-uy/area
      const az=b[a+2],bz=b[k+2]-az,cz=b[j+2]-az
      const al=b[a+3],bl=b[k+3]-al,cl=b[j+3]-al
      const ag=b[a+4],bg=b[k+4]-ag,cg2=b[j+4]-ag
      for(let py=top;py<=end;py++){
        let u=du*(l-x)-vx*(py-y)/area,v=dv*(l-x)+ux*(py-y)/area
        for(let px=l,at=py*w+l;px<=r;px++,at++,u+=du,v+=dv){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue
          const z=az+u*bz+v*cz
          if(z<=dep[at])continue
          const out=at*4
          if(stamp){
            const tx=b[a+5]+(b[k+5]-b[a+5])*u+(b[j+5]-b[a+5])*v
            const ty=b[a+6]+(b[k+6]-b[a+6])*u+(b[j+6]-b[a+6])*v
            const p=(floor(ty*stamp.height)*stamp.width+floor(tx*stamp.width))*4
            if(!(stamp.data[p+3]>95))continue
            data[out]=stamp.data[p];data[out+1]=stamp.data[p+1];data[out+2]=stamp.data[p+2]
          }else{
            const f=al+u*bl+v*cl,g=ag+u*bg+v*cg2
            data[out]=cr*f+g;data[out+1]=cg*f+g;data[out+2]=cb*f+g
          }
          data[out+3]=255
          dep[at]=z
        }
      }
    }
  }
}
module.exports=SoftStage
