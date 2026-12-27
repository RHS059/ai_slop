// Static triangle vs. oriented swept traffic envelope. Exclude rolling stock and the UI.
import * as T from './vendor/three.module.min.js'
import {loadWorld} from './core.mjs'
import {circuit as r} from './station/ringroad.mjs'
import {lane,locate,duration,position,clock} from './station/drive.mjs'
const v=await loadWorld(T,'station'),U=T.Vector3
let n=0,p=new U(),q=new U(),a=new U(),b=new U(),c=new U(),norm=new T.Triangle(a,b,c),gnd=new T.Ray(new U(),new U(0,0,-1))
const grid=new Map(),key=(x,y)=>x*1000+y
// Build only cells near the right of way.
for(let s=0;s<r.size;s+=.3){
 let [x,y]=r.pt(s)
 for(let i=Math.floor(x)-5;i<=x+5;i++)for(let j=Math.floor(y)-5;j<=y+5;j++)grid.set(key(i,j),[])
}
const origin=new U(),verts=[a,b,c]
v.scene.updateMatrixWorld(true)
function unpack(o,j){
 const g=o.geometry
 for(let i=0;i<3;i++)verts[i].fromBufferAttribute(g.attributes.position,g.index?g.index.getX(j+i):j+i).applyMatrix4(o.matrixWorld)
}
const lo=new U(),hi=new U()
v.scene.traverseVisible(o=>{
 if(!o.isMesh||!o.layers.isEnabled(2))return
 const g=o.geometry
 const count=g.index?.count||g.attributes.position.count
 for(let j=0;j<count;j+=3){
   unpack(o,j);lo.copy(a).min(b).min(c);hi.copy(a).max(b).max(c)
   if(lo.z>20||hi.z<-.2||lo.x>52||hi.x< -115||lo.y>102||hi.y< -62)continue
   const f={o,j,Z:hi.z,z:lo.z,id:n++}
   for(let x=Math.floor(lo.x);x<=hi.x;x++)for(let y=Math.floor(lo.y);y<=hi.y;y++)grid.get(key(x,y))?.push(f)
 }
})
let collisions={},gaps=[],worst=0,under=0
const inv=new T.Matrix4(),mat=new T.Matrix4(),rot=new T.Euler(),swept=new T.Box3(new U(-.999,-2.132,.189),new U(.999,2.132,2.192)),coll=new U()
const visits=new Int32Array(n).fill(-1)
let k=0
for(let d of [1,-1])for(let s=0;s<r.size;s+=.125){
 const {pos,pitch,yaw}=locate(s,d,2.57)
 if(!Number.isFinite(yaw+pitch+pos[2])||Math.abs(position(clock(s))-s)>.00001)throw Error('Invalid interpolation')
 mat.makeRotationFromEuler(rot.set(pitch,0,yaw,'ZYX'));mat.setPosition(...pos);inv.copy(mat).invert()
 const [X,Y,Z]=pos;k++
 for(let x=Math.floor(X-2.46);x<=X+2.46;x++)for(let y=Math.floor(Y-2.46);y<=Y+2.46;y++){
  for(let f of grid.get(key(x,y))||[]){
    if(f.z>Z+2.88||f.Z<Z-.48||visits[f.id]===k)continue
    visits[f.id]=k
    unpack(f.o,f.j)
    a.applyMatrix4(inv);b.applyMatrix4(inv);c.applyMatrix4(inv)
    if(swept.intersectsTriangle(norm)){
     const id=f.o.name+':'+d
     collisions[id]=[collisions[id]?.[0]??s,s]
    }
  }
 }
 for(let x of [-.71,.71])for(let y of [-1.29,1.29]){
  p.set(x,y,0).applyMatrix4(mat)
  gnd.origin.copy(p);gnd.origin.z+=.185
  let high=-Infinity
  for(let f of grid.get(key(Math.floor(p.x),Math.floor(p.y)))||[]){
    if(f.z>p.z+.185||f.Z<p.z-.28)continue
    unpack(f.o,f.j)
    if(gnd.intersectTriangle(a,b,c,false,q))high=Math.max(high,q.z)
  }
  if(!isFinite(high)||high<p.z-.126)gaps.push([s,d,x,y,p.z-high])
  worst=Math.max(worst,p.z-high)
  under=Math.max(under,high-p.z)
 }
}
console.log('positions',k,'tyre checks',k*4,'gaps',gaps.length,'first',gaps.slice(0,3),'vert mm',Math.round(1000*worst),Math.round(1000*under),'traffic cycle',duration,'sec')
console.log('obstructions',collisions)
if(gaps.length||Object.keys(collisions).length)process.exitCode=1
