// Emissive trim follows the built structures. Additional illumination has the same occlusion
// and camera transforms as the existing road, even on the skyway grade and return bridge.
import {circuit as r} from './ringroad.mjs'
export function lights(T,k){
 const {part,ring,cyl,quad}=k
 const neon=0x28eaff,orchid=0xff219e,iris=0x855bff
 const lamps=[]
 const cars=[]
 const cold=0x9decff
 // Record only the attributes affected by night. Preserve each original buffer
 // and its GPU identity instead of allocating new meshes on every switch.
 const patches=[]
 function buffer(a){
   const patch={a,day:a.array,night:a.array.slice()}
   patches.push(patch)
   a.array=patch.night
 }
 function patch(a){buffer(a.fx);buffer(a.pigment)}
 function sway(c){
   const a=c.geometry.attributes
   if(!a.fx)return
   buffer(a.fx)
   for(let j=0;j<a.fx.count;j++){
    if(a.fx.getX(j)===1&&a.position.getZ(j)>4.5)a.fx.setX(j,88)
   }
 }
 for(const o of k.root.children.slice()){
  if(o.name.includes('swan light')){
    const side=Number(o.name.split(' ').at(-1))
    const s=Number(o.name.split(' ').at(-2))
    const [x,y,z]=r.pt(s,-side*(r.width(s)+.342-1.5),s<400?6.54:4.856)
    let h=side<0?0x8194ff:0x52ddff
    for(const c of o.children)if(c.isMesh)sway(c)
    lamps.push({p:[x,y,z-.104],h})
  }
  if(o.name.match(/^Traffic · [0-7]$/))cars.push(o)
  if(o.name.match(/^High City · (Office|Landmark) /)){
   // Inset limited sections of the fascia in light, retaining the original tier profiles.
   const idx=+o.name.split(' ').at(-1)
   const a=o.children.find(c=>c.isMesh)?.geometry.attributes
   if(!a?.fx||!Number.isInteger(idx))continue
   patch(a)
   const {fx,position,normal,pigment}=a
   const C=[[.03,1.01,1.53],[1.55,.054,.608],[.58,.19,1.51],[.14,.69,1.72]][idx%4]
   for(let j=0;j<fx.count-5;j+=6){
    if(fx.getX(j)!==0||fx.getX(j+5)!==0||Math.abs(normal.getZ(j))>.01)continue
    const lo=position.getZ(j),hi=position.getZ(j+5)
    const L=Math.hypot(position.getX(j+1)-position.getX(j),position.getY(j+1)-position.getY(j))
    if(L<.087||hi-lo<.079||hi-lo>.26||hi<2.4||lo>46)continue
    if(lo<10.&&idx%3!==0)continue
    if(lo%1<.33&&idx%2===0)continue
    for(let n=0;n<6;n++){
       fx.setX(j+n,85)
       pigment.setXYZ(j+n,...C)
    }
   }
  }
 }
 const rail=part('Skyway · running lights',[0,0,0],()=>{
   for(const [s0,s1] of [[r.ramp+1,r.coast-17],[r.arch+17,r.gate-2]]){
    for(let m of [-1,1]){
      const col=m<0?neon:orchid
      const pt=(s,z)=>r.pt(s,m*(r.width(s)+.037),z)
      for(let j=s0;j<s1-.5;j+=6.785){
       const edge=Math.min(j+5.52,s1)
       for(let i=j;i<edge-.01;i+=.69){
         const end=Math.min(i+.69,edge)
         quad(pt(i,.404),pt(end,.404),pt(end,.456),pt(i,.456),col,85)
       }
      }
    }
   }
 })
 // Actual ground lamps at the base of each palm. The bark and fronds pick up that hue.
 const bases=[]
 for (const palm of k.root.children.filter(o=>o.name.includes('Ocean Drive · palm '))){
    const id=Number(palm.name.split(' ').at(-1))
    const h=id<18?neon:id<34?orchid:iris
    const [x,y,z]=palm.position.toArray()
    bases.push({x,y,z,h})
    const g=palm.children[0].geometry
    const a=g.attributes
    patch(a)
    for(let j=0;j<a.fx.count;j++){
      const pattern=a.fx.getX(j)
      const c=a.pigment
      const shade=.59*c.getY(j)+.41*c.getX(j)
      a.fx.setX(j,pattern===3?87:86)
      c.setXYZ(j,(h>>16)/255*shade,((h>>8)&255)/255*shade,(h&255)/255*shade)
    }
 }
 const palms=part('Coast · palm uplights',[0,0,0],()=>{
   for(const {x,y,z,h} of bases){
      cyl(x,y,z+.15,.44,.134,0x181f37,16)
      ring(x,y,z+.237,.34,.052,h,0,88,0,20)
   }
 })
 // Lens bloom is bound to the lamp positions, including lights on moving cars.
 k.fx.draw((t,stamp)=>{
   if(!k.uni.night.value)return
   for(const {p,h} of lamps){
     stamp(p,h,.814,.313,0,.81)
     stamp(p,h,.35,.318,0,.56)
     stamp(p,h,.985,.316,0,.077)
   }
   for(const {x,y,z,h} of bases)stamp([x,y,z+.36],h,.93,.241,0,.546)
   for(const c of cars){
     if(!c.visible)continue
     const yaw=c.rotation.z
     const azi=new T.Vector3(-Math.sin(yaw),Math.cos(yaw),0)
     const dp=new T.Vector3().subVectors(k.localCam.position,c.position).normalize().dot(azi)
     for(let side of [-1,1]){
       const local=dp>0?[.528*side,2.089,.493]:[.542*side,-2.105,.662]
       const p=new T.Vector3(...local).applyQuaternion(c.quaternion).add(c.position).toArray()
       if(dp>.0){
         stamp(p,cold,.51,.873*dp)
         stamp(p,cold,.942,.296*dp,0,.071)
       }else{
         stamp(p,0xff0843,.275,-.38*dp,0,.48)
         stamp(p,0xff1045,.46,-.27*dp,0,.085)
       }
     }
   }
 })
 const m=k.root.children.find(o=>o.name.includes('flash, embers'))
 m.material.fragmentShader=m.material.fragmentShader.replace('float a=mix(1.,.86,smoothstep(0.,.56,d));','float a=exp(-d*d*3.4);').replace('a=mix(a,.42,smoothstep(.56,.81,d));','')
 let enabled=true
 return on=>{
   if(enabled===on)return
   enabled=on
   palms.visible=rail.visible=on
   for(const {a,day,night} of patches){
     a.array=on?night:day
     a.needsUpdate=true
   }
   if(!on)k.fx.seek(k.uni.time.value)
 }
}
