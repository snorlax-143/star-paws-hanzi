const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')
const esbuild = require('esbuild')
const {gzipSync} = require('node:zlib')
process.chdir(__dirname)
const read = file => fs.readFileSync(file,'utf8')
const data = name => JSON.parse(read('../game/data/'+name+'.json'))
const cards = data('cards'), missions = data('missions'), trucks = data('trucks')
const {characters,notice,source} = data('handwriting')
const sites = 'dist/'
fs.mkdirSync(sites,{recursive:true})
const out = (name,value) => fs.writeFileSync(sites+name,value)
const art = {}, urls = {}, images = []
function image(src) {
  if (!images.includes(src)) images.push(src)
  return images.indexOf(src)
}
async function asset(name,pipe,quality=55) {
  const file = name+'.webp'
  const bytes = await pipe.webp({quality,alphaQuality:46,effort:6}).toBuffer()
  out(file,bytes)
  art[name]='data:image/webp;base64,'+bytes.toString('base64')
  urls[name]=file
}
async function mapInBatches(items,fn) {
  for(let i=0;i<items.length;i+=6) await Promise.all(items.slice(i,i+6).map(fn))
}
async function artwork() {
  const back = 'orbit arena mine skypark workshop meadow racing'.split(' ')
  const names = fs.readdirSync('../game/art').filter(x=>x.endsWith('.png')).map(x=>x.slice(0,-4)).filter(x=>!['guard','hurt','snack','strike'].includes(x))
  await mapInBatches(names, name=>{
    const bg=back.includes(name)
    const size=bg?1024:name==='logo'?470:name.startsWith('isle')?230:/^(hero|foe|pet|ship)/.test(name)?208:120
    return asset(name,sharp('../game/art/'+name+'.png').resize(size,size,{fit:'inside'}),bg?36:name==='logo'?76:56)
  })
  await mapInBatches(trucks, v=>asset(v.id,sharp('../game/data/'+v.image).resize(270,210,{fit:'inside'})))
  const size=90
  for(let i=0;i<images.length;i+=64){
    const layers=await Promise.all(images.slice(i,i+64).map(async(src,k)=>({
      input:await sharp('../game/data/'+src).resize(size-4,size-4,{fit:'contain',background:'#0000'}).png().toBuffer(),
      left:k%8*size+2,top:Math.floor(k/8)*size+2
    })))
    await asset('w'+(i/64),sharp({create:{width:size*8,height:size*8,channels:3,background:'#fff'}}).composite(layers),45)
  }
}
async function build() {
  const lines = read('meaning.txt').trim().split(/\s+/)
  if(lines.length!==cards.length)throw Error('Meaning count')
  const bytes=[]
  const lessons=cards.map((d,i)=>{
    const {hanzi:h,pinyin:p,word:w,word_pinyin:wp,sentence:s,image:pic,strokes:n}=d
    const glyph=characters[h]
    if(!glyph||glyph.medians.length!==n||w[d.target_index]!==h) throw Error(h)
    for(const line of glyph.medians) {
      bytes.push(line.length)
      for(const [x,y] of line) bytes.push(...[x,900-y].map(t=>Math.round(Math.min(255,Math.max(0,t/4)))))
    }
    if(!lines[i].startsWith(h)||lines[i].length<2) throw Error('Check meaning '+i+' '+h+' '+lines[i])
    return [h,p,w,wp,s,image(pic),n,lines[i].slice(1),d.target_index]
  })
  for(const m of missions) if(m.art.endsWith('.png'))m.art=image(m.art)
  const fleet=trucks.map(({id,name,feature,sentence})=>({id,name,feature,sentence}))
  const db=JSON.stringify([lessons,missions,fleet])
  const strokes=Buffer.concat([Buffer.from('Star Paws, 2026-12-16: rescaled and quantized 1100 Hanzi Writer medians to uint8. Arphic Public License, see credits.txt.\n'),Buffer.from(bytes)])
  out('pen.bin',strokes)
  out('.nojekyll','')
  const license = ['ARPHICPL.TXT','ChineseCharacters-Apache-2.0.txt','Fluent-Emoji-MIT.txt']
    .map(name=>read('../game/licenses/'+name)).join('\n\n')
  const credits=read('credits.txt')+'\n'+notice+'\n'+source+'\n\n'+license
  out('credits.txt',credits)
  if(process.argv.includes('--quick')){
    for(const name of fs.readdirSync(sites).filter(f=>f.endsWith('.webp'))){
      urls[name.slice(0,-5)]=name
      art[name.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(sites+name).toString('base64')
    }
  }else await artwork()
  if(process.argv.includes('--art'))return
  const css = esbuild.transformSync(read('style.css'),{loader:'css',minify:true}).code
  const js = esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['main.js'],bundle:true,charset:'utf8',minify:true,target:'es2020',write:false}).outputFiles[0].text
  const template=read('shell.html').replace('{STYLE}',()=>css)
  for(const one of [false,true]) {
    const assets = Object.fromEntries(Object.entries(one?art:urls).sort(([a],[b])=>a<b?-1:a>b?1:0))
    const ink=one?strokes.toString('base64'):''
    const copy=one?'data:text/plain;charset=utf-8;base64,'+Buffer.from(credits).toString('base64'):'credits.txt'
    const app='const DATA='+db+',ASSET='+JSON.stringify(assets)+',PEN="'+ink+'",COPY="'+copy+'";'+js
    const html=template.replace('{CODE}',()=>app.replace(/<\/script/gi,'<\\/script'))
    const file = one?'../game-build/StarPaws.html':'dist/index.html'
    fs.writeFileSync(file,html)
    console.log(file,Buffer.byteLength(html),'bytes / gzip',gzipSync(html,{level:9}).length)
  }
  console.log(images.length,'illustrations,',cards.length,'cards,',lines.length,'meanings,',strokes.length,'stroke bytes')
  console.log('dist total',fs.readdirSync(sites).reduce((n,f)=>n+fs.statSync(sites+f).size,0))
}
build().catch(e=>{console.error(e);process.exitCode=1})
