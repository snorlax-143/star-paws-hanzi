// All speech, including explanations and writing tips, is recorded locally.
const gain=db=>10**(db/20)
class AudioBank {
  files=new Map()
  clips=new Map()
  epoch=0
  effects=[]
  async bytes(name){
    if(!this.files.has(name)){
      const p=AUDIO?Promise.resolve(Uint8Array.from(atob(AUDIO[name]),c=>c.charCodeAt(0))):
        fetch('sound/'+name+'?v='+VOICE_VERSION).then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(b=>new Uint8Array(b))
      this.files.set(name,p)
      p.catch(()=>this.files.delete(name))
    }
    return this.files.get(name)
  }
  async encoded(id){
    if(id.endsWith('.ogg'))return (await this.bytes(id)).slice().buffer
    const [file,start,size]=RECORDINGS[id]
    return (await this.bytes(file)).slice(start,start+size).buffer
  }
  async clip(id){
    if(!this.clips.has(id)){
      if(this.clips.size>72){
        const oldest=[...this.clips.keys()].find(key=>!key.startsWith('fx/')&&!key.endsWith('.ogg'))
        if(oldest)this.clips.delete(oldest)
      }
      const p=this.encoded(id).then(data=>this.ctx.decodeAudioData(data))
      this.clips.set(id,p)
      p.catch(()=>this.clips.delete(id))
    }
    return this.clips.get(id)
  }
  init(){
    if(!this.ctx&&window.AudioContext){
      this.ctx=new AudioContext()
      this.musicGain=this.ctx.createGain()
      this.musicGain.gain.value=gain(-16)
      this.musicGain.connect(this.ctx.destination)
      this.bytes('effects.bin').catch(()=>{})
      this.music(this.track)
    }
    if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{})
  }
  async music(track){
    this.track=track
    if(!this.ctx||this.current===track)return
    this.current=track
    this.loop?.stop();this.loop=null
    if(!track)return
    try{
      const data=await this.clip(track+'.ogg')
      if(this.current!==track||this.loop)return
      const loop=this.ctx.createBufferSource()
      loop.buffer=data
      loop.loop=true
      loop.connect(this.musicGain)
      this.loop=loop
      loop.start()
    }catch{this.current=null}
  }
  source(buffer,rate,db){
    const src=this.ctx.createBufferSource(),node=this.ctx.createGain()
    src.buffer=buffer
    src.playbackRate.value=rate
    node.gain.value=gain(db)
    src.connect(node).connect(this.ctx.destination)
    src.start()
    return src
  }
  async fx(name,rate,db){
    if(!this.ctx)return
    const t=performance.now()
    try{
      const data=await this.clip('fx/'+name)
      if(performance.now()-t>500)return
      if(this.effects.length>=12)this.effects.shift().stop()
      this.effects.push(this.source(data,rate,db))
    }catch{}
  }
  stop(){
    this.epoch++
    clearTimeout(this.timer)
    this.pending=null
    this.voice?.stop()
    this.voice=null
    this.voiceId=null
    if(this.ctx)this.musicGain.gain.setTargetAtTime(gain(-15),this.ctx.currentTime,.08)
  }
  // A swipe can collect several things during a single syllable. Finish the
  // current count and replace any waiting count with the newest one.
  count(id,delay=.081){
    if(this.voiceId?.startsWith('act/n')&&this.pending)this.pending=[id]
    else this.queue([id],delay)
  }
  queue(items,delay=0,onCue){
    this.stop()
    if(!this.ctx)return
    this.pending=items.slice()
    const token=this.epoch
    const next=async()=>{
      if(token!==this.epoch)return
      const item=this.pending.shift()
      if(!item){this.stop();onCue?.('',0);return}
      const more=()=>{
        if(token===this.epoch)this.timer=setTimeout(next,160)
      }
      try{
        const data=await this.clip(String(item))
        if(token!==this.epoch)return
        this.musicGain.gain.setTargetAtTime(gain(-23),this.ctx.currentTime,.08)
        const id=String(item)
        const rate=/^j\d|^act\/(boing|chuckle|got|hey|peek|yip)/.test(id)?1.095:1
        this.voiceId=id
        this.voice=this.source(data,rate,-1.5)
        this.voice.onended=more
        onCue?.(id,data.duration/rate)
      }catch{
        if(token===this.epoch)this.unavailable?.(item)
        more()
      }
    }
    this.timer=setTimeout(next,delay*1000)
  }
}
module.exports=AudioBank
