// Classic is the contact actor. Cannon has three bores per arm and no grasping hand.
import {loadPawns} from '../../egghead-review/robot/load.mjs?v=47'
export async function robots(T,k,read,pilot){
  const variants=await loadPawns(T,k,read,pilot)
  const degree=Math.PI/180
  const units=1
  const reduced=new Map(),templates=new Map()
  function prototype(pose,far,lidTop,model){
    const hands=['left','right','reach','listen'].includes(pose)
    if(hands && model!=='classic')throw Error('Contact shots need Classic')
    const source=variants[model]
    const g=new T.Group(), rig=source.clone()
    g.name='Egg Robo / '+pose;g.userData.pawn=model
    g.add(rig)
    rig.position.z*=units
    rig.scale.setScalar(units)
    const links={}
    rig.traverse(o=>{
      if(o.isMesh){
        if(far){
          if(!reduced.has(o.geometry))reduced.set(o.geometry,cluster(T,o.geometry))
          o.geometry=reduced.get(o.geometry)
        }
      }else links[o.name]=o
    })
    function set(name,x,y=0,z=0){
      links[name].rotation.set(x*degree,y*degree,z*degree,'ZYX')
    }
    function arm(side,upper,lower,hand,curl){
      set('UpperArm.'+side,...upper)
      set('LowerArm.'+side,...lower)
      set('Hand.'+side,...hand)
      for(let i=0;i<3;i++)set('Digit'+i+'.'+side,curl+(i-1)*4)
      set('Thumb.'+side,curl*.43,side==='L'?12:-12)
    }
    function leg(side,upper,lower,foot){
      set('UpperLeg.'+side,upper)
      set('LowerLeg.'+side,lower)
      set('Foot.'+side,foot)
    }
    if(pose==='march'||pose==='turn'){
      // His face is an actual part of the shell. Turn the shell from the waist
      // rather than shifting decals around or detaching the mechanical optics.
      const alert=pose==='turn'
      set('Body',alert?3:5,0,alert?-54:-5)
      leg('R',-59,28,21)
      leg('L',8,0,-8)
      arm('L',[-43,4,alert?66:0],[-25],[7],55)
      arm('R',[34,-3,alert?64:0],[-11],[0],54)
    }else if(pose==='reach'||pose==='listen'){
      set('Body',23,0,-16)
      leg('L',-14,13,1)
      leg('R',19,0,-19)
      arm('L',[-83,0,-5],[-11,0,-8],[41],47)
      arm('R',[9,2,1],[-20],[5],23)
      for(let i=0;i<3;i++)set('Digit'+i+'.L',47-(i-1)*4,(1-i)*9)
      set('Thumb.L',-10,15,-14)
      if(pose==='listen'){
        // Keep the hand at the trunk as the whistle draws the sentry's gaze.
        set('Body',11,0,-50)
        set('UpperArm.L',-25.65,-3.79,65.83)
        set('LowerArm.L',-67.25,11.37,-32.54)
        set('Hand.L',46.57,6.05,5.29)
      }

    }else if(pose==='left'||pose==='right'){
      const s=pose==='left'?1:-1
      set('Body',4,0,s)
      const grip=s===1?'L':'R'
      // Matched to the held wrist of the second parent at (±1.01, .005, 1.387).
      // Place left/right escorts at (∓2.13, .76, 0) relative to his root.
      arm(grip,[-71.73,-26.56*s,19.46*s],[-37.99,14.9*s,.90*s],[50.69,.89*s,9.08*s],89)
      for(let i=0;i<3;i++)set('Digit'+i+'.'+grip,89.07+(i-1)*5*s)
      set('Thumb.'+grip,35,12*s)
      arm(s===1?'R':'L',[13,s*3,0],[-26],[5],42)
      leg(s===1?'R':'L',23.65,0,-23.65)
      leg(s===1?'L':'R',-20,10,10)
      const wrist=links['Hand.'+(s===1?'L':'R')]
      wrist.scale.setScalar(1)
    }else if(pose==='stand'){
      set('Body',6)
      arm('R',[10],[-20],[5],30)
      arm('L',[-4],[-16],[10],25)
    }else throw new Error('Unknown Egg Robo pose: '+pose)
    if(model==='cannon'){
      for(const side of ['L','R']){
        set('UpperArm.'+side,pose==='stand'?4:-3,0,pose==='turn'?27:0)
        set('LowerArm.'+side,-2)
        set('Hand.'+side,0)
        leg(side,side==='L'?4:-5,0,side==='L'?-4:5)
      }
    }
    // Align the actual tread, including the articulated ankle offsets.
    rig.updateMatrixWorld(true)
    let floor=Infinity
    const v=new T.Vector3()
    for(const side of ['L','R']){
      const foot=links['Foot.'+side].children.find(o=>o.isMesh)
      const pos=foot.geometry.attributes.position
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(foot.matrixWorld)
        if(v.z<floor)floor=v.z
      }
    }
    rig.position.z-=floor
    if(hands){
      // Match the set marks with the new, longer tines. Pin solves the
      // elbow in actor space, so both sides remain attached through a body turn.
      const grasp=pose==='left'||pose==='right'
      const side=pose==='right'?'R':'L',sgn=side==='L'?1:-1
      const palm=links['Hand.'+side]
      const q=new T.Quaternion().setFromEuler(new T.Euler(...(grasp?[-47,-8*sgn,2*sgn]:[-34,-3,-19]).map(a=>a*degree),'ZYX'))
      const p=grasp?new T.Vector3(1.103*sgn,-.622,1.672):new T.Vector3(.624,-1.258,lidTop+.477)
      for(let i=0;i<3;i++)set('Digit'+i+'.'+side,grasp?104:37+(1-i)*4,sgn*(i-1)*5)
      set('Thumb.'+side,grasp?2:0,sgn*12,-8*sgn)
      pin(T,g,{links,lock:{side,p,q}},new T.Vector3())
    }
    g.updateMatrixWorld(true)
    return g
  }
  return function bot(pose='stand',lod='full',lidTop=1.033,model='classic'){
    const far=lod==='far'
    const id=model+'_'+pose+(far?'_far':'')+'_'+lidTop
    if(!templates.has(id))templates.set(id,prototype(pose,far,lidTop,model))
    const clone=templates.get(id).clone()
    if(!['reach','listen'].includes(pose))clearHands(T,clone)
    return clone
  }
}

// A light version of the same pilot for the rear ranks. Collapse vertices in
// each local grid cell, preserving pigment, normals, and independent pivots.
function cluster(T,source){
  const {position:p,pigment:rgb,normal:n,fx}=source.attributes
  const cell=p.count>30000?.024:p.count>6500?.019:.014
  const buckets=new Map(),remap=new Uint32Array(p.count),sums=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const key=Math.round(x/cell)*65536+Math.round(y/cell)*256+Math.round(z/cell)
    if(!buckets.has(key)){
      buckets.set(key,sums.length)
      sums.push([0,0,0,0,0,0,0,0,0,0,i])
    }
    const row=sums[remap[i]=buckets.get(key)]
    row[0]+=x;row[1]+=y;row[2]+=z;row[3]++
    row[4]+=rgb.getX(i);row[5]+=rgb.getY(i);row[6]+=rgb.getZ(i)
    row[7]+=n.getX(i);row[8]+=n.getY(i);row[9]+=n.getZ(i)
  }
  const position=[],normal=[],pigment=[],effects=[],index=[]
  for(let [x,y,z,num,r,g,b,nx,ny,nz,i] of sums){
    const length=Math.hypot(nx,ny,nz)
    position.push(x/num,y/num,z/num)
    if(length<.001)normal.push(n.getX(i),n.getY(i),n.getZ(i))
    else normal.push(nx/length,ny/length,nz/length)
    pigment.push(r/num,g/num,b/num)
    effects.push(fx.getX(i),fx.getY(i))
  }
  const src=source.index.array
  for(let i=0;i<src.length;i+=3){
    const a=remap[src[i]],b=remap[src[i+1]],c=remap[src[i+2]]
    if(a!==b&&b!==c&&a!==c)index.push(a,b,c)
  }
  const out=new T.BufferGeometry()
  for(const [key,data] of Object.entries({position,normal,pigment,fx:effects}))
    out.setAttribute(key,new T.Float32BufferAttribute(data,key==='fx'?2:3))
  out.setIndex(index)
  return out
}


// Pose samples live on the two Pawn pivot hierarchies. Bind state is kept per
// clone so a seek, an export and a return to the board give the same result.
// Forearms are longer than the previous rig. Flex an unloaded elbow outward
// if a fingertip would pass through the plane containing the shoes.
function clearHands(T,g){
 if(g.userData.pawn!=='classic')return
 const frame=g.children[0],v=new T.Vector3()
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 for(const s of ['L','R']){
   if(g.name.endsWith(s==='L'?'left':'right'))continue
   const hand=frame.getObjectByName('Hand.'+s),elbow=hand.parent
   function low(){
     let lo=Infinity
     hand.traverse(o=>{
       if(!o.isMesh)return
       const geo=o.geometry
       if(!geo.boundingBox)geo.computeBoundingBox()
       const box=geo.boundingBox,M=inv.clone().multiply(o.matrixWorld)
       for(let i=0;i<8;i++){
          v.set(i&1?box.min.x:box.max.x,i&2?box.min.y:box.max.y,i&4?box.min.z:box.max.z)
          lo=Math.min(lo,v.applyMatrix4(M).z)
       }
     })
     return lo
   }
   const floor=low()
   if(floor<.022){
      const old=elbow.rotation.y,sign=s==='L'?-1:1
      let l=0,h=.86
      for(let j=0;j<6;j++){
        const m=(l+h)*.5;elbow.rotation.y=old+sign*m
        elbow.updateMatrixWorld(true)
        if(low()<.022)l=m
        else h=m
      }
      elbow.rotation.y=old+sign*h
      elbow.updateMatrixWorld(true)
   }
 }
}
const state=new WeakMap()
const tau=Math.PI*2,deg=Math.PI/180,sin=Math.sin,cos=Math.cos
function ease(x,a=0,b=1){const f=Math.min(1,Math.max(0,(x-a)/(b-a)));return f*f*(3-2*f)}
function bindBot(T,g){
 const links={},bind=[]
 g.traverse(o=>{
   if(!o.isMesh&&o!==g){
     links[o.name]=o
     bind.push([o,o.position.clone(),o.rotation.clone(),o.scale.clone()])
   }
 })
 const rig=g.children[0],unit=rig.scale.x
 const reach=g.name.endsWith('reach')||g.name.endsWith('listen')
 const escort=g.name.endsWith('left')||g.name.endsWith('right')
 let lock
 if(escort||reach){
   const side=g.name.endsWith('right')?'R':'L'
   const hand=links['Hand.'+side]
   const p=g.worldToLocal(hand.getWorldPosition(new T.Vector3()))
   const q=g.getWorldQuaternion(new T.Quaternion()).invert().multiply(hand.getWorldQuaternion(new T.Quaternion()))
   lock={side,p,q}
 }
 const [a,b]=['LowerLeg.L','Foot.L'].map(n=>links[n].position)
 const u=Math.hypot(a.y,a.z)*unit,l=Math.hypot(b.y,b.z)*unit
 const foot=links['Foot.L'].children.find(o=>o.isMesh)
 foot.geometry.computeBoundingBox()
 const sole=-foot.geometry.boundingBox.min.z*unit
 const rest1=Math.atan2(a.y,-a.z),rest2=Math.atan2(b.y,-b.z)
 const data={rig,links,unit,bind,lock,u,l,rest1,rest2,sole,reach,escort}
 state.set(g,data)
 return data
}
// Two-link leg in the sagittal plane. Solve the lateral offsets separately
// by retaining the model's hip/knee/ankle widths. During stance the ankle
// travels rearward at ground speed, cancelling the root's forward motion.
function stride(s,phase,speed,height,roll=0){
 const {rig,links:L,unit,u,l,rest1,rest2,sole}=s
 const cannon=rig.userData.pawn==='cannon'
 const amp=Math.min((u+l)*.74,speed*.25)
 const base=Math.sqrt((u+l-.01)**2-amp*amp)
 const clock=phase-Math.floor(phase),p=clock*2%1
 const soft=sin(Math.PI*p)
 const hip=Math.min(Math.sqrt((u+l-.005)**2-amp*amp*(2*p-1)**2),base+(Math.min(u+l-.01,base+(cannon?.032:.044))-base)*soft**1.6-.018*Math.exp(-((p-.07)**2)/.002))
 rig.position.z=sole+hip-L.Hips.position.z*unit
 const hipShift=.036*sin(tau*clock)
 L.Body.position.x+=hipShift/unit
 for(const side of ['R','L']){
   const f=(clock+(side==='L'?.5:0))%1
   const load=f<.5
   const a=load?f*2:f*2-1
   const lift=load?0:height*soft**1.48*(.85+.52*a)
   const y=load?(4*f-1)*amp:amp*(1-2*ease(a))
   const z=hip-lift
   const dist=Math.min(u+l-.000001,Math.max(Math.abs(u-l)+.000001,Math.hypot(y,z)))
   const dir=Math.atan2(y,z)
   const upper=dir-Math.acos(Math.min(1,Math.max(-1,(dist*dist+u*u-l*l)/(2*u*dist))))
   const lower=dir+Math.acos(Math.min(1,Math.max(-1,(dist*dist+l*l-u*u)/(2*l*dist))))
   const q1=upper-rest1,q2=lower-rest2-q1
   L['UpperLeg.'+side].rotation.x=q1
   L['LowerLeg.'+side].rotation.x=q2
   L['Foot.'+side].rotation.x=-q1-q2+(load?0:soft*soft*(.33-.51*a))
 }
 return cos(tau*clock)
}
// Preserve the palm pose relative to the suitcase or moving captive. The
// shoulder turns independently of the fingers and the elbow is the IK pole.
function pin(T,g,s,offset){
 const {links:L,lock:{side,p,q}}=s
 const arm=L['UpperArm.'+side],elbow=L['LowerArm.'+side],hand=L['Hand.'+side]
 const at=o=>o.getWorldPosition(new T.Vector3()),rot=o=>o.getWorldQuaternion(new T.Quaternion())
 const goal=g.localToWorld(p.clone().add(offset))
 const a=at(arm),b=at(elbow),c=at(hand),axis=goal.clone().sub(a)
 const u=a.distanceTo(b),l=b.distanceTo(c),span=Math.max(Math.abs(u-l)+1e-6,Math.min(axis.length(),u+l-1e-6))
 axis.normalize()
 const h=(u*u-l*l+span*span)/(2*span)
 const pole=b.clone().sub(a).projectOnPlane(axis).normalize()
 const mid=a.clone().addScaledVector(axis,h).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-h*h)))
 function aim(from,to,where){
   const a=at(from)
   const delta=new T.Quaternion().setFromUnitVectors(at(to).sub(a).normalize(),where.clone().sub(a).normalize())
   from.quaternion.copy(rot(from.parent).invert().multiply(delta).multiply(rot(from)))
 }
 aim(arm,elbow,mid);aim(elbow,hand,goal)
 hand.quaternion.copy(rot(hand.parent).invert().multiply(rot(g)).multiply(q))
}
export function moveBot(T,g,key,t,d,abs,index=0){
 const s=state.get(g)||bindBot(T,g)
 const {links:L,rig,unit}=s
 for(const [o,p,r,scale] of s.bind){o.position.copy(p);o.rotation.copy(r);o.scale.copy(scale)}
 if(!key)return
 const body=L.Body
 const set=(id,x,y=0,z=0)=>L[id].rotation.set(x*deg,y*deg,z*deg,'ZYX')
 const fingers=(side,grip)=>{
   for(let i=0;i<3;i++)set('Digit'+i+'.'+side,grip+(i-1)*4)
   set('Thumb.'+side,grip*.43,side==='L'?12:-12)
 }
 const stepArm=(side,swing,turn=0,amount=1)=>{
   const sign=side==='L'?1:-1
   if(g.userData.pawn==='cannon'){
     set('UpperArm.'+side,5-11*sign*swing*amount,0,turn*.63)
     set('LowerArm.'+side,-4+6*sign*swing*amount)
     set('Hand.'+side,3*sign*swing)
     return
   }
   set('UpperArm.'+side,-4-37*sign*swing*amount,sign*3,turn)
   set('LowerArm.'+side,-17-7*sign*swing*amount)
   set('Hand.'+side,3.5+3.5*sign*swing)
   fingers(side,52+5*sign*swing)
 }
 const march=(q,swivel,amplitude=1)=>{
   const p=cos(tau*q),w=sin(tau*q)
   set('Body',5+1.9*cos(tau*2*q)-3*swivel,-2*w,(-6*p-54*swivel))
   for(const side of ['R','L'])stepArm(side,p,56*swivel,amplitude)
 }
 // Eye lenses are integral illuminated glass. Their mechanical iris closes
 // just slightly for a search, then reopens as the waist snaps around.
 let focus=0
 if(key===10.25){
   const touchdown=ease(t,-.08,.12)-ease(t,.12,.46)
   const jet=ease(t,-1.9,-.36)*(1-ease(t,-.19,.26))
   const span=index===0?1.325:1.19
   const start=index===0?50.26:51.93+.29*index
   const clock=Math.max(0,abs-start)
   const speed=index===0?.576+.247*clock/15.9:.433
   const pace=clock/span
   g.translateY(-(index===0?.576+.1235*clock/15.9:speed)*clock)
   const walk=ease(clock,.0,.23)
   const p=stride(s,pace,speed*span*walk,.177*walk)
   rig.position.z-=.101*touchdown
   set('Body',5+19*touchdown+8*jet+1.7*cos(tau*2*pace),-2*sin(tau*pace),-5*p*walk+13*sin(3.1*t)*(1-walk))
   for(const side of ['L','R']){
     const sign=side==='L'?1:-1
     stepArm(side,p,0,walk*.73)
     L['UpperArm.'+side].rotation.y+=sign*(jet*.51+touchdown*.22)
     L['UpperArm.'+side].rotation.x+=jet*.28-touchdown*.34
     L['UpperLeg.'+side].rotation.x-=.41*touchdown
     L['LowerLeg.'+side].rotation.x+=.83*touchdown
     L['Foot.'+side].rotation.x-=.42*touchdown
   }
 }else if(key===20||key===21){
   const now=Math.min(abs,81.25)
   const phase=now-77.75
   const halt=ease(abs,80.91,81.33)
   const turn=ease(abs,80.96,81.395)+.09*(ease(abs,81.25,81.4)-ease(abs,81.4,81.61))
   g.position.y-=1.6*(now-79.5)
   stride(s,phase,1.6,.168)
   march(phase,turn,1-.63*halt)
   if(halt){
    body.rotation.x+=.039*halt*sin((abs-81.265)*19)*Math.exp(-Math.max(0,abs-81.265)*4.2)
    focus=.8*(ease(abs,80.82,80.97)-ease(abs,80.97,81.23))
   }
 }else if(g.userData.procession&&s.escort){
   const side=s.lock.side,free=side==='L'?'R':'L',sign=side==='L'?1:-1
   const phase=t-.25+(side==='L'?0:.5)
   const swing=stride(s,phase,1.26,.153)
   set('Body',5+1.7*cos(phase*tau*2),-sin(phase*tau),sign*(1+3.5*cos(phase*tau)))
   stepArm(free,swing,0,.82)
   const grab=0
   for(let j=0;j<3;j++)L['Digit'+j+'.'+side].rotation.x-=.38*grab
   pin(T,g,s,new T.Vector3(.035*sign,.013,.0))
 }else if(g.userData.procession){
   const armed=g.userData.pawn==='cannon'
   const phase=t*(armed?1.5:1)-.25
   const swing=stride(s,phase,armed?.84:1.26,armed?.116:.155)
   set('Body',6+2*cos(phase*tau*2),-sin(phase*tau),-5*swing)
   for(const side of ['L','R'])stepArm(side,swing,0,.81)
 }else if(key===13.5){
   const clock=Math.min(t,.66)-.16
   g.translateY(-1.34*clock+.197)
   const p=stride(s,clock,1.34,.19)
   set('Body',5+8*ease(t,.67,1),sin(t*7),-12*ease(t,.61,.96))
   for(const side of ['L','R'])stepArm(side,p,0,.82-.5*ease(t,.65,.99))
 }else if(key===14||key===15){
   const a=abs-61
   const look=ease(a,1.24,1.69)+.062*(ease(a,1.56,1.69)-ease(a,1.69,1.875))
   const anticipate=ease(a,.72,1.08)-ease(a,1.1,1.31)
   const lean=ease(a,0,.71),away=ease(a,1.96,2.49)
   const lift=1-ease(a,.08,.71)
   const reach=(name,A,B)=>set(name,...A.map((n,i)=>n+(B[i]-n)*look))
   set('Body',12+11*lean-12*look+1.8*anticipate-3*away,1.09*sin(4*a),-12-4*lean-34*look-6*away)
   reach('UpperArm.L',[-90.08,-4.18,-7.29],[-35.46,-6.19,60.16])
   reach('LowerArm.L',[-32.49,-9.87,-7.52],[-87.74,5.56,-18.8])
   set('UpperArm.R',17-9*lean+19*look,3,-2+9*look)
   set('LowerArm.R',-19-18*look-6*sin(a*6))
   fingers('R',29+22*look)
   const open=lift+away
   for(let i=0;i<3;i++)L['Digit'+i+'.L'].rotation.x-=open*(.4+i*.025)
   const wind=1-ease(a,0,.548)
   pin(T,g,s,new T.Vector3(.074*wind-.182*away,.594*wind+.36*away,.245*lift+.168*away+.052*sin(lift*Math.PI)))
   focus=.74*anticipate
   if(key===15&&t>.61){
     // Release first. The body leads the planted feet, then the sentry
     // passes the north side of the fountain and follows the road.
     const pivot=ease(t,.76,1.39),free=ease(t,.67,1.08)
     const time=Math.max(0,t-1.16),walk=ease(t,1.16,1.5)
     const distance=3.17*(time<.34?time*time/.68:time-.17)
     const u=Math.min(1,distance/6.9)
     const dx=distance*.944
     const dy=distance*.502-.075*distance*distance
     const turn=Math.atan2(.944,.502-.150*distance)
     g.position.x+=dx;g.position.y+=dy;g.rotation.z-=turn*pivot
     const phase=distance/1.78
     const previousLegs=['UpperLeg.L','LowerLeg.L','Foot.L','UpperLeg.R','LowerLeg.R','Foot.R']
     const legRot=previousLegs.map(n=>L[n].quaternion.clone()),height=rig.position.z
     const pulse=stride(s,phase,1.78*walk,.195*walk)
     previousLegs.forEach((n,i)=>L[n].quaternion.slerp(legRot[i],1-free))
     rig.position.z=height+(rig.position.z-height)*free
     const oldArm=['UpperArm.L','LowerArm.L','Hand.L','UpperArm.R','LowerArm.R','Hand.R']
     const prior=oldArm.map(n=>L[n].quaternion.clone())
     for(const side of ['L','R'])stepArm(side,pulse,0,.97*walk)
     oldArm.forEach((n,i)=>L[n].quaternion.slerp(prior[i],1-free))
     for(let j=0;j<3;j++)L['Digit'+j+'.L'].rotation.x=deg*(5+44*free)
     set('Body',6+3*walk+1.9*cos(tau*2*phase),-3*sin(tau*phase)*walk,-(50+10*free)*(1-pivot)-6*pulse*walk-7*u)
     if(pivot<1){
       const lift=sin(Math.PI*pivot)
       L['UpperLeg.L'].rotation.x-=.425*lift;L['LowerLeg.L'].rotation.x+=.776*lift;L['Foot.L'].rotation.x-=.351*lift
       rig.position.z-=.039*lift
     }
   }
 }else if(g.userData.chase){
   // Measure the foot cycle in metres along the route, including the curved corner.
   const {start,turn,curve,offset=0}=g.userData.chase
   const a=t+offset+(g.userData.pursuer?(key===16?5:key===17?7.5:0):0), lead=ease(a,.79,1.24), pivot=ease(a,1,1.64)
   const brake=0
   const time=Math.max(0,a-1.39),walk=ease(a,1.39,1.73)
   const distance=(g.userData.pursuer?5.86:3.58)*(time<.34?time*time/.68:time-.17)
   const bend=curve?Math.min(1,Math.max(0,(distance-2.96)/4.85)):0
   const bearing=(start+turn)*deg
   const arc=1.104*bend,rad=4.85/1.104
   if(curve){
     const tail=Math.max(0,distance-7.81)
     g.position.x-=rad*(1-cos(arc))+tail*sin(arc)
     g.position.y-=Math.min(distance,2.96)+rad*sin(arc)+tail*cos(arc)
     g.position.z-=.068*ease(distance,5.76,6.76)
   }else{
     g.position.x+=distance*sin(bearing);g.position.y-=distance*cos(bearing)
     if(key===34)g.position.z-=.031*ease(distance,5.77,6.84)
   }
   g.rotation.z=(start+turn*pivot)*deg-arc
   const phase=distance/(g.userData.pursuer?1.98:1.79),wind=sin(Math.PI*pivot)
   const swing=stride(s,phase,(g.userData.pursuer?1.98:1.79)*walk,.205*walk)
   const lag=turn*(lead-pivot)
   set('Body',7+10*(1-lead)+3*walk+1.7*cos(tau*2*phase),-2*sin(tau*phase)-3*wind,lag-6*swing*walk-8*sin(Math.PI*bend))
   for(const side of ['L','R'])stepArm(side,swing,-lag*.41,.18+.78*walk)
   const foot=turn<0?'R':'L'
   L['UpperLeg.'+foot].rotation.x-=.44*wind
   L['LowerLeg.'+foot].rotation.x+=.81*wind
   L['Foot.'+foot].rotation.x-=.37*wind
   rig.position.z-=.045*wind
   focus=.7*(1-lead)
 }
 if(key===10.25||key===15||g.userData.chase){
   g.updateWorldMatrix(true,true)
   const local=g.matrixWorld.clone().invert()
   let lo=Infinity
   for(const side of ['L','R']){
     const foot=L['Foot.'+side].children.find(o=>o.isMesh)
     const a=foot.geometry.attributes.position.array
     const m=local.clone().multiply(foot.matrixWorld).elements
     for(let i=0;i<a.length;i+=3)lo=Math.min(lo,m[2]*a[i]+m[6]*a[i+1]+m[10]*a[i+2]+m[14])
   }
   rig.position.z-=lo
 }
 clearHands(T,g)
 for(const side of ['L','R']){
   const eye=L['Eye.'+side]
   eye.scale.z=1-.14*focus
 }
}
