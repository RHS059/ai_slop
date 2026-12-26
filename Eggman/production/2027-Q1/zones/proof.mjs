import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {createZone,zones,zoneIds} from './index.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir=import.meta.dirname,studio=path.resolve(process.env.STUDIO_FILM||path.join(dir,'../studio-film'));
const town=path.join(studio,'town/Town-Source');
const require=createRequire(path.join(town,'package.json'));
const T=await import(pathToFileURL(path.join(town,'key/studio/vendor/three.module.min.js')));
const {finish,screen}=await import(pathToFileURL(path.join(studio,'full/engine/passes.mjs')));
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const width=Number(process.env.WIDTH||540),height=Math.round(width*16/9);
const stub={addEventListener(){},removeEventListener(){},style:{},width,height};
const gl=require('./engine/gl.cjs')(stub,width,height);stub.getContext=()=>gl;
const renderer=new T.WebGLRenderer({canvas:stub,context:gl,antialias:false});
renderer.setSize(width,height,false);renderer.autoClear=false;
renderer.debug.onShaderError=(gl,program,vert,frag)=>{throw Error(gl.getShaderInfoLog(vert)+'\n'+gl.getShaderInfoLog(frag)+'\n'+gl.getProgramInfoLog(program))};
const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),post=new T.Scene();
const target=new T.WebGLRenderTarget(width,height);
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:screen,fragmentShader:finish,depthWrite:false,depthTest:false,uniforms:{base:{value:target.texture},stepUV:{value:new T.Vector2(1/width,1/height)},scale:{value:width/540}}})));
const buf=new Uint8ClampedArray(width*height*4),fig=createCanvas(width,height),raw=createCanvas(width,height),ctx=fig.getContext('2d');
ctx.translate(0,height);ctx.scale(1,-1);
const ids=process.argv.slice(2);const report=[];
for(const id of ids.length?ids:zoneIds){
 const t0=performance.now(),scene=new T.Scene(),cam=new T.PerspectiveCamera(48,width/height,.038,500);
 const stage=createZone(T,id);scene.add(stage.root);
 let triangles=0;
 stage.root.traverse(o=>{if(o.isMesh){
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);
   triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
 }});
 function draw(t,label,mode='wide'){
   stage.frameCamera(cam,t,mode);stage.seek(t);
   stage.shadows(renderer,scene,width>360?1536:1024);
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam);
   renderer.setRenderTarget(null);renderer.render(post,flat);
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,buf);assert.equal(gl.getError(),0);
   if(label){
     raw.getContext('2d').putImageData(new ImageData(buf,width,height),0,0);ctx.drawImage(raw,0,0);
     fs.writeFileSync(path.join(dir,'proof',label+'.png'),fig.toBuffer('image/png'));
   }
   return createHash('sha256').update(buf).digest('hex');
 }
 const a=draw(1.45,id);
 if(!process.env.FAST){
  const b=draw(3.57,id+'-alt');
  assert.notEqual(a,b);
  assert.equal(a,draw(1.45));
  const c=draw(.55,id+'-medium','medium');
  stage.impact(30,[0,0,1.16]);const f=draw(.55,id+'-impact','medium');assert.notEqual(c,f);
  stage.clearImpacts();assert.equal(c,draw(.55,null,'medium'));
 }
 const row={id,r:T.REVISION,width,height,triangles,props:Object.keys(stage.props),sha256:a,verifiedSeekAndVFX:!process.env.FAST,ms:Math.round(performance.now()-t0)};
 console.log(id,row.ms+' ms',triangles+' tris');report.push(row);stage.dispose();assert.equal(scene.children.length,0);
}
if(!ids.length&&!process.env.FAST)fs.writeFileSync(path.join(dir,'proof/report.json'),JSON.stringify(report,null,2));
