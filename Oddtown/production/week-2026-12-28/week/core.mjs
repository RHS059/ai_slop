import fs from 'node:fs';
import * as T from '../key/studio/vendor/three.module.min.js';
import {validate,sample,tracks} from '../key/studio/timeline.js';
import {groundR6,footContacts,actionPose} from '../key/studio/r6-actions.js';
import {FACE_PRESETS as faces} from '../key/studio/face-material.js';
import {make,sign,PI as pi,HALF as half,zero} from './shapes.mjs';
const read=path=>JSON.parse(fs.readFileSync(path)),studio='key/studio/',rig=read(studio+'r6-action-rig.json');
const base=read(studio+'project-base.json'),wardrobe=read(studio+'models/cast-winter-r6/wardrobe.json');
let project,scene,meta,path,tag,ix,span;
const V=a=>new T.Vector3(...a),Q=a=>new T.Quaternion().setFromEuler(new T.Euler(...a)),E=q=>new T.Euler().setFromQuaternion(q).toArray().slice(0,3);
const {PI}=Math,clamp=x=>Math.min(1,Math.max(0,x)),smooth=t=>(t=clamp(t),t*t*(3-2*t)),fade=(f,x,y)=>smooth((f-x)/(y-x));
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):a+(b-a)*t;
function curve(f,ks,fallback=0){
 if(ks===undefined)return fallback;
 if(!Array.isArray(ks)||!Array.isArray(ks[0]))return ks;
 let k=0;while(k+1<ks.length&&ks[k+1][0]<=f)k++;
 const [x,...a]=ks[k], [y,...b]=ks[k+1]||ks[k];
 const v=y===x?a:mix(a,b,fade(f,x,y));return v.length===1?v[0]:v;
}
const presets={...faces,
 grin:{...faces.happy,mouthWidth:41,mouthCurve:17},
 gasp:{...faces.shock,eyeWidth:8,eyeHeight:12,mouthWidth:23,mouthHeight:21},
 sorry:{...faces.sad,eyeHeight:12,mouthWidth:31,mouthCurve:14},
 focus:{...faces.stern,browAngle:.23,mouthWidth:20},
 mean:{...faces.stern,eyeMode:'normal',browAngle:.6,browHeight:12,eyeHeight:9,mouthMode:'smile',mouthWidth:39,mouthCurve:16,mouthTilt:5},
 deny:{...faces.stern,eyeMode:'normal',browAngle:.62,browHeight:13,eyeHeight:10,mouthMode:'open',mouthWidth:37,mouthHeight:24,teeth:true},
 cackle:{...faces.laugh,browMode:'angled',browAngle:.62,browHeight:12,mouthHeight:26,mouthWidth:41},
 defeated:{...faces.sad,eyeHeight:13,browAngle:-.58,browHeight:15,mouthWidth:39,mouthCurve:18}
};
const obj=(s,id)=>s.subjects.find(x=>x.id===id);
const shot=n=>project.shots[n-1];
const ground=stage=>stage==='hall'?.011:stage==='bank_vault'?0:.007;
const key=(a,f)=>{a.keys??=[];let v=a.keys.find(k=>k.frame===f);if(!v){v={frame:f};a.keys.push(v)}return v};
function expressions(s,a,beats,blinks=[]){
 const slots=(id,x=0,y=0)=>{
  const {eyeMode,browMode,browHeight=10,browAngle=0,eyeWidth=8,eyeHeight=10,mouthMode,mouthWidth=33,mouthHeight=15,mouthCurve=12,mouthTilt=0,teeth=false,tongue=false}=presets[id];
  const eye={eyeMode,browMode,browHeight,browAngle,eyeWidth,eyeHeight,eyeLookX:x,eyeLookY:y};
  return {'eye.L':{...eye},'eye.R':{...eye},mouth:{mouthMode,mouthWidth,mouthHeight,mouthCurve,mouthTilt,mouthY:68,teeth,tongue}}
 };
 const [,id,x,y]=beats[0];a.faceSlots=slots(id,x,y);a.face={preset:'neutral'};
 let previous;
 for(const [t,...e] of beats){
  if(previous&&t>6)key(a,s.start+t-6).faceSlots=previous;
  const next=slots(...e);key(a,s.start+t).faceSlots=next;previous=next;
 }
 for(const frame of blinks)for(const [t,v]of [[frame-3,0],[frame,1],[frame+4,0]]){
  if(t<0||t>=s.end-s.start)continue;
  const k=key(a,t+s.start);k.faceSlots??={};for(const side of ['eye.L','eye.R']){k.faceSlots[side]??={};k.faceSlots[side].blink=v}
 }
}
const poseAt=(s,id,t)=>obj(s,id).keys.find(k=>k.frame===s.start+t);
function act(s,id,{at,yaw,baseHeight=0,T:B,H,L,R,walk,jump=[],face,blink,contact,strength=1}){
 const a=obj(s,id);if(!a)throw Error('Missing: '+s.title+' / '+id);
 a.keys=[];a.bones={};delete a.actionClips;delete a.jointPositions;
 const scale=a.scale||1;
 const [x,z]=at||[a.position[0],a.position[2]],y=ground(s.stage)+baseHeight;
 a.position=[x,y,z];a.yaw=yaw??a.yaw;const q=Q([0,a.yaw,0]);
 let maxError=0;
 for(let t=0;t<s.end-s.start;t++){
  if(t%(walk||jump.length?2:4)&&t!==s.end-s.start-1)continue;
  const k=key(a,t+s.start),torso=curve(t,B,[0,0,0]),head=curve(t,H,[0,0,0]);
  const l=curve(t,L,[-.05,0,.035]),r=curve(t,R,[-.05,0,-.035]);
  const bones={torso:[...torso],head:[...head],'upper_arm.L':[...l],'upper_arm.R':[...r]};
  const [w0,w1,d,n]=walk||[0,1,0,1],progress=clamp((t-w0)/(w1-w0));
  let air=0;
  for(const [start,end,h]of jump){const u=clamp((t-start)/(end-start));air+=4*h*u*(1-u)}
  const gait={progress,distance:d/scale,steps:n,air};
  if(walk){
   const g=groundR6(rig,bones,gait),[left,right]=g.legPitch;
   const phase=(left-right)*.5;
   bones.torso[1]-=phase*.23;bones.torso[2]+=(g.support==='L'?-1:1)*g.pass*.037;
   bones.head[1]+=phase*.15;bones.head[2]-=bones.torso[2]*.4;
   bones['upper_arm.L'][0]-=phase*1.06;bones['upper_arm.R'][0]+=phase*strength;
  }
  const g=groundR6(rig,bones,gait);
  k.position=V([0,g.height,g.travel]).multiplyScalar(scale).applyQuaternion(q).add(V(a.position)).toArray();k.bones=g.bones;k.jointPositions=g.jointPositions;
  const feet=footContacts(rig,k.bones,{jointPositions:k.jointPositions,yaw:a.yaw,scale});
  maxError=Math.max(maxError,Math.abs(k.position[1]+feet.y-y-air*scale));
  if(contact)contact(a,k,t,s);
 }
 if(maxError>.00001)throw Error('Ground '+maxError);
 expressions(s,a,face||[[0,'neutral']],blink);a.keys.sort((a,b)=>a.frame-b.frame);
}
export function init(n){tag='T'+('0'+n).slice(-2);path='week/'+tag+'/';meta=read(path+'beats.json');project={...base,title:tag+' | '+meta.title,assets:{...base.assets},assetKinds:{...base.assetKinds},frames:meta.frames,shots:[],captions:[]};scene=null;ix=0;return meta}
export function done(){const file=path+'project.json';if(fs.existsSync(path+'captions.json')){let cap=read(path+'captions.json');if(Array.isArray(cap)&&cap.every(c=>Number.isInteger(c.start)&&Number.isInteger(c.end)))project.captions=cap}
 for(const s of project.shots)for(const a of s.subjects){if(!a.position?.every(Number.isFinite)||a.position.length!==3)throw Error(JSON.stringify([s.start,a.id,a.position,a.asset]));}
 let need=new Set(project.shots.flatMap(s=>[s.stage,...s.subjects.map(x=>x.asset)]));for(let a in project.assets)if(!need.has(a)){delete project.assetKinds[a];delete project.assets[a]}
 for(let k in project.assets)if(!fs.existsSync(studio+project.assets[k]))throw Error('Missing '+k);
 fs.writeFileSync(file+'.tmp',JSON.stringify(validate(project),(_,v)=>typeof v==='number'?+v.toFixed(6):v));fs.renameSync(file+'.tmp',file);console.log(file,project.shots.length+' shots',project.frames+' frames');}
export function asset(name,shapes){let id=tag+'_'+name;make(id,shapes);project.assets[id]='./models/week/'+id+'.glb';project.assetKinds[id]='prop';return id}
export function refer(name,file){project.assets[name]=file;project.assetKinds[name]='prop';return name}
export function ref(name){return project.assets[tag+'_'+name]?tag+'_'+name:name}
export const cam=(x=0,y=1.3,d=3.7,az=0,tilt=.08,z=0,fov=42)=>({target:[x,y,z],eye:[x+d*Math.sin(az)*Math.cos(tilt),y+d*Math.sin(tilt),z+d*Math.cos(az)*Math.cos(tilt)],fov});
export function cut(b,stage='town',camera=cam(),title='',hr=12){let beat=meta.beats[Math.ceil(b)-1],end=Math.round(60*(beat.start+(beat.end-beat.start)*(b%1||1)));stage=({bank:'bank_vault',home:'bluehouse'})[stage]||stage;
 scene={title:title||String(ix+1)+' / '+beat.text,stage,camera,start:scene?.end||0,end,timeOfDay:hr,lighting:['hall','bathroom','bank_vault'].includes(stage)?'indoor':hr<7||hr>18?'night':'day',moonPhase:.8,overcast:false,heroActor:'joe',heroCoverage:'cast',heroLightStrength:.64,subjects:[]};
 span=scene.end-scene.start-1;if(span<2)throw Error('Bad shot '+b);project.shots.push(scene);ix++;if(tag!=="T01" && ["town","hall"].includes(stage)){const out=stage==="town",name=out?"townBadge":"hallBadge";if(!project.assets[tag+"_"+name])asset(name,sign(out?"ODDTOWN":(["T03","T04","T06","T11","T16"].includes(tag)?"KITCHEN":"TOWN HALL"),out?3.3:2.25,out?.54:.485,"#224757","#fce6b2"));prop(name,out?[0,3.18,-1.759]:[0,2.93,-1.10]);}return scene}
export const cur=()=>scene;
export const at=u=>Math.round(span*clamp(u));
export function door(from=0,to=1.745329,start=.04,end=.9,name='VaultDoorHinge'){scene.stageMotion=[{name,from,to,startFraction:start,endFraction:end}]}
export function prop(name,pos=[0,0,0],scale=1,rot=zero,frames=[],attach=null,id){const a={id:id||'prop'+scene.subjects.length,asset:ref(name),position:pos,scale,rotation:rot,pose:'prop',contact:false};if(attach)a.attach=attach;
 if(frames.length)a.keys=frames.map(([u,position,rotation,scale])=>({frame:scene.start+at(u),position,rotation,scale}));
 scene.subjects.push(a);return a}
export function socket(a,name,sock,pos=zero,scale=1,rot=zero,frames=[]){return prop(name,pos,scale,rot,frames,{owner:typeof a==='string'?a:a.id,socket:sock})}
export const anchor=(v,side=-1)=>[.176*side+v[0],-.525+v[1],v[2]];
export function hand(a,name,scale=1,off=[0,-.054,.10],rot=[half,0,0],side=-1,frames=[]){return socket(a,name,'upper_arm.'+(side===-1?'R':'L'),anchor(off,side),scale,rot,frames.map(([t,d,r,s])=>[t,anchor(d,side),r,s]))}
export const paths=(...a)=>a;
function channel(rows){if(!Array.isArray(rows)||!Array.isArray(rows[0]))return rows;return rows.map(([u,...v])=>[at(u),...v])}
const freeze=[0,0,0];
export function character(name,x=0,z=0,yaw=0,opts={}){
 const {id=name,y=0,scale=1,walk,jump,face='neutral',blink=[.675],L,R,T:body,H,contact,strength=.95,ride,seat,style=true,skin=name}=opts;
 const a={id,asset:name,position:[x,y,z],scale,yaw};scene.subjects.push(a);if(!scene.subjects.some(x=>x.id===scene.heroActor))scene.heroActor=id;if(id==='joe')scene.heroActor=id;
 const w=style&&wardrobe[skin];if(w){a.outfitTexture=w.outfitTexture;let asset=refer('winter_'+skin,w.accessory);socket(a,asset,'torso')}
 if(name==='woman-2'&&['T07','T14'].includes(tag))socket(a,'specs','head',[0,.18,.294]);
 const f=typeof face==='string'?[[0,face]]:channel(face);
 const d=walk?.[0]||0;
 act(scene,id,{baseHeight:y,L:channel(L),R:channel(R),T:channel(body||[[0,0,0,0],[.38,.04,.04,0],[.79,.014,-.026,-.018],[1,.01,0,0]]),H:channel(H||[[0,.04,0,0],[.27,-.075,.08,.045],[.63,.052,-.102,0],[1,.008,-.03,-.045]]),walk:d?[at(walk[1]||0),at(walk[2]??.9),d,walk[3]||Math.max(1,Math.ceil(Math.abs(d)/(.39*scale)))]:null,jump:jump?.map(([a,b,h])=>[at(a),at(b),h]),face:f,blink:blink.map(at),strength,contact:(a,k,t,s)=>{const u=t/span;
 if(ride){let p=curve(u,ride);k.position=k.position.map((v,i)=>v+p[i])}
 if(seat){let g=typeof seat==='number'?seat:curve(u,seat);k.position[1]-=g*.43*scale;for(let side of ['L','R'])k.bones['thigh.'+side][0]-=1.24*g}
 if(contact)contact(a,k,u,s)}});
 return a
}
export const joe=(...v)=>character('joe',...v),friend=(...v)=>character('friend',...v),mayor=(...v)=>character('mayor',...v);
export {curve,fade,mix,V,Q,E,rig,pi,half};
export const hold=[-1.48,0,0],down=[-.09,0,-.02],low=[-.96,0,0];
export const raise=(u=.36,p=-1.55)=>[[0,-.14,0,0],[u*.4,-.33,0,-.1],[u,p,0,-.03],[1,p+.065,0,-.06]];
export const point=[[0,-.65,0,0],[.32,-1.62,0,-.075],[.46,-1.46,0,-.12],[.76,-1.64,0,-.05],[1,-.58,0,-.05]];
export const nod=[[0,0,0,0],[.29,.28,0,0],[.48,-.087,0,0],[.72,.18,0,0],[1,0,0,0]];
export const gaze=(sg=1)=>[[0,.07,.08*sg,0],[.22,-.05,.42*sg,.04*sg],[.52,.19,.35*sg,-.1],[.83,-.12,.28*sg,0],[1,-.08,.25*sg,0]];
export const recoil=[[0,0,0,0],[.22,.1,0,0],[.36,-.22,0,.075],[.49,-.13,0,0],[.8,.08,.08,0],[1,0,0,0]];
export const react=(before='neutral',after='gasp',u=.35)=>[[0,before],[u,after]];

