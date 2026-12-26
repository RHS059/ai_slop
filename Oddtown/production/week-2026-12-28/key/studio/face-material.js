/** Reusable, original procedural R6 face material.
 * Native source atlas 1024x512, non-degenerate face island measured from
 * Aeresei Head_MBlocky. Face paint rectangle only; no mesh/UV edits.
 * Visual style references: Roblox Creator Hub classic/dynamic comparison;
 * all actual face curves and expressions authored here, not copied decals.
 */
import * as THREE from './vendor/three.module.min.js'
export const R6_FACE_ATLAS = Object.freeze({width:1024,height:512,rect:[927,28,63,66],eyeCenters:[948,970],centerX:959,eyeY:51,mouthY:70})
const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number(v)))
const C=(v,b=0)=>Number.isFinite(Number(v))?Number(v):b
const plain={skin:'#D9A56D',ink:'#211C19',eyeMode:'dot',eyeWidth:8,eyeHeight:10,eyeSpacing:22,eyeY:51,eyeLookX:0,eyeLookY:0,blink:0,browMode:'none',browHeight:10,browAngle:0,browLength:13,browWidth:3,mouthMode:'smile',mouthWidth:36,mouthHeight:12,mouthCurve:10,mouthY:67,mouthTilt:0,talkShape:'rest',teeth:false,tongue:false}
export const FACE_PRESETS=Object.freeze({
  happy:{eyeMode:'dot',browMode:'none',mouthMode:'smile',mouthWidth:34,mouthCurve:12,mouthY:65},
  neutral:{eyeMode:'normal',browMode:'flat',browAngle:0,browHeight:10,mouthMode:'line',mouthWidth:22},
  worry:{eyeMode:'normal',browMode:'angled',browAngle:-.34,browHeight:12,mouthMode:'frown',mouthWidth:27,mouthCurve:8},
  shock:{eyeMode:'wide',browMode:'arch',browHeight:14,mouthMode:'round',mouthWidth:20,mouthHeight:24,tongue:true},
  stern:{eyeMode:'dot',browMode:'angled',browAngle:.37,browHeight:10,mouthMode:'line',mouthWidth:22,mouthTilt:0},
  smug:{eyeMode:'squint',browMode:'angled',browAngle:-.12,browHeight:10,mouthMode:'smile',mouthWidth:30,mouthCurve:8,mouthTilt:3},
  laugh:{eyeMode:'squint',browMode:'arch',browHeight:12,mouthMode:'open',mouthWidth:35,mouthHeight:17,teeth:true,tongue:true},
  sad:{eyeMode:'normal',browMode:'angled',browAngle:-.27,browHeight:12,mouthMode:'frown',mouthWidth:28,mouthCurve:11},
  sleepy:{eyeMode:'squint',browMode:'none',mouthMode:'line',mouthWidth:18},
})
export const TALK_SHAPES=Object.freeze({
 rest:{mode:'line',w:16,h:2},closed:{mode:'line',w:18,h:2},
 wide:{mode:'open',w:34,h:10,teeth:true},open:{mode:'open',w:26,h:20,tongue:true},
 round:{mode:'round',w:15,h:20},smile:{mode:'smile',w:30,h:6},
})
export function resolveFace(params={}) {
 const preset=FACE_PRESETS[params.preset]||FACE_PRESETS.happy
 return {...plain,...preset,...params}
}
function path(ctx,draw,fill,stroke,width=3){
 ctx.beginPath();draw();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
}
function oval(ctx,x,y,rx,ry,fill,stroke,width=1.4){
 path(ctx,()=>ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2),fill,stroke,width)
}
function line(ctx,x1,y1,x2,y2,stroke,width=3){path(ctx,()=>{ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)},null,stroke,width)}
function drawEye(ctx,p,x,side){
 const y=clamp(p.eyeY,44,56),w=clamp(p.eyeWidth,4,14)/2,h=clamp(p.eyeHeight,4,16)/2
 const blink=clamp(p.blink,0,1),ry=Math.max(.3,h*(1-blink))
 if(blink>.91||p.eyeMode==='squint'){
  path(ctx,()=>{ctx.moveTo(x-w*1.2,y);ctx.quadraticCurveTo(x,y-3.5*(1-blink),x+w*1.2,y)},null,p.ink,3)
 } else if(p.eyeMode==='wide'){
  oval(ctx,x,y,w*1.35,ry*1.25,'#FFF7E8',p.ink,1.5)
  oval(ctx,x+clamp(p.eyeLookX,-1,1)*w*.5,y+clamp(p.eyeLookY,-1,1)*ry*.5,w*.54,ry*.56,p.ink)
  if(blink<.4)oval(ctx,x-1,y-1,.6,.65,'#FFF7E8')
 } else {
  const size=p.eyeMode==='normal'?1:.85
  oval(ctx,x,y,w*size,ry*size,p.ink)
  if(p.eyeHighlight&&blink<.65)oval(ctx,x-w*.26,y-ry*.38,Math.max(.7,w*.20),Math.max(.7,ry*.15),'#FFF5DE')
 }
 if(p.lashes&&blink<.93){
  const sign=side<0?-1:1,ex=x+sign*w*.73,ey=y-ry*.53
  line(ctx,ex,ey,ex+sign*3.0,ey-2.8,p.ink,1.35)
  line(ctx,ex+sign*.4,ey+1.8,ex+sign*3.7,ey-.1,p.ink,1.15)
 }
 if(p.ageLines&&blink<.75){
  const sign=side<0?-1:1,xx=x+sign*(w+3.1),ink=p.ageInk||'#B79062'
  line(ctx,xx,y+4,xx+sign*2.2,y+3.3,ink,.65)
  line(ctx,xx,y+7,xx+sign*2.1,y+8,ink,.65)
 }
 if(p.browMode!=='none'){
  const by=y-clamp(p.browHeight,5,16),bw=clamp(p.browLength,7,17)/2,
   a=clamp(p.browAngle,-.65,.65)*(side===-1?1:-1),dy=Math.tan(a)*bw,
   thick=clamp(p.browWidth,1.5,4.5)
  if(p.browMode==='arch')path(ctx,()=>{ctx.moveTo(x-bw,by+dy+2);ctx.quadraticCurveTo(x,by-4,x+bw,by-dy+2)},null,p.browInk||p.ink,thick)
  else line(ctx,x-bw,by-dy,x+bw,by+dy,p.browInk||p.ink,thick)
 }
}
function drawMouth(ctx,p){
 let m=p.mouthMode,w=clamp(p.mouthWidth,10,42),h=clamp(p.mouthHeight,2,26),curve=clamp(p.mouthCurve,1,20),y=clamp(p.mouthY,63,84),tilt=clamp(p.mouthTilt,-5,5)
 let teeth=Boolean(p.teeth),tongue=Boolean(p.tongue)
 if(m==='talking'){const v=TALK_SHAPES[p.talkShape]||TALK_SHAPES.rest;m=v.mode;w=v.w;h=v.h;teeth=Boolean(v.teeth);tongue=Boolean(v.tongue)}
 const x=clamp(p.faceCenterX??R6_FACE_ATLAS.centerX,957,962),l=x-w/2,r=x+w/2
 if(m==='smile'||m==='frown')path(ctx,()=>{ctx.moveTo(l,y-tilt/2);ctx.quadraticCurveTo(x,y+(m==='smile'?curve:-curve),r,y+tilt/2)},null,p.ink,3.7)
 else if(m==='line'||m==='closed')line(ctx,l,y-tilt/2,r,y+tilt/2,p.ink,3.4)
 else if(m==='round'){
   oval(ctx,x,y+2,w/2,h/2,p.ink)
   if(tongue)oval(ctx,x,y+h*.30,w*.26,h*.16,'#9E4847')
 } else {
   path(ctx,()=>{ctx.moveTo(l,y-h*.2);ctx.quadraticCurveTo(x,y-h*.52,r,y-h*.2);ctx.quadraticCurveTo(x,y+h*.95,l,y-h*.2);ctx.closePath()},p.ink)
   if(teeth)path(ctx,()=>{ctx.moveTo(l+3,y-h*.19);ctx.quadraticCurveTo(x,y-h*.38,r-3,y-h*.19);ctx.lineTo(r-6,y+h*.04);ctx.quadraticCurveTo(x,y+h*.10,l+6,y+h*.04);ctx.closePath()},'#F8F0DD')
   if(tongue)oval(ctx,x,y+h*.42,w*.21,h*.12,'#A34A49')
 }
}
/** Each independent texture is a small transparent image fitted to an
 * exact native-UV rectangle. No image is composited into another face map.
 * GLTF UVs already flipped by Blender's glTF exporter: V=0 is image top.
 * L/R correspond to the actor's anatomy, not the observer's left/right.
 */
export const FACE_SLOTS=Object.freeze({
 "eye.L":Object.freeze({rect:[957,27,35,37],kind:"eye",side:1}),
 "eye.R":Object.freeze({rect:[926,27,35,37],kind:"eye",side:-1}),
 "mouth":Object.freeze({rect:[931,56,56,41],kind:"mouth"}),
})
function makeCanvas(w,h){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h)
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 throw Error('A browser canvas is required; pass canvasFactory for tests.')
}
export function drawFaceSlot(ctx,slot,parameters={},scale=4) {
 const p=resolveFace(parameters),r=FACE_SLOTS[slot]
 if(!r)throw Error('Unknown face slot '+slot)
 const [x,y,w,h]=r.rect
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w*scale,h*scale)
 ctx.setTransform(scale,0,0,scale,-x*scale,-y*scale)
 ctx.beginPath();ctx.rect(x+1,y+1,w-2,h-2);ctx.clip()
 if(r.kind==='eye')drawEye(ctx,p,clamp(p.faceCenterX??R6_FACE_ATLAS.centerX,957,962)+r.side*clamp(p.eyeSpacing,14,29)/2,r.side)
 else drawMouth(ctx,p)
 ctx.restore();return p
}
function headMesh(root){
 let head=null;root.traverse(n=>{if(n.isMesh&&(n.name==='Head_MBlocky'||n.userData?.source_mesh==='Head_MBlocky'))head=n})
 if(!head)throw Error('Authentic R6 Head_MBlocky mesh not found')
 return head
}
/** Overlay only actual source front-facing triangles with non-degenerate
 * UVs and a real overlap with the named slot. Never export whole head duplicate.
 * Offset a fraction of a millimetre along exact source normals.
 */
export function makeDecalGeometry(head,slot){
 const rect=FACE_SLOTS[slot]?.rect
 if(!rect)throw Error('Unknown face slot '+slot)
 const g=head.geometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),idx=g.index
 if(!p||!n||!uv)throw Error('Native source position, normal and UV required')
 const A=R6_FACE_ATLAS,[x0,y0,w,h]=rect,vertices=[],normals=[],tex=[],triangles=[]
 const count=idx?idx.count:p.count
 const get=i=>idx?idx.getX(i):i
 for(let i=0;i<count;i+=3){
   const ids=[get(i),get(i+1),get(i+2)]
   const px=ids.map(j=>uv.getX(j)*A.width),py=ids.map(j=>uv.getY(j)*A.height)
   const area=(px[1]-px[0])*(py[2]-py[0])-(py[1]-py[0])*(px[2]-px[0])
   if(Math.abs(area)<.0001||ids.some(j=>p.getZ(j)<=0))continue
   if(Math.max(...px)<x0||Math.min(...px)>x0+w||Math.max(...py)<y0||Math.min(...py)>y0+h)continue
   if(ids.reduce((a,j)=>a+n.getZ(j),0)/3<.2)continue
   const lift=.0007
   for(let k=0;k<3;k++){const j=ids[k],nx=n.getX(j),ny=n.getY(j),nz=n.getZ(j);vertices.push(p.getX(j)+nx*lift,p.getY(j)+ny*lift,p.getZ(j)+nz*lift);normals.push(nx,ny,nz);tex.push((px[k]-x0)/w,(py[k]-y0)/h)}
   triangles.push(i/3)
 }
 if(!vertices.length)throw Error('No genuine front source triangles found for '+slot)
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g2.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g2.computeBoundingSphere()
 g2.userData={slot,sourceTriangleIds:triangles};return g2
}
/** Per-instance editable face with exactly three independently swappable
 * transparent decal textures (two eye/brow slots and mouth). Head skin is a
 * separate solid material; original clothing remains untouched.
 */
export function createR6FaceMaterial(actor,params={},options={}) {
 const head=headMesh(actor),original=head.material
 if(Array.isArray(original))throw Error('Expected one native R6 source material')
 const source=original.map
 let skin=params.skin
 if(!skin&&source?.image){const c=(options.canvasFactory||makeCanvas)(1024,512),ctx=c.getContext('2d');ctx.drawImage(source.image,0,0,1024,512);const d=ctx.getImageData(900,20,1,1).data;skin='#'+[...d.slice(0,3)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 skin=skin||plain.skin
 const material=original.clone();material.name='R6 clean skin';material.map=null;material.color.set(skin);material.needsUpdate=true;head.material=material
 const scale=clamp(options.supersampling||4,1,8),slots={},overrides={"eye.L":{},"eye.R":{},"mouth":{}}
 const geometryProfile=Object.fromEntries(['faceCenterX','eyeSpacing','eyeWidth','eyeHeight','eyeY','mouthY','lashes','eyeHighlight','ageLines','ageInk','browInk'].filter(k=>k in params).map(k=>[k,params[k]]));let state=resolveFace({...params,skin}),disposed=false
 for(const [name,spec] of Object.entries(FACE_SLOTS)){
   const [x,y,w,h]=spec.rect,canvas=(options.canvasFactory||makeCanvas)(w*scale,h*scale),ctx=canvas.getContext('2d')
   const texture=new THREE.CanvasTexture(canvas);texture.flipY=false;texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false
   const decalMaterial=new THREE.MeshBasicMaterial({name:'R6 '+name+' Texture Slot',map:texture,transparent:true,alphaTest:.015,depthWrite:false,side:THREE.FrontSide,toneMapped:false})
   const mesh=new THREE.Mesh(makeDecalGeometry(head,name),decalMaterial);mesh.name='face:'+name;mesh.userData.faceSlot=name;mesh.renderOrder=20;head.add(mesh)
   slots[name]={name,mesh,texture,canvas,ctx,revision:0,customImage:null}
 }
 const eyeKeys=new Set(['faceCenterX','eyeMode','eyeWidth','eyeHeight','eyeSpacing','eyeY','eyeLookX','eyeLookY','blink','browMode','browHeight','browAngle','browLength','browWidth','lashes','eyeHighlight','ageLines','ageInk','browInk'])
 const mouthKeys=new Set(['faceCenterX','mouthMode','mouthWidth','mouthHeight','mouthCurve','mouthY','mouthTilt','talkShape','teeth','tongue'])
 const repaint=names=>{if(disposed)throw Error('Face material disposed');for(const name of names){const s=slots[name];if(s.customImage){s.ctx.setTransform(1,0,0,1,0,0);s.ctx.clearRect(0,0,s.canvas.width,s.canvas.height);s.ctx.drawImage(s.customImage,0,0,s.canvas.width,s.canvas.height)}else drawFaceSlot(s.ctx,name,{...state,...overrides[name]},scale);s.texture.needsUpdate=true;s.revision++}return API}
 const eyeName=side=>{const n='eye.'+side;if(!slots[n])throw Error('Eye side must be L or R');return n}
 const patchSlot=(name,patch)=>{overrides[name]={...overrides[name],...patch};slots[name].customImage=null;return repaint([name])}
 const clearImages=names=>{for(const name of names)slots[name].customImage=null}
 const API={head,material,slots,get parameters(){return {...state}},get slotParameters(){return Object.fromEntries(Object.keys(slots).map(k=>[k,{...state,...overrides[k]}]))},
  set(patch){if(patch.preset)return this.preset(patch.preset,patch);state={...state,...patch};if('skin'in patch){material.color.set(patch.skin);material.needsUpdate=true}
   const k=Object.keys(patch),names=[];if(k.some(v=>eyeKeys.has(v)||v==='ink'))names.push('eye.L','eye.R');if(k.some(v=>mouthKeys.has(v)||v==='ink'))names.push('mouth');for(const name of names)for(const key of k)delete overrides[name][key];clearImages(names);return repaint(names)},
  setEye(side,patch){const name=eyeName(side);return patchSlot(name,patch)},
  setMouth(patch){return patchSlot('mouth',patch)},
  swapImage(slot,image){if(!slots[slot])throw Error('Unknown face texture slot '+slot);slots[slot].customImage=image||null;return repaint([slot])},
  preset(name,patch={}){if(!FACE_PRESETS[name])throw Error('Unknown face preset '+name);state=resolveFace({preset:name,skin:state.skin,ink:state.ink,...geometryProfile,...patch});material.color.set(state.skin);for(const k of Object.keys(overrides))overrides[k]={};clearImages(Object.keys(slots));return repaint(Object.keys(slots))},
  talk(shape){if(!TALK_SHAPES[shape])throw Error('Unknown talk shape '+shape);return this.setMouth({mouthMode:'talking',talkShape:shape})},
  blink(value,side){return side?this.setEye(side,{blink:clamp(value,0,1)}):this.set({blink:clamp(value,0,1)})},
  dispose(){if(!disposed){for(const s of Object.values(slots)){head.remove(s.mesh);s.mesh.geometry.dispose();s.mesh.material.dispose();s.texture.dispose()}head.material=original;material.dispose();disposed=true}},
 }
 return repaint(Object.keys(slots))
}
