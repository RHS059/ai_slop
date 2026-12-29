// node formation-qa.mjs path/to/roblox [fps=60] [optional bots module] [column spacing in m]
// Set PAWN_STRICT=1 for a conservative box-overlap gate.
// Tests individual articulated part world-space boxes using all transformed vertices.
// Positive values are guaranteed axis-aligned projected separation. Negative values need closer inspection.
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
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
const pair=(a,b)=>Math.max(...['x','y','z'].flatMap(k=>[b.min[k]-a.max[k],a.min[k]-b.max[k]]))
const span=mesh=>new T.Box3().setFromObject(mesh,true)
for(const [a,b] of [['classic','cannon'],['cannon','classic']]){
 const A=bot('march','full',1.033,a),B=bot('march','full',1.033,b)
 const p=[],q=[]
 A.traverse(o=>{if(o.isMesh)p.push(o)})
 B.traverse(o=>{if(o.isMesh)q.push(o)})
 let result={gap:Infinity},bad=0
 for(let frame=0;frame<=fps*4.5;frame++){
  const t=frame/fps
  A.position.set(0,0,0);B.position.set(dx,0,0)
  for(const g of [A,B]){
    moveBot(T,g,t<3?20:21,t%3,3,77.5+t)
    g.updateMatrixWorld(true)
  }
  const pbox=p.map(span),qbox=q.map(span)
  let best=Infinity
  for(let i=0;i<p.length;i++)for(let j=0;j<q.length;j++){
    const z=pair(pbox[i],qbox[j]);best=Math.min(best,z)
    if(z<result.gap)result={gap:z,clock:t,left:p[i].name,right:q[j].name}
  }
  if(best<0)bad++
 }
 if(process.env.PAWN_STRICT==='1'&&bad)process.exitCode=1
 console.log(JSON.stringify({...result,columnSpacing:dx,badFrames:bad}))
}
