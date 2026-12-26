/** V18 exterior house window and interior practical lighting.
 * Drop into studio/ beside vendor/. Call AFTER applyStageMaterials and createStageLights,
 * and before animation first moves doors. No source geometry/transform/actor material changes.
 *   const houses=createHouseInteriorLights(stage,{assetId,maxDoorLights:2});
 *   houses.update({hour:effects.hour,daylight:effects.daylight,focus:view.target,cameraPosition:view.eye});
 *   houses.dispose(); // before disposing stage practical controller
 *
 * Open doorway practicals use a stage-only punctual BRDF light contribution, NOT global
 * PointLights. World-space portal and light directions come from actual named source hinge
 * transforms/bounds. Light is clipped behind its doorway plane, with a restrained distance
 * falloff, so nearby actors or outdoor ground cannot receive a yellow cast.
 */
import * as THREE from './vendor/three.module.min.js';
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const smooth=(a,b,x)=>{const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const WARM=new THREE.Color('#FFDFAC'),WARM_BASE=new THREE.Color('#C2A171'),INTERIOR=new THREE.Color('#FFE6C5');
const SUPPORTED=new Set(['bluehouse','mansion','town','shelter','robloxia_procedural','robloxia-procedural']);
const controls=new WeakMap();
function vec(v,fallback=new THREE.Vector3()){if(v?.isVector3)return v;if(Array.isArray(v))return new THREE.Vector3(...v);if(v?.x!==undefined)return new THREE.Vector3(v.x,v.y,v.z);return fallback;}
function shaderMaterial(m){return m?.isMeshStandardMaterial||m?.isMeshPhysicalMaterial;}
export function identifyHouseWindow(mesh,material=mesh?.material){
 if(!mesh?.isMesh||!shaderMaterial(material))return false;
 const n=norm(mesh.name),g=norm(mesh.geometry?.name),m=String(material.name||'').toLowerCase();
 // Exact legacy GLB grouping: glass used elsewhere is explicitly excluded.
 if((m==='glass'||m==='glasswarm')&&[n,g].some(x=>x==='windowspanesglass'||x==='windowspanesglasswarm'))return true;
 // Procedural model: module WindowGlass or actual child of a named Window... node.
 if(m.startsWith('glass|')&&(/^modulewindowglass\d+$/.test(g)||/window.*glass$/.test(n)&&/window/.test(norm(mesh.parent?.name))))return true;
 return false;
}
export function houseNightWeight(hour=12,daylight=null){
 const h=((Number(hour)||0)%24+24)%24;
 // Normal daylight and even dark overcast midday never turn on house lights.
 const byHour=h>=19.5||h<=5.1?1:h>16.8?smooth(16.8,19.5,h):h<7.6?1-smooth(5.1,7.6,h):0;
 const d=Number.isFinite(daylight)?THREE.MathUtils.clamp(daylight,0,1):0;
 return byHour*(.80+.20*(1-d));
}
function isLegacyDoor(o){return !o.isMesh&&o.children?.some(c=>c.isMesh)&&/^(?:bluehousedoor|mansiondoor|neighbora?door|neighborbdoor|backgroundhouse\d+door|hilltopmanordoor|shelterdoor)$/.test(norm(o.name));}
function isProceduralDoor(o){return !o.isMesh&&o.children?.some(c=>c.isMesh)&&/(?:entry|doubleentry[lr])hinge$/.test(norm(o.name));}
function findRoomRoot(o){for(let p=o.parent;p;p=p.parent)if(/^(?:House|Civic)\|/.test(p.name||''))return p;return null;}
function localDoorBounds(pivot){
 const inv=pivot.matrixWorld.clone().invert(),b=new THREE.Box3(),temp=new THREE.Matrix4();let best=null,bestArea=0;
 pivot.traverse(o=>{if(!o.isMesh||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!o.geometry.boundingBox)return;
  temp.multiplyMatrices(inv,o.matrixWorld);const q=o.geometry.boundingBox.clone().applyMatrix4(temp),size=q.getSize(new THREE.Vector3());
  if(size.x*size.y>bestArea){bestArea=size.x*size.y;best=q.clone()}b.union(q);
 });
 return best||b;
}
function collectDoors(root,allMeshes){
 const doors=[];root.traverse(o=>{
  if(!isLegacyDoor(o)&&!isProceduralDoor(o))return;
  const proc=isProceduralDoor(o),prefix=norm(o.name).replace(/door$/,'');
  const roomRoot=proc?findRoomRoot(o):null;
  // Source town/shelter background door faces may sit on solid facades. Do not simulate
  // impossible interiors: windows glow, but a practical requires a real room shell.
  const interior=proc?!!roomRoot:allMeshes.some(m=>norm(m.name).startsWith(prefix+'interiorfloor'));
  const b=localDoorBounds(o);if(!b||b.isEmpty())return;
  const size=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());if(size.x<.45||size.y<1)return;
  const rest=new THREE.Quaternion(); // actual source hinges are identity relative their parent
  // Preserve arbitrary initial stage placement. Door dynamic observation never mutates it.
  const door={name:o.name,pivot:o,prefix,roomRoot,interior,localBounds:b.clone(),width:size.x,height:size.y,localPlane:new THREE.Vector3(c.x,b.min.y+size.y*.58,0),localLight:new THREE.Vector3(c.x,b.min.y+size.y*.77,-1.13),rest,position:new THREE.Vector3(),plane:new THREE.Vector3(),outward:new THREE.Vector3(0,0,1),angle:0,openFactor:0,power:0,radius:size.y>2.55?3.65:3.30,active:false};
  doors.push(door);
 });return doors;
}
function sourceInsideMesh(mesh,doors){
 if(!shaderMaterial(mesh.material)||identifyHouseWindow(mesh))return false;
 const nm=norm(mesh.name);
 for(const d of doors){
  if(!d.interior)continue;
  if(d.roomRoot){for(let p=mesh;p;p=p.parent)if(p===d.roomRoot)return true;}
  else if(nm.startsWith(d.prefix)&&/(?:walls|interiorfloor|innerpanel|base|steps|columns|portico|door)/.test(nm.slice(d.prefix.length)))return true;
 }
 return false;
}
function transformPortal(d){
 const matrix=new THREE.Matrix4().compose(d.pivot.position,d.rest,d.pivot.scale);
 if(d.pivot.parent)matrix.premultiply(d.pivot.parent.matrixWorld);
 d.position.copy(d.localLight).applyMatrix4(matrix);d.plane.copy(d.localPlane).applyMatrix4(matrix);d.outward.set(0,0,1).transformDirection(matrix);
 d.angle=2*Math.acos(THREE.MathUtils.clamp(Math.abs(d.pivot.quaternion.dot(d.rest)),0,1));
 d.openFactor=smooth(.12,.88,d.angle);
}
export function createHouseInteriorLights(stageRoot,{assetId='',maxDoorLights=2}={}){
 if(!stageRoot?.isObject3D)throw Error('house interior lighting requires a positioned stage Object3D');
 if(controls.has(stageRoot))return controls.get(stageRoot);
 const enabled=!assetId||SUPPORTED.has(String(assetId));
 const N=THREE.MathUtils.clamp(Math.round(maxDoorLights||2),1,3);
 stageRoot.updateWorldMatrix(true,true);const meshes=[];
 if(enabled)stageRoot.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.userData.foliageDetailV15)meshes.push(o)});
 const windows=[],doorBindings=[],windowMats=new Map(),interiorMats=new Map(),doorMeshes=[];
 const doors=collectDoors(stageRoot,meshes);for(const d of doors)transformPortal(d);
 const uniforms={
  uHouseInteriorPos:{value:Array.from({length:N},()=>new THREE.Vector3())},
  uHousePortalPos:{value:Array.from({length:N},()=>new THREE.Vector3())},
  uHousePortalNormal:{value:Array.from({length:N},()=>new THREE.Vector3(0,0,1))},
  uHouseInteriorPower:{value:new Float32Array(N)},
  uHouseInteriorRadius:{value:new Float32Array(N)}
 };
 const declarations=`uniform vec3 uHouseInteriorPos[${N}];uniform vec3 uHousePortalPos[${N}];uniform vec3 uHousePortalNormal[${N}];uniform float uHouseInteriorPower[${N}];uniform float uHouseInteriorRadius[${N}];`;
 const color=`vec3(${INTERIOR.r.toFixed(6)},${INTERIOR.g.toFixed(6)},${INTERIOR.b.toFixed(6)})`;
 const linkedContribution=`
#if defined(RE_Direct)
 for(int iHouseLight=0;iHouseLight<${N};iHouseLight++){
  float pHouse=uHouseInteriorPower[iHouseLight];
  if(pHouse>.0001){
   vec3 portalView=(viewMatrix*vec4(uHousePortalPos[iHouseLight],1.)).xyz;
   vec3 outwardView=normalize(mat3(viewMatrix)*uHousePortalNormal[iHouseLight]);
   float depthInside=-dot(geometryPosition-portalView,outwardView);
   vec3 pView=(viewMatrix*vec4(uHouseInteriorPos[iHouseLight],1.)).xyz;
   vec3 dHouse=pView-geometryPosition;float distHouse=length(dHouse);
   float rangeHouse=uHouseInteriorRadius[iHouseLight];
   // Local punctual falloff, only the interior side of the actual door plane is lit.
   float falloffHouse=(1.-smoothstep(rangeHouse*.58,rangeHouse,distHouse))*smoothstep(.012,.19,depthInside);
   if(falloffHouse>.0001){
    IncidentLight hiLight;hiLight.visible=true;
    hiLight.direction=dHouse/max(distHouse,.0001);
    hiLight.color=${color}*(pHouse*falloffHouse/(distHouse*distHouse+.65));
    RE_Direct(hiLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
   }
  }
 }
#endif
`;
 for(const mesh of meshes){
  const original=mesh.material;
  if(identifyHouseWindow(mesh,original)){
   let clone=windowMats.get(original);if(!clone){clone=original.clone();clone.name=original.name;windowMats.set(original,clone);}
   mesh.material=clone;
   windows.push({mesh,original,material:clone,dayColor:original.color.clone(),dayEmissive:original.emissive.clone(),dayEmission:original.emissiveIntensity});
   continue;
  }
  if(sourceInsideMesh(mesh,doors)){
   let clone=interiorMats.get(original);
   if(!clone){
    clone=original.clone();clone.name=original.name;const previous=original.onBeforeCompile,previousKey=original.customProgramCacheKey;
    clone.onBeforeCompile=function(shader,renderer){previous?.call(this,shader,renderer);Object.assign(shader.uniforms,uniforms);shader.fragmentShader=declarations+'\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n'+linkedContribution);};
    clone.customProgramCacheKey=function(){return String(previousKey?.call(original)||'')+'|house-interior-linked-v18-'+N;};clone.needsUpdate=true;
    interiorMats.set(original,clone);
   }
   mesh.material=clone;doorBindings.push({mesh,original,material:clone});doorMeshes.push(mesh.name);
  }
 }
 let disposed=false,activeEmitters=[],night=0;
 function update({hour=12,daylight=null,focus=null,cameraPosition=null}={}){
  if(disposed)return {night:0,activeEmitters:[]};
  night=houseNightWeight(hour,daylight);
  // Real window surface, no added billboard or altered geometry. Day emission precisely zero.
  for(const w of windows){w.material.color.copy(w.dayColor).lerp(WARM_BASE,.70*night);w.material.emissive.copy(WARM);w.material.emissiveIntensity=1.27*night;}
  stageRoot.updateWorldMatrix(true,true);const cam=vec(cameraPosition),f=vec(focus,cam);
  for(const d of doors){transformPortal(d);d.active=false;d.power=0;d.score=d.position.distanceToSquared(f)*.68+d.position.distanceToSquared(cam)*.32;}
  activeEmitters=doors.filter(d=>d.interior&&night*d.openFactor>.008).sort((a,b)=>a.score-b.score).slice(0,N);
  for(let i=0;i<N;i++){
   const d=activeEmitters[i];uniforms.uHouseInteriorPower.value[i]=0;
   if(!d)continue;
   d.active=true;d.power=5.8*night*d.openFactor;
   uniforms.uHouseInteriorPos.value[i].copy(d.position);uniforms.uHousePortalPos.value[i].copy(d.plane);uniforms.uHousePortalNormal.value[i].copy(d.outward);uniforms.uHouseInteriorPower.value[i]=d.power;uniforms.uHouseInteriorRadius.value[i]=d.radius;
  }
  return {night,windows:windows.length,activeEmitters:activeEmitters.map(d=>({id:d.name,position:d.position.toArray(),portal:d.plane.toArray(),outward:d.outward.toArray(),power:d.power,radius:d.radius,openRadians:d.angle,stageOnly:true}))};
 }
 function dispose(){if(disposed)return;disposed=true;for(const w of [...windows,...doorBindings])if(w.mesh.material===w.material)w.mesh.material=w.original;for(const x of [...windowMats.values(),...interiorMats.values()])x.dispose();controls.delete(stageRoot);activeEmitters=[];}
 const controller={windows,doors,doorMeshes,uniforms,update,dispose,get night(){return night},get activeEmitters(){return activeEmitters}};
 controls.set(stageRoot,controller);update({hour:12,daylight:1});return controller;
}
export const applyHouseInteriorLights=createHouseInteriorLights;
