import fs from 'node:fs';
import {validate} from './key/studio/timeline.js';
const read=f=>JSON.parse(fs.readFileSync(f)),studio='key/studio/',base=read(studio+'project-base.json'),places=read(studio+'places.json');
const stages=read('./stage.json');
const tweak=fs.existsSync('./block.mjs')?await import('./block.mjs'):null;
for(const tag of process.argv.slice(2)){
 if(!/^T0[123]$/.test(tag))throw Error('First three only');
 const src='./raw/'+tag+'/',p=read(src+'project.json'),plan=stages[tag];
 if(!plan||plan.length!==p.shots.length)throw Error(tag+' expected '+p.shots.length+' settings');
 p.christmas=false;
 p.captions=read('week/'+tag+'/captions.json');
 for(const [i,s] of p.shots.entries()){
  const item=plan[i];Object.assign(s,typeof item==='string'?{stage:item}:item);
  const key=s.stage;
  if(['town','key_district','key_desk','shelter'].includes(key))throw Error('Gate '+key);
  p.assets[key]=base.assets[key]||'./models/places/'+key+'.glb';p.assetKinds[key]='stage';
  if(['canteen','kitchen','porch'].includes(key)||places[key]?.indoor)s.lighting='indoor';
  s.subjects=s.subjects.filter(a=>!/^winter_|_(town|hall)Badge$/.test(a.asset));
  for(const a of s.subjects)for(const k of [a,...(a.keys||[])])if(k.outfitTexture?.includes('cast-winter-r6'))delete k.outfitTexture;
  s.title=s.title.replace(/Christmas box/ig,'box');
 }
 if(tweak?.block)await tweak.block(p,tag);
 const needs=new Set(p.shots.flatMap(s=>[s.stage,...s.subjects.map(a=>a.asset)]));
 for(const k in p.assets)if(!needs.has(k)){delete p.assets[k];delete p.assetKinds[k]}
 for(const k of needs)if(!fs.existsSync(studio+p.assets[k]))throw Error('missing '+k);
 const text=JSON.stringify(validate(p));
 if(/winter_|cast-winter|_townBadge|_hallBadge|KEY DISTRICTS|KEY DESK/.test(text))throw Error('leaked old set');
 fs.writeFileSync('week/'+tag+'/project.json',text);
 console.log(tag,p.shots.length,p.frames,Array.from(new Set(p.shots.map(s=>s.stage))));
}
