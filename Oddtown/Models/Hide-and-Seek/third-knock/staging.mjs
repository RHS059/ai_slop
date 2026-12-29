// Station Square incident, second unit. All solid geometry is native to Studio.
// The tank is blocked with separate levels, the hall with a fixed lighting boundary.
export function staging({T,k,prop,street,escort,guards,walker,seeker,latch,sculpt,coat,hero,mount,person,walk,shot,action,centers,phase,v,scene,hide,bay,lid,trolley,tan,stairs,cracked,flowers,parked}){
 const {orb,box,cyl,rod,ring,face}=k
 const steel=0x8ca5bb,ink=0x101626,navy=0x26334a,edge=0x526985,red=0xd12c1c,orange=0xff8921,
   yellow=0xffbc29,black=0x060b15,cream=0xfff4d6,mint=0x5affae,ice=0x79dfff
 const shape=(fn,id)=>{const g=sculpt(fn,id);coat(g,prop);return g}
 const shell=shape(()=>{
  box(0,0,-.105,19,17,.21,navy)
  for(let i=-6;i<=6;i++){
   box(i*1.17,0,-.018,1.151,14,.042,0x3a4b64)
   box(0,i*1.4,.008,15,.025,.01,ink)
  }
  box(0,2.12,2.347,16,.24,6.5,ink)
  for(let i=-6;i<=6;i++){
   box(i*1.33,1.93,2.039,1.29,.21,4.51,navy)
   for(let j=0;j<7;j++)box(i*1.33,1.79,.41+j*.092,.925,.128,.047,ink)
   box(i*1.33,1.794,3.24,.075,.17,1.637,ice)
  }
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    let x=s*(1.483+j*.248)
    cyl(x,.16,1.87,.125,3.752,j%2?edge:navy)
    for(let z of [.09,.514,2.458,3.096])cyl(x,.16,z,.149,.101,steel)
   }
   box(s*1.29,.081,1.43,.432,1.314,2.82,navy)
   box(s*1.2,-.068,1.42,.21,1.49,2.74,edge)
   box(s*1.179,-.833,1.45,.183,.15,2.48,ink)
   for(let j=0;j<7;j++){
    box(s*1.174,-.928,.41+.132*j,.119,.058,.069,mint)
    face(s*1.181,-.941,1.53+j*.143,.045,.025,j===6?orange:steel)
   }
   box(s*1.01,-.828,1.417,.066,.063,2.457,ice)
   box(s*.949,-.061,1.392,.115,1.571,2.481,0x152137)
   box(s*.826,.504,1.4,.077,.138,2.363,mint)
   cyl(s*1.015,-.741,1.414,.045,2.453,steel)
   for(let j=0;j<4;j++)cyl(s*1.015,-.741,.404+j*.667,.09,.151,orange)
   for(let j=0;j<8;j++){
    box(s*1.613,-.974-.39*j,.023,.485,.217,.038,j%2?ink:yellow,.4*s)
   }
  }
  box(0,.803,1.461,2,.127,2.853,0x233f53)
  for(let j=-7;j<=7;j++)box(.102*j,.725,1.379,.034,.033,2.465,0x487789)
  box(0,0,.089,2.96,1.85,.17,ink)
  box(0,0,.163,2.027,1.76,.061,steel)
  box(0,-.045,2.806,2.977,1.816,.34,ink)
  box(0,-.11,2.937,2.842,1.816,.21,red)
  box(0,-.965,2.716,1.6,.112,.058,ice)
  for(let j=-7;j<=7;j++)box(j*.159,-1.025,2.929,.078,.021,.147,j%2?black:yellow,-.2)
  for(let j of [-1,1])face(.972*j,-1.03,2.913,.077,.044,red)
  for(let j=-5;j<=5;j++)box(j*.173,-.978,.11,.14,.183,.039,orange)
 },'Conversion bay')
 function sheet(rgb,opacity,depth){
  const g=shape(()=>box(0,0,.5,1.708,depth,1,rgb),'Glass')
  const mat=new T.MeshBasicMaterial({color:rgb,transparent:true,opacity,depthWrite:false,side:T.FrontSide})
  g.traverse(o=>{if(o.isMesh){o.material=mat;o.renderOrder=depth>.1?1:2}})
  return g
 }
 const fluid=sheet(0x00ff60,.52,1.451),glass=sheet(0xafffef,.121,.05)
 const seal=shape(()=>{
   for(const s of [-1,1]){
    box(s*.886,-.963,1.4,.082,.071,2.419,steel)
    box(s*.862,-1.004,1.44,.018,.023,2.202,cream)
    box(0,-.94,1.415+s*1.181,1.806,.138,.102,edge)
    for(let z of [.38,2.34]){
     box(s*.877,-.994,z,.201,.126,.22,orange)
     face(s*.877,-1.071,z,.055,.025,ink)
    }
    for(let j=0;j<18;j++)box(s*.767,-.957,.422+.116*j,j%4?.039:.11,.024,.011,cream)
   }
   for(let j=0;j<2;j++)box(.588-j*.071,-.949,2.072,.017,.012,.53-j*.124,0xace5ec,[0,.392,0])
 },'Hatch')
 const waterline=shape(()=>{
  box(0,0,0,1.709,1.49,.021,0x11df71)
  for(let j=-14;j<=14;j++)orb(.057*j,-.741,.014*Math.sin(j*.626),.048,.015,.015,mint)
 },'Liquid level')
 const bubbles=shape(()=>{
   for(let j=0;j<45;j++){
    let r=.009+.021*(.5+.5*Math.cos(j*5.839)),x=.701*Math.sin(j*12.146)
    orb(x,-.716,.051+((j*1.157)%.916),r,.013,r,mint)
   }
 },'Air bubbles')
 coat(bubbles,hero);coat(waterline,hero)
 const arc=shape(()=>{
  for(let s of [-1,1])for(let j=0;j<2;j++){
   let start=[s*.746,-.786,.427+j*1.478]
   for(let i=1;i<9;i++){
    let next=[s*(.746-i*.077+.125*Math.sin(i*2+j)),-.786,.427+j*1.478+.148*Math.sin(4.3*i)+.07*i]
    rod(start,next,.011,cream);start=next
   }
  }
 },'Transfer')
 coat(arc,hero)
 const stages=['human','push','inside','lock','low','mid','full','change','drain']
 function flash(id){
  const n=stages.indexOf(id)
  k.root.visible=false;mount(shell)
  phase.value=.64
  if(n<2){
   const h=person('Mayor',n?'look':'grabbed',0,-2.009,172,.014,{lean:14,serious:true,yaw:-51,pitch:-7})
   if(!n){
    h.rotation.z=.32
    for(let j=0;j<2;j++)mount(guards[j],(j?1:-1)*1.48,-1.08,.014,(j?-1:1)*24)
    shot([.133,-5.295,1.47],[.007,-2.024,1.283],57)
   }else{
    h.rotation.z=Math.PI
    const p=mount(escort[0],-1.462,-3.271,.014,180,.96)
    const q=mount(escort[1],1.462,-3.271,.014,180,.96)
    // Start the walk with their inside hands against his shoulder blades.
    walk(h,0,1.804,1.83,.17)
    for(const g of [p,q])walk(g,0,1.152,1.17,.17)
    shot([.152,-6.373,4.246],[0,-1.626,1.161],61)
   }
   return
  }
  person('Mayor',n<6?'shock':n===6?'reach':'look',0,-.02,0,.196,{serious:true,pitch:n>=7?6:-5},n>=7)
  if(n>=3){
   mount(seal);mount(glass,0,-.932,.227);glass.scale.z=2.37
  }
  if(n>=4){
   const h=[.61,1.303,2.245,2.245,.396][n-4]
   mount(fluid,0,.01,.203);fluid.scale.z=h
   mount(waterline,0,.01,.203+h)
   mount(bubbles,0,.005,.203);bubbles.scale.z=h
   if(n===7)mount(arc)
  }
  if(n===2)shot([-.612,-4.773,1.632],[0,0,1.301],51)
  else if(n===4)shot([.512,-3.756,.486],[0,0,.771],57)
  else if(n===8)shot([.21,-3.415,1.825],[0,-.014,1.72],46)
  else shot([.066,-5.109,1.392],[0,.01,1.4],55)
 }
 // A fixed border in world space keeps the silhouette intact until it actually
 // crosses the light. Use separate cached roles so the mask never affects inserts.
 function lit(name,x,y,z,angle,where,isStep,len){
   const f=angle*Math.PI/180,dx=Math.sin(f),dy=-Math.cos(f)
   const g=person(name,'look',x,y,angle,z,{serious:true,pitch:5,where},true)
   if(!g.userData.lightPass){
    const m=hero.clone();m.uniforms.night=phase;m.uniforms.mist=hero.uniforms.mist
    const base=new T.Vector3(x+action.position.x,y+action.position.y,z)
    m.uniforms.gate={value:new T.Vector3(dx,dy,base.x*dx+base.y*dy+.735)}
    m.fragmentShader='uniform vec3 gate;\n'+m.fragmentShader.replace('gl_FragColor=vec4(result,1.);',`
     float a=smoothstep(-.08,.36,dot(world.xy,gate.xy)-gate.z);
     vec3 shade=vec3(.014,.018,.034);
     #ifdef MECHANICAL
       if(C.r>.97&&C.g<.12&&C.b<.075)shade=vec3(1.,.54,.2);
     #else
       // Carry the teacher's high, camera-left key around each street corner.
       vec2 key=.58*gate.xy+.65*vec2(gate.y,-gate.x);
       float catchLight=max(0.,dot(n,normalize(vec3(key,.60))));
       shade+=vec3(.044,.069,.115)*pow(catchLight,2.65)*(.87+.42*luma);
     #endif
     gl_FragColor=vec4(mix(shade,result,a),1.);
    `)
    const metal=m.clone()
    metal.uniforms=m.uniforms
    metal.defines.MECHANICAL=1
    g.traverse(o=>{if(o.material===hero)o.material=o.userData.mechanical?metal:m})
    g.userData.lightPass=true
   }
   if(isStep)walk(g,1.372*dx,1.372*dy,len,.105)
   return g
 }
 const lamp=shape(()=>{
   cyl(0,0,.018,1.49,.024,0x72788a,56)
   ring(0,0,.028,1.484,.011,0xb2a174,0,1,0,64)
 },'Streetlight')
 // Preserve the sight line from each hiding place. On the answer cut,
 // frame the parents by the eyes and let both shoulders reach the crop.
 function portrait(parent,eye){
   const at=parent.castRig.head.localToWorld(new T.Vector3(0,.223,.218)).sub(action.position)
   at.z-=.19
   const distance=at.distanceTo(new T.Vector3(...eye))
   shot(eye,at.toArray(),2*Math.atan(.86/distance)*180/Math.PI)
 }
 function stage(id){
   action.position.set(0,0,0)
   stairs.position.set(-17.33+centers.lobby[0],-7.32+centers.lobby[1],.025)
   k.props['Riviera • stair panelling'].position.copy(stairs.position)
   phase.value=1;scene.background=new T.Color().setRGB(.03,.055,.132)
   v.places.carrier.k.root.visible=false
   k.root.visible=true
   if(stages.includes(id)){flash(id);return}
   hero.uniforms.mist.value=1
   const site=where=>{action.position.set(...centers[where],0);action.updateMatrixWorld(true)}
   if(['mayorDark','expose','hope'].includes(id)){
    site('court');mount(flowers,31.31,3.92,.062);mount(cracked,30.39,2.4,.065)
    if(id==='hope'){
      person('Pea','tuckMouth',31.274,4.93,153,.064,{happy:true,pitch:-13})
      shot([31.829,6.096,1.051],[31.278,4.952,.731],53)
    }else{
      mount(lamp,32.707,1.294,.061,0,.837)
      const adult=lit('Mayor',31.98,2.458,.095,32,'court',id==='expose',2.12)
      if(id==='mayorDark')portrait(adult,[34.144,-1.02,1.371])
      else shot([34.144,-1.02,1.371],[32.707,1.294,1.345],54)
    }
    return
   }
   if(id==='teacherDark'||id==='teacherStep'||id==='still'){
    site('lobby');mount(cracked,-17.9,-9.6,.022)
    if(id==='still'){
      person('Ollie','look',-17.61,-8.29,0,.025,{serious:true})
      shot([-16.63,-11.63,.35],[-17.654,-8.857,.725],51)
    }else{
      const adult=lit('Miss',-17.659,-11.901,.026,180,'hotel',id==='teacherStep',1.59)
      if(id==='teacherDark')portrait(adult,[-17.689,-8.283,1.277])
      else shot([-17.689,-8.283,1.277],[-17.659,-10.438,1.35],62)
    }
    return
   }
   if(id==='redDark'||id==='redStep'){
    site('quay');mount(parked,21.3,-8.52,.02,-90);mount(cracked,19.667,-9.65,.017)
    const adult=lit('Red',21.464,-2.207,.016,-24,'road',id==='redStep',1.174)
    if(id==='redDark')portrait(adult,[19.787,-5.892,1.087])
    else shot([19.787,-5.892,1.087],[20.906,-3.46,1.288],56)
    return
   }
   site('station')
   bay(id==='loom'||id==='gap'||id==='inch'?1.71:.215)
   if(id==='dadDark'||id==='dadStep'){
    const adult=lit('Dad',1.135,.795,.017,0,'station',id==='dadStep',1.16)
    // Clear both foreground trunks for the full reverse angle, including his first step.
    hide(trolley,tan)
    if(id==='dadDark'){
      portrait(adult,[1.26,-3.794,1.247])
    }else shot([1.26,-3.794,1.247],[1.13,-.55,1.209],55)
    return
   }
   // The tucked pose is for the open-lid insert. Keep it out of closed-trunk views.
   if(id!=='advance'&&id!=='latch')person('Kit','tuckMouth',-.066,-1.85,0,.373,{yaw:-11,pitch:-6})
   if(id==='advance'){
    const p=mount(walker[0],.114,-7.087,.02,180)
    // Walk the search guard into the same mark used for the lid insert.
    street()
    walk(p,0,3.14,2.22,.06)
    shot([-7.45,-6.91,4.64],[.12,-4.51,2.23],72)
   }else if(id==='latch'){
    mount(latch,.114,-3.947,.014,180)
    lid.rotation.x=-.048
    shot([-1.609,-3.917,1.255],[-.524,-2.479,1.055],45)
   }else if(id==='loom'){
    mount(seeker,.317,-3.761,.014,180)
    shot([-.089,-1.789,1.171],[.22,-3.817,1.644],82)
   }else if(id==='inch'){
    mount(seeker,-.919,-3.408,.014,133)
    shot([.032,-2.754,1.368],[-.174,-1.901,1.234],49)
   }else if(id==='gap'){
    mount(seeker,-.997,-3.496,.014,133)
    shot([.09,-3.077,1.427],[-.241,-1.935,1.199],55)
   }
 }
 return stage
}
