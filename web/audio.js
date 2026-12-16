// Music, effects and narration all use the original game recordings.
const gain=db=>10**(db/20)
class AudioBank {
  files=new Map()
  clips=new Map()
  epoch=0
  effects=[]
  async bytes(name){
    if(!this.files.has(name)){
      const p=AUDIO?Promise.resolve(Uint8Array.from(atob(AUDIO[name]),c=>c.charCodeAt(0))):
        fetch('sound/'+name).then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(b=>new Uint8Array(b))
      this.files.set(name,p)
      p.catch(()=>this.files.delete(name))
    }
    return this.files.get(name)
  }
  async encoded(id){
    if(id.endsWith('.ogg'))return (await this.bytes(id)).slice().buffer
    const [file,start,size]=RECORDINGS[id]
    const [source,fx]=await Promise.all([this.bytes(file),this.bytes('effects.bin')])
    if(file==='effects.bin')return source.slice(start,start+size).buffer
    const data=new Uint8Array(size+3321)
    data.set(source.subarray(start,start+125))
    data.set(fx.subarray(0,3321),125)
    data.set(source.subarray(start+125,start+size),3446)
    return data.buffer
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
    if(this.tts){speechSynthesis.cancel();this.tts=null}
    if(this.ctx)this.musicGain.gain.setTargetAtTime(gain(-15),this.ctx.currentTime,.08)
  }
  queue(items,delay=0){
    this.stop()
    this.pending=items
    const token=this.epoch
    const next=async()=>{
      if(token!==this.epoch)return
      const item=items.shift()
      if(!item){this.stop();return}
      const more=()=>{
        if(token===this.epoch)this.timer=setTimeout(next,160)
      }
      if(typeof item==='object'){
        if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return more()
        const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^zh[-_]CN/i.test(v.lang))
        if(!voice)return more()
        const utterance=new SpeechSynthesisUtterance(item.text)
        utterance.lang='zh-CN';utterance.voice=voice;utterance.rate=.9
        this.tts=utterance
        utterance.onend=utterance.onerror=more
        speechSynthesis.speak(utterance)
        return
      }
      try{
        const data=await this.clip(String(item))
        if(token!==this.epoch)return
        this.musicGain.gain.setTargetAtTime(gain(-23),this.ctx.currentTime,.08)
        this.voice=this.source(data,1,-1.5)
        this.voice.onended=more
      }catch{more()}
    }
    if(this.ctx)this.timer=setTimeout(next,delay*1000)
  }
}
module.exports=AudioBank
