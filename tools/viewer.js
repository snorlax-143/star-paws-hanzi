'use strict';
const $=id=>document.getElementById(id), data=JSON.parse($('data').textContent);
const ref=!!data.g1, prefix=ref?'':'materials/';
const modes=ref?{g1:'变形金刚 G1',walle:'机器人总动员'}:{characters:'分级字卡',words:'看图识词',vehicles:'工程车'};
const stage=$('grid'), pane=$('detail'), cat=$('category'), q=$('q'), lesson=$('lesson');
const byWord=new Map((data.words||[]).map(d=>[d.id,d]));
const clean=s=>String(s).normalize('NFD').toLowerCase().replace(/u\u0308/g,'u').replace(/[\u0300-\u036f\s·•._-]/g,'');
const pad=x=>String(x).padStart(2,'0');
const label=d=>d.zh||d.name||d.word;
const charMode=()=>mode==='characters',wordMode=()=>mode==='words', vehicleMode=()=>mode==='vehicles';
const attrs={characters:['hanzi','word','word_pinyin','pinyin'],words:['word','pinyin','topic'],vehicles:['name','pinyin','action','feature'],g1:['zh','en','group','faction','form','combination'],walle:['zh','en','group','form']};
for(const k of Object.keys(modes))for(const d of data[k])d.query=attrs[k].map(a=>clean(d[a]||''));
let mode='',hits=[],cursor=0,per=10,page=0,alt=0,pic='',title='';
const chosen=()=>hits[cursor];
function setup(k){
 mode=k;per=charMode()?10:12;
 q.value='';
 q.placeholder=ref?'搜索中英文名、小队或形态':vehicleMode()?'搜索车型或动作':'搜索汉字、词语或拼音';
 $('nav').innerHTML=Object.keys(modes).map(t=>'<button type="button" data-tab="'+t+'" class="'+(k===t?'current':'')+'" aria-pressed="'+(k===t)+'">'+modes[t]+'<small>'+data[t].length.toLocaleString('en-US')+'</small></button>').join('')+(data.jump?'<a href="'+data.jump+'">'+(ref?'识字素材':'角色参考')+' ↗</a>':'');
 let filters=[];
 if(charMode())filters=data.levels.map(l=>[l.level,pad(l.level)+'  '+l.name]);
 else if(ref){
  if(mode==='g1')filters.push(...['汽车人','霸天虎','其他'].map(s=>[s,s+' · 全部']));
  filters.push(...[...new Set(data[k].map(d=>d.group))].map(s=>[s,s]));
 }else if(wordMode())filters=[...new Set(data.words.map(d=>d.topic))].map(s=>[s,s]);
 cat.innerHTML='<option value="">'+(charMode()?'全部课次':ref?'全部分组':'全部主题')+'</option>'+filters.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
 cat.classList.toggle('off',vehicleMode());
 $('hint').textContent=ref?'静态参考资料 · 图源见各条目':vehicleMode()?'18 种工程车 · 透明背景 PNG':charMode()?'每课 10 字':'按主题找图，点选查看拼音和插图';
 $('help').textContent=ref?'配图仅供角色研究，未包含游戏使用授权。':'点击大图可放大查看，原图可直接另存。';
 stage.classList.toggle('dense',!charMode());
 pane.classList.toggle('wide',!charMode());
 filter();
}
function filter(){
 let term=clean(q.value.trim()),c=cat.value;
 if(!ref)term=term.replace(/v/g,'u');
 const found=d=>!term||d.query.some(v=>v.includes(term));
 hits=data[mode].filter(d=>(!c||[String(d.level),d.topic,d.faction,d.group].includes(c))&&found(d));
 if(term)hits.sort((a,b)=>score(a,term)-score(b,term));
 cursor=0;
 lesson.classList.toggle('off',!charMode()||!!term);
 if(charMode()&&!term)lesson.innerHTML=hits.filter((_,i)=>i%10===0).map((v,i)=>'<option value="'+i+'">第 '+pad(v.lesson)+' 课　'+hits.slice(i*10,i*10+5).map(x=>x.hanzi).join(' ')+' …</option>').join('');
 render();
}
function score(d,t){return d.query[0]===t?0:d.query.includes(t)?1:d.query[0].startsWith(t)?2:3}
function drawTile(d,i){
 const abs=i+page*per,selected=abs===cursor;
 const kind=ref?d.group:(charMode()?String(d.rank).padStart(3,'0'):d.topic||d.action);
 const main=charMode()?d.hanzi:label(d);
 return '<button class="tile '+(charMode()?'':'named ')+(selected?'selected':'')+'" aria-pressed="'+selected+'" data-card="'+abs+'"><span class="n">'+kind+'</span><img src="'+prefix+d.image+'" alt=""><strong>'+main+'</strong><small>'+(ref?d.en:d.pinyin)+'</small></button>';
}
function render(){
 page=Math.floor(cursor/per);
 const a=page*per, cnt=hits.length, end=Math.min(a+per,cnt), matching=!!clean(q.value);
 if(!matching&&charMode()&&hits.length)lesson.value=String(page);
 $('prev').disabled=page===0;$('next').disabled=end>=cnt;
 const d=chosen();
 $('title').textContent=matching?'搜索结果':charMode()&&d?'第 '+pad(d.lesson)+' 课　'+data.levels[d.level-1].name:cat.value||modes[mode];
 $('count').textContent=cnt?(a+1)+' – '+end+' / '+cnt+'　·　第 '+(page+1)+' / '+Math.ceil(cnt/per)+' 页':'没有匹配项';
 stage.innerHTML=cnt?hits.slice(a,end).map(drawTile).join(''):'<div class="blank">没有找到这项素材。<button id="clearAll">查看全部</button></div>';
 show(0,0);
}
function show(wIndex,imgIndex){
 const d=chosen();
 if(!d){pane.innerHTML='<div class="blank">试试其他关键词，或切换分组。</div>';return}
 alt=wIndex;
 const words=charMode()?d.word_ids.map(id=>byWord.get(id)):[d];
 const w=words[wIndex];
 const pics=ref?[d.image,...(d.study?[d.study.image]:[])]:w.images||[w.image];
 pic=prefix+pics[imgIndex];title=label(w);
 const big='<button class="show" aria-label="放大查看'+title+'" id="bigger"><img alt="'+title+'" src="'+pic+'"></button>';
 let block='<div class="row"><span class="badge">'+(ref?[d.faction,d.group].filter(Boolean).join(' · '):charMode()?d.strokes+' 画 · '+(d.basic?'基本字':'拓展字'):vehicleMode()?'工程车 · '+d.action:d.topic)+'</span><span class="idx">'+(charMode()?'#'+String(d.rank).padStart(3,'0'):ref?'参考图':vehicleMode()?'560 × 560':d.kind)+'</span></div>';
 if(charMode()){
  const sound=w.syllables[w.word.indexOf(d.hanzi)];
  block+='<div class="charrow"><div class="hanzi"><span>'+d.hanzi+'</span></div><div class="phonics"><div class="tone">'+d.pinyin+'</div><small>'+(sound!==d.pinyin?'词中读 '+sound:'第 '+pad(d.lesson)+' 课')+'</small></div></div>';
 }
 let marked=title;
 if(charMode())marked=Array.from(title).map(c=>c===d.hanzi?'<em>'+c+'</em>':c).join('');
 block+=big+'<div class="term'+(title.length>6?' long':'')+'">'+marked+'</div><div class="py">'+(ref?d.en:w.pinyin)+'</div>';
 if(ref)block+='<p class="kind">'+d.form+'</p><p class="bio">'+d.profile+'</p>';
 if(vehicleMode())block+='<p class="kind">'+d.action+'　'+d.action_pinyin+'</p><p class="bio">'+d.feature+'</p>';
 if(w.sentence)block+='<p class="note">'+w.sentence+'</p>';
 if(words.length>1)block+='<div class="tags related">'+words.map((o,i)=>'<button data-word="'+i+'" class="'+(i===alt?'on':'')+'">'+o.word+'</button>').join('')+'</div>';
 if(pics.length>1)block+='<div class="tags">'+pics.map((p,i)=>'<button data-img="'+i+'" class="'+(i===imgIndex?'on':'')+'">'+(ref?(i?'补充图':'主图'):'插图 '+(i+1))+'</button>').join('')+'</div>';
 if(ref){
  if(d.combination)block+='<p class="note">'+d.members.join('、')+' → '+d.combination+'</p>';
  const src=imgIndex?d.study:d;
  block+='<div class="tags"><a href="'+src.source+'" target="_blank" rel="noopener noreferrer">资料出处 ↗</a><a href="'+src.image_url+'" target="_blank" rel="noopener noreferrer">图片来源 ↗</a></div>';
 }
 pane.innerHTML='<div class="detailpad">'+block+'</div>';
}
function jump(pos){
 if(pos<0||pos>=hits.length)return;
 cursor=pos;render();
}
function change(k){setup(k);location.hash=k}
$('nav').onclick=e=>{const a=e.target.closest('[data-tab]');if(a)change(a.dataset.tab)};
cat.onchange=filter;q.oninput=filter;
lesson.onchange=()=>jump(Number(lesson.value)*per);
$('next').onclick=()=>jump((page+1)*per);$('prev').onclick=()=>jump((page-1)*per);
stage.onclick=e=>{
 const tile=e.target.closest('[data-card]');
 if(tile){jump(Number(tile.dataset.card));if(innerWidth<=720)pane.scrollIntoView({block:'start'})}
 if(e.target.id==='clearAll'){q.value='';cat.value='';filter()}
};
pane.onclick=e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.word!==undefined){const scroll=pane.querySelector('.related').scrollTop;show(Number(el.dataset.word),0);pane.querySelector('.related').scrollTop=scroll}
 else if(el.dataset.img!==undefined)show(alt,Number(el.dataset.img));
 else if(el.id==='bigger'){$('zoom').src=pic;$('zoom').alt=title;$('caption').textContent=title;$('original').href=pic;$('box').showModal()}
};
$('closeBox').onclick=()=>$('box').close();
$('box').onclick=e=>{if(e.target===$('box'))$('box').close()};
document.addEventListener('keydown',e=>{
 if($('box').open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target.matches('input,select')){if(e.key==='Escape')e.target.blur();return}
 if(e.key==='/'){e.preventDefault();q.focus();q.select()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(cursor+(e.key==='ArrowRight'?1:-1))}
});
function start(){const key=location.hash.slice(1);const view=Object.keys(modes).includes(key)?key:Object.keys(modes)[0];if(mode!==view)setup(view)}
window.addEventListener('hashchange',start);start();
