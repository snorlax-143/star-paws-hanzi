// Keep the original Vorbis packets, including their stream IDs and checksums.
// Reuse only the identical codec setup section. The decoder gets the exact
// bytes that the desktop game reads from speech.bank.
const fs=require('node:fs')
module.exports=function packAudio(out){
  const speech=JSON.parse(fs.readFileSync('../game/data/speech.json','utf8'))
  const bank=fs.readFileSync('../game/data/speech.bank')
  const files={}, index={}, seen=new Map()
  function pack(name,bytes){
    out('sound/'+name,bytes)
    files[name]=bytes.toString('base64')
  }
  const meta=bank.subarray(125,3446)
  const effects=[meta]
  let offset=meta.length
  for(const name of fs.readdirSync('../game/sounds').sort()){
    if(!/\.(ogg|wav)$/.test(name))continue
    const bytes=fs.readFileSync('../game/sounds/'+name)
    if(name.endsWith('.ogg'))pack(name,bytes)
    else {
      index['fx/'+name.slice(0,-4)]=['effects.bin',offset,bytes.length]
      effects.push(bytes);offset+=bytes.length
    }
  }
  pack('effects.bin',Buffer.concat(effects))
  const groups=new Map()
  const intro='车狗猫山水火星小大飞'
  const first=new Set(JSON.parse(fs.readFileSync('../game/data/cards.json','utf8')).filter(d=>intro.includes(d.hanzi)).map(d=>d.rank))
  for(const [id,[pos,len]] of Object.entries(speech)){
    if(seen.has(pos)){index[id]=seen.get(pos);continue}
    const bytes=bank.subarray(pos,pos+len)
    if(!bytes.subarray(125,3446).equals(meta))throw Error('Unexpected codec header for '+id)
    const n=/^s?\d+$/.test(id)?Number(id.replace(/^s/,'')):NaN
    const kind=Number.isFinite(n)?(first.has(n)?'first':Math.floor((n-1)/10)):id[0]==='q'?'quest':/^v\d/.test(id)?'garage':'guide'
    const file='v'+kind+'.bin'
    if(!groups.has(file))groups.set(file,{length:0,chunks:[]})
    const group=groups.get(file)
    const entry=[file,group.length,len-meta.length]
    group.chunks.push(bytes.subarray(0,125),bytes.subarray(3446))
    group.length+=entry[2]
    index[id]=entry
    seen.set(pos,entry)
  }
  for(const [name,group] of groups)pack(name,Buffer.concat(group.chunks))
  console.log(Object.keys(speech).length,'voice cues,',seen.size,'unique clips')
  return {index,files}
}
