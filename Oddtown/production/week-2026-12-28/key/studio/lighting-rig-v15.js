import * as T from './vendor/three.module.min.js';
import {createAtmosphere,defaultTimeForStyle} from './sky-atmosphere-v15.js';
export const defaultGrade={saturation:1.24,shadows:.55,skyAmbient:1.15};
export const gradeFilter=g=>'saturate('+g.saturation.toFixed(3)+') contrast('+(1+g.shadows*.21).toFixed(3)+')';
export const lightProfiles={
 day:{bg:0x80c5ff,sky:0xe9f5ff,ground:0x9a9fa6,hemi:1.35,environment:.36,environmentColor:0xffffff,key:0xffffff,keyPower:1.95,fill:0xf2f7ff,fillPower:.64,rim:0xf5faff,rimPower:.95},
 indoor:{bg:0xb3c6d9,sky:0xeaf2ff,ground:0xa2a3aa,hemi:1.25,environment:.22,environmentColor:0xffffff,key:0xffffff,keyPower:1.9,fill:0xeff6ff,fillPower:.65,rim:0xf5faff,rimPower:.9},
 night:{bg:0x172f62,sky:0x9fbaff,ground:0x4d668e,hemi:.83,environment:.12,environmentColor:0x98b5e8,key:0xffffff,keyPower:1.83,fill:0xd8e7ff,fillPower:.61,rim:0x9cbdff,rimPower:1.07},
 rescue:{bg:0x172f62,sky:0xa9c3ff,ground:0x57709b,hemi:.95,environment:.18,environmentColor:0xf4f8ff,key:0xffffff,keyPower:2.0,fill:0xe8f2ff,fillPower:.68,rim:0xb4d3ff,rimPower:1.13}
};

export function createLightingRig(scene){
const skyDome=createAtmosphere(scene);let atmosphere=null,styleName='day';
// Neutral sky ambient for all outdoor scenes, broad camera-relative 3-point lights.
// Directional lights emulate a large soft source, not a yellow point next to a face.
const hemi=new T.HemisphereLight(0xe9f5ff,0x939ba9,1.25);
const key=new T.DirectionalLight(0xffffff,1.90),fill=new T.DirectionalLight(0xf1f7ff,.58),rim=new T.DirectionalLight(0xeaf5ff,.92);
// The celestial globals provide the direct lighting and world shadows. Camera-relative
// key/fill/rim remain diffuse support, never a second directional shadow source.
const sunLight=new T.DirectionalLight(0xfff7e7,0),moonLight=new T.DirectionalLight(0xb8d1ff,0);
for(const light of [sunLight,moonLight]){light.castShadow=false;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:260});light.shadow.normalBias=.045;light.shadow.bias=-.0001;light.shadow.radius=2.6;}
scene.add(hemi,key,key.target,fill,fill.target,rim,rim.target,sunLight,sunLight.target,moonLight,moonLight.target);
function setSceneLight(s,cv,g){
 const style=s.lighting||(['hall','bathroom'].includes(s.stage)?'indoor':s.stage==='shelter'?'night':'day'),l=lightProfiles[style]||lightProfiles.day;
 const hour=Number.isFinite(s.timeOfDay)?s.timeOfDay:defaultTimeForStyle(style),a=skyDome.update(hour,cv.eye,{moonPhase:s.moonPhase??1,overcast:!!s.overcast});atmosphere=a;styleName=style;scene.background.copy(a.horizon);hemi.color.copy(a.ambient);hemi.groundColor.copy(a.ground).lerp(new T.Color(0xc4a083),.32*(1-a.sunStrength));hemi.intensity=l.hemi*g.skyAmbient*(1-.25*g.shadows)*(style==='indoor'?.72+a.ambientStrength*.28:(a.overcast?a.ambientStrength*.86:Math.max(a.ambientStrength*.76,.48*(1-.75*a.sunStrength))));sunLight.color.setHex(0xffffff).lerp(a.glow,.14*(1-a.sunDirection.y));sunLight.intensity=a.sunPower*.91*(style==='indoor'?.45:1);moonLight.color.setHex(0xc6d9ff);moonLight.intensity=a.moonPower*1.14*(style==='indoor'?.30:1);sunLight.castShadow=sunLight.intensity>.002;moonLight.castShadow=moonLight.intensity>.002&&!sunLight.castShadow;
 const daylight=style==='indoor'?1:.28+.72*a.sunStrength;const support=style==='indoor'?1:a.overcast?.83:a.sunPower>.15?.45:a.moonPower>.02?.58:.48;const dusk=1-T.MathUtils.smoothstep(a.sunStrength,.15,.64);key.color.setHex(l.key).lerp(a.ambient,.08*(1-a.sunStrength)).lerp(new T.Color(0xffead6),dusk*.42);key.intensity=l.keyPower*daylight*support+(style==='indoor'?0:dusk*.55);fill.color.setHex(l.fill);fill.intensity=l.fillPower*(1-.58*g.shadows)*support*(style==='indoor'?1:.40+.60*a.sunStrength);rim.color.setHex(l.rim);rim.intensity=l.rimPower*support*(style==='indoor'?1:.36+.64*a.sunStrength);
 const focus=new T.Vector3(...cv.target),forward=new T.Vector3(cv.eye[0]-cv.target[0],0,cv.eye[2]-cv.target[2]);if(forward.lengthSq()<1e-5)forward.set(0,0,1);forward.normalize();
 const right=new T.Vector3(forward.z,0,-forward.x);
 const set=(light,a,b,h)=>{light.target.position.copy(focus);light.position.copy(focus).addScaledVector(forward,a).addScaledVector(right,b);light.position.y+=h;light.target.updateMatrixWorld();};
 const keyHeight=style==='indoor'?15:6+9*Math.max(0,a.sunDirection.y);set(key,13.0,-10,keyHeight);set(fill,11,12,7);set(rim,-12,3.8,13);const span=T.MathUtils.clamp(new T.Vector3(...cv.eye).distanceTo(focus)*1.6,7,35);for(const [light,d] of [[sunLight,a.sunDirection],[moonLight,a.moonDirection]]){light.target.position.copy(focus);light.position.copy(focus).addScaledVector(d,100);light.target.updateMatrixWorld(true);Object.assign(light.shadow.camera,{left:-span,right:span,bottom:-span,top:span});light.shadow.camera.updateProjectionMatrix()}
}
function effects(){const a=atmosphere;if(!a)return {};const direction=sunLight.intensity>.002?sunLight:moonLight.intensity>.002?moonLight:null;const twilight=a.hour<8||a.hour>16;const night=a.hour<5.5||a.hour>19;const density=a.overcast?.026:night?.019:twilight?.015:.009;return {directional:direction,density:styleName==='indoor'?.009:density,fogColor:a.ambient.clone().multiplyScalar(night?.52:1),hour:a.hour,daylight:a.sunStrength,overcast:a.overcast};}
return {setSceneLight,effects,skyDome,sunLight,moonLight,lights:[hemi,key,key.target,fill,fill.target,rim,rim.target,sunLight,sunLight.target,moonLight,moonLight.target]};
}
