// Station Square • a tri-colour beagle. Authored in metres with Z up and local -Y forward.
// Two stance presets share a performance rig. Explicit hand-shaped sections carry the coat
// pattern around the skull, rib cage, haunches, legs, hanging ears and raised tail.
let serial=0
export function pup(T,k,pose='calling'){
 const brace=pose==='braced',id='Beagle '+(++serial)+' / '
 const {orb,curve,rod,ring,hoop,face}=k
 const dog=new T.Group(),head=new T.Group()
 dog.name='Beagle / '+pose;dog.add(head);head.name='Head / '+pose
 const white=0xfff0d5,biscuit=0xf2bf85,copper=0xc95b24,tan=0xf68b31,amber=0xffb348,ear=0x83351f,
      dark=0x4d271f,saddle=0x251f27,ink=0x13131e,red=0xf22038,gold=0xffbe37
 const at=(parent,name,p,build)=>{
  const g=k.part(id+name,p,build);parent.add(g);delete k.props[id+name]
  return g
 }
 const solid=(x,y,z,w,d,h,c,r=0,detail=4,fx=0,sh=0)=>orb(x,y,z,w,d,h,c,fx,r,sh,detail)

 // [x,y,z,radius along X,other radius]. Each tint is a separate shell sector with
 // continuous normals along the boundary. Closed ends and elliptic cross sections.
 function sweep(parent,name,keys,tints,angles,axis='z',segments=56){
   const path=new T.CatmullRomCurve3(keys.map(a=>new T.Vector3(...a.slice(0,3))),false,'catmullrom',.42)
   const size=new T.CatmullRomCurve3(keys.map(a=>new T.Vector3(a[3],a[4],0)),false,'catmullrom',.38)
   const rows=(keys.length-1)*3,verts=[],normals=[],colors=[],indices=[]
   const loc=(u,theta)=>{
      const p=path.getPoint(u),r=size.getPoint(u)
      p.x+=Math.sin(theta)*Math.max(0,r.x)
      if(axis==='z')p.y-=Math.cos(theta)*r.y;else p.z-=Math.cos(theta)*r.y
      return p
   }
   const edges=Array.isArray(angles)?()=>angles:angles
   for(let j=0;j<tints.length;j++){
    const cols=Math.max(3,Math.ceil(segments*Math.max(...keys.map((_,i)=>{const e=edges(i/(keys.length-1));return e[j+1]-e[j]}))/360))
    const index=verts.length/3
    for(let r=0;r<=rows;r++){
      const u=r/rows,marks=edges(u)
      for(let s=0;s<=cols;s++){
       const theta=(marks[j]+(marks[j+1]-marks[j])*s/cols)*Math.PI/180
       const p=loc(u,theta),a=loc(u,theta+.001).sub(loc(u,theta-.001)),b=loc(Math.min(1,u+.0005),theta).sub(loc(Math.max(0,u-.0005),theta))
       const n=a.cross(b).normalize().multiplyScalar(axis==='z'?1:-1)
       const c=tints[j]
       verts.push(...p.toArray());normals.push(...n.toArray());colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255)
       if(r>0&&s>0){
         const i=index+r*(cols+1)+s
         if(axis==='z')indices.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1)
         else indices.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i)
       }
      }
    }
   }
   const geom=new T.BufferGeometry()
   for(const [key,data] of Object.entries({position:verts,normal:normals,pigment:colors}))geom.setAttribute(key,new T.Float32BufferAttribute(data,3))
   geom.setAttribute('fx',new T.BufferAttribute(new Float32Array(verts.length/3*2),2))
   geom.setIndex(indices);geom.computeBoundingSphere()
   const o=new T.Mesh(geom,null);o.layers.enable(2);o.name=name;parent.add(o);return o
 }
 const paws=[],eyes=[]
 const front=brace?-.206:-.175
 const drop=brace?-.046:0
 const chest=front+(.027)
 const neck=front-.009
 // Rib cage. The cream breast narrows into a belly stripe; the black saddle ends before the neck.
 sweep(dog,'Coat / saddle',[
   [0,front-.109,.348+drop,0,0],[0,front-.085,.344+drop,.077,.105],[0,front-.01,.349+drop,.123,.152],
   [0,-.066,.335+drop*.65,.14,.154],[0,.058,.339+drop*.36,.137,.126],
   [0,.16,.324,.132,.13],[0,.25,.304,.126,.123],[0,.308,.301,.078,.088],[0,.327,.301,0,0]
 ],[saddle,copper,white,copper,saddle],u=>{
  const w=22+109*Math.max(0,1-u*2.15),b=Math.min(180,96+238*Math.max(0,.57-u))
  return [-180,-b,-w,w,b,180]
 },'y')
 sweep(dog,'Ruff',[[0,chest,.267+drop,0,0],[0,chest,.324+drop,.112,.118],[0,neck,.42+drop,.103,.104],[0,neck-.011,.493+drop,.088,.089],[0,neck-.01,.519+drop,0,0]],[copper,white,copper],[-180,-92,92,180])
 // Paw pads, metacarpals, hocks and haunches.
 for(const s of [-1,1]){
  for(const hind of [true,false]){
   const place=hind?.183:front,x=s*(hind?.094:.092),offset=brace?(hind?.055:-.082):s*.018
   const px=x*(brace?1.34:1.11),py=place+offset
   const label=(hind?'Hind':'Front')+(s>0?' left':' right')
   const joint=hind?.167:.176+drop*.5
   const leg=sweep(dog,label+' / leg',[
    [px,py,.038,0,0],[px,py,.079,.036,.036],[px,py+.011,.127,.031,.033],
    [x*1.08,hind?place+.048+offset*.55:place+offset*.45,joint,.033,.036],
    [x,place+(hind?.023:.009),joint+.044,.043,.05],
    [x,hind?place-.025:place+.017,joint+.105,.063,.078],
    [x*.92,hind?place+.008:chest,.343+(hind?0:drop),.073,.08],
    [x*.87,hind?place+.028:chest,.396+(hind?0:drop),.055,.055],
    [x*.86,hind?place+.024:chest,.431+(hind?0:drop),0,0]
   ],[copper,white,copper],u=>{const t=Math.min(180,Math.max(0,(.56-u)*988));return [-180,-t,t,180]},'z',40)
   const paw=at(dog,label+' / paw',[px,py-.014,0],()=>{
    solid(0,0,.041,.047,.062,.041,white,-s*.12,3)
    for(let toe=-1;toe<=1;toe++)solid(toe*.027,-.042+Math.abs(toe)*.006,.028,.023,.033,.0278,white,-s*.15,3)
   })
   paws.push({leg,paw,hind,s,p:paw.position.clone(),neutral:leg.geometry.attributes.position.array.slice()})
  }
 }
 const lift=brace?.012:.21
 sweep(dog,'Flag tail / root',[[0,.252,.322,0,0],[0,.277,.326,.034,.035],[.008,.329,.348,.032,.033],[.019,.369,.357+lift*.32,.028,.032],[.033,.399,.357+lift*.55,.026,.033],[.048,.419,.351+lift*.7,.025,.034],[.059,.431,.351+lift*.73,0,0]],[copper,saddle,copper],[-90,95,269,270],'y',32)
 sweep(dog,'Flag tail / white tip',[[.034,.39,.354+lift*.5,0,0],[.043,.408,.353+lift*.62,.026,.035],[.061,.435,.347+lift*.79,.025,.035],[.078,.458,.335+lift,.019,.033],[.09,.477,.307+lift*1.27,.009,.02],[.094,.482,.294+lift*1.37,0,0]],[white],[-180,180],'y',28)
 const collar=at(dog,'Red collar and brass disc',[0,neck,.431+drop],()=>{
    k.cyl(0,0,0,.115,.052,red,48,.112)
    for(const s of [-1,1])ring(0,0,.023*s,.113-s*.0014,.004,s===1?0xff674a:0x961328,0,0,.07)
    for(const s of [-1,1]){
     rod([s*.078,-.084,.002],[s*.082,-.089,.002],.008,gold,18)
     solid(s*.104,.067,0,.008,.008,.018,gold,0,2)
    }
    hoop(0,-.116,-.028,.014,.004,gold)
    face(0,-.13,-.077,.044,.014,0xb1661a)
    face(0,-.139,-.077,.04,.008,gold,36,0,.25)
    hoop(0,-.144,-.077,.037,.0027,0xffe07a)
    solid(0,-.145,-.085,.016,.003,.011,0xab4b1a,0,2)
    for(const s of [-1,0,1])solid(s*.016,-.145,-.064-s*s*.006,.006,.003,.007,0xab4b1a,0,2)
 })
 collar.rotation.x=-.036
 head.position.set(0,neck-.027,.574+drop)
 head.rotation.order='ZXY'
 head.rotation.x=brace?-.205:-.133;head.rotation.y=brace?.015:-.075
 sweep(head,'Skull / tapered blaze',[
   [0,-.023,-.134,0,0],[0,-.014,-.111,.098,.108],[0,0,-.074,.145,.135],[0,.005,-.003,.166,.149],
   [0,.006,.056,.162,.146],[0,.011,.112,.148,.138],[0,.015,.157,.113,.11],[0,.016,.18,.063,.067],[0,.018,.188,0,0]
 ],[copper,white,copper],u=>{
   const b=6+Math.max(0,(.39-u)*223)+Math.max(0,(.092-u)*300)
   return [-180,-b,b,180]
 })
 for(const s of [-1,1]){
   const fan=brace?.052:.018
   sweep(head,'Drop ear '+s,[
   [s*(.16+fan),-.003,-.124,0,0],[s*(.165+fan),-.008,-.114,.027,.045],[s*(.178+fan),-.003,-.08,.037,.072],
   [s*(.188+fan*.75),.001,-.03,.034,.084],[s*(.196+fan*.5),.006,.05,.032,.081],
   [s*.177,.014,.113,.041,.079],[s*.147,.017,.137,.038,.06],[s*.12,.018,.145,0,0]
   ],[dark,ear,dark],s>0?[-180,-8,144,180]:[-180,-144,8,180],'z',48)
 }
 for(const s of [-1,1]){
   let eye=at(head,'Eye '+s,[0,0,0],()=>{
     solid(s*.073,-.117,.039,.049,.026,.059,dark,[.123,0,s*.385])
     solid(s*.072,-.126,.04,.045,.027,.054,0xfff3df,[.123,0,s*.385])
     solid(s*.068,-.143,.044,.036,.021,.044,0x6b311e,[.123,0,s*.385])
     solid(s*.067,-.15,.048,.031,.018,.038,ink,[.1,0,s*.34],4,1)
     solid(s*.065-.008,-.167,.063,.009,.005,.011,0xfffbee,0,3,1)
     solid(s*.065+.009,-.166,.038,.004,.003,.004,0xfffbee,0,2,1)
   })
   eyes.push(eye)
 }
 const jaw=at(head,'Jaw',[0,0,0],()=>{
   // Lower jaw, tongue, palate and milk teeth.
   solid(0,-.166,-.102,.094,.086,.05,white,[.33,0,0])
   solid(0,-.177,-.079,.092,.084,.055,0x31101d,[.29,0,0])
   solid(0,-.226,-.098,.063,.032,.037,0x8e2436,[.45,0,0])
   solid(0,brace?-.237:-.244,-.109,brace?.038:.052,brace?.022:.034,.019,0xf44e69,[.2,0,0])
   if(!brace)curve([[0,-.246,-.09],[0,-.255,-.092],[0,-.271,-.1]],.0027,0xae2441,8,.001)
 })
 const faceGroup=at(head,'Eyes and muzzle',[0,0,0],()=>{
   for(const s of [-1,1]){
     solid(s*.089,-.113,.093,.049,.021,.033,amber,[.208,brace?-s*.43:s*.21,s*.462])
     solid(s*.108,-.096,-.029,.069,.042,.044,tan,[0,.28*s,.628*s])
     const tilt=brace?-.019:.009
     curve([[s*.036,-.153,.105+tilt],[s*.077,-.143,.113],[s*.11,-.121,.108-tilt*.5]],brace?.0095:.0066,0x492225,13,.003)
   }
   for(const s of [-1,1]){
     rod([s*.071,-.223,-.055],[s*.068,-.223,-.084],.011,0xfffaf0,16,.002)
     solid(s*.044,-.189,-.023,.083,.078,.054,white,[.149,-.113*s,.323*s])
     for(const [x,y,z] of [[.063,-.262,-.024],[.083,-.256,-.026],[.076,-.259,-.04]])solid(s*x,y,z,.0045,.004,.0045,0x97573a,0,2)
   }
   solid(0,-.189,.012,.063,.062,.047,white,[.532,0,0])
   solid(0,-.253,.012,.057,.032,.036,ink,0,5,0,.12)
   for(const s of [-1,1])solid(s*.027,-.28,.008,.013,.0055,.009,0x060714,[.17,.32*s,.28*s],3,1)
   solid(-.008,-.277,.032,.021,.0035,.005,0x716072,[.58,0,0],2)
   curve([[0,-.278,-.009],[0,-.266,-.028],[0,-.261,-.044]],.003,dark,8,.002)
 })
 const base=faceGroup.children[0].material
 const mat=new T.ShaderMaterial({uniforms:k.uni,side:T.DoubleSide,vertexShader:base.vertexShader,
    fragmentShader:base.fragmentShader.replace('float fog=1.-exp(', 'if(pattern==1.){c=mix(c,paint,.93);if(night>.5&&paint.r>.78)c*=.79;}else{c+=paint*(.066+.105*sundown+.111*night)*(.8+.2*n.z)+.114*rim*vec3(.48,.52,.92);c*=1.-.175*sundown*smoothstep(.67,.91,paint.g);}float fog=1.-exp(')})
 dog.traverse(o=>{if(o.isMesh)o.material=mat})
 dog.updateMatrixWorld(true)
 dog.userData.eyes=head.localToWorld(new T.Vector3(0,-.145,.044)).toArray()
 dog.userData.pose=pose
 const pivot=(parent,list,x,y,z)=>{
   const g=new T.Group();parent.add(g);g.position.set(x,y,z)
   for(const o of list){g.add(o);o.position.sub(g.position)}
   return g
 }
 const ears=[-1,1].map(s=>pivot(head,[head.getObjectByName('Drop ear '+s)],s*.135,.016,.107))
 const tail=pivot(dog,[dog.getObjectByName('Flag tail / root'),dog.getObjectByName('Flag tail / white tip')],0,.252,.322)
 const mouth=pivot(head,[jaw],0,-.115,-.062)
 const coat=dog.getObjectByName('Coat / saddle')
 const breast=dog.getObjectByName('Ruff')
 const home=head.position.clone(),tag=collar.position.clone()
 const step=(x,a,b)=>{let u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
 const bell=(x,w)=>Math.exp(-((x/w)**2))
 const {sin,cos,PI}=Math
 dog.act=(key,t,abs)=>{
   const active=!!key,run=key===33,guard=key===36,wait=false
   const escape=guard||key===16||key===17
   if(key===16)t+=5
   if(key===17)t+=7.5
   const pivot=escape?step(t,1.39,2.02):0
   const gallop=escape?step(t,1.64,2.14):0
   const lead=escape?step(t,1.27,1.67)-pivot:0
   const check=escape?step(t,6.01,6.49)-step(t,6.89,7.28):0
   const cycle=(t-1.58)*3.29
   const flight=.5-.5*cos(2*PI*(cycle-.38))
   const heave=.081*flight*gallop+.066*sin(PI*pivot)
   dog.position.z+=heave
   const start=run?.85:0, freq=run?2.65:1.44
   const strikes=run?[34.6,35.25]:guard?[68.21,68.73]:[]
   const bark=(offset,width)=>strikes.reduce((v,b)=>v+bell(abs-b-offset,width),0)
   const pulse=bark(.049,.09),coil=bark(-.111,.10),land=bark(.195,.091),pant=active?(.5+sin(abs*11)*.4):0
   const speed=run?1-step(t,.46,.825):gallop
   const phase=escape?cycle*PI:t*PI*5.2
   const advance=run?Math.max(0,.806-t):0
   const path=x=>Math.max(0,.806-x)**2*.37+Math.max(0,.806-x)*.57
   if(run)dog.translateY(path(t)*dog.scale.x)
   const sway=active?sin(t*freq)*.012+speed*.022*cos(phase):0
   const breath=active?.005*sin(t*6.6)+.016*speed*sin(phase*2):0
   const bow=.032*pulse-.024*coil-.016*land+breath-(guard?.018*step(t,.1,.55):0)
   coat.rotation.x=-bow*1.82;coat.position.set(sway*.4,0,bow*.42)
   breast.position.set(sway,0,bow)
   const attend=run?step(t,2.11,2.71)-step(t,3.31,3.76):0
   const tilt=run?step(t,3.77,4.07)-step(t,5.31,5.83):0
   const listen=wait?step(t,.21,.63):0
   head.position.copy(home);head.position.x+=sway;head.position.z+=bow;head.position.y+=-.018*pulse+.015*coil
   head.rotation.set((brace?-.205:-.133)+.13*coil-.184*pulse+.087*land-.139*listen-.095*tilt+(active?.043*sin(5*t)+speed*.13*cos(2*phase):0),
     (brace?.015:-.075)+.409*tilt-.108*attend+(active?.039*cos(3*t):0),
     (active?.056*sin(t*3.3):0)+.38*attend-.095*tilt-1.05*listen+.94*lead-.74*check+.081*gallop*sin(6*t),'ZXY')
   collar.position.copy(tag);collar.position.z+=bow;collar.position.x+=sway;collar.rotation.x=-.036+bow*2
   const wag=run?(.79-.65*tilt):escape?.17+.093*gallop:0
   tail.rotation.z=wag*(.71*sin(abs*13.1)+.18*cos(abs*23))
   tail.rotation.x=wag*.19*cos(abs*9.4)-.398*listen-.46*gallop-.22*lead
   mouth.rotation.x=active?-.216+.204*pant+.348*pulse-.066*coil-.078*tilt-.073*listen:0
   const blink=active?Math.max(bell(t-(run?2.36:1.17),.059),bell(t-5.59,.06),.69*bark(.08,.077)):0
   eyes.forEach((o,i)=>{o.scale.z=1-.953*blink;o.position.z=.04*(1-o.scale.z);o.position.x=-.005*listen+.005*attend})
   ears.forEach((o,i)=>{let n=i?1:-1;o.rotation.y=n*(.36*bark(.124,.125)+.32*speed*(1+sin(phase*2-.74))-.058*coil+.12*tilt)
      o.rotation.x=.35*land-.42*pulse+.16*speed*cos(phase)-.27*listen+(active?.044*sin(9*t+i):0)})
   for(const a of paws){
     const {paw,leg,p,neutral,hind,s}=a
     const offset=((s===1)!==hind)?.5:0
     const period=.385, swing=((t/period+offset+.25)%1)-.25
     const foot=t-swing*period
     const ds=step(swing,.25,.75)
     let dy=run?path(foot)*(1-ds)+path(foot+period)*ds-path(t):0
     let dz=run?.086*sin(ds*PI)*step(.9-foot,0,.31):0
     if(escape){
       // A rotary gallop. Two offset fore strikes and two offset hind strikes
       // travel through stance at road speed before recovering under the chest.
       const c=(cycle+(hind?.52:.02)+(s<0?.117:0)+9)%1
       const stance=.264,u=step(c,stance,1)
       const reach=.96*(c-.132-u)
       dy=reach*gallop+sin(PI*pivot)*s*.109
       dz=(.141*sin(PI*u)-heave/1.14)*gallop+.063*sin(PI*pivot)*(1+s*sin(4*PI*pivot))
     }
     paw.position.copy(p);paw.position.y+=dy;paw.position.z+=dz;paw.rotation.x=dz*2.6
     const v=leg.geometry.attributes.position
     for(let j=0;j<neutral.length;j+=3){
       const f=step(neutral[j+2],.068,.39),z=hind?breath*.24:bow
       v.array[j]=neutral[j]+sway*f*.66;v.array[j+1]=neutral[j+1]+dy*(1-f)
       v.array[j+2]=neutral[j+2]+dz*(1-f)+z*f
     }
     v.needsUpdate=true
   }
 }
 return dog
}
