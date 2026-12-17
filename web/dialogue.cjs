// Language data is loaded by the build tools, never by a remote service.
const fs=require('node:fs')
const path=require('node:path')
const {items,prompts}=require('./stories')
const cards=require('../game/data/cards.json')
const entries=fs.readFileSync(path.join(__dirname,'english.txt'),'utf8').trim().split(/\r?\n/).map(row=>{
  const i=row.indexOf(' ')
  if(i<=0||!row.slice(i+1).trim())throw Error('Incomplete translation '+row)
  return [row.slice(0,i),row.slice(i+1).trim()]
})
const dictionary=new Map(entries)
if(dictionary.size!==entries.length)throw Error('Duplicate English entry')
const lines={}
for(const d of cards){
  const {word,rank:n,hanzi}=d
  if(!dictionary.has(word))throw Error('Missing English for '+word)
  lines['e'+n]=dictionary.get(word)
  const scene=items[hanzi]
  if(!scene)continue
  lines['j'+n]=scene.joke
  lines['k'+n]=scene.hint
  lines['t'+n]=scene.job
}
for(const [id,text] of Object.entries(prompts))lines['act/'+id]=text
const {tasks,measure,quantity,countId}=require('./job')
for(const [h,unit] of Object.entries(measure)){
  for(let n=1;n<tasks[h];n++)lines[countId(h,n)]=quantity(n)+unit+(unit==='颗'?(n===1?'星星':'星'):'')+'。'
}
for(const [id,text] of Object.entries(require('./rescue/voices')))lines['ride/'+id]=text
for(const [id,text] of Object.entries(require('./siteplay/voices')))lines['site/'+id]=text
const {vocabulary,dictionary:lexicon,sense}=require('./siteplay/words')
const {jobs}=require('./siteplay/fleet')
const cardHints={}
for(const [h,text] of Object.entries(sense))lines['site/sense'+h]=text+'。'
for(const [i,group] of vocabulary.entries()){
  for(const [n,word] of group.entries()){
    const h=jobs[i].deck[n]
    const [pinyin,english,sentence]=lexicon[word]
    if(!word.includes(h)||!sentence.includes(word)||pinyin.split(' ').length!==word.length)throw Error('Check construction word '+h+' '+word)
    const id='site/word'+h+word
    lines[id]=word+'的'+h+'。'
    cardHints[id]={hanzi:h,word,word_pinyin:pinyin,pinyin:pinyin.split(' ')[word.indexOf(h)]}
    lines['site/ex'+word]=sentence
    lines['esite/'+word]=english
  }
}
if(require.main===module)process.stdout.write(JSON.stringify(process.argv.includes('--site-words')?cardHints:lines))
module.exports=lines
