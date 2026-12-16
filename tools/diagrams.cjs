// Assemble countable sets and three-day strips. Picture files are read-only.
const fs=require('node:fs'),run=require('node:child_process').execFileSync;
process.chdir(require('node:path').resolve(__dirname,'..'));
const root='materials/words/';
const icons=JSON.parse(fs.readFileSync('source/fluent-map.json','utf8'));
const file=g=>root+icons[g.replaceAll('\ufe0f','')][0]+'.png';
function make(id,cmd){
 run('magick',[...cmd,'-gravity','center','-background','none','-extent','384x384',root+id+'.png'],{windowsHide:true})
}
for (const [i,g] of [...'⭐🍎🌷🏀🍏🐟🎈🐥🍁⭐'].entries()) {
 const n=i+1,cols=n<=3?n:n===4?2:n<=9?3:5,rows=Math.ceil(n/cols);
 const step=Math.floor(368/cols),size=step-6;
 let cmd=['-background','none'];
 for (let j=0;j<rows;j++){
  cmd.push('(');
  for(let x=0;x<Math.min(cols,n-j*cols);x++)
    cmd.push('(',file(g),'-resize',size+'x'+size,'-gravity','center','-extent',step+'x'+step,')');
  cmd.push('+append',')');
 }
 make('count_'+n,[...cmd,'-gravity','center','-append']);
}
for(const [i,name] of ['yesterday','today','tomorrow','daily'].entries()){
 let cmd=['-background','none'];
 for(let j=0;j<3;j++){
  const chosen=i===3||j===i;
  const bg=chosen?'#ffdd99':'#e4ecf5';
  cmd.push('(','-size','128x192','xc:none','-fill',bg,'-draw','roundrectangle 4,46 123,173 13,13','-fill',j===1?'#ed6d42':'#7d99b2','-draw','roundrectangle 4,46 123,80 10,10 rectangle 4,68 123,80');
  if(chosen)cmd.push('-fill','#ec592d','-draw','polygon 47,14 81,14 64,35');
  cmd.push('(',file(['🌧️','☀️','☁️'][j]),'-resize','77x77',')','-gravity','center','-geometry','+0+29','-composite',')');
 }
 make('day_'+name,[...cmd,'+append']);
}
