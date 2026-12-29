// Run with Node 22+ from any directory. All assets are read-only.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import * as T from '../studio/vendor/three.module.min.js';
import {forStage} from '../studio/pawns.mjs';

const xyz=o=>o.getWorldPosition(new T.Vector3());
const bounds=o=>new T.Box3().setFromObject(o,true);
const arms=['UpperArm','LowerArm','Hand'],legs=['UpperLeg','LowerLeg','Foot'],digits=['Digit0','Digit1','Digit2','Thumb'];
const tol=1e-5;
function mirrorGap(l,r){
  const a=l.clone(),b=r.clone();
  a.min.x=-l.max.x;a.max.x=-l.min.x;
  return Math.max(a.min.distanceTo(b.min),a.max.distanceTo(b.max));
}
const output=[];
for(const variant of ['Classic','Cannon']){
  const bytes=new Uint8Array(readFileSync(new URL('../studio/Egg-Pawn-'+variant+'.glb',import.meta.url))).buffer;
  const {actor,controls}=await forStage(T,variant,bytes);
  actor.updateMatrixWorld(true);
  const rest=bounds(actor), size=rest.getSize(new T.Vector3()),height=size.z;
  assert(Math.abs(height-2.15)<tol&&Math.abs(rest.min.z)<tol);
  assert(xyz(controls.Root).length()<tol);
  const eyes=[];
  actor.traverse(o=>{if(o.isMesh&&/^(Optic|Eye).*lens[LR]$/i.test(o.name))eyes.push(xyz(o))});
  assert.equal(eyes.length,2);
  assert(eyes.every(v=>v.y<-.25 && v.z>1.45));
  const joints=[...arms,...legs,...(variant==='Classic'?digits:[])];
  assert(controls.Body && controls.Root && controls[variant==='Classic'?'Head':'Optics']);
  let maxDelta=0, maxError=0, rows=[];
  for (const joint of joints){
    const a=controls[joint+'.L'],b=controls[joint+'.R'];
    assert(a&&b,joint);
    const pa=xyz(a),pb=xyz(b);
    assert(pa.x>0&&pb.x<0&&Math.hypot(pa.x+pb.x,pa.y-pb.y,pa.z-pb.z)<tol,joint);
    const a0=bounds(a),b0=bounds(b);
    const initA=a.quaternion.clone(),initB=b.quaternion.clone();
    a.rotateX(Math.PI/18);
    actor.updateMatrixWorld(true);
    assert(bounds(b).equals(b0),joint+' moved sibling');
    b.rotateX(Math.PI/18);
    actor.updateMatrixWorld(true);
    const a1=bounds(a),b1=bounds(b);
    assert(xyz(a).distanceTo(pa)<tol&&xyz(b).distanceTo(pb)<tol);
    const delta=a0.getCenter(new T.Vector3()).distanceTo(a1.getCenter(new T.Vector3()));
    const gap=Math.max(mirrorGap(a0,b0),mirrorGap(a1,b1));
    maxError=Math.max(maxError,gap);maxDelta=Math.max(maxDelta,delta);
    assert(delta>.0001,joint+' no motion');assert(gap<tol,joint+' '+gap);
    rows.push([joint,delta]);
    a.quaternion.copy(initA);b.quaternion.copy(initB);
    actor.updateMatrixWorld(true);assert(bounds(actor).equals(rest),joint+' failed to restore rest');
  }
  const p1=['Body',...arms.concat(legs,digits).flatMap(name=>[name+'.L',name+'.R'])];
  output.push({variant,height,floor:rest.min.z,forwardY:eyes[0].y,controlCount:Object.keys(controls).length,missingP1:p1.filter(n=>!controls[n]),sanitizedNames:p1.filter(n=>controls[n]&&controls[n].name!==n).length,pairedResponseCount:rows.length,peakMirrorGapMeters:maxError,peakShiftMeters:maxDelta,allRestored:true});
}
console.log(JSON.stringify(output,null,2));
