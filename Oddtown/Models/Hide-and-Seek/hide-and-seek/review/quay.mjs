import {avenue} from '../../egghead-review/station/downtown.mjs?v=11'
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
 const angle=d=>Math.min(Math.PI*.5,Math.max(0,d/13))
 const coord=(d,r,z=0)=>avenue(d,r,z)
 const turnTime=t=>ease(t,1.39,2.02)
 function dogD(t){
   const x=Math.max(0,t-1.64)
   return 2.6+4.16*(x<.5?x*x:x-.25)
 }
 function uphill(g,d,r,spin=1){
   const h=angle(d)
   const ground=coord(d,r,.023),rise=coord(d+.08,r)[2]-coord(d-.08,r)[2]
   const yaw=(-87*Math.PI/180)*(1-spin)+(Math.PI*.5+h)*spin
   g.position.set(...ground)
   g.rotation.set(-Math.atan(rise/.16)*(2*spin-1),.056*Math.sin(Math.PI*spin),yaw,'ZXY')
 }
 return ({i,place,dogs,boy,man,troop,cam,june,finn})=>{
   const day=i===33
   const kid=()=>boy(day?'tuck':'tuckMouth',19.47,-10.22,-8,{yaw:12,pitch:-9,happy:day},.144)
   const tire=()=>cam([19.76,-11.57,.681],[19.744,-10.027,.624],76,1.5)
   const bark=()=>cam([34.56,-6.68,.88],[36.01,-5.64,.86],54,-1)
   const wide=cam([15.92,-6.35,3.26],[24.8,-7.69,.93],63,1)
   kid()
   if(i===18)return cam([19.952,-11.496,.756],[19.675,-10.089,.719],62,1)
   if(day){
     place(dogs.calling,36.22,-5.53,.263,-87,1.14)
     return {...tire(),angle:t=>t<.71?tire():t<.99?wide:t>2.32&&t<3.72?cam([19.952,-11.496,.756],[19.675,-10.089,.719],62,1):t>4.9?cam([32.55,-7.55,1.09],[36.19,-5.59,.94],41,1):bark()}
   }
   const age=t=>t+(i===17?7.5:i===16?5:0)
   const pup=place(dogs.braced,36.22,-5.53,.263,-87,1.14)
   pup.revise=(g,key,t)=>{
     const a=age(t),bob=g.position.z-.263
     uphill(g,dogD(a),1.749+.714*ease(a,1.61,3.01)+.634*(ease(a,4.97,6.07)-ease(a,6.86,7.38)),turnTime(a))
     g.position.z+=bob+.139*(ease(a,5.71,5.84)-ease(a,7,7.13))
   }
   // The searcher stays in the uphill lane. The guards descend in the
   // opposite lane with their palms and the moving fabric on one frame.
   const robo=troop('march',20.24,-5.514,.013,0)
   robo.userData.chase={start:0,turn:90,offset:0}
   robo.userData.pursuer=true
   robo.revise=(g,key,t)=>{
     const a=age(t)
     if(a<1.7)return
     const d=5.86*(a-1.56)-13.76-1.34*Math.max(0,a-5.4)
     uphill(g,Math.min(d,34),1.986+.46*ease(d,-4,4)+.93*ease(d,13.8,17.2)-.79*ease(d,23,25))
     if(d>33)g.visible=false
     else g.visible=true
   }
   const convoy=t=>21.7-1.26*(t-6.42)
   const lane=-.96
   function downhill(g,back,cross,phase=0){
     g.userData.procession={phase}
     g.revise=(o,key,t)=>{
       const a=age(t),d=convoy(a)+back
       const heading=angle(d),[x,y,z]=coord(d,lane,.024)
       const ground=coord(d+.1,lane)[2]-coord(d-.1,lane)[2]
       const slope=Math.atan(ground/.2)
       o.position.set(x,y,z)
       o.rotation.set(slope,0,heading-Math.PI/2,'ZXY')
       o.translateX(cross)
       if(o.name.startsWith('Egg Robo / ')&&back===0)o.translateY(.76)
     }
     return g
   }
   downhill(man('grabbed',0,0,0,{yaw:4,serious:true}),0,0)
   downhill(troop('left',0,0),0,-2.086)
   downhill(troop('right',0,0),0,2.086)
   downhill(june('grabbed',0,0,0,{yaw:15,serious:true}),3.16,.56,.43)
   downhill(finn('grabbed',0,0,0,{yaw:-12,serious:true}),5.19,-.34,.74)
   downhill(troop('march',0,0,0,0,false,'cannon'),7.42,.49,.22)
   const turn=cam([23.78,-6.8,2.7],[20.55,-6.11,1.18],75,2)
   const shot=(eye,aim,fov,roll=0)=>({...cam(eye,aim,fov,roll),locked:true})
   return {...wide,angle:t=>{
     const a=age(t),d=dogD(a),march=convoy(a)
     if(a<.43)return tire()
     if(a<.98)return bark()
     if(a<1.385)return turn
     if(a<2.73)return shot(coord(d-1.53,-.88,.78),coord(d,1.98,.47),43,1.2)
     if(a<4.09){
       const q=5.86*(a-1.56)-13.76
       return shot(coord(q-5.38,.74,3.03),coord(q+2.67,2.67,1.48),46,-1)
     }
     if(a<5)return shot(coord(d+3.54,1.28,.78),coord(d,2.23,.687),43,-1.2)
     if(a<6.14){
       const f=a-5
       return shot(coord(15.03-1.48*f,3.01,2.12),coord(march+.62,.13,.834),64-4*f,1)
     }
     if(a<7.5){
       const f=ease(a,6.14,7.5)
       return shot(coord(15.84+2.81*f,.52,6.69),coord(march-.21+3.98*f,1.04+.09*f,.79),72-3*f,-1.5)
     }
     if(a<8.56)return shot(coord(march-1.96,.07,1.391),coord(march,-.028,1.426),53,2)
     return shot(coord(march-4.65,2.63,1.446),coord(march+.54,-.69,1.34),58,1.35)
   }}
 }
}
