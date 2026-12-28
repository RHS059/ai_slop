import {car} from '../../egghead-review/station/motors.mjs'
import {unpack} from '../../egghead-review/mesh.mjs'
import {lettering} from '../../egghead-review/carrier/type.mjs'
export async function sets(T,v,read) {
 const k=v.k,{box,rod,cyl,orb,hoop,ring,part,face,curve,tint}=k
 const gold=0xffc24d,brass=0xbd7329,ivory=0xffecd0,teal=0x117573,green=0x095561,navy=0x102338,leather=0x9e4827,red=0xf33222
 const sides=[-1,1]
 if(!k.type)lettering(T,k)
 k.props['Words left · frame'].visible=false
 k.props['Luggage trolley'].visible=false
 for(let i=0;i<8;i++)k.props['Traffic · '+i].visible=false
 k.props['Traffic · 0'].position.x=-170
 const trims=(x,y,z)=>{cyl(x,y,z,.051,.076,gold,16);ring(x,y,z-.032,.049,.007,brass)}
 const stairs=part('Riviera • mezzanine stair',[-17.33,-7.62,.025],()=>{
   for(let j=0;j<15;j++){
     const x=(j-7)*.29,z=.194*(j+1)
     box(x,0,z-.06,.31,1.77,.105,ivory,0,5)
     box(x-.144,0,z-.022,.034,1.79,.041,gold)
     box(x+.109,0,z+.066,.052,1.69,.175,0x875135,0,2)
     box(x,0,z+.008,.29,1.14,.016,0x214877)
     for(let s of sides){
       box(x,s*.498,z+.017,.291,.036,.013,gold)
       if(j%2===0){
        cyl(x,s*.825,z+.43,.027,.864,brass,12);trims(x,s*.825,z+.084);trims(x,s*.825,z+.72)
        orb(x,s*.825,z+.86,.082,.077,.084,gold,0,0,.34,2)
       }
     }
   }
   for(let s of sides){
    box(0,s*.787,1.24,5.27,.14,.218,0x17324f,[0,-.59,0])
    rod([-2.04,s*.825,1.059],[2.074,s*.825,3.796],.065,0x894227,18)
    for(let z of [.23,.36,.55])rod([-2.04,s*.825,z+.194],[2.04,s*.825,z+2.91],.015,gold,10)
   }
   box(2.81,0,2.97,1.34,1.88,.206,0x162e5a);box(2.81,0,3.085,1.34,1.88,.038,ivory)
   for(let y of [-.68,.68]){
    cyl(3.1,y,1.49,.121,2.93,0x225974,16)
    for(let z of [.18,2.78])cyl(3.1,y,z,.175,.247,brass,16)
   }
 })
 let lid
 const trolley=part('Bay Line • steamer trunk',[.025,-1.77,0],()=>{
   for(let x of [-.657,.657])for(let s of sides){
     let y=s*.408
     face(x,y,.127,.12,.078,navy);face(x,y+.044*s,.127,.073,.023,brass)
     face(x,y+.065*s,.127,.041,.022,ivory)
     box(x,y,.236,.135,.175,.067,brass)
   }
   box(0,0,.264,1.943,1.127,.097,navy);box(0,0,.304,1.91,1.091,.061,gold)
   box(0,0,.34,1.788,1.02,.066,leather,0,2)
   for(let s of sides){
     box(s*.863,0,.66,.076,1.06,.64,teal)
     box(0,s*.5,.66,1.738,.067,.64,green)
     for(let x of [-.84,-.507,.507,.84]){
       box(x,s*.54,.656,.098,.032,.65,leather,0,2)
       for(let z of [.427,.866])face(x,s*.561,z,.019,.021,gold,12)
     }
     for(let z of [.369,.955]){
      box(0,s*.531,z,1.827,.053,.043,gold)
      box(s*.897,0,z,.028,1.074,.043,brass)
      for(let t of sides)box(s*.843,t*.543,z+.022,.119,.048,.122,brass)
     }
     box(s*.524,-.562,.882,.146,.031,.163,brass)
     box(s*.524,-.585,.9,.085,.029,.111,gold)
     face(s*.524,-.61,.905,.015,.028,navy)
     rod([.924,s*.374,.278],[.924,s*.374,1.117],.025,brass,16)
     rod([.924,s*.374,1.117],[1.078,s*.374,1.237],.025,brass,16)
   }
   rod([1.078,-.374,1.237],[1.078,.374,1.237],.033,leather,16)
   box(0,-.552,.681,.794,.03,.318,brass);box(0,-.571,.681,.761,.021,.287,navy)
   k.type('BAY LINE',0,-.592,.69,.604,.149,ivory,0,.009)
   for(let x of [-.317,.317])for(let z of [.58,.776])face(x,-.595,z,.012,.015,gold,12)
   lid=part('Bay Line • hinged lid',[0,.526,.979],()=>{
     box(0,-.526,.062,1.826,1.103,.118,teal)
     box(0,-.533,.136,1.813,1.059,.048,green)
     box(0,-1.074,.027,1.824,.041,.049,gold)
     for(let x of [-.844,-.523,.523,.844]){
       box(x,-.53,.163,.098,1.093,.025,leather)
       box(x,-1.085,.084,.101,.036,.16,leather)
       for(let y of [-1.046,-.054])cyl(x,y,.177,.021,.013,gold,12)
     }
     for(let s of sides){
       box(s*.897,-.531,.028,.038,1.103,.061,gold)
       box(s*.524,-1.087,.025,.079,.041,.119,brass)
       rod([s*.431,0,.013],[s*.623,0,.013],.041,gold,16)
     }
     box(0,-.535,-.001,1.633,.948,.036,0x603623,0,2)
   })
 })
 const alarm=part('Clock plaza • warning horns',[1.44,.63,0],()=>{
   cyl(0,0,1.21,.055,2.412,navy,16)
   for(let z of [.17,.387,1.68,1.83,2.243,2.418])cyl(0,0,z,.084,.102,brass,12)
   cyl(0,0,.207,.186,.373,green,16,.118)
   for(let s of sides){
     const a=[s*.114,-.01,2.04],b=[s*.38,-.19,2.072],c=[s*.546,-.302,2.09],d=[s*.565,-.315,2.091]
     rod([0,0,2.027],a,.097,green,20);rod(a,b,.109,ivory,24,.178)
     rod(b,c,.178,ivory,24,.273);rod(c,d,.276,brass,28)
     rod(d,[s*.577,-.323,2.092],.246,0x2f3746,28,.246)
     rod([s*.577,-.323,2.092],[s*.624,-.356,2.098],.09,ivory,18,.062)
   }
   cyl(0,0,2.482,.236,.141,navy,24,.199)
 })
 const nodes={},raw=await read('props/deck.bin')
 for(const [[name,key,parent,p],m] of unpack(T,k,raw)){
  if(key!=='B'){m.geometry.dispose();continue}
  const up=nodes[parent]||alarm
  up.add(m);m.position.set(...p).multiplyScalar(.01).sub(up.userData.p||new T.Vector3())
  m.userData.p=new T.Vector3(...p).multiplyScalar(.01)
  if(up===alarm)m.position.z+=2.51
  nodes[name]=m
 }
 // A radial falloff in view space keeps the warning beacon bright against daylight.
 const light=new T.Mesh(new T.SphereGeometry(.52,40,26),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{time:k.uni.time},
   vertexShader:`varying vec3 n; void main(){n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 n; uniform float time; void main(){
     float flash=.11+.89*pow(.5+.5*cos((time-1.45)*8.24),1.85);
     float a=pow(max(0.,normalize(n).z),5.3);
     gl_FragColor=vec4(1.,.047+.47*a*a*a,.014,a*flash*1.64);
   }`}))
 light.name='Clock plaza • rotating beacon glow'
 light.position.z=2.703;alarm.add(light)
 const parked=car(k,'Hide and seek • saloon',1,false)
 parked.position.set(23.31,-8.52,.02);parked.rotation.z=-Math.PI/2
 const hull=v.places.carrier.k.props['Flight hull'].clone()
 hull.visible=true;hull.rotation.z=-.62
 const old=hull.children.find(c=>c.isMesh)??hull.getObjectByProperty('isMesh',true)
 const mat=old.material.clone()
 mat.uniforms={...old.material.uniforms,depthBase:k.uni.depthBase,depthRange:k.uni.depthRange}
 mat.vertexShader=mat.vertexShader.replace('gl_Position.z=(1.+.0028)*gl_Position.w-1.4;','')
 mat.fragmentShader=mat.fragmentShader.replace('float fog=1.-exp(', 'c=c*vec3(.71,.48,.63)+vec3(.075,.035,.114);float fog=1.-exp(')
 hull.traverse(o=>{if(o.isMesh)o.material=mat})
 hull.name='Egg Carrier • aerial exterior'
 hull.position.set(87,-7.5,42);hull.scale.setScalar(.92);k.root.add(hull)
 return {lid,trolley,parked,stairs,alarm,hull}
}
