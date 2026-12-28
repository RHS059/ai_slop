import {vertex,fragment} from '../zones/look.mjs'
// Unmodified Oddtown glTF assets. The original face positions come from people.mjs
// and the four original wardrobe-kit attachments use the existing head control.
const lineup=[
 {id:'barista',name:'Finn',role:'Barista',accent:0x0dc9bd,desc:'Finn wears his coffee apron, square glasses and copper goatee.'},
 {id:'conductor',name:'Ellis',role:'Conductor',accent:0xfbb934,desc:'Ellis wears a peaked cap and the brass buttons of the station uniform.'},
 {id:'student',name:'Kit',role:'Student',accent:0xff9136,scale:.82,desc:'Kit keeps her smaller scale, round glasses, star shirt and backpack.'},
 {id:'driver',name:'June',role:'Bus driver',accent:0x63ceff,desc:'June wears a blue beret, a gold badge and a wristwatch.'}
]
export const files=lineup.flatMap(c=>[c.id+'.glb','people-'+c.id+'.glb'])
export const settings={top:0x0a1527,horizon:0x1b3857,mist:0x10253e,fog:.009,key:[-.48,-.78,.82],light:0xffefd7,bounce:0x91a0ba}

// This reader is scoped to the Studio R6 assets, which contain rigid transforms
// and tightly packed, linear RGB, position, normal and index accessors.
function readR6(T,mat,bytes){
 const head=new DataView(bytes),size=head.getUint32(12,true),start=size+28
 if(head.getUint32(0,true)!==0x46546c67)throw Error('Expected a GLB')
 const d=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)))
 function data(i){
  const a=d.accessors[i],b=d.bufferViews[a.bufferView]
  if(b.byteStride)throw Error('Interleaved mesh')
  const C={5125:Uint32Array,5123:Uint16Array,5126:Float32Array}[a.componentType]
  return new C(bytes,start+(b.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC3:3,VEC4:4}[a.type]))
 }
 const root=new T.Group(),controls={}
 const srgb=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055
 function node(i,parent){
  const o=d.nodes[i],j=new T.Group()
  parent.add(j);j.name=o.name
  if(o.extras?.control)controls[o.extras.control]=j
  if(o.translation)j.position.fromArray(o.translation)
  if(o.rotation)j.quaternion.fromArray(o.rotation)
  if(o.scale)j.scale.fromArray(o.scale)
  if(o.mesh!=null)for(const p of d.meshes[o.mesh].primitives){
    let g=new T.BufferGeometry(),A=p.attributes
    const xyz=data(A.POSITION),N=xyz.length/3,rgb=new Float32Array(3*N),fx=new Float32Array(2*N)
    const m=d.materials[p.material].pbrMetallicRoughness
    if(m.baseColorTexture)throw Error('Missing base color')
    const palette=m.baseColorFactor||[1,1,1,1],vcolor=A.COLOR_0!=null&&data(A.COLOR_0)
    for(let n=0;n<3*N;n++)rgb[n]=srgb(palette[n%3]*(vcolor?vcolor[n]:1))
    for(let n=0;n<N;n++)fx[n*2+1]=m.metallicFactor>.1?.32:.015
    g.setAttribute('position',new T.BufferAttribute(xyz,3))
    g.setAttribute('normal',new T.BufferAttribute(data(A.NORMAL),3))
    g.setAttribute('pigment',new T.BufferAttribute(rgb,3))
    g.setAttribute('fx',new T.BufferAttribute(fx,2))
    g.setIndex(new T.BufferAttribute(data(p.indices),1))
    const mesh=new T.Mesh(g,mat)
    mesh.name=d.meshes[o.mesh].name||o.name;mesh.layers.enable(2);j.add(mesh)
  }
  for(const c of o.children||[])node(c,j)
 }
 for(const i of d.scenes[d.scene].nodes)node(i,root)
 return {root,controls}
}
function features(T,k,c,head){
 const {part,orb,curve}=k,ink=0x141326,dark=0x251829
 const depth=x=>Math.sqrt(.21133**2-x*x)
 const a=(name,fn)=>head.add(part(c.name+' '+name,[0,0,0],fn))
 for(const s of [-1,1]){
  let x=s*(c.id==='conductor'?.052:.057),y=c.id==='conductor'?.227:.226
  a(s>0?'eye.L':'eye.R',()=>{
   orb(x,y,depth(x)+.002,.0105,.017,.006,ink,1,[0,s*.285,0],0,3)
   orb(x-.003,y+.006,depth(x)+.0075,.0032,.0032,.0026,0xfffdee,1,0,0,2)
  })
  a(s>0?'brow.L':'brow.R',()=>{
   const row=[[-.024,.276],[-.011,.282],[.005,.283],[.02,.277]].map(([d,h])=>[x+s*d,h,depth(x+s*d)+.002])
   curve(row,.0049,dark,11,.0035,1)
  })
 }
 a('smile',()=>{
  let y=c.id==='conductor'?.138:.157
  const path=[[-.041,y],[-.029,y-.011],[0,y-.018],[.029,y-.011],[.041,y]].map(([x,h])=>[x,h,depth(x)+.002])
  curve(path,.0057,ink,18,.0061,1)
  for(let s of [-1,1])orb(.041*s,y,depth(.041)+.002,.0058,.0058,.0058,ink,1)
 })
}
export function resident(T,k,assets,c){
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment.replace('float fog=',`
    c=mix(c,paint,.24)+paint*.08;
    c+=vec3(.022,.047,.052)*max(0.,n.z);
    float fog=`),uniforms:k.uni,side:T.DoubleSide})
 const {root,controls}=readR6(T,mat,assets[c.id+'.glb'])
 const hair=readR6(T,mat,assets['people-'+c.id+'.glb']).root
 controls.head.add(hair);features(T,k,c,controls.head)
 root.name=c.name;root.rotation.x=Math.PI/2;root.scale.setScalar(c.scale||1)
 const carrier=new T.Group();carrier.add(root)
 root.position.z=-new T.Box3().setFromObject(root,true).min.z
 return {root:carrier,controls}
}
export function world(T,k,assets){
 const {box,part,ring,cyl}=k,views=[{id:'cast',name:'Station Square residents',eye:[0,-9.34,1.53],aim:[0,0,1],fov:27.2,portraitEye:[-8.9,-6.1,5.1],portraitAim:[-.57,0,1],portraitFov:50,description:'Finn, Ellis, Kit and June stand together at their original relative heights.'}]
 part('Platform',[0,0,0],()=>{
  box(0,0,-.22,80,74,.16,0x1a3048)
  box(0,1.95,6,60,.3,18,0x18314a)
  box(0,1.75,.32,60,.2,.9,0x1f4159)
  box(0,1.61,.781,60,.023,.031,0x8badc4)
  for(let j=-8;j<=8;j++){
   box(j*1.92,1.727,2.48,.024,.07,5,0x0c2030)
   box(j*1.92,1.687,2.48,.006,.07,5,0x344b61)
  }
 })
 for(let [i,c]of lineup.entries()){
  let x=(i-1.5)*1.92,z=.82*(c.scale||1),head=1.67*(c.scale||1)
  const rig=resident(T,k,assets,c)
  rig.root.position.set(x,0,0)
  k.root.add(rig.root);k.props[c.name]=rig.root
  part(c.name+' • platform',[x,0,0],()=>{
    cyl(0,0,-.076,.695,.12,0x112337,80)
    cyl(0,0,-.015,.69,.03,0x455c75,80)
    ring(0,0,-.055,.693,.009,c.accent,0,1,0,80)
    for(let j of [-1,1])box(.923*j,1.726,1.659,.012,.05,1.65,c.accent,0,1)
    box(0,1.735,2.487,1.85,.05,.015,c.accent,0,1)
    box(0,1.70,2.466,1.84,.1,.042,0x49637f)
  })
  views.push({id:c.id,name:c.name+' · '+c.role,eye:[x+.107,-2.46,head+.016],aim:[x,0,head-.102],fov:c.scale?22:25.8,portraitEye:[x+.123,-3.24,1.23],portraitAim:[x,0,z+.151],portraitFov:c.scale?42.5:c.id==="conductor"?53:50,description:c.desc})
 }
 return views
}
