import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validate,tracks,sample} from '../key/studio/timeline.js';
import {dressSet,passenger,crowd,shootBasket,townPlaces,weather} from './townsets.mjs';
const read=f=>JSON.parse(fs.readFileSync('key/studio/'+f+'.json'));
const project=read('project-base'),catalog=read('asset-catalog'),places=read('places');
const names=Object.keys(townPlaces);
Object.assign(project,{title:'Town sets smoke test',shots:[],captions:[],frames:names.length*180});
const models=new Map();
for(const [key,path] of Object.entries(project.assets)){
 if(!path.includes('models/townsets/'))continue;
 assert.equal(catalog.assets[key],path);
 const b=fs.readFileSync('key/studio/'+path);
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);
 const size=b.readUInt32LE(12),model=JSON.parse(b.toString('utf8',20,20+size));
 assert.equal(model.buffers[0].byteLength,b.length-28-size);
 for(const view of model.bufferViews)assert(view.byteOffset+view.byteLength<=model.buffers[0].byteLength);
 for(const mesh of model.meshes)for(const prim of mesh.primitives){
  const a=model.accessors[prim.attributes.POSITION];
  assert(a.count>0&&a.min.every(Number.isFinite)&&a.max.every(Number.isFinite));
 }
 models.set(key,model);
}
assert.equal(models.size,37);
for(const [i,key] of names.entries()){
 const place=places[key];assert.deepEqual(place,catalog.places[key]);
 for(const [axis,index] of [['x',0],['z',2]]){
  const [min,max]=place.actorZone[axis];assert(place.actor[index]>=min&&place.actor[index]<=max,key);
 }
 const shot={stage:key,start:i*180,end:i*180+180,camera:place.camera,subjects:[]};project.shots.push(shot);
 dressSet(shot);
 for(const id of shot.stageHide)assert(models.get(key).nodes.some(node=>node.name===id),id);
 if(key==='sports'){
  const b=shootBasket(shot);const [x,y,z]=b.keys[76].position;
  assert(Math.abs(x-.856)<1e-5&&Math.abs(y-2.799)<1e-5&&Math.abs(z+4.15)<1e-5);assert(crowd(shot).length>25);
 }
 if(key==='lake')weather(shot,{rain:true});
 if(['train_inside','bus_inside','boat_deck'].includes(key)){
  for(const side of [-1,1])passenger(shot,'joe',side,1);
 }
 for(const a of shot.subjects){
  assert(project.assets[a.asset],a.asset);
  const ctl=Object.keys(a.bones||{});
  if(models.has(a.asset))for(const c of ctl)assert(models.get(a.asset).nodes.some(node=>node.extras?.control===c),c);
  const t=tracks(a,shot.start);
  for(let j=shot.start;j<shot.end;j++){
   const pose=sample(t,j);assert(pose.position.every(Number.isFinite)&&pose.rotation.every(Number.isFinite)&&pose.scale>0);
  }
 }
}
validate(project);
console.log('Verified 15 stages, 22 props, all controls and 2,700 frames of motion.');
