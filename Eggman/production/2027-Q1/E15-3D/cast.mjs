import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
const here=import.meta.dirname;
const clamp=t=>Math.max(0,Math.min(1,t));
export function loadCast(T,base,id){
 const data=path.join(here,'data',id);
 const spec=JSON.parse(fs.readFileSync(data+'.json'));
 const bytes=gunzipSync(fs.readFileSync(data+'.gz'));
 const root=new T.Group(),bones={};
 root.name=id;
 const mat=base.clone();
 mat.uniforms=base.uniforms;mat.side=T.DoubleSide;
 mat.fragmentShader=base.fragmentShader.replace('float fog=',
   'c=mix(c,paint,.28)+paint*.083+vec3(.011)*rim;float fog=');
 const pivot={},vec=(...a)=>new T.Vector3(...a);
 let cursor=0;
 function read(Type,n){const a=new Type(bytes.buffer.slice(bytes.byteOffset+cursor,bytes.byteOffset+cursor+Type.BYTES_PER_ELEMENT*n));cursor+=a.byteLength;return a}
 for(const row of (spec.meshes||spec)){
    const node=new T.Group();node.name=row.name;
    {
      pivot[row.name]=vec(...row.pivot);
      node.position.copy(pivot[row.name]);if(row.parent)node.position.sub(pivot[row.parent]);
      (bones[row.parent]||root).add(node);bones[row.name]=node;
    }
    const n=row.vertices;if(!n)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(read(Float32Array,n*3),3));
    geo.setAttribute('normal',new T.BufferAttribute(read(Int8Array,n*3),3,true));
    geo.setAttribute('pigment',new T.BufferAttribute(read(Uint8Array,n*3),3,true));
    geo.setAttribute('fx',new T.BufferAttribute(new Uint8Array(n*2),2));
    geo.setIndex(new T.BufferAttribute(read(Uint32Array,row.indices),1));
    const mesh=new T.Mesh(geo,mat);mesh.layers.enable(2);node.add(mesh);
 }
 if(cursor!==bytes.length)throw Error('Unexpected mesh length for '+id);
 // Two-bone inverse kinematics in the shoulder or hip parent frame.
 function chain(type,side,goal,pole){
   const u=bones['Upper'+type+'.'+side],v=bones['Lower'+type+'.'+side],end=bones[(type==='Arm'?'Hand':'Foot')+'.'+side];
   u.parent.updateWorldMatrix(true,false);
   const g=u.parent.worldToLocal(goal.clone()).sub(u.position),len=g.length();
   const a=v.position.length(),b=end.position.length(),d=Math.max(Math.abs(a-b)+.001,Math.min(a+b-.001,len));
   const along=(d*d+a*a-b*b)/(2*d),out=Math.sqrt(Math.max(0,a*a-along*along));
   const direction=g.normalize(),arc=pole.clone().projectOnPlane(direction).normalize();
   const elbow=direction.clone().multiplyScalar(along).addScaledVector(arc,out);
   u.quaternion.setFromUnitVectors(v.position.clone().normalize(),elbow.clone().normalize());
   const target=direction.multiplyScalar(d).sub(elbow).normalize().applyQuaternion(u.quaternion.clone().invert());
   v.quaternion.setFromUnitVectors(end.position.clone().normalize(),target);
   v.updateWorldMatrix(true,false);
 }
 function angle(node,x,y,z){
   const inv=node.parent.getWorldQuaternion(new T.Quaternion()).invert();
   node.quaternion.setFromEuler(new T.Euler(x,y,z,'ZYX')).premultiply(inv);
 }
 return {root,bones,chain,angle}; }
