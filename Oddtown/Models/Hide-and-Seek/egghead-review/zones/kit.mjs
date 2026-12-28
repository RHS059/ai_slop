import * as look from './look.mjs';
export const TAU=Math.PI*2;
export function art(T,id,p){
 const root=new T.Group(),props={},moves=[],templates=new Map();
 root.name='Set / '+id;
 let seed=71;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const pick=a=>a[Math.floor(rand()*a.length)];
 const vec=(...a)=>new T.Vector3(...a);
 const rgb=h=>Array.isArray(h)?h:[(h>>16)/255,((h>>8)&255)/255,(h&255)/255];
 const tint=(h,k)=>rgb(h).map(v=>v*k);
 const uni=Object.fromEntries(Object.entries({
   zenith:vec(...rgb(p.top)),horizon:vec(...rgb(p.horizon)),mist:vec(...rgb(p.mist)),sunColor:vec(...rgb(p.sun||0xfff3cc)),
   solar:vec(...(p.solar||[-.19,1,.35])).normalize(),lightColor:vec(...rgb(p.light||0xffefc7)),
   bounce:vec(...rgb(p.bounce||0x8898ae)),key:vec(...(p.key||[-.61,-.45,.94])).normalize(),
   sundown:0,coast:+!!p.coast,time:0,night:+!!p.night,haze:p.fog||.021,depthBase:4,depthRange:21,hasMap:0,castMap:null,castMatrix:new T.Matrix4()
 }).map(([k,value])=>[k,{value}]));
 const sky=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({vertexShader:look.skyVert,fragmentShader:look.skyFrag,uniforms:uni,side:T.BackSide,depthWrite:false}));
 sky.name='Atmosphere';sky.renderOrder=-999;sky.frustumCulled=false;root.add(sky);
 const mat=new T.ShaderMaterial({vertexShader:look.vertex,fragmentShader:look.fragment,side:T.DoubleSide,uniforms:uni});
 // Keep one batch per editable prop, even for assemblies with hundreds of details.
 let batch;
 function part(name,at,build,animate,yaw=0){
   const old=batch;const g=new T.Group();
   g.name=name;g.position.set(...at);g.rotation.z=yaw;
   (old?.g||root).add(g);if(props[name]) throw Error('Duplicate part '+name);
   props[name]=g;
   batch={g,position:[],normal:[],pigment:[],fx:[],index:[]};build(g);
   if(batch.position.length){
    const geo=new T.BufferGeometry();
    for(const k of ['position','normal','pigment','fx'])geo.setAttribute(k,new T.Float32BufferAttribute(batch[k],k==='fx'?2:3));
    geo.setIndex(batch.index);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);mesh.name=name+' / surfaces';mesh.layers.enable(2);g.add(mesh);
   }
   batch=old;if(animate)moves.push(t=>animate(g,t));
   return g;
 }
 const geom=(k,make)=>{if(!templates.has(k))templates.set(k,make());return templates.get(k)};
 const M=new T.Matrix4(),N=new T.Matrix3(),point=vec(),axis=vec(),Q=new T.Quaternion();
 function emit(geo,x,y,z,w,d,h,c,rot,fx=0,shine=0){
   const q=rot?.isQuaternion?rot:Q.setFromEuler(new T.Euler(...(Array.isArray(rot)?rot:[0,0,rot||0]),'ZYX'));
   M.compose(point.set(x,y,z),q,axis.set(w,d,h));N.getNormalMatrix(M);
   const {position:a,normal:b}=geo.attributes,n=a.count,j=batch.position.length/3;
   const [r,g,l]=rgb(c);
   for(let i=0;i<n;i++){
     point.fromBufferAttribute(a,i).applyMatrix4(M);
     axis.fromBufferAttribute(b,i).applyNormalMatrix(N);
     batch.position.push(point.x,point.y,point.z);batch.normal.push(axis.x,axis.y,axis.z);
     batch.pigment.push(r,g,l);batch.fx.push(fx,shine);
   }
   if(geo.index)for(const i of geo.index.array)batch.index.push(i+j);
   else for(let i=0;i<n;i++)batch.index.push(i+j);
 }
 const box=(x,y,z,w,d,h,c,r=0,f=0,s=0)=>emit(geom('box',()=>new T.BoxGeometry()),x,y,z,w,d,h,c,r,f,s);
 const orb=(x,y,z,w,d,h,c,f=0,r=0,s=0,n=1)=>emit(geom('orb'+n,()=>new T.IcosahedronGeometry(1,n)),x,y,z,w,d,h,c,r,f,s);
 const cylinder=(n,t)=>geom('c'+n+':'+t,()=>new T.CylinderGeometry(t,1,1,n).rotateX(Math.PI/2));
 const cyl=(x,y,z,r,h,c,n=16,top=r,f=0,s=0,rot=0)=>emit(cylinder(n,top/r),x,y,z,r,r,h,c,rot,f,s);
 const up=vec(0,0,1);
 function rod(a,b,r,c,n=8,top=r,f=0,s=0){
   const delta=vec(...b).sub(vec(...a)),mid=vec(...a).lerp(vec(...b),.5),len=delta.length();
   if(len<1e-7)return;
   emit(cylinder(n,top/r),mid.x,mid.y,mid.z,r,r,len,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),f,s);
 }
 const ring=(x,y,z,r,t,c,rot=0,f=0,s=.23,n=40)=>emit(geom('ring'+t/r+'#'+n,()=>new T.TorusGeometry(1,t/r,7,n)),x,y,z,r,r,r,c,rot,f,s);
 const face=(x,y,z,r,d,c,n=32,f=0,s=0)=>cyl(x,y,z,r,d,c,n,r,f,s,[Math.PI/2,0,0]);
 const hoop=(x,y,z,r,t,c,f=0,s=.23,n=40)=>ring(x,y,z,r,t,c,[Math.PI/2,0,0],f,s,n);
 function triangle(a,b,c,h,f=0){
   const n=vec(...b).sub(vec(...a)).cross(vec(...c).sub(vec(...a))).normalize(),col=rgb(h);
   if(n.lengthSq()<.01)return;
   for(const p of [a,b,c]){batch.index.push(batch.position.length/3);batch.position.push(...p);batch.normal.push(n.x,n.y,n.z);batch.pigment.push(...col);batch.fx.push(f,0)}
 }
 function quad(a,b,c,d,h,f=0){triangle(a,b,c,h,f);triangle(a,c,d,h,f)}
 function place(a,v){return a.map((x,i)=>x+v[i])}
 function arc(a,r,start,end,n,t,c,f=0){
   const at=k=>place(a,[r*Math.cos(k),0,r*Math.sin(k)]);
   for(let i=0;i<n;i++)rod(at(start+(end-start)*i/n),at(start+(end-start)*(i+1)/n),t,c,8,t,f);
 }
 function curve(points,width,hue,n=14,end=width,fx=0){
   const c=new T.CatmullRomCurve3(points.map(p=>vec(...p))).getPoints(n);
   const w=i=>width+(end-width)*i/n;
   for(let i=0;i<n;i++)rod(c[i].toArray(),c[i+1].toArray(),w(i),hue,7,w(i+1),fx);
 }
 const letters={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110e',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',7:'1f010102040808',1:'040c040404040e',2:'0e11010204081f'};
 function sign(str,x,y,z,scale,c,f=1){
   [...str].forEach((l,i)=>{
     if(l===' ')return;const rows=letters[l].match(/../g);
     rows.forEach((v,j)=>{const bits=parseInt(v,16);for(let k=0;k<5;k++)if(bits&(16>>k)){
       box(x+(i*6+k-str.length*3+1)*scale,y,z+(3-j)*scale,scale*1.01,scale*.65,scale*1.01,c,0,f);
     }})
   });
 }
 const lightCam=new T.OrthographicCamera(-15,15,15,-15,.1,72);lightCam.layers.set(2);
 const depthMat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){float z=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);}'});let target;
 function shadows(renderer,scene,size=1536){
   if(!target||target.width!==size){
     target?.dispose();target=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
   }
   const focus=p.focus||vec(0,4,1.9);
   const extent=p.shadowSize||15;
   lightCam.left=lightCam.bottom=-extent;lightCam.top=lightCam.right=extent;
   lightCam.far=extent>35?242:103;
   lightCam.updateProjectionMatrix();
   lightCam.position.copy(focus).addScaledVector(uni.key.value,extent>35?114:47);
   lightCam.up.copy(up);lightCam.lookAt(focus);lightCam.updateMatrixWorld();
   uni.castMatrix.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse);
   const saved=renderer.getRenderTarget(),prior=scene.overrideMaterial,clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),bg=scene.background;
   try{
     scene.background=null;renderer.setRenderTarget(target);renderer.setClearColor(0xffffff);renderer.clear();
     scene.overrideMaterial=depthMat;renderer.render(scene,lightCam);
     uni.castMap.value=target.texture;uni.hasMap.value=1;
   }finally{
     scene.overrideMaterial=prior;scene.background=bg;renderer.setRenderTarget(saved);renderer.setClearColor(clear,alpha);
   }
 }
 function dispose(){
   root.removeFromParent();const mats=new Set();
   root.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}});
   for(const m of mats)m.dispose();
   for(const t of templates.values())t.dispose();
   target?.dispose();depthMat.dispose();
 }
 return {T,id,p,root,props,moves,uni,shadows,dispose,part,rand,pick,tint,box,orb,cyl,rod,ring,face,hoop,triangle,quad,arc,curve,sign};
}
