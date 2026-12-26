// Apply restaging to one or more cuts from read-only imported motion tracks.
import fs from 'node:fs';
import {validate} from './key/studio/timeline.js';
const read=f=>JSON.parse(fs.readFileSync(f)),studio='key/studio/',base=read(studio+'project-base.json'),places=read(studio+'places.json');
for(const tag of process.argv.slice(2)){
 if(!/^T(0[4-9]|1[0-9]|2[01])$/.test(tag))throw Error('Expected an episode T04–T21');
 const n=Number(tag.slice(1)),part=n<13?'04':'13',stages=read('./stage'+part+'.json'),tweak=await import('./block'+part+'.mjs');
 const src='./raw/'+tag+'/',p=read(src+'project.json'),plan=stages[tag];
 if(!plan||plan.length!==p.shots.length)throw Error(tag+' expected '+p.shots.length+' settings');
 const winter=[4,5,6,7,8,14,15,21].includes(n);
 p.christmas=false;
 p.captions=read('week/'+tag+'/captions.json');
 for(const [i,s] of p.shots.entries()){
  const item=plan[i];Object.assign(s,typeof item==='string'?{stage:item}:item);
  const key=s.stage;
  if(!key||['town','key_district','key_desk'].includes(key))throw Error('Gate '+key);
  p.assets[key]=base.assets[key]||'./models/places/'+key+'.glb';p.assetKinds[key]='stage';
  if(places[key]?.indoor)s.lighting='indoor';
  else if(s.lighting==='indoor'&&!item.lighting)s.lighting=s.timeOfDay<7||s.timeOfDay>18?'night':'day';
  if(s.camera.endEye||s.camera.endTarget)s.dynamicCamera=true;
  s.subjects=s.subjects.filter(a=>!(/_(town|hall)Badge$/.test(a.asset)||!winter&&/^winter_/.test(a.asset)));
  if(!winter)for(const a of s.subjects)for(const k of [a,...(a.keys||[])])if(k.outfitTexture?.includes('cast-winter-r6'))delete k.outfitTexture;
 }
 if(tweak?.block)await tweak.block(p,tag);
 const needs=new Set(p.shots.flatMap(s=>[s.stage,...s.subjects.map(a=>a.asset)]));
 for(const k in p.assets)if(!needs.has(k)){delete p.assets[k];delete p.assetKinds[k]}
 for(const k of needs)if(!fs.existsSync(studio+p.assets[k]))throw Error('missing '+k);
 const text=JSON.stringify(validate(p));
 if(/_townBadge|_hallBadge|KEY DISTRICTS|KEY DESK|key_district|key_desk/.test(text)||!winter&&/winter_|cast-winter/.test(text)||p.christmas)throw Error('leaked old set');
 fs.writeFileSync('week/'+tag+'/project.json',text);
 console.log(tag,p.shots.length,p.frames,Array.from(new Set(p.shots.map(s=>s.stage))));
}
