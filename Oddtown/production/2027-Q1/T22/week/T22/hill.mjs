import fs from 'node:fs';
import assert from 'node:assert/strict';
// Cut an aperture in the imported slope. Clip the triangles, preserving the
// original normals, vertex colors, textures, cottage, trees and crest.
export const grade=.335, tilt=-Math.atan(grade), center=-5.5, length=1.5, half=1.43;
export const level=z=>Math.max(-18,Math.min(0,z))*grade+.012;
export const lip='models/week/T22_downhill.glb';
export function openHill(){
 const src=fs.readFileSync('key/studio/models/places/downhill.glb');
 const o=20+src.readUInt32LE(12),j=JSON.parse(src.subarray(20,o)),data=src.subarray(o+8);
 const srcMesh=j.meshes[0].primitives[0];
 assert(!srcMesh.indices&&Object.keys(srcMesh.attributes).join(',')==='POSITION,NORMAL,COLOR_0','Expected everyday downhill mesh');
 const attrs=['POSITION','NORMAL','COLOR_0'].map(k=>j.accessors[srcMesh.attributes[k]]);
 const views=attrs.map(a=>new Float32Array(data.buffer,data.byteOffset+j.bufferViews[a.bufferView].byteOffset+(a.byteOffset||0),a.count*3));
 const output=views.map(()=>[]);
 const row=i=>views.flatMap(v=>[v[i],v[i+1],v[i+2]]);
 const draw=poly=>{for(let i=2;i<poly.length;i++)for(const v of [poly[0],poly[i-1],poly[i]])for(let k=0;k<3;k++)output[k].push(...v.slice(k*3,k*3+3))};
 const halfspan=length*Math.cos(tilt);
 const planes=[[0,-half,1],[0,half,-1],[2,center-halfspan,1],[2,center+halfspan,-1]];
 function clip(poly,index,offset,sign){
  const out=[];
  for(const [i,a] of poly.entries()){
   const b=poly[(i+1)%poly.length],da=sign*(a[index]-offset),db=sign*(b[index]-offset);
   if(da>=0)out.push(a);
   if(da*db<0)out.push(a.map((v,k)=>v+(b[k]-v)*da/(da-db)));
  }
  return out;
 }
 let cut=0;
 for(let i=0;i<views[0].length;i+=9){
  let poly=[row(i),row(i+3),row(i+6)];
  if(planes.some(([a,b,s])=>poly.every(v=>s*(v[a]-b)<0))){draw(poly);continue}
  cut++;
  for(const [a,b,s] of planes){draw(clip(poly,a,b,-s));poly=clip(poly,a,b,s)}
 }
 assert(cut>=8&&cut<400,'Unrecognized slope');
 const chunks=[];let n=0;
 for(const [idx,v] of j.bufferViews.entries()){
  const k=attrs.findIndex(a=>a.bufferView===idx);
  const bytes=k>=0?Buffer.from(new Float32Array(output[k]).buffer):data.subarray(v.byteOffset,v.byteOffset+v.byteLength);
  v.byteOffset=n;v.byteLength=bytes.length;
  const pad=(-bytes.length)&3;chunks.push(bytes,Buffer.alloc(pad));n+=bytes.length+pad;
  if(k>=0)attrs[k].count=output[k].length/3;
 }
 j.buffers[0].byteLength=n;j.nodes[0].name='T22_hungry_hill';
 const doc=Buffer.from(JSON.stringify(j)),padded=Buffer.concat([doc,Buffer.alloc((-doc.length)&3,32)]);
 const words=(...a)=>Buffer.from(new Uint32Array(a).buffer);
 fs.writeFileSync('key/studio/'+lip,Buffer.concat([words(0x46546c67,2,28+padded.length+n,padded.length,0x4e4f534a),padded,words(n,0x004e4942),...chunks]));
}
