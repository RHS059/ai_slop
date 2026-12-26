// All checks run from the unpacked studio root. This check never edits a project.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {validate} from './key/studio/timeline.js';
import './verify.mjs';
import './week/test-townsets.mjs';

const read = file => JSON.parse(fs.readFileSync(file,'utf8'));
const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const dir = 'key/studio/', catalog = read(dir+'asset-catalog.json');
const places = read(dir+'places.json'), base = read(dir+'project-base.json');
const {actors} = read(dir+'cast-assets.json'), hair = read(dir+'models/accessories/hair-accessories.json');
const profiles = read(dir+'people.json'), episodes = read('episodes.json');
const original = ['joe','friend','rich','clerk','mayor','woman-2','extra2'];
const ids = new Set([...original, ...profiles.map(a=>a.id)]);
assert.equal(ids.size,29);
assert.equal(actors.length,29);
assert.equal(Object.keys(places).length,78);
assert.deepEqual(places,catalog.places);
assert.equal(Object.keys(hair).filter(k=>k.startsWith('people-')).length,23);

function model(file) {
  const f=path.resolve(dir,file);
  assert(f.startsWith(path.resolve(dir)+path.sep),file);
  const raw=fs.readFileSync(f);
  assert.equal(raw.toString('ascii',0,4),'glTF',file);
  assert.equal(raw.readUInt32LE(8),raw.length,file);
  return JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
}
for(const id of ids) {
  const actor=actors.find(a=>a.id===id);
  assert(actor,id);
  const mesh=model(actor.file);
  assert(mesh.meshes.length>=6,id);
  assert.equal(base.assetKinds[id],'actor',id);
  assert.equal(catalog.assetKinds[id],'actor',id);
  for(const source of [base,catalog]) assert.equal(path.normalize(source.assets[id]),path.normalize(actor.file),id);
  assert.equal(hair[actor.accessory].file,actor.accessoryFile,id);
  model(actor.accessoryFile);
}
model(hair['people-mayor_gilt-bare'].file);
for(const [id,place] of Object.entries(places)) {
  for(const suffix of place.camera.endEye?['','-start','-end']:['']) {
    const jpg=fs.readFileSync('scouts/'+id+suffix+'.jpg');
    assert(jpg.length>1000 && jpg.readUInt16BE(0)===0xffd8,id);
  }
}
const html=fs.readFileSync(dir+'workbench.html','utf8');
const routes=[19,20].map(version=>{
  const js=fs.readFileSync(dir+'workbench-v'+version+'.js','utf8');
  return JSON.parse(js.match(/const namedProjectFiles=Object\.freeze\((.*?)\);/)[1]);
});
assert.deepEqual(...routes);
assert(episodes.length===23||episodes.length===24);
assert.equal(Object.keys(routes[0]).length,episodes.length+3);
function inspect(id) {
  assert(html.includes('<option value="'+id+'">'),id);
  const project = validate(read(dir+routes[0][id]));
  assert.equal(project.fps,60,id);
  for(const file of Object.values(project.assets)) model(file);
  return project;
}
assert.equal(inspect('tour').shots.length,78);
assert.equal(inspect('townsets').shots.length,18);
assert.equal(inspect('people').shots.length,24);
const originals=read('masters.json').episodes;
for(const [i,item] of episodes.entries()) {
  const id='T'+String(i+1).padStart(2,'0'), folder='week/'+id+'/';
  assert.equal(item.id,id);
  const project=inspect(id);
  const story=read(folder+'beats.json');
  assert.equal(project.frames,story.frames,id);
  assert.equal(project.frames,item.frames,id);
  assert.equal(project.shots.length,item.shots,id);
  assert.equal(project.captions.length,item.captions,id);
  if(i>=21){
    assert.deepEqual(project.captions,read(folder+'captions.json'),id);
    assert.equal(project.captions.length,fs.readFileSync(folder+'captions.ass','utf8').match(/^Dialogue:/gm).length,id);
    for(const f of ['scene.mjs','props.mjs','subtitles.mjs','narration.txt'])assert(fs.existsSync(folder+f),id+' '+f);
  } else {
    const audio=dir+'audio/'+id;
    if(fs.existsSync(audio+'.m4a')){
      assert.equal(sha(audio+'.m4a'),originals[id].playback_m4a_sha256,id);
      assert.equal(sha(audio+'.json'),originals[id].playback_index_sha256,id);
    }
  }
}
console.log('Q1 verified • 78 locations • 29 actors • '+episodes.length+' editable stories • 3 tours');

