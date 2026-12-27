import * as T from './vendor/three.module.min.js'
import {loadWorld} from './core.mjs'
import {circuit as r} from './station/ringroad.mjs'
import {driveRoute,locate,duration,position,clock} from './station/drive.mjs'
import {strict as assert} from 'node:assert'
const v=await loadWorld(T,'station'),line=driveRoute(T)
const cars=v.k.root.children.filter(o=>/^Traffic · [0-7]$/.test(o.name))
assert.equal(cars.length,8)
const points=[]
let least=Infinity, headway=Infinity
for(let i=0;i<=1600;i++){
 const s=position(duration*i/1600)
 assert(Math.abs(clock(s)-i*duration/1600)<.000001)
 v.k.traffic(s)
 for(const tall of [false,true])for(const hood of [false,true]){
  const f=line.pose(s,tall,0,0,hood)
  assert([...f.eye,...f.aim,f.fov].every(Number.isFinite))
 }
 cars.forEach((car,n)=>{
  if(!i)points[n]=car.position.clone()
  if(i===1600)assert(points[n].distanceTo(car.position)<.00001)
  for(let j=0;j<n;j++){
   const d=cars[j].position.distanceTo(car.position)
   if((n<4)===(j<4))headway=Math.min(headway,d)
   else least=Math.min(least,d)
  }
 })
}
for(let dir of [1,-1]){
 const a=locate(0,dir,2.7),b=locate(r.size,dir,2.7)
 assert(Math.abs(a.yaw-b.yaw)<1e-6)
 assert(Math.abs(a.pitch-b.pitch)<1e-6)
}
assert(least>2.05&&headway>6)
console.log('8 cars, closed circuit. Centre distances in metres', {opposing:least,sameLane:headway})
for(let [x,y,z,w] of [[0,-5,1.8,0],[47,25,6.4,1],[0,10,70,1]]){
 v.frame({eye:[x,y,z],aim:[0,0,0],fov:52},16/9)
 assert.equal(v.k.uni.expansion.value,w)
}
v.release()
