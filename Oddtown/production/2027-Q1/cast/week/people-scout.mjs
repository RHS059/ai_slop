import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas';
import {validate} from '../key/studio/timeline.js';
import {actionPose} from '../key/studio/r6-actions.js';
const read=f=>JSON.parse(fs.readFileSync('key/studio/'+f+'.json'));
const profiles=read('people'),project=read('project-base'),folder='scouts/people/';
fs.mkdirSync(folder,{recursive:true});
const rig=read('cast-assets').actors;
const stage='maple_lane';
const variants=[...profiles,{...profiles[0],name:'The scheme',pose:'point'},{...profiles[0],name:'Caught',pose:'surprise'}];
project.title='Oddtown • Cast tests';project.shots=[];project.frames=variants.length*60;project.captions=[];
for(const [i,p]of variants.entries()){
 const mayor=p.id==='mayor_gilt',caught=p.pose==='surprise',ang=i%2?1:-1;
 const y=mayor?1.54:1.499,dist=mayor?2.84:2.21;
 const actor={id:p.id,asset:p.id,position:[0,.007,0],scale:1,yaw:ang*.24,keys:[]};
 if(caught){actor.accessory=p.accessory+'-bare';actor.face={eyeMode:'wide',mouthMode:'round',browAngle:-.41,eyeHeight:10,browMode:'arch',mouthWidth:20,mouthHeight:17,tongue:true}}
 if(p.pose==='point')actor.face={eyeMode:'normal',mouthTilt:4,browAngle:.61,mouthMode:'open',teeth:true,mouthHeight:20};
 const face=rig.find(r=>r.id===p.id).face;
 for(const t of [0,12,22,26,29,33,47,59]){
  const {bones}=actionPose(p.pose||'idle',t/59,p.pose?.6:1);
  bones.head[1]-=ang*.174;bones.head[0]-=.05;bones.head[2]+=ang*.054;
  const eye={blink:t===26?1:0};
  actor.keys.push({frame:60*i+t,bones,faceSlots:{'eye.L':eye,'eye.R':eye,mouth:{mouthY:face.mouthY}}});
 }
 project.shots.push({title:p.name,start:i*60,end:(i+1)*60,stage,camera:{eye:[0,y+.036,dist],target:[0,y,.02],fov:39},lighting:'day',timeOfDay:13,heroCoverage:'cast',heroActor:p.id,heroLightStrength:.75,subjects:[actor]});
}
const need=new Set([...profiles.map(p=>p.id),stage]);
for(const id in project.assets)if(!need.has(id)){delete project.assets[id];delete project.assetKinds[id]}
fs.writeFileSync(folder+'project.json',JSON.stringify(validate(project)));
if(process.argv.includes('--project'))process.exit(0);
const shots=variants.map((_,i)=>i*60+17);
if(!process.argv.includes('--sheet'))execFileSync(process.execPath,['engine/weekly-ring.cjs','388',shots.join(','),folder,path.resolve(folder+'project.json')],{stdio:'inherit',env:{...process.env,FAST:'1',LP_NUM_THREADS:'2'}});
GlobalFonts.registerFromPath('week/fonts/BarlowCondensed_700Bold.ttf','Barlow');
const width=1860,height=2370,paper=createCanvas(width,height),c=paper.getContext('2d');
const ink=(s,x,y,size,color='#fff')=>{c.fillStyle=color;c.font=size+'px Barlow';c.fillText(s,x,y)};
c.fillStyle='#12242f';c.fillRect(0,0,width,height);
ink('ODDTOWN',34,75,66,'#ffcc72');ink('THE NEW CAST',294,75,66);
ink('22 RESIDENTS    /    23 HEAD KITS',1290,70,36,'#94ead9');
for(const [i,p] of variants.entries()){
 const frame=String(shots[i]).padStart(5,'0'),img=await loadImage(folder+frame+'.jpg');
 const x=34+i%6*301,y=114+Math.floor(i/6)*555;
 c.drawImage(img,x+13,y,258,459);
 const role=p.pose?'Mayor Gilt':p.role;
 ink(p.name,x+13,y+493,36,i>=22||!i?'#ffcc72':'#f1f8fa');
 const sub=p.pose?(p.pose==='point'?'point · grin':'surprise · hat off'):p.id;
 ink(sub,x+13,y+526,25,'#94ead9');
}
fs.writeFileSync('scouts/Oddtown-Cast.jpg',paper.toBuffer('image/jpeg',94));
