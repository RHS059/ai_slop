import * as T from '../vendor/three.module.min.js'
import {loadWorld,painter} from '../egghead-review/core.mjs?v=11'
import {stage} from './review/scene.mjs?v=47'
export async function player(canvas,progress=()=>{}){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
 const fetchPart=async key=>{
   const path=(key.startsWith('air/')?'./':'../egghead-review/')+key+'.pack'+(key==='air/mobile.bin'?'?v=47':'')
   const r=await fetch(new URL(path,import.meta.url))
   if(!r.ok)throw Error('Missing '+key)
   return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 const v=await loadWorld(T,'station',fetchPart),draw=painter(T,renderer)
 progress('Loading cast and props…')
 const take=await stage(T,v,fetchPart)
 let width
 function show(frame,size=540){
   const w=size,h=size*16/9
   if(width!==w){renderer.setSize(w,h,false);width=w}
   const pose=take.frame(frame/60)
   v.frame(pose,w/h);v.cam.rotateZ(pose.roll);v.cam.updateMatrixWorld()
   draw(v,w,h,size>=1080?2048:1280)
 }
 return {show,release:()=>{take.clear();v.release();renderer.dispose()}}
}
