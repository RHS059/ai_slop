import * as T from '../vendor/three.module.min.js'

const scene=new T.Scene()
scene.background=new T.Color(0x000000)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#room'),antialias:true})
renderer.outputColorSpace=T.SRGBColorSpace
renderer.toneMapping=T.NeutralToneMapping
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const camera=new T.PerspectiveCamera(66,1,.06,30)
camera.position.set(.25,2.05,3.84)
camera.lookAt(-.37,1.55,-.48)

const gray=(color=0xbababa)=>new T.MeshStandardMaterial({color,roughness:1,metalness:0})
const walls=gray(),floor=gray(0x9a9a9a)
const back=gray(),west=gray(),right=gray()
const palettes={neutral:[0xbababa,0xbababa,0xbababa],rgb:[0xc84842,0x4b9b57,0x4d74bb]}
let palette='rgb'
const glow=new T.MeshBasicMaterial({color:new T.Color().setScalar(3)})
const sky=new T.MeshBasicMaterial({color:new T.Color().setRGB(1.6,1.78,2)})
function block(w,h,d,x,y,z,m=walls,casts=true){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m)
  mesh.position.set(x,y,z)
  mesh.castShadow=casts
  mesh.receiveShadow=casts
  scene.add(mesh)
  return mesh
}
block(8.2,.16,8.2,0,-.08,0,floor)
block(8.2,.14,8.2,0,4.07,0)
block(8.2,4,.15,0,2,-4.07,back)
block(8.2,4,.15,0,2,4.07)
block(.15,4,8,4.07,2,0,right)
// The west wall is one wall made of four pieces around a single opening.
// Window: y=1.08..3.34, z=-1.5..1.45.
block(.15,1.08,8,-4.07,.54,0,west)
block(.15,.66,8,-4.07,3.67,0,west)
block(.15,2.26,2.5,-4.07,2.21,-2.75,west)
block(.15,2.26,2.55,-4.07,2.21,2.725,west)
const glassBackdrop=block(.02,2.64,3.42,-4.55,2.21,-.025,sky,false)
const panel=block(2.1,.035,1.12,0,3.94,.35,glow,false)

const sun=new T.DirectionalLight(0xfff6e8,3.7)
sun.position.set(-8,5.2,2.4)
sun.target.position.set(0,1.25,.0)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.1,far:22})
sun.shadow.normalBias=.008
sun.shadow.bias=-.0001
sun.shadow.radius=1.25
scene.add(sun,sun.target)

const top=new T.SpotLight(0xf7f9ff,56,18,.98,.68,2)
top.position.set(0,3.88,.35)
top.target.position.set(0,0,.35)
top.castShadow=true
top.shadow.mapSize.set(1024,1024)
top.shadow.normalBias=.008
top.shadow.bias=-.0002
top.shadow.radius=3
scene.add(top,top.target)

const sphere=new T.SphereGeometry(.69,96,64)
function ball(m,x,z){
  const o=new T.Mesh(sphere,m)
  o.position.set(x,.69,z)
  o.castShadow=o.receiveShadow=true
  scene.add(o)
  return o
}
ball(gray(0x8e8e8e),-1.0,.06)
const metal=new T.MeshStandardMaterial({color:0xe9e9e9,roughness:.045,metalness:1})
const chrome=ball(metal,1.0,-.10)
const env=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const capture=new T.CubeCamera(.07,20,env)
capture.position.copy(chrome.position)
scene.add(capture)
metal.envMap=env.texture
const bounced=new T.WebGLCubeRenderTarget(64,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const bounceCapture=new T.CubeCamera(.07,20,bounced)
bounceCapture.position.set(0,1.0,0)
scene.add(bounceCapture)
scene.environmentIntensity=.60

let mode='both'
function render(){
  const canvas=renderer.domElement
  const width=Math.max(1,canvas.clientWidth)
  const height=Math.max(1,canvas.clientHeight)
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))
  renderer.setSize(width,height,false)
  camera.aspect=width/height
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
}
function setLights(value,wallPalette=palette){
  if(!['both','top','window'].includes(value))throw new Error('Unknown light source')
  if(!Object.hasOwn(palettes,wallPalette))throw new Error('Unknown wall palette')
  mode=value
  palette=wallPalette
  for(const [i,material] of [back,west,right].entries())material.color.setHex(palettes[palette][i])
  document.querySelector('#room').dataset.palette=palette
  top.visible=mode!=='window'
  sun.visible=mode!=='top'
  // Capture the directly lit room, not the source panels, for one approximate bounce.
  // A new pass starts clean; there is no fixed ambient lamp or external environment.
  scene.environment=null
  panel.visible=glassBackdrop.visible=false
  chrome.visible=false
  bounceCapture.update(renderer,scene)
  scene.environment=bounced.texture
  panel.visible=top.visible
  glassBackdrop.visible=sun.visible
  capture.update(renderer,scene)
  chrome.visible=true
  render()
  document.querySelectorAll('[data-light]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.light===mode)))
  return {mode,overhead:{type:'shadowed spotlight below visible panel',intensity:56,powerUnit:'candela'},window:{type:'directional sun, opening clips shadows',intensity:3.7},ambient:0,roomBounce:{type:'one room probe without source panels',intensity:.60},chrome:{metalness:1,roughness:.045,reflection:'live room cube capture'}}
}
const url=new URL(location.href)
const lightReact=['top','window','both']
let followsSaved=!lightReact.includes(url.searchParams.get('light'))
const pinnedPalette=url.searchParams.get('palette')
const followsSavedPalette=!Object.hasOwn(palettes,pinnedPalette)
document.querySelectorAll('[data-light]').forEach(b=>b.addEventListener('click',()=>{
  followsSaved=false
  url.searchParams.set('light',b.dataset.light)
  history.replaceState(null,'',url)
  setLights(b.dataset.light)
}))
document.querySelector('#save-room').addEventListener('click',()=>{
  render()
  const name=mode
  renderer.domElement.toBlob(blob=>{
    if(!blob)return
    const href=URL.createObjectURL(blob),link=document.createElement('a')
    link.href=href;link.download='Shorts-Studio-Lighting-'+name+'.png';link.click()
    setTimeout(()=>URL.revokeObjectURL(href),1000)
  })
})
new ResizeObserver(render).observe(renderer.domElement)
setLights(followsSaved?'both':url.searchParams.get('light'),followsSavedPalette?'rgb':pinnedPalette)
async function readSavedLight(){
  if((!followsSaved&&!followsSavedPalette)||document.hidden)return
  try{
    const r=await fetch('/api/lighting',{cache:'no-store'})
    if(!r.ok)return
    const {light,palette:savedPalette}=await r.json()
    const nextMode=followsSaved&&lightReact.includes(light)?light:mode
    const nextPalette=followsSavedPalette&&Object.hasOwn(palettes,savedPalette)?savedPalette:palette
    if(nextMode!==mode||nextPalette!==palette)setLights(nextMode,nextPalette)
  }catch{ /* The standalone preview does not require the Worker. */ }
}
if((followsSaved||followsSavedPalette)&&location.hostname!=='127.0.0.1'){
  void readSavedLight()
  window.setInterval(()=>void readSavedLight(),5000)
}
document.querySelector('#status').textContent='The overhead panel uses a soft spotlight approximation. The window clips the sun beam. One room probe approximates bounce; the chrome reflects this room.'
window.lightingLab={setLights,get mode(){return mode}}
