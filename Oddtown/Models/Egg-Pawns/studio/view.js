import * as T from './vendor/three.module.min.js'
import {loadPawn} from './pawns.mjs'
const c=document.querySelector('#stage'), r=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true,alpha:true})
const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.05,50)
r.setClearColor(0xb7c8d8,1)
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,.999,1.);}',fragmentShader:`varying vec2 q;
void main(){
  vec3 col=mix(vec3(.41,.51,.62),vec3(.82,.865,.905),smoothstep(.02,.86,1.-q.y));
  col-=vec3(.09,.072,.06)*pow(abs(q.x-.5)*1.97,2.0);
  col-=vec3(.092,.07,.056)*(1.0-smoothstep(.0,.15,q.y));
  float d=fract(52.982*fract(.06711*gl_FragCoord.x+.00584*gl_FragCoord.y));
  gl_FragColor=vec4(col+(d-.5)/255.,1.);
}`,depthTest:false,depthWrite:false}))
bg.frustumCulled=false;bg.renderOrder=-1000;world.add(bg)
const models=[],stats=[]
for(const n of ['Classic','Cannon']){
  const file=document.getElementById(n)
  const data=file?Uint8Array.from(atob(file.textContent),v=>v.charCodeAt(0)).buffer:null
  const {root,controls}=await loadPawn(n,data)
  const m=new T.Group()
  m.add(root);world.add(m)
  let tris=0
  root.traverse(o=>{if(o.isMesh)tris+=o.geometry.index.count/3})
  const dims=new T.Box3().setFromObject(root,true)
  stats.push({n,tris,controls:Object.keys(controls),size:dims.getSize(new T.Vector3()).toArray(),floor:dims.min.y})
  models.push({root,m,controls})
}
window.stats=stats
// Studio softboxes, shaped horizon and ceiling.
const texW=512,texH=256,px=new Float32Array(texW*texH*4)
for(let j=0,k=0;j<texH;j++)for(let i=0;i<texW;i++){
  let a=((i+.5)/texW-.5)*2*Math.PI,b=((j+.5)/texH-.5)*Math.PI
  let x=Math.cos(b)*Math.cos(a),y=Math.sin(b),z=Math.cos(b)*Math.sin(a)
  const exp=Math.exp,rect=(angle,lat,sw,sh,p=6)=>exp(-Math.pow(Math.atan2(Math.sin(a-angle),Math.cos(a-angle))/sw,p)-Math.pow((b-lat)/sh,p))
  let sky=.15+.12*y+.15*y*y+.52*Math.max(y,0)**3
  let front=rect(2.25,.70,.44,.29)*2.85+rect(.64,.13,.10,.63)*1.6
  let back=rect(-1.95,.69,.95,.22)*3.6+rect(-.54,.15,.22,.86)*2.3
  px[k++]=sky*.86+front*1.06+back*.79
  px[k++]=sky*.95+front*1.02+back*.93
  px[k++]=sky*1.16+front*.96+back*1.12
  px[k++]=1
}
const studio=new T.DataTexture(px,texW,texH,T.RGBAFormat,T.FloatType)
studio.mapping=T.EquirectangularReflectionMapping;studio.needsUpdate=true
world.environment=studio;world.environmentIntensity=.59
function key(hex,intensity,pos){
  const light=new T.DirectionalLight(hex,intensity)
  light.position.set(...pos)
  world.add(light);return light
}
key(0xfff2df,1.16,[-4,7,5])
key(0xc1dfff,.56,[4,1,4])
key(0xd8eeff,1.0,[2,3,-5])
world.add(new T.HemisphereLight(0xf0f7ff,0xe3ced0,.82))
const shadows=[]
function shadow(g,x,z,w,h,opacity){
  const plane=new T.Mesh(new T.PlaneGeometry(w*2,h*2),new T.ShaderMaterial({
    vertexShader:'varying vec2 v; void main(){ v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v; void main(){float f=dot(v,v);gl_FragColor=vec4(.037,.083,.145,'+opacity.toFixed(3)+'*exp(-4.5*f));}', transparent:true, depthWrite:false
  }))
  plane.rotation.x=-Math.PI/2;plane.position.set(x,.0001,z);g.add(plane);shadows.push(plane)
}
for(let i=0;i<2;i++){
  const g=models[i].m
  shadow(g,.14,-.06,1.68,.87,.19);shadow(g,.01,.04,1.3,.72,.22)
  for(const s of [-1,1]){
    if(!i){shadow(g,1.33*s,.03,.255,.31,.36);shadow(g,1.35*s,.039,.19,.21,.49)}
    let x=(i?.566:.257)*s,z=i?.044:.153
    shadow(g,x,z,i?.43:.44,i?.48:.88,.56)
    shadow(g,x,z,i?.62:.56,i?.57:1.14,.35)
  }
}
let mode=2,yaw=0,elev=.146,zoom=1,wire=false,lastW=-1,lastH=-1
function draw(w=innerWidth,h=innerHeight){
  if(lastW!=w||lastH!=h){r.setSize(w,h,false);lastW=w;lastH=h}
  const a=w/h
  const span=mode==2?Math.max(2.75,5.99/a):Math.max(2.7,(mode==0?3.36:3.27)/a)
  const u=span/(2*zoom)
  cam.left=-u*a;cam.right=u*a;cam.top=u;cam.bottom=-u
  cam.position.set(0,1.059+Math.sin(elev)*12,Math.cos(elev)*12)
  cam.lookAt(0,1.059,0);cam.updateProjectionMatrix()
  models.forEach(({m,root},idx)=>{
    m.visible=mode===2||mode===idx
    m.rotation.y=(mode==2?(idx?-.544:.405):0)-yaw
    m.position.x=mode===2?(idx?1.56:-1.38):0
    if(mode!==2){
      m.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root,true)
      m.position.x=-.5*(b.max.x+b.min.x)
    }
  })
  for(const p of shadows)p.visible=elev>.007
  r.render(world,cam)
}
window.snap=(i,a,h,z,w1,h1)=>{
  mode=i;yaw=a;elev=h;zoom=z;draw(w1,h1);return c.toDataURL('image/png').split(',')[1]
}
let drag
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=e}
c.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag.clientX)*.01;elev=Math.min(1.45,Math.max(-1.25,elev+(e.clientY-drag.clientY)*.008));drag=e;refresh()}}
c.onlostpointercapture=()=>drag=null
c.onwheel=e=>{e.preventDefault();zoom=Math.max(.5,Math.min(5,zoom*Math.exp(-e.deltaY*.001)));refresh()}
function refresh(){draw(Math.floor(c.clientWidth*Math.min(2,devicePixelRatio)),Math.floor(c.clientHeight*Math.min(2,devicePixelRatio)))}
for(const e of document.querySelectorAll('button')){
  e.onclick=()=>{
    if(e.dataset.m){
      mode=+e.dataset.m;yaw=mode==2?0:.48;elev=.15;zoom=1
      document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b===e))
    }
    if(e.dataset.a){yaw=+e.dataset.a;elev=.05;zoom=1}
    if(e.id=='wire'){
      wire=!wire;e.classList.toggle('on',wire)
      models.forEach(({root})=>root.traverse(o=>{if(o.isMesh)o.material.wireframe=wire}))
    }
    refresh()
  }
}
window.addEventListener('resize',refresh)
refresh()
document.querySelector('#status').remove()
