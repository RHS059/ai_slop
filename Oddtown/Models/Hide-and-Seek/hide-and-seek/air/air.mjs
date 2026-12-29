import {finishEggmobile} from './eggmobile.mjs?v=47'
// E04 command skiff in its original paint, carrying the Station Square R396 rig.
// Scene units are metres. Face -Y, up +Z. The origin is the centre of the hull.
// read() supplies decompressed ArrayBuffers, just like the Studio world loader.
export async function commander(T,k,read,{originalFace=false}={}){
 const v=(...xyz)=>new T.Vector3(...xyz)
 const group=(parent,name,at=[0,0,0])=>{const g=new T.Group();g.name=name;g.position.set(...at);parent?.add(g);return g}
 const root=group(null,'Eggmobile / invasion')
 const craft=group(root,'V / command skiff',[0,0,-.87])
 const [hull,egg]=await Promise.all([read('air/mobile.bin'),read('cast/egg.bin')])
 const source=Object.values(k.props).find(g=>g.children.some(o=>o.isMesh&&o.material.uniforms===k.uni))?.children.find(o=>o.isMesh&&o.material.uniforms===k.uni)
 if(!source)throw Error('Station Square surface shader required')
 function shade(name,tweak){
  const mat=source.material.clone();mat.name=name;mat.uniforms=k.uni
  mat.fragmentShader=mat.fragmentShader.replace('float fog=',tweak+'\nfloat fog=')
  return mat
 }
 const finish=shade('E04 / flight deck enamel',`
   float deck=pow(max(dot(n,normalize(v+vec3(-.43,-.61,.75))),0.),24.);
   c=mix(c,paint*.95,.19+.16*night)+paint*.037+vec3(.084,.119,.157)*(rim+.44*deck);
   if(paint.b>.76&&paint.g>.74&&paint.r<.67)c=mix(c,paint,.81);
 `)
 const satin=shade('R396 / spotlight',`
   float spot=max(dot(n,normalize(vec3(-.36,-.87,.43))),0.);
   c=mix(c,paint,.22+.26*night)+paint*(.061+.062*spot)+vec3(.083,.095,.17)*rim;
 `)
 const lenses=shade('R396 / optics',`
   c=vec3(.018,.116,.342)+paint*(.34+.71*clamp(1.-n.z,0.,1.))+.61*pow(max(dot(n,normalize(vec3(-.14,-1.,.12))),0.),90.);
 `)
 const emit=shade('E04 / ion',`c=paint*(1.08+clamp(-n.z*.55,0.,.41));`)
 function add(parent,geo,name,mat,hex){
   const count=geo.attributes.position.count
   if(hex!==undefined){
    const rgb=[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255],p=new Float32Array(count*3)
    for(let i=0;i<count;i++)p.set(rgb,i*3)
    geo.setAttribute('pigment',new T.BufferAttribute(p,3))
   }
   geo.setAttribute('fx',new T.BufferAttribute(new Uint8Array(count*2),2))
   const mesh=new T.Mesh(geo,mat);mesh.layers.enable(2);mesh.name=name;parent.add(mesh);return mesh
 }
 function packed(data,visit){
   const n=new DataView(data).getUint32(0,true)
   const h=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)))
   for(const [[name,i,m],V,F,at] of h){
     if(data===egg&&(i>189||i>=76&&i<151))continue
     const geo=new T.BufferGeometry(),o=4+n+at
     geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(data,o,3*V),x=>x/6500),3))
     geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(data,o+V*6,V*3),3,true))
     geo.setAttribute('pigment',new T.BufferAttribute(new Uint8Array(data,o+V*9,V*3),3,true))
     geo.setIndex(new T.BufferAttribute(new Uint32Array(data,o+V*12,F),1))
     visit(geo,name,i,m)
   }
 }
 packed(hull,(g,name)=>add(craft,g,name,finish))
 finishEggmobile(T,craft)
 // R396's head pivots from the base of the collar. No transform is applied to the rig file.
 const pilot=group(craft,'Eggman R396 / command pose',[0,.018,.008])
 pilot.scale.setScalar(.64)
 const jacket=group(pilot,'Coat');jacket.rotation.z=-.21
 const neck=group(jacket,'Look down the street',[0,-.223,3.6])
 neck.rotation.set(.294,.035,-.148,'ZYX')
 const head=group(neck,'Expression / order',[0,.14,-3.43])
 packed(egg,(geo,name,i,m)=>{
   // Leave every facial part at its packed coordinates for the default smile.
   if(!originalFace&&i>=151&&i<=157){
     const p=geo.getAttribute('position')
     for(let j=0;j<p.count;j++){
       const x=p.getX(j),y=p.getY(j),z=p.getZ(j),w=Math.abs(x)
       if(i===151||i===153)p.setZ(j,z-.008+(w-.116)*.38)
       if(i===152||i===154)p.setZ(j,z+.066*w)
       if(i===155){
         const a=T.MathUtils.clamp((-y-.34)/.16,0,1)*T.MathUtils.clamp((3.65-z)/.15,0,1)
         p.setZ(j,z-.067*a*(1-Math.min(1,(w/.36)**3)))
       }
       if(i===156)p.setZ(j,z+.034-.086*Math.min(1,(w/.35)**2))
       if(i===157)p.setZ(j,z-.043)
     }
   }
   add(i>=151?head:jacket,geo,'R396 • '+name,(i===170||i===183)?lenses:satin)
 })
 // Circular sections with individually specified radii let the arm taper into a cuff.
 function stroke(parent,name,points,radii,color,mat=satin,sections=26,sub=12){
   const path=new T.CatmullRomCurve3(points.map(p=>v(...p))),geo=new T.BufferGeometry()
   const pos=[],indices=[];let nx
   for(let j=0;j<=sections;j++){
     const t=j/sections,u=t*(points.length-1),a=Math.min(points.length-2,Math.floor(u))
     const p=path.getPoint(t),dir=path.getTangent(t),r=T.MathUtils.lerp(radii[a],radii[a+1],u-a)
     if(!nx)nx=Math.abs(dir.y)<.95?v(0,-1,0):v(0,0,1)
     nx.projectOnPlane(dir).normalize()
     const ny=v().crossVectors(dir,nx).normalize()
     for(let k=0;k<sub;k++){
       const theta=k*2*Math.PI/sub
       const w=p.clone().addScaledVector(nx,r*Math.cos(theta)).addScaledVector(ny,r*Math.sin(theta))
       pos.push(...w.toArray())
       if(j>0){
        let i=(j-1)*sub+k,n=(j-1)*sub+(k+1)%sub
        indices.push(i,n,n+sub,i,n+sub,i+sub)
       }
     }
   }
   for(let i=1;i<sub-1;i++){const n=sections*sub;indices.push(0,i+1,i,n,n+i,n+i+1)}
   geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals()
   return add(parent,geo,name,mat,color)
 }
 const red=0xe80f19,ivory=0xfff8ec,gold=0xffb127
 function ball(parent,name,at,rules,color,r=[0,0,0],mat=satin){
  const g=new T.SphereGeometry(1,24,18);g.scale(...rules)
  const m=add(parent,g,name,mat,color);m.position.set(...at);m.rotation.set(...r);return m
 }
 function cuff(parent,wrist,axis){
   const t=group(parent,'Flight gauntlet',wrist)
   t.quaternion.setFromUnitVectors(v(0,0,1),v(...axis).normalize())
   const step=(name,profile,color)=>{
    const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40).rotateX(Math.PI/2)
    return add(t,g,name,satin,color)
   }
   step('Folded gold cuff',[[.123,-.38],[.26,-.38],[.283,-.368],[.293,-.345],[.26,-.081],[.241,-.065],[.132,-.065],[.123,-.38]],gold)
   step('Gold piping',[[.273,-.355],[.281,-.355],[.284,-.329],[.271,-.329]],0xffd464)
   step('Inner liner',[[.15,-.098],[.217,-.098],[.214,-.056],[.2,-.049],[.155,-.049]],0xae601b)
   step('Glove hem',[[.12,-.087],[.171,-.085],[.197,-.06],[.199,-.015],[.175,.028],[.153,.05],[.12,.05],[.12,-.087]],ivory)
   return t
 }
 const collar=group(jacket,'High collar',[0,-.145,3.43])
 add(collar,new T.LatheGeometry([[.195,-.117],[.366,-.117],[.356,.17],[.34,.232],[.306,.243],[.27,.223],[.236,-.08]].map(a=>new T.Vector2(...a)),56).rotateX(Math.PI/2),'Crimson band',satin,0xc31622)
 const piping=add(collar,new T.TorusGeometry(.342,.013,9,60),'Neck trim',satin,0xffcc49)
 piping.position.z=.226
 const right=group(pilot,'Right arm / direction')
 const line=[[-.49,.02,3.19],[-.78,-.045,3.17],[-1.18,-.232,3.134],[-1.49,-.398,3.066],[-1.82,-.516,2.993],[-2.17,-.64,2.921],[-2.39,-.72,2.867]]
 stroke(right,'Scarlet sleeve',line,[.225,.204,.16,.158,.157,.144,.141],red,satin,44,26)
 stroke(right,'Sleeve piping',line.map(([x,y,z],i)=>[x+.045,y-[.213,.182,.145,.145,.144,.13,.13][i],z+.026]),Array(7).fill(.023),ivory)
 cuff(right,line.at(-1),[-.93,-.34,-.207])
 const glove=group(right,'Direction / glove',line.at(-1))
 glove.rotation.set(-.15,-.238,.31,'ZYX')
 ball(glove,'Palm',[-.143,0,0],[.265,.164,.185],ivory)
 stroke(glove,'Index',[[-.23,-.048,.106],[-.396,-.073,.141],[-.582,-.075,.148],[-.77,-.064,.146],[-.855,-.048,.13],[-.875,-.045,.118]],[.091,.078,.066,.059,.045,.004],ivory,satin,32,18)
 for(let j=0;j<3;j++){
   const z=.024-j*.084,x=-.421+j*.037
   stroke(glove,['Middle','Ring','Little'][j],[[-.198,.024,z],[x+.061,-.014,z],[x,-.07,z-.02],[x+.012,-.152,z-.026],[x+.11,-.173,z-.008]],[.084,.082,.071,.069,.03],ivory,satin,22,16)
 }
 stroke(glove,'Thumb',[[-.047,.068,.016],[-.164,.13,.015],[-.282,.131,.032],[-.364,.087,.052],[-.38,.038,.075]],[.103,.107,.102,.082,.04],ivory)
 // Opposite hand wraps the starboard grip of the E04 yoke.
 const left=group(pilot,'Left arm / steering')
 const path=[[.50,-.125,3.22],[.786,-.09,3.138],[1.013,-.019,2.935],[1.095,-.089,2.637],[1.021,-.298,2.541],[.704,-.631,2.463]]
 stroke(left,'Scarlet sleeve',path,[.227,.199,.173,.146,.157,.151],red,satin,38,24)
 stroke(left,'Sleeve piping',path.map(([x,y,z],i)=>[x+.037,y-[.218,.192,.166,.138,.144,.146][i],z]),Array(6).fill(.023),ivory)
 cuff(left,path.at(-1),[-.721,-.663,-.16])
 const grip=group(left,'Left glove')
 ball(grip,'Palm',[.55,-.724,2.417],[.181,.128,.202],ivory,[.11,.33,-.36])
 for(let j=0;j<4;j++){
   const z=2.553-j*.089
   stroke(grip,'Finger '+j,[[.58,-.755,z],[.493,-.826,z+.008],[.366,-.78,z],[.329,-.691,z-.025],[.369,-.63,z-.04]],[.062,.059,.056,.052,.018],ivory, satin,16)
 }
 stroke(grip,'Thumb',[[.559,-.639,2.41],[.48,-.58,2.523],[.403,-.595,2.572],[.369,-.65,2.584]],[.089,.08,.073,.019],ivory)
 // A fixed thrust plume under each vector jet, matching the E04 crosswind shot.
 for(const s of [-1,1]){
   const jet=group(craft,'Ion stream '+s,[s*.91,.106,.30])
   const plasma=stroke(jet,'Ion plume',[[0,0,0],[0,0,-.14],[0,0,-.36],[0,0,-.65],[0,0,-.76]],[.186,.169,.106,.053,.002],0x34beff,emit,36,32)
   let c=plasma.geometry.attributes.pigment,p=plasma.geometry.attributes.position
   for(let i=0;i<c.count;i++){
     const d=-p.getZ(i)/.76
     c.setXYZ(i,.018+.60*(1-d)**3,.41+.52*(1-d),1)
   }
 }
 craft.scale.setScalar(1.038)
 root.updateMatrixWorld(true)
 return root
}

// The hovercraft, pilot, sleeves and glove are separate meshes. Always
// sample from their rest pose, including on a backwards scrub across the cut.
const flight=new WeakMap()
function ease(x,a,b){
 const f=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return f*f*(3-2*f)
}
function bindPilot(T,g){
 const bind=[],skin=[],head=[],parts={}
 g.traverse(o=>{
   if(o===g)return
   bind.push([o,o.position.clone(),o.rotation.clone(),o.scale.clone()])
   parts[o.name]=o
   if(o.name==='Scarlet sleeve'||o.name==='Sleeve piping'){
     if(o.parent.name==='Right arm / direction'){
       const p=o.geometry.attributes.position,n=o.geometry.attributes.normal
       skin.push({p,n,rest:p.array.slice(),normal:n.array.slice()})
     }
   }
   if(/^R396 • 15[567]:/.test(o.name)){
     const p=o.geometry.attributes.position
     head.push({p,rest:p.array.slice(),piece:Number(o.name.slice(7,10))})
   }
 })
 const cuff=parts['Right arm / direction'].getObjectByName('Flight gauntlet')
 const optics=parts['R396 • 170:6']?.material
 if(optics){
   // Separate lens uniforms so a specular glint never changes the
   // appearance of another actor using this world's lighting.
   optics.uniforms={...optics.uniforms,uFlash:{value:0},uSweep:{value:0}}
   optics.fragmentShader='uniform float uFlash;\nuniform float uSweep;\n'+optics.fragmentShader.replace('float fog=',`
     c+=vec3(.34,.68,.95)*uFlash*(.24+.71*pow(max(0.,1.-abs(n.x+n.z*.37-uSweep)),17.));
     float fog=`)
   optics.needsUpdate=true
 }
 const data={parts,bind,skin,head,cuff,optics}
 flight.set(g,data)
 return data
}
export function moveAir(T,g,key,t,d,abs){
 const {parts:P,bind,skin,head,cuff,optics}=flight.get(g)||bindPilot(T,g)
 for(const [o,p,r,s] of bind){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s)}
 if(!key){
   for(const {p,rest,n,normal} of skin){p.array.set(rest);p.needsUpdate=true;n.array.set(normal);n.needsUpdate=true}
   for(const {p,rest} of head){p.array.set(rest);p.needsUpdate=true}
   if(optics)optics.uniforms.uFlash.value=0
   return
 }
 const u=abs-74, {sin,cos,exp}=Math
 const vec=(...a)=>new T.Vector3(...a)
 const s=(a,b)=>ease(u,a,b),beat=(a,b,c)=>s(a,b)-s(b,c)
 const lead=s(.19,.874),pull=beat(.4,1.04,1.31)
 const point=s(1.06,1.56),hit=beat(1.27,1.524,1.88)
 const flick=beat(2.19,2.491,2.617),jab=beat(2.49,2.644,2.978)
 const settle=s(2.83,3.57),gust=sin(4.51*u-.76)
 const craft=P['V / command skiff']
 craft.position.x+=.177*(1-s(-.38,1.22))-.065*hit+.039*sin(2.95*u)
 craft.position.y+=.29*(1-s(-.9,1.39))-.064*sin(2.672*u)
 craft.position.z+=.136*gust+.042*cos(2.71*u)-.046*hit
 craft.rotation.set(.024*cos(4.52*u+.38)+.021*hit,-.039*sin(3.64*u)+.045*hit+.019*jab,.161*(1-lead)-.045*hit+.032*sin(3.02*u),'ZYX')
 for(const sign of [-1,1]){
   const jet=P['Ion stream '+sign]
   jet.scale.z=1+.136*cos(4.51*u-.28)+.085*sin(37.7*u+sign)+.055*sin(21.88*u)+.19*hit
   jet.rotation.x=.11*sin(4.3*u+.4)
   jet.rotation.y=.088*sin(3.64*u+.7)
 }
 // Head leads the order. Counter-pitch keeps the target in sight while
 // the skiff's suspension responds to the shift in weight.
 const neck=P['Look down the street'],coat=P.Coat
 coat.rotation.z+=.149*(1-point)+.041*pull-.046*hit-.018*jab
 coat.rotation.x+=.029*sin(3*u)-.059*pull+.046*hit-.017*flick+.015*jab
 neck.rotation.z+=.319*(1-lead)-.168*lead+.079*s(1.46,1.98)+.062*settle
 neck.rotation.x+=.063*(1-lead)-.176*pull+.108*hit-.063*beat(1.86,2.37,2.63)+.062*jab-.041*settle-.56*craft.rotation.x
 neck.rotation.y+=.112*pull-.06*hit-.058*beat(2,2.35,2.77)+.031*sin(5.07*u)
 const snarl=beat(.67,1.51,1.96)+.76*beat(2.04,2.593,3.14)
 const lift=.096*snarl+.048*pull+.046*jab+.028*sin(8*u)
 function pivot(o,base,q){
   o.position.sub(base).applyQuaternion(q).add(base)
   o.quaternion.premultiply(q)
 }
 const turn=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'ZYX'))
 for(const sign of [-1,1]){
   const trim=lift+.014*sin(21.8*u+sign)+.021*sin(11.43*u-1.6*sign)
   pivot(P[sign===-1?'R396 • 152:0':'R396 • 154:0'],vec(.083*sign,-.69,3.67),turn(0,-sign*trim,sign*.026*gust))
   pivot(P[sign===-1?'R396 • 151:0':'R396 • 153:0'],vec(.047*sign,-.65,3.702),turn(.04*hit,-sign*.13*snarl,.038*sign*gust))
 }
 // Lower lip, mouth cavity, teeth and tongue share a jaw hinge weight.
 // Pull the corners back on the final, silent command.
 for(const {p,rest,piece} of head){
   for(let i=0;i<rest.length;i+=3){
     const x=rest[i],y=rest[i+1],z=rest[i+2]
     const front=ease(-y,.291,.544)*(1-ease(z,3.605,3.719))
     const corner=ease(Math.abs(x),.06,.34)*(1-ease(Math.abs(x),.34,.438))
     const jaw=(1-ease(z,3.346,3.574))*(piece===156?.21:1)
     const close=.021*(1-snarl),open=.049*snarl+.018*hit
     p.array[i]=x+x*.052*corner*snarl*front
     p.array[i+1]=y+.013*front*corner*snarl
     p.array[i+2]=z+front*(jaw*(close-open)+.035*corner*snarl)
   }
   p.needsUpdate=true
 }
 if(optics){
   optics.uniforms.uSweep.value=-.91+1.8*s(.31,1.1)-1.8*s(2.2,2.88)
   optics.uniforms.uFlash.value=.85*beat(.33,.7,1.01)+.71*beat(2.17,2.485,2.811)
 }
 // The shoulder is free to lead the elbow. Blend the two rigid sections
 // along the existing sleeve and trim without opening a gap at the joint.
 const arm=P['Right arm / direction'],glove=P['Direction / glove']
 const closed=1-point
 pivot(arm,vec(-.49,.02,3.19),turn(-.061*closed,-.186*closed+.131*pull-.051*hit+.043*flick-.024*jab+.017*gust,-.173*closed-.091*pull+.08*hit+.037*jab))
 const elbow=vec(-1.49,-.398,3.066)
 const elbowQ=turn(.26*closed,.72*closed+.217*pull-.039*hit+.098*flick-.046*jab+.015*sin(6*u),1.09*closed+.238*pull+.031*hit-.055*settle)
 const v=vec()
 for(const {p,n,rest,normal} of skin){
   for(let i=0;i<rest.length;i+=3){
     const weight=ease(-rest[i],1.237,1.737)
     v.fromArray(rest,i).sub(elbow).applyQuaternion(elbowQ).add(elbow)
     p.array[i]=rest[i]+weight*(v.x-rest[i])
     p.array[i+1]=rest[i+1]+weight*(v.y-rest[i+1])
     p.array[i+2]=rest[i+2]+weight*(v.z-rest[i+2])
     v.fromArray(normal,i).applyQuaternion(elbowQ).normalize().multiplyScalar(n.normalized?127:1)
     n.array[i]=normal[i]+weight*(v.x-normal[i])
     n.array[i+1]=normal[i+1]+weight*(v.y-normal[i+1])
     n.array[i+2]=normal[i+2]+weight*(v.z-normal[i+2])
   }
   p.needsUpdate=n.needsUpdate=true
 }
 pivot(cuff,elbow,elbowQ)
 glove.rotation.x+=-.185*closed-.122*hit+.073*flick
 glove.rotation.y+=.419*closed+.113*pull-.102*hit+.112*flick-.08*jab
 glove.rotation.z+=.182*closed+.08*pull-.031*hit
 pivot(glove,elbow,elbowQ)
 const curve=1-s(.97,1.4)
 pivot(P.Index,vec(-.23,-.048,.106),turn(0,-.481*curve-.133*flick+.064*jab,.755*curve+.099*flick))
 for(const [j,digit] of ['Middle','Ring','Little'].entries()){
   pivot(P[digit],vec(-.198,.024,.024-j*.084),turn(.03*hit,-.056*closed,.14*snarl-.144*closed))
 }
 pivot(glove.getObjectByName('Thumb'),vec(-.047,.068,.016),turn(.073*snarl,.083*hit,-.279*closed))
 // A small squeeze around the yoke, with a fixed palm contact.
 for(let i=0;i<4;i++)pivot(P['Finger '+i],vec(.58,-.755,2.553-i*.089),turn(0,0,.082*(hit+jab)-.039*pull))
}
