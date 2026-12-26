/** Render project with the stock native runner. No reserved episode IDs. */
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas';
import {validate} from '../key/studio/timeline.js';
import {actionPose} from '../key/studio/r6-actions.js';
import {townPlaces,dressSet,crowd,passenger,shootBasket} from './townsets.mjs';
const keys=[...Object.keys(townPlaces).slice(0,11),'bus','boat_deck','train_inside','bus_inside','cavern','sports','train_inside'];
const n=keys.length,out='scouts/townsets/',file=out+'project.json';
const project=JSON.parse(fs.readFileSync('key/studio/project-base.json'));
Object.assign(project,{title:'Oddtown • New location camera tests',frames:n*180,shots:[],captions:[]});
const actor=id=>project.assetKinds[id]==='actor'?id:'joe';
for(const [i,k] of keys.entries()){
 const {role,actor:mark,facingDegrees,camera,hour,indoor,label}=townPlaces[k],wet=i===11,game=i===16,close=i===17;
 const stage=k,start=i*180,end=start+180;
 const shot={title:label,stage,camera:structuredClone(camera),lighting:indoor?'indoor':hour>18?'night':'day',timeOfDay:hour,start,end,subjects:[],heroActor:'lead',heroCoverage:'cast',heroLightStrength:.67};
 if(wet){shot.timeOfDay=16;shot.camera={eye:[1.68,1.56,4.27],target:[.14,1.336,-.26],fov:44}}
 if(close)shot.camera={eye:[.941,1.375,.558],target:[-1.308,1.076,-.439],fov:53};
 if(!process.env.PARKED)dressSet(shot,{rain:wet,clouds:['boat_deck'].includes(k)});
 function stand(asset,id,position,yaw,scale=1,pose='idle'){
  const a={id,asset:actor(asset),position,yaw,scale,keys:[]};
  if(k==='haunted')a.face={preset:'shock'};
  for(let f=0;f<180;f+=8){
   const {bones}=actionPose(pose,f/179,.75);
   if(game){bones['upper_arm.L']=[-2.424,0,.021];bones['upper_arm.R']=[-2.213,0,-.052];bones.head=[-.33,0,0]}
   a.keys.push({frame:start+f,bones});
  }
  shot.subjects.push(a);
 }
 if(game){
  shot.camera={eye:[.668,1.978,4.147],target:[.403,1.946,-.696],fov:58};
  stand('skater','lead',[-.291,.007,.346],2.854,.883);
  if(!process.env.PARKED)shootBasket(shot,[-.073,1.697,.051],31,96);
 }else if(!close)stand(role,'lead',mark,facingDegrees*Math.PI/180);
 if(k==='sports')crowd(shot,['joe','friend','dad','skater','kid','barista','baker','janitor','student','woman-2','reporter'].map(actor));
 if(['bus_inside','train_inside'].includes(k)){
  passenger(shot,actor('student'),-1,2,{id:close?'lead':'student',scale:.74});
  passenger(shot,actor('dad'),1,1);
  passenger(shot,actor('friend'),1,2);
  passenger(shot,actor('baker'),-1,0);
 }
 if(k==='boat_deck'){
  passenger(shot,actor('kid'),-1,0,{scale:.668});passenger(shot,actor('student'),1,0,{scale:.727});
 }
 project.shots.push(shot);
}
const used=new Set(project.shots.flatMap(s=>[s.stage,...s.subjects.map(a=>a.asset)]));
for(const id of Object.keys(project.assets))if(!used.has(id)){delete project.assets[id];delete project.assetKinds[id]}
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(file,JSON.stringify(validate(project),(_,v)=>typeof v==='number'?+v.toFixed(6):v));
if(process.argv.includes('--project'))process.exit(0);
const frames=keys.map((k,i)=>i*180+(i===16?92:96));
if(!process.env.SHEET_ONLY)execFileSync(process.execPath,['engine/weekly-ring.cjs',process.env.WIDTH||'288',frames.join(','),out,process.cwd()+'/'+file],{stdio:'inherit',env:{...process.env,FAST:'1',LP_NUM_THREADS:'2',MODULE:'workbench-v19.js'}});
GlobalFonts.registerFromPath('week/fonts/BarlowCondensed_700Bold.ttf','Barlow');
for(const page of [0,1]){
 const w=304,h=580,c=createCanvas(w*6+24,h*(2-page)+117),g=c.getContext('2d');
 g.fillStyle='#10232e';g.fillRect(0,0,c.width,c.height);
 const text=(t,x,y,size,col='#f5f3ea')=>{g.font=size+'px Barlow';g.fillStyle=col;g.fillText(t,x,y)};
 text(page?'ODDTOWN    /    PASSENGERS AND ACTION':'ODDTOWN    /    NEW LOCATIONS',24,64,48);
 text(page?'4 MORE SETS    +    2 ALTERNATE CAMERA ANGLES':'11 SETS    +    RAIN TEST     /     VERTICAL CAMERA SCOUTS',1208,58,28,'#ffc86a');
 for(const [j,f] of frames.slice(12*page,12*(page+1)).entries()){
  const i=j+page*12,id=keys[i],x=21+j%6*w,y=96+Math.floor(j/6)*h,path=out+String(f).padStart(5,'0')+'.jpg';
  const suffix={11:'bus-rain',16:'sports-game',17:'train-passenger'}[i]||id;
  fs.copyFileSync(path,'scouts/'+suffix+'.jpg');
  g.drawImage(await loadImage(path),x,y,288,512);
  text({11:'Lake Loop in rain',16:'Buzzer beater',17:'Window seat'}[i]||townPlaces[id].label,x,y+548,28);
  text(String(i+1).padStart(2,'0'),x+251,y+548,25,'#ffc86a');
 }
 fs.writeFileSync(page?'scouts/Oddtown-On-Board.jpg':'scouts/Oddtown-New-Locations.jpg',c.toBuffer('image/jpeg',94));
}
