import {lightmap} from './lighting.mjs'
import {patrol,firelight} from './patrol.mjs?v=47'
import {desk} from './watch.mjs?v=46'
import {sets} from '../hide-and-seek/review/sets.mjs'
import {family} from '../hide-and-seek/family/family.mjs'
import {robots,moveBot} from '../hide-and-seek/bots/bots.mjs?v=47'
import * as P from '../egghead-review/robot/world.mjs'
import {neutralPilot} from './neutral.mjs?v=47'
import {pup} from '../hide-and-seek/review/pup.mjs?v=11'
import {quay} from '../hide-and-seek/review/quay.mjs?v=47'
import {court} from '../hide-and-seek/review/court.mjs?v=11'
import {hotel} from '../hide-and-seek/review/hotel.mjs?v=11'
import {expand,centers,cutaways} from './layout.mjs'
import {staging} from './staging.mjs?v=47'
import {cuts} from './script.mjs?v=43'
export async function film(T,v,read,renderer,sheet,atlas){
 const {bake,select}=await lightmap(T,atlas)
 const {k,cam,scene}=v, {part,rod,box,hoop,cyl,orb,face,ring}=k
 const [set,actor,bot,chief]=await Promise.all([sets(T,v,read),family(T,k,read),robots(T,k,read,P),neutralPilot(T,k,read)])
 const {trolley,lid,parked,stairs,hull,alarm}=set
 hotel(T,k,stairs);court(T,k);quay(T,k,parked)
 const flowers=k.props['City Hall • east flower box']
 const dog=pup(T,k,'braced')
 const action=new T.Group(),rad=Math.PI/180
 scene.add(action)
 const dusk=firelight(T)
 const phase={value:0},mist={value:0},fire={value:0}
 // The air is sampled in fixed world coordinates. No texture, time or screen noise.
 const material=(mode,glass=false)=>new T.ShaderMaterial({
   side:T.DoubleSide,transparent:glass,depthWrite:!glass,uniforms:{night:phase,mist,fire},
   vertexShader:`attribute vec3 pigment;
   varying vec3 N,C,world; varying float depth;
   void main(){
     vec4 wp=modelMatrix*vec4(position,1.);
     N=normalize(mat3(modelMatrix)*normal); C=pigment;world=wp.xyz;depth=distance(cameraPosition,wp.xyz);
     gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
   fragmentShader:`varying vec3 N,C,world;varying float depth;uniform float night,mist,fire;
   void main(){
     vec3 n=normalize(N);vec3 c=C;
     float diffuse=dot(n,normalize(vec3(-.49,-.74,.85)));
     float light=.81+.24*diffuse+.125*n.z;
     float edge=max(0.,dot(n,normalize(vec3(.77,.55,.62))));
     float mainCast=${mode===1?'1.0':'0.0'};
     ${mode===2?'if(c.b>.26&&c.g>c.r*2.0&&c.g>.25)c=vec3(1.22,.90,.577);':''}
     float luma=dot(c,vec3(.27,.57,.16));
     c=mix(vec3(luma),c,.85+.15*mainCast);
     vec3 paint=(c*light+vec3(.044,.036,.033)+.103*edge)*vec3(1.,.989,.968);
     vec3 cool=(c*vec3(.65,.73,.87)+vec3(.016,.036,.089))*(light*.8+.06)+vec3(.15,.18,.215)*edge;
     cool*=.89+.31*mainCast;
     if(mainCast>.5)cool+=c*vec3(.25,.125,.06)+.026;
     if(c.r>.90&&c.g<.18&&c.b<.11)cool=vec3(1.,.24,.12);
     float fog=1.-exp(-max(0.,depth-2.)*mix(.031,.053,night));
     vec3 result=mix(mix(paint,cool,night),mix(vec3(.76,.85,.92),vec3(.075,.115,.205),night),fog);
     // Integrate a low bank of mist between the lens and the surface.
     // Leave the first four metres clear and stop sampling beyond the plaza.
     if(mist>.5){
       vec3 path=world-cameraPosition;
       float d=length(path);
       if(d>4.){
         float stepLength=min(d-4.,32.)*.2;
         vec3 ray=path/d;
         float density=0.;
         for(int i=0;i<5;i++){
           vec3 p=cameraPosition+ray*(4.+(float(i)+.5)*stepLength);
           float bank=1.+.29*sin(p.x*.29+p.y*.18)+.18*cos(p.y*.49-p.x*.09);
           density+=bank*exp(-.38*max(0.,p.z-.28));
         }
         result=mix(result,vec3(.36,.43,.55),1.-exp(-.028*density*stepLength));
       }
     }
     if(fire>.5){
       vec3 dir=normalize(world-cameraPosition);
       float farBank=smoothstep(10.,34.,length(world-cameraPosition));
       float smoke=farBank*(.29+.6*smoothstep(-.13,.25,dir.z));
       result=mix(result,vec3(.38,.212,.268),smoke*.425);
       float warm=max(0.,dot(n,normalize(vec3(.86,.24,.3))));
       result+=vec3(.102,.04,.023)*warm*smoothstep(1.5,11.,depth)*smoothstep(.25,5.5,world.z+1.);
       result+=vec3(.037,.009,.006)*smoothstep(7.,20.,depth)*smoothstep(-.26,.12,dir.z);
     }
     gl_FragColor=vec4(result,${glass?'.17':'1.'});
   }`})
 const matte=bake(material(0),.65),hero=material(1),prop=bake(hero,.82),sand=bake(material(2),.78),pane=material(0,true)
 function coat(root,m){
  root.traverse(o=>{
   if(o.isPoints||o.isLine||o.isSprite)o.visible=false
   if(!o.isMesh||o.name==='V / Windscreen'||o.name==='V / Ion optics')return
   if(!o.geometry.attributes.pigment||o.name==='Atmosphere'){o.visible=false;return}
   o.material=o.name.startsWith('Pane ')?pane:m
   o.onBeforeRender=()=>{}
  })
 }
 coat(k.root,matte);coat(v.places.carrier.k.root,matte)
 coat(trolley,prop);coat(parked,prop);coat(flowers,prop)
 const tan=trolley.clone(true),tanLid=tan.getObjectByName(lid.name)
 coat(tan,sand)
 trolley.removeFromParent();flowers.removeFromParent();parked.removeFromParent()
 hull.visible=alarm.visible=false
 k.props['North Bay · airship'].visible=false
 expand(k)
 const {hide,reset}=cutaways()
 const byName=new Map()
 let serial=0
 function sculpt(fn,tag='Insert'){
  const name=tag+' '+(++serial)
  const obj=part(name,[0,0,0],fn)
  delete k.props[name];obj.removeFromParent()
  coat(obj,matte)
  return obj
 }
 function mount(o,x=0,y=0,z=0,yaw=0,size=1,holder=action){
   holder.add(o);o.visible=true;o.position.set(x,y,z);o.rotation.z=yaw*rad;o.scale.setScalar(size)
   return o
 }
 const slate=0x18304a,cream=0xffe6b8,gold=0xffbc4c,brass=0xca8134,oak=0xab4b34,teal=0x187777,red=0xf73833,iron=0xa1bbce,ink=0x121625
 const shadow=sculpt(()=>orb(0,0,.008,.505,.293,.009,0x182333,0,0,0,2))
 shadow.children[0].material=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.05,.09,.16,.29);}'})
 function ground(root,size){
  const o=shadow.clone()
  o.scale.setScalar(size);root.add(o)
 }
 function convert(g,id){
  const {head,expression}=g.castRig
  expression.visible=false
  // The cap, bun, chain, cuffs and glasses remain those of the original residents.
  g.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.pigment
    if(!p)return
    const a=p.clone()
    for(let i=0;i<a.count;i++){
     let r=p.getX(i),b=p.getZ(i),v=p.getY(i)
     if(r>.51&&v>.29&&r>v*1.13&&v>b*1.12&&b>.19&&r<.99)a.setXYZ(i,.44,.54,.63)
    }
    o.geometry=o.geometry.clone();o.geometry.setAttribute('pigment',a)
  })
  const mask=sculpt(()=>{
   for(const s of [-1,1]){
    orb(s*.062,.221,.205,.044,.033,.012,0x091524,0,[0,s*.24,0])
    orb(s*.061,.223,.218,.024,.009,.006,0xff190c,0,[0,s*.24,0])
    orb(s*.062,.224,.224,.006,.006,.004,cream)
    box(s*.122,.149,.173,.031,.095,.022,slate,[0,s*.52,0])
    orb(s*.125,.18,.189,.01,.01,.008,iron)
    orb(s*.204,.184,-.006,.032,.058,.06,slate)
    orb(s*.229,.184,-.006,.015,.032,.031,brass)
    rod([s*.14,.162,.17],[s*.095,.079,.184],.014,iron)
   }
   box(0,.12,.201,.205,.087,.054,0x2c425b)
   box(0,.12,.23,.183,.059,.012,ink)
   for(let i=-4;i<=4;i++)box(.019*i,.115+Math.abs(i)*.001,.239,.011,id==='conductor'?.027:.043,.009,iron)
   for(const y of [.079,.163])box(0,y,.218,.192,.012,.039,iron)
   for(const s of [-1,1])orb(s*.081,.081,.238,.006,.006,.004,ink)
  })
  // Keep the converted face and gloves dark until the reveal. The original
  // hair, hat, glasses, jewellery and clothes can still pick up the key.
  const mechanical=o=>{if(o.isMesh)o.userData.mechanical=true}
  head.getObjectByName('Head_MBlocky')?.traverse(mechanical)
  mask.traverse(mechanical)
  head.add(mask)
  for(const a of g.castRig.arms){
   a.palm.traverse(mechanical)
   const p=g.userData.hands[a.side]
   const cuff=sculpt(()=>{
    box(0,0,0,.249,.23,.222,0x6a849b)
    for(let j=-1;j<=1;j++){
     box(j*.078,-.102,0,.071,.086,.195,0x28394d)
     for(let f of [-1,1])box(j*.078,-.126,f*.05,.067,.078,.077,iron)
    }
    box(0,.11,0,.256,.067,.236,id==='parent'?0xd73524:slate)
    face(0,-.035,.023,.063,.025,brass)
    for(const s of [-1,1])orb(.13*s,0,0,.012,.04,.04,gold)
   })
   cuff.traverse(mechanical)
   cuff.position.set(...p);g.add(cuff)
  }
 }
 const humans={Kit:'student',Dad:'conductor',Miss:'teacher',Mayor:'mayor',Ben:'boy',Ollie:'boy',Pea:'boy',Red:'parent'}
 function role(name,pose='look',opt={},metal=false){
  let key=JSON.stringify([name,pose,opt,metal])
  if(byName.has(key))return byName.get(key)
  const g=actor(humans[name],pose,opt)
  if(metal)convert(g,humans[name])
  if(pose==='tuckMouth'){
   // Give the knuckle blocks a raised edge where the hand rests against the face.
   for(const a of g.castRig.arms)a.palm.traverse(o=>{
    if(!o.isMesh)return
    const xyz=o.geometry.attributes.position
    const axis=new T.Vector3(0,0,.004).applyQuaternion(g.castRig.head.quaternion)
    for(let i=0;i<xyz.count;i++){
     const q=new T.Vector3().fromBufferAttribute(xyz,i).sub(a.target).applyQuaternion(g.castRig.head.quaternion.clone().invert())
     if(q.z>.077)xyz.setXYZ(i,xyz.getX(i)+axis.x,xyz.getY(i)+axis.y,xyz.getZ(i)+axis.z)
    }
    xyz.needsUpdate=true
   })
  }
  if(name==='Ollie'||name==='Pea'){
    const girl=name==='Pea'
    g.traverse(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.pigment
      if(!p)return
      const a=p.clone()
      for(let i=0;i<p.count;i++){
       if(p.getX(i)<.07&&p.getY(i)>.32)a.setXYZ(i,...(girl?[.55,.23,.78]:[.96,.56,.09]))
       if(p.getX(i)>.6&&p.getY(i)<.29)a.setXYZ(i,...(girl?[.1,.29,.52]:[.2,.56,.91]))
      }
      o.geometry=o.geometry.clone();o.geometry.setAttribute('pigment',a)
    })
    if(!pose.startsWith('tuck')&&(girl||opt.serious)){
     g.updateMatrixWorld(true)
     for(let s of [-1,1]){
      const leg=g.castRig.rig.getObjectByName(s>0?'thigh.L':'thigh.R')
      for(const shoe of leg.children.slice(1))shoe.visible=false
      const foot=girl?rain(s):sculpt(()=>{
        const x=s*.133
        box(x,.005,.115,.283,.302,.242,0xf7ad72)
        box(x,-.055,.041,.284,.387,.103,0xf7ad72)
        for(let i=0;i<4;i++)orb(x+s*(i-1.5)*.058,-.231,.05,.037,.037,.044,0xf7ad72)
      })
      g.add(foot);leg.attach(foot)
     }
    }
    if(girl){
     g.castRig.head.add(sculpt(()=>{
      for(const s of [-1,1]){
       orb(s*.214,.24,-.08,.086,.1,.102,0x39202a)
       orb(s*.175,.301,-.044,.05,.053,.07,gold)
      }
     }))
    }
  }
  coat(g,hero);ground(g,.89);byName.set(key,g);return g
 }
 const person=(name,pose,x,y,a=0,z=0,opt={},metal=false,s=1)=>mount(role(name,pose,opt,metal),x,y,z,a,s)
 
 // Classic handles contact and pursuit. Cannon supplies the armed patrol
 // and the standing guards flanking the glass chamber.
 const escort=[bot('right'),bot('left')]
 escort.forEach((g,i)=>g.getObjectByName('UpperArm.'+(i?'L':'R')).rotation.x+=.34)
 const guards=[0,1].map(()=>bot('stand','full',1.033,'cannon'))
 const walker=[bot('march'),bot('march','full',1.033,'cannon')]
 const seeker=bot('reach','full',1.12)
 const latch=bot('reach','full',1.027)
 for(let g of [...walker,...guards,...escort,seeker,latch,chief,dog]){
  coat(g,hero)
  if(g!==chief)ground(g,g===dog?.56:1.48)
 }
 // The whole R391 rig hinges at the back of the seat. No independent jaw or collar transforms.
 const pilot=chief.getObjectByName('Eggman R391 / neutral')
 const upright=pilot.position.clone()
 const dark=hero.clone(),shadeBack={value:0}
 dark.uniforms={...hero.uniforms,shadeBack}
 dark.fragmentShader='uniform float shadeBack;\n'+hero.fragmentShader.replace('gl_FragColor=vec4(result,1.);',`
    float rim=max(0.,dot(n,normalize(vec3(-.54,.26,.63))));
    vec3 hush=vec3(.012,.018,.041)+pow(rim,3.)*vec3(.04,.065,.114);
    float sweep=smoothstep(0.,1.,shadeBack+.33*(world.z+381.20)+.43*(world.y+15.76));
    gl_FragColor=vec4(mix(result,hush,sweep),1.);`)
 pilot.traverse(o=>{
    if(o.isMesh&&!/Cobalt glass|Lens catchlight|Grin \/ Teeth|Tooth engraving/.test(o.name))o.material=dark
 })
 function laugh(t){
   const smooth=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
   const drift=smooth(.37,1.87)
   const breath=Math.sin(2*Math.PI*2.2*t)*smooth(0,.18)*(1.-smooth(1.56,2.4))
   const hinge=new T.Vector3(0,.06,2.41).multiplyScalar(.64)
   pilot.rotation.set(-.13*drift+.017*breath,.011*drift,.005*breath,'XYZ')
   pilot.position.copy(upright).add(hinge).sub(hinge.clone().applyQuaternion(pilot.quaternion))
   pilot.position.y+=.115*drift
   pilot.position.z+=.009*breath-.061*drift
   shadeBack.value=-.44+1.97*smooth(.32,1.94)
 }
 const moves=[]
 let motionEnd=0
 function walk(g,dx,dy,span,delay=0){
   motionEnd=Math.max(motionEnd,delay+span)
   const start=g.position.clone(),dist=Math.hypot(dx,dy)
   g.rotation.z=Math.atan2(dx,-dy)
   const human=g.castRig,leg=human?['thigh.L','thigh.R'].map(n=>human.rig.getObjectByName(n)):null
   g.userData.procession=true
   moves.push(t=>{
     let u=Math.max(0,Math.min(1,(t-delay)/span)),d=dist*u
     g.position.set(start.x+dx*u,start.y+dy*u,start.z)
     if(!human)moveBot(T,g,1,d/1.26,span,0)
     else {
      // Straight-legged R6 walk, fixed face, hands and spine.
      let cycle=Math.PI*2*d/1.28,weight=Math.min(1,u*8,(1-u)*8)
      leg.forEach((o,i)=>{
       let f=cycle+Math.PI*i
       o.rotation.x=.44*Math.sin(f)*weight
       o.position.y=.706+(.07*Math.max(0,-Math.cos(f))-.035*Math.sin(f)**2)*weight
      })
     }
   })
 }
 const rain=s=>sculpt(()=>{
   const x=s*.144
   box(x,0,.149,.281,.314,.287,gold)
   box(x,0,.281,.285,.319,.05,0xf88527)
   box(x,-.063,.094,.284,.434,.126,gold)
   box(x,-.063,.024,.285,.44,.059,0xc85d31)
   box(x,-.147,.22,.218,.016,.028,cream)
 })
 const boots=new T.Group();boots.add(rain(1),rain(-1));coat(boots,hero)
 // Matching practical sets for insert shots. Local +Y goes through the door.
 const kitchen=sculpt(()=>{
  box(0,0,-.08,15,12,.16,0xd79564)
  for(const s of [-1,1]){
   box(s*3.23,0,1.94,4.94,.19,3.88,0xf8d597)
   box(s*.77,0,1.39,.155,.33,2.78,0x63332e)
   box(s*.831,-.176,1.39,.044,.056,2.78,0xc17441)
   for(let z of [.084,.78,.815])box(s*3.31,-.096,z,4.952,.12,.072,oak)
   for(let j=0;j<18;j++)box(s*(.91+j*.26),-.122,.401,.238,.078,.693,0x9ccfbe)
   for(let j=0;j<3;j++){
    let x=s*(1.38+j*.958)
    box(x,1.961,1.915,.89,.118,2.65,0x864834)
    box(x,1.873,1.915,.78,.089,2.477,0xffdf9b)
   }
   box(s*2.17,0,1.97,.98,.35,1.36,slate)
   box(s*2.17,-.19,1.97,.87,.14,1.24,cream)
   for(let i=0;i<3;i++)orb(s*2.17+.168*(i-1),-.267,1.86+.137*i,.174,.028,.183,[red,gold,teal][i])
  }
  box(0,0,2.791,1.84,.33,.204,oak)
  box(0,0,3.476,2.05,.222,1.2,0xf8d597)
  box(0,2.1,1.89,10,.138,3.78,teal)
  box(0,2.02,.096,10,.103,.191,cream)
  for(let i=-4;i<=4;i++)box(i*.32,-.883,.011,.322,1.5,.022,i%2?0xd7633b:0xe97a45)
  for(const y of [-1.45,-1.38,-.38,-.31])box(0,y,.023,2.9,.036,.015,cream)
 })
 const door=sculpt(()=>{
   for(let s of [-1,1]){
    box(s*.633,0,1.35,.153,.115,2.7,0x166865)
    box(s*.561,-.028,1.75,.034,.105,1.6,gold)
   }
   box(0,0,.537,1.263,.123,1.074,0x13615f)
   for(let s of [-1,1]){
    box(.28*s,-.055,.536,.481,.048,.79,0x369b8d)
    box(.28*s,-.088,.536,.373,.037,.684,0x1c7a71)
   }
   box(0,0,2.576,1.267,.12,.247,teal)
   for(let z of [1.064,2.456])box(0,0,z,1.166,.133,.047,gold)
   box(-.596,-.084,1.117,.168,.062,.386,brass)
   for(const z of [.957,1.278])face(-.596,-.121,z,.018,.021,gold)
   face(-.596,-.142,1.13,.102,.066,slate)
   face(-.596,-.202,1.13,.044,.162,brass)
   orb(-.596,-.273,1.13,.093,.081,.093,gold)
   orb(-.625,-.34,1.16,.026,.017,.013,cream)
 })
 const glass=sculpt(()=>box(0,.003,1.752,1.123,.01,1.354,0xe5ffed),'Pane')
 const treat=[0,1].map(i=>sculpt(()=>{
   box(0,0,.137,.039,.044,.295,cream)
   if(!i){
    box(0,0,.286,.161,.099,.24,red)
    orb(0,0,.404,.081,.049,.061,red)
    box(0,0,.219,.163,.101,.096,0xff8731)
    for(let s of [-1,1])box(s*.031,-.053,.334,.016,.015,.101,0xff7950)
   }
 }))
 const paneEdge=sculpt(()=>{
   for(const z of [.113,2.333]){
    box(0,0,z,3.456,.092,.085,teal)
    box(0,0,z+.046,3.458,.092,.016,gold)
   }
   for(let s of [-1,1])box(1.642*s,0,1.204,.033,.05,2.198,gold)
 })
 const windowFrame=sculpt(()=>{
   for(let s of [-1,1]){
    box(s*.771,0,1.67,.102,.124,3.34,teal)
    box(s*.771,-.071,1.674,.048,.03,3.34,gold)
    box(0,0,s*1.22+1.633,3.65,.168,.106,slate)
    box(0,0,s*1.22+1.67,3.64,.182,.025,gold)
   }
   box(-.627,-.103,1.126,.041,.048,.418,brass)
   box(0,0,.181,3.65,.135,.36,teal)
 })
 const poolGlass=sculpt(()=>box(0,0,1.6,2.97,.011,2.554,0x9cdbe2),'Pane')
 const bouquet=sculpt(()=>{
  for(let i=0;i<11;i++){
   let a=i*2.4,x=.29*Math.cos(a),z=.25+.126*Math.sin(a)+i*.019
   rod([0,.018,-.19],[x,0,z],.019,teal)
   for(let j=0;j<6;j++)orb(x+.087*Math.cos(j*1.047),-.026*i,z+.088*Math.sin(j*1.047),.061,.045,.057,[0xff5529,0xe92351,0xffebbd][i%3])
   orb(x,-.026*i-.048,z,.048,.042,.047,gold)
  }
  box(0,0,.022,.249,.136,.108,red)
 })
 const puddle=sculpt(()=>orb(0,0,0,.701,.687,.019,0x479cd6))
 const cracked=sculpt(()=>{
   for(let i=0;i<59;i++){
    const t=i*49.51,r=.71+i*.057
    box(Math.cos(t)*r,Math.sin(t)*r,.042+.013*(i%5),.098+i%5*.046,.152+.013*(i%7),.078+i%5*.035,[0x817b81,0x88766f,0xd5ab7e,0x746363][i%4],[t*.002,.053,t])
   }
   for(let i=0;i<3;i++)box(-1.68+i*.34,.96,.19+i*.05,.27,.185,1.85,slate,[.92,-.56,i*.39])
 })
 const tower=sculpt(()=>{
   box(0,0,1.88,.31,.32,3.76,slate)
   for(let z of [.24,2.3,2.46])cyl(0,0,z,.28,.104,gold,20)
   face(0,0,3.58,1.11,.335,slate,56)
   face(0,-.18,3.58,1.046,.069,gold,56)
   face(0,-.231,3.58,.981,.072,cream,56)
   for(let i=0;i<60;i++){
    let a=i*Math.PI/30
    box(.857*Math.sin(a),-.279,3.58+.857*Math.cos(a),i%5?.017:.057,.032,i%5?.079:.198,slate,[0,a,0])
   }
   rod([0,-.298,3.58],[0,-.298,4.318],.039,slate)
   rod([0,-.305,3.58],[.396,-.305,3.35],.061,slate)
   face(0,-.355,3.58,.086,.048,red)
   for(let j=0;j<3;j++){
     box(1.81,0,1.06+j*.322,.19,1.18,6.11,0x6f5a58,[.31,1.02,.186])
     box(1.78,0,1.01+j*.322,.207,1.229,6.118,slate,[.31,1.02,.186])
   }
 })
 const marks=sculpt(()=>{
   box(0,0,0,1.7,.069,.86,0x68453f)
   for(let i=0;i<4;i++)rod([-.215+i*.142,-.047,-.113+i*.007],[-.184+i*.145,-.047,.128+i*.009],.011,cream)
 })
 const hidden=sculpt(()=>{
  for(let i=0;i<11;i++){
   let a=i*2.39
   orb(.57*Math.cos(a),.22*Math.sin(a),.447+.164*Math.sin(i),.057,.125,.246,i%2?0x5fa463:0x279670,0,[.37,a,.281])
  }
 })
 const consoleBody=await desk(T,k,sculpt,sheet,bake)
 const smallPaw=sculpt(()=>{
   rod([.31,0,-.176],[.049,0,.017],.064,0xd27326)
   orb(.024,0,.004,.098,.068,.072,cream)
   for(let j=-1;j<=1;j++)orb(-.052,-.023,.013+.045*j,.047,.051,.026,0xfff1db)
   box(-.41,.15,0,.371,.61,1.6,0x155596)
   box(-.197,.151,0,.055,.609,1.6,0x3767a6)
   for(let j of [-1,1])rod([-.159,-.108,.016+j*.045],[-.159,.042,.38+j*.045],.005,cream)
 })
 const holdPaw=sculpt(()=>{
   rod([-.07,.08,-.399],[.012,.01,-.079],.11,0x009b9c)
   orb(.015,-.012,-.074,.103,.106,.086,0xf7ad72)
   for(let i=-1;i<=1;i++)orb(-.01+i*.048,-.079,-.008,.031,.05,.065,0xffb475)
 })
 ;[boots,treat[0],treat[1],bouquet,marks,smallPaw,holdPaw].forEach(o=>coat(o,hero))
 const wreck=sculpt(()=>{
   for(let j=0;j<4;j++){
     const x=-3.97+.21*j,y=3.574+.53*j
     box(x,y,1.587,.22,.207,6.739,j%2?slate:0x8f7369,[.033,-1.11,.18])
   }
   for(let j=0;j<5;j++)box(-5.91+1.17*j,4.296,2.28-.589*j,.22,2.42,.165,brass,[0,.45,.13])
   box(-7.54,1.02,.39,3.631,.221,.672,teal,[.05,.18,.341])
   for(let j=0;j<65;j++){
    const x=-8.52+6.92*Math.abs(Math.sin(j*2613)),y=1.03+3.77*Math.cos(j*47)
    box(x,y,.127,.18+.43*(j%4)/3,.22+.24*(j%6)/5,.16,.17<Math.sin(j)?0xc5a58c:0x756d6c,[.32,.31,j*3.1])
   }
   for(const s of [-1,1]){
    rod([s*6.24,2,.19],[s*7.86,3.21,2.23],.133,slate)
    rod([s*7.86,3.21,2.23],[s*10.86,1.72,.23],.122,slate)
   }
 })
 const sleeve=sculpt(()=>{
   box(0,0,0,.245,.152,.26,0xce2821)
   box(0,-.079,0,.255,.032,.26,0xfe482b)
   face(.056,-.119,.024,.036,.026,gold,22)
   for(let j=-1;j<=1;j++){
    box(j*.08,-.172,0,.078,.151,.198,0x28394d)
    for(let f of [-1,1])box(j*.08,-.251,.052*f,.068,.057,.088,iron)
    orb(j*.08,-.272,.096,.033,.035,.034,iron)
   }
 })
 const fist=sculpt(()=>{
   rod([.213,.05,-.312],[.09,.026,-.114],.112,0xffbe29)
   rod([.142,.031,-.193],[.099,.02,-.128],.116,0x148d7d)
   box(.043,0,-.02,.213,.201,.222,0xae6c48)
   for(let j=0;j<3;j++)box(-.028,-.082,.049-j*.057,.111,.08,.051,0xbf7d56)
   orb(.027,-.114,.008,.069,.036,.036,0xc18458)
 })
 coat(fist,hero)
 const reply=sculpt(()=>{
   box(-.35,0,.65,.28,.325,.322,0xffb824)
   box(-.227,0,.65,.085,.334,.334,teal)
   box(-.061,0,.65,.254,.266,.277,0xa76041)
   for(let i=-1;i<=1;i++)box(-.041,-.127,.65+i*.076,.172,.06,.072,0xbf784d)
   orb(.041,-.051,.599,.068,.111,.056,0xa76041)
   box(.112,.022,.651,.062,1.38,1.671,teal)
   box(.069,.116,.31,.039,.312,.49,brass)
   rod([.064,.117,.339],[-.06,.117,.339],.043,gold)
   orb(-.085,.117,.342,.092,.094,.09,gold)
 })
 coat(reply,prop);coat(sleeve,hero)
 const V=(...a)=>new T.Vector3(...a)
 const shot=(eye,aim,fov=50)=>{
   const shift=action.position
   eye=eye.map((x,i)=>x+shift.getComponent(i));aim=aim.map((x,i)=>x+shift.getComponent(i))
   cam.position.set(...eye);cam.lookAt(...aim);cam.aspect=9/16;cam.fov=fov
   cam.near=.018;cam.far=220;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function bay(angle=.24,open=false){
  mount(trolley,0,-1.77);trolley.scale.y=1.255;lid.rotation.x=-angle
  mount(tan,2.22,-1.77);tan.scale.y=1.255;tanLid.rotation.x=open?-1.75:0
  mount(cracked,1.1,.32);mount(tower,3.7,1.76);mount(wreck)
 }
 const street=patrol(T,k,actor,bot,sculpt,coat,hero,ground,mount,walk,moves)
 const stage=staging({T,k,prop,street,escort,guards,walker,seeker,latch,sculpt,coat,hero,mount,person,walk,shot,action,centers,phase,v,scene,hide,bay,lid,trolley,tan,stairs,cracked,flowers,parked})
 function build(t){
  reset();action.clear();moves.length=0;motionEnd=0
  alarm.visible=false
  mist.value=0
  fire.value=0
  if(typeof t==='string'){stage(t);return}
  const interior=t>=0&&t<19||t===32||t===36||t===81||t>=85&&t<87.5||t>=97
  const location=([19,22,45,48,72,73.5,75].includes(t)?'lobby':[24,27,51,54,77,78,79.5].includes(t)?'court':[29,34,56,59,82.5,83.5].includes(t)?'quay':'station')
  const [x,y]=(t<0||interior)?[0,0]:centers[location]
  action.position.set(x,y,0)
  stairs.position.set(-17.33+centers.lobby[0],-7.32+centers.lobby[1],.025)
  k.props['Riviera • stair panelling'].position.copy(stairs.position)
  action.updateMatrixWorld(true)
  phase.value=+(t>=36)
  mist.value=+(t>=36&&!interior)
  // Keep the hotel, wall and storefronts in their authored positions.
  if([82.5,83.5].includes(t))hide(k.props['Quay Road • protected loading bay'])
  if(t===85){
   hide(v.places.carrier.k.props['Helm harness'],v.places.carrier.k.props['Bridge • command chair'])
   chief.traverse(o=>{if(o.name==='V / Yoke')hide(o)})
  }
  
  scene.background=new T.Color().setRGB(...(t<36?[.60,.82,.94]:[.03,.055,.132]))
  k.root.visible=!interior
  v.places.carrier.k.root.visible=t===85
  alarm.visible=t===-6
  if(t<0){
   if(alarm.visible){
    alarm.position.set(1.44,.63,0)
    person('Kit','lookUp',.37,-.68,55,0,{yaw:27,pitch:-35})
    person('Dad','pointR',-1.18,.54,-24,0,{serious:true})
    shot([1.01,-4.56,1.24],[.845,.2,1.89],59)
   }else{
    mount(trolley,.025,-1.77,0);trolley.scale.y=1.255
    if(t===-3.5){
     lid.rotation.x=-1.51
     person('Kit','tuck',-.187,-1.895,0,.373,{yaw:21,roll:7,happy:true})
     person('Dad','hush',1.45,-1.544,-31,0,{yaw:-6})
     shot([1.681,-6.058,2.108],[.499,-1.685,1.336],65)
    }else{
     lid.rotation.x=-1.37
     person('Kit','tuckMouth',-.066,-1.85,0,.373,{pitch:-3,yaw:-6})
     shot([-.322,-3.156,1.25],[-.069,-1.657,1.135],46)
    }
   }
   return
  }
  if(t<19){
   mount(kitchen)
   if(t===9){hide(kitchen);mount(reply);shot([-.494,-1.052,.731],[-.095,.024,.544],57);return}
   const closed=![10.5,17].includes(t)
   if(closed){mount(door);mount(glass)}
   const ice=t===12||t===15
   const kit=person('Kit',ice?'mimic':closed?'reach':'laugh',-.29,-.604,closed?132:171,.022,{happy:true,pitch:ice?11:-6,yaw:ice?-31:-12})
   if(t!==0){
    const d=person('Dad',closed?'look':'kneel',.154,closed?1.127:.345,-13,0,{happy:true,pitch:closed?15:3,yaw:-7})
    if(t===3)walk(d,0,-.69,1.8,.25)
    else if(closed)d.position.y=.419
   }
   if(ice){
    kit.rotation.z=44*rad;kit.position.x=-.013;kit.position.y=-.78
    const p=kit.localToWorld(V(...kit.userData.hands.R))
    mount(treat[t===12?0:1],p.x-.033,p.y-.067,p.z-.134,32,.71)
    shot([1.09,-2.551,1.499],[-.148,-.692,1.259],46)
   }else if(t===0){
    shot([1.639,-1.103,1.286],[-.337,-.41,1.132],49)
   }else if(t===7){
    shot([.682,-1.93,1.582],[.105,.192,1.454],48)
   }else if(!closed){
    shot([1.742,-2.074,1.766],[-.023,-.218,1.212],t===17?50:60)
   }else shot([.683,-4.917,1.641],[-.117,.004,1.29],51)
   return
  }
  if([19,22,45,48,72,73.5,75].includes(t)){
    const hx=-17.659,hy=-9.93
    mount(windowFrame,hx,hy,.026);mount(poolGlass,hx,hy,.026)
    if(t===48||t===22||t===75||t===72)hide(windowFrame)
    if(t===19){hide(windowFrame);mount(paneEdge,hx,hy,.026)}
    if(t>=45)mount(cracked,-17.9,-9.6,.022)
    if(t===45){
     person('Ollie','tuckMouth',-16.47,-7.41,7,.025,{pitch:-6})
     shot([-16.02,-9.33,.93],[-16.46,-7.41,.73],64)
    }else if(t===48){
     let p=person('Ollie','look',-17.61,-8.29,0,.025,{serious:true})
     walk(p,0,-1.12,2.25)
     shot([-16.63,-11.63,.35],[-17.654,-8.857,.725],51)
    }else if(t===75){
     for(let j=0;j<2;j++)walk(mount(walker[j],-19.15+j*2.82,-14.41-j*.67,.025),.468,3,2)
     shot([-18.27,-9.106,1.579],[-18.195,-12.818,1.16],65)
    }else{
     const rev=t===73.5
     if(t!==72&&t!==22)person('Miss','reach',hx+.157,hy-.623,166,.025,{happy:true,pitch:13,yaw:4},rev)
     if(!rev)person('Ollie',t===19?'look':'reach',hx-.23,hy+.482,-7,.025,{pitch:-17,happy:true})
     if(rev)shot([hx-.35,hy+.92,1.409],[hx+.137,hy-.451,1.551],51)
     else if(t===19)shot([hx-3.919,hy+.413,1.493],[hx,hy,1.136],58)
     else shot([hx-.619,hy-.659,1.441],[hx-.246,hy+.448,1.14],65)
    }
    return
  }
  if([24,27,51,54,77,78,79.5].includes(t)){
    mount(flowers,31.31,3.92,.062)
    if(t>=51){mount(cracked,30.39,2.4,.065);mount(hidden,31.33,4.955,.052)}
    if(t===24||t===27){
     person('Mayor','reach',31.514,2.644,-24,.063,{pitch:11,happy:true})
     mount(bouquet,31.167,2.155,.949,-18)
     let child=person('Pea','look',30.553,1.043,141,.08,{pitch:-13,happy:true})
     if(t===24)walk(child,.344,.508,1.33,.21)
     else {child.position.set(30.897,1.551,.08);mount(puddle,30.897,1.5,.069)}
     if(t===24)shot([35.273,-2.092,1.669],[30.928,2.123,1.094],51)
     else shot([30.487,.377,.416],[30.897,1.569,.287],61)
    }else if(t===51){
     person('Pea','tuckMouth',31.274,4.93,153,.064,{pitch:-6})
     shot([31.829,6.096,1.051],[31.278,4.952,.731],59)
    }else if(t===54||t===77){
     mount(boots,31.25,5,.063,180)
     shot([31.403,6.223,.205],[31.26,5.021,.238],t===54?61:52)
    }else if(t===78){
     person('Mayor','look',32.707,1.294,32,.063,{pitch:6,happy:true},true)
     shot([33.442,-.119,1.516],[32.709,1.287,1.542],50)
    }else{
     walk(mount(walker[0],31.3,-.09,.065),0,2.587,1.5)
     shot([32.533,4.547,2.239],[31.37,2.28,1.507],66)
    }
    return
  }
  if([29,32,34,56,59,81,82.5,83.5].includes(t)){
    if(t!==83.5)mount(parked,21.3,-8.52,.02,-90)
    if(t>=56)mount(cracked,19.667,-9.65,.017)
    if(t===32||t===81){
     mount(smallPaw);if(t===81)mount(holdPaw)
     shot([.326,-.782,.205],[.017,.02,-.003],46)
    }else if(t===29||t===34){
     person('Red',t===29?'reach':'kneel',20.072,-10.317,26,.018,{happy:true,pitch:21})
     person('Ben','look',19.73,-11.49,154,.018,{pitch:-18,happy:true})
     mount(dog,20.43,-11.251,.018,-159,1.28)
     shot([24.797,-12.58,1.194],[20.123,-10.993,.933],t===29?47:39)
    }else if(t===56||t===59){
     person('Ben','tuckMouth',19.417,-10.228,-8,.018,{yaw:12,pitch:-9})
     mount(dog,20.096,-10.374,.018,-32,1.03)
     if(t===56)shot([19.499,-13.875,1.083],[19.687,-10.089,.701],46)
     else shot([19.496,-12.292,.61],[19.742,-10.386,.683],54)
    }else if(t===82.5){
     person('Red','reach',20.906,-3.46,-24,.014,{serious:true},true)
     mount(sleeve,20.345,-3.794,1.248,-24,1.27)
     shot([19.29,-5.619,1.248],[20.632,-3.805,1.372],49)
    }else{
     for(let j=0;j<2;j++)walk(mount(walker[j],20.554-j*2.94,-3.786,.014),2.7,0,1.5)
     shot([21.32,-11.748,1.216],[20.607,-3.776,1.091],44)
    }
    return
  }
  if(t===36){
   mount(marks)
   shot([.113,-1.184,.16],[0,0,.008],53)
   return
  }
  if(t===85){
   mount(chief,0,-15.78,1.388-384,156)
   // Face the neutral rig at eye level. Preserve the grin, chin and original collar.
   laugh(0);motionEnd=2.5;moves.push(laugh)
   const point=(y,z)=>pilot.localToWorld(new T.Vector3(0,y,z)).sub(action.position).toArray()
   shot(point(-4.10,4.00),point(-.5,3.55),32.5)
   return
  }
  if(t===86.5){
   mount(consoleBody)
   shot([.12,-5.605,.497],[0,-.202,-.052],50)
   return
  }
  if(t===100.5){scene.background=new T.Color(0);return}
  const inside=t>=62&&t<72
  bay(inside?1.37:t===42?.4:.215,t===95)
  if(t===38)shot([3.044,-2.87,2.06],[3.762,1.56,3.365],60)
  if(t===40)shot([-4.957,-16.953,6.785],[.229,2.155,2.053],57)
  if(t===42)shot([-3.192,-11.89,3.761],[.904,-1.431,1.84],58)
  if(inside){
    const pose=t===62?'tuckMouth':t===65?'tuck':t===68?'tuckMouth':'tuck'
    person('Kit',pose,-.066,-1.85,0,.373,{pitch:t===70.5?6:-3,yaw:t===62?-6:12,happy:t===65})
    if(t===70.5)mount(fist,.098,-2.052,1.07,0,.61)
    if(t===70.5)shot([-.217,-3.218,1.221],[.058,-1.733,1.122],47)
    else if(t===68)shot([.284,-3.075,1.163],[-.109,-1.645,1.118],38)
    else shot([-.322,-3.156,1.25],[-.069,-1.657,1.135],t===70.5?33:46)
  }
  if(t===87.5||t===89||t===95){
   if(t===87.5)hide(trolley,tan)
   const dad=person('Dad',t===87.5?'look':'reach',1.135,-.577,0,.017,{serious:true,pitch:t===87.5?7:18},true)
   if(t===87.5)shot([.684,-2.157,1.61],[1.142,-.517,1.605],51)
   else if(t===89){
     walk(mount(walker[0],3.676,-3.466,0),-.527,.31,1.17,.125)
     shot([1.025,-10.91,4.859],[1.753,-1.662,1.02],57)
   }else{
     mount(seeker,2.253,-3.545,0,180)
     shot([4.339,-4.228,3.429],[2.179,-1.853,.947],55)
   }
  }
 }
 let previous=-1,time=-1
 return t=>{
   const [start,,cue]=cuts.findLast(c=>c[0]<=t)
   const change=start!==previous
   if(change){
     select(cuts.findIndex(c=>c[0]===start))
     build(cue)
     if(phase.value===1&&k.root.visible&&mist.value===1){mount(dusk);fire.value=1}
     previous=start
   }
   const tick=Math.min(Math.ceil((start+motionEnd)*12),Math.floor(t*12+.0001))
   if(!change&&(!moves.length||tick===time))return false
   time=tick;for(let fn of moves)fn(tick/12-start)
   renderer.render(scene,cam)
   return true
 }
}
