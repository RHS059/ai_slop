import * as T from '../../key/studio/vendor/three.module.min.js';
import {prop,at,cut,cur,mix,fade,V,Q} from '../core.mjs';
import {sample,tracks} from '../../key/studio/timeline.js';
const {PI,sin,cos,min,max}=Math;
export const ramp=(u,a,b)=>min(1,max(0,(u-a)/(b-a)));
export const plus=(a,b)=>a.map((x,i)=>x+b[i]);
export const mul=(a,s)=>a.map(v=>s*v);
export const rot=(p,r)=>V(p).applyEuler(new T.Euler(...r,'YXZ')).toArray();
export const zero=[0,0,0], sides=[-1,1], D=PI/2;
export function move(id,f,step=3){
 let last=cur().end-cur().start-1,keys=[];
 for(let i=0;i<last;i+=step){let t=i/last;keys.push([t,...f(t)])}
 keys.push([1,...f(1)]);
 return prop(id,keys[0][1],keys[0][3]??1,keys[0][2]??zero,keys)
}
export function shot(b,stage,title,eye,target,fov=48,dolly=null,hour=13){
 let c={eye,target,fov};if(dolly)Object.assign(c,{endEye:dolly[0],endTarget:dolly[1],endFov:dolly[2]||fov});
 return cut(b,stage,c,title,hour)
}
export function arc(a,b,t,h=.28){return plus(mix(a,b,t),[0,4*t*(1-t)*h,0])}
export function burst(p,n=7,start=.1,span=.65,scale=1){
 for(let j=0;j<n;j++)move("glint",u=>{
  let a=j*2.4,d=start+.17*span*(j%3),t=ramp(u,d,d+span),r=(.12+.41*t)*scale;
  return [plus(p,[r*sin(a),r*cos(a)+.09*t,.17*scale*sin(j)]),[0,.22,.19+j+t],.001+scale*(.64+.38*(j%2))*sin(PI*t)]
 })
}
// Follow the ground-corrected R6 hand through a release, including its torso translation.
export function grip(a,side=-1,tip=[0,-.14,.122]){
 const seq=tracks(a,cur().start),name='upper_arm.'+(side<0?'R':'L');
 const torso=a.keys.filter(k=>k.jointPositions?.torso);
 return u=>{
  const f=cur().start+at(u),k=sample(seq,f);let dyn=zero;
  if(torso.length){
   let r=torso.findIndex(q=>q.frame>f);
   if(r<1)dyn=torso[r<0?torso.length-1:0].jointPositions.torso;
   else{let l=torso[r-1],v=torso[r];dyn=mix(l.jointPositions.torso,v.jointPositions.torso,ramp(f,l.frame,v.frame))}
  }
  let x=a.asset==='librarian'?.3246:.352854;
  let p=V([side*.176,-.525,0]).add(V(tip)).applyQuaternion(Q(k.bones[name])).add(V([side*x,.176426,0]));
  p.applyQuaternion(Q(k.bones.torso)).add(V([0,1.05858,0])).add(V(dyn));
  return p.multiplyScalar(k.scale).applyAxisAngle(V([0,1,0]),k.yaw).add(V(k.position)).toArray();
 }
}
