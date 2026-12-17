// Full, independently decodable Ogg Opus streams from the qinqin masters.
// Course groups let the browser fetch just the recording(s) it needs.
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const digest=b=>createHash('sha256').update(b).digest('hex')
const base=require('../game-source/tools/narration.cjs')
const extra=require('./dialogue.cjs')
const lines={...base,...extra}
const cards=require('../game/data/cards.json')
const first=new Set(cards.filter(d=>'车狗猫山水火星小大飞'.includes(d.hanzi)).map(d=>d.rank))

function unpack(){
  const a=readBank('qinqin.bank',base),b=readBank('dialogue.bank',extra)
  return {version:digest(a.version+b.version).slice(0,12),clips:new Map([...a.clips,...b.clips])}
}
function readBank(file,lines){
  const bank=fs.readFileSync(file)
  let pos=bank.indexOf(10)
  const {sha256,lengths}=JSON.parse(bank.subarray(0,pos++))
  if(digest(JSON.stringify(lines))!==sha256)throw Error(file+' needs updating for the current transcript')
  const clips=new Map()
  for(const line of new Set(Object.values(lines))){
    const size=lengths[clips.size]
    const bytes=bank.subarray(pos,pos+size)
    if(bytes.length!==size||bytes.toString('ascii',28,36)!=='OpusHead')throw Error('Invalid voice clip for '+line)
    clips.set(line,bytes)
    pos+=size
  }
  if(pos!==bank.length||clips.size!==lengths.length)throw Error('Invalid bank length')
  return {version:digest(bank).slice(0,12),clips}
}
function group(id){
  if(/^h\d+$/.test(id))return 'hints'
  if(id.startsWith('act/'))return 'theater'
  if(id.startsWith('esite/')||/^site\/(word|ex|sense)/.test(id))return 'fleet'
  if(id.startsWith('site/'))return 'toys'
  if(id.startsWith('ride/'))return 'ride'
  if(/^[msejkt]?\d+$/.test(id)){
    const rank=Number(id.replace(/^[msejkt]/,''))
    return first.has(rank)?'first':Math.floor((rank-1)/10)
  }
  if(id.startsWith('q'))return 'quest'
  return /^v\d/.test(id)?'garage':'guide'
}
function packAudio(out){
  const {version,clips}=unpack()
  const files={},index={},seen=new Map(),groups=new Map()
  function pack(name,bytes){
    out('sound/'+name,bytes)
    files[name]=bytes.toString('base64')
  }
  function append(id,file,bytes){
    if(!groups.has(file))groups.set(file,{length:0,chunks:[]})
    const g=groups.get(file)
    index[id]=[file,g.length,bytes.length]
    g.chunks.push(bytes)
    g.length+=bytes.length
  }
  for(const name of fs.readdirSync('../game/sounds').sort()){
    if(!/\.(ogg|wav)$/.test(name))continue
    const bytes=fs.readFileSync('../game/sounds/'+name)
    if(name.endsWith('.ogg'))pack(name,bytes)
    else append('fx/'+name.slice(0,-4),'effects.bin',bytes)
  }
  for(const [id,line] of Object.entries(lines)){
    if(seen.has(line)){index[id]=seen.get(line);continue}
    append(id,'v'+group(id)+'.bin',clips.get(line))
    seen.set(line,index[id])
  }
  for(const [name,g] of groups)pack(name,Buffer.concat(g.chunks))
  console.log('Speech',version,Object.keys(lines).length,'cues,',seen.size,'unique clips')
  return {index,files,version}
}
module.exports=packAudio
module.exports.unpack=unpack
module.exports.lines=lines
