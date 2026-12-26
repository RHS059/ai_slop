import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {vs,depth,light} from './shader.mjs';
const project=path.resolve(process.env.TOWN_SOURCE || '.');
const require=createRequire(path.join(project,'package.json'));
const T=await import(pathToFileURL(path.join(project,'key/studio/vendor/three.module.min.js')));
if(T.REVISION!=='180')throw Error('Use the original r180 Three.js build.');
const {createCanvas,ImageData}=require('@napi-rs/canvas');
const now=()=>performance.now(),start=now();
const width=+(process.argv[2]||540),height=Math.round(width*16/9),runs=+(process.argv[3]||21);
if(!Number.isInteger(width)||width<90||width>2160||!Number.isInteger(runs)||runs%2!==1||runs<1) throw Error('Use an integer width and a positive odd number of repetitions.');
const stub={addEventListener(){},removeEventListener(){},style:{},width,height};
const gl=require('./engine/gl.cjs')(stub,width,height);
stub.getContext=()=>gl;
const renderer=new T.WebGLRenderer({canvas:stub,context:gl,antialias:false});
renderer.setSize(width,height,false);renderer.autoClear=false;
const data=JSON.parse(fs.readFileSync('manifest.json'));
const source=fs.readFileSync('geometry.bin');
const cam=new T.PerspectiveCamera(data.camera.fov*180/Math.PI,width/height,.08,450);
cam.matrix.fromArray(data.camera.matrix);cam.matrix.decompose(cam.position,cam.quaternion,cam.scale);
cam.updateMatrixWorld();
const land=new T.Scene(),hero=new T.Scene();
const sun=new T.OrthographicCamera(-1.34,1.34,1.34,-1.34,.1,10.);
const depthTarget=new T.WebGLRenderTarget(1024,1024,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
const bg=new T.WebGLRenderTarget(Math.ceil(width*.62),Math.ceil(height*.62));
const shadowMV=new T.Matrix4();
const key=new T.Vector3(...data.lights['Large silk'].position);
const edge=new T.Vector3(...data.lights['Cool edge'].position);
const depthPass=new T.ShaderMaterial({vertexShader:vs,fragmentShader:depth,side:T.DoubleSide});
for(const b of data.batches){
 const g=new T.BufferGeometry();
 const inter=new T.InterleavedBuffer(new Float32Array(source.buffer,source.byteOffset+b.start,b.count*9),9);
 for(const [k,i] of [['position',0],['normal',3],['tint',6]])g.setAttribute(k,new T.InterleavedBufferAttribute(inter,3,i));
 g.setIndex(new T.BufferAttribute(new Uint32Array(source.buffer,source.byteOffset+b.index,b.elements),1));
 const tag=['Scarlet','Eyes','Master Emerald','Wet paint'].indexOf(b.material.split(' | ').at(-1))+1;
 const p={low:new T.Vector3(...b.color),high:new T.Vector3(...b.high),rough:b.rough,metal:b.metal,emission:b.emission,tag,layer:{land:0,base:1,hero:2}[b.layer],shadow:depthTarget.texture,lightView:shadowMV,key,edge};
 const uniforms=Object.fromEntries(Object.entries(p).map(([n,value])=>[n,{value}]));
 const mesh=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vs,fragmentShader:light,uniforms,side:T.DoubleSide}));
 mesh.frustumCulled=false;(b.layer==='land'?land:hero).add(mesh);
}
const setup=now()-start,staticStart=now();
renderer.setRenderTarget(bg);renderer.setClearColor(new T.Color(.607,.749,.83));renderer.clear();
renderer.render(land,cam);renderer.setRenderTarget(null);
const sheet=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
sheet.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthWrite:false,depthTest:false,uniforms:{base:{value:bg.texture},offset:{value:new T.Vector2(1/width,1/height)}},
 vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 tex;uniform sampler2D base;uniform vec2 offset;void main(){vec2 o=offset*(.55+2.8*tex.y)*(1./540.)/offset.x;vec3 b=texture2D(base,tex).rgb;for(int i=0;i<12;i++){float a=float(i)*2.39996;b+=texture2D(base,tex+vec2(cos(a),sin(a))*o*sqrt(float(i)*.18)).rgb;}gl_FragColor=vec4(b/13.,1.);}`
})));
const capture=new T.WebGLRenderTarget(width,height);
const finishScene=new T.Scene();
finishScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthWrite:false, depthTest:false,
 uniforms:{base:{value:capture.texture},stepUV:{value:new T.Vector2(1/width,1/height)},scale:{value:width/540}},
 vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 tex;uniform sampler2D base;uniform vec2 stepUV;uniform float scale;
 void main(){
   vec4 here=texture2D(base,tex);
   vec3 c=here.rgb;
   float occlusion=0.;
   if(here.a<.995){
     float phi=1.27;
     for(int i=0;i<16;i++){
       float a=2.39996*float(i)+phi,r=2.+.086*float(i*i);
       vec2 dir=vec2(cos(a),sin(a));
       float dz=here.a-texture2D(base,tex+dir*stepUV*r*scale).a;
       occlusion+=smoothstep(.009,.027,dz)*(1.-smoothstep(.031,.154,dz));
     }
     occlusion*=.036;
   }
   vec3 box=(texture2D(base,tex+vec2(stepUV.x,0.)).rgb+texture2D(base,tex-vec2(stepUV.x,0.)).rgb+texture2D(base,tex+vec2(0.,stepUV.y)).rgb+texture2D(base,tex-vec2(0.,stepUV.y)).rgb)*.25;
   c=mix(c,box,.23+.42*smoothstep(.07,.24,length(c-box)));
   c*=1.-occlusion;
   c+=vec3(.038,.021,.005)*smoothstep(.77,.97,dot(c,vec3(.3,.5,.2)));
   gl_FragColor=vec4(c,1.);
 }`
})));
const staticMS=now()-staticStart;
function rebuildEnvironment(){
 renderer.setRenderTarget(bg);renderer.setClearColor(new T.Color(.607,.749,.83));renderer.clear();
 renderer.render(land,cam);renderer.setRenderTarget(null);
}
const buf=new Uint8ClampedArray(width*height*4);
function draw(){
 sun.position.copy(key);sun.up.set(0,0,1);sun.lookAt(0,-.2,1.37);sun.updateMatrixWorld();shadowMV.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
 renderer.setRenderTarget(depthTarget);renderer.setClearColor(0xffffff);renderer.clear();
 hero.overrideMaterial=depthPass;renderer.render(hero,sun);hero.overrideMaterial=null;
 renderer.setRenderTarget(capture);renderer.clear();renderer.render(sheet,flat);renderer.render(hero,cam);
 renderer.setRenderTarget(null);renderer.render(finishScene,flat);
 gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,buf);
 if(gl.getError())throw Error('OpenGL error');
}

const firstStart=now();draw();
const first=now()-firstStart;
for(let i=0;i<3;i++){rebuildEnvironment();draw();}
const values=[],uncached=[];
for(let i=0;i<runs;i++){
 for(const refresh of (i%2?[true,false]:[false,true])){
   const t=now();
   if(refresh)rebuildEnvironment();
   draw();
   (refresh?uncached:values).push(now()-t);
 }
}
const pngStart=now();
const raw=createCanvas(width,height),finish=createCanvas(width,height);
raw.getContext('2d').putImageData(new ImageData(buf,width,height),0,0);
const ctx=finish.getContext('2d');ctx.translate(0,height);ctx.scale(1,-1);ctx.drawImage(raw,0,0);
fs.writeFileSync('knuckles-'+width+'.png',finish.toBuffer('image/png'));
const report={width,height,renderer:"Three.js r"+T.REVISION,unit:"ms",warmups:3,runsPerMode:runs,triangles:data.batches.reduce((s,b)=>s+b.elements/3,0),setup,staticMS,first,renderReadback:values,uncachedDrawAndRead:uncached,uncachedMedian:[...uncached].sort((a,b)=>a-b)[Math.floor(runs/2)],median:[...values].sort((a,b)=>a-b)[Math.floor(runs/2)],pngSave:now()-pngStart};
console.log(report);fs.writeFileSync('timings-'+width+'.json',JSON.stringify(report,null,2));
