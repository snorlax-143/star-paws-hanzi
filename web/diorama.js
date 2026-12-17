// Small WebGL2 toy renderer. One instanced draw per shape, shared across all
// lessons. The models are solid, posed meshes. Only signs and printed examples
// use textures. Y is up and +Z points towards the audience.
const TAU=Math.PI*2
const {sin,cos,sqrt,min,max,abs}=Math
const clamp=x=>max(0,min(1,x))
const lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>(t=clamp(t),t*t*(3-2*t))
const ramp=(a,b,t)=>ease((t-a)/(b-a))
const pulse=(a,b,t)=>sin(Math.PI*clamp((t-a)/(b-a)))
const arc=t=>(t=clamp(t),4*t*(1-t))
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=v=>{const inv=1/(Math.sqrt(dot(v,v))||1);return [v[0]*inv,v[1]*inv,v[2]*inv]}
const zero=[0,0,0],up=[0,1,0]
function pose(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,sy=s,sz=s){
  const a=sin(rx),b=cos(rx),c=sin(ry),d=cos(ry),e=sin(rz),f=cos(rz)
  return [(d*f+c*a*e)*s,b*e*s,(d*a*e-c*f)*s,0,
    (c*a*f-d*e)*sy,b*f*sy,(d*a*f+c*e)*sy,0,c*b*sz,-a*sz,d*b*sz,0,x,y,z,1]
}
function mul(a,b){
  const r=new Array(16)
  for(let i=0;i<16;i+=4){
    const x=b[i],y=b[i+1],z=b[i+2],w=b[i+3]
    for(let j=0;j<4;j++)r[i+j]=a[j]*x+a[4+j]*y+a[8+j]*z+a[12+j]*w
  }
  return r
}
function apply(a,x,y,z){
  const r=[]
  for(let j=0;j<4;j++)r[j]=a[j]*x+a[4+j]*y+a[8+j]*z+a[12+j]
  return r
}
function look(eye,at){
  const z=unit(sub(eye,at)),x=unit(cross(up,z)),y=cross(z,x)
  return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(eye,x),-dot(eye,y),-dot(eye,z),1]
}
function perspective(distance,height,aspect){
  const f=distance*2/height,n=1,b=65
  return [f/aspect,0,0,0,0,f,0,0,0,0,(b+n)/(n-b),-1,0,0,2*b*n/(n-b),0]
}
const colors=new Map()
function rgb(code){
  if(!colors.has(code)){
    const n=Number.parseInt(code,16)
    colors.set(code,[(n>>>16)/255,(n>>8&255)/255,(n&255)/255])
  }
  return colors.get(code)
}

// Parametric surfaces share their tangents across rounded corners.
function grid(uCount,vCount,point,norm,geom={v:[],i:[]}){
  const first=geom.v.length/8
  for(let j=0;j<=vCount;j++)for(let i=0;i<=uCount;i++){
    const u=i/uCount,v=j/vCount
    const p=point(u,v)
    let n
    if(norm)n=norm(u,v)
    else{
      const a=clamp(u*.9998+.0001),b=clamp(v*.9998+.0001),h=.00005
      n=unit(cross(sub(point(a+h,b),point(a-h,b)),sub(point(a,b+h),point(a,b-h))))
    }
    geom.v.push(...p,...n,u,1-v)
    if(i&&j){
      const ll=first+(j-1)*(uCount+1)+i-1,ul=ll+uCount+1
      geom.i.push(ll,ll+1,ul,ul,ll+1,ul+1)
    }
  }
  return geom
}
function lathe(profile,count=24){
  const f=(u,v)=>{
    const w=clamp(v)*(profile.length-1),i=min(profile.length-2,Math.floor(w))
    const [r,y]=profile[i],[r1,y1]=profile[i+1],s=lerp(r,r1,w-i)
    return [sin(u*TAU)*s,lerp(y,y1,w-i),cos(u*TAU)*s]
  }
  return grid(count,profile.length-1,f,(u,v)=>{
    const d=sub(f(0,v+.0001),f(0,v-.0001))
    return unit([sin(u*TAU)*d[1],-d[2],cos(u*TAU)*d[1]])
  })
}
function rounded(r){
  const geom={v:[],i:[]},a=1-r
  const side=[-1,-a-r*.63,-a-r*.27,-a,a,a+r*.27,a+r*.63,1]
  for(let k=0;k<3;k++)for(const s of [-1,1]){
    const at=(u,v,n)=>{
      const raw=[]
      raw[k]=s
      raw[(k+1)%3]=side[Math.round(7*u)]*s
      raw[(k+2)%3]=side[Math.round(7*v)]
      const core=raw.map(x=>min(a,max(-a,x)))
      const d=unit(sub(raw,core))
      return n?d:core.map((c,i)=>c+r*d[i])
    }
    grid(7,7,(u,v)=>at(u,v,false),(u,v)=>at(u,v,true),geom)
  }
  return geom
}
function badge(sides,outline){
  // The outline is counterclockwise from the right. The face is convex in Z
  // even at the indentations of a star or a heart.
  const profile=[[.001,-1],[.67,-.97],[.84,-.85],[.95,-.54],[1,0],[.95,.54],[.84,.85],[.67,.97],[.001,1]]
  const g={v:[],i:[]}
  for(let j=0;j<profile.length;j++)for(let i=0;i<=sides;i++){
    const q=i/sides,[x,y]=outline(q),[r,z]=profile[j]
    const [x0,y0]=outline(q-1/sides),[x1,y1]=outline(q+1/sides)
    const a=profile[max(0,j-1)],b=profile[min(j+1,profile.length-1)]
    const n=unit(cross([x1-x0,y1-y0,0],[x*(b[0]-a[0]),y*(b[0]-a[0]),b[1]-a[1]]))
    g.v.push(r*x,r*y,z,...n,x*.5+.5,.5-y*.5)
    if(i&&j){
      const c=j*(sides+1)+i,d=c-sides-1
      g.i.push(d-1,d,c-1,c-1,d,c)
    }
  }
  return g
}
const ball=(u,v)=>[sin(u*TAU)*sin(v*Math.PI),-cos(v*Math.PI),cos(u*TAU)*sin(v*Math.PI)]
function heart(t){
  const a=-t*TAU
  return [sin(a)**3,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2)/16]
}
function halfHeart(side){
  const mesh=badge(48,t=>{
    const u=((t+1)%1)*1.5
    const [x,y]=heart((min(1,u)+(side>0?1:0))*.5)
    return [x-.389*side,u<=1?y:lerp(y,heart(side>0?.5:0)[1],2*(u-1))]
  })
  for(let i=0;i<mesh.v.length;i+=8)mesh.v[i]+=.389*side
  return mesh
}
const shapes={
  large:compact=>grid(compact?26:48,compact?18:32,ball,ball),
  ball:compact=>grid(compact?16:28,compact?11:18,ball,ball),
  bead:compact=>grid(compact?10:14,compact?7:9,ball,ball),
  block:()=>rounded(.29),pillow:()=>rounded(.57),tile:()=>rounded(.11),
  drum:()=>lathe([[0,-1],[.86,-1],[.96,-.96],[1,-.82],[1,.82],[.96,.96],[.86,1],[0,1]],32),
  stick:()=>lathe([[0,-1],[.96,-1],[1,-.97],[1,.97],[.96,1],[0,1]],12),
  cone:()=>lathe([[0,-1],[.88,-1],[.98,-.94],[1,-.82],[.29,.69],[.15,.91],[0,1]]),
  pot:()=>lathe([[0,-1],[.65,-1],[.72,-.93],[.92,.58],[1,.62],[1,.92],[.97,1],[.84,1],[.83,.8],[0,.8]]),
  drop:()=>lathe([[0,-1],[.32,-.96],[.6,-.86],[.84,-.68],[.98,-.46],[1,-.21],[.92,.03],[.75,.23],[.38,.57],[.12,.88],[0,1]],32),
  pear:()=>lathe([[0,-1],[.4,-.95],[.78,-.83],[.96,-.58],[1,-.28],[.94,.06],[.71,.46],[.48,.8],[.26,.96],[0,1]]),
  ring:()=>grid(32,10,(u,v)=>{const r=.8+.2*cos(v*TAU);return [sin(u*TAU)*r,.2*sin(v*TAU),cos(u*TAU)*r]}),
  hoop:()=>grid(36,8,(u,v)=>{const r=.937+.063*cos(v*TAU);return [sin(u*TAU)*r,.063*sin(v*TAU),cos(u*TAU)*r]}),
  star:()=>badge(60,t=>{
    const p=t*TAU+Math.PI*.5,n=cos(5*t*TAU),r=.73+.17*n+.084*n*n+.023*n**3
    return [cos(p)*r,sin(p)*r]
  }),
  heart:()=>badge(48,heart),
  heartL:()=>halfHeart(-1),heartR:()=>halfHeart(1),
  leaf:()=>badge(28,t=>[cos(TAU*t),sin(TAU*t)*(1-.55*Math.abs(cos(TAU*t)))]),
  plane:()=>grid(1,1,(u,v)=>[2*u-1,2*v-1,0],()=>[0,0,1])
}

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in mat4 model;
layout(location=7) in vec4 tint;
layout(location=8) in vec4 region;
out vec3 surface,world;
out vec4 ink;
out vec3 tex;
uniform mat4 vp;
void main(){
  vec4 w=model*vec4(pos,1.);
  gl_Position=vp*w;
  world=w.xyz;
  mat3 m=mat3(model);
  // Cofactors keep the lighting correct under non-uniform scale.
  surface=normalize(mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]))*normal);
  ink=tint;
  tex=vec3(region.xy+region.zw*uv,region.z);
}`
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 surface,world;
in vec4 ink;
in vec3 tex;
uniform mat4 lightVP;
uniform vec3 eye;
uniform sampler2DShadow shadows;
uniform sampler2D atlas;
uniform float shadeSize;
out vec4 frag;
const vec3 sun=vec3(-.4575,.7625,.4575);
float coverage(vec3 point,float bias){
  vec3 p=(lightVP*vec4(point,1.)).xyz*.5+.5;
  if(min(p.x,p.y)<.002||max(p.x,p.y)>.998)return 1.;
  vec2 o=vec2(.46,1.12)*shadeSize;
  p.z-=bias;
  return .25*(texture(shadows,p+vec3(o,0.))+texture(shadows,p-vec3(o,0.))+
        texture(shadows,p+vec3(-o.y,o.x,0.))+texture(shadows,p+vec3(o.y,-o.x,0.)));
}
void main(){
  vec3 color=ink.rgb;
  if(tex.z>0.){
    vec4 pixel=texture(atlas,tex.xy);
    if(pixel.a<.24)discard;
    color*=pixel.rgb;
    if(ink.a<0.){frag=vec4(color,1.);return;}
  }
  vec3 n=normalize(surface);
  vec3 v=normalize(eye-world);
  float d=dot(n,sun);
  float light=coverage(world+n*.013,.00045+.00085*(1.-max(0.,d)));
  float gloss=clamp(ink.a,0.,1.);
  float shine=pow(max(0.,dot(n,normalize(v+sun))),mix(12.,58.,gloss));
  float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
  vec3 ambient=mix(vec3(.75,.60,.63),vec3(.83,.91,1.01),n.y*.5+.5);
  float diffuse=clamp(.15+.88*d,0.,1.);
  vec3 lit=color*(.90*ambient+vec3(.37,.325,.255)*diffuse*mix(.11,1.,light));
  lit*=mix(.87,1.,light);
  lit+=vec3(1.,.99,.88)*shine*(.065+.38*gloss)*light;
  lit+=rim*(.16+.45*gloss)*vec3(.77,.92,1.)*clamp(.65+.48*n.y,.2,1.);
  lit+=pow(max(0.,dot(n,normalize(v+vec3(.65,.85,-.7)))),20.)*.13*vec3(.77,.94,1.);
  lit*=.85+.15*smoothstep(-.02,.42,world.y);
  if(ink.a<0.)lit=mix(lit,color,-ink.a);
  float haze=smoothstep(4.0,16.,-world.z);
  frag=vec4(mix(lit,vec3(.76,.89,1.),.22*haze),1.);
}`
const depth=`#version 300 es
precision highp float;
void main(){}`
function program(gl,vs,fs){
  const p=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(kind)
    gl.shaderSource(s,src)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s)
    gl.deleteShader(s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
}
// Give the course's existing illustrations a rounded, solid relief. A two-pass
// distance field puts a bevel on every silhouette (including holes). Both faces
// share a seam and the resulting geometry casts a real shadow on the stage.
function relief(ctx,id,img,n){
  const w=img.naturalWidth/8
  ctx.clearRect(0,0,w,w)
  ctx.drawImage(img,id%8*w,(id>>3)%8*w,w,w,0,0,w,w)
  const pixels=ctx.getImageData(0,0,w,w)
  const field=new Float32Array(n*n)
  const at=(x,y)=>pixels.data[4*(Math.round(y*(w-1)/(n-1))*w+Math.round(x*(w-1)/(n-1)))+3]
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
    const k=i+j*n
    if(at(i,j)>70)field[k]=min(field[k-1]+1,field[k-n]+1,field[k-n-1]+1.414,field[k-n+1]+1.414)
  }
  for(let k=n*n-n-2;k>n;k--)field[k]=min(field[k],field[k+1]+1,field[k+n]+1,field[k+n+1]+1.414,field[k+n-1]+1.414)
  const d=new Float32Array(field.length)
  for(let i=0;i<d.length;i++)d[i]=.068*sqrt(field[i])
  const soft=new Float32Array(d.length)
  for(let pass=0;pass<9;pass++){
    for(let i=n;i<d.length-n;i++)if(field[i])soft[i]=(d[i]*2+d[i+1]+d[i-1]+d[i+n]+d[i-n])/6
    d.set(soft)
  }
  const mesh={v:[],i:[]}
  for(const face of [1,-1]){
    const offset=mesh.v.length/8
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const k=i+j*n,u=i/(n-1),v=j/(n-1)
      const dx=((d[k-1]||0)-(d[k+1]||0))*n/4,dy=((d[k+n]||0)-(d[k-n]||0))*n/4
      mesh.v.push(2*u-1,1-2*v,face*d[k],...unit([dx,dy,face]),u,v)
      if(!i||!j||!(d[k]||d[k-n]||d[k-1]||d[k-n-1]))continue
      const p=k+offset
      if(face>0)mesh.i.push(p-n-1,p-1,p,p,p-n,p-n-1)
      else mesh.i.push(p-n-1,p-n,p,p,p-1,p-n-1)
    }
  }
  return {pixels,mesh,w}
}
const identity=pose(),blank=[0,0,0,0],halfPi=Math.PI*.5
class ShapeBatch {
  count=0
  values=new Float32Array(24*32)
  constructor(gl,mesh){
    this.gl=gl
    this.size=mesh.i.length
    this.vao=gl.createVertexArray()
    gl.bindVertexArray(this.vao)
    function buffer(which,data){
      const b=gl.createBuffer()
      gl.bindBuffer(which,b)
      if(data)gl.bufferData(which,data,gl.STATIC_DRAW)
      return b
    }
    this.elements=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh.i))
    this.vertices=buffer(gl.ARRAY_BUFFER,new Float32Array(mesh.v))
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)
    }
    this.instances=buffer(gl.ARRAY_BUFFER)
    for(let i=0;i<6;i++){
      gl.enableVertexAttribArray(i+3)
      gl.vertexAttribPointer(i+3,4,gl.FLOAT,false,96,i*16)
      gl.vertexAttribDivisor(i+3,1)
    }
    gl.bindVertexArray(null)
  }
  replace(mesh){
    const gl=this.gl
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.elements)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh.i),gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,this.vertices)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW)
    this.size=mesh.i.length
    gl.bindVertexArray(null)
  }
  add(m,col,gloss,texture=blank){
    let v=this.values,k=this.count++*24
    if(k+24>v.length){
      const old=v
      v=this.values=new Float32Array(v.length*2)
      v.set(old)
    }
    v.set(m,k);v.set(rgb(col),k+16);v[k+19]=gloss;v.set(texture,k+20)
  }
  draw(upload){
    if(!this.count)return
    const gl=this.gl
    if(upload){
      gl.bindBuffer(gl.ARRAY_BUFFER,this.instances)
      gl.bufferData(gl.ARRAY_BUFFER,this.values.subarray(0,this.count*24),gl.DYNAMIC_DRAW)
    }
    gl.bindVertexArray(this.vao)
    gl.drawElementsInstanced(gl.TRIANGLES,this.size,gl.UNSIGNED_SHORT,0,this.count)
  }
}
class Geometry {
  shapes=new Map()
  signs=new Map()
  matrix=identity
  begin(height=5.45,focus=2,yaw=.035,pitch=.152){
    const {width,height:h}=this.canvas,aspect=width/h
    for(const shape of this.shapes.values())shape.count=0
    if(this.signs.size>42)this.signs.clear()
    this.matrix=identity
    const dist=16
    this.eye=[sin(yaw)*cos(pitch)*dist,focus+sin(pitch)*dist,cos(yaw)*cos(pitch)*dist]
    this.vp=mul(perspective(dist,max(height,9.25/aspect),aspect),look(this.eye,[0,focus,0]))
  }
  project(x,y,z){
    const [u,v,,w]=apply(this.vp,...apply(this.matrix,x,y,z))
    return [(u/w+1)*.5,(1-v/w)*.5]
  }
  group(x,y,z,rx,ry,rz,scale,fn,sy=scale,sz=scale){
    const saved=this.matrix
    this.matrix=mul(saved,pose(x,y,z,rx,ry,rz,scale,sy,sz))
    fn()
    this.matrix=saved
  }
  mesh(id,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,g=.19){
    if(w<=0||h<=0||d<=0)return
    this.draw(id,pose(x,y,z,rx,ry,rz,w,h,d),c,g)
  }
  ball(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,g=.19){
    this.mesh(w+h+d<.5?'bead':w+h+d>2.4?'large':'ball',c,x,y,z,w,h,d,rx,ry,rz,g)
  }
  box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,g=.2,id='block'){
    this.mesh(id,c,x,y,z,w*.5,h*.5,d*.5,rx,ry,rz,g)
  }
  rod(c,a,b,r,g=.17,caps=true){
    const diff=sub(b,a),length=sqrt(dot(diff,diff))
    if(length<.0001||r<=0)return
    const y=unit(diff),x=unit(cross(y,abs(y[2])>.95?up:[0,0,1])),z=cross(x,y)
    const m=[x[0]*r,x[1]*r,x[2]*r,0,diff[0]/2,diff[1]/2,diff[2]/2,0,z[0]*r,z[1]*r,z[2]*r,0,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1]
    this.draw('stick',m,c,g)
    if(caps){
      this.mesh('bead',c,...a,r,r,r,0,0,0,g)
      this.mesh('bead',c,...b,r,r,r,0,0,0,g)
    }
  }
  rope(c,points,r){
    for(let i=1;i<points.length;i++)this.rod(c,points[i-1],points[i],r,.16,false)
    for(const a of points)this.mesh('bead',c,...a,r)
  }
  drum(c,x,y,z,r,h,rx=0,ry=0,rz=0,g=.24){
    this.mesh('drum',c,x,y,z,r,h*.5,r,rx,ry,rz,g)
  }
}
class ToyStage extends Geometry {
  constructor(canvas){
    super()
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(!gl)throw Error('WebGL 2 unavailable')
    this.canvas=canvas
    this.gl=gl
    this.dim=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=12000?1536:768
    this.lighting=program(gl,vertex,fragment)
    this.shadow=program(gl,vertex,depth)
    this.lightVP=mul([1/6.6,0,0,0,0,1/6.6,0,0,0,0,-2/36,0,0,0,-1,1],look([-9,16,9],[0,1,0]))
    gl.useProgram(this.shadow)
    gl.uniformMatrix4fv(gl.getUniformLocation(this.shadow,'vp'),false,this.lightVP)
    this.uVP=gl.getUniformLocation(this.lighting,'vp')
    this.uEye=gl.getUniformLocation(this.lighting,'eye')
    gl.useProgram(this.lighting)
    const loc=name=>gl.getUniformLocation(this.lighting,name)
    gl.uniformMatrix4fv(loc('lightVP'),false,this.lightVP)
    gl.uniform1i(loc('shadows'),0);gl.uniform1i(loc('atlas'),1)
    gl.uniform1f(loc('shadeSize'),1/this.dim)
    function texture(unit){
      gl.activeTexture(gl.TEXTURE0+unit)
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
        [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D,k,v)
      return gl.getParameter(gl.TEXTURE_BINDING_2D)
    }
    const tex=this.depthMap=texture(0)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,this.dim,this.dim,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
    this.target=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0)
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow map unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    texture(1)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2048,2048,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    this.brush=document.createElement('canvas')
    this.brush.width=512;this.brush.height=192
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
    gl.clearColor(0,0,0,0)
  }
  // Called once if sustained frame times are too high. Reduce the number of
  // pixels and triangles without changing the camera, labels or hit areas.
  simplify(){
    const gl=this.gl
    this.compact=true
    this.canvas.width=608
    this.dim=512
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,this.depthMap)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,this.dim,this.dim,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    gl.activeTexture(gl.TEXTURE1)
    gl.useProgram(this.lighting)
    gl.uniform1f(gl.getUniformLocation(this.lighting,'shadeSize'),1/this.dim)
    for(const id of ['large','ball','bead'])this.shapes.get(id)?.replace(shapes[id](true))
    this.souvenirId=null
  }
  end(){
    const {gl}=this
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.target)
    gl.viewport(0,0,this.dim,this.dim)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(this.shadow)
    for(const [id,shape] of this.shapes)if(id!=='plane')shape.draw(true)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.viewport(0,0,this.canvas.width,this.canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.useProgram(this.lighting)
    gl.uniformMatrix4fv(this.uVP,false,this.vp)
    gl.uniform3fv(this.uEye,this.eye)
    for(const [id,shape] of this.shapes)shape.draw(id==='plane')
    gl.bindVertexArray(null)
  }
  draw(id,m,c,g=.19,region){
    let batch=this.shapes.get(id)
    if(!batch)this.shapes.set(id,batch=new ShapeBatch(this.gl,shapes[id](this.compact)))
    batch.add(mul(this.matrix,m),c,g,region)
  }
  souvenir({img,id},x,y,z,s,rx=0,ry=0,rz=0){
    // The WebP header can set naturalWidth before the tile has pixels. A
    // premature read would cache an empty model for the rest of this lesson.
    if(!img?.complete||!img.naturalWidth)return false
    const {gl}=this
    if(id!==this.souvenirId){
      const ctx=this.brush.getContext('2d',{willReadFrequently:true})
      const {pixels,mesh,w}=relief(ctx,id,img,this.compact?77:112)
      if(!mesh.i.length)return false
      let batch=this.shapes.get('souvenir')
      if(batch)batch.replace(mesh)
      else this.shapes.set('souvenir',new ShapeBatch(gl,mesh))
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,1792,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      this.souvenirUV=[.5/2048,1792.5/2048,(w-1)/2048,(w-1)/2048]
      this.souvenirId=id
    }
    this.draw('souvenir',pose(x,y,z,rx,ry,rz,s,s,s),'ffffff',.13,this.souvenirUV)
    return true
  }
  label(text,x,y,z,w,h,col='183765',accent='',rx=0,ry=0,rz=0){
    if(!text)return
    const key=text+'|'+col+'|'+accent+'|'+Math.round(w/h*20)
    if(!this.signs.has(key)){
      const {gl,brush}=this,ctx=brush.getContext('2d',{willReadFrequently:true})
      const height=128,width=min(512,Math.round(height*w/h))
      const i=this.signs.size,l=(i%4)*512,t=(i>>2)*128
      ctx.clearRect(0,0,512,height)
      ctx.textAlign='center';ctx.textBaseline='middle'
      const size=min(height*.91,width/text.length*.97)
      ctx.font='900 '+size+'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
      for(let n=0;n<text.length;n++){
        ctx.fillStyle='#'+(text[n]===accent?'e34518':col)
        const px=width/2+(n-(text.length-1)/2)*size
        ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=size*.011
        ctx.strokeText(text[n],px,height*.53)
        ctx.fillText(text[n],px,height*.53)
      }
      gl.texSubImage2D(gl.TEXTURE_2D,0,l,t,gl.RGBA,gl.UNSIGNED_BYTE,ctx.getImageData(0,0,width,height))
      this.signs.set(key,[(l+1)/2048,(t+1)/2048,(width-2)/2048,(height-2)/2048])
    }
    this.draw('plane',pose(x,y,z,rx,ry,rz,w/2,h/2,1),'ffffff',-1,this.signs.get(key))
  }
}
module.exports={ToyStage,Geometry,shapes,mul,pose,apply,TAU,halfPi,lerp,clamp,ramp,pulse,arc,ease}
