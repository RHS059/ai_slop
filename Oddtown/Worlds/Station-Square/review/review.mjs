import {driveRoute,driveInfo,startDistance} from './station/drive.mjs'
import {circuit} from './station/ringroad.mjs'
import {makePaths,walks as groundWalks} from './station/walk.mjs'
import {shipPaths,walks as airWalks} from './carrier/walk.mjs'
const walks={drive:driveInfo,...groundWalks,...airWalks}, inShip=()=>key==='carrier', inLocation=()=>inShip()||key==='station'
const routes=['drive','resort','city','flight','cross']
const districts={Circuit:'Coastal circuit',HighCity:'Upper city',Map:'Waterfront',Plaza:'Station plaza',Hotel:'Hotel & pool',Beach:'Emerald Coast',Downtown:'Downtown',
 Layout:'Deck layout',Exterior:'Exterior',Hangar:'Hangar',Engineering:'Engineering',Workshop:'Workshop',Passage:'Crew passage',Research:'Signal lab',Radio:'Relay room',Bridge:'Bridge'}
import {catalog} from './catalog.mjs'
const $=name=>document.getElementById(name)
const names=Object.keys(catalog),stage=$('stage'),win=$('window'),canvas=$('scene'),cover=$('cover')
const num=v=>String(v).padStart(2,'0'),mobile=matchMedia('(max-width: 850px)')
let key='',i=0,portrait=false,engine=null,view=null,job=0,pose,width=1,height=1,pending=false,blocked=false
const base=(k,v,tall=false)=>'./'+k+'/review/'+(tall?'p-':'')+v.id+'.webp'
const item=(el,b)=>b?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current')
function reveal(el,container){
 const v=el.getBoundingClientRect(),b=container.getBoundingClientRect()
 if(v.left<b.left||v.right>b.right)container.scrollLeft+=v.left-b.left-(b.width-v.width)/2
 if(v.top<b.top||v.bottom>b.bottom)container.scrollTop+=v.top-b.top-(b.height-v.height)/2
}
function button(name,fn){
 let b=document.createElement('button');b.textContent=name;b.onclick=fn;return b
}
for(const k of names)$('groups').append(button(catalog[k].title,()=>select(k,0,portrait)))
const lightModes=['day','dusk','night']
let requestedWalk=null,light='day',paths=null,route=null,distance=0,yaw=0,pitch=0,routeName='',mark=-1
function applyLight(){
 if(key!=='station'||!view)return
 view.k.setTime(light)
 lightUI()
 request()
}
function lightUI(){
 for(const mode of lightModes){
   $(mode).disabled=key!=='station'||!view||blocked||saving
   $(mode).setAttribute('aria-pressed',mode===light)
 }
}
function chooseLight(mode){
 if(key!=='station'||!view||blocked||saving||light===mode)return
 light=mode
 applyLight()
 syncAddress()
}
for(const mode of lightModes)$(mode).onclick=()=>chooseLight(mode)
function setWorldUI(){
 $('hub').hidden=!inLocation()
 $('environment').hidden=key!=='station'
 $('traffic').disabled=key!=='station'||!view
 lightUI()
 for(const id of routes){
   const shipWalk=id in airWalks
   $(id).hidden=!inLocation()||inShip()!==shipWalk
   $(id).disabled=!view||$(id).hidden
 }
 if(!inLocation())return
 const area=$('area')
 if(area.dataset.section!==key){
  area.replaceChildren()
  area.dataset.section=key
  $('areaLabel').textContent=inShip()?'Section':'District'
  area.setAttribute('aria-label',inShip()?'Section':'District')
  let prev=''
  for(const [n,v] of catalog[key].views.entries()){
   if(v.district===prev)continue
   const opt=document.createElement('option')
   opt.textContent=districts[v.district]||v.district
   opt.value=n;opt.dataset.area=v.district;area.append(opt);prev=v.district
  }
 }
 area.value=Array.from(area.options).find(o=>o.dataset.area===catalog[key].views[i].district).value
}
$('area').onchange=e=>select(key,Number(e.target.value),portrait)
function syncAddress(){
 const suffix=[...(portrait?['vertical']:[]),...(key==='station'&&light!=='day'?[light]:[]),...(routeName?[routeName,String(Math.round(distance/route.size*1000))]:[])]
 history.replaceState(null,'','#'+[key,catalog[key].views[i].id,...suffix].join('/'))
}
function pressWalk(){
 $('traffic').hidden=!!routeName
 for(const id of routes)$(id).setAttribute('aria-pressed',id===routeName)
}
let playing=false,hood=false,frameID=0,lastFrame=0
let running=false,trafficFrame=0,trafficStamp=0
function runTraffic(stamp){
 if(!running||key!=='station'||!view||route)return
 const t=paths.drive
 const dt=trafficStamp?Math.min(.18,(stamp-trafficStamp)/1000):0
 trafficStamp=stamp;view.k.stationing=t.position(t.clock(view.k.stationing)+dt)%t.size
 view.k.traffic(view.k.stationing);request()
 trafficFrame=requestAnimationFrame(runTraffic)
}
$('traffic').onclick=()=>{
 if(!view||route||saving||key!=='station')return
 if(running)return stopDrive(true)
 running=true;trafficStamp=0;$('traffic').setAttribute('aria-pressed','true');fit()
 trafficFrame=requestAnimationFrame(runTraffic)
}
function stopDrive(resize=false){
 if(running){
   running=false;cancelAnimationFrame(trafficFrame);$('traffic').setAttribute('aria-pressed','false')
   if(resize)fit()
 }
 if(!playing)return
 playing=false;cancelAnimationFrame(frameID);lastFrame=0;$('play').textContent='Play'
 if(resize){fit();syncAddress()}
}
function tick(now){
 if(!playing||routeName!=='drive')return
 const dt=lastFrame?Math.min(.18,(now-lastFrame)/1000):0
 lastFrame=now
 updateWalk(route.position(route.clock(distance)+dt)%route.size)
 frameID=requestAnimationFrame(tick)
}
function playLoop(){
 if(routeName!=='drive'||saving)return
 if(playing)return stopDrive(true)
 playing=true;$('play').textContent='Pause'
 fit();frameID=requestAnimationFrame(tick)
}
$('play').onclick=playLoop
$('hood').onclick=()=>{
 if(routeName!=='drive'||saving)return
 hood=!hood
 $('hood').setAttribute('aria-pressed',hood)
 $('hood').textContent=hood?'Chase view':'Hood view'
 updateWalk(distance,true)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDrive(true)})
function closeWalk(){
 stopDrive();hood=false
 route=null;routeName='';mark=-1
 $('walkbar').hidden=true
 pressWalk()
}
function updateWalk(n,clear=false){
 if(!route)return
 if(clear){yaw=pitch=0}
 distance=Math.min(route.size,Math.max(0,n))
 const t=$('trail')
 t.value=Math.round(1000*distance/route.size)
 pose=route.pose(distance,portrait,yaw,pitch,hood)
 if(routeName==='drive')view.k.traffic(distance,hood)
 let nearest=0
 for(let j=1;j<route.marks.length;j++)if(distance>=route.marks[j]-.03)nearest=j
 if(nearest!==mark){
   mark=nearest
   if(routeName==='drive'){
     $('label').textContent=['Bayshore gate','Meridian Avenue','Skyway','Lagoon descent','Palm Road','Quay bridge'][mark]
     $('description').textContent=[
       'Leave the station and climb past City Hall. The towers come into view above the rooftops.',
       'Look for the cinema on the left and the arcade cabinet across the road.',
       'Follow the elevated road west through the towers and out over the water.',
       'The road descends to the sandbar between the lagoon and the sea.',
       'Pass the lifeguard station and the resort. The road bends east along the beach.',
       'Cross the inlet and turn right through the gate to begin another lap.'
     ][mark]
   }
   Array.from($('waypoints').children).forEach((b,j)=>item(b,j===mark))
 }
 const name=walks[routeName].stops[mark]
 $('walktitle').textContent=routeName==='drive'?(mobile.matches?name:'Road loop · '+name):walks[routeName].title+' · '+name
 t.setAttribute('aria-valuetext',name+', '+Math.round(distance/route.size*100)+'%')
 request()
}
function startWalk(k,pos=0){
 if(!paths||!paths[k]||!view)return
 if(routeName===k)return select(key,i,portrait)
 stopDrive()
 const driving=k==='drive';hood=false
 $('play').hidden=$('hood').hidden=!driving
 $('walkhelp').hidden=driving
 $('leave').textContent=driving?'Exit drive':'Exit walk'
 $('hood').setAttribute('aria-pressed','false');$('hood').textContent='Hood view'
 if(!driving){
   view.k.selectView('walk')
   $('label').textContent=catalog[key].views[i].name
   $('description').textContent=catalog[key].views[i].description
 }
 routeName=k;route=paths[k];mark=-1
 $('waypoints').replaceChildren(...walks[k].stops.map((name,n)=>button(name,()=>{stopDrive(true);updateWalk(route.marks[n],true);syncAddress()})))
 $('walkbar').hidden=false;pressWalk()
 updateWalk(pos*route.size/1000,true);fit();syncAddress()
}
for(const id of routes)$(id).onclick=()=>{startWalk(id,id==='drive'?1000*startDistance(catalog[key].views[i].id)/circuit.size:0);if(id==='drive'&&routeName===id)playLoop()}
$('leave').onclick=()=>select(key,i,portrait)
$('trail').onchange=syncAddress
$('trail').onpointerdown=()=>stopDrive(true)
$('trail').oninput=e=>{stopDrive(true);updateWalk(+e.target.value*route.size/1000)}
function shape(tall){
 if(!route)return select(key,i,tall)
 portrait=tall
 stage.classList.toggle('vertical',tall)
 $('wide').setAttribute('aria-pressed',!tall);$('tall').setAttribute('aria-pressed',tall)
 updateWalk(distance);fit();syncAddress()
}

function init(){
 if(engine)return engine
 return engine=Promise.all([import('./vendor/three.module.min.js'),import('./core.mjs')]).then(([T,m])=>{
  const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,alpha:false,powerPreference:'high-performance'})
  renderer.debug.onShaderError=()=>{throw Error('3D shader unsupported')}
  return {T,renderer,load:m.loadWorld,draw:m.painter(T,renderer)}
 })
}
let api=null,sharedLoad=null
function dispose(v){if(!v)return;v.release();api.renderer.renderLists.dispose()}
function fallback(e){
 $('still').disabled=true
 map.hidden=true
 closeWalk();for(const id of [...routes,...lightModes,'traffic'])$(id).disabled=true
 console.warn('Showing the saved camera frame',e)
 canvas.hidden=true;cover.hidden=false;$('state').textContent='Rendered still';$('reset').disabled=true
}
async function open(k){
 $('still').disabled=true
 const n=++job
 const prev=view;view=null;pose=null
 paths=null;setWorldUI();if(prev?.places[k]&&inLocation()&&!blocked){
   view=prev.use(k)
   applyLight()
   paths=inShip()?shipPaths(api.T):{...makePaths(api.T),drive:driveRoute(api.T)}
   setWorldUI();reset();resumeWalk()
   return
 }
 if(prev)dispose(prev)
 canvas.hidden=true;cover.hidden=false;$('reset').disabled=true;$('state').textContent='Loading 3D…'
 if(blocked)return fallback('WebGL unavailable')
 try{
   api=await init()
   if(n!==job)return
   const build=()=>api.load(api.T,k,async f=>{const r=await fetch('./'+f+'.pack');if(!r.ok)throw Error('Missing mesh');return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()})
   const paired=inLocation()
   let held
   if(paired){held=sharedLoad??=build()}
   const next=await (paired?held:build())
   if(n!==job){if(!paired||(sharedLoad===held&&!inLocation())){dispose(next);if(paired)sharedLoad=null}return}
   if(paired)sharedLoad=null
   view=next.use(k)
   if(k==='station'){paths={...makePaths(api.T),drive:driveRoute(api.T)};applyLight()}else if(inShip())paths=shipPaths(api.T)
   setWorldUI();reset();resumeWalk()
 }catch(e){if(n===job){sharedLoad=null;fallback(e)}}
}
function fit(){
 const a=portrait?9/16:16/9
 const w=Math.max(1,Math.min(win.clientWidth,win.clientHeight*a)),h=w/a
 $('picture').style.width=w+'px';$('picture').style.height=h+'px'
 const scale=Math.min(2,devicePixelRatio||1,((playing||running)?1152:mobile.matches?1280:1900)/Math.max(w,h))
 width=Math.max(1,Math.round(w*scale));height=Math.max(1,Math.round(h*scale))
 request()
}
function request(){
 if(pending||!view||!pose||blocked)return
 pending=true;requestAnimationFrame(()=>{
  pending=false;if(!view||!pose||blocked)return
  try{
   if(canvas.width!==width||canvas.height!==height)api.renderer.setSize(width,height,false)
   view.frame(pose,width/height);api.draw(view,width,height,mobile.matches?1536:2048)
   refreshChart();$('still').disabled=saving;canvas.hidden=false;cover.hidden=true;$('reset').disabled=false;$('state').textContent=route?'Drag to look around':mobile.matches?'Drag to orbit':'Drag to orbit · Scroll to zoom'
  }catch(e){fallback(e)}
 })
}
function reset(){
 if(route)return updateWalk(distance,true)
 if(!view)return
 let p=view.pose(i,portrait)
 pose={eye:p.eye.slice(),aim:p.aim.slice(),fov:p.fov}
 request()
}
function select(k,j,tall,write=true){
 closeWalk()
 const change=k!==key
 key=k;portrait=tall
 const group=catalog[k];i=Math.min(Math.max(0,j),group.views.length-1)
 const v=group.views[i],g=names.indexOf(k)
 if(change){
  Array.from($('groups').children).forEach((el,n)=>item(el,n===g))
  reveal($('groups').children[g],$('groups'))
  $('strip').replaceChildren(...group.views.map((x,n)=>{
   const b=button(x.name,()=>select(k,n,portrait))
   let img=document.createElement('img');img.alt='';img.src=base(k,x);img.loading='lazy';b.prepend(img);return b
  }))
  $('section').textContent=group.title
 }
 Array.from($('strip').children).forEach((el,n)=>item(el,n===i))
 $('label').textContent=v.name;$('description').textContent=v.description
 $('count').textContent=num(i+1)+' / '+num(group.views.length)
 $('next').textContent=(i===group.views.length-1&&g===names.length-1)?'Start over':i===group.views.length-1?'Next section':'Next view'
 $('prev').disabled=g===0&&i===0
 stage.classList.toggle('vertical',tall)
 $('wide').setAttribute('aria-pressed',!tall);$('tall').setAttribute('aria-pressed',tall)
 cover.src=base(k,v,portrait);cover.alt=v.name;if(!view?.places[k]||blocked){cover.hidden=false;canvas.hidden=true}
 if(change)open(k);else{setWorldUI();reset()}
 fit();requestAnimationFrame(()=>reveal($('strip').children[i],$('strip')))
 if(write){requestedWalk=null;syncAddress()}
}
function resumeWalk(){
 if(requestedWalk&&paths&&paths[requestedWalk[0]]){
  const [id,at]=requestedWalk;requestedWalk=null;startWalk(id,at)
 }
}
function readHash(){
 let [k,id,...flags]=location.hash.slice(1).split('/')
 if(k==='station'&&id==='d-egg')id='d-fountain'
 const w=flags.findIndex(v=>routes.includes(v))
 requestedWalk=w>=0?[flags[w],Math.min(1000,Math.max(0,Number(flags[w+1])||0))]:null
 if(k==='station')light=flags.includes('night')?'night':flags.includes('sunset')||flags.includes('dusk')?'dusk':'day'
 if(!names.includes(k))k=names[0]
 select(k,Math.max(0,catalog[k].views.findIndex(x=>x.id===id)),flags.includes('vertical'),false)
 applyLight();resumeWalk()
}
function step(d){
 let j=i+d,k=key,g=names.indexOf(k)
 if(j<0){if(!g)return;k=names[g-1];j=catalog[k].views.length-1}
 if(j>=catalog[k].views.length){k=names[(g+1)%names.length];j=0}
 select(k,j,portrait)
}
function frameBasis(){
 const T=api.T,eye=new T.Vector3(...pose.eye),aim=new T.Vector3(...pose.aim)
 const delta=eye.clone().sub(aim),len=delta.length(),u=new T.Vector3(0,0,1)
 const right=u.clone().cross(delta).normalize(),up=delta.clone().cross(right).normalize()
 return {T,eye,aim,delta,len,right,up,u}
}
function zoom(n){
 if(route){stopDrive(true);return updateWalk(distance-Math.log(n)*5)}
 if(!pose)return
 let {aim,delta,len}=frameBasis();pose.eye=aim.addScaledVector(delta,Math.min(395,Math.max(.16,len*n))/len).toArray();request()
}
function shift(p){
 const {aim,eye}=frameBasis();pose.eye=eye.add(p).toArray();pose.aim=aim.add(p).toArray();request()
}
function move(x,y,pan){
 if(!pose)return
 let {T,aim,delta,right,up,len}=frameBasis()
 let s=2*Math.tan(pose.fov*Math.PI/360)/canvas.clientHeight
 if(route){yaw-=x*s*1.13;pitch=Math.min(1.14,Math.max(-1.14,pitch+y*s*1.13));return updateWalk(distance)}
 if(pan){shift(right.multiplyScalar(-x*s*len).addScaledVector(up,y*s*len));return}
 let a=Math.atan2(delta.y,delta.x)-x*s*2,b=Math.min(1.553,Math.max(-1.553,Math.asin(delta.z/len)+y*s*2))
 pose.eye=aim.add(new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)).multiplyScalar(len)).toArray();request()
}
const fingers=new Map()
function span(){let [a,b]=[...fingers.values()];return [Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})}
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return
 let last=fingers.size===2?span():null
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(last){const [d,x,y]=span();if(d>4&&last[0]>4)zoom(last[0]/d);move(x-last[1],y-last[2],true)}
 else move(e.clientX-old.x,e.clientY-old.y,e.shiftKey||e.buttons===2)
}
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.min(.4,Math.max(-.4,e.deltaY*.0012))))},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault();canvas.ondblclick=reset
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();blocked=true;fallback('context lost')})
canvas.addEventListener('webglcontextrestored',()=>{blocked=false;if(view){for(const place of Object.values(view.places))place.k.uni.hasMap.value=0;setWorldUI();reset()}})
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('reset').onclick=reset;$('guide').onclick=()=>$('help').showModal()
$('wide').onclick=()=>shape(false);$('tall').onclick=()=>shape(true)
async function full(){
 if(document.fullscreenElement)return document.exitFullscreen()
 if(!stage.classList.contains('expanded')&&stage.requestFullscreen){
  try{await stage.requestFullscreen();return}catch{}
 }
 stage.classList.toggle('expanded')
}
$('full').onclick=full
addEventListener('keydown',e=>{
 if($('help').open||e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.key.toLowerCase()
 if(e.target.tagName==='SELECT')return
 if(key==='station'&&['1','2','3'].includes(k)){
   e.preventDefault()
   chooseLight(lightModes[Number(k)-1])
   return
 }
 if(route){
  if(k===' '&&routeName==='drive'&&(e.target.tagName!=='BUTTON'||e.target===$('drive')||e.target===$('play')||e.target===$('hood')||e.target.parentElement===$('lighting')||e.target.parentElement===$('waypoints'))){e.preventDefault();if(!e.repeat)playLoop();return}
  if(k==='escape')return select(key,i,portrait)
  if(e.target===$('trail')&&k.startsWith('arrow'))return
  if(['w','s','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
    e.preventDefault()
    stopDrive(true);return updateWalk(distance+(['w','arrowright','arrowup'].includes(k)?1:-1)*(e.shiftKey?1.7:.46))
  }
  if(['a','d','q','e'].includes(k)){
   e.preventDefault()
   if(k==='a'||k==='d')yaw+=k==='a'?.087:-.087
   else pitch=Math.max(-1.14,Math.min(1.14,pitch+(k==='q'?-.07:.07)))
   return updateWalk(distance)
  }
 }
 if(k==='escape')stage.classList.remove('expanded')
 if(k==='arrowright'||k==='arrowleft'){e.preventDefault();return step(k==='arrowright'?1:-1)}
 if(k==='r')reset();if(k==='f')full()
 if(!pose||!['w','a','s','d','q','e'].includes(k))return
 let {right,u,len}=frameBasis()
 let dir=k==='a'||k==='d'?right:k==='q'||k==='e'?u:u.clone().cross(right)
 shift(dir.multiplyScalar(Math.max(.035,len*.037)*(['a','q','s'].includes(k)?-1:1)))
})
let saving=false
// Clickable labels are attached to deck coordinates. They are hidden in
// exports, narrow views and after the reviewer moves away from the plan.
const map=$('map'),markers=[
 ['eng-coolant','Coolant',-12,4.8,10,false],
 ['eng-hall','Turbine',-15.05,.32,26,false],
 ['eng-gantry','Catwalk',-10.77,-2.47,41,false],
 ['relay','Relay room',-6,-10.55,60,false],
 ['bridge','Bridge',0,-16.55,79,false],
 ['works-pilot','Assembly',10.55,4.15,13,true],
 ['works-cargo','Freight lift',15.7,.35,28,true],
 ['works-tools','Tools',8,-4.89,42,true],
 ['lab','Signal lab',7,-9.5,57,true],
 ['spine','Passage',0,-11.8,71,true],
 ['helm','Helm',.11,-21.18,90,true],
 ['bay','Hangar',0,.15,8,null]
]
const svgNS='http://www.w3.org/2000/svg'
const pathMarks=[
 ['drive-ramp','Skyway',118,22,true],['high-avenue','Meridian Ave',69,41,true],
 ['drive-rise','Old town',26,60,true],['drive-start','Bayshore',0,79,true],
 ['drive-deck','High crossing',206,17,false],['drive-down','Lagoon',275,38,false],
 ['drive-palms','Palm Road',356,59,false],['drive-bay','Beach',439,80,false]
]
const track=['outline','course'].map(cls=>{
 const line=document.createElementNS(svgNS,'polygon')
 line.setAttribute('class',cls);map.firstElementChild.append(line);return line
})
const routePoints=Array.from({length:480},(_,i)=>circuit.pt(i*circuit.size/480))
const links=[...markers,...pathMarks.map(([id,name,s,a,right])=>{
 const [x,y,z]=circuit.pt(s);return [id,name,x,y,a,right,z]
})].map(([id,name,x,y,anchor,right,z])=>{
 const place=z===undefined?'carrier':'station'
 const n=catalog[place].views.findIndex(v=>v.id===id)
 const b=button(name,()=>select(place,n,portrait))
 const line=document.createElementNS(svgNS,'polyline'),dot=document.createElementNS(svgNS,'circle')
 dot.setAttribute('r',4)
 const bx=right===null?50:right?89.9:10.1
 b.style.left=bx+'%';b.style.top=anchor+'%';b.title='Open '+catalog[place].views[n].name
 map.firstElementChild.append(line,dot);map.append(b)
 return {b,x,y,z,place,anchor,bx,right,dot,line}
})
function refreshChart(){
 const onRoad=key==='station'&&catalog[key].views[i].id==='loop-map'&&pose&&Math.hypot(pose.eye[0]+12,pose.eye[1]-36.999,pose.eye[2]-356)<.001
 const onDeck=inShip()&&catalog[key].views[i].id==='plan'&&pose&&Math.hypot(pose.eye[0],pose.eye[1]+7.551,pose.eye[2]-88)<.001
 map.hidden=!!(route||portrait||!(onRoad||onDeck))
 if(map.hidden)return
 if(running&&map.clientWidth===+map.dataset.painted)return
 map.dataset.painted=running?map.clientWidth:0
 let W=map.clientWidth,H=map.clientHeight
 for(const line of track)line.style.display=onRoad?'':'none'
 if(onRoad){
   const points=routePoints.map(xyz=>{
     const p=new api.T.Vector3(...xyz).project(view.cam);return [(p.x+1)*W*.5,(1-p.y)*H*.5].join(',')
   }).join(' ')
   for(const line of track)line.setAttribute('points',points)
 }
 for(const {x,y,z,place,line,dot,anchor,bx,right,b} of links){
  b.hidden=place!==key;line.style.display=dot.style.display=b.hidden?'none':''
  if(b.hidden)continue
  let pt=new api.T.Vector3(x,y,z??(view.deckZ+1)).project(view.cam)
  let tx=(pt.x+1)*W/2,ty=(1-pt.y)*H/2
  const ay=anchor*H/100,ax=bx*W/100
  const joint=right===null?ax:right?Math.max(tx+12,W*.832):Math.min(tx-12,W*.168)
  line.setAttribute('points',[[ax,ay],[joint,ay],[tx,ty]].map(pair=>pair.join(',')).join(' '))
  dot.setAttribute('cx',tx);dot.setAttribute('cy',ty)
 }
}
const save=$('still'),saveLabel=save.innerHTML
save.onclick=async()=>{
 if(saving||blocked||!pose||!view)return
 stopDrive(true);saving=true;lightUI();save.disabled=true;save.textContent='Saving…'
 const tall=portrait, W=tall?2160:3840,H=tall?3840:2160
 const label=route?routeName+'-'+$('trail').value:catalog[key].views[i].id
 const filename=key+'-'+label+(key==='station'?'-'+light:'')+(tall?'-vertical':'')+'-4K.png'
 let failed=false
 try{
  const r=api.renderer
  // Reflected road light samples the opposite half of the image.
  // Full-height strips keep those samples and the bloom aligned across seams.
  const graded=key==='station'&&light!=='day'
  const tw=W/3,th=graded?H:H/3,pad=graded?128:96,py=graded?0:pad,total=graded?3:9
  const tile=new api.T.WebGLRenderTarget(tw+pad*2,th+py*2)
  const buffer=new Uint8Array(tw*th*4),rgba=new Uint8ClampedArray(buffer.length)
  const still=document.createElement('canvas')
  still.width=W;still.height=H
  const ctx=still.getContext('2d',{alpha:false,willReadFrequently:true})
  const original=view,framePose=structuredClone(pose),cam=original.cam.clone(),frozen={...original,cam}
  const frozenDistance=distance,frozenHood=hood,initialLight=light,initialJob=job,initialRoute=route,initialIndex=i
  try{
   await new Promise(done=>setTimeout(done,45))
   for(let n=0;n<total;n++){
    if(distance!==frozenDistance||hood!==frozenHood||job!==initialJob||i!==initialIndex||route!==initialRoute||initialLight!==light||blocked)throw Error('View changed')
    let x=n%3*tw,y=Math.floor(n/3)*th
    save.textContent='Saving '+(n+1)+'/'+total
    original.frame(framePose,W/H)
    cam.copy(original.cam)
    cam.setViewOffset(W,H,x-pad,y-py,tile.width,tile.height)
    api.draw(frozen,tile.width,tile.height,2048,tile,4)
    r.readRenderTargetPixels(tile,pad,py,tw,th,buffer)
    if(r.getContext().isContextLost())throw Error('WebGL interrupted')
    for(let m=0;m<th;m++)rgba.set(buffer.subarray(m*tw*4,(m+1)*tw*4),(th-1-m)*tw*4)
    ctx.putImageData(new ImageData(rgba,tw,th),x,y)
    await new Promise(done=>setTimeout(done,12))
   }
  }finally{
    r.setRenderTarget(null)
    tile.dispose()
    r.resetState()
    request()
  }
  const blob=await new Promise(resolve=>still.toBlob(resolve,'image/png'))
  still.width=still.height=1
  if(!blob||!blob.size)throw Error('Missing PNG data')
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }catch(e){
  failed=true
  console.warn(e)
  save.textContent='4K unavailable'
 }finally{
  saving=false;lightUI()
  if(!failed)save.innerHTML=saveLabel
  else setTimeout(()=>save.innerHTML=saveLabel,4000)
  save.disabled=blocked||!view
 }
}
addEventListener('hashchange',readHash);new ResizeObserver(fit).observe(win);readHash()
