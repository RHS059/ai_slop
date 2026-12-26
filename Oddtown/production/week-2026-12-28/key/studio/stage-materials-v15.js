/** Runtime enhancement only for known stage/world surface material names.
 * No character/material guessing by color. Keeps original base tint,
 * geometry positions, transforms, shadows and material transparency.
 *
 * Use after stage GLTF is attached and final placement transforms applied:
 *   import {applyStageMaterials} from './stage-materials.js';
 *   await applyStageMaterials(stageRoot,{assetId:assetId});
 * No renderer/light dependency. The grass texture maps are shared.
 */
import * as THREE from './vendor/three.module.min.js'
export const STAGE_GRASS_TILE_METERS=2.2
const base=new URL('./textures/stage-v15/',import.meta.url)
const promises=new Map()
function loadSet(name,loader=new THREE.TextureLoader()){
 if(!promises.has(name))promises.set(name,Promise.all(['albedo','normal','roughness'].map((kind,i)=>loader.loadAsync(new URL(name+'-'+kind+'.png',base).href).then(t=>{
  t.name=name+'-'+kind;t.wrapS=t.wrapT=name==='paver'?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.colorSpace=i===0?THREE.SRGBColorSpace:THREE.NoColorSpace
  t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t
 }))).catch(e=>{promises.delete(name);throw e}))
 return promises.get(name)
}
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
const mName=m=>String(m?.name||'').toLowerCase()
const oldGrass=new Set(['grass','grass2','nightgrass','hill','hilldark'])
const earthName=/^(floor(?:grass2?|nightgrass)|manorhill(?:grass2|nightgrass)|grassvergegrass2|hills(?:hilldark|hill|nightgrass))$/
const newEarth=/^(?:module)?(?:groundtile|lakebank|terrainboundary|grass|lakeslopebank|terrainboundaryskirt)(?:[0-9]+)?$/
export function isStageGrass(mesh,mat){
 const original=mName(mat),n=norm(mesh?.name),g=norm(mesh?.geometry?.name),names=[n,g,norm(mesh?.parent?.name)]
 // Exact native ground materials from legacy stage GLBs. Excludes shrubs,
 // tree crowns, all foliage and any other arbitrary green-colored object.
 if(oldGrass.has(original)&&names.some(x=>earthName.test(x)))return true
 // Procedural-town terrain materials use same grass identifier on tree
 // crowns; check actual mesh or node geometry identity to exclude them.
 if(original.startsWith('grass|')&&names.some(x=>newEarth.test(x)))return true
 // Authorized user-provided original Town of Robloxia and compact normalized
 // derivative use exactly Base1Mtl/Object_13; same color also appears on an
 // Open1Mtl door, deliberately excluded.
 if(original==='base1mtl'&&names.some(x=>x==='object13'))return true
 return false
}
export function stageSurfaceAdjustment(mesh,mat){
 const n=mName(mat),s=norm(mesh?.name)
 if(/districtgate/.test(s)&&['gold','blue','deepblue','iron'].includes(n))return {roughness:.32,metalness:n==='gold'?.42:.24};if(n==='iron')return {roughness:.54,metalness:.08}
 if(n==='glass'|| n==='glasswarm'){
  if(/lampglow|lightglow/.test(s))return null
  return {roughness:.20,metalness:.04}
 }
 if(['stone','lightstone','nightstone','path','curb'].includes(n)||/^paver[0-3]$/.test(n))return {roughness:.88,metalness:0}
 if(/^wetpaver[0-3]$/.test(n)||n==='darkroad')return {roughness:.46,metalness:0}
 if(n.startsWith('rail_metal|'))return {roughness:.52,metalness:.10}
 if(n.startsWith('glass|'))return {roughness:.18,metalness:.05}
 if(['brick','concrete','curb','road_asphalt','stucco'].some(k=>n.startsWith(k+'|')))return {roughness:.88,metalness:0}
 return null
}
/** Project UV by world metre spacing. Top faces use world X/Z, steep
 * vertical skirt sides use their dominant normal plane. Each mesh keeps the
 * same positions, normals, indices, groups, skin weights and custom attributes.
 * A cloned geometry is used because several stage instances share geometry.
 */
export function projectStageGrassUV(mesh,tileMeters=STAGE_GRASS_TILE_METERS){
 if(!(tileMeters>0)||!Number.isFinite(tileMeters))throw new Error('Invalid grass world tile size')
 const g=mesh.geometry.clone(),p=g.getAttribute('position'),normals=g.getAttribute('normal')
 if(!p)return null
 const uv=new Float32Array(p.count*2),w=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)
 for(let i=0;i<p.count;i++){
  w.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
  if(normals)n.fromBufferAttribute(normals,i).applyMatrix3(nm).normalize();else n.set(0,1,0)
  if(Math.abs(n.y)>=Math.max(Math.abs(n.x),Math.abs(n.z))){uv[i*2]=w.x/tileMeters;uv[i*2+1]=w.z/tileMeters}
  else if(Math.abs(n.x)>Math.abs(n.z)){uv[i*2]=w.z/tileMeters;uv[i*2+1]=w.y/tileMeters}
  else {uv[i*2]=w.x/tileMeters;uv[i*2+1]=w.y/tileMeters}
 }
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2))
 // glTF sometimes includes explicit tangents defined by the previous UV;
 // drop old tangents so Three derives the correct tangent space from this UV.
 if(g.hasAttribute('tangent'))g.deleteAttribute('tangent')
 mesh.geometry=g
 return g
}
/** Exact legacy gate names and actual material identity. No character
 * parts, clothing or arbitrary beige/green color matches. */
export function stageMaterialClass(mesh,m){
 const name=norm(mesh?.name),g=norm(mesh?.geometry?.name),n=mName(m),names=[name,g]
 if(isStageGrass(mesh,m))return 'grass'
 if(n==='lightstone'&&names.some(x=>/^districtgate(?:gold|blue|iron)postslightstone$/.test(x)))return 'gate-column'
 if(n==='lightstone'&&names.some(x=>x==='districtsignlightstone'))return 'gate-sign'
 if(/^(?:wet)?paver[0-3]$/.test(n)&&names.some(x=>/^floorpavers(?:wet)?paver[0-3]$/.test(x)))return 'paver'
 if(/^leaves[0-9]?$/.test(n)&&names.some(x=>/^(?:treecrowns|shrubs)leaves[0-9]?$/.test(x)))return 'leaf'
 if(n.startsWith('grass|')&&names.some(x=>/^moduletreeroundedcrown[0-9]+$/.test(x)||/^tree[0-9]+roundedcrown$/.test(x)))return 'leaf'
 // Only actual stone surfaces lacking authored texture. No blanket ivory/
 // cream wall, door or furniture material overrides.
 if(!m.map&&['stone','lightstone','nightstone','path','curb'].includes(n))return 'stone'
 if(!m.map&&['ivory','cream'].includes(n)&&names.some(x=>/trim|cornice|casing/.test(x)))return 'stone'
 return null
}
function components(geometry){
 const p=geometry.attributes.position,n=p.count,par=new Int32Array(n),r=new Uint8Array(n),memo=new Map()
 for(let i=0;i<n;i++)par[i]=i
 const find=x=>{let y=x;while(par[y]!==y)y=par[y];while(par[x]!==x){const t=par[x];par[x]=y;x=t}return y}
 const join=(a,b)=>{let x=find(a),y=find(b);if(x===y)return;if(r[x]<r[y])[x,y]=[y,x];par[y]=x;if(r[x]===r[y])r[x]++}
 for(let i=0;i<n;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*100000)).join(',');if(memo.has(k))join(i,memo.get(k));else memo.set(k,i)}
 const idx=geometry.index,nn=idx?idx.count:n
 for(let i=0;i+2<nn;i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;join(a,b);join(a,c)}
 const map=new Map(),v=new THREE.Vector3()
 for(let i=0;i<n;i++){const q=find(i);if(!map.has(q))map.set(q,{box:new THREE.Box3(),vertices:[]});const row=map.get(q);row.box.expandByPoint(v.fromBufferAttribute(p,i));row.vertices.push(i)}
 return [...map.values()]
}
function putUV(mesh,g,uv){g.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(g.hasAttribute('tangent'))g.deleteAttribute('tangent');mesh.geometry=g;return g}
export function projectPaverUV(mesh){
 const g=mesh.geometry.clone(),p=g.attributes.position,normal=g.attributes.normal,uv=new Float32Array(p.count*2)
 const pieces=components(g),pad=.0024
 for(const part of pieces){
  const b=part.box,d=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3())
  const hash=Math.abs(Math.round(c.x*1233.7+c.z*3019.9+c.y*41.9))%4
  for(const i of part.vertices){
   const x=(p.getX(i)-b.min.x)/Math.max(d.x,.0001),y=(p.getY(i)-b.min.y)/Math.max(d.y,.0001),z=(p.getZ(i)-b.min.z)/Math.max(d.z,.0001)
   const ny=Math.abs(normal?.getY(i)||0),nx=Math.abs(normal?.getX(i)||0),nz=Math.abs(normal?.getZ(i)||0)
   let u,v
   if(ny>=Math.max(nx,nz)){u=x;v=z;if(hash%2===1)[u,v]=[v,1-u]}
   else {u=nx>nz?z:x;v=.33+.33*y}
   // Pixel inset avoids sampling neighboring atlas tiles; each tile edge
   // matches actual block top boundary (geometry's own 2.5cm grout gap).
   uv[2*i]=(hash%2+pad+(1-2*pad)*THREE.MathUtils.clamp(u,0,1))*.5
   uv[2*i+1]=(Math.floor(hash/2)+pad+(1-2*pad)*THREE.MathUtils.clamp(v,0,1))*.5
  }
 }
 mesh.userData.stagePaverComponents=pieces.length;return putUV(mesh,g,uv)
}
export function projectGateStoneUV(mesh,kind){
 const g=mesh.geometry.clone(),p=g.attributes.position,normal=g.attributes.normal,uv=new Float32Array(p.count*2);g.computeBoundingBox();const b=g.boundingBox,d=b.getSize(new THREE.Vector3())
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(normal?.getX(i)||0),ny=Math.abs(normal?.getY(i)||0),nz=Math.abs(normal?.getZ(i)||0)
  let u,v
  if(kind==='gate-column'){
   // Actual 3.07m columns, cap seam y=2.91–2.96m: V maps the full
   // height once. Top/bottom planar faces use a clear non-moss region.
   if(ny>=Math.max(nx,nz)){u=x;v=.30+(z-b.min.z)/Math.max(d.y,1)}
   else{u=nx>nz?z:x;v=(y-b.min.y)/Math.max(d.y,.001)}
  }else{
   // Actual sign is a 7.3×.45m lintel. Upper moss texture only on top
   // margin of vertical sign face; not on underside or horizontal cap.
   u=(x-b.min.x)/Math.max(d.x,.001)
   if(ny>=Math.max(nx,nz))v=.25+.35*(z-b.min.z)/Math.max(d.z,.001)
   else{if(nx>nz)u=(z-b.min.z)/Math.max(d.z,.001);v=(y-b.min.y)/Math.max(d.y,.001)}
  }
  uv[i*2]=u;uv[i*2+1]=THREE.MathUtils.clamp(v,.0005,.9995)
 }
 return putUV(mesh,g,uv)
}
export async function applyStageMaterials(root,{assetId='',tileMeters=STAGE_GRASS_TILE_METERS,textureLoader=null,textureMaps=null,materialMaps=null}={}){
 if(!root?.traverse)throw new Error('Stage root must be a Three Object3D')
 const candidates=[],classes=new Set();root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry||o.userData.stageMaterialV15Applied||!o.material)return
  const mats=Array.isArray(o.material)?o.material:[o.material],kind=mats.map(m=>stageMaterialClass(o,m)),edits=mats.map(m=>stageSurfaceAdjustment(o,m))
  const whole=kind.every(k=>k===kind[0])?kind[0]:null
  if(whole)classes.add(whole)
  if(whole||edits.some(Boolean))candidates.push({o,mats,whole,edits})
 })
 const sets={}
 await Promise.all([...classes].map(async k=>{sets[k]=materialMaps?.[k]||(k==='grass'&&textureMaps)||await loadSet(k,textureLoader||undefined)}))
 const cache=new WeakMap(),proof={assetId,grassMeshes:[],materialAdjustments:[],surfaceMaps:[],tileMeters,revision:15}
 for(const {o,mats,whole,edits} of candidates){
  if(whole){
   let g
   if(whole==='paver')g=projectPaverUV(o)
   else if(whole==='gate-column'||whole==='gate-sign')g=projectGateStoneUV(o,whole)
   else g=projectStageGrassUV(o,whole==='grass'?tileMeters:whole==='leaf'?1.25:1.8)
   const rec={name:o.name,sourceMaterial:mats[0].name,kind:whole,vertices:g?.attributes.position.count,uvCount:g?.attributes.uv.count}
   if(whole==='paver')rec.connectedPavers=o.userData.stagePaverComponents
   proof.surfaceMaps.push(rec);if(whole==='grass')proof.grassMeshes.push(rec)
  }
  const changed=mats.map((m,i)=>{
   const edit=edits[i],nm=norm(o.name),original=mName(m)
   const grout=original==='path'&&nm==='floorsquarepath',update=whole?whole+(grout?':grout':''):edit?'surface':null
   if(!update)return m
   let row=cache.get(m);if(!row)cache.set(m,row={})
   if(row[update])return row[update]
   const clone=m.clone();clone.name=m.name
   if(whole){
    const maps=sets[whole];clone.map=maps[0];clone.normalMap=maps[1];clone.roughnessMap=maps[2]
    let amp=whole==='grass'?.67:whole==='leaf'?.46:whole==='paver'?.54:.38
    clone.normalScale=new THREE.Vector2(amp,amp);clone.metalness=0;clone.roughness=/^wetpaver/.test(original)?.59:1
    // Existing solid paver colors unchanged; only underlying actual plaza
    // base in the physical gaps becomes a warmer dark grout tint.
    if(grout)clone.color.multiplyScalar(.48)
   }else Object.assign(clone,edit)
   clone.needsUpdate=true;row[update]=clone;return clone
  })
  if(edits.some(Boolean))proof.materialAdjustments.push({name:o.name,source:mats.map(m=>m.name),edits})
  o.material=Array.isArray(o.material)?changed:changed[0];o.userData.stageMaterialV15Applied=true
 }
 root.userData.stageMaterialProof=proof
 return proof
}
