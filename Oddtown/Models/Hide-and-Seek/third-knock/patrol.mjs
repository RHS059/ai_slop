// Camera rays sample a single fixed sky dome in world space. Smoke is stationary.
export function firelight(T){
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthWrite:false,depthTest:false,
   vertexShader:`varying vec3 ray;
   void main(){
     ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
     gl_Position=vec4(position.xy,1.,1.);
   }`,
   fragmentShader:`varying vec3 ray;
   float rnd(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float cloud(vec2 p){
    vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(rnd(b),rnd(b+vec2(1,0)),u.x),mix(rnd(b+vec2(0,1)),rnd(b+1.),u.x),u.y);
   }
   void main(){
    vec3 d=normalize(ray);
    float h=d.z;
    vec2 wind=vec2(2.6*d.x-4.7*d.y+1.45*h,6.1*h+.65*d.x);
    float bank=.52*cloud(wind)+.28*cloud(2.23*wind)+.14*cloud(4.87*wind)+.06*cloud(11.1*wind);
    float haze=h+.083*(bank-.5);
    vec3 night=vec3(.048,.082,.171),slate=vec3(.139,.179,.293),dust=vec3(.375,.255,.337);
    vec3 c=mix(slate,night,smoothstep(.17,.387,haze));
    c=mix(dust,c,smoothstep(.098,.312,haze));
    float v=(haze-.086)/(.134+.016*d.y);
    float warmth=exp(-v*v)*(.59+.41*bank);
    vec3 coal=mix(vec3(.67,.291,.245),vec3(.985,.573,.31),bank);
    c=mix(c,coal,warmth)+vec3(.07,.058,.057)*(bank-.48);
    c=mix(vec3(.149,.195,.293),c,smoothstep(-.19,.035,h));
    float highSmoke=smoothstep(.26,.53,h)*(1.-smoothstep(.52,.85,h))*smoothstep(.22,.77,bank);
    c=mix(c,vec3(.59,.281,.224),.48*highSmoke);
    gl_FragColor=vec4(c,1.);
   }`
 }))
 sky.name='Station / ember haze';sky.frustumCulled=false;sky.renderOrder=-500
 return sky
}
// One distant street, viewed from behind the search party.
export function patrol(T,k,actor,bot,sculpt,coat,hero,ground,mount,walk,moves){
 const {box,cyl,orb}=k
 const worker=actor('parent','grabbed',{yaw:-12,lean:-11,roll:12,pitch:-14,serious:true})
 worker.name='Station / track worker'
 const {head,torso,arms}=worker.castRig
 // Give this adult a distinct silhouette and the reflective coat of the rail crew.
 const jacket=0xffb41c,dark=0x15344d,trim=0xeaffeb
 worker.traverse(o=>{
   if(!o.isMesh)return
   if(/streetwear/.test(o.name)){o.visible=false;return}
   if(!/Torso_|upper arm|forearm/.test(o.name))return
   const a=o.geometry.attributes.pigment
   for(let n=0;n<a.count;n++)a.setXYZ(n,...(a.getX(n)>.9&&a.getY(n)>.5?[.93,1,.91]:[1,.655,.07]))
 })
 head.add(sculpt(()=>{
   orb(0,.368,0,.281,.166,.268,jacket,0,0,0,4)
   cyl(0,.341,.037,.302,.034,jacket,48,.289,0,0,[Math.PI/2,0,0])
   for(const s of [-1,0,1])orb(s*.112,.45,0,.034,.103-.016*Math.abs(s),.209,0xffc531,0,0,0,2)
   box(0,.407,.257,.12,.062,.022,dark)
   box(0,.407,.273,.083,.032,.014,trim)
 },'Hard hat'))
 torso.add(sculpt(()=>{
   box(0,.008,.198,.04,.036,.685,dark,[Math.PI/2,0,0])
   for(const s of [-1,1]){
    box(s*.213,.075,.193,.084,.524,.017,trim)
    box(s*.211,.079,.205,.034,.509,.012,0xffdc48)
   }
   box(0,-.163,.212,.694,.086,.018,trim)
   box(0,-.285,.202,.69,.054,.022,dark)
   box(0,.31,.185,.339,.118,.061,dark)
 },'Reflective work coat'))
 // Drop the free arm, holding the other cuff extended.
 const a=arms.find(a=>a.side==='R')
 const swivel=new T.Group()
 torso.add(swivel);swivel.position.copy(a.sh)
 for(const piece of [a.top,a.low,a.palm]){swivel.add(piece);piece.position.sub(a.sh)}
 swivel.rotation.z=1.066
 worker.castRig.rig.rotation.z=-.517
 const held=arms.find(a=>a.side==='L'),wrist=new T.Group()
 torso.add(wrist);wrist.position.copy(held.sh)
 for(const el of [held.top,held.low,held.palm]){wrist.add(el);el.position.sub(held.sh)}
 wrist.rotation.z=1.16
 worker.updateMatrixWorld(true)
 const foot=new T.Box3()
 for(const s of ['L','R'])foot.union(new T.Box3().setFromObject(worker.castRig.rig.getObjectByName('thigh.'+s),true))
 worker.castRig.base.position.z-=foot.min.z
 const puller=bot('left')
 // Swing the existing escort pose back before the wrist constraint is bound.
 const arm=puller.getObjectByName('UpperArm.L')
 const el=puller.getObjectByName('LowerArm.L')
 arm.rotation.set(1.45213,-.05,-.05,'ZYX')
 el.rotation.set(-.43,.32,0,'ZYX')
 puller.getObjectByName('Hand.L').rotation.set(.29,-.34,.28,'ZYX')
 coat(worker,hero);coat(puller,hero);ground(worker,1);ground(puller,1.38)
 return ()=>{
   const angle=43,heading=angle*Math.PI/180
   const dx=Math.sin(heading),dy=-Math.cos(heading)
   const x=6.06,y=-4.48,d=3.24
   const p=mount(puller,x,y,.025,angle)
   const w=mount(worker,0,0,.025,-98)
   const grip=p.getObjectByName('Digit1.L')
   const cuff=held.target.clone().sub(held.sh)
   cuff.x-=.094
   walk(p,d*dx,d*dy,2.42)
   // Solve against the actual moving fingers, including on direct seeks.
   moves.push(()=>{
    w.position.set(0,0,.025)
    const delta=grip.getWorldPosition(new T.Vector3()).sub(wrist.localToWorld(cuff.clone()))
    w.position.x=delta.x;w.position.y=delta.y
    w.position.z+=delta.z
   })
 }
}
