import {quay} from './quay.mjs?v=47'
import {hotel} from './hotel.mjs?v=11'
import {court} from './court.mjs?v=11'
import {direct} from './direct.mjs?v=47'
import {arrival} from './arrival.mjs?v=47'
import {pup} from './pup.mjs?v=11'
import {street} from "./street.mjs?v=11"
import * as R from '../../egghead-review/residents/world.mjs'
import * as P from '../../egghead-review/robot/world.mjs'
import {robots} from '../bots/bots.mjs?v=47'
import {family} from '../family/family.mjs?v=11'
import {commander} from '../air/air.mjs?v=47'
import {sets} from './sets.mjs'
import {shots} from './story.mjs?v=11'
const pi=Math.PI,deg=pi/180
export async function stage(T,v,read){
 const k=v.k, [set,actor,bot,air]=await Promise.all([sets(T,v,read),family(T,k,read,R),robots(T,k,read,P),commander(T,k,read)])
 set.arrival=arrival(T,k,set,bot)
 const {lid,trolley,alarm,hull,parked}=set
 const haze=street(T,k),stage=new T.Group();k.root.add(stage)
 const lobby=hotel(T,k,set.stairs)
 const quayShots=quay(T,k,parked)
 const civic=court(T,k)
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
 // Keep both whistles down the same road, beyond the Downtown arch.
 const signal=(x,y,run=false)=>dad(run?'whistleRun':'whistle',x,y,-83,{yaw:-5})
 const kit=who('student'),dad=who('conductor'),man=who('parent'),boy=who('boy'),june=who('driver'),finn=who('barista')
 const troop=(pose,x,y,z=0,yaw=0,far=false,model='classic')=>place(bot(pose,far?'far':'full',1.033,model),x,y,z,yaw)
 const cam=(eye,aim,fov,roll=0)=>({eye,aim,fov,roll:roll*deg})
 const choose=direct(T,k,block,stage,set,air,haze);choose.stage=stage;choose.set=set;return choose
 function block(i){
   const s=shots.find(q=>q.key===i);if(!s)throw Error('Unknown shot')
   stage.clear();k.setTime(s.light);k.uni.hasMap.value=0
   haze.visible=i===20||i===21;k.props["North Bay · airship"].visible=s.light==='day';hull.visible=i===19||i===19.5
   alarm.visible=i<=2
   k.props['City Hall • east flower box'].visible=[4,32,35].includes(i)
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
    case 3:case 31:case 34:return lobby({i,kit,dad,school,pupil,troop,cam})
    case 4:case 32:case 35:return civic({i,cam,kit,mayor,troop,pupil})
    case 5:
      kit('tuck',-.187,-1.895,0,{yaw:21,roll:7,happy:true},.373)
      dad('hush',1.45,-1.544,-31,{yaw:-6})
      return cam([1.681,-6.058,2.108],[.499,-1.685,1.336],65,1.2)
    case 7:{
      signal(24.76,-8.87)
      const wide=cam([-1.696,-1.926,2.08],[13.46,-5.674,1.103],42,.6)
      const road=cam([6.85,-6.08,1.76],[24.76,-8.87,1.12],33,1)
      const close=cam([23.214,-9.865,1.514],[24.623,-8.946,1.537],48,-2)
      return {...wide,angle:t=>t<1.13?wide:t<1.89?road:close}
    }
    case 8:
      kit('mimic',3.657,-4.062,132,{yaw:8,roll:11,pitch:-7})
      dad('kneel',4.88,-4.22,-129,{yaw:-6,pitch:5})
      return cam([4.536,-.964,1.49],[4.282,-4.237,1.264],65,-4)
    case 9:
      dad('hush',4.72,-3.98,-111,{pitch:-6})
      kit('look',3.667,-3.71,70,{yaw:28})
      return cam([3.263,-2.514,1.356],[4.463,-3.965,1.547],53)
    case 33:case 36:case 16:case 17:case 18:return quayShots({i,place,dogs,boy,man,troop,cam,june,finn})
    case 10:
      kit('tuckCount',0,-1.89,0,{pitch:-17},.373)
      return cam([-.32,-3.052,1.48],[.017,-1.765,1.127],47)
    case 11:{
      signal(24.76,-8.87,true)
      lid.rotation.x=-.349
      const wide=cam([-1.57,-2.08,2.18],[14.45,-6.22,.62],39,1)
      const close=cam([22.41,-10.48,1.578],[24.61,-8.87,1.52],44,-3)
      const run=cam([8.65,-8.02,1.566],[25.68,-9.26,1.022],25,1)
      return {...wide,angle:t=>t<.921?wide:t<1.735?close:run}
    }
    case 12:
      kit('tuck',-.049,-1.893,0,{yaw:-8,roll:6,happy:true,pitch:1},.373);lid.rotation.x=-1.12
      return cam([-.312,-3.12,1.191],[-.106,-1.662,1.117],43,-3)
    case 13:
      lid.rotation.x=-.602
      june('wave',-1.622,-6.332,-171,{yaw:4})
      finn('run',1.67,-6.432,171)
      return cam([.097,-2.341,1.302],[.1,-6.189,1.121],78,-3)
    case 13.5:
      lid.rotation.x=-.289
      place(bot('stand'),.119,-4.13,0,180)
      return cam([.005,-2.391,1.114],[.129,-4.204,.501],82,1.5)
    case 14:case 15:
      lid.rotation.x=-.232
      place(bot(i===14?'reach':'listen','full',1.375),.53,-3.64,0,180)
      if(i===14)return cam([-.45,-1.555,1.627],[.342,-3.07,1.561],77,-4)
      {
        signal(29.13,-9.65)
        const grip=cam([.35,-1.28,1.66],[.413,-2.955,1.551],77,-3)
        const whistle=cam([27.258,-10.87,1.592],[29.03,-9.7,1.47],48,-2.5)
        const wide=cam([-4.14,-2.11,3.13],[11.87,-5.72,.52],57,-1.5)
        // The lid stays in the foreground through the turn and first steps.
        return {...wide,angle:t=>{
          if(t<.5)return {...whistle,locked:true}
          if(t<1.045)return {...grip,locked:true}
          const v=(t-1.045)/2.455,f=v*v*(3-2*v)
          return {...wide,eye:[-4.14+3.68*f,-2.11-1.12*f,3.13-.60*f],aim:[11.87,-5.72-.15*f,.52+.97*f],fov:57-22*f,roll:(-1.5+1.7*f)*deg,locked:true}
        }}
      }
    case 19:case 19.5:
      place(air,0,-4.68,3.19,-3)
      hull.position.set(12,56,66);hull.rotation.z=-.95;hull.scale.setScalar(.723)
      if(i===19.5)return cam([.67,-9.475,3.54],[-.904,-4.784,4.029],59,-6)
      return cam([-1.49,-10.56,1.148],[-.12,-4.68,3.769],71,5.5)
    case 20:case 21:
      for(let row=0;row<12;row++)
       for(const x of [-2.628,0,2.628])troop(i===20?'march':'turn',47+x*1.14,24.6+row*2.8,5.128,0,row>0,(row%2===0?x!==0:x===0)?'cannon':'classic')
      return i===20?cam([45.891,16.434,10.41],[46.89,31.146,6.26],72,-3):cam([42.271,18.705,6.358],[46.45,26.39,6.331],62,3)
   }
 }
}
