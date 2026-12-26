import fs from 'node:fs';
import {init,cut,character,done} from './week/core.mjs';
const places=JSON.parse(fs.readFileSync('key/studio/places.json'));
const beats=Object.entries(places).map(([place,p],i)=>({place,start:i*2,end:i*2+2,text:p.story}));
fs.mkdirSync('week/T99',{recursive:true});
fs.writeFileSync('week/T99/beats.json',JSON.stringify({title:'Oddtown location tour',frames:beats.length*120,fps:60,beats},null,2));
init(99);
for(const [i,{place}] of beats.entries()){
  const {camera,label,actor,hour,facingDegrees}=places[place];
  const shot=cut(i+1,place,camera,label,hour);
  shot.dynamicCamera=Boolean(camera.endEye);
  character('joe',actor[0],actor[2],facingDegrees*Math.PI/180-.15,{face:'happy'});
}
done();
