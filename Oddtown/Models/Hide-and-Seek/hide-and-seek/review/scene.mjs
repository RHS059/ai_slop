import {direct} from './direct.mjs'
import {pup} from './pup.mjs'
import {street} from "./street.mjs"
import * as R from '../../egghead-review/residents/world.mjs'
import * as P from '../../egghead-review/robot/world.mjs'
import {robots} from '../bots/bots.mjs'
import {family} from '../family/family.mjs?v=4'
import {commander} from '../air/air.mjs'
import {sets} from './sets.mjs'
import {shots} from './story.mjs?v=4'
const pi=Math.PI,deg=pi/180
export async function stage(T,v,read){
 const k=v.k, [set,actor,bot,air]=await Promise.all([sets(T,v,read),family(T,k,read,R),robots(T,k,read,P),commander(T,k,read)])
 const {lid,trolley,alarm,hull,parked}=set
 const haze=street(T,k),stage=new T.Group();k.root.add(stage)
 const cache=new Map()
 const place=(o,x,y,z=0,rot=0,size=1)=>{
   stage.add(o);o.position.set(x,y,z);o.rotation.z=rot*deg;o.scale.setScalar(size)
   return o
 }
 const who=id=>(pose,x,y,yaw=0,opt={},z=0,s=1)=>{
   const key=JSON.stringify([id,pose,opt])
   if(!cache.has(key)){
     const g=actor(id,pose,opt)
     const mats=new Map()
     g.traverse(o=>{if(o.isMesh){
      if(!mats.has(o.material)){
        const m=new T.ShaderMaterial({vertexShader:o.material.vertexShader,fragmentShader:o.material.fragmentShader,side:o.material.side,uniforms:k.uni})
        m.fragmentShader=m.fragmentShader.replace('float fog=1.-exp(', 'if(pattern==1.){c=mix(c,paint,.95);if(night>.5&&paint.r>.78)c*=.77;}else{c+=paint*(.088+.123*sundown+.115*night)*(.79+.21*n.z)+.101*rim*vec3(.48,.52,.92);}float fog=1.-exp(')
        mats.set(o.material,m)
      }o.material=mats.get(o.material)
     }})
     cache.set(key,g)
   }
   return place(cache.get(key),x,y,z,yaw,s)
 }
 const dogs={calling:pup(T,k,'calling'),braced:pup(T,k,'braced')}
 const school=who('teacher'),mayor=who('mayor')
 const pupil=(n,pose,x,y,yaw,z,opt={})=>{
   const g=who('boy')(pose,x,y,yaw,{...opt,wardrobe:n},z,n===1?.96:1.06)
   if(!g.userData.schoolColors){
     const cols=[null,[0xf3bd24,0xf25b35,0x763622,0x564a8e],[0x7247b8,0xa7dd41,0xf7e26c,0x2c4c80],[0x128cf9,0xf08234,0xffbb55,0x202960]][n]
     const swaps=new Map([[0xe73636,cols[0]],[0xe83736,cols[0]],[0xc51e35,k.tint(cols[0],.76)],[0xb42338,k.tint(cols[0],.63)],[0xa02137,k.tint(cols[0],.6)],[0x009b9c,cols[1]],[0x007e8c,k.tint(cols[1],.8)],[0x006680,k.tint(cols[1],.57)],[0x063f5b,k.tint(cols[1],.63)],[0x172e55,cols[3]],[0xf7ad72,cols[2]]])
     g.traverse(o=>{if(o.isMesh){
       const a=o.geometry.attributes.pigment
       for(let i=0;i<a.count;i++){
        const c= (Math.round(a.getX(i)*255)<<16)+(Math.round(a.getY(i)*255)<<8)+Math.round(a.getZ(i)*255)
        if(swaps.has(c)){
          const color=swaps.get(c)
          a.setXYZ(i,(color>>16)/255,(color>>8&255)/255,(color&255)/255)
        }
       }
     }})
     g.userData.schoolColors=true
   }
   return g
 }
 const kit=who('student'),dad=who('conductor'),man=who('parent'),boy=who('boy'),june=who('driver'),finn=who('barista')
 const troop=(pose,x,y,z=0,yaw=0,far=false)=>place(bot(pose,far?'far':'full'),x,y,z,yaw)
 const cam=(eye,aim,fov,roll=0)=>({eye,aim,fov,roll:roll*deg})
 return direct(T,k,block,stage,set,air,haze)
 function block(i){
   const s=shots.find(q=>q.key===i);if(!s)throw Error('Unknown shot')
   stage.clear();k.setTime(s.light);k.uni.hasMap.value=0
   haze.visible=i===20||i===21;k.props["North Bay · airship"].visible=s.light!=='night';hull.visible=i===19||i===19.5
   alarm.visible=i<=2
   trolley.visible=[5,7,10,11,12,13,13.5,14,15].includes(i)
   parked.visible=(i>=16&&i<=18)||i===33||i===36
   lid.rotation.x=-(i===5?1.51:i===10?1.013:i===12?.682:.273)
   trolley.position.set(.025,-1.77,0)
   trolley.rotation.z=0;trolley.scale.y=1.255
   switch(i){
    case 1:
      kit('lookUp',.37,-.68,55,{yaw:27,pitch:-35});dad('pointR',-1.18,.54,-24,{serious:true})
      boy('run',-2.07,-1.29,54);man('point',-2.2,1.04,42)
      return cam([1.01,-4.56,1.24],[.845,.2,1.89],59,-3)
    case 2:
      dad('look',.31,-.59,-14,{yaw:38,serious:true});kit('laugh',-.434,-1.15,26,{yaw:19,pitch:-15})
      return cam([.33,-3.41,1.52],[-.07,-.83,1.418],67)
    case 3:
      kit('peek',-16.269,-7.383,173,{yaw:7,roll:8},.025)
      dad('hush',-17.524,-6.354,97,{yaw:19,pitch:9},.025)
      return cam([-16.537,-3.16,1.232],[-16.953,-7.263,1.505],62,-3)
    case 4:
      kit('look',-6.557,.414,4,{roll:9,yaw:-4,lean:14})
      finn('hush',-5.492,.769,-26,{yaw:-16})
      return cam([-6.997,-2.7,1.818],[-6.336,.183,1.48],60)
    case 5:
      kit('tuck',-.187,-1.895,0,{yaw:21,roll:7,happy:true},.373)
      dad('hush',1.45,-1.544,-31,{yaw:-6})
      return cam([1.681,-6.058,2.108],[.499,-1.685,1.336],65,1.2)
    case 7:
      dad('whistle',-.573,-3.52,33,{yaw:-9})
      return cam([.138,-5.017,1.451],[-.535,-3.627,1.572],40,-3.9)
    case 8:
      kit('mimic',3.657,-4.062,132,{yaw:8,roll:11,pitch:-7})
      dad('kneel',4.88,-4.22,-129,{yaw:-6,pitch:5})
      return cam([4.536,-.964,1.49],[4.282,-4.237,1.264],65,-4)
    case 9:
      dad('hush',4.72,-3.98,-111,{pitch:-6})
      kit('look',3.667,-3.71,70,{yaw:28})
      return cam([3.263,-2.514,1.356],[4.463,-3.965,1.547],53)
    case 31:case 34:{
      const reveal=i===34
      school('bell',-17.296,-3.572,36,{serious:reveal},.025)
      if(!reveal)return cam([-14.884,-5.769,1.379],[-17.425,-3.916,1.231],68,1)
      pupil(1,'tuckMouth',-17.058,-6.948,104,.025,{pitch:-6})
      pupil(2,'tuckMouth',-16.256,-7.058,121,.025,{pitch:-7})
      troop('march',-17.884,-5.738,.046,139)
      return cam([-12.226,-4.149,1.401],[-16.873,-5.281,1.024],89,-2)
    }
    case 32:case 35:{
      const reveal=i===35
      mayor('megaphone',25.86,3.792,21,{serious:reveal},.062)
      if(!reveal)return cam([25.295,1.001,1.319],[26.089,3.746,1.661],54,-1)
      troop('march',28.21,3.191,.068,-102)
      pupil(3,'run',27.176,5.51,154,.103,{yaw:-14,pitch:2})
      return cam([26.306,-.217,2.719],[27.071,3.918,1.552],92,-1)
    }
    case 33:case 36:{
      const reveal=i===36
      place(dogs[reveal?'braced':'calling'],21.114,-10.457,.142,-73,1.14)
      if(!reveal)return cam([19.805,-11.121,.86],[20.936,-10.461,.681],61,1)
      boy('tuckMouth',21.871,-10.04,-5,{pitch:-16})
      troop('reach',19.292,-10.298,.032,106)
      return cam([21.886,-11.935,.821],[21.149,-10.324,.987],111,-1)
    }
    case 10:
      kit('tuckCount',0,-1.89,0,{pitch:-17},.373)
      return cam([-.32,-3.052,1.48],[.017,-1.765,1.127],47)
    case 11:
      dad('whistleRun',-.142,-6.782,-141,{yaw:-16}); lid.rotation.x=-.349
      return cam([.11,-1.954,1.157],[-.121,-5.697,1.236],59,1.3)
    case 12:
      kit('tuck',-.049,-1.893,0,{yaw:-8,roll:6,happy:true,pitch:1},.373);lid.rotation.x=-1.12
      return cam([-.312,-3.12,1.191],[-.106,-1.662,1.117],43,-3)
    case 13:
      lid.rotation.x=-.602;dad('whistleRun',.939,-6.692,128)
      june('wave',-.187,-8.107,-161,{yaw:4})
      finn('run',-1.189,-7.353,-117)
      return cam([.097,-2.341,1.302],[.1,-6.189,1.121],78,-3)
    case 13.5:
      lid.rotation.x=-.289
      place(bot('stand'),.119,-4.13,0,180)
      return cam([.005,-2.391,1.114],[.129,-4.204,.501],82,1.5)
    case 14:case 15:
      lid.rotation.x=-.232
      place(bot(i===14?'reach':'listen','full',1.375),.53,-3.64,0,180)
      return i===14?cam([-.45,-1.555,1.627],[.342,-3.07,1.561],77,-4):cam([.35,-1.28,1.66],[.413,-2.955,1.551],77,-3)
    case 16:
      place(dogs.braced,21.114,-10.457,.142,-73,1.14)
      man('wave',20.765,-9.313,-33,{yaw:7})
      boy('tuckMouth',21.871,-10.04,-5,{pitch:-16})
      return cam([18.331,-11.073,1.181],[21.136,-9.482,1.213],92,-3)
    case 17:
      man('grabbed',25.116,-5.853,0,{yaw:-25})
      troop('left',22.986,-5.093);troop('right',27.246,-5.093)
      return cam([27.377,-11.918,1.161],[25.023,-5.589,1.15],78,-3)
    case 18:
      boy('tuckMouth',21.871,-10.04,-5,{yaw:2,pitch:-6})
      return cam([21.155,-11.42,.867],[21.855,-9.881,.642],56,3)
    case 19:case 19.5:
      place(air,0,-4.68,3.19,-3)
      hull.position.set(12,56,66);hull.rotation.z=-.95;hull.scale.setScalar(.723)
      if(i===19.5)return cam([.67,-9.475,3.54],[-.904,-4.784,4.029],59,-6)
      return cam([-1.49,-10.56,1.148],[-.12,-4.68,3.769],71,5.5)
    case 20:case 21:
      for(let row=0;row<12;row++)
       for(const x of [-2.628,0,2.628])troop(i===20?'march':'turn',47+x,24.6+row*2.58,5.128,0,row>0)
      return i===20?cam([45.891,16.434,10.41],[46.89,31.146,6.26],72,-3):cam([42.271,18.705,6.358],[46.45,26.39,6.331],62,3)
   }
 }
}
