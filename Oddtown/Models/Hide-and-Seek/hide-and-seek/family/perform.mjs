// Physical and facial acting for the R6 family. All time is seconds from the
// cut. Every sample is absolute, so Studio can seek, reverse and loop freely.
const {PI,sin,cos,acos,atan2,hypot}=Math,turn=PI*2,rad=PI/180
const clamp=(x,m=0,M=1)=>Math.max(m,Math.min(x,M))
const ease=x=>(x=clamp(x),x*x*(3-2*x))
const ramp=(x,a,b)=>ease((x-a)/(b-a))
const beat=(x,t,w=.23)=>ease(1-Math.abs(x-t)/w)
const mod=x=>x-Math.floor(x)
const lerp=(a,b,f)=>a+(b-a)*f
function track(x,...points){
 for(let i=2;i<points.length;i+=2)if(x<points[i])
   return lerp(points[i-1],points[i+1],ramp(x,points[i-2],points[i]))
 return points.at(-1)
}

function capture(c){
 const rest=c.rest=new Map()
 const save=o=>{
  if(o)rest.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),v:o.visible,x:o.rotation.x,y:o.rotation.y,z:o.rotation.z})
 }
 for(const o of [c.base,c.rig,c.torso,c.head,c.hold,c.whistle,c.expression,c.face,...Object.values(c.mouths)])save(o)
 for(const {eye,orbit,shut,brow} of c.eyes)[eye,orbit,shut,brow].forEach(save)
 for(const {top,low,palm} of c.arms)[top,low,palm].forEach(save)
 for(const {thigh,leg,foot} of c.legs)[thigh,leg,foot,leg.children[0]].forEach(save)
 if(c.whistling){
  const buffer=c.braid.children[0].geometry.attributes.position
  const xyz=buffer.array.slice(),blend=new Float32Array(buffer.count)
  for(let i=0;i<buffer.count;i++)blend[i]=ramp(buffer.getZ(i),.24,c.ringpoint.z-.038)
  c.cord={buffer,xyz,blend}
 }
}
export function restore(g){
 const c=g.castRig
 if(!c?.rest)return
 for(const [o,r] of c.rest){
  o.position.copy(r.p);o.quaternion.copy(r.q);o.scale.copy(r.s);o.visible=r.v
 }
 if(c.cord){
  c.cord.buffer.array.set(c.cord.xyz);c.cord.buffer.needsUpdate=true
 }
}

// Foot z decreases exactly at the speed of the travelling body during
// stance. A Hermite swing keeps heel velocity continuous at both contacts.
function travel(T,g,key,t,f){
 const c=g.castRig,{base,legs}=c
 if(!legs.length)return
 const size=base.scale.x
 const caught=!!g.userData.procession,step=false,stairs=false
 const run=!(caught||step),pace=run?1.39:.92,stance=run?.32:.56
 const id=g.userData.id,offset=id==='driver'?.24:id==='conductor'?.72:.14
 const x=stairs?t:0
 let z=0,energy=1
 if(caught){
   const stumble=id==='parent'?beat(t,3.36,.29):0
   z=1.26*t+.11*stumble
   f.lean+=-5+13*stumble
   f.bank+=-7*stumble
   f.lift-=.095*stumble
   f.pitch+=12*stumble
 }
 if(step){
  z=-.69*(1-ramp(t,.02,.76))
  energy=sin(PI*ramp(t,0,.88))
 }
 if(key===34||key===35){
   const pivot=ramp(t,2.53,3.19),go=ramp(t,2.99,3.38)
   g.rotation.z+=(key===34?3.31:1.97)*pivot
   z=Math.max(0,t-3.11)*(key===34?1.57:1.98)*go
   if(key===35)g.position.z-=.13*ramp(z,1.12,1.66)
   energy=.04+.96*go+.2*sin(PI*pivot)
   f.lean+=9*go+7*(1-go)
   f.yaw+=33*sin(PI*pivot)-38*go
 }
 if(key===1)z=(t-1.04)*1.57
 if(key===11){
  const turn=ramp(t,1.58,2.23),go=ramp(t,1.91,2.32)
  z=Math.max(0,t-2.04)*3.58*go
  energy=.07+.93*go+.21*sin(PI*turn)
  g.rotation.z+=turn*2.86
  f.lean+=11*go
  f.yaw+=36*sin(PI*turn)
 }
 if(key===13){
  const start=id==='driver'?.74:.28
  const go=ramp(t,start,start+.68)
  energy=.13+.87*go
  z=(t-start)*(.27+(id==='driver'?1.77:1.98)*go)
 }
 if(stairs){
  z=(x-.92)*1.15
  base.rotateOnWorldAxis(new T.Vector3(0,0,1),.56)
 }
 // The stage uses Z up and -Y forward, before the shot's yaw.
 const clock=z/(size*pace)+offset
 const cycle=turn*clock
 const rise=stairs?.36*ramp(t,.99,1.67):0
 const bounce=run?(.005-.058*cos(2*cycle-turn*stance))*energy:-.016*cos(2*cycle-turn*stance)*energy
 base.position.y=caught?0:-z*(stairs?cos(.56):1)
 base.position.x=stairs?z*sin(.56):0
 base.position.z=rise+size*((run?-.054:-.067)+bounce)
 f.swing=cos(cycle+.56)*energy
 f.drive=energy
 f.twist+=-f.swing*(run?9:4)
 f.bank+=cos(cycle)*energy*(run?2.7:1.6)
 f.pitch+=2*energy*sin(2*cycle-.7)
 f.lean+=run&&id==='driver'?16*energy:run?-10*(1-energy):0
 for(const a of legs){
  const {s,hip,thigh,leg,foot,sole}=a
  const phase=mod(clock+(s<0?.5:0))
  const swing=clamp((phase-stance)/(1-stance))
  const lift=sin(PI*swing)**2
  let heel=pace*(stance*.5-phase+ease(swing))
  let up=lift*(run?.255:.122),toe=lift*(run?.70:.32)*(1.02-1.64*swing)
  if(step){
   const w=s>0?ramp(t,.05,.443):ramp(t,.444,.84)
   heel=(-.69*(1-w)-z)/size+s*.038
   up=.105*sin(PI*w);toe=.09*sin(turn*w)
  }else if(run&&!stairs){
   const w=clamp(energy*1.9)
   heel*=.66+.34*w;up*=.32+.68*w;toe*=w
  }
  const floor=stairs?.36*ramp(t+heel*size/1.15,.99,1.67):rise
  const ankle=sole+up+(floor-base.position.z)/size
  const y=hip.y-ankle
  const span=hypot(y,heel),angle=atan2(heel,y)
  const L=.347,l=Math.max(.245,span-L+.00005,L-span+.00005)
  const knee=angle+acos(clamp((L*L+span*span-l*l)/(2*L*span),-1,1))
  const shin=angle-acos(clamp((l*l+span*span-L*L)/(2*l*span),-1,1))
  thigh.rotation.x=a.a-knee
  thigh.position.copy(hip).sub(hip.clone().applyQuaternion(thigh.quaternion))
  leg.position.set(s*.353,.706-L*cos(knee),L*sin(knee))
  leg.rotation.x=-shin
  leg.children[0].scale.y=(l+.046)/.706
  foot.position.y=-l;foot.rotation.x=shin+toe
 }
}

// Eye darts anticipate the neck turn. The main pose and the reaction are
// keyed separately on each cut, including on the second visit to a location.
function acting(g,key,t,d,abs){
 const c=g.castRig,{id,pose}=g.userData
 const kid=id==='student',dad=id==='conductor',n=c.opt.wardrobe||0
 const seed=.41*id.length+key*.77+n*1.37+(dad?.74:0)
 const breath=sin(abs*(kid?2.53:1.91)+seed)+.19*sin(4.7*abs+seed)
 const scan=t=>track(t,0,-1,.43,.2,.92,.2,1.12,.84,2.09,.84,2.37,-.7,3.91,-.7,4.2,.27)
 const go=(a,b)=>ramp(t,a,b),hit=(a,w)=>beat(t,a,w),line=(...pairs)=>track(t,...pairs)
 const look=(...pairs)=>track(t+.102,...pairs)
 const f={yaw:1.5*breath,pitch:-1.15*breath,roll:.71*breath,lean:1.3*breath,
  lift:.007*breath,bank:1.07*sin(1.91*abs+seed),twist:1.71*breath,
  gaze:c.aimX*70,ey:0,brow:.16*breath,arch:c.startled?.72:0,wide:+c.startled,
  blink:0,smile:!c.opt.serious&&(['look','hush','peek','bell','kneel','point','pointR'].includes(pose)||c.opt.happy),
  lips:null,open:.97,w:1,swing:0,drive:0,signal:1,point:1,hands:1,free:0,bell:0,call:0,breath}
 for(let j=0;j<3;j++){
  const b=.57+mod(seed*1.43)*1.57+j*(2.43+mod(seed)*1.6)
  f.blink=Math.max(f.blink,ramp(t,b-.075,b)*(1-ramp(t,b+.035,b+.141)))
 }
 switch(key){
  case 1:
   if(kid){
    const up=.47+.53*go(.09,.68),check=go(2.61,3.13)-go(3.78,4.29)
    f.yaw+=line(0,-53,.18,-53,.74,4,1.33,0,2.6,0,3.13,-75,3.8,-75,4.29,-6)
    f.pitch+=41*(1-up)+22*check-5*hit(1,.29);f.roll+=7*check
    f.gaze+=look(0,-.61,.33,-.61,.5,.69,1.16,.1,2.58,.1,2.68,-1,3.79,-1,3.94,.74)
    f.ey=up-1.3*check;f.wide=1-.44*check;f.brow=1+.29*hit(.20,.22);f.arch=.36*check+.62*(1-go(.3,.85))
    f.lips=check>.62?'smile':'round';f.open=1.27+.15*hit(.14,.23)-.48*check
    f.twist+=21*up-29*check;f.lean+=-7*up+4*check;f.free=up
   }else if(c.point){
    const start=dad?.48:1.51
    f.point=go(start,start+.42)-.39*go(3.5+start*.51,4.1+start*.51)
    f.yaw+=c.hand*(-32+48*f.point)-c.hand*42*go(2.22+start,2.66+start)
    f.pitch+=-14*f.point+10*go(2.44+start,2.9+start)
    f.twist+=c.hand*12*f.point;f.lean+=6*hit(start+.43,.58)
    f.gaze=c.hand*(2*go(start-.16,start)-1);f.brow=.65;f.arch=.69
    f.lips=hit(start+.55,.9)>.45?'open':'frown';f.open=.55+.34*hit(start+.63,.36)
   }else{ f.yaw-=27*hit(.93,.57);f.lips='round' }
   break
  case 2:
   if(kid){
    const laugh=go(.21,.5)-go(2.42,2.86)
    const chuckle=hit(.51,.29)+.83*hit(.91,.23)+hit(1.54,.36)+.63*hit(1.98,.31)+.27*hit(2.32,.25)
    f.lips=laugh>.19?'laugh':'smile';f.blink=Math.max(f.blink,laugh)
    f.open=.35+.71*chuckle;f.smile=true;f.w=.91+chuckle*.14
    f.lean+=7*chuckle-4*laugh;f.pitch+=-7*chuckle+7*(1-laugh)
    f.yaw+=-14*chuckle+6;laugh && (f.roll+=6*sin(t*6)*laugh)
    f.free=laugh;f.brow=.46;f.bank+=-5*chuckle;f.lift+=.024*chuckle
   }else{
    f.yaw+=line(0,5,.32,3,.94,-66,1.67,-65,2.08,-22,2.5,-22,2.89,25)
    f.twist+=line(0,6,.37,4,1,-14,2,-8,2.8,7)
    f.pitch+=-8+22*go(2.45,2.88);f.gaze=scan(t)*-.88;f.brow=.65;f.arch=.88
   }
   break
  case 3: case 4: case 5: case 8: case 9:
   if(c.hush||c.mimic){
    const at=c.mimic?.14:key===9?1.34:key===5?.79:.40
    f.signal=go(at,at+.39)-.91*go(d-.56,d-.12)
    if(key===5){
     f.signal=go(.6,1.05)-go(1.55,2.23)
     f.twist-=17*go(1.45,2.36)
     f.bank+=8*go(1.57,2.35)
    }
    f.yaw+=c.mimic?16*hit(.53,.48):key===5?43*(1-go(.6,1.16))-12*go(2.31,2.89):key===9?-17+22*go(.38,.83):15*(1-go(0,.53))
    f.pitch+=-6*(1-f.signal)+5*hit(at+.67,.32)+(key===5?15*go(1,2):0)
    f.lean+=6*f.signal+4*hit(at+.65,.31);f.brow+=.81*hit(at+.49,.62)
    f.gaze+=c.mimic?.82:key===5?scan(t+.64):-.38
    f.roll+=c.mimic?-16*go(.56,1.22):5*hit(at+.45,.83)
    f.lips=c.mimic||f.signal>.49?'round':'smile';f.open=.56+.37*f.signal
    if(key===9){f.free=.88*hit(1.05,1);f.brow+=.62*hit(3.9,.48);f.roll-=7*hit(4.61,.76)}
   }else if(key===3){
    const peek=go(.28,1.15)-.76*go(2.59,3.21)
    f.bank+=15*(1-peek)-4*peek;f.lean+=-13*(1-peek)
    f.yaw+=line(0,19,1.3,-14,1.92,-12,2.51,31,3.5,24)
    f.gaze+=-scan(t);f.brow=.63*peek;f.roll+=7*peek;f.lips=peek>.68?'smile':'round'
   }else if(key===4){
    const up=1-go(.14,.83)
    f.sink=0;f.lean+=11*(1-up);f.yaw+=28*go(.91,1.32);f.pitch+=11*(1-up)-8*up
    f.ey=up;f.gaze=.85*go(.75,.91);f.brow+=.82*up;f.roll+=6*hit(1.26,.49)
   }else if(key===5){
    f.yaw+=-20+24*go(.28,.85);f.pitch+=14-29*go(.53,1.14)+13*go(2.55,3.27)
    f.roll+=6*hit(1.51,.54);f.brow=.83*hit(1.76,.43);f.ey=1;f.gaze=.63
    f.lips=hit(1.58,.61)>.6?'laugh':'smile';f.open=.72;f.free=hit(1.49,.82)
   }else if(key===8){
    f.pitch+=-12*hit(.5,.53)+9*hit(1.17,.39);f.roll-=11*go(.35,1)
    f.lean+=10*go(.23,.88);f.gaze=-.78;f.brow+=hit(.76,.54)
   }else{
    f.yaw+=line(0,-19,.78,-5,1.75,-5,2.21,-19,3.48,-19,3.91,3,5.5,0)
    f.pitch+=-19+11*hit(1.41,.41)+9*hit(4.43,.31)+6*hit(4.93,.29)
    f.gaze=.5;f.ey=.72;f.brow=.71*hit(1.7,1);f.roll+=-10*hit(2.57,1.5)
    f.lips=t<2.65?'round':'smile'
   }
   break
  case 7:case 11:
   {
    const at=key===7?2.1:1.25
    f.signal=go(at-.81,at-.18)-go(at+.43,at+.91)
    f.yaw+=key===7?line(0,-21,.64,-13,1.24,12,1.97,1,2.74,0,3.32,-21):line(0,22,.64,-11,1.63,-8,2.08,27)
    f.gaze=key===7?scan(t+.29):.97-1.63*go(.28,.59)+1.18*go(1.42,1.62)
    f.pitch+=-6*hit(at-.25,.32)+5*hit(at+.13,.35)+8*(1-f.signal)
    f.twist+=-8+13*hit(at,.89)+21*go(at+.49,at+1.2)
    f.lean+=4*(1-f.signal)+6*hit(at+.2,.47);f.roll+=-4*hit(at,.83)
    f.blink=hit(at+.072,.14);f.arch=.8;f.brow=.31-1.15*hit(at+.06,.52)
    f.lips=f.signal>.47?'round':'frown';f.open=.72
   }
   break
  case 31:case 34:
   {
    const first=key===31?.65:.68,last=first+.7
    const ring=a=>-.74*hit(a-.24,.25)+hit(a,.21)-.32*hit(a+.2,.17)
    f.bell=ring(first)+ring(last);f.free=go(first-.11,first+.24)-.56*go(last+.13,last+.57)
    f.yaw+=-15+27*go(first-.27,first+.23)-21*go(last+.12,last+.53)
    f.gaze=scan(t);f.bank-=4*f.bell;f.lean+=3*f.bell;f.pitch+=4*f.bell
    f.twist-=9*f.bell;f.brow+=.54*hit(last,.46)
    if(key===34){f.yaw-=18;f.arch=.82;f.lips='round'}
   }
   break
  case 32:case 35:
   if (!c.calling) break
   {
    const at=key===32?.8:.69
    f.call=hit(at+.02,.34)+.92*hit(at+.57,.39)
    f.signal=go(at-.69,at-.07)-go(at+1,at+1.49)*.68
    f.yaw+=-27+32*go(at-.6,at+.44)-22*go(at+.91,at+1.39)
    f.lean+=7*f.call;f.pitch+=-6*f.call+9*(1-f.signal);f.twist+=10*f.call
    f.bank+=3*f.call;f.gaze=-.63+1.14*go(at-.35,at+.01)
    f.arch=.76;f.brow=.27+.55*f.call;f.lips='open';f.open=.42+.47*f.call
   }
   break
  case 10:
   f.hands=go(2.13,2.83)
   f.blink=Math.max(f.blink,go(2.24,2.47));f.smile=true
   f.yaw+=line(0,-12,.61,6,1.59,6,2.25,-4,2.71,0)
   f.pitch+=-9*hit(1.31,.69)+8*hit(2.72,.42)+6*hit(3.66,.37)+7*hit(4.58,.36)+7*hit(5.61,.37)
   f.gaze=scan(t);f.brow=.72*hit(.71,.64);f.roll+=6*hit(1.65,.65)
   f.lean+=2*hit(3.68,.35)+2*hit(4.61,.31)+2*hit(5.67,.34)
   break
  case 12:
   {
    const rise=go(.23,1.18),drop=go(3.35,4.03)
    f.lean+=-5+10*rise;f.pitch+=16-21*rise-8*drop;f.lift+=.033*rise
    f.yaw+=line(0,13,.89,5,1.88,5,2.39,-14,2.84,-14,3.43,23,4.4,19,4.75,7)
    f.gaze=look(0,.4,1.64,.4,1.94,-1,2.87,-1,3.11,.97,4.23,.97,4.43,-.24)
    f.brow=.67*rise;f.arch=.84*drop;f.wide=drop;f.roll+=5*hit(1.93,.74)-8*drop
    f.lips=drop>.24?'round':hit(1.52,.79)>.5?'laugh':'smile'
    f.open=.67+.42*drop;f.ey=.33+.42*rise
   }
   break
  case 13:
   f.yaw+=(id==='driver'?1:-1)*(32*hit(.67,.73)-26*hit(1.78,.57))
   f.gaze=scan(t+.34);f.brow=.87;f.arch=.92;f.wide=1
   f.lips=t<.99?'frown':'open';f.open=.63+.2*breath
   f.hands=.47+.31*hit(.66,.37)+.38*hit(1.36,.38)-.4*go(1.67,2.01)
   f.signal=1-go(.95,1.67);if(dad&&f.signal>.58)f.lips='round'
   break
  case 16:case 17:
   if(g.userData.procession){
     const dadHere=id==='parent'
     f.yaw+=dadHere?line(0,8,.8,5,1.43,-24,2.12,-43,2.82,-19,3.41,8,4.9,-23,5.5,-24):17*sin(2*t+seed)
     f.gaze=dadHere?look(0,0,.84,-1,2.73,-.8,3.32,.45,3.81,-.75):-.45*sin(t*1.6)
     f.pitch+=-12*hit(1.7,.78)+8*go(2.9,3.28)-11*go(3.48,4.13)
     f.roll-=7*go(1.26,1.77);f.twist-=6*go(.25,.78)
     f.lean-=4*hit(1.83,.56);f.brow+=.87*hit(1.71,.73);f.lips=dadHere&&t>1.42&&t<2.21?'round':'frown'
     f.blink=Math.max(f.blink,hit(3.37,.115));f.arch=.95
   }
   break
 }
 if(c.hiding){
  const at=key===34?(n===1?.44:1.01):key===36?.34:key===18?.16:.49
  f.hands=key===18?go(.09,.36):key===16?1-.87*go(.86,1.41):.76+.24*go(at-.24,at)
  f.yaw+=(n===1?1:-1)*(key===18?14:19)*go(at-.11,at+.39)
  f.ey=.73;f.gaze=n===1?.74:-.92;f.pitch+=4*hit(at,.22)-8*go(at+.12,at+.48)
  f.lean-=3*hit(at,.23);f.roll+=(n===1?1:-1)*6*go(at,.5+at)
  f.lips='round';f.open=.77+.35*hit(at,.27);f.brow=.84;f.arch=1
  f.blink=key===18?0:hit(at+.014,.127)
 }
 return f
}

function face(c,pose,f){
 const {eyes,mouths,lipY,startled}=c
 c.face.visible=true;c.expression.visible=false
 const k=clamp(f.blink),wide=clamp(f.wide)
 for(const {s,x,eye,orbit,shut,brow} of eyes){
  const aim=x+clamp(f.gaze,-1,1)*lerp(.0124,.0094,wide)
  const y=c.yEye+clamp(f.ey,-1,1)*.008*(1-k)
  eye.position.set(aim,y,Math.sqrt(.21133**2-aim*aim)+.003+.0052*wide)
  eye.rotation.y=aim*4.8;eye.scale.set(1+.14*wide,(1-k)*(1-.25*f.signal*(c.whistling?1:0)),1)
  shut.visible=k>.73;eye.visible=!shut.visible
  orbit.visible=wide>.25&&!shut.visible
  if(orbit.visible)orbit.scale.set(wide,wide*(1-k),wide)
  shut.rotation.z=f.smile?PI:0
  brow.position.y=.279+.012*f.brow-.005*k+.002*s*f.roll/6
  brow.rotation.z=-s*(.39*f.arch+.055*f.brow)
 }
 const shape=f.lips||(f.smile?'smile':'frown')
 for(const name in mouths)mouths[name].visible=name===shape
 const m=mouths[shape]
 m.scale.set(f.w,f.open,1);m.position.y=lipY-.009*(f.open-1)
}

// Resolve target coordinates in the moving torso frame, and bend a shoulder
// and elbow towards each hand. Prop sockets follow the same wrist transform.
function arms(T,g,key,t,f){
 const c=g.castRig,{rest,head,torso,whistle,hold}=c,{id,pose}=g.userData
 const V=(...p)=>new T.Vector3(...p)
 const delta=head.quaternion.clone().multiply(rest.get(head).q.clone().invert())
 const byHead=p=>p.clone().sub(head.position).applyQuaternion(delta).add(head.position)
 const draw=1-f.signal
 const release=V(-.065*draw,-.445*draw,.078*sin(draw*PI)-.064*draw)
 const wrist=new T.Quaternion().setFromEuler(new T.Euler(-draw*.48,0,.11*draw)).multiply(delta)
 if(c.whistling){
  whistle.position.copy(byHead(rest.get(whistle).p)).add(release)
  whistle.quaternion.copy(wrist).multiply(rest.get(whistle).q)
  const offset=V(0,-.032,.071).applyQuaternion(whistle.quaternion).add(whistle.position).sub(c.ringpoint)
  const {buffer,xyz,blend}=c.cord
  for(let i=0;i<buffer.count;i++){
   const r=blend[i]
   buffer.setXYZ(i,xyz[i*3]+r*offset.x,xyz[i*3+1]+r*offset.y,xyz[i*3+2]+r*offset.z)
  }
  buffer.needsUpdate=true
 }
 for(const a of c.arms){
  const {s,target,sh,upper,fore,elbow,top,low,palm}=a
  const pos=target.clone(),pole=a.pole.clone()
  let orient
  if(c.hiding||c.counting){
   pos.copy(byHead(target))
   const lift=clamp(f.hands+(s<0?.086:-.086)*sin(PI*f.hands))
   pos.lerp(V(s*.32,-.18,.43),1-lift);pos.z+=sin(lift*PI)*.119
   orient=delta
  }else if(a.small){
   if(c.whistling){
    pos.copy(target).sub(rest.get(whistle).p).applyQuaternion(wrist).add(whistle.position)
    orient=wrist
   }else{
    pos.copy(byHead(target)).lerp(V(-.454,-.162,.333),draw)
    pos.z+=.138*sin(PI*draw)
    orient=new T.Quaternion().setFromEuler(new T.Euler(draw*.92,0,draw*.14)).multiply(delta)
     if(key===5){
     // The lid rotates around its rear edge and is scaled with the trolley.
     // Approach the near rail, then keep the fingertips on it through closure.
     const w=ramp(t,1.54,2.39),a=1.51-.925*ramp(t,2.4,3.4)
     const world=V(.961,-1.77+1.255*(.526-.67*cos(a)+.145*sin(a)),.979+.67*sin(a)+.145*cos(a))
     world.sub(g.position).applyQuaternion(g.quaternion.clone().invert())
     world.sub(c.base.position).applyQuaternion(c.base.quaternion.clone().invert()).divide(c.base.scale)
     world.sub(torso.position).applyQuaternion(torso.quaternion.clone().invert())
     pos.lerp(world,w)
     pos.x-=.135*sin(w*PI)
     orient.slerp(new T.Quaternion().setFromEuler(new T.Euler(-a-1.13,-.34,.26)),w)
    }
   }
  }else if(a.gripping&&c.ringing){
   pos.y-=.171*f.bell;pos.z+=.098*f.bell;pos.x-=.048*f.bell
   orient=new T.Quaternion().setFromEuler(new T.Euler(.61*f.bell,-.081*f.bell,-.087*f.bell))
   hold.position.copy(pos);hold.quaternion.copy(orient).multiply(rest.get(hold).q)
  }else if(a.gripping){
   orient=new T.Quaternion().setFromEuler(new T.Euler(.49*draw,.07*draw,0)).multiply(delta)
   pos.copy(byHead(target)).add(V(.056*draw,-.247*draw,.119*draw))
   hold.position.copy(rest.get(hold).p).sub(target).applyQuaternion(orient).add(pos)
   hold.quaternion.copy(orient).multiply(rest.get(hold).q)
  }else if(pose==='grabbed'&&id!=='parent'){
   pos.y+=.034*sin(5*t);pos.z+=.035*f.breath
  }else if(pose==='grabbed'){
   // Counter the walk and the twist. The two guard sockets are world-locked
   // relative to the parent group translated by the scene's common rail.
   const b=rest.get(torso),shift=rest.get(c.base).p.clone().sub(c.base.position)
   shift.applyQuaternion(c.base.quaternion.clone().invert()).divide(c.base.scale)
   pos.applyQuaternion(b.q).add(b.p).add(shift).sub(torso.position).applyQuaternion(torso.quaternion.clone().invert())
   orient=torso.quaternion.clone().invert().multiply(b.q)
  }else if(a.digit){
   pos.lerp(V(s*.579,-.265,.095),1-f.point);pos.z+=.18*sin(PI*f.point);pos.y+=.078*f.point+.021*f.breath
  }else if(pose==='wave'||c.sprint){
   pos.lerp(V(s*.64,-.22,.219),1-f.hands);pos.z+=.228*sin(PI*f.hands)
   pos.y+=.028*sin(t*9+s);pos.x+=.023*sin(t*11+s)
   if(c.sprint||id==='driver'){
    // Counter-swing in the sagittal plane. The perpendicular bisector
    // defines an unambiguous elbow even at the backward extreme.
    const pump=-s*f.swing,r=id==='driver'?ramp(f.drive,.13,.84):1
    const shoulder=.92*pump-.21,bent=shoulder+1.08+.16*pump,mid=(shoulder+bent)/2
    pos.lerp(V(sh.x-.079*s*pump,sh.y-.238*(cos(shoulder)+cos(bent)),.238*(sin(shoulder)+sin(bent))),r)
    pole.lerp(V(.088*s,-sin(mid),-cos(mid)),r)
   }
  }else if(c.calling){
   pos.y+=.43*f.call;pos.x-=.123*f.call;pos.z+=.13*f.call
  }else if(c.ringing){
   pos.x+=.31*f.free;pos.y+=.37*f.free;pos.z+=.128*f.free
  }else{
   pos.y+=f.free*.237+.018*sin(t*2+s);pos.z+=.026*f.breath+.183*f.free;pos.x+=s*(.015*f.breath-.061*f.free)
  }
  const axis=pos.clone().sub(sh),length=axis.length()
  axis.normalize()
  const half=Math.max(.239,length*.5+.0001)
  const bend=Math.sqrt(Math.max(0,half*half-length*length*.25))
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const joint=sh.clone().lerp(pos,.5).addScaledVector(pole,bend)
  const fit=(obj,oldA,oldB,A,B,dir)=>{
   const next=B.clone().sub(A).normalize()
   const rotation=new T.Quaternion().setFromUnitVectors(dir,next)
   obj.position.copy(A)
   obj.quaternion.copy(rotation).multiply(rest.get(obj).q)
   obj.scale.y=A.distanceTo(B)/oldA.distanceTo(oldB)
   return rotation
  }
  fit(top,sh,elbow,sh,joint,upper)
  const follow=fit(low,elbow,target,joint,pos,fore)
  palm.quaternion.copy(orient||follow)
  palm.position.copy(pos).sub(target.clone().applyQuaternion(palm.quaternion))
 }
}

export function perform(T,g,key,t,d,abs=t){
 const c=g.castRig
 if(!c)return
 if(!c.rest)capture(c)
 restore(g)
 const f=acting(g,key,t,d,abs)
 travel(T,g,key,t,f)
 const {torso,head,rest,base}=c,b=rest.get(torso),h=rest.get(head)
 base.position.z+=f.sink||0
 torso.rotation.set(b.x+rad*f.lean,rad*f.twist,rad*f.bank,'YXZ')
 torso.position.set(0,.353,0).applyQuaternion(torso.quaternion)
 torso.position.y+=.706+f.lift
 if(g.userData.id==='student'&&c.tucked){
  // Fold down into the trunk as the lid approaches, retaining the seat and feet.
  const duck=key===5?ramp(t,2.28,3.31):key===12?1-ramp(t,.05,1.48):0
  const lower=key===5?.032+.258*duck:key===10?.146:.092+.167*duck
  torso.position.y-=lower
  torso.position.z+=key===5?.091+.173*duck:key===10?.303:.214+.081*duck
  f.pitch+=18*duck
 }
 head.rotation.set(h.x+rad*(f.pitch-f.lean),h.y+rad*f.yaw,h.z+rad*f.roll,'YXZ')
 face(c,g.userData.pose,f)
 arms(T,g,key,t,f)
}
