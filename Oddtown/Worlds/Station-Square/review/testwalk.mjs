import * as T from './vendor/three.module.min.js'
import {loadWorld} from './core.mjs'
import {makePaths} from './station/walk.mjs'
const view=await loadWorld(T,'station')
const paths=makePaths(T)
const grid=new Map(),verts=Array.from({length:3},()=>new T.Vector3()),key=(x,y)=>x*1000+y
view.scene.traverse(o=>{
 if(!o.isMesh||!o.layers.isEnabled(2))return
 let {geometry:g}=o
 const n=g.index?.count||g.attributes.position.count
 for(let j=0;j<n;j+=3){
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
    for(let a=0;a<3;a++){
     const p=verts[a].fromBufferAttribute(g.attributes.position,g.index?g.index.getX(j+a):j+a).applyMatrix4(o.matrixWorld)
     x=Math.min(x,p.x);y=Math.min(y,p.y);z=Math.min(z,p.z);X=Math.max(X,p.x);Y=Math.max(Y,p.y);Z=Math.max(Z,p.z)
    }
    if(z>7.35||Z<-.75||y>62||Y< -42||x>52||X< -82)continue
    for(let a=Math.floor(x-.29);a<=X+.29;a++)for(let b=Math.floor(y-.29);b<=Y+.29;b++){
      let k=key(a,b);if(!grid.has(k))grid.set(k,[])
      grid.get(k).push([x,y,z,X,Y,Z,j,o])
    }
 }
})
for(let [name,path]of Object.entries(paths)){
 const hits={},gaps=[]
 for(let s=0;s<path.size;s+=.1){
   const p=path.at(s),start=p.clone();start.z+=.26
   const ray=new T.Ray(start,new T.Vector3(0,0,-1)),q=new T.Vector3()
   let ground=-Infinity
   for(let [x,y,z,X,Y,Z,j,o] of grid.get(key(Math.floor(p.x),Math.floor(p.y)))||[]){
     if(z>p.z+1.93||p.x<x-.28||p.x>X+.28||p.y<y-.28||p.y>Y+.28)continue
     const g=o.geometry
     verts.forEach((v,i)=>v.fromBufferAttribute(g.attributes.position,g.index?g.index.getX(j+i):j+i).applyMatrix4(o.matrixWorld))
     if(ray.intersectTriangle(...verts,false,q))ground=Math.max(ground,q.z)
     if(Z<p.z+.245)continue
     const tri=new T.Triangle(...verts)
     for(let h=.52;h<=1.85;h+=.22){
       let pt=p.clone();pt.z+=h
       if(tri.closestPointToPoint(pt,q).distanceTo(pt)<.273){
        const spec=hits[o.name]??={first:s.toFixed(2),start:p.toArray().map(n=>n.toFixed(2))}
        spec.last=s.toFixed(2);spec.end=p.toArray().map(n=>n.toFixed(2));spec.height=+h.toFixed(2);break
       }
     }
   }
   if(!isFinite(ground)||ground<p.z-.185)gaps.push([s,p.toArray(),ground])
 }
 console.log(name,path.size,path.marks,hits,'gaps',gaps.length,gaps[0],gaps.at(-1))
}
