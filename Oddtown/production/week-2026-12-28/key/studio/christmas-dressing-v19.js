/** V19 original festive architectural dressing + deterministic, alpha-edged 2D snow sprites.
 * Install once after stage materials/lights/foliage. No stage or actor mutation.
 * createChristmasDressing(stage,{assetId,scene,maxSnow:180});
 * update({hour,daylight,focus,cameraPosition,frame,fps}); dispose() before stage teardown.
 */
import * as T from './vendor/three.module.min.js';
const OUT=new Set(['town','bluehouse','mansion','shelter','robloxia_procedural','robloxia-procedural','robloxia']);
const IN=new Set(['hall','bank_vault']);
const clamp=T.MathUtils.clamp;
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function random(seed){let a=seed||2417;return()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return(a>>>0)/4294967296}}
const V=(x,y,z)=>new T.Vector3(x,y,z);
const v=(p,def)=>p?.isVector3?p:Array.isArray(p)?V(...p):p?.x!==undefined?V(p.x,p.y,p.z):def;
function board(stage,asset){
 const named=n=>stage.getObjectByName(n);
 const a=asset;
 return a==='bluehouse'&&named('BlueHousedoor')?[[-1.15,2.06,-1.18],[1.15,2.06,-1.18],[-2.65,3.82,-1.12],[2.65,3.82,-1.12]]:
 a==='mansion'&&named('Mansiondoor')?[[-2.25,2.4,-1.07],[2.25,2.4,-1.07],[-1.45,3.25,-.15],[1.45,3.25,-.15]]:
 a==='town'&&named('DistrictSignlightstone')?[[-1.15,2.36,-1.38],[1.15,2.36,-1.38],[-3.51,3.43,-1.62],[3.51,3.43,-1.62]]:
 a==='shelter'?[[-1.95,2.40,-1.1],[1.95,2.40,-1.1],[-1.85,3.1,-1.23],[1.85,3.1,-1.23]]:
 a==='hall'&&named('CounterHeaderwood')?[[-1.72,2.38,-1.23],[1.72,2.38,-1.23],[-4.9,2.67,-1.18],[4.9,2.67,-1.18]]:
 a==='bank_vault'?[[-2.45,2.32,-.84],[2.45,2.32,-.84],[-3.8,3.36,-.85],[3.8,3.36,-.85]]:null;
}
export function createChristmasDressing(stage,{assetId='',scene=null,maxSnow=180}={}){
 const asset=String(assetId).toLowerCase();
 const outdoor=OUT.has(asset),indoor=IN.has(asset);
 const disabled={update(){},dispose(){},stats:{active:false,asset,outdoor:false,indoor:false}};
 if(!stage||!outdoor&&!indoor)return disabled;
 stage.updateMatrixWorld(true);
 const root=new T.Group();root.name='ChristmasDressingV19';stage.add(root);
 const rand=random(121925+asset.length*3271), batches=[], resources=[], bulbMaterials=[];
 const colors=[0xdd3a36,0xf9bc48,0x37b969,0x67aaf8,0xe87943];
 const props={green:[],red:[],gold:[],wire:[],white:[],trunk:[],pine:[],balls:colors.map(()=>[]),snowcap:[]};
 const c=new T.Object3D();const q=new T.Quaternion();
 function place(list,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){c.position.set(x,y,z);c.scale.set(sx,sy,sz);c.rotation.set(rx,ry,rz);c.updateMatrix();list.push(c.matrix.clone())}
 function between(list,a,b,r=.024){let delta=b.clone().sub(a);let len=delta.length();if(len<.001)return;c.position.copy(a).addScaledVector(delta,.5);q.setFromUnitVectors(V(0,1,0),delta.normalize());c.quaternion.copy(q);c.scale.set(r,len,r);c.updateMatrix();list.push(c.matrix.clone())}
 function leaf(x,y,z,sz,angle=0){place(props.green,x,y,z,sz*.44,sz*.86,sz*.49,0,0,angle)}
 function bulb(x,y,z,i,sz=.043){place(props.wire,x,y+.027,z,sz*.44,.03,sz*.44);place(props.balls[i%colors.length],x,y,z,sz*.82,sz,sz*.82)}
 function ribbon(x,y,z,sz){place(props.red,x-sz*.31,y,z,sz*.38,sz*.23,sz*.12,0,0,.42);place(props.red,x+sz*.31,y,z,sz*.38,sz*.23,sz*.12,0,0,-.42);place(props.red,x-sz*.135,y-sz*.35,z,sz*.10,sz*.29,sz*.07,0,0,.35);place(props.red,x+sz*.135,y-sz*.35,z,sz*.10,sz*.29,sz*.07,0,0,-.35);place(props.gold,x,y,z+.018,sz*.13,sz*.13,sz*.11)}
 function wreath(x,y,z,r=.28){for(let i=0;i<30;i++){let a=i*Math.PI*2/30;let xx=x+r*Math.cos(a), yy=y+r*Math.sin(a);leaf(xx,yy,z,.16*r/.28,a+Math.PI/2);if(i%5===0)bulb(xx,yy,z+.068,i/5,.038*r/.28)}
 ribbon(x,y+r*.73,z+.092,r*.84)}
 function garland(x1,y1,z,x2,y2,sag=.13,spacing=.16){let n=Math.ceil(Math.abs(x2-x1)/.075),prev=null,k=0;for(let i=0;i<=n;i++){let u=i/n;let x=x1+(x2-x1)*u,y=y1+(y2-y1)*u-sag*Math.sin(Math.PI*u);let p=V(x,y,z);if(prev)between(props.wire,prev,p,.025);prev=p;
 leaf(x,y,z,.127,(i%2?-.95:.95));if(i%Math.max(1,Math.round(spacing/.075))===0)bulb(x,y-.065,z+.059,k++,.037)}
 ribbon(x1,y1,z+.1,.21);ribbon(x2,y2,z+.1,.21)}
 function tree(x,z,h=1.65){place(props.trunk,x,.12,z,.095,.24,.095);for(let i=0;i<3;i++){let yy=.36+i*h*.245,rr=h*(.30-i*.066),hh=h*.52;place(props.pine,x,yy+hh*.45,z,rr,hh,rr);if(outdoor)place(props.white,x,yy+hh*.77,z,rr*.46,hh*.45,rr*.46);
 for(let j=0;j<10;j++){const a=j*2*Math.PI/10+i*.6;let r=rr*.70;bulb(x+r*Math.cos(a),yy+hh*.26,z+r*Math.sin(a),j+i,.04)}}
 place(props.gold,x,h+.11,z,.095,.14,.095);for(let i=0;i<3;i++){let xx=x+(i-1)*.24,zz=z+.34;place(i===1?props.gold:props.red,xx,.12,zz,.19,.22,.2);place(props.white,xx,.13,zz+.104,.035,.23,.007);place(props.white,xx,.13,zz+.105,.195,.03,.007)}}
 let anchors=board(stage,asset);
 if(anchors){const [a,b,l,r]=anchors;wreath(...a,.29);wreath(...b,.29);garland(l[0],l[1],l[2],r[0],r[1],.10,.17);
 if(asset==='bluehouse'){garland(-2.86,.55,-.91,-.8,.70,.07,.16);garland(.8,.70,-.91,2.86,.55,.07,.16);tree(-3.35,-.67,1.4);tree(3.35,-.67,1.4)}
 if(asset==='mansion'){garland(-1.48,2.99,-.13,1.48,2.99,.075,.19);tree(-3.65,-.4,1.65);tree(3.65,-.4,1.65)}
 if(asset==='town'){tree(-3.86,-1.1,1.55);tree(3.86,-1.1,1.55);garland(-3.16,2.88,-1.44,-1.44,2.88,.07,.17);garland(-.86,2.88,-1.44,.86,2.88,.07,.17);garland(1.44,2.88,-1.44,3.16,2.88,.07,.17)}
 if(asset==='shelter'){tree(-2.9,-1.5,1.45);tree(2.9,-1.5,1.45)}
 if(asset==='hall'){tree(-4.65,-2.4,1.85);tree(4.65,-2.4,1.85);garland(-5.1,.96,-.42,-2.15,.96,.13,.19);garland(2.15,.96,-.42,5.1,.96,.13,.19)}
 if(asset==='bank_vault'){tree(-3.76,-.55,1.65);tree(3.76,-.55,1.65);wreath(-2.45,3.28,-.84,.20);wreath(2.45,3.28,-.84,.20)}
 }else if(outdoor){
 // For large town assets select actual nearby doorway front from source hierarchy, not arbitrary decoration.
 const candidates=[];stage.traverse(o=>{if(!o.isMesh&&/entryhinge$|doubleentry[lr]hinge$/.test(norm(o.name))){let p=o.getWorldPosition(V(0,0,0));candidates.push({o,p})}});
 candidates.slice(0,18).forEach(({o,p})=>{let front=V(0,0,.09).applyQuaternion(o.getWorldQuaternion(q));wreath(p.x+front.x,p.y+2.24,p.z+front.z,.22)});
 }
 // Ground accents are only on actual lawn and explicitly outside pavers/roads. Existing geometry
 // bounds/rays prevent snow patches from appearing inside walls, onto actors, or on pavement.
 if(outdoor&&!asset.includes('robloxia')){
 const terrain=[],blocks=[];stage.traverse(o=>{if(!o.isMesh)return;const n=norm(o.name);if(/^floor(?:grass2?|nightgrass)$|^grassvergegrass2$/.test(n))terrain.push(o);else if(/^(?:floor(?:squarepath|pavers|wetroad)|.*walls|.*steps|.*base|.*shrubs|.*fountain|.*benches)/.test(n))blocks.push(o)});
 const bounds=blocks.map(o=>new T.Box3().setFromObject(o));const ray=new T.Raycaster();let end=0;const limits={bluehouse:[10.2,7.5],mansion:[11.5,9],town:[10,7.5],shelter:[9,6.5]}[asset]||[10,8];
 for(let i=0;i<220&&end<42;i++){let x=(rand()*2-1)*limits[0],z=-2+rand()*(limits[1]+2),rx=.21+rand()*.39,rz=.16+rand()*.26;if(bounds.some(b=>x>b.min.x-rx&&x<b.max.x+rx&&z>b.min.z-rz&&z<b.max.z+rz))continue;
 ray.set(V(x,10,z),V(0,-1,0));let hit=ray.intersectObjects(terrain,false)[0];if(!hit||Math.abs(hit.point.y)>.16)continue;
 place(props.snowcap,x,hit.point.y+.023,z,rx,.026,rz,0,rand()*Math.PI,0);end++}
 }
 function batch(name,matrices,geo,mat){if(!matrices.length){geo.dispose();mat.dispose();return}let m=new T.InstancedMesh(geo,mat,matrices.length);m.name='Christmas.'+name;matrices.forEach((a,i)=>m.setMatrixAt(i,a));m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;m.castShadow=false;root.add(m);resources.push(geo,mat);batches.push(m);return m}
 const std=(color,extras={})=>new T.MeshStandardMaterial({color,roughness:.82,metalness:0,...extras});
 batch('Evergreen',props.green,new T.IcosahedronGeometry(1,0),std(0x175f35));
 batch('Ribbon',props.red,new T.BoxGeometry(1,1,1),std(0xb61625));
 batch('Gold',props.gold,new T.IcosahedronGeometry(1,0),std(0xdca641,{roughness:.49,metalness:.18}));
 batch('Wire',props.wire,new T.CylinderGeometry(1,1,1,5),std(0x17382a));
 batch('White',props.white,new T.IcosahedronGeometry(1,1),std(0xf3f5fa));
 batch('Trunk',props.trunk,new T.CylinderGeometry(1,1,1,6),std(0x5d3824));
 batch('Tree',props.pine,new T.ConeGeometry(1,1,9),std(0x20673c));
 batch('LawnSnow',props.snowcap,new T.IcosahedronGeometry(1,1),std(0xe9f2fb));
 props.balls.forEach((list,i)=>{let m=std(colors[i],{emissive:colors[i],emissiveIntensity:.65,roughness:.45});bulbMaterials.push(m);batch('Bulbs'+i,list,new T.IcosahedronGeometry(1,1),m)});
 let snowfall=null, snowGeo=null, snowMat=null, particle=[];
 if(outdoor&&maxSnow>0){
 const N=Math.min(360,Math.max(1,maxSnow|0)),p=new Float32Array(N*3),s=new Float32Array(N),op=new Float32Array(N);
 const scope=asset.includes('robloxia')?20:13;
 for(let i=0;i<N;i++){particle.push({x:(rand()-.5)*scope,z:(asset==='bluehouse'||asset==='mansion'?-.94:-3.4)+rand()*(asset==='bluehouse'||asset==='mansion'?8.54:11),y:rand()*8,v:.31+rand()*.35,w:rand()*Math.PI*2});s[i]=.022+rand()*.027;op[i]=.40+rand()*.46}
 snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(p,3));snowGeo.setAttribute('size',new T.BufferAttribute(s,1));snowGeo.setAttribute('opacityK',new T.BufferAttribute(op,1));
 // A point sprite is a true camera-facing 2D alpha particle. Perspective-scaled diameter,
 // softly rounded edge (not additive), depth-tested so actors and buildings occlude flakes.
 snowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,uniforms:{viewportScale:{value:510},daylight:{value:1}},vertexShader:`
 attribute float size;attribute float opacityK;uniform float viewportScale;varying float alpha;
 void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*viewportScale/max(.8,-mv.z),1.3,7.5);alpha=opacityK;}
 `,fragmentShader:`
 uniform float daylight;varying float alpha;
 void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float a=(1.-smoothstep(.25,1.,r))*alpha;vec3 c=mix(vec3(.77,.86,1.),vec3(.98,.99,1.),daylight);gl_FragColor=vec4(c,a); if(a<.025)discard;}
 `});snowfall=new T.Points(snowGeo,snowMat);snowfall.name='Christmas.OutsideSnow2D';snowfall.frustumCulled=false;root.add(snowfall);resources.push(snowGeo,snowMat);
 }
 let disposed=false;
 function update({hour=12,daylight=1,focus,cameraPosition,frame=0,fps=60,viewportHeight=1080}={}){
 if(disposed)return;let d=clamp(Number.isFinite(daylight)?daylight:1,0,1);let t=Number(frame||0)/Math.max(1,Number(fps)||60);
 for(let i=0;i<bulbMaterials.length;i++)bulbMaterials[i].emissiveIntensity=(.65+1.05*(1-d))*(.92+.08*Math.sin(t*.85+i*1.4));
 if(snowfall){let f=v(focus,V(0,1,0));let p=snowGeo.attributes.position;for(let i=0;i<particle.length;i++){let a=particle[i],yy=((a.y-a.v*t)%8+8)%8+.1;let x=a.x+.18*Math.sin(t*.41+a.w)+.09*Math.sin(t*.81+a.w*1.2),z=a.z+.11*Math.cos(t*.42+a.w);
 // Closed facades at z~-1.2: near-house outdoor flakes never occupy the interior.
 if(asset==='bluehouse'||asset==='mansion')z=Math.max(-.98,z);
 if(asset.includes('robloxia')){x+=f.x;z+=f.z}
 p.setXYZ(i,x,yy,z)}p.needsUpdate=true;snowMat.uniforms.daylight.value=d;snowMat.uniforms.viewportScale.value=viewportHeight*.52}
 }
 update();
 const stats={active:true,asset,outdoor,indoor,draws:batches.length+(snowfall?1:0),snowParticles:particle.length,instances:batches.reduce((s,b)=>s+b.count,0),wreaths:anchors?2:0,sourceAnchors:anchors,groundSnowPatches:props.snowcap.length};
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();resources.forEach(r=>r.dispose())}
 return {update,dispose,stats,root};
}
