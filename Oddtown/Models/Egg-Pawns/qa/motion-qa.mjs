// node motion-qa.mjs path/to/roblox [fps=60] [optional bots module]
// Input is the original /roblox/ client directory containing egghead-review and hide-and-seek.
// No browser, scene edits, output files, or npm install required. Redirect stdout for a JSON report.
// Set PAWN_STRICT=1 to fail on sole drift, hand penetration or sliding.
// Ground tests use actual transformed vertices in actor coordinates relative to the stage,
// excluding authored terrain height changes. They do not test external set collisions.
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const root=resolve(process.argv[2]||'.'), fps=Number(process.argv[3]||60)
const scene=readFileSync(join(root,'hide-and-seek/review/scene.mjs'),'utf8')
const columns=scene.match(/for\(const x of \[-([0-9.]+),0,[0-9.]+\]\)troop\(.+?,47\+x(?:\*([0-9.]+))?,/)
const dx=Number(process.argv[5]||(columns?Number(columns[1])*Number(columns[2]||1):2.628*1.12))
const load=path=>import(pathToFileURL(resolve(root,path)))
const T=await load(existsSync(join(root,'vendor/three.module.min.js'))?'vendor/three.module.min.js':'../vendor/three.module.min.js')
const {robots,moveBot}=await load(process.argv[4]||'hide-and-seek/bots/bots.mjs')
const pilot=await load('egghead-review/robot/world.mjs')
const read=async key=>new Uint8Array(gunzipSync(readFileSync(join(root,'egghead-review',key+'.pack')))).buffer
const bot=await robots(T,{uni:{}},read,pilot)
function extent(mesh,axis){
 const a=mesh.geometry.attributes.position.array,m=mesh.matrixWorld.elements
 let lo=Infinity,hi=-Infinity
 const u=m[axis],v=m[axis+4],w=m[axis+8]
 for(let i=0;i<a.length;i+=3){
   const q=u*a[i]+v*a[i+1]+w*a[i+2];if(q<lo)lo=q;if(q>hi)hi=q
 }
 return [lo+m[axis+12],hi+m[axis+12]]
}
const rows=[]
const f=x=>+x.toFixed(6)
function sample(variant,label,pose,key,duration,extra={},clock=t=>t,index=0,lod='full',lid=1.033){
 const g=bot(pose,lod,lid,variant),rig=g.children[0]
 Object.assign(g.userData,extra)
 const meshes=[],hands=[],feet=[],nodes={}
 rig.traverse(o=>{
  if(!o.isMesh){nodes[o.name]=o;return}
  meshes.push(o)
  if(o.parent.name.startsWith('Foot.'))feet.push(o)
  if(/^(Hand|Thumb|Digit\d)\./.test(o.parent.name))hands.push(o)
 })
 const low=(list,axis=2)=>list.reduce((a,o)=>{const z=extent(o,axis)[0];return z<a.z?{z,part:o.parent.name}:a},{z:Infinity})
 const s={variant,label,pose,key,lod,n:0,maxs:{},mins:{},offGround:0,belowGround:0,penetratingHand:0}
 function track(name,value,t,part){
  const o=[value,t,part]
  if(!s.mins[name]||value<s.mins[name][0])s.mins[name]=o
  if(!s.maxs[name]||value>s.maxs[name][0])s.maxs[name]=o
 }
 const last={},stance={}
 for(let i=0;i<=Math.round(fps*duration);i++){
   const t=i/fps
   g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1)
   moveBot(T,g,key,t,duration,clock(t),index)
   g.updateMatrixWorld(true);s.n++
   assert(g.matrixWorld.elements.every(Number.isFinite))
   for(const n of Object.values(nodes))assert(n.matrixWorld.elements.every(Number.isFinite),label+'/'+n.name+' nonfinite')
   const foot=low(feet),hand=low(hands),sole=foot.z-g.position.z,h=hand.z-g.position.z
   track('sole',sole,t,foot.part);track('hand',h,t,hand.part)
   if(sole<-.001)s.belowGround++
   if(sole>.001)s.offGround++
   if(h<-.001)s.penetratingHand++
   if(key===20||key===21){
     const x=low(meshes,0),maxX=Math.max(...meshes.map(o=>extent(o,0)[1]))
     track('xMin',x.z,t,x.part);track('xMax',maxX,t,'')
     if(!s.x)s.x=[];s.x.push([x.z,maxX])
   }
   for(const foot of feet){
      const side=foot.parent.name
      const y=foot.matrixWorld.elements[13]
      const planted=Math.abs(extent(foot,2)[0]-g.position.z)<.001
      if(planted&&!stance[side])stance[side]=[y,t]
      if(!planted)delete stance[side]
      if(planted&&key===20)track('plantSlideY',Math.abs(y-stance[side][0]),t,side)
   }
   for(const k of ['Hand.L','Hand.R','Foot.L','Foot.R']){
      const v=nodes[k].getWorldPosition(new T.Vector3()).sub(g.position)
      if(i)track(k.split('.')[0]+'Frame',v.distanceTo(last[k]),t,k)
      last[k]=v
   }
 }
 for(const limits of [s.mins,s.maxs])for(const [k,v] of Object.entries(limits)){v[0]=f(v[0]);v[1]=f(v[1])}
 rows.push(s)
 return s
}
const march=[]
for(const v of ['classic','cannon']){
 const classic=v==='classic'
 for(const lod of ['full','far']){
   march.push(sample(v,'march','march',20,3,{},t=>77.5+t,0,lod))
   march.push(sample(v,'halt+turn','turn',21,1.5,{},t=>80.5+t,0,lod))
 }
 sample(v,'street procession','march',1,3,{procession:true})
 sample(v,'arrival','stand',10.25,5,{},t=>(classic?49.19:49.61)+t,classic?0:1,classic?'full':'far')
 sample(v,'teacher','march',34,5,{chase:{start:0,turn:-101.1}})
 sample(v,'mayor','march',35,5,{chase:{start:169,turn:-169,curve:true}})
 sample(v,'dog','march',36,8,{chase:{start:0,turn:90},pursuer:true})
 sample(v,'stand','stand',0,0)
}
for(const p of ['left','right'])sample('classic','escort '+p,p,16,4,{procession:true})
sample('classic','approach','stand',13.5,1)
sample('classic','lid','reach',14,1,{},t=>61+t,0,'full',1.375)
sample('classic','release','listen',15,3.5,{},t=>62+t,0,'full',1.375)
for(const height of [1.027,1.12])sample('classic','sequel reach '+height,'reach',0,0,{},x=>x,0,'full',height)
const adjacency=[]
for(const a of march) for(const b of march){
 if(a.key!==b.key||a.lod!==b.lod||a.variant===b.variant)continue
 const gaps=a.x.map(([_,r],j)=>dx+b.x[j][0]-r)
 const worst=Math.min(...gaps)
 adjacency.push({key:a.key,lod:a.lod,left:a.variant,right:b.variant,minProjectedGap:f(worst),t:f(gaps.indexOf(worst)/fps)})
}
for(const s of rows)delete s.x
const errors=[]
for(const row of rows){
 const id=row.variant+' '+row.label+' '+row.lod
 if(row.offGround||row.belowGround)errors.push(id+' sole offset exceeds 1 mm')
 if(row.penetratingHand)errors.push(id+' hand penetrates actor plane')
 if((row.maxs.plantSlideY?.[0]||0)>.003)errors.push(id+' march slip exceeds 3 mm')
}
if(process.env.PAWN_STRICT==='1'&&errors.length)process.exitCode=1
console.log(JSON.stringify({fps,columnSpacing:dx,errors,notes:'All measurements in m and s. Units in actor coordinates. March gaps project the two adjacent silhouettes on the X axis. Positive gaps guarantee separation. Chase tests of Cannon are synthetic. Teacher, mayor and dog use Classic in production.',rows,adjacency},null,2))
