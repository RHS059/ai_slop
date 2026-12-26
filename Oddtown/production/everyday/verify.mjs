import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validate} from './key/studio/timeline.js';
const root='./key/studio/',read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const places=read(root+'places.json'),base=read(root+'project-base.json'),tags=['T01','T02','T03','T99'];
assert.equal(base.christmas,false);
for(const id of ['town','key_district','key_desk'])assert(!(id in base.assets));
for(const [id,s] of Object.entries(places)){
 const f=root+base.assets[id],data=fs.readFileSync(f);
 assert.equal(data.toString('ascii',0,4),'glTF');
 assert.equal(data.readUInt32LE(8),data.length);
 const names=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12))).nodes.map(n=>n.name||'').join('\n');
 assert(!/^gate\.|^DistrictGate|KEY DISTRICTS|KEY DESK|^KeyBox\.|^Gate\.Beacons/im.test(names),id);
 const {actor:[x,y,z],actorZone:{x:[l,r],z:[a,b]}}=s;
 assert(x>=l&&x<=r&&z>=a&&z<=b&&Number.isFinite(y),id);
 assert.equal(s.camera.eye.length,3);assert.equal(s.camera.target.length,3);
 assert(s.story&&s.anchor&&s.framing);
}
for(const tag of tags){
 const p=validate(read('week/'+tag+'/project.json'));
 assert(!p.christmas);
 assert(!/winter_|cast-winter-r6|_townBadge|_hallBadge|KEY DISTRICTS|KEY DESK/.test(JSON.stringify(p)));
 for(const f of Object.values(p.assets))assert(fs.existsSync(root+f),tag+' '+f);
 for(const s of p.shots){assert(places[s.stage],s.stage);if(s.camera.endEye)assert(s.dynamicCamera)}
 if(tag==='T99')assert.deepEqual(p.shots.map(s=>s.stage),Object.keys(places));
 else assert.equal(p.shots.length,{T01:21,T02:18,T03:15}[tag]);
 console.log(tag,p.shots.length,'shots,',p.frames,'frames');
}
console.log(Object.keys(places).length,'locations verified');
if(fs.existsSync('masters.json')){
 const {createHash}=await import('node:crypto');
 const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 for(const [id,m] of Object.entries(read('masters.json').episodes)){
  const root='week/'+id+'/';
  assert.equal(hash(root+'project.json'),m.timeline_sha256,id+' changed timeline');
  if(fs.existsSync(root+'mix.wav'))assert.equal(hash(root+'mix.wav'),m.mix_sha256,id+' wrong audio');
 }
}
