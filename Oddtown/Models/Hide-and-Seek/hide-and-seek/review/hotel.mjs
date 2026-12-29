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
  school('bell',-32.41,-2.79,85,{serious:i===34},.018)
  const bell=cam([-29.13,-3.79,1.52],[-32.33,-3.09,1.43],59,1)
  const long=cam([-16.27,-4.44,1.61],[-26,-3.67,1.35],43,-1)
  if(i===31)return {...long,angle:t=>t<.53?long:bell}
  pupil(1,'tuckMouth',-16.47,-7.41,7,.025,{pitch:-6})
  pupil(2,'tuckMouth',-15.56,-7.46,-14,.025,{pitch:-7})
  const watch=troop('march',-15.92,-5.17,.046,0)
  watch.userData.chase={start:0,turn:-101.1}
  const inside=cam([-16.01,-9.33,.89],[-15.99,-7.41,.73],80,-2)
  const pivot=cam([-19.21,-5.47,1.52],[-16,-5.64,1.27],77,1)
  return {...long,angle:t=>{
    if(t<.45)return inside
    if(t<1.01)return bell
    if(t<1.67)return pivot
    const d=Math.max(0,t-1.56)*3.58
    const a=Math.min(d,7.34)
    if(t<3.49)return {...cam([-11.46-a*.87,-3.58+.105*a,2.29],[-17.06-a,-4.95+.203*a,.88],60,-1),locked:true}
    return {...cam([-18.65-(d-7)*1.032,-5.48+.042*(d-7),2.92],[-24.21-(d-7),-3.76+.125*(d-7),.98],58,1.4),locked:true}
  }}
 }
}
