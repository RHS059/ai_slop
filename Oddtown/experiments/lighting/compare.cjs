// Oddtown lighting comparison. Run from a disposable working copy of the Town project.
// Pin both inputs and write the two variants only to a new experiment directory.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');

function readEngine(name, expected) {
  const text = fs.readFileSync(path.join('engine', name), 'utf8').replaceAll('\r\n','\n');
  const actual = createHash('sha256').update(text).digest('hex');
  if (actual !== expected) throw Error('Unexpected engine revision for ' + name);
  return text;
}

function patch(source, edits) {
  const lines = source.split(/(?<=\n)/);
  for (const [index, count, next] of edits.slice().reverse()) lines.splice(index, count, next);
  return lines.join('');
}

const base = readEngine('weekpass.cjs', '3bf87cda3637e37d3cbea991e514737fe32079dbf6f26fb3bb762529694874ec');
const runner = readEngine('weekly.cjs', '31e77564a8cdcfbf00320d0f270af7b3c66a1ac22ae2ad9fe217d8094c274b26');

// Actor depth pass, shadow lookup and studio lighting. Edit indices are zero-based.
const lit = patch(base, [
  [3, 0, ` const dim=384;
 const buffer=new T.WebGLRenderTarget(dim,dim,{depthTexture:new T.DepthTexture(dim,dim,T.UnsignedIntType)});
 buffer.depthTexture.compareFunction=T.LessEqualCompare;
 buffer.depthTexture.magFilter=T.LinearFilter;
 buffer.depthTexture.minFilter=T.LinearFilter;
 const keyCam=new T.OrthographicCamera(-3,3,3,-3,.1,16);
 const mapUniforms={depthLight:{value:buffer.depthTexture}, vpLight:{value:new T.Matrix4()},invVP:{value:new T.Matrix4()}};
 const matte=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
 const visibility=\`
 uniform highp sampler2DShadow depthLight;
 uniform mat4 vpLight;
 float shadow(vec3 world,float normalBias){
  vec4 p=vpLight*vec4(world,1.);
  vec3 ndc=(p.xyz/p.w)*.5+.5;
  if(any(lessThan(ndc,vec3(.005)))||any(greaterThan(ndc,vec3(.995))))return 0.;
  return 1.-texture(depthLight,vec3(ndc.xy,ndc.z-normalBias));
 }\`;
`],
  [5, 1, `  fragmentShader:'varying vec2 vUv;void main(){float v=smoothstep(0.,.88,length(2.*vUv-1.));gl_FragColor=vec4(.012,.02,.042,.68*(1.-v));}',
`],
  [7, 1, ` const shadowGeometry=new T.PlaneGeometry(1.87,1.23)
`],
  [10, 1, `  const u={...mapUniforms,aMap:{value:m.map||null},tint:{value:m.color||new T.Color(1,1,1)},opacity:{value:m.opacity??1},emit:{value:m.emissive?.clone().multiplyScalar(m.emissiveIntensity??1)||new T.Color(0,0,0)},night:{value:0}}
`],
  [12, 3, `   vertexShader:\`varying vec3 world;varying vec2 t;varying vec3 vCol;varying vec3 n;varying vec3 view;void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;t=uv;vCol=\${m.vertexColors?'color.rgb':'vec3(1.)'};n=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);view=-pos.xyz;gl_Position=projectionMatrix*pos;}\`,
   fragmentShader:visibility+\`varying vec3 world;varying vec2 t;varying vec3 vCol;varying vec3 n;varying vec3 view;uniform vec3 tint,emit;uniform float opacity,night;uniform sampler2D aMap;
`],
  [18, 3, `
`],
  [22, 6, `   \${m.isMeshBasicMaterial?'':\`
   vec3 V=normalize(view);
   vec3 L=normalize(vec3(-.74,.71,.43));
   vec3 B=normalize(vec3(.48,.48,-.82));
   float K=max(0.,dot(N,L));
   float R=max(0.,dot(N,B));
   float F=max(0.,dot(N,normalize(vec3(.15,.21,1.))));
   float visible=1.-shadow(world,.0036+.0029*(1.-K));
   float floorBounce=max(0.,-N.y)*.13;
   vec3 hemi=mix(vec3(.24,.214,.22),vec3(.342,.475,.718),.5+.5*N.y);
   vec3 light=hemi+vec3(.187,.187,.214)*F +visible*K*vec3(1.45,1.07,.61)+ vec3(1.03,1.20,1.67)*R +floorBounce*vec3(1.,.86,.60);
   float spec=pow(max(0.,dot(N,normalize(L+V))),27.)*.15*visible;
   float fresnel=pow(1.-max(0.,dot(N,V)),3.);
   col=col*light*mix(vec3(1.),vec3(.77,.81,.96),night)+emit+vec3(1.,.79,.53)*spec;
   col+=fresnel*(R*vec3(.36,.52,.82)+visible*K*vec3(.90,.63,.29));
   col=max(vec3(0.),col-min(vec3(.013),col*.095));
   float peak=max(col.r,max(col.g,col.b));
   col=col/(1.+max(0.,peak-.60)*.70);
   col=mix(col,vec3(dot(col,vec3(.2126,.7152,.0722))),.095);
   
   \`}
   vec3 srgb=sqrt(max(vec3(.0),col));
   \${m.isMeshBasicMaterial?'srgb=clamp((srgb-.45)*1.05+.45,0.,.922);':''}
   gl_FragColor=vec4(min(srgb,vec3(.925)),albedo.a);
`],
  [45, 1, `  let dirs=scene.children.filter(o=>o.isDirectionalLight),hemi=scene.children.find(o=>o.isHemisphereLight);
  if(hemi){hemi.color.setHex(0xb5d7ff);hemi.groundColor.setHex(0xdba77e);hemi.intensity=1.05;}
  if(dirs[0]){dirs[0].intensity=.28;dirs[1].intensity=.26;dirs[2].intensity=.66;dirs[2].color.setHex(0x71a8ef);}
  const sun=effects.directional;
  if(sun){sun.color.setHex(0xffd398);sun.intensity=4.05;sun.position.copy(sun.target.position).add(new T.Vector3(-74,71,43));sun.shadow.radius=3.;sun.shadow.camera.updateProjectionMatrix();}
  studioRenderer.render(scene,camera,w,h,viewport,{...grade,ao:1.21,bloom:.53,exposure:.85,volumetrics:.54},{...effects,density:.018})
`],
  [50, 1, `   pass=new T.ShaderMaterial({uniforms:{...mapUniforms,bg:{value:tex},depthMap:{value:studioRenderer.target.depthTexture}},
`],
  [52, 1, `    fragmentShader:visibility+\`varying vec2 vUv;uniform sampler2D bg;uniform sampler2D depthMap;uniform mat4 invVP;
   void main(){
    vec3 c=texture2D(bg,vUv).rgb;float d=texture2D(depthMap,vUv).x;
    vec4 p=invVP*vec4(vUv*2.-1.,d*2.-1.,1.);
    vec3 w=p.xyz/p.w;
    float shade=(w.y<2.42 && w.z<1.4)?shadow(w,.0013):0.;
    vec3 color=c*mix(vec3(1.),vec3(.50,.62,.78),shade);
    float path=smoothstep(7.2,14.,abs(p.w)<.00001?100.:1./p.w);
    color=mix(color,color*vec3(.67,.79,.93)+vec3(.065,.078,.105),path);
    float sun=max(0.,1.-length((vUv-vec2(-.12,.87))*vec2(.75,1.)));sun*=sun;sun*=sun;
    color+=vec3(.21,.122,.044)*sun;
    gl_FragColor=vec4(color,1.);gl_FragDepth=d;
   }\`})
`],
  [59, 1, ` for(let [disk,owner] of dust){owner.getWorldPosition(disk.position);disk.position.y+=.024;disk.scale.copy(owner.scale)}
 for(let [disk] of dust)disk.visible=false;
 camera.updateMatrixWorld();
 keyCam.position.set(-5.92,6.4,3.32);keyCam.lookAt(0,.72,-.12);keyCam.updateMatrixWorld();
 mapUniforms.vpLight.value.multiplyMatrices(keyCam.projectionMatrix,keyCam.matrixWorldInverse);
 mapUniforms.invVP.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
 dyn.overrideMaterial=matte;c.autoClear=true;c.setRenderTarget(buffer);c.setScissorTest(false);c.render(dyn,keyCam);dyn.overrideMaterial=null;
 for(let [disk] of dust)disk.visible=true;
`]
]);
// Repeated fixed-camera test. Only one frame number is accepted.
let test = 'const t0=performance.now(); ' + patch(runner, [
  [45, 8, `
 const time=[],runs=50,warm=5;
 const t1=performance.now();
 let f=Number(frames),a,b;
 for(let i=0;i<runs+warm+1;i++){
  a=performance.now();
  await mod.drawFrame(f,true);
  webgl.readPixels(0,0,w,h,webgl.RGBA,webgl.UNSIGNED_BYTE,buf);
  b=performance.now();
  if(i===0)console.error('init',t1-t0,'load-cache-first',b-a);
  if(i>warm)time.push(b-a);
  if(webgl.getError()!==0)throw Error('GL error');
`],
  [54, 2, ` const saveStart=performance.now();
 input.getContext('2d').putImageData(new ImageData(buf,w,h),0,0);ctx.drawImage(input,0,0);
 fs.writeFileSync(out+'/shot.png',canvas.toBuffer('image/png'));
 const sorted=[...time].sort((a,b)=>a-b);
 let avg=time.reduce((a,b)=>a+b,0)/runs;
 console.log({frame:f,w,h,avg,median:(sorted[Math.floor((runs-1)/2)]+sorted[Math.floor(runs/2)])/2,p90:sorted[Math.ceil(.9*runs)-1],save:performance.now()-saveStart,draw:elements.stats.textContent,time});
`]
]);
test = test.replace("require('./gl.cjs')", "require('../engine/gl.cjs')")
           .replace("require('./opt.js')", "require('../engine/opt.js')")
           .replace("require('./weekpass.cjs')", "require(process.env.LIT ? './test.cjs' : '../engine/weekpass.cjs')");
const work = fs.mkdtempSync(path.resolve('lighting-proof-'));
fs.writeFileSync(path.join(work, 'test.cjs'), lit);
fs.writeFileSync(path.join(work, 'fixed.cjs'), test);
const report = {};
for (const name of ['A1','B1','B2','A2']) {
  const log = fs.openSync(path.join(work,name+'.log'),'wx');
  const env = {...process.env, LP_NUM_THREADS:'3', FAST:'1', LIT:name.startsWith('B') ? '1' : ''};
  for (const key of ['MODULE','SORT','PIPE','LOCK','RESUME','PROF']) delete env[key];
  try {
    execFileSync(process.execPath,[path.join(work,'fixed.cjs'),'540','540',path.join(work,name),'../../week/T01/project.json'],
                 {env, stdio:['ignore',log,log]});
  } finally { fs.closeSync(log); }
  const result = fs.readFileSync(path.join(work,name+'.log'),'utf8');
  const times = JSON.parse(result.match(/time: (\[[^\]]+\])/s)[1]);
  const setup = result.match(/init ([.\d]+) load-cache-first ([.\d]+)/);
  report[name] = {initMs:+setup[1], firstFrameMs:+setup[2], samplesMs:times};
}
fs.writeFileSync(path.join(work,'timings.json'),JSON.stringify(report,null,2));
for (const variant of ['A','B']) {
  const samples = [...report[variant+1].samplesMs, ...report[variant+2].samplesMs].sort((a,b)=>a-b);
  console.log(variant, {medianMs:(samples[49]+samples[50])/2, p90Ms:samples[89], meanMs:samples.reduce((a,b)=>a+b)/samples.length});
}
console.log('Output directory', work);
