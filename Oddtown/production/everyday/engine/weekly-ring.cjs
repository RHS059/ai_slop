const {createCanvas,Image,ImageData,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path'),url=require('url');
const root=path.resolve(__dirname,'../key/studio');
const [width='360',frames='0',dest='test',project='../../week/T01/project.json']=process.argv.slice(2);
const w=+width,h=Math.round(w*16/9);const out=path.resolve(dest);fs.mkdirSync(out,{recursive:true});
const origFetch=global.fetch;const Request_=Request;
global.Request=class extends Request_{constructor(x,y){super(typeof x==='string'?new URL(x,'http://assets/').href:x,y)}};
global.fetch=async (x,...opts)=>{let f=x.url??String(x);if(/^(blob|data):/.test(f))return origFetch(x,...opts);let u=new URL(f,'http://assets/');
let filename=u.protocol==='file:'?url.fileURLToPath(u):path.join(root,u.pathname);
if(!filename.startsWith(root+'/'))throw Error('Path outside studio');
let data=await fs.promises.readFile(filename);return new Response(data,{headers:{'Content-Length':String(data.length)}})};
const canvas=createCanvas(w,h);console.log=console.error;
const pipe=Boolean(process.env.PIPE);
const stub={addEventListener(){},removeEventListener(){},style:{},width:w,height:h};
let webgl=require('./gl.cjs')(stub,w,h);
stub.getContext=t=>webgl;let first=true;
const elements={stageCanvas:canvas};
const mkCanvas=()=>createCanvas(1,1);
function img(){
 const im=new Image();im.addEventListener=(k,fn)=>im['on'+k]=()=>fn.call(im);im.removeEventListener=()=>{};
 const src=Object.getOwnPropertyDescriptor(Image.prototype,"src");Object.defineProperty(im,"src",{set(x){fetch(x).then(r=>r.arrayBuffer()).then(b=>src.set.call(im,Buffer.from(b))).catch(e=>{console.error(x,e);im.onerror?.(e)})},get(){return src.get.call(im)}});
 return im;
}
const doc={getElementById:id=>elements[id]??(elements[id]={style:{}}),createElement:x=>x==='canvas'?(first?(first=false,stub):mkCanvas()):x==='img'?img():{},createElementNS:(_,x)=>x==='canvas'?mkCanvas():img()};
Object.assign(global,{window:global,self:global,devicePixelRatio:1,location:{search:''},document:doc,Image,ImageData,HTMLCanvasElement:canvas.constructor,HTMLImageElement:Image,ProgressEvent:class{},ResizeObserver:class{observe(){}},createImageBitmap:async b=>loadImage(Buffer.from(await b.arrayBuffer())),localStorage:{getItem:()=>null}});
global.loadNativeImage=async u=>loadImage(Buffer.from(await (await fetch(u)).arrayBuffer()));
const {registerHooks}=require('node:module');
global.fastpass=require('./weekpass.cjs');
const source=path.join(root,process.env.MODULE||'workbench-v19.js');
let js=fs.readFileSync(source,'utf8').split('async function scheduleDraw()')[0]
.replace('blitGraded();','')
.replace('setSceneLight(s,view);const effects=lightingRig.effects();','let effects;if(lastShot!==s||s.dynamicCamera){lastShot=s;setSceneLight(s,view);effects=lightingRig.effects();')
.replace('// In camera preview letterbox','}else effects=lightingRig.effects(); // In camera preview letterbox')
.replace('v=sample(tracks(a,s.start),f);','v=sample(record.cachedTracks??=tracks(a,s.start),f);')
.replace('async function drawFrame(f,forceCamera=false){','const doPass=globalThis.fastpass(T,renderer,studioRenderer); let lastShot=null;async function drawFrame(f,forceCamera=false){')
.replace('const stats=studioRenderer.render(scene,c,w,h,viewport,grade(),','const stats=doPass(s,actorMap,stageNode,scene,c,w,h,viewport,grade(),')
.replace('const image=new Image();image.src=url;await image.decode();return image','return globalThis.loadNativeImage(url)')
.replaceAll("shot().lighting","s.lighting").replaceAll("shot().timeOfDay","s.timeOfDay")
+"\nexport {drawFrame,renderer,grade,gradeFilter}; export function setProject(q){p=validate(q);renderedShot=null;}";
const modify=require('./opt.js');registerHooks({load(x,c,next){if(x===url.pathToFileURL(source).href)return {format:'module',source:js,shortCircuit:true};return modify(x,next,c)}});
(async()=>{
 const q=JSON.parse(fs.readFileSync(path.resolve(root,project)));let mod=await import(source);
 if(process.env.LOCK)for(let s of q.shots){delete s.camera.endEye;delete s.camera.endTarget;delete s.camera.endFov;}
 mod.setProject(q);if(process.env.SORT)mod.renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.material.id-b.material.id||a.id-b.id);mod.renderer.setPixelRatio(1);mod.renderer.setSize(w,h,false);
 const list=frames==='all'?Array.from({length:q.frames},(_,i)=>i):frames==='mid'?q.shots.map(s=>Math.floor((s.start+s.end-1)/2)):frames.split(',').flatMap(s=>{let [a,b=a,step=1]=s.split(':').map(Number);return Array.from({length:Math.floor((b-a)/step)+1},(_,i)=>a+i*step)});
 let buf=new Uint8ClampedArray(w*h*4);const input=mkCanvas();input.width=w;input.height=h;let ctx=canvas.getContext('2d');ctx.translate(0,h);ctx.scale(1,-1);ctx.filter=mod.gradeFilter(mod.grade());
 let start=performance.now();let count=0;
 const avail=[buf,new Uint8ClampedArray(buf.length),new Uint8ClampedArray(buf.length)],waiters=[];
 for(const f of list){let file=path.join(out,String(f).padStart(5,'0')+'.jpg');if(process.env.RESUME&&fs.existsSync(file))continue;
 if(pipe)buf=avail.pop()??await new Promise(cb=>waiters.push(cb));let a=performance.now();global.ts=a;await mod.drawFrame(f,true);webgl.readPixels(0,0,w,h,webgl.RGBA,webgl.UNSIGNED_BYTE,buf);let b=performance.now();
 if(pipe){
   const data=Buffer.from(buf.buffer);
   const item=buf;process.stdout.write(data,err=>{if(err)throw err;const cb=waiters.shift();if(cb)cb(item);else avail.push(item)});
   count++; if(count<4||count%60===0)console.error(f,elements.stats.textContent,Math.round(b-a),Math.round(performance.now()-a),Math.round((performance.now()-start)/count),webgl.getError());
   continue
 }
 input.getContext('2d').putImageData(new ImageData(buf,w,h),0,0);ctx.drawImage(input,0,0);fs.writeFileSync(file+'.tmp',canvas.toBuffer('image/jpeg',95));fs.renameSync(file+'.tmp',file);count++;if(count<6||count%10===0||frames==='mid')console.log(f,elements.stats.textContent,Math.round(b-a),Math.round(performance.now()-a),Math.round((performance.now()-start)/count),webgl.getError())
 }
 if(pipe)await new Promise(r=>process.stdout.write(Buffer.alloc(0),r))
})().catch(e=>{console.error(e);process.exit(1)});
