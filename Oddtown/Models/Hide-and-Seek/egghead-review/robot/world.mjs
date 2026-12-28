import {vertex,fragment} from "../zones/look.mjs"
// Existing Egg Carrier pilot, P1. Units are metres with +Z up and -Y forward.
export const files=['pilot.bin']
export const settings={top:0x0a1527,horizon:0x1b3857,mist:0x10253e,fog:.009,key:[-.64,-.68,1.12],light:0xffefd7,bounce:0x91a0ba}
export function loadPilot(T,k,bytes){
  const n=new DataView(bytes).getUint32(0,true)
  const entries=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,n)))
  const nodes=Object.fromEntries(entries.map(e=>[e.name,new T.Group()]))
  const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:k.uni})
  material.uniforms=k.uni
  material.name='Egg Carrier • StackColor'
  material.side=T.FrontSide
  // Match the saturation controls in the three existing pilot materials.
  material.fragmentShader=material.fragmentShader.replace('vec3 paint=C;',`
    float bright=max(C.r,max(C.g,C.b));
    vec3 paint=clamp(mix(vec3(bright),C,1.+F.y*.26),0.,1.);
  `)
  material.fragmentShader=material.fragmentShader.replace('float fog=',`
    float fill = clamp(.5+dot(n,normalize(vec3(-.12,.94,.15)))*.51,0.,1.);
    vec3 cool=vec3(.62,.84,1.);
    float back=max(0.,dot(n,normalize(vec3(1.,.55,.44))));
    float lit=pow(max(0.,dot(n,normalize(vec3(.34,-.8,.4)))),3.);
    float sheen=pow(max(0.,dot(n,normalize(v+normalize(vec3(-.55,.43,.77))))),16.);
    float spec=pow(max(0.,dot(n,normalize(v+normalize(vec3(-.58,-.53,.56))))),88.);
    float facing=clamp(dot(v,n),.0,1.);
    c=mix(c,paint,.22)+paint*(.117+.155*lit+.24*fill)+cool*(.195*rim+.16*back*back+.14*sheen);
    c+=vec3(.077,.097,.122)*pow(1.-facing,2.)+vec3(1.,.91,.82)*spec*.093;
    c+=.036*vec3(.64,.74,.93)*(1.-max(max(C.r,C.g),C.b));
    if(pattern==1.) c=paint*.983+vec3(.01,.037,.046)+cool*(.12*rim+.058*gloss);

    float fog=`)
  for(const e of entries){
    const j=nodes[e.name]; j.name=e.name; j.position.fromArray(e.pivot)
    if(e.parent)nodes[e.parent].add(j)
    if(!e.vertices)continue
    const V=e.vertices,b=4+n+e.offset
    const geo=new T.BufferGeometry()
    const xyz=Float32Array.from(new Int16Array(bytes,b,3*V),x=>x/32767)
    geo.setAttribute('position',new T.BufferAttribute(xyz,3))
    geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,b+6*V,3*V),3,true))
    geo.setAttribute('pigment',new T.BufferAttribute(new Uint8Array(bytes,b+9*V,3*V),3,true))
    const fx=new Float32Array(2*V),optic=e.material.includes('optics'),rubber=e.material.includes('glove')
    for(let v=0;v<V;v++){fx[v*2]=optic?1:0;fx[v*2+1]=optic?.4:rubber?.026:.19}
    geo.setAttribute('fx',new T.BufferAttribute(fx,2))
    geo.setIndex(new T.BufferAttribute(new (V>65535?Uint32Array:Uint16Array)(bytes,b+12*V,e.indices),1))
    const mesh=new T.Mesh(geo,material)
    mesh.name=e.name+' • '+e.material;mesh.layers.enable(2);j.add(mesh)
  }
  return nodes
}

export function world(T,k,assets){
 const {part,box,cyl,ring,rod}=k
 const dark=0x0b1526,steel=0x314863,rim=0x7d93aa,ice=0x67e7ff,gold=0xf9ae35
 part('Calibration deck',[0,0,0],()=>{
  cyl(0,0,-.105,1.37,.18,dark,96,1.33)
  cyl(0,0,-.014,1.33,.028,0x47617e,96,1.31)
  ring(0,0,-.052,1.351,.014,ice,0,1,0,96)
  ring(0,0,-.137,1.369,.011,steel,0,0,.24,96)
  for(const r of [.96,1.21,1.29])ring(0,0,-.001,r,.008,r<1?steel:rim,0,0,.2,96)
  for(let i=0;i<72;i++){
   const a=i*Math.PI/36,b=i%6===0
   box(1.143*Math.cos(a),1.143*Math.sin(a),.002,b?.102:.045,.017,.004,b?gold:rim,a,b?1:0)
   if(b)cyl(1.247*Math.cos(a),1.247*Math.sin(a),.002,.017,.014,dark,6)
  }
 })
 part('Hangar cyclorama',[0,0,0],()=>{
  cyl(0,0,-.296,4.25,.2,0x142840,128)
  for(const r of [1.53,1.63,2.4,3.31,4.23])ring(0,0,-.2,r,.009,0x263e58,0,0,.1,96)
  for(let j=0;j<24;j++){
   const a=Math.PI/12*j
   box(2.78*Math.cos(a),2.78*Math.sin(a),-.197,2.85,.01,.007,dark,a)
  }
 })
 // The cylindrical sweep has a continuous, camera-independent studio gradient.
 const surround=new T.Mesh(new T.LatheGeometry([new T.Vector2(4.19,-.202),...Array.from({length:33},(_,i)=>new T.Vector2(4.24+1.7*Math.sin(i*Math.PI/64),1.502-1.7*Math.cos(i*Math.PI/64))),new T.Vector2(5.94,16)],128).rotateX(Math.PI/2),
  new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
  fragmentShader:`varying vec3 pos;void main(){float t=clamp((pos.z+.2)/6.,0.,1.);
    vec3 c=mix(vec3(.021,.048,.114),vec3(.107,.209,.32),exp(-.24*(pos.z-1.18)*(pos.z-1.18)));
    c+=vec3(.032,.043,.065)*sin(atan(pos.y,pos.x)*6.)*exp(-.08*(pos.z-4.)*(pos.z-4.));
    gl_FragColor=vec4(mix(vec3(.08,.16,.25),c,smoothstep(-.20,.24,pos.z)),1.);}`}))
 surround.name='Ink blue surround';k.root.add(surround)
 const rig=loadPilot(T,k,assets['pilot.bin'])
 k.root.add(rig.Root);k.props['Egg Robo']=rig.Root
 return [
  {id:'hero',name:'Egg Robo',eye:[2.36,-3.36,1.88],aim:[0,0,.73],fov:28,portraitFov:46,description:'The original Egg Carrier pilot stands at rest with both feet planted.'},
  {id:'front',name:'Front',eye:[0,-5.7,.92],aim:[0,0,.735],fov:19.4,portraitFov:38,description:'The eyes, nose and mouth grille move independently of the shell.'},
  {id:'profile',name:'Profile',eye:[-5.7,0,1.03],aim:[0,0,.735],fov:19.4,portraitFov:25,description:'The shoulder, elbow and wrist keep their original pivots.'},
  {id:'rear',name:'Rear',eye:[0,5.7,1.06],aim:[0,0,.735],fov:19.4,portraitFov:38,description:'The back panel sits on the shell. Each hip, knee and foot is a separate joint.'},
  {id:'optics',name:'Optics',eye:[.43,-2.28,1.57],aim:[0,-.324,1.267],fov:22,portraitFov:44,portraitEye:[.16,-2.6,1.51],portraitAim:[0,-.26,1.079],description:'Close-up of the paired lenses, yellow nose and curved grille.'},
  {id:'hand',name:'Gripper',eye:[1.012,-1.13,.446],aim:[.764,-.094,.579],fov:30,portraitFov:36,portraitEye:[1.34,-1.12,.456],portraitAim:[.792,-.09,.644],description:'The thumb and three fingers have individual controls on each hand.'}
 ]
}
