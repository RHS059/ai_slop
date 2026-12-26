import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const studio=path.resolve(process.env.STUDIO_FILM||path.join(import.meta.dirname,'../../studio-film'));
const T=await import(pathToFileURL(path.join(studio,'town/Town-Source/key/studio/vendor/three.module.min.js')));
import {shoot} from './scene.mjs';
const production=shoot(T,new T.Scene()),cam=new T.PerspectiveCamera(43,.5625,.03,400),{sonic,plane,saddle}=production;
let hand=[[],[]],gear=[],wheel=[],contact=[],replay=[];
for(let f=0;f<1920;f++){
 const shot=production.frame(cam,f);
 const t=f/60;
 if(sonic.root.visible&&t<27.66){
  for(const [i,d] of ['R','L'].entries()){
   if(i===1&&t>1.46&&t<4.46)continue;
   const fingers=sonic.bones['Hand.'+d];
   const pt=plane.worldToLocal(fingers.getWorldPosition(new T.Vector3()));
   let z=-100;const inv=plane.matrixWorld.clone().invert();
   fingers.traverse(o=>{if(o.isMesh){
     const a=o.geometry.attributes.position,m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),v=new T.Vector3();
     for(let j=0;j<a.count;j++)z=Math.max(z,v.fromBufferAttribute(a,j).applyMatrix4(m).z);
   }});
   hand[i].push(z-1.91968);
  }
 }
 if(t>=27.15&&t<32.04){
   const p=plane.localToWorld(new T.Vector3(1.711,-.674,1.121));
   gear.push(saddle.position.z+.0435-(p.z-.101));
   if(t>=29.56)wheel.push(plane.localToWorld(new T.Vector3(-1.577,-.674,.853)).z-.395);
 }
}
const bounds=(a,low,high)=>{
  const min=Math.min(...a),max=Math.max(...a);
  assert(a.length&&min>=low&&max<=high);
  return {frames:a.length,min,max};
};
const report={
  fps:60,
  units:'Scene units. Positive finger and saddle measurements indicate pad compression. Positive tire measurements indicate ground clearance.',
  rightGlove:bounds(hand[0],-.0001,.022),leftGloveOutsideSignal:bounds(hand[1],-.0001,.022),
  axleAtSeat:bounds(gear,0,.003),rightTireAtTouchdown:bounds(wheel,-.005,.001)
};
fs.writeFileSync(path.join(import.meta.dirname,'proof/contacts.json'),JSON.stringify(report,null,2)+'\n');
console.log(report);
