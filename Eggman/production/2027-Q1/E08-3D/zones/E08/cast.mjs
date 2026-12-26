import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
const here=import.meta.dirname;
const clamp=t=>Math.max(0,Math.min(1,t));
export function loadCast(T,base,id){
 const data=path.join(here,'data',id);
 const spec=JSON.parse(fs.readFileSync(data+'.json'));
 const bytes=gunzipSync(fs.readFileSync(data+'.gz'));
 const root=new T.Group(),bones={},mobile=id==='eggman',meshes=[];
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
    if(!mobile){
      pivot[row.name]=vec(...row.pivot);
      node.position.copy(pivot[row.name]);if(row.parent)node.position.sub(pivot[row.parent]);
      (bones[row.parent]||root).add(node);bones[row.name]=node;
    }else{root.add(node);node.matrixAutoUpdate=false;meshes.push([node,row.motion])}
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
 function pilot(t){
   const frame=Math.round((.5-.5*Math.cos(t*2.62))*(spec.poses.length-1));
   const pose=spec.poses[frame],neutral=new T.Matrix4().fromArray(pose[0]).invert();
   for(const [node,i] of meshes){
     node.matrix.fromArray(pose[i]).premultiply(neutral);
     node.matrixWorldNeedsUpdate=true;
   }
 }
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
 function runner(t,letGo,wingHeight,x,y,distance){
   root.scale.setScalar(.00925);root.position.set(x,y,0);
   const phase=(distance/3.1)%1;
   const a=phase*Math.PI*2;
   const lift=.071*(.5+.5*Math.cos(2*a+1.81));
   bones.Hips.position.z=86.4+lift/.00925;
   bones.Body.rotation.x=.092+.045*Math.sin(2*a);
   bones.Head.rotation.set(-.192+.061*Math.sin(a),-.066,.265*Math.sin(t*1.25)-.19*(1-letGo));
   bones.Tail.rotation.x=.27*Math.cos(a);
   for(const s of [-1,1]){
     const d=s===1?'L':'R',u=(phase+(s>0?.5:0)+1)%1;
     const swing=clamp((u-.268)/.732),h=Math.sin(swing*Math.PI);
     const step=u<.268?-.416+u*3.1:.416*Math.cos(swing*Math.PI)+.124*Math.sin(2*Math.PI*swing);
     const toe=.67*h*(1-swing);
     chain('Leg',d,vec(x+.124*s,y+step,.244+.329*h+.065*Math.sin(2*Math.PI*swing)),vec(s*.14,-1,0));
     angle(bones['Foot.'+d],toe,0,.09*s);
     bones['Toe.'+d].rotation.x=-.18*h;
     const wave=s===1&&t<4.43?clamp(Math.sin((t-1.46)*Math.PI/2.99)*2.5):0;
     const release=Math.max(letGo,wave);
     const stretch=1+.67*(1-release);
     for(const name of ['UpperArm.','LowerArm.']){
        const arm=bones[name+d];
        for(const obj of arm.children){
           if(obj.isMesh)obj.scale.set(stretch,1.18,stretch);
           else {obj.userData.rest??=obj.position.clone();obj.position.copy(obj.userData.rest).multiplyScalar(stretch)}
        }
     }
     const wrist=vec(x+s*.371,y-.229,wingHeight-.276).lerp(vec(x+.27*s,y-.194-.276*Math.sin(a)*s,1.036+.136*Math.cos(a)*s),letGo);
     wrist.lerp(vec(x+.413,y-.481,1.225+.09*Math.sin(12*t)),wave);
     chain('Arm',d,wrist,vec(s*1.2,-.31,-.05));
     angle(bones['Hand.'+d],-Math.PI*(1-release)-.96*release,-.07*s,-.37*s);
   }
 }
 return {root,bones,runner,chain,angle,pilot};
}
