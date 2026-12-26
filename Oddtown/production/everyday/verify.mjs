import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validate} from './key/studio/timeline.js';
const root='./key/studio/',read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const places=read(root+'places.json'),base=read(root+'project-base.json'),tags=[...Array.from({length:21},(_,i)=>'T'+String(i+1).padStart(2,'0')),'T99'];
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
 assert(!/_townBadge|_hallBadge|KEY DISTRICTS|KEY DESK|key_desk|key_district/.test(JSON.stringify(p)));
 if(!['T04','T05','T06','T07','T08','T14','T15','T21'].includes(tag))assert(!/winter_|cast-winter-r6/.test(JSON.stringify(p)),tag);
 for(const f of Object.values(p.assets))assert(fs.existsSync(root+f),tag+' '+f);
 for(const s of p.shots){assert(places[s.stage],s.stage);if(s.camera.endEye)assert(s.dynamicCamera)}
 if(tag==='T99')assert.deepEqual(p.shots.map(s=>s.stage),Object.keys(places));
 else {
  const raw=read('raw/'+tag+'/project.json');
  assert.equal(p.shots.length,raw.shots.length-(tag==='T14'?1:0),tag);assert.equal(p.frames,raw.frames,tag);
  assert.equal(p.captions.length,read('week/'+tag+'/captions.json').length);
 }
 console.log(tag,p.shots.length,'shots,',p.frames,'frames');
}
console.log(Object.keys(places).length,'locations verified');
if(fs.existsSync('masters.json')){
 const {createHash}=await import('node:crypto');
 const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 const masters=read('masters.json'),score=read('production.json');
 assert.equal(masters.music_sha256,score.sha256,'Default score mismatch');
 assert.equal(Object.keys(masters.episodes).length,21);
 if(fs.existsSync(score.source))assert.equal(hash(score.source),score.sha256,'Wrong default score');
 for(const [id,m] of Object.entries(masters.episodes)){
  const root='week/'+id+'/';
  assert.equal(hash(root+'project.json'),m.timeline_sha256,id+' changed timeline');
  assert.equal(hash(root+'captions.ass'),m.captions_sha256,id+' changed captions');
  assert.equal(m.music_sha256,score.sha256,id+' wrong music');
  const base='key/studio/audio/'+id;
  if(fs.existsSync(base+'.m4a')){
   const index=read(base+'.json'),size=fs.statSync(base+'.m4a').size;
   assert.equal(index.length,Math.ceil(m.frames*48000/m.fps/1024));
   assert(index.every(([start,n])=>start>0&&n>0&&start+n<=size));
  }
  if(fs.existsSync(root+'mix.wav'))assert.equal(hash(root+'mix.wav'),m.mix_sha256,id+' wrong audio');
 }
}
