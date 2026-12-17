const {chapters,medals}=require('./route')
const {btn,speaker}=require('../ui')

const icon=body=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>'
const star=icon('<path fill="#ffd42d" stroke="#ff9015" stroke-width="3" stroke-linejoin="round" d="M32 3 41 21 61 24 46 39 50 59 32 49 14 59 18 39 3 24 23 21Z"/><path d="m31 12-6 13-10 2" fill="none" stroke="#fff9b8" stroke-width="4" stroke-linecap="round"/>')
const paw=icon('<g fill="currentColor"><ellipse rx="6" ry="9" cx="10" cy="29" transform="rotate(-24 10 29)"/><ellipse rx="7" ry="10" cx="24" cy="16" transform="rotate(-9 24 16)"/><ellipse rx="7" ry="10" cx="40" cy="16" transform="rotate(9 40 16)"/><ellipse rx="6" ry="9" cx="54" cy="29" transform="rotate(24 54 29)"/><path d="M32 29C22 29 20 37 15 42S9 59 21 57Q32 53 43 57C55 59 54 47 49 42S42 29 32 29Z"/></g>')
const pause=icon('<rect x="15" y="10" width="13" height="44" rx="4" fill="currentColor"/><rect x="36" y="10" width="13" height="44" rx="4" fill="currentColor"/>')
const arrow=icon('<path d="M10 32h44M35 12l19 20-19 20" stroke="currentColor" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" fill="none"/>')
const car=icon('<path d="M5 42 9 26 20 25 26 14H42L51 27 59 34V46H5Z" fill="#ffd34e" stroke="#183659" stroke-width="4" stroke-linejoin="round"/><path d="M22 28 28 18H40L47 28Z" fill="#62e8fb"/><g fill="#fff9c9" stroke="#163355" stroke-width="6"><circle cx="18" cy="47" r="8"/><circle cx="47" cy="47" r="8"/></g>')
const faces=[
  '<path fill="#874431" d="M13 14Q-1 14 4 47Q7 53 15 48L24 19M52 14Q65 17 60 47Q54 53 49 48L39 21"/><ellipse fill="#ffb956" cx="32" cy="33" rx="22" ry="22"/><path fill="#fff5d0" d="M29 13H35L38 34Q52 39 43 50Q32 58 21 50Q11 39 26 34Z"/>',
  '<path fill="#ff9e3d" d="M10 30 11 8Q21 9 26 17H38Q47 7 54 8L55 29Q64 56 32 56Q1 56 10 30Z"/><path fill="#ff7792" d="M14 14 22 20 14 25M50 14 42 20 51 25"/><ellipse fill="#fff7db" cx="32" cy="43" rx="17" ry="11"/><path stroke="#cd622e" stroke-width="3" fill="none" stroke-linecap="round" d="m26 18 1 5m5-5v7m6-7-1 5"/>',
  '<path fill="#fff5f0" d="M18 26C3 4 22-9 28 20H36C40-8 61 2 46 26Q66 52 32 57Q-2 52 18 26Z"/><path stroke="#ff9b99" stroke-linecap="round" stroke-width="6" d="m18 9 5 11m23-11-5 11"/>',
  '<path fill="#ffe257" d="M8 37Q7 16 27 14Q18 2 31 5L35 12Q43 1 44 12L41 16Q56 19 56 37Q56 57 32 57Q8 57 8 37"/>',
  '<path fill="#ffdb40" d="M27 8Q32-3 37 8L44 20 57 22Q67 24 58 33L49 42 51 54Q54 64 43 58L32 52 20 58Q10 63 13 52L15 41 5 32Q-3 23 7 22L21 20Z"/>',
  '<path fill="#59ceff" d="M5 32Q6 14 26 17Q42 17 50 38Q52 25 62 27Q63 36 56 42Q43 63 16 53Q4 48 5 32Z"/><path fill="#ffeec9" d="M9 43Q28 50 49 46Q26 65 9 43"/><path fill="none" stroke="#a1faff" stroke-width="4" stroke-linecap="round" d="M26 13Q24 4 18 7M28 13Q31 2 36 8"/>'
]
function face(i){
  i=i%6
  const y=i===2?3:0
  let detail='<path d="M26 43q6 8 12 0" stroke="#542842" stroke-width="2.8" fill="none" stroke-linecap="round"/>'
  if(i===3)detail='<path d="M24 39Q32 31 40 39Q32 49 24 39" fill="#f87024"/>'
  if(i<3)detail+='<ellipse cx="32" cy="38" rx="4.2" ry="3" fill="'+(i===2?'#ed7591':'#44213b')+'"/>'
  return icon(faces[i]+'<g transform="translate('+(i===5?-6:0)+' '+y+')">'+
    '<g fill="#212242"><ellipse cx="22" cy="32" rx="3.8" ry="5"/><ellipse cx="42" cy="32" rx="3.8" ry="5"/></g><g fill="#fff"><circle cx="21" cy="30.3" r="1.65"/><circle cx="41" cy="30.3" r="1.65"/></g><g fill="#ff8290"><ellipse cx="15" cy="38" rx="4" ry="2.4"/><ellipse cx="49" cy="38" rx="4" ry="2.4"/></g>'+detail+'</g>')
}
const stamps=mask=>[0,1,2].map(i=>'<span class="'+(mask&(1<<i)?'won':'')+'">'+paw+'</span>').join('')
const action=(id,label,body,cls)=>'<button type="button" data-do="'+id+'" aria-label="'+label+'" class="'+cls+'">'+body+'</button>'
const keycap=(a,b)=>'<kbd><span class="rKey">'+a+'</span><span class="rPad">'+b+'</span></kbd>'
function powerButtons(mode,words=chapters[mode].words,band=false){
  const chapter=chapters[mode],sub=mode===1
  const side=i=>action('power'+i,words[i],
    '<b>'+chapter.pair[i]+'</b>'+keycap(i?'→':'←',i?'RB':'LB'), 'power p'+mode+'-'+i)
  const label=band?'换一组':sub?'转一圈':'跳起来'
  return side(0)+action('hop',label,'<b>'+label[0]+'</b>'+keycap('空格','A'),'power leap')+side(1)
}
function dashboard(run){
  const chapter=chapters[run.level]
  return `<div class="runScene" aria-label="轻触场地跳跃"></div>
    <div class="rideHUD">
      ${action('pause','暂停',pause,'rideRound')}
      <div class="rideName">${chapter.name}</div>
      <div class="rideMap" aria-label="救援进度"><span class="meter"><i></i><b>${car}</b></span><strong>${face(run.level)}</strong></div>
      <div class="ridePrizes"><div class="ridePaws">${stamps(run.mask)}</div><div>${star}<b>${run.notes}</b></div></div>
      ${action('call','听听提示',speaker,'rideRound call')}
    </div>
    <div class="rideWords" aria-live="polite"></div>
    <div class="rideControls">${powerButtons(run.mode)}</div>
    <div class="rideCover" hidden></div>`
}
function station(save,selected){
  const visited=save.clears.filter(Boolean).length
  const all=visited===chapters.length
  const offset=selected<6?0:6
  const tiles=chapters.slice(offset,offset+6).map(({name,pair,pet},n)=>{
    const i=offset+n
    const cp=save.trips[i],done=save.clears[i]>0
    return action('drive'+i,(cp?'继续':'去找')+pet,
      '<span class="postNumber">'+(i+1)+'</span>'+
      '<div class="postFace">'+face(i)+'</div>'+
      '<div class="postTitle"><b>'+name+'</b><div class="ridePaws">'+stamps(save.paws[i])+'</div></div>'+
      '<div class="postPair">'+(pair?[...pair].map(c=>'<b>'+c+'</b>').join(''):'<b>★</b>')+'</div>'+
      (cp?'<em>继续</em>':done?'<em>✓</em>':''),
      'ridePost post'+n+(i===selected?' chosen':''))
  }).join('')
  return `<header>${btn('map','‹ 首页')}<h1>汉字变形车</h1>
      ${btn('otherLine',offset?'‹ 星星线':'工程线 ›','teal')}${visited?btn('party','♫　伙伴乐队','orange'):''}<span class="rideCounter">${all?'全员到齐':visited+'/12'}　${paw} ${medals(save)}/36</span></header>
    <div class="rideTiles">${tiles}</div>
    <footer><span class="rKey">方向键选关　·　PageUp / PageDown 换线　·　回车出发</span><span class="rPad">十字键选关　·　LB / RB 换线　·　A 出发</span></footer>`
}
function paused(run){
  return `<div class="rideDialog" role="dialog" aria-label="暂停">
     <div class="rideBanner">${face(run.level)}<b>${chapters[run.level].name}</b></div>
     ${btn('playOn','▶　继续','orange chosen')}
     <div class="pauseStudy">${[...run.powerSet.pair].map(c=>btn('learn'+c,'学「'+c+'」','teal')).join('')}</div>
     <div class="pauseOptions">${btn('retry','重来')}${btn('station','选关')}${btn('map','首页')}</div>
   </div>`
}
function conclusion(run,save){
  const chapter=chapters[run.level],complete=save.clears.every(Boolean)
  const caption=chapter.pet+(run.level===5?'出发啦！':'得救啦！')
  return `<div class="rideDone" role="dialog" aria-label="救援成功">
    <div class="shout">${complete&&run.level===11?'全员到齐！':caption}</div>
    <div class="haul"><div class="ridePaws">${stamps(run.mask)}</div><span>${star} +${run.reward}</span></div>
    <div class="rideActions">
      ${btn('station','选关')}
      ${btn('advance',(run.level===11&&complete?'开派对':'下一关')+' '+arrow,'chosen orange')}
      ${btn('retry','再玩一次','teal')}
    </div>
  </div>`
}
module.exports={dashboard,powerButtons,station,stamps,face,star,paw,paused,conclusion}
