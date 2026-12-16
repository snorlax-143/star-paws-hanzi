// Unpack the generated sheets into individual Godot textures. Requires ImageMagick 7.
const {readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
process.chdir(require('node:path').resolve(__dirname,'..'));
const names=readFileSync('source/vehicles.txt','utf8').trim().split(/\r?\n/).map(r=>r.split(' ')[0])
const regions=JSON.parse(readFileSync('source/regions.json','utf8'));
const pad=n=>n.padStart(2,'0');
for (const [key,[x,y,w,h]] of Object.entries(regions)) {
  const [sheet,num]=key.split('__'), [type,n]=sheet.split('-'), veh=type==='vehicles';
  if (process.argv[2] && sheet!==process.argv[2]) continue;
  const dst=veh?'vehicles/'+names[num]:'words/scene_'+pad(n)+'_'+pad(num);
  execFileSync('magick',['source/'+sheet+'.png','-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-gravity','center','-background',veh?'none':'white','-extent',veh?'560x560':'336x336','materials/'+dst+'.png'],{windowsHide:true});
}
