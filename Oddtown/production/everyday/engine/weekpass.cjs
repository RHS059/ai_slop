module.exports=(T,renderer,studioRenderer)=>{
 const c=renderer,gl=c.getContext(),dyn=new T.Scene(),pl=new T.Scene(),pc=new T.OrthographicCamera(-1,1,1,-1,0,1)
 let prev=null,masked=[],tex,pass,cache=new WeakMap(),materials=new Set(),saves=[],objects=[],dust=[]
 const shadowMat=new T.ShaderMaterial({
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv;void main(){float v=smoothstep(0.,.88,length(2.*vUv-1.));gl_FragColor=vec4(.03,.018,.01,.42*(1.-v));}',
  depthWrite:false,transparent:true,side:T.DoubleSide})
 const shadowGeometry=new T.PlaneGeometry(1.65,1.03)
 function light(m){
  if(cache.has(m))return cache.get(m)
  const u={aMap:{value:m.map||null},tint:{value:m.color||new T.Color(1,1,1)},opacity:{value:m.opacity??1},emit:{value:m.emissive?.clone().multiplyScalar(m.emissiveIntensity??1)||new T.Color(0,0,0)},night:{value:0}}
  const mat=new T.ShaderMaterial({uniforms:u,vertexColors:!!m.vertexColors,transparent:m.transparent,side:m.side,depthWrite:m.depthWrite,depthTest:m.depthTest,
   vertexShader:`varying vec2 t;varying vec3 vCol;varying vec3 n;varying vec3 view;void main(){
    t=uv;vCol=${m.vertexColors?'color.rgb':'vec3(1.)'};n=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);view=-pos.xyz;gl_Position=projectionMatrix*pos;}`,
   fragmentShader:`varying vec2 t;varying vec3 vCol;varying vec3 n;varying vec3 view;uniform vec3 tint,emit;uniform float opacity,night;uniform sampler2D aMap;
  void main(){
   vec4 albedo=vec4(tint*vCol,opacity)${m.map?'*texture2D(aMap,t)':''};if(albedo.a<${Math.max(m.alphaTest||0,.01).toFixed(3)})discard;
   vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
   float K=max(0.,dot(N,vec3(-.525,.565,.635)));
   float F=max(0.,dot(N,vec3(.60,.22,.769)));
   float R=max(0.,dot(N,vec3(.425,.65,-.63)));
   vec3 col=albedo.rgb;
   ${m.isMeshBasicMaterial?'':`vec3 modl=vec3(.44,.448,.485)+.08*N.y+K*vec3(.70,.666,.62)+F*vec3(.21,.235,.27)+R*vec3(.47,.47,.52);
   vec3 spec=vec3(.052)*pow(max(0.,dot(N,normalize(normalize(view)+vec3(-.525,.565,.635)))),18.);
   col=col*modl*mix(vec3(1.),vec3(.77,.81,.96),night)+emit+spec;
   col=max(vec3(0.),col-min(vec3(.032),col*.2));
   col=col*.96-min(max(col-.8,vec3(0.))*.3,vec3(.2));`}
   gl_FragColor=vec4(sqrt(max(vec3(.0),col)),albedo.a);
  }`})
  materials.add(mat);cache.set(m,mat);return mat
 }
 return function draw(s,actors,stage,scene,camera,w,h,viewport,grade,effects){
 const changed=prev!==s;
 if(changed){
  prev=s;dyn.children.length=0;saves=[];objects=[];dust=[]
  for(const m of materials)m.dispose();materials.clear();cache=new WeakMap()
  masked=[]
  function take(obj){masked.push(obj);dyn.children.push(obj)}
  for(const [id,a] of actors){
   if(!s.subjects.find(q=>q.id===id)?.attach)take(a.root)
   if(a.heroLight){const disk=new T.Mesh(shadowGeometry,shadowMat);disk.rotation.x=-Math.PI/2;disk.renderOrder=-1;dyn.children.push(disk);dust.push([disk,a.root])}
  }
  if(stage&&s.stageMotion)for(const x of s.stageMotion){
    let n=stage.getObjectByName(x.name);if(!n)stage.traverse(o=>{if(o.userData?.name===x.name||o.name===x.name.replace(/[^a-zA-Z0-9_-]/g,''))n=o});if(n)take(n)
  }
 }
 // Moving-camera cuts refresh the lit set and its matching depth at each frame.
 // Retain the material cache and actor batches for the whole cut.
 if(changed||s.dynamicCamera){
  const hidden=masked.map(o=>[o,o.visible])
  for(const [o] of hidden)o.visible=false
  c.autoClear=true
  studioRenderer.render(scene,camera,w,h,viewport,grade,effects)
  if(!tex||tex.image.width!==w||tex.image.height!==h){
   if(tex)tex.dispose()
   tex=new T.DataTexture(new Uint8Array(w*h*4),w,h,T.RGBAFormat)
  }
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,tex.image.data)
  tex.needsUpdate=true
  if(!pass){
   pass=new T.ShaderMaterial({uniforms:{bg:{value:tex},depthMap:{value:studioRenderer.target.depthTexture}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 vUv;uniform sampler2D bg;uniform sampler2D depthMap;void main(){gl_FragColor=texture2D(bg,vUv);gl_FragDepth=texture2D(depthMap,vUv).x;}'})
   const quad=new T.Mesh(new T.PlaneGeometry(2,2),pass);quad.frustumCulled=false;pl.add(quad)
  }
  pass.uniforms.bg.value=tex;pass.uniforms.depthMap.value=studioRenderer.target.depthTexture
  for(let [o,old] of hidden)o.visible=old
  if(changed)dyn.traverse(o=>{if(!o.isMesh||o.material===shadowMat)return;objects.push(o)})
 }
 for(let [disk,owner] of dust){owner.getWorldPosition(disk.position);disk.position.y+=.012;disk.scale.copy(owner.scale)}
 for(let obj of objects){const m=obj.material;saves.push(m);obj.material=Array.isArray(m)?m.map(light):light(m)}
 for(let mat of materials)mat.uniforms.night.value=1-Math.min(1,effects.daylight??1)
 c.autoClear=true;c.setRenderTarget(null);c.setScissorTest(false);c.render(pl,pc);c.autoClear=false;c.render(dyn,camera);c.autoClear=true
 for(let i=0;i<objects.length;i++)objects[i].material=saves[i];saves.length=0
 return {draws:c.info.render.calls,triangles:c.info.render.triangles}
 }
}
