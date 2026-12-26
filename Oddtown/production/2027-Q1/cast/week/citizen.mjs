/** Call anywhere in a shot after core.init() and core.cut(). */
import fs from 'node:fs';
import {character} from './core.mjs';
const read=f=>JSON.parse(fs.readFileSync('key/studio/'+f+'.json'));
const faces=new Map(read('cast-assets').actors.map(p=>[p.id,p.face]));
const citizens=new Map(read('people').map(p=>[p.id,p]));
export function citizen(id,x=0,z=0,yaw=0,options={}){
 const p=citizens.get(id);
 if(!p)throw Error('Unknown citizen '+id);
 const {hatOff=false,accessory,...opts}=options;
 if(hatOff&&id!=='mayor_gilt')throw Error('Hat-off kit belongs to Mayor Gilt.');
 const actor=character(id,x,z,yaw,{face:id==='mayor_gilt'?'mean':'happy',scale:p.scale,...opts});
 if(hatOff)actor.accessory=p.accessory+'-bare';
 else if(accessory!==undefined)actor.accessory=accessory;
 const kit=citizens.get(actor.accessory?.replace(/^people-/,''))||p;
 const profile=faces.get(kit.id);
 for(const target of [actor,...(actor.keys||[])]){
  if(target.faceSlots?.mouth)target.faceSlots.mouth.mouthY=profile.mouthY;
  for(const eye of ['eye.L','eye.R'])if(target.faceSlots?.[eye]){
   Object.assign(target.faceSlots[eye],{eyeSpacing:profile.eyeSpacing,eyeY:profile.eyeY});
  }
 }
 return actor;
}
export const gilt=(...args)=>citizen('mayor_gilt',...args);
