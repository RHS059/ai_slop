import {extra} from "./block04extra.mjs";
export async function block(p,tag) {
 extra(p,tag);
 if(tag==='T04'){
  for(const i of [6,10,13,14]){const c=p.shots[i].camera;c.eye[2]*=i===6?1.16:1.31;c.target[1]-=.11;}
  for(const s of p.shots){
   s.subjects=s.subjects.filter(a=>!a.asset.startsWith('winter_')||a.asset==='winter_joe');
   for(const a of s.subjects)if(a.asset!=='joe')for(const k of [a,...(a.keys||[])])delete k.outfitTexture;
   if(s.stage==='park'&&s.camera.eye[2]>4){
    const c=s.camera,d=c.eye[2]-c.target[2];c.eye[0]-=d*.205;c.eye[2]-=.10;
   }
  }
 }
}
