/** Explicit local stage emitters. No arbitrary lights inferred from colors.
 * Stage GLTF meshes are intact. Only source lamp/window-emissive material
 * clones receive emission changes; actual fixture geometry supplies anchors.
 *
 * API:
 *   const local=createStageLights(stageRoot,{scene,maxLights:5});
 *   local.update({hour:19.2,daylight:.15,focus:target,cameraPosition:cam.position});
 *   local.emitters / local.activeEmitters -> world coordinates + radii/intensity
 *   local.dispose();
 */
import * as THREE from './vendor/three.module.min.js'
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
const smooth=(a,b,x)=>{let t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const warm=new THREE.Color('#FFE1B3'),red=new THREE.Color('#FF4934')
const COLORS={lamp:warm,beacon:red,'red-lamp':red}
const PARAM={
 lamp:{radius:10,power:18,emission:3.25,dayEmission:.18},
 'red-lamp':{radius:8,power:19,emission:3.0,dayEmission:.06},
 beacon:{radius:5.0,power:12,emission:4.0,dayEmission:.08},
 window:{radius:0,power:0,emission:1.16,dayEmission:.12}
}
export function identifyStageEmitter(mesh,material=mesh?.material){
 const m=String(material?.name||'').toLowerCase(),ns=[norm(mesh?.name),norm(mesh?.geometry?.name)]
 if(m==='glasswarm'&&ns.some(n=>n==='lampglowglasswarm'))return 'lamp'
 if(m==='redlight'&&ns.some(n=>n==='lampglowredlight'))return 'red-lamp'
 if(m==='redlight'&&ns.some(n=>n==='gatebeaconsredlight'))return 'beacon'
 if(m==='glasswarm'&&ns.some(n=>n==='windowspanesglasswarm'))return 'window'
 // True procedural lamp node + exact source mesh material and fixture
 // shape. Generic window frames sharing same tint remain untouched.
 if(m==='window_frame|f0d7a1'&&ns.some(n=>/^lamp\d+lighthead$/.test(n)||/^modulelamphead\d+$/.test(n)))return 'lamp'
 return null
}
/** Weld duplicate flat-shaded GLTF vertices by local coordinate; triangle
 * adjacency groups distinct source bulb objects. Return local AABB
 * centers (correct for each independent source component, even merged mesh).
 */
export function lampComponentCenters(mesh,eps=1e-5){
 const g=mesh.geometry,p=g.getAttribute('position');if(!p||!p.count)return []
 const parent=new Int32Array(p.count),rank=new Uint8Array(p.count),keyMap=new Map()
 for(let i=0;i<p.count;i++)parent[i]=i
 const find=i=>{let r=i;while(parent[r]!==r)r=parent[r];while(parent[i]!==i){const q=parent[i];parent[i]=r;i=q}return r}
 const join=(a,b)=>{let x=find(a),y=find(b);if(x===y)return;if(rank[x]<rank[y])[x,y]=[y,x];parent[y]=x;if(rank[x]===rank[y])rank[x]++}
 for(let i=0;i<p.count;i++){
  const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x/eps)).join(',')
  const old=keyMap.get(k);if(old===undefined)keyMap.set(k,i);else join(i,old)
 }
 const idx=g.index,t=idx?idx.count:p.count
 for(let i=0;i+2<t;i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;join(a,b);join(a,c)}
 const groups=new Map(),v=new THREE.Vector3()
 for(let i=0;i<p.count;i++){const k=find(i);let box=groups.get(k);if(!box)groups.set(k,box=new THREE.Box3());box.expandByPoint(v.fromBufferAttribute(p,i))}
 const out=[]
 for(const box of groups.values()){
  const d=box.getSize(new THREE.Vector3())
  if(Math.max(d.x,d.y,d.z)<.002)continue
  out.push({local:box.getCenter(new THREE.Vector3()),localSize:d})
 }
 return out
}
function vec(value,fallback=new THREE.Vector3()){
 if(value?.isVector3)return value
 if(Array.isArray(value))return new THREE.Vector3(...value)
 if(value&&Number.isFinite(value.x)&&Number.isFinite(value.y)&&Number.isFinite(value.z))return new THREE.Vector3(value.x,value.y,value.z)
 return fallback
}
export function createStageLights(stageRoot,{scene=null,maxLights=5}={}){
 if(!stageRoot?.traverse)throw new Error('createStageLights requires stage Object3D')
 const host=scene||stageRoot.parent||stageRoot,group=new THREE.Group(),lights=[],emitters=[],surfaces=[],replacements=[]
 const number=THREE.MathUtils.clamp(Math.round(maxLights),0,6)
 stageRoot.updateMatrixWorld(true);group.name='Stage practical lights · bounded pool'
 stageRoot.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.material||Array.isArray(mesh.material)||!mesh.geometry)return
  const kind=identifyStageEmitter(mesh);if(!kind)return
  const original=mesh.material;if(!original.emissive)return
  const material=original.clone(),m=PARAM[kind];material.emissiveIntensity=m.dayEmission
  // Existing glTF emitters already have correct source RGB. The procedural
  // lamp's actual warm window_frame base color becomes its emissive tint.
  if(original.emissive.r+original.emissive.g+original.emissive.b<.01){
   material.emissive.copy(original.color||COLORS[kind]||warm)
  }
  material.needsUpdate=true;mesh.material=material;replacements.push({mesh,original,material})
  surfaces.push({meshName:mesh.name,mesh,kind,material,original})
  if(kind==='window')return // warm pane emission only; not 40 point lights
  const isProc=/^lamp\d+lighthead$/.test(norm(mesh.name))||/^modulelamphead\d+$/.test(norm(mesh.geometry.name))
  let centers
  if(isProc){
   mesh.geometry.computeBoundingBox();const b=mesh.geometry.boundingBox
   centers=b?[{local:b.getCenter(new THREE.Vector3()),localSize:b.getSize(new THREE.Vector3())}]:[]
  }else centers=lampComponentCenters(mesh)
  centers.forEach(({local,localSize},index)=>{
    const position=mesh.localToWorld(local.clone())
    emitters.push({id:mesh.name+':'+index,meshName:mesh.name,mesh,local,localSize,position,kind,radius:m.radius,color:(COLORS[kind]||warm).clone(),intensity:0,active:false})
  })
 })
 if(emitters.length&&number){
  host.add(group)
  for(let i=0;i<Math.min(number,emitters.length);i++){
    const l=new THREE.PointLight(0xffffff,0,0,2);l.name='Pooled practical light '+i;l.castShadow=false;group.add(l);lights.push(l)
  }
 }
 let activeEmitters=[],disposed=false,night=0.0
 function update({hour=12,daylight=null,focus=null,cameraPosition=null}={}){
  if(disposed)return {night:0,activeEmitters:[]}
  const h=((Number(hour)||0)%24+24)%24
  const sun=Math.max(0,Math.sin((h-6)/12*Math.PI)),d=Number.isFinite(daylight)?THREE.MathUtils.clamp(daylight,0,1):sun
  night=1-smooth(.06,.55,d)
  // Bloom-friendly HDR surface at dusk and night; minimal daytime emission.
  for(const s of surfaces){const m=PARAM[s.kind];s.material.emissiveIntensity=THREE.MathUtils.lerp(m.dayEmission,m.emission,night)}
  stageRoot.updateMatrixWorld(true);group.updateMatrixWorld(true)
  const camera=vec(cameraPosition),f=vec(focus,camera)
  for(const e of emitters){e.position.copy(e.local);e.mesh.localToWorld(e.position);e.active=false;e.intensity=0;e.score=e.position.distanceToSquared(f)*.66+e.position.distanceToSquared(camera)*.34}
  // Nearest practical fixtures only; fixed pool means no shader variants
  // from per-frame light allocation. Points remain off during broad day.
  activeEmitters=night>.022?[...emitters].sort((a,b)=>a.score-b.score).slice(0,lights.length):[]
  for(let i=0;i<lights.length;i++){
   const l=lights[i],e=activeEmitters[i]
   if(!e){l.intensity=0;continue}
   e.active=true;e.intensity=PARAM[e.kind].power*night;l.color.copy(e.color);l.intensity=e.intensity;l.distance=e.radius;l.decay=2
   l.position.copy(e.position);group.worldToLocal(l.position)
  }
  return {night,activeEmitters,emitters}
 }
 function dispose(){
  if(disposed)return;disposed=true;group.removeFromParent()
  for(const r of replacements){if(r.mesh.material===r.material)r.mesh.material=r.original;r.material.dispose()}
  for(const l of lights)l.dispose?.();activeEmitters=[]
 }
 return {emitters,surfaces,lights,group,get activeEmitters(){return activeEmitters},get night(){return night},update,dispose}
}
