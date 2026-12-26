/**
 * E03 moving-camera extension of Oddtown's 60 Hz ring exporter.
 * Uses the unmodified Town-Source Three.js r180 module, EGL bridge and raw RGBA protocol.
 */
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {vs,depth,light} from './shader.mjs';
import {surface,skyVert,skyFrag,screen,finish,soften} from './passes.mjs';
const project=path.resolve(process.env.TOWN_SOURCE||path.join(import.meta.dirname,'../../town/Town-Source'));
const require=createRequire(path.join(project,'package.json'));
const T=await import(pathToFileURL(path.join(project,'key/studio/vendor/three.module.min.js')));
if(T.REVISION!=='180') throw Error('Use the Oddtown Three.js r180 build.');
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const now=()=>performance.now(),start=now(),log=console.error;console.log=log;
const folder=path.resolve(process.argv[2]),width=+(process.argv[3]||540),height=Math.round(width*16/9);
const mode=process.argv[4]||'check',pipe=!!process.env.PIPE;
const stub={addEventListener(){},removeEventListener(){},style:{},width,height};
const gl=require('./engine/gl.cjs')(stub,width,height);stub.getContext=()=>gl;
const renderer=new T.WebGLRenderer({canvas:stub,context:gl,antialias:false});
renderer.setSize(width,height,false);renderer.autoClear=false;
renderer.debug.onShaderError=(gl,program,vert,frag)=>{throw Error(gl.getShaderInfoLog(vert)+'\n'+gl.getShaderInfoLog(frag)+'\n'+gl.getProgramInfoLog(program))};
const data=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json')));
const source=fs.readFileSync(path.join(folder,'geometry.bin'));
const frames=data.frames??[{camera:data.camera,gem:[0,-.28,.626]}],count=frames.length,mid=Math.floor(count/2);
const list=mode==='all'?Array.from(frames.keys()):mode==='mid'?[mid]:mode==='check'?[0,mid,count-1]:mode.split(',').map(Number);
const env=data.environment||'shrine',island=env==='island',bay=env==='hangar',outdoor=env==='shrine',plane=env==='flight';
const close=outdoor&&frames[0].camera.matrix[13]>-7;
const cam=new T.PerspectiveCamera(40,width/height,island?.35:.038,island?6600:2000);
const land=new T.Scene(),hero=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
const radius=bay?2.9:plane?2.32:close?1.6:3;
const sun=new T.OrthographicCamera(-radius,radius,radius,-radius,.1,15.);
const depthTarget=new T.WebGLRenderTarget(896,896,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
const bg=new T.WebGLRenderTarget(Math.ceil(width*.68),Math.ceil(height*.68));
bg.depthTexture=new T.DepthTexture(bg.width,bg.height,T.UnsignedIntType);
const shadowMV=new T.Matrix4();
const key=new T.Vector3(...(data.lights?.[bay?'Warm key':'Large silk']?.position??(bay?[-2.3,-2,3.4]:[2,-3.7,3.9])));
const edge=new T.Vector3(...(data.lights?.[bay?'Starboard':'Cool edge']?.position??[2.4,.5,1.83]));
const gem=new T.Vector3(),clock={value:0},span={value:1},origin={value:0};
const depthPass=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:depth,side:T.DoubleSide});
const moving=[],animatedMaterials=[];
const uni=p=>Object.fromEntries(Object.entries(p).map(([n,value])=>[n,{value}]));
const useShadow=!island&&process.env.SHADOWS!=='0';
for(const b of data.batches){
 const g=new T.BufferGeometry(),l=b.layer,name=b.material;
 const inter=new T.InterleavedBuffer(new Float32Array(source.buffer,source.byteOffset+b.start,b.count*9),9);
 for(const [k,i] of [['position',0],['normal',3],['tint',6]])g.setAttribute(k,new T.InterleavedBufferAttribute(inter,3,i));
 g.setIndex(new T.BufferAttribute(new Uint32Array(source.buffer,source.byteOffset+b.index,b.elements),1));
 const tag=['Scarlet','Eyes','Master Emerald','Wet paint','Optics','Gloves'].indexOf(name.split(' | ').at(-1).split('.')[0])+1;
 const cloud=l==='cloud',sea=l==='sea',background=close&&l==='land';
 const layer={land:0,base:1,hero:2,vehicle:3,sea:4,cloud:5}[l]??2;
 const p={low:new T.Vector3(...(b.color??b.low)),high:new T.Vector3(...(b.high??b.color??b.low)),rough:b.rough??.5,metal:b.metal??0,emission:b.emission??0,tag,layer,shadow:depthTarget.texture,lightView:shadowMV,key,edge,gem};
 const uniforms={...uni(p),clock,span,origin};
 const fragmentShader=surface(env,close,l,name,light,useShadow);
 const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader,uniforms,side:(cloud||(bay&&name.startsWith('Pilot')))?T.FrontSide:T.DoubleSide,transparent:cloud,depthWrite:!cloud});
 const mesh=new T.Mesh(g,mat);mesh.matrixAutoUpdate=false;mesh.name=name;
 if(b.matrix)mesh.matrix.fromArray(b.matrix);
 if(b.motion!=null&&b.motion>=0)moving.push([mesh,b.motion]);
 if(sea)mesh.renderOrder=3;
 if((l==='hero'||l==='base'||l==='vehicle')&&b.shadow!==false)mesh.layers.enable(1);
 (background?land:hero).add(mesh);
}
sun.layers.set(1);
function sheet(vertexShader,fragmentShader,uniforms,depthWrite=false){
 const scene=new T.Scene();
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite,depthTest:depthWrite}));
 mesh.frustumCulled=false;scene.add(mesh);return scene;
}
const skyPath=path.resolve(process.env.SKY_FILE||path.join(import.meta.dirname,'../../scale/cumulus.f32'));
const src=fs.readFileSync(skyPath),skyH=Math.round(Math.sqrt(src.length/24));
if(skyH*skyH*24!==src.length)throw Error('Sky HDR dimensions');
const floats=new Float32Array(src.buffer,src.byteOffset,src.length/4),pixels=new Uint8Array(skyH*skyH*8);
for(let i=0,j=0;i<floats.length;i+=3,j+=4){
 for(let n=0;n<3;n++){const x=floats[i+n];pixels[j+n]=Math.min(255,Math.round(Math.sqrt(x/(.70+x))*255));}
 pixels[j+3]=255;
}
const hdr=new T.DataTexture(pixels,2*skyH,skyH,T.RGBAFormat);
hdr.minFilter=hdr.magFilter=T.LinearFilter;hdr.wrapS=T.RepeatWrapping;hdr.needsUpdate=true;
const skies=sheet(skyVert,skyFrag,uni({rays:cam.matrixWorld,invProj:cam.projectionMatrixInverse,sky:hdr}));
const offset=new T.Vector2(1/width,1/height),blur=sheet(screen,soften,uni({base:bg.texture,Z:bg.depthTexture,offset}),true);
const capture=new T.WebGLRenderTarget(width,height);
const finishScene=sheet(screen,finish,uni({base:capture.texture,stepUV:offset,scale:width/540,bloom:bay?.9:island?.22:.31}));
let cache=null;
function draw(f,buf){
 const frame=frames[f];if(!frame)throw Error('No frame '+f);
 const camera=frame.camera,hidden=new Set(frame.hidden??[]);
 cam.matrix.fromArray(camera.matrix);cam.matrix.decompose(cam.position,cam.quaternion,cam.scale);
 cam.fov=camera.fov*180/Math.PI;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 clock.value=(f+(data.start??0))/60;
 gem.fromArray(frame.gem||[1000,1000,1000]);
 const focus=camera.focus??3;
 span.value=island?250:bay?6:close?3.45:plane?5:15;origin.value=island?0:Math.max(.05,focus-span.value*.44);
 for(const [mesh,index] of moving){
   const a=frame.motion[index];mesh.visible=!!a&&!hidden.has(index);
   if(mesh.visible){mesh.matrix.fromArray(a);mesh.matrixWorldNeedsUpdate=true}
 }
 if(useShadow){
   sun.position.copy(key);sun.up.set(0,0,1);sun.lookAt(0,bay?.32:-.2,1.37);sun.updateMatrixWorld();
   shadowMV.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
   renderer.setRenderTarget(depthTarget);renderer.setClearColor(0xffffff);renderer.clear();
   hero.overrideMaterial=depthPass;renderer.render(hero,sun);hero.overrideMaterial=null;
 }
 if(close){
   const id=JSON.stringify(camera);
   if(cache!==id){cache=id;renderer.setRenderTarget(bg);renderer.clear();renderer.render(skies,flat);renderer.render(land,cam)}
 }
 renderer.setRenderTarget(capture);renderer.setClearColor(new T.Color(.034,.035,.063));renderer.clear();
 if(close)renderer.render(blur,flat);else if(!bay)renderer.render(skies,flat);
 renderer.render(hero,cam);renderer.setRenderTarget(null);renderer.render(finishScene,flat);
 gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,buf);
 const err=gl.getError();if(err)throw Error('OpenGL error '+err);
}
const raw=createCanvas(width,height),final=createCanvas(width,height),ctx=final.getContext('2d');
ctx.translate(0,height);ctx.scale(1,-1);
const avail=Array.from({length:3},()=>new Uint8ClampedArray(width*height*4)),waiters=[];
const times=[],triangles=data.batches.reduce((s,b)=>s+b.elements/3,0);
log(path.basename(folder),env,width,height,triangles,'tris',moving.length,'moving',count,'frames. setup',Math.round(now()-start),'ms');
let t=now();
for(const f of list){
 const buf=pipe?(avail.pop()??await new Promise(cb=>waiters.push(cb))):avail[0];
 const a=now();draw(f,buf);times.push(now()-a);
 if(pipe){
   process.stdout.write(Buffer.from(buf.buffer),err=>{if(err)throw err;const cb=waiters.shift();if(cb)cb(buf);else avail.push(buf)});
 }else{
   raw.getContext('2d').putImageData(new ImageData(buf,width,height),0,0);
   ctx.drawImage(raw,0,0);fs.writeFileSync(path.join(folder,'qa-'+width+'-'+f+'.jpg'),final.toBuffer('image/jpeg',96));
 }
 if(times.length<3||times.length%60===0||times.length===list.length)log(f,Math.round(times.at(-1)),'ms',(times.length*1000/(now()-t)).toFixed(2),'fps');
}
if(pipe)await new Promise(r=>process.stdout.write(Buffer.alloc(0),r));
const sorted=[...times].sort((a,b)=>a-b);
const report={renderer:'Oddtown Three.js r'+T.REVISION,environment:env,triangles,moving:moving.length,width,height,frames:times.length,ms:now()-start,median:sorted[Math.floor(sorted.length/2)],p95:sorted[Math.floor(sorted.length*.95)],drawMS:times};
if(pipe)fs.writeFileSync(path.join(folder, mode==='all'?'timings.json':'timings-'+list[0]+'.json'),JSON.stringify(report));
