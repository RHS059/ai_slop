import * as T from './vendor/three.module.min.js';
// Per-actor physically based light linking. The three virtual film fixtures
// contribute exclusively to the selected actor's standard/physical BRDF.
// They do not add scene lights, alter the stage, shadows of global celestials,
// or illuminate any background actor/prop. Original skin and clothing remain.
export const DEFAULT_HERO_STRENGTH=.65;
export function createHeroLighting(root,{preserveMaterials=[]}={}){
 const preserved=new Set(preserveMaterials.filter(Boolean)),materials=new Map(),bindings=[],hooks=[];
 const uniforms={uHeroStrength:{value:0},uHeroKeyDirection:{value:new T.Vector3(-.63,.63,.83).normalize()},uHeroFillDirection:{value:new T.Vector3(.75,.22,.8).normalize()},uHeroRimDirection:{value:new T.Vector3(.35,.5,-.9).normalize()},uHeroKeyColor:{value:new T.Color(0xfffdfa)},uHeroFillColor:{value:new T.Color(0xe9f0ff)},uHeroRimColor:{value:new T.Color(0xe2eeff)},uHeroPower:{value:new T.Vector3(.54,.20,.43)}};
 const declarations=`uniform float uHeroStrength;uniform vec3 uHeroKeyDirection,uHeroFillDirection,uHeroRimDirection,uHeroKeyColor,uHeroFillColor,uHeroRimColor,uHeroPower;`;
 const contribution=`
#if defined(RE_Direct)
 if(uHeroStrength>.001){
  IncidentLight heroLight;
  heroLight.visible=true;
  heroLight.direction=normalize(uHeroKeyDirection);heroLight.color=uHeroKeyColor*(uHeroPower.x*uHeroStrength);RE_Direct(heroLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  heroLight.direction=normalize(uHeroFillDirection);heroLight.color=uHeroFillColor*(uHeroPower.y*uHeroStrength);RE_Direct(heroLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  heroLight.direction=normalize(uHeroRimDirection);heroLight.color=uHeroRimColor*(uHeroPower.z*uHeroStrength);RE_Direct(heroLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
#endif
`;
 function patch(src){if(!src?.isMeshStandardMaterial&&!src?.isMeshPhysicalMaterial)return src;if(materials.has(src))return materials.get(src);const own=preserved.has(src),m=own?src:src.clone(),prev=m.onBeforeCompile,prevKey=m.customProgramCacheKey;
  m.onBeforeCompile=function(shader,renderer){prev?.call(this,shader,renderer);Object.assign(shader.uniforms,uniforms);shader.fragmentShader=declarations+'\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n'+contribution)};
  if(m.name==='R6 clean skin'){m.roughness=.59;m.metalness=0}m.customProgramCacheKey=function(){return String(prevKey?.call(this)||'')+'|linked-hero-pbr-v15'};m.needsUpdate=true;materials.set(src,m);hooks.push({material:m,own,prev,prevKey});return m;
 }
 root.traverse(o=>{if(!o.isMesh||!o.material)return;const src=o.material,next=Array.isArray(src)?src.map(patch):patch(src);if(next!==src){o.material=next;bindings.push({node:o,original:src,next})}});
 const center=new T.Vector3(),front=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(0,1,0),v=new T.Vector3();
 function update(camera,strength=DEFAULT_HERO_STRENGTH,daylight=1){const scale=T.MathUtils.clamp(Number(strength)||0,0,1);uniforms.uHeroStrength.value=scale;if(scale<=.001)return;root.getWorldPosition(center);center.y+=.98;camera.updateMatrixWorld(true);front.copy(camera.position).sub(center).normalize();if(front.lengthSq()<.01)front.set(0,0,1);right.crossVectors(up,front).normalize();if(right.lengthSq()<.01)right.set(1,0,0);const dir=(a,b,c,target)=>{v.copy(front).multiplyScalar(a).addScaledVector(right,b).addScaledVector(up,c).normalize();target.copy(v).transformDirection(camera.matrixWorldInverse)};
 dir(.82,-.69,.65,uniforms.uHeroKeyDirection.value);dir(.89,.77,.22,uniforms.uHeroFillDirection.value);dir(-.88,.40,.77,uniforms.uHeroRimDirection.value);
 // A dim set needs a touch more subject light; daylight already provides fill.
 const night=1-T.MathUtils.clamp(daylight??1,0,1);uniforms.uHeroKeyColor.value.setHex(0xfffdfa).lerp(new T.Color(0xffefdf),night*.72);uniforms.uHeroFillColor.value.setHex(0xe9f0ff).lerp(new T.Color(0xdfedff),night*.68);uniforms.uHeroRimColor.value.setHex(0xe2eeff).lerp(new T.Color(0xffecd2),night*.58);uniforms.uHeroPower.value.set(.54+2.30*night,.20+.57*night,.43+.90*night);
 }
 function dispose(){for(const {node,original,next} of bindings)if(node.material===next)node.material=original;for(const {material,own,prev,prevKey} of hooks){if(own){material.onBeforeCompile=prev;material.customProgramCacheKey=prevKey;material.needsUpdate=true}else material.dispose()}bindings.length=0;hooks.length=0;materials.clear()}
 return {update,dispose,uniforms,get materialCount(){return hooks.length}};
}
export function resolveHeroActor(shot,isActor){const actors=(shot.subjects||[]).filter(isActor);if(shot.heroActor==='none')return null;if(shot.heroActor&&shot.heroActor!=='auto'&&actors.some(a=>a.id===shot.heroActor))return shot.heroActor;return (actors.find(a=>/^joe(?:_|$)/i.test(a.asset))||actors[0])?.id||null;}
