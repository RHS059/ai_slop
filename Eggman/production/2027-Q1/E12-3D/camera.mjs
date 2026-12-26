import {art} from './kit.mjs';
import {loadCast} from './cast.mjs';
const {sin,cos,PI}=Math;
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(t,a,b){let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
export function stage(T,scene,role,loc,settings){
 const k=art(T,loc,{top:0x242b66,horizon:0xbc7573,mist:0x483871,light:0xffe8c9,bounce:0xa9b1de,key:[-.36,-.63,.84],fog:.055,...settings});
 scene.add(k.root);
 const V=(...p)=>new T.Vector3(...p);
 const cast=name=>{let a=loadCast(T,k.mat,name);scene.add(a.root);return a};
 const egg=cast('model'),co=role?cast(role):null;
 const eg=egg.bones,cg=co?.bones;
 const shade=(id,w,d,c=0x1e1a32)=>k.part(id,[0,0,.003],()=>k.cyl(0,0,0,1,.002,c,32,1,1));
 const shadows=[shade('Contact A'),shade('Contact B')];
 function plant(i,x,y,z,w,d,r=0){let a=shadows[i];a.position.set(x,y,z+.013);a.scale.set(w,d,1);a.rotation.z=r}
 function place(a,x,y,z,r,scale=.00838){
  a.root.position.set(x,y,z);a.root.rotation.set(0,0,r);a.root.scale.setScalar(scale);
 }
 function ik(a,s,goal,rx=-.79,ry=0,rz=a.root.rotation.z,leg=false){
  const side=s>0?'L':'R',r=a.root.rotation.z;
  const pole=leg?V(0,-1,0):V(s*.6,.38,-.96);
  pole.applyAxisAngle(V(0,0,1),r);
  a.chain(leg?'Leg':'Arm',side,goal.isVector3?goal:V(...goal),pole);
  a.angle(a.bones[(leg?'Foot.':'Hand.')+side],rx,ry,rz);
 }
 const local=(actor,x,y,z)=>actor.root.localToWorld(V(x,y,z).divideScalar(actor.root.scale.x));
 function poseEgg(t,tilt,turn,lean=0,nod=0){
  eg.Head.rotation.set(.047*sin(3.7*t)+tilt,.046*sin(t*2.08)+nod,.063*cos(3.29*t)+turn);
  eg.Moustache.rotation.set(.05*sin(6.4*t),.038*cos(t*7.9),.022*sin(5*t));
  eg.Body.rotation.x=.014*sin(3*t)+lean;
 }
 function focus(cam,eye,target,fov=50,roll=0){
  cam.position.set(...eye);cam.up.set(0,0,1);cam.lookAt(V(...target));cam.fov=fov;
  if(roll)cam.rotateZ(roll);
  const d=cam.position.distanceTo(V(...target));
  k.uni.depthBase.value=d*.38;k.uni.depthRange.value=Math.max(.42,d*1.62);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();scene.updateMatrixWorld(true)
 }
 function tick(f,cuts,d){
  const t=f/60,shot=cuts.findLastIndex(([a])=>t>=a),u=(t-cuts[shot][0])/((cuts[shot+1]?.[0]||d)-cuts[shot][0]),q=(a,b)=>ease(t,a,b);
  k.uni.time.value=t;return {t,shot,u,q};
 }
 return {k,egg,co,eg,cg,local,ik,place,plant,poseEgg,tick,focus,V};
}
