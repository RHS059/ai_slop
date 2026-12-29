import {finish as makeGrade} from './station/tonemap.mjs?v=11'
import {art} from './zones/kit.mjs'
import {effects} from './zones/vfx.mjs'
import {finish,screen} from './passes.mjs'
export const settings={
 station:{top:0x2781cf,horizon:0xffeff0,mist:0xe0e5ff,fog:.015},
 carrier:{top:0x124875,horizon:0xc8eaff,mist:0x324268,fog:.009,bounce:0x9aa5bf,light:0xffecd9},
 robot:{top:0x111d33,horizon:0x324769,mist:0x273650,fog:.026,bounce:0x98a2bd,light:0xffecce},
 props:{top:0x132030,horizon:0x293e57,mist:0x213248,fog:.018,bounce:0x98a6b9,light:0xfff1de}
}
// Both locations share a physical coordinate system, scene, camera, lifetime and renderer.
// Keep the artist coordinates in deck space and perform the translation only at the boundary.
export const carrierZ = -384
export function isLocation(id){return id==='station'||id==='carrier'}
export async function loadWorld(T,id,fetcher){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,16/9,.018,500)
 cam.up.set(0,0,1)
 const ids=fetcher&&isLocation(id)?['station','carrier']:[id]
 const sets=await Promise.all(ids.map(key=>loadSet(T,key,fetcher,scene,cam)))
 const places=Object.fromEntries(sets.map(a=>[a.id,a]))
 let active='',disposed=false
 function use(name){
   if(disposed||!places[name])throw Error('Location unavailable')
   if(active!==name){
     for(const s of sets)s.k.root.visible=s.id===name
     active=name
   }
   return places[name]
 }
 function release(){
   if(disposed)return
   disposed=true
   for(const s of sets)s.k.dispose()
 }
 for(const s of sets)Object.assign(s,{places,use,release})
 scene.name=ids.length>1?'Station Square + Egg Carrier':id
 return use(id)
}
async function loadSet(T,id,fetcher,scene,cam){
 const src=await import('./'+id+'/world.mjs'+(id==='station'?'?v=11':''))
 const k=art(T,id,{...settings[id],...src.settings})
 const dz=id==='carrier'?carrierZ:0
 k.root.position.z=dz
 k.fx=effects(T,k.root);scene.add(k.root)
 const assets=Object.fromEntries(await Promise.all((src.files||[]).map(async file=>[file,await fetcher(id+'/'+file)])))
 const views=await src.world(T,k,assets)
 k.uni.time.value=1.45;for(const f of k.moves)f(1.45);k.fx.seek(1.45);scene.updateMatrixWorld(true)
 if(!views?.length||!views.every(v=>v.eye.length===3&&v.aim.length===3&&v.id&&v.name))throw Error('Invalid views for '+id)

 function pose(i,portrait){
  const v=views[i];k.selectView?.(v.id)
  return {eye:(portrait&&v.portraitEye)||v.eye,aim:(portrait&&v.portraitAim)||v.aim,fov:(portrait&&v.portraitFov)||v.fov||45}
 }
 function frame({eye,aim,fov},aspect){
  k.setFocus?.(eye,aim)
  if(k.uni.sundown.value&&k.prepareLight)k.uni.haze.value*=k.uni.night.value?1.35:.845
  cam.near=id==="station"?Math.max(.046,Math.min(6,(eye[2]-64)*.085)):.018
  cam.position.set(eye[0],eye[1],eye[2]+dz);cam.lookAt(aim[0],aim[1],aim[2]+dz);cam.fov=fov;cam.aspect=aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  let d=cam.position.distanceTo(new T.Vector3(aim[0],aim[1],aim[2]+dz));k.uni.depthBase.value=d*.27;k.uni.depthRange.value=Math.max(.5,d*1.86)
 }
 return {id,cam,scene,k,views,pose,frame,deckZ:dz}
}
export function painter(T,renderer){
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),post=new T.Scene(),target=new T.WebGLRenderTarget(1,1)
 const uniforms={base:{value:target.texture},stepUV:{value:new T.Vector2()},scale:{value:1}}
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:screen,fragmentShader:finish,depthWrite:false,depthTest:false,uniforms})))
 let grade
 renderer.autoClear=false
 return function(view,width,height,shadow=1536,output=null,scale=Math.min(width,height)/540){
  const {k,scene,cam}=view
  if(k.prepareLight&&k.uni.sundown.value){
    k.prepareLight(cam)
    grade??=makeGrade(T,renderer)
    return grade(view,width,height,shadow,output)
  }
  if(shadow&&k.uni.hasMap.value===0)k.shadows(renderer,scene,shadow)
  target.setSize(width,height);uniforms.stepUV.value.set(1/width,1/height);uniforms.scale.value=scale
  renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam)
  renderer.setRenderTarget(output);renderer.clear();renderer.render(post,flat);renderer.setRenderTarget(null)
 }
}
