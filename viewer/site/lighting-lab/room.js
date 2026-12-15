import {createTracer} from './tracer.js'
const canvas=document.querySelector('#room')
const status=document.querySelector('#status')
const progress=document.querySelector('#progress')
const save=document.querySelector('#save-room')
const bounceButton=document.querySelector('#bounce-mode')
const fallback=document.querySelector('#fallback')
const url=new URL(location.href)
const modes=['both','top','window'], palettes=['rgb','neutral'], bounces=['on','off']
const pin={light:modes.includes(url.searchParams.get('light')),palette:palettes.includes(url.searchParams.get('palette')),bounce:bounces.includes(url.searchParams.get('bounce'))}
let mode=pin.light?url.searchParams.get('light'):'both'
let palette=pin.palette?url.searchParams.get('palette'):'rgb'
let bounce=url.searchParams.get('bounce')!=='off'
let tracer
try{
  tracer=createTracer(canvas,(samples,target)=>{
    progress.textContent=samples===target?'Render ready · '+samples+' samples':'Refining · '+samples+' / '+target+' samples'
    save.disabled=samples<8
  })
}catch{
  canvas.hidden=true;fallback.hidden=false
}
function setLights(nextMode,wallPalette=palette,{bounced=bounce}={}){
  if(!modes.includes(nextMode)||!palettes.includes(wallPalette))throw Error('Unknown lighting setting')
  const changed=mode!==nextMode||palette!==wallPalette||bounce!==bounced
  mode=nextMode;palette=wallPalette;bounce=bounced
  canvas.dataset.palette=palette;canvas.dataset.bounce=bounce?'on':'off'
  for(const b of document.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b.dataset.light===mode))
  bounceButton.setAttribute('aria-pressed',String(bounce))
  bounceButton.textContent=bounce?'Bounce on':'Direct only'
  if(tracer){
    if(changed||!tracer.samples){progress.textContent='Starting render';save.disabled=true}
    tracer.set(mode,palette,{bounces:bounce})
  }else{
    const file=mode==='both'&&!bounce?'direct':mode
    fallback.src='./'+file+'.webp'
    progress.textContent='Showing a pre-rendered RGB comparison'
    bounceButton.disabled=mode!=='both'
    save.disabled=true
    status.textContent='This browser cannot run the interactive renderer. The still uses the same two materials and RGB walls; the neutral palette needs the interactive renderer.'
  }
}
for(const b of document.querySelectorAll('[data-light]'))b.onclick=()=>{
  pin.light=true;url.searchParams.set('light',b.dataset.light);history.replaceState(null,'',url)
  setLights(b.dataset.light)
}
bounceButton.onclick=()=>{
  pin.bounce=true;url.searchParams.set('bounce',bounce?'off':'on');history.replaceState(null,'',url)
  setLights(mode,palette,{bounced:!bounce})
}
save.onclick=()=>tracer?.save(blob=>{
  if(!blob)return
  const href=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=href;a.download=['Shorts-Studio-Lighting',mode,palette,bounce?'bounce':'direct'].join('-')+'.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(href),1000)
})
async function readShortsState(){
  if(document.hidden||Object.values(pin).every(Boolean))return
  try{
    const r=await fetch('/api/lighting',{cache:'no-store'});if(!r.ok)return
    const saved=await r.json()
    const l=!pin.light&&modes.includes(saved.light)?saved.light:mode
    const p=!pin.palette&&palettes.includes(saved.palette)?saved.palette:palette
    const g=!pin.bounce&&typeof saved.bounced_light==='boolean'?saved.bounced_light:bounce
    if(l!==mode||p!==palette||g!==bounce)setLights(l,p,{bounced:g})
  }catch{ /* Standalone renders are independent of the Worker. */ }
}
setLights(mode,palette,{bounced:bounce})
if(location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){
  void readShortsState()
  setInterval(readShortsState,5500)
}
window.lightingLab={setLights,get mode(){return mode},get palette(){return palette},get bounces(){return bounce},get samples(){return tracer?.samples??null}}
