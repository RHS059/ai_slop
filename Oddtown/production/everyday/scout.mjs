import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas';
const data=JSON.parse(fs.readFileSync('key/studio/places.json'));
const q=JSON.parse(fs.readFileSync('week/T99/project.json')),shot=q.shots;
const root='scouts/',frames=process.argv[2]||'scoutframes';
fs.mkdirSync(root,{recursive:true});
const samples=shot.flatMap(s=>s.camera.endEye?[s.start,Math.floor((s.start+s.end-1)/2),s.end-1]:[Math.floor((s.start+s.end-1)/2)]);
if(!process.argv[2])execFileSync(process.execPath,['engine/weekly-ring.cjs','288',samples.join(','),frames,process.cwd()+'/week/T99/project.json'],{stdio:'inherit',env:{...process.env,FAST:'1',LP_NUM_THREADS:'1'}});
for(const s of shot){
 const save=(f,post='')=>fs.copyFileSync(frames+'/'+String(f).padStart(5,'0')+'.jpg',root+s.stage+post+'.jpg');
 save(Math.floor((s.start+s.end-1)/2));
 if(s.camera.endEye){save(s.start,'-start');save(s.end-1,'-end')}
}
GlobalFonts.registerFromPath('week/fonts/BarlowCondensed_700Bold.ttf','Barlow');
const width=2000,height=128+Math.ceil((shot.length+1)/8)*492,c=createCanvas(width,height),ctx=c.getContext('2d');
const ink=(text,x,y,size,color='#ffffff',w=width-60)=>{ctx.font=size+'px Barlow';ctx.fillStyle=color;ctx.fillText(text,x,y,w)};
ctx.fillStyle='#10222b';ctx.fillRect(0,0,width,height);
ink('ODDTOWN   /   LOCATION SCOUTS',32,62,47);
ink(shot.length+' places    •    T01 – T21    /    Everyday studio',1458,59,30,'#ffcc72',502);
const colors={'Town map':'#93e3c7','Original set':'#d1baff','New set':'#ffcd7d','Terrain variation':'#f8a796'};
let i=0;
for(const [id,p] of Object.entries(data)){
 const x=32+(i%8)*244,y=96+Math.floor(i/8)*492;
 const img=await loadImage(root+id+'.jpg');
 ctx.drawImage(img,x,y,225,400);
 ink(p.label,x,y+430,26,'#f2f4f3',224);
 ink(id+' · '+(id==='rise'?'regraded map':p.source==='new'?'new set':p.category.toLowerCase()),x,y+458,21,colors[p.category],223);
 i++;
}
const x=32+(i%8)*244,y=96+Math.floor(i/8)*492;
ink('GEOGRAPHY',x,y+58,32,'#ffcc72');
for(const [i,line] of ['Town map','Views in town.glb','Original set','Existing standalone GLBs','New set','Added architecture','Regraded map','Original blocks raised','', 'See places.json for', 'lighting, camera paths', 'and safe actor ranges.'].entries())ink(line,x,y+103+30*i,i<8&&i%2===0?24:21,i<8&&i%2===0?'#93e3c7':'#f2f4f3',224);
fs.writeFileSync(root+'Oddtown-Locations.jpg',c.toBuffer('image/jpeg',89));
