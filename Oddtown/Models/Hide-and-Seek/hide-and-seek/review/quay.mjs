// Quay Road. Three reverse angles share a single street and a single eye-line.
// In metres, +Z is up, north is +Y. The child stays on the shop side of the car.
export function quay(T,k,parked){
 const {box,part}=k
 parked.position.set(21.3,-8.52,.02)
 const wall=part('Quay Road • protected loading bay',[0,0,0],()=>{
   const wall=0xcebb9f,stone=0xe9d6b4,edge=0x386574,cap=0xffcb6d
   // The two returns and the continuous poured core are opaque, including
   // the section behind the open windows and wheel wells of the saloon.
   const run=(x,y,n,side)=>{
     const rect=(dx,dy,z,w,d,h,color)=>box(x+(side?dy:dx),y+(side?dx:dy),z,side?d:w,side?w:d,h,color)
     const len=n*1.18
     rect(0,0,.83,len,.365,1.66,wall)
     rect(0,0,.098,len+.05,.449,.194,edge)
     rect(0,0,1.62,len+.058,.443,.124,stone)
     rect(0,0,1.71,len+.11,.49,.064,edge)
     rect(0,0,1.75,len+.106,.458,.03,cap)
     for(let j=0;j<n;j++){
      const a=1.18*(j-(n-1)/2)
      for(const s of [-1,1]){
       rect(a,s*.185,.864,1.15,.028,1.32,stone)
       rect(a,s*.21,.86,.998,.03,1.14,wall)
       rect(a,s*.228,1.21,.406,.026,.086,edge)
       for(let p of [-.35,.35])rect(a+p,s*.229,1.21,.11,.027,.086,edge)
      }
     }
   }
   run(21.01,-7.196,5,false)
   run(18.32,-8.57,2,true)
   run(23.69,-8.57,2,true)
 })
 parked.attach(wall)
 const ease=(x,a,b)=>{let n=Math.min(1,Math.max(0,(x-a)/(b-a)));return n*n*(3-2*n)}
 return ({i,place,dogs,boy,man,troop,cam})=>{
   const day=i===33
   const kid=()=>boy(day?'tuck':'tuckMouth',19.47,-10.22,-8,{yaw:12,pitch:-9,happy:day},.144)
   const dog=()=>place(day?dogs.calling:dogs.braced,24.16,-3.31,.146,-55,1.14)
   const tire=()=>cam([19.76,-11.57,.681],[19.738,-10.027,.624],76,1.5)
   const bark=()=>cam([23.026,-4.844,.685],[24.013,-3.438,.625],54,-1)
   if(i===17){
     // The escorts travel on a common rail. The lookout remains behind
     // the tyre while that rail passes the end of the loading bay.
     const boyAtRest=kid(),home=boyAtRest.position.clone()
     boyAtRest.revise=(g,key)=>{if(key===17)g.position.copy(home)}
     man('grabbed',25.116,-5.288,0,{yaw:-25})
     troop('left',22.986,-4.528);troop('right',27.246,-4.528)
     return cam([27.377,-11.918,1.161],[25.023,-5.024,1.15],78,-3)
   }
   kid()
   if(i===18)return cam([19.952,-11.496,.756],[19.675,-10.089,.719],62,1)
   dog()
   if(day)return {...tire(),angle:t=>t<.71?tire():t>2.32&&t<3.72?cam([19.952,-11.496,.756],[19.675,-10.089,.719],62,1):bark()}
   const robo=troop('reach',16.50,-7.667,.013,90)
   const body=robo.getObjectByName('Body')
   const joint=n=>robo.getObjectByName(n)
   const pitch=(n,x,y,z)=>joint(n).rotation.set(x*.0174533,y*.0174533,z*.0174533,'ZYX')
   const search=(t)=>{
     const one=ease(t,.78,1.19),two=ease(t,1.18,1.71)
     const recoil=one+.47*two
     const reach=ease(t,0,.346)
     const startled=ease(t,1.23,1.61)-ease(t,1.61,1.925)
     pitch('Body',14+8*reach-11*recoil,1.6*Math.sin(t*7),-28+22*one+43*two+6*startled)
     pitch('UpperArm.L',-51-21*reach+43*recoil,3,-26-18*two)
     pitch('LowerArm.L',-15-13*two,0,-7)
     pitch('Hand.L',17-8*two,0,0)
     pitch('UpperArm.R',18-13*recoil,-4,4-15*two)
     pitch('LowerArm.R',-21-11*one,0,-5)
   }
   if(i===16){
     search(2)
     robo.revise=(g,key,t)=>{
       search(2)
       body.rotation.z-=.22*ease(t,.1,.49)
       body.rotation.x+=.061*ease(t,.53,.85)
     }
     man('wave',25.116,-4.47,-53,{yaw:-3})
     return cam([20.032,-6.326,1.214],[24.653,-4.24,1.053],59,-1)
   }
   search(.21)
   robo.revise=(g,key,t)=>search(t)
   return {...tire(),angle:t=>t<.305?tire():t<.887?bark():cam([18.82,-4.485,1.173],[17.186,-7.591,1.144],67,-2)}
 }
}
