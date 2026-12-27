import * as T from './vendor/three.module.min.js'
import {readFileSync,existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {gunzipSync} from 'node:zlib'
import {loadWorld,carrierZ} from './core.mjs'
import {driveRoute} from './station/drive.mjs'
import {makePaths} from './station/walk.mjs'
import {catalog} from './catalog.mjs'
const path=s=>new URL(s,import.meta.url)
const view=await loadWorld(T,'station',async file=>new Uint8Array(gunzipSync(readFileSync(path(file+'.pack')))).buffer)
const {k,cam}=view
const modes=['day','dusk','night']
const ship=view.places.carrier
const count=k.root.children.length
const cars=k.root.children.filter(o=>/^Traffic · [0-7]$/.test(o.name))
const fleet=()=>cars.map(o=>[...o.position,...o.quaternion,o.visible])
const shipState=()=>[ship.k.uni.night.value,ship.k.uni.sundown.value,...ship.k.uni.key.value,...ship.k.uni.mist.value]
const original=shipState()
assert.equal(ship.scene,view.scene)
assert.equal(ship.deckZ,carrierZ)
assert.equal(cars.length,8)
for(const set of [view,ship]){
 assert.deepEqual(JSON.parse(JSON.stringify(set.views)),catalog[set.id].views)
 for(const v of set.views)for(const p of ['','p-'])assert.ok(existsSync(path(set.id+'/review/'+p+v.id+'.webp')))
}
let n=0
function test(mode,p,tall){
 const aspect=tall?9/16:16/9
 view.frame(p,aspect)
 const shots=[...cam.matrixWorld.elements,...cam.projectionMatrix.elements]
 const before=fleet(),distance=k.stationing
 k.setTime(mode)
 view.frame(p,aspect)
 k.prepareLight(cam)
 assert.deepEqual(shots,[...cam.matrixWorld.elements,...cam.projectionMatrix.elements])
 assert(shots.every(Number.isFinite))
 assert.equal(k.stationing,distance)
 assert.deepEqual(before,fleet())
 assert.equal(k.timeOfDay,mode)
 assert.equal(k.uni.night.value,+(mode==='night'))
 assert.equal(k.uni.sundown.value,+(mode!=='day'))
 assert.equal(k.props['Coast · palm uplights'].visible,mode==='night')
 assert.equal(k.props['Skyway · running lights'].visible,mode==='night')
 assert.equal(k.root.children.length,count)
 assert.deepEqual(shipState(),original)
 n++
}
for(const [i] of view.views.entries())for(const tall of [false,true]){
 const pose=view.pose(i,tall)
 for(const m of modes)test(m,pose,tall)
}
const line=driveRoute(T)
for(let i=0;i<1448;i++){
 const s=line.position(i*line.duration/1448),hood=i%4>=2,tall=!!(i%2)
 const p=line.pose(s,tall,.045,-.035,hood)
 k.traffic(s,hood)
 test(modes[i%3],p,tall)
 assert.equal(k.props['Traffic · 0'].visible,!hood)
}
for(const walk of Object.values(makePaths(T)))for(const d of walk.marks)for(const mode of modes){
 test(mode,walk.pose(d,false,-.1,.05),false)
}
view.use('carrier')
assert.equal(k.root.visible,false)
assert.deepEqual(shipState(),original)
view.use('station')
assert.equal(k.timeOfDay,'night')
k.setTime('sunset')
assert.equal(k.timeOfDay,'dusk')
k.setTime('day')
assert.equal(k.root.children.length,count)
view.release()
console.log('Passed',n,'lighting changes across',view.views.length,'Station Square cameras, the full drive and both walks. Carrier isolated.')
