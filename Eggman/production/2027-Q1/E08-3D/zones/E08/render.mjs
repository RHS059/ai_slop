console.log=console.error; // keep driver startup diagnostics off the RGBA pipe
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {shoot,cuts} from './scene.mjs';
import assert from 'node:assert/strict';
const dir=import.meta.dirname,studio=path.resolve(process.env.STUDIO_FILM||path.join(dir,'../../studio-film'));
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
const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,width/height,.035,500),movie=shoot(T,scene);
const mode=process.argv[2]||'proof',pipe=!!process.env.PIPE,filenames=[];
const list=mode==='proof'?cuts.map(([at],i)=>Math.floor(30*(at+(cuts[i+1]?.[0]||42)))):mode.includes(':')?(()=>{const [a,b,s=1]=mode.split(':').map(Number);return Array.from({length:Math.ceil((b-a)/s)},(_,i)=>a+i*s)})():mode.split(',').map(Number);
const started=performance.now();
for(const [i,f]of list.entries()){
  assert.ok(Number.isInteger(f)&&f>=0&&f<2520);
  const shot=movie.frame(cam,f);
  if(process.env.SHADOWS!=='0')movie.stage.shadows(renderer,scene,width>=450?1024:768);
  renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam);
  renderer.setRenderTarget(null);renderer.render(post,flat);
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,buf);assert.equal(gl.getError(),0);
  if(pipe)await new Promise((ok,fail)=>process.stdout.write(Buffer.from(buf.buffer),e=>e?fail(e):ok()));
  else{
    raw.getContext('2d').putImageData(new ImageData(buf,width,height),0,0);ctx.drawImage(raw,0,0);
    const fn='f'+String(f).padStart(4,'0')+'.jpg';filenames.push(fn);
    fs.writeFileSync(path.join(dir,'proof',fn),fig.toBuffer('image/jpeg',96));
  }
  if(!pipe||i%60===0||i===list.length-1)console.error(f,cuts[shot][1],Math.round((performance.now()-started)/(i+1))+'ms/frame');
}
if(!pipe)fs.writeFileSync(path.join(dir,'proof/list.txt'),filenames.join('\n')+'\n');
