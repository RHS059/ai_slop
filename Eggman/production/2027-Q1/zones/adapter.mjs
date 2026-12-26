// Use the native E03 runner, shader library, camera and motion tracks.
// The original episode files are read-only.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {zoneIds} from './index.mjs';
const dir=import.meta.dirname;
const engine=path.resolve(process.env.STUDIO_FILM||path.join(dir,'../studio-film'),'full/engine');
if(!zoneIds.includes(process.env.ZONE))throw Error('Set ZONE to '+zoneIds.join(', '));
let runner=fs.readFileSync(path.join(engine,'run.mjs'),'utf8');
function once(a,b){
 const pieces=runner.split(a);
 if(pieces.length!==2)throw Error('E03 runner changed. Check '+a);
 runner=pieces[0]+b+pieces[1];
}
const mod=p=>JSON.stringify(pathToFileURL(p).href);
once("'./shader.mjs'",mod(path.join(engine,'shader.mjs')));
once("'./passes.mjs'",mod(path.join(engine,'passes.mjs')));
runner=runner.replaceAll('import.meta.dirname',JSON.stringify(engine));
runner="import {createZone} from "+mod(path.join(dir,'index.mjs'))+";\n"+runner;
once('for(const b of data.batches){',`const zone=createZone(T,process.env.ZONE);
hero.add(zone.root);
const keep=new Set((process.env.KEEP_LAYERS||'hero,vehicle,base').split(','));
for(const b of data.batches){
 if(!keep.has(b.layer))continue;`);
once('(background?land:hero).add(mesh);','mesh.layers.enable(2);hero.add(mesh);');
once(' if(useShadow){',` zone.seek(clock.value);
 zone.setDepth(origin.value,span.value);
 if(process.env.ZONE_CAMERA)zone.frameCamera(cam,clock.value,process.env.ZONE_CAMERA);
 if(useShadow)zone.shadows(renderer,hero,1024);
 if(useShadow){`);
once(' if(close){',' if(false){');
once(' if(close)renderer.render(blur,flat);else if(!bay)renderer.render(skies,flat);','');
once("'qa-'+width+'-'+f+'.jpg'","'zone-'+zone.id+'-'+width+'-'+f+'.jpg'");
once("mode==='all'?'timings.json':'timings-'+list[0]+'.json'","'zone-'+zone.id+'-'+list[0]+'.json'");
const resolved=path.join(dir,'.e03-'+process.pid+'.mjs');
fs.writeFileSync(resolved,runner,{flag:'wx'});
try{await import(pathToFileURL(resolved))}finally{fs.unlinkSync(resolved)}
