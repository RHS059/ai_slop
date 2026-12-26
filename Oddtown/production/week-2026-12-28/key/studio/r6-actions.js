/** R6 action library. Native limb rotations (no invented elbows/knees).
 * +Z forward, +Y up, root yaw preserved; angles are radians.
 * Feet solved from actual evaluated leg mesh vertex minima, not arbitrary bob.
 */
import * as T from './vendor/three.module.min.js';
import {tracks,sample} from './timeline.js';
export const R6_ACTIONS=Object.freeze({
 idle:{label:'Idle',seconds:2.6,loop:true,travel:false},
 walk:{label:'Walk',seconds:.92,loop:true,travel:true},
 run:{label:'Run',seconds:.58,loop:true,travel:true},
 jump:{label:'Jump',seconds:1.12,loop:false,travel:false},
 wave:{label:'Wave',seconds:1.55,loop:false,travel:false},
 point:{label:'Point',seconds:1.25,loop:false,travel:false},
 shrug:{label:'Shrug',seconds:1.35,loop:false,travel:false},
 carry:{label:'Hold / carry',seconds:2.0,loop:true,travel:false},
 surprise:{label:'Surprise recoil',seconds:1.05,loop:false,travel:false},
 laugh:{label:'Laugh',seconds:1.25,loop:true,travel:false},
 cry:{label:'Cry',seconds:1.5,loop:true,travel:false},
 sit:{label:'Sit',seconds:1.45,loop:false,travel:false}
});
export const R6_JOINTS=Object.freeze(['torso','head','upper_arm.L','upper_arm.R','thigh.L','thigh.R']);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const vec=(x=0,y=0,z=0)=>[x,y,z];
const pose=(torso=vec(),head=vec(),left=vec(),right=vec(),legL=vec(),legR=vec())=>({torso,head,'upper_arm.L':left,'upper_arm.R':right,'thigh.L':legL,'thigh.R':legR});
const envelope=(u,enter=.18,exit=.82)=>smooth(u/enter)*smooth((1-u)/(1-exit));
const segment=(u,keys)=>{let i=0;while(i+1<keys.length&&keys[i+1][0]<=u)i++;let a=keys[i],b=keys[i+1];return b?mix(a[1],b[1],smooth((u-a[0])/(b[0]-a[0]))):a[1]};
function limitPose(bones,amp){const limits={torso:[.48,.5,.30],head:[.8,.9,.55],'upper_arm.L':[2.8,1.1,2.65],'upper_arm.R':[2.8,1.1,2.65],'thigh.L':[1.62,.30,.32],'thigh.R':[1.62,.30,.32]};return Object.fromEntries(R6_JOINTS.map(k=>[k,bones[k].map((v,i)=>clamp(v*amp,-limits[k][i],limits[k][i]))]))}
/** Pose in original R6 control coordinates. Phase may exceed 1 for loops. */
export function actionPose(id,phase,amplitude=1){
 const def=R6_ACTIONS[id];if(!def)throw Error('Unknown action: '+id);const u=def.loop?((phase%1)+1)%1:clamp(phase,0,1),t=TAU*u,s=Math.sin(t),c=Math.cos(t),amp=clamp(Number(amplitude)||0,0,1.65);let bones=pose(),air=0,support=null;
 switch(id){
 case 'idle':bones=pose(vec(.018+.012*c,0,.016*s),vec(-.016, .10*Math.sin(t),-.010*s),vec(-.025+.035*s,0,.045),vec(-.025-.035*s,0,-.045),vec(.035,0,.018),vec(-.035,0,-.018));break;
 case 'walk':{
  const stride=.58,lead=c;support=u<.5?'L':'R';
  bones=pose(vec(.025, .025*s,.028*s),vec(-.025,-.015*s,-.018*s),vec(.42*lead,0,.065),vec(-.42*lead,0,-.065),vec(-stride*lead,0,.025),vec(stride*lead,0,-.025));break;}
 case 'run':{
  const stride=.80,lead=c;support=u<.5?'L':'R';
  bones=pose(vec(.14,.045*s,.036*s),vec(-.12,-.02*s,-.025*s),vec(.68*lead-.14,0,.09),vec(-.68*lead-.14,0,-.09),vec(-stride*lead,0,.018),vec(stride*lead,0,-.018));break;}
 case 'jump':{
  const a=segment(u,[[0,0],[.15,1],[.27,0],[.82,0],[.9,.65],[1,0]]),lift=segment(u,[[0,0],[.18,0],[.30,1],[.63,1],[.83,0],[1,0]]);
  const flight=clamp((u-.23)/.52,0,1);air=.66*4*flight*(1-flight);if(u<=.23||u>=.75)air=0;
  bones=pose(vec(.22*a-.05*lift,0,0),vec(-.08*a+.05*lift,0,0),vec(.38*a-1.85*lift,0,.24*lift),vec(.38*a-1.85*lift,0,-.24*lift),vec(-.12*a-.33*lift,0,.045),vec(-.12*a+.29*lift,0,-.045));break;}
 case 'wave':{
  const e=envelope(u,.20,.80),wig=Math.sin((u-.2)*TAU*3.3)*e;
  bones=pose(vec(.018*e,-.08*e,.035*e),vec(0,.12*e,-.10*e),vec(-.13*e,0,.06),vec(-.20*e+.17*wig,0,(-2.33+.25*wig)*e),vec(.025,0,.015),vec(-.025,0,-.015));break;}
 case 'point':{
  const e=envelope(u,.24,.75);
  bones=pose(vec(.06*e,-.10*e,-.022*e),vec(-.04*e,-.08*e,0),vec(-.10*e,0,.055),vec(-1.48*e,-.02*e,-.045*e),vec(-.1*e,0,.02),vec(.06*e,0,-.02));break;}
 case 'shrug':{
  const e=envelope(u,.25,.75);
  bones=pose(vec(-.06*e,.05*e,0),vec(-.06*e,.10*e,.22*e),vec(-.53*e,0,.75*e),vec(-.53*e,0,-.75*e),vec(.025,0,.035),vec(-.025,0,-.035));break;}
 case 'carry':{
  bones=pose(vec(.04+.012*c,0,.014*s),vec(-.035,.04*s,0),vec(-1.13+.025*s,-.025,-.12),vec(-1.13-.025*s,.025,.12),vec(.045,0,.018),vec(-.045,0,-.018));break;}
 case 'surprise':{
  const e=segment(u,[[0,0],[.12,-.20],[.27,1],[.48,.72],[.75,.20],[1,0]]);
  bones=pose(vec(-.29*e,.035*e,.055*e),vec(.26*e,-.08*e,-.04*e),vec(-.80*e,0,.67*e),vec(-.86*e,0,-.70*e),vec(-.09*e,0,.12*e),vec(.19*e,0,-.10*e));break;}
 case 'laugh':{
  const pulse=.5+.5*Math.cos(2*t);
  bones=pose(vec(.08+.20*pulse,.045*s,.025*s),vec(-.15-.14*pulse, .045*s,0),vec(-.68-.14*pulse,0,-.13),vec(-.68-.14*pulse,0,.13),vec(.055,0,.035),vec(-.055,0,-.035));break;}
 case 'cry':{
  const pulse=.5+.5*Math.sin(2*t);
  bones=pose(vec(.14+.07*pulse,.018*s,.035*s),vec(.25+.09*pulse,0,.035*s),vec(-1.38-.08*pulse,0,-.18),vec(-1.35-.09*pulse,0,.18),vec(.055,0,.02),vec(-.055,0,-.02));break;}
 case 'sit':{
  const e=smooth(u/.69);
  bones=pose(vec(.05*e,0,0),vec(-.03*e,.02*e,0),vec(-.36*e,0,.055),vec(-.36*e,0,-.055),vec(-1.55*e,0,.015),vec(-1.55*e,0,-.015));break;}
 }
 return {bones:limitPose(bones,amp),air:air*amp,support,phase:u};
}
/** Capture precise native leg geometry from the actual selected live actor.
 * All vertices are measured in the leg-control's local coordinates.
 * This works for each scale/skin/outfit because it reads model geometry.
 */
export function measureR6Rig(record){
 const c=record?.controls;if(!c)return null;
 const torso=c.get('torso'),legs={};if(!torso)return null;
 for(const side of ['L','R']){
   const leg=c.get('thigh.'+side);if(!leg)return null;
   const vertices=[];
   leg.node.traverse(n=>{if(!n.isMesh||!/Leg_MBlocky/.test(n.userData.source_mesh||n.name))return;let mat=new T.Matrix4(),chain=[],o=n;while(o&&o!==leg.node){o.updateMatrix();chain.unshift(o.matrix.clone());o=o.parent}for(const x of chain)mat.multiply(x);const attr=n.geometry.getAttribute('position');for(let i=0;i<attr.count;i++)vertices.push(new T.Vector3().fromBufferAttribute(attr,i).applyMatrix4(mat).toArray())});
   if(!vertices.length)return null;legs[side]={position:leg.pos.toArray(),quaternion:leg.rest.toArray(),vertices};
 }
 return {torso:{position:torso.pos.toArray(),quaternion:torso.rest.toArray()},legs};
}
/** Exact foot minima/contact centroid, with actor yaw, tilt and scale.
 * Root position is deliberately excluded so this can solve its offset.
 */
export function footContacts(rig,bones,root={}){
 const qrot=a=>new T.Quaternion().setFromEuler(new T.Euler(...a)),mat=(r,b,offset=vec())=>new T.Matrix4().compose(new T.Vector3(...r.position).add(new T.Vector3(...offset)),new T.Quaternion(...r.quaternion).multiply(qrot(b||vec())),new T.Vector3(1,1,1));
 const [rx,ry,rz]=root.rotation||vec(),rootMat=new T.Matrix4().compose(new T.Vector3(),new T.Quaternion().setFromEuler(new T.Euler(rx,ry+(root.yaw||0),rz,'YXZ')),new T.Vector3().setScalar(root.scale||1));
 const trunk=rootMat.multiply(mat(rig.torso,bones.torso,root.jointPositions?.torso));const out={};
 for(const side of ['L','R']){const leg=rig.legs[side],m=trunk.clone().multiply(mat(leg,bones['thigh.'+side],root.jointPositions?.['thigh.'+side]));const points=leg.vertices.map(v=>new T.Vector3(...v).applyMatrix4(m));let y=Math.min(...points.map(v=>v.y));const contact=points.filter(v=>v.y<=y+.002);const center=contact.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/contact.length);out[side]={y,x:center.x,z:center.z}}
 out.y=Math.min(out.L.y,out.R.y);return out;
}
function jointOffsetAt(a,j,f,start){const keys=[{frame:start,v:a.jointPositions?.[j]||vec()},...(a.keys||[]).filter(k=>k.jointPositions?.[j]).map(k=>({frame:k.frame,v:k.jointPositions[j]}))].sort((x,y)=>x.frame-y.frame);let i=0;while(i+1<keys.length&&keys[i+1].frame<=f)i++;const x=keys[i],y=keys[i+1];return y?x.v.map((v,k)=>mix(v,y.v[k],clamp((f-x.frame)/(y.frame-x.frame),0,1))):x.v}
function keyAt(a,f,shotStart){if(f===shotStart)return a;a.keys??=[];let k=a.keys.find(k=>k.frame===f);if(!k){k={frame:f};a.keys.push(k)}return k}
function writeKey(a,f,s,bones,pos,guard=false){
 const k=keyAt(a,f,s);k.bones??={};for(const j of R6_JOINTS){if(!guard||!Object.hasOwn(k.bones,j))k.bones[j]=[...(bones[j]||vec())]}if(!guard||!Object.hasOwn(k,'position'))k.position=[...pos];
}
/** Bake selected preset into actor body tracks only. 
 * The input project isn't modified until all sampled motion is valid.
 * Existing face/outfit/accessory/other motion fields and outside keys retained.
 */
export function insertR6Action(actor,shot,{id,start,fps=30,seconds,speed=1,amplitude=1,travel,rig}={}){
 const def=R6_ACTIONS[id];if(!def||!rig)throw Error('Select a native R6 actor and an action');
 if(!Number.isInteger(start)||start<shot.start||start>=shot.end)throw Error('Start frame outside shot');
 const sp=clamp(Number(speed)||1,.15,3),amp=clamp(Number(amplitude)||0,0,1.65),len=clamp(Number(seconds)||def.seconds/sp,1/fps,30),frames=Math.min(Math.max(1,Math.round(len*fps)),shot.end-start),end=start+frames-1;
 const old=tracks(actor,shot.start),rootStart=sample(old,start),base=rootStart.position.slice(),ground=base[1],move=travel??def.travel;
 // The lower body is evaluated against the starting support plane. The
 // arms and face stay independently editable at every frame.
 const controls=['torso','thigh.L','thigh.R'];
 const offsetsAt=f=>Object.fromEntries(controls.map(j=>[j,jointOffsetAt(actor,j,f,shot.start)]));
 const plane=ground+footContacts(rig,rootStart.bones,{...rootStart,jointPositions:offsetsAt(start)}).y;
 const gait=id==='walk'||id==='run',steps=Math.max(1,Math.round(2*frames*sp/fps/def.seconds));
 const distance=gait&&move?steps*(id==='run'?.55:.397)*Math.min(1.18,amp):0;
 const samples=[],offset=[0,0];
 const yaw=rootStart.yaw+(rootStart.rotation?.[1]||0),scale=rootStart.scale||1;
 for(let i=0;i<frames;i++){
  const f=start+i,oldPose=sample(old,f),phase=def.loop?(i/fps)*sp/def.seconds:(frames===1?1:i/Math.max(1,(def.seconds/sp*fps)-1)),p=actionPose(id,phase,amp);
  const air=p.air*(oldPose.scale||1);
  let offsets=offsetsAt(f),support=p.support;
  if(id!=='sit'){
   const g=groundR6(rig,p.bones,{distance,steps,progress:i/Math.max(1,frames-1),lift:amp*(id==='run'?.106:.073),inPlace:gait&&!move});
   offsets=g.jointPositions;
   if(gait){
    support=g.support;
    const phase=(g.legPitch[0]-g.legPitch[1])*.5;
    const swing=move?phase*(id==='run'?1.34:1.06):(g.support==='L'?1:-1)*g.pass*amp*.29;
    p.bones['upper_arm.L'][0]=-.055*amp-swing;
    p.bones['upper_arm.R'][0]=-.055*amp+swing;
   }
   offset[0]=Math.sin(yaw)*g.travel*scale;offset[1]=Math.cos(yaw)*g.travel*scale;
  }
  const feet=footContacts(rig,p.bones,{...oldPose,jointPositions:offsets});
  const pos=[base[0]+offset[0],plane-feet.y+air,base[2]+offset[1]];
  if(!pos.every(Number.isFinite)||R6_JOINTS.some(j=>!p.bones[j].every(Number.isFinite))||controls.some(j=>!offsets[j].every(Number.isFinite)))throw Error('Non-finite action sample');
  samples.push({frame:f,bones:p.bones,position:pos,jointPositions:offsets,ground:pos[1]+feet.y,air,support});
 }
 function writeOffsets(f,offsets,guard=false){
  const k=keyAt(actor,f,shot.start);k.jointPositions??={};
  for(const j of controls)if(!guard||!Object.hasOwn(k.jointPositions,j))k.jointPositions[j]=[...offsets[j]];
 }
 const guards=[start-1,end+1].filter(f=>f>=shot.start&&f<shot.end).map(f=>[f,sample(old,f),offsetsAt(f)]);
 for(const [f,v,offsets]of guards){writeKey(actor,f,shot.start,v.bones,v.position,true);writeOffsets(f,offsets,true)}
 // Respect original projects that include a redundant first frame key.
 for(const k of actor.keys||[])if(k.frame>=start&&k.frame<=end){
  if(k.bones)for(const j of R6_JOINTS)delete k.bones[j];
  if(k.jointPositions)for(const j of controls)delete k.jointPositions[j];
  delete k.position;
 }
 for(const k of samples){writeKey(actor,k.frame,shot.start,k.bones,k.position);writeOffsets(k.frame,k.jointPositions)}
 actor.keys=(actor.keys||[]).sort((a,b)=>a.frame-b.frame);
 // Descriptive, non-rendering clip metadata. Overlap trims old labels; baked keys remain authoritative.
 actor.actionClips=(actor.actionClips||[]).flatMap(c=>c.end<start||c.start>end?[c]:[...(c.start<start?[{...c,end:start-1}]:[]),...(c.end>end?[{...c,start:end+1}]:[])]);
 actor.actionClips.push({id,start,end,speed:sp,amplitude:amp,travel:move});actor.actionClips.sort((a,b)=>a.start-b.start);
 return {id,start,end,frames,seconds:frames/fps,truncated:frames<Math.round(len*fps),loop:def.loop,amplitude:amp,speed:sp,travel:move,travelMeters:Math.hypot(offset[0],offset[1]),samples};
}

/**
 * Native block gait. A planted leg rocks on the heel or toe of the measured
 * bevel. No change in world-space contact at weight transfer, and no lower
 * body motion from head turns, trunk gestures or asynchronous arm acting.
 * distance and travel are unscaled, local +Z. The last step closes the stance.
 */
export function groundR6(rig,bones,{distance=0,steps=1,progress=0,lift=.07,air=0,inPlace=false}={}){
 const n=Math.max(1,Math.round(steps)),t=clamp(progress,0,1)*(n+1),i=Math.min(n,Math.floor(t)),u=t-i,d=distance/n;
 const travel=d*(i===0?u*u*.5:i===n?n-.5*(1-u)**2:i-.5+u);
 const support=i%2?'L':'R',swing=support==='R'?'L':'R';
 const forward={};forward[support]=i*d;forward[swing]=d*mix(Math.max(i-1,0),Math.min(i+1,n),smooth(u));
 const pass=distance===0&&!inPlace?0:Math.sin(Math.PI*u)**2;
 const origin=new T.Vector3(...rig.torso.position),pivot=new T.Vector3(0,(rig.legs.L.position[1]+rig.legs.R.position[1])*.5,0);
 const trunk=new T.Quaternion(...rig.torso.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(...bones.torso)));
 const inv=trunk.clone().invert();
 const jointPositions={torso:pivot.clone().sub(pivot.clone().applyQuaternion(trunk)).toArray()};
 const limbs={};
 for(const side of ['L','R']){
  const leg=rig.legs[side],j='thigh.'+side,rel=travel-forward[side],dir=Math.sign(rel);
  const minY=Math.min(...leg.vertices.map(v=>v[1]));
  const sole=leg.vertices.filter(v=>v[1]<minY+.001);
  const zEdge=dir===0?0:Math.max(...sole.map(v=>v[2]*dir))*dir;
  // Solve the hip angle about this sole corner. Both corner pivots meet
  // continuously on the flat sole at mid-stance.
  let a=Math.asin(clamp(rel/-minY,-.95,.95));
  for(let k=0;k<4;k++){
    const c=Math.cos(a),s=Math.sin(a);
    a-=(zEdge*(1-c)-minY*s-rel)/(zEdge*s-minY*c);
  }
  const c=Math.cos(a),s=Math.sin(a);
  const bottom=Math.min(...leg.vertices.map(v=>v[1]*c-v[2]*s));
  const rise=side===swing?lift*pass:0;
  const pos=new T.Vector3(...leg.position);pos.y=rise-bottom-origin.y;
  const q=new T.Quaternion(...leg.quaternion).invert().multiply(inv).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a));
  bones[j]=new T.Euler().setFromQuaternion(q).toArray().slice(0,3);
  limbs[side]={pos,pitch:a};
 }
 const height=limbs[support].pos.y-rig.legs[support].position[1];
 for(const side of ['L','R']){
   const pos=limbs[side].pos;pos.y-=height;
   jointPositions['thigh.'+side]=pos.sub(pivot).applyQuaternion(inv).add(pivot).sub(new T.Vector3(...rig.legs[side].position)).toArray();
 }
 return {bones,jointPositions,travel,height:height+air,support,swing,pass,legPitch:[limbs.L.pitch,limbs.R.pitch]};
}
