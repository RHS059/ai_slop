// Riviera Hotel. Two cameras share the same closed lobby-facing stair wall.
export function hotel(T,k,stairs){
 const {part,box,rod,orb,cyl}=k
 const walnut=0x783422,rose=0xb15e36,navy=0x123458,mint=0x14756d,brass=0xd08935,gold=0xffcd61
 const x=-17.33,y=-7.32
 stairs.position.y=y
 k.props['Hotel · Ocean lounge'].position.x-=3.47
 const cover=part('Riviera • stair panelling',[x,y,.025],()=>{
  const h=u=>1.26+.67*u
  for(let j=0;j<8;j++){
   const cx=-1.603+j*.626,high=Math.min(2.833,h(cx)+.204)
   box(cx,.77,high/2,.63,.136,high,walnut,0,2)
   for(const s of [-1,1]){
    const z=Math.min(2.758,h(cx)-.22)
    if(z<.32)continue
    box(cx,.77+s*.072,z*.5,.547,.028,z-.145,rose,0,2)
    box(cx,.77+s*.092,z*.5,.465,.031,z-.224,brass)
    box(cx,.77+s*.111,z*.5,.434,.016,z-.267,navy)
    box(cx,.77+s*.121,z*.5,.385,.011,z-.332,mint)
    box(cx,.77+s*.136,z*.5,.126,.02,.126,gold,[0,.785,0],0,.38)
   }
   for(let z of [.043,.129])box(cx,.77,z,.63,.309,.051,z<.1?navy:gold)
  }
  box(.19,.771,1.432,5.03,.301,.116,brass,[0,-.59,0])
 })
 const ease=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 return ({i,kit,dad,school,pupil,troop,cam})=>{
  if(i===3){
   kit('peek',-16.50,-7.204,16,{yaw:11,pitch:-5,roll:10},.025)
   dad('hush',-15.23,-7.337,-43,{yaw:-15,pitch:14},.025)
   return cam([-16.02,-9.773,1.32],[-15.96,-7.25,1.54],90,-2)
  }
  school('bell',-20.89,-2.74,63,{serious:i===34},.025)
  if(i===31)return cam([-17.91,-3.451,1.34],[-20.88,-2.89,1.36],62,1)
  pupil(1,'tuckMouth',-16.47,-7.41,7,.025,{pitch:-6})
  pupil(2,'tuckMouth',-15.56,-7.46,-14,.025,{pitch:-7})
  const watch=troop('march',-14.724,-5.49,.046,-113)
  watch.revise=(g,key,t)=>{
   // Waist leads, then the planted feet pivot towards the second ring.
   const lead=ease(t,.34,.91),spin=ease(t,.59,1.1)
   g.rotation.z=(-36-77*spin)*Math.PI/180
   g.getObjectByName('Body').rotation.z=(-4-73*lead+77*spin)*Math.PI/180
  }
  const inside=cam([-16.01,-9.33,.89],[-15.99,-7.41,.73],80,-2)
  const pivot=cam([-18.457,-3.489,1.574],[-14.949,-5.49,1.376],68,1)
  const outside=cam([-9.931,-4.913,1.562],[-16.427,-4.813,1.379],57,-1)
  return {...inside,angle:t=>t<.487?inside:t<.978?pivot:outside}
 }
}
