/** V15 environment-only actual leaf and grass geometry, locally instanced.
 * No changes to source crown, shrub, terrain, street, character, light or camera.
 * Install after stage is positioned and its materials have been applied:
 *   const foliage=createFoliageDetail(stage,{assetId:'town',focus:cam.target,cameraPosition:cam.eye})
 *   foliage.update({focus:cam.target,cameraPosition:cam.eye}) // only rebuilds after meaningful movement
 *   foliage.dispose()                                   // before disposing stage
 * Two added draw meshes, no shadow casting on tiny geometry. Existing crown silhouette/large
 * source shadow stays authoritative; instanced leaves receive actual world lighting/shadow.
 */
import * as T from './vendor/three.module.min.js';
const installed=new WeakMap();
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const names=m=>[norm(m.name),norm(m.geometry?.name),norm(m.parent?.name)];
const matName=m=>(Array.isArray(m.material)?m.material[0]:m.material)?.name||'';
export const FOLIAGE_DETAIL_DEFAULTS=Object.freeze({leafBudget:2100,grassBudget:1250,leafRadius:22,grassRadius:13,leafDensity:43,grassSpacing:.23,focusThreshold:3.5});
export function classifyFoliageSource(mesh){
 if(!mesh?.isMesh||!mesh.geometry?.attributes?.position)return null;
 const ns=names(mesh),mn=matName(mesh).toLowerCase();
 // Actual node/material identities from town.glb and procedural-town R4; no arbitrary color guessing.
 if((/^leaves[23]?$/.test(mn)||mn==='nightgrass')&&ns.some(n=>/^treecrowns(?:leaves[23]?|nightgrass)$/.test(n)))return 'crown';
 if((/^leaves[23]?$/.test(mn)||mn==='nightgrass')&&ns.some(n=>/^shrubs(?:leaves[23]?|nightgrass)$/.test(n)))return 'shrub';
 if(mn.startsWith('grass|')&&ns.some(n=>/^tree\d+crown$/.test(n)||/^moduletreeroundedcrown\d+$/.test(n)))return 'crown';
 if(['grass','grass2','nightgrass','hill','hilldark'].includes(mn)&&ns.some(n=>/^(?:floor(?:grass2?|nightgrass)|grassvergegrass2|manorhillgrass2|hills(?:hill|hilldark|nightgrass))$/.test(n)))return 'grass';
 if(mn.startsWith('grass|')&&ns.some(n=>/^grass\d+$/.test(n)||/^modulegroundtile\d+$/.test(n)))return 'grass';
 return null;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function rng(seed){let a=seed||123456789;return ()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296;};}
function vec(v,fallback){if(v?.isVector3)return v.clone();if(Array.isArray(v)&&v.length>=3)return new T.Vector3(Number(v[0]),Number(v[1]),Number(v[2]));return fallback.clone();}
function meshMaterial(mesh){return Array.isArray(mesh.material)?mesh.material[0]:mesh.material;}
function matColor(mesh,defaultHex){const m=meshMaterial(mesh);return m?.color?.isColor?m.color.clone():new T.Color(defaultHex);}
function worldBox(mesh){if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);}
function nearBox(b,f,r){const x=clamp(f.x,b.min.x,b.max.x),z=clamp(f.z,b.min.z,b.max.z);return (x-f.x)**2+(z-f.z)**2<=r*r;}
function triangles(mesh,cb){
 const p=mesh.geometry.attributes.position,idx=mesh.geometry.index,n=idx?.count??p.count;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const read=(k,v)=>v.fromBufferAttribute(p,idx?idx.getX(k):k).applyMatrix4(mesh.matrixWorld);
 for(let i=0;i+2<n;i+=3){read(i,a);read(i+1,b);read(i+2,c);cb(a,b,c,i/3);}
}
function leafGeometry(){
 const p=[],colors=[],ind=[];
 const put=(x,y,z,r,g,b)=>{p.push(x,y,z);colors.push(r,g,b);return p.length/3-1};
 // Four gently creased broad leaves on one tangent rosette, each with a point,
 // broad shoulder, raised central rib and shallow curled tip. No cubes or alpha billboards.
 for(let k=0;k<4;k++){
  const ang=k*Math.PI/2+(.17*(k%2));const dx=Math.cos(ang),dz=Math.sin(ang),sx=-dz,sz=dx;
  const len=[.88,.76,.86,.71][k],w=[.31,.27,.29,.30][k],base=.035;
  const verts=[
   [base,0,.015,.55],[len*.32,-w*.84,.055,.76],[len*.66,-w*.60,.075,.88],
   [len,0,.16,1.0],[len*.66,w*.60,.12,.92],[len*.32,w*.84,.07,.78],
   [len*.49,0,.22,1.02]
  ];
  let first=p.length/3;
  for(let i=0;i<verts.length;i++){const [u,v,y,l]=verts[i];put(dx*u+sx*v,y,dz*u+sz*v,l*.98,l, l*.93);}
  for(let j=0;j<6;j++)ind.push(first+6,first+j,first+(j+1)%6);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ind);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function grassGeometry(){
 const p=[],c=[],idx=[];
 // Six individually curved, pointed grass blades using two segment taper, not crossed cards.
 for(let k=0;k<6;k++){
  const a=k*2.39996,dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx;
  const h=[1.0,.78,.93,.66,.85,.73][k],w=.065+(k%3)*.012,bend=.18+(k%4)*.085;
  const bx=dx*.13,bz=dz*.13,verts=[
   [bx+sx*w,0,bz+sz*w,.56],[bx-sx*w,0,bz-sz*w,.56],
   [bx+dx*bend*.47+sx*w*.52,h*.57,bz+dz*bend*.47+sz*w*.52,.88],
   [bx+dx*bend*.47-sx*w*.52,h*.57,bz+dz*bend*.47-sz*w*.52,.88],
   [bx+dx*bend,h,bz+dz*bend,1.16]
  ];
  const n=p.length/3;
  for(const [x,y,z,t]of verts){p.push(x,y,z);c.push(t*.94,t,t*.83);}
  idx.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function selectLeaves(meshes,focus,camera,options){
 const out=[],n=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3(),pt=new T.Vector3();
 const r=options.leafRadius,rr=r*r;
 for(const row of meshes){
  if(row.kind!=='crown'&&row.kind!=='shrub')continue;
  if(!nearBox(row.box,focus,r))continue;
  const color=matColor(row.mesh,0x49883d),seed=hash(row.mesh.name+'|'+options.seed);
  triangles(row.mesh,(a,b,c,tri)=>{
   ab.subVectors(b,a);ac.subVectors(c,a);n.crossVectors(ab,ac);const area=n.length()*.5;if(area<1e-5)return;
   n.normalize();if(n.y<-.48)return; // avoid detail on concealed underside
   const cx=(a.x+b.x+c.x)/3,cz=(a.z+b.z+c.z)/3,ds=(cx-focus.x)**2+(cz-focus.z)**2;
   if(ds>rr*1.4)return;
   const d=Math.sqrt(ds),random=rng((seed^Math.imul(tri+1,2246822519))>>>0),near=1-.56*clamp(d/r,0,1);
   // Surface-area based population gives dense close-up leaf clusters and economical far crowns.
   const density=options.leafDensity*near*(row.kind==='shrub'?1.18:1)*(options.procedural?.22:1);
   let count=Math.floor(area*density+random());count=Math.min(count,160);
   for(let i=0;i<count;i++){
    let u=random(),v=random();if(u+v>1){u=1-u;v=1-v;}
    pt.copy(a).addScaledVector(ab,u).addScaledVector(ac,v);
    const dx=pt.x-focus.x,dz=pt.z-focus.z;if(dx*dx+dz*dz>rr)continue;
    const camDistance=camera?Math.hypot(pt.x-camera.x,pt.z-camera.z):0;
    // Leaf size is modest in world metres, independently matched to local crown size.
    const sc=(row.kind==='shrub'?.105:.15)*(0.77+random()*.65)*(options.procedural?1.12:1);
    const c0=color.clone().multiplyScalar(.86+random()*.35);c0.g=clamp(c0.g,0,1);
    out.push({position:[pt.x+n.x*.012,pt.y+n.y*.012,pt.z+n.z*.012],normal:[n.x,n.y,n.z],scale:sc,twist:random()*Math.PI*2,color:c0,score:Math.sqrt(dx*dx+dz*dz)+camDistance*.13+random()*2.1,source:row.mesh.name, groupKey:options.procedural?row.mesh.name:row.kind+':'+Math.floor(pt.x/1.8)+','+Math.floor(pt.z/1.8)});
   }
  });
 }
 // Balanced near-field allocation: never spend the whole budget on the nearest large crown.
 // Legacy meshes aggregate many trees, so group by world XZ cell; procedural crowns retain IDs.
 const groups=new Map();
 for(const a of out){let g=groups.get(a.groupKey);if(!g)groups.set(a.groupKey,g=[]);g.push(a);}
 const ranked=[];
 for(const g of groups.values()){
  g.sort((a,b)=>a.score-b.score);const weight=1/(1+g[0].score/(options.leafRadius*.60));
  const cap=Math.min(g.length,options.procedural?360:185);
  for(let i=0;i<cap;i++)ranked.push({sample:g[i],priority:(i+.24)/weight+g[0].score*.12});
 }
 ranked.sort((a,b)=>a.priority-b.priority);
 return ranked.slice(0,options.leafBudget).map(x=>x.sample);
}
/** Local XZ triangle bins: exact projected barycentrics determine the highest surface.
 * This prevents blades on top of pavers, roads, porch slabs, buildings or water even when
 * a large source-grass tile lies underneath. It also excludes non-grass tie heights.
 */
function groundIndex(rows,focus,radius){
 const size=1.7,bins=new Map(),r=radius+.5,minx=focus.x-r,maxx=focus.x+r,minz=focus.z-r,maxz=focus.z+r;
 const key=(i,j)=>i+','+j;
 let total=0;
 for(const row of rows){
  if(!nearBox(row.box,focus,radius+1))continue;
  triangles(row.mesh,(a,b,c)=>{
   const x0=Math.max(minx,Math.min(a.x,b.x,c.x)),x1=Math.min(maxx,Math.max(a.x,b.x,c.x));
   const z0=Math.max(minz,Math.min(a.z,b.z,c.z)),z1=Math.min(maxz,Math.max(a.z,b.z,c.z));
   if(x0>x1||z0>z1)return;
   const den=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(den)<1e-8)return;
   const rec=[a.x,a.z,a.y,b.x,b.z,b.y,c.x,c.z,c.y,den,row.kind==='grass',row];
   for(let i=Math.floor(x0/size);i<=Math.floor(x1/size);i++)for(let j=Math.floor(z0/size);j<=Math.floor(z1/size);j++){
    const k=key(i,j);let ar=bins.get(k);if(!ar)bins.set(k,ar=[]);ar.push(rec);
   }
   total++;
  });
 }
 function query(x,z){
  const ar=bins.get(key(Math.floor(x/size),Math.floor(z/size)))||[];
  let grass=-Infinity,obstacle=-Infinity,source=null;
  for(const q of ar){
   const u=((q[4]-q[7])*(x-q[6])+(q[6]-q[3])*(z-q[7]))/q[9];
   const v=((q[7]-q[1])*(x-q[6])+(q[0]-q[6])*(z-q[7]))/q[9];
   const w=1-u-v;if(u<-.000001||v<-.000001||w<-.000001)continue;
   const y=u*q[2]+v*q[5]+w*q[8];
   if(q[10]){if(y>grass){grass=y;source=q[11];}}else if(y>obstacle)obstacle=y;
  }
  if(!Number.isFinite(grass)||obstacle>=grass-.018)return null;
  return {height:grass,source,obstacle};
 }
 return {query,triangleCount:total,binCount:bins.size};
}
function selectGrass(rows,focus,camera,options){
 const ix=groundIndex(rows,focus,options.grassRadius);
 const r=options.grassRadius,spacing=options.grassSpacing,rr=r*r;
 const points=[];let tested=0,rejected=0;
 for(let iz=Math.floor((focus.z-r)/spacing);iz<=Math.ceil((focus.z+r)/spacing);iz++){
  for(let ix0=Math.floor((focus.x-r)/spacing);ix0<=Math.ceil((focus.x+r)/spacing);ix0++){
   const random=rng((Math.imul(ix0+100001,73856093)^Math.imul(iz+100003,19349663)^options.seed)>>>0);
   const x=(ix0+.13+.74*random())*spacing,z=(iz+.13+.74*random())*spacing,dx=x-focus.x,dz=z-focus.z;
   if(dx*dx+dz*dz>rr)continue;
   // Spatially coherent subtle tuft patches, not random noisy carpet.
   const patch=.68+.20*Math.sin(x*1.7+z*.62)+.08*Math.sin(z*2.6-x*.8);
   if(random()>patch)continue;
   tested++;const hit=ix.query(x,z);if(!hit){rejected++;continue;}
   const base=matColor(hit.source.mesh,0x64a641);
   const color=base.multiplyScalar(.72+random()*.52);color.g=clamp(color.g,0,1);
   const camDist=camera?Math.hypot(x-camera.x,z-camera.z):0;
   points.push({position:[x,hit.height+.007,z], normal:[0,1,0],scale:.085+random()*.075,twist:random()*Math.PI*2,color,score:Math.sqrt(dx*dx+dz*dz)+camDist*.08+random()*1.2,source:hit.source.mesh.name,groundY:hit.height});
  }
 }
 points.sort((a,b)=>a.score-b.score);
 const selected=points.slice(0,options.grassBudget);
 return {selected,tested,rejected,accepted:points.length,triangleCount:ix.triangleCount,binCount:ix.binCount};
}
function populate(instance,records,invRoot,kind){
 const q=new T.Quaternion(),tw=new T.Quaternion(),normal=new T.Vector3(),pos=new T.Vector3(),scale=new T.Vector3(),m=new T.Matrix4();
 for(let i=0;i<records.length;i++){
  const a=records[i];normal.fromArray(a.normal);pos.fromArray(a.position);
  q.setFromUnitVectors(new T.Vector3(0,1,0),normal);tw.setFromAxisAngle(new T.Vector3(0,1,0),a.twist);q.multiply(tw);
  if(kind==='leaf')scale.set(a.scale,a.scale,a.scale);
  else scale.set(a.scale*.72,a.scale,a.scale*.72);
  m.compose(pos,q,scale).premultiply(invRoot);instance.setMatrixAt(i,m);instance.setColorAt(i,a.color);
 }
 instance.count=records.length;instance.instanceMatrix.needsUpdate=true;if(instance.instanceColor)instance.instanceColor.needsUpdate=true;
 instance.computeBoundingBox();instance.computeBoundingSphere();instance.visible=records.length>0;
}
const countNames=a=>Object.fromEntries([...a.reduce((m,p)=>m.set(p.source,(m.get(p.source)||0)+1),new Map()).entries()]);
export function createFoliageDetail(root,opts={}){
 if(!root?.isObject3D)throw Error('Foliage detail needs a positioned stage Object3D.');
 if(installed.has(root)){const current=installed.get(root);current.update(opts);return current;}
 const assetId=String(opts.assetId||'');
 const procedural=/procedural/.test(assetId);
 const options={...FOLIAGE_DETAIL_DEFAULTS,...opts,procedural,seed:Number(opts.seed??39171)>>>0};
 if(procedural){if(opts.leafRadius==null)options.leafRadius=34;if(opts.grassRadius==null)options.grassRadius=17.5;}
 options.leafBudget=clamp(Math.floor(options.leafBudget),0,5000);options.grassBudget=clamp(Math.floor(options.grassBudget),0,3000);
 const group=new T.Group();group.name='foliage-detail-v15';group.userData.foliageDetailV15=true;
 const lGeo=leafGeometry(),gGeo=grassGeometry();
 const lMat=new T.MeshStandardMaterial({name:'V15 foliated broadleaf clusters',color:0xffffff,roughness:.84,metalness:0,vertexColors:true,side:T.DoubleSide});
 const gMat=new T.MeshStandardMaterial({name:'V15 real grass clumps',color:0xffffff,roughness:.97,metalness:0,vertexColors:true,side:T.DoubleSide});
 const leaves=new T.InstancedMesh(lGeo,lMat,Math.max(1,options.leafBudget));leaves.name='V15.BroadleafClusters';leaves.count=0;
 const grass=new T.InstancedMesh(gGeo,gMat,Math.max(1,options.grassBudget));grass.name='V15.GrassBladeClumps';grass.count=0;
 for(const m of [leaves,grass]){m.userData.foliageDetailV15=true;m.castShadow=false;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m);}
 root.add(group);
 let focus=null,camera=null,disposed=false,stats={};
 const fallback=procedural?new T.Vector3(-40,-1.092,-26):new T.Vector3(0,0,0);
 function update(view={}){
  if(disposed)return stats;
  const next=vec(view.focus??view.target??opts.focus,fallback),nextCam=vec(view.cameraPosition??view.eye??opts.cameraPosition,next);
  if(focus&&next.distanceTo(focus)<options.focusThreshold&&nextCam.distanceTo(camera)<6&&!view.force)return stats;
  focus=next;camera=nextCam;const t0=performance.now();root.updateWorldMatrix(true,true);
  const rows=[];root.traverse(mesh=>{
   if(!mesh.isMesh||mesh.userData.foliageDetailV15||!mesh.geometry?.attributes?.position)return;
   const kind=classifyFoliageSource(mesh);rows.push({mesh,kind,box:worldBox(mesh)});
  });
  const l=selectLeaves(rows,focus,camera,options),g=selectGrass(rows,focus,camera,options),inv=root.matrixWorld.clone().invert();
  populate(leaves,l,inv,'leaf');populate(grass,g.selected,inv,'grass');group.updateMatrixWorld(true);
  stats={assetId,focus:focus.toArray(),cameraPosition:camera.toArray(),sourceMeshes:rows.length,sourceCrowns:rows.filter(x=>x.kind==='crown').length,sourceShrubs:rows.filter(x=>x.kind==='shrub').length,sourceGrassMeshes:rows.filter(x=>x.kind==='grass').length,leafClusters:l.length,individualLeaves:l.length*4,grassClumps:g.selected.length,grassBlades:g.selected.length*6,addedMeshDrawCalls:Number(l.length>0)+Number(g.selected.length>0),addedTriangles:l.length*lGeo.index.count/3+g.selected.length*gGeo.index.count/3,grassCandidatesTested:g.tested,grassCandidatesRejected:g.rejected,grassEligiblePoints:g.accepted,groundIndexTriangles:g.triangleCount,groundIndexBins:g.binCount,leafSources:countNames(l),leafSurfaceGroups:new Set(l.map(p=>p.groupKey)).size,grassSources:countNames(g.selected),buildMs:Math.round(performance.now()-t0),noSourceMutations:true};
  group.userData.statistics=stats;return stats;
 }
 function dispose(){if(disposed)return;disposed=true;group.removeFromParent();lGeo.dispose();gGeo.dispose();lMat.dispose();gMat.dispose();leaves.dispose();grass.dispose();installed.delete(root);}
 const controller={group,leaves,grass,update,dispose,get stats(){return stats;}};
 installed.set(root,controller);update({focus:opts.focus,cameraPosition:opts.cameraPosition,force:true});return controller;
}
export const applyFoliageDetail=createFoliageDetail;
