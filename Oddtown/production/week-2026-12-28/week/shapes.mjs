import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as T from '../key/studio/vendor/three.module.min.js';
const {createCanvas,Image,loadImage,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
GlobalFonts.registerFromPath('week/fonts/BarlowCondensed_700Bold.ttf','Headline');
export const PI=Math.PI,HALF=PI/2,zero=[0,0,0];
export const gold='#ffbc27',red='#df1830',navy='#153356',blue='#2372b2',cyan='#12cdf4',cream='#fff1ca',ice='#e8fcff',wood='#a65727',brown='#623028',white='#ffffff',green='#28845c',orange='#fe7514',black='#142233',gray='#7793a9';
export const bx=(x,y,z,w,h,d,col=white,rot=zero)=>[new T.BoxGeometry(w,h,d),x,y,z,col,rot];
export const bl=(x,y,z,w,h,d,col=white,rot=zero)=>[new T.SphereGeometry(1,20,12).scale(w/2,h/2,d/2),x,y,z,col,rot];
export const cy=(x,y,z,r,d,col=white,rot=zero,r2=r,n=28)=>[new T.CylinderGeometry(r,r2,d,n),x,y,z,col,rot];
export const disc=(x,y,z,r,d,col=white)=>cy(x,y,z,r,d,col,[HALF,0,0]);
export const ring=(x,y,z,r,d,col=white,rot=zero)=>[new T.TorusGeometry(r,d,8,24),x,y,z,col,rot];
export const panel=(x,y,z,w,h,png,rot=zero)=>[new T.PlaneGeometry(w,h),x,y,z,white,rot,png];
export function image(w,h,draw){const c=createCanvas(w,h),g=c.getContext('2d');draw(g,w,h);return c.toBuffer('image/png')}
export function ink(c,t,x,y,width,size,col=navy,ff='Headline'){c.fillStyle=col;c.font=size+'px '+ff;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,width)}
export {loadImage};
export const sign=(label,w=1,h=.4,bg=cream,fg=navy,outline=fg)=>[bx(0,0,0,w,h,.024,bg),panel(0,0,.013,w,h,image(768,Math.round(768*h/w),(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=outline;g.lineWidth=h*.035;g.strokeRect(h*.059,h*.059,w-h*.118,h*.882);ink(g,label,w/2,h*.48,w*.87,h*.79,fg)}))];
export const buildLocation='key/studio/models/week/';
export function make(name,parts){
 const chunks=[],json={asset:{version:'2.0',generator:'Oddtown winter props'},scenes:[{nodes:[0]}],scene:0,nodes:[{mesh:0,name}],meshes:[{primitives:[]}],accessors:[],bufferViews:[],buffers:[{}],images:[],textures:[],materials:[]};
 let size=0;
 function data(buf){chunks.push(buf,Buffer.alloc((4-buf.length%4)%4));let index=json.bufferViews.push({buffer:0,byteOffset:size,byteLength:buf.length})-1;size+=buf.length+(4-buf.length%4)%4;return index}
 function acc(vec,n=3,ext=false){const obj={bufferView:data(Buffer.from(new Float32Array(vec).buffer)),componentType:5126,type:'VEC'+n,count:vec.length/n};if(ext){obj.max=[-1e9,-1e9,-1e9];obj.min=[1e9,1e9,1e9];for(let i=0;i<vec.length;i++){const k=i%3;obj.min[k]=Math.min(vec[i],obj.min[k]);obj.max[k]=Math.max(vec[i],obj.max[k])}}return json.accessors.push(obj)-1}
 const groups=new Map();
 for(let [geo,x,y,z,co,r,png] of parts.filter(Boolean)){
 let m=groups.get(png);if(!m){m={P:[],N:[],C:[],U:[]};groups.set(png,m)}
 if(geo.index)geo=geo.toNonIndexed();geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...r)));geo.translate(x,y,z);
 const c=new T.Color(co),{position:p,normal:n,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){m.P.push(p.getX(i),p.getY(i),p.getZ(i));m.N.push(n.getX(i),n.getY(i),n.getZ(i));m.C.push(c.r,c.g,c.b);if(png)m.U.push(uv.getX(i),1-uv.getY(i))}geo.dispose();
 }
 for(let [png,{P,N,C,U}] of groups){
 const a={POSITION:acc(P,3,true),NORMAL:acc(N),COLOR_0:acc(C)},p={metallicFactor:.02,roughnessFactor:.85},mat={pbrMetallicRoughness:p,doubleSided:!!png};
 if(png){a.TEXCOORD_0=acc(U,2);const source=json.images.push({bufferView:data(png),mimeType:'image/png'})-1,index=json.textures.push({source})-1;p.baseColorTexture={index};mat.alphaMode='MASK';mat.alphaCutoff=.5;mat.emissiveTexture={index};mat.emissiveFactor=[.19,.19,.19]}
 const material=json.materials.push(mat)-1;json.meshes[0].primitives.push({attributes:a,material})
 }
 if(!json.images.length){delete json.images;delete json.textures}
 json.buffers[0].byteLength=size;const j=Buffer.from(JSON.stringify(json)),b=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);
 const int=(...v)=>Buffer.from(new Uint32Array(v).buffer),out=Buffer.concat([int(0x46546c67,2,28+b.length+size,b.length,0x4e4f534a),b,int(size,0x004e4942),...chunks]);
 const path=buildLocation+name+'.glb';
 if(!fs.existsSync(path)||!fs.readFileSync(path).equals(out))fs.writeFileSync(path,out);
 return name;
}
