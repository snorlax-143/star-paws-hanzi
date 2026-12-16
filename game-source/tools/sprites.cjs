// Extract complete sprites from generated atlases. Requires ImageMagick 7.
const run=require('node:child_process').execFileSync;
process.chdir(require('node:path').resolve(__dirname,'../..'));
const src='game-source/art/', dst='game/art/';
function mag(...args){run('magick',args,{windowsHide:true})}
function sheet(k,rows){
 let y=0;
 for(const [bottom,cuts,names] of rows){
  let x=0;
  cuts.forEach((right,i)=>{
   mag(src+k+'.png','-crop',(right-x)+'x'+(bottom-y)+'+'+x+'+'+y,'+repage',dst+names[i]+'.png');
   x=right;
  })
  y=bottom;
 }
}
sheet('worlds',[[605,[623,1254],['isle0','isle1']],[1254,[623,1254],['isle2','isle3']]]);
sheet('worlds2',[[625,[626,1254],['isle4','isle5']],[1254,[626,1254],['isle6','isle7']]]);
sheet('actors',[[678,[632,1254],['hero','foe']],[1254,[644,1254],['ship','imp']]]);
sheet('moves',[[638,[675,1254],['punch','hurt']],[1254,[489,1254],['guard','strike']]]);
sheet('pets',[[494,[512,1024,1536],['pet0','pet1','pet2']],[1024,[505,1024,1536],['pet3','pet4','pet5']]]);
sheet('props',[[410,[419,828,1254],['star','heart','box']],[822,[415,824,1254],['gem0','gem1','gem2']],[1254,[407,832,1254],['claw','snack','gear']]]);
mag(src+'logo.png','-crop','2172x550+0+101','+repage','-resize','1220x',dst+'logo.png');
for(const id of ['orbit','mine','arena','meadow','racing','skypark','workshop'])require('node:fs').copyFileSync(src+id+'.png',dst+id+'.png');
mag(dst+'pet0.png','-gravity','center','-background','none','-extent','512x512','-resize','256x256','game/icon.png');
mag('game/icon.png','-define','icon:auto-resize=256,128,64,48,32,24,16','game-source/icon.ico');

