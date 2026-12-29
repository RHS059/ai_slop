// The camera, props and actors are sampled from the same continuous clock.
// A board pose is retained so seeking between chapters never compounds a transform.
import {shots} from './story.mjs?v=11'
import {perform,restore} from '../family/perform.mjs?v=11'
import {outside} from './arrival.mjs?v=47'
import {moveAir} from '../air/air.mjs?v=47'
import {moveBot} from '../bots/bots.mjs?v=47'
const {sin,cos,PI,exp}=Math
const ease=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const hit=(x,w)=>exp(-((x/w)**2))
const shake=(x,w)=>x<0?0:Math.exp(-x/w)*sin(x*43)
// Travel as a fraction of subject distance, lateral slide, vertical reframe, roll.
const plot={
 1:[.149,.097,-.097,3],2:[.112,-.069,-.022,1],3:[.136,.076,.013,2],
 4:[.077,.046,.056,0],5:[.096,.028,-.05,-2],7:[.145,-.047,-.029,2],
 8:[.047,.04,.01,1],9:[.127,-.119,.037,2.6],31:[.135,.068,-.05,-1],
 32:[.113,.08,.024,2],33:[.112,-.095,-.039,-2],10:[.083,.024,-.015,2.1],
 11:[-.023,.007,.035,2],12:[.079,-.021,.024,2],13:[.028,-.001,-.004,3],
 13.5:[-.007,.03,.07,-2],14:[.02,.042,.051,1],15:[.036,-.041,.037,3],
 34:[-.053,.07,-.018,2],35:[-.07,-.06,.016,-3],36:[.028,.043,-.04,3],
 16:[-.057,.078,.057,-1],17:[.06,-.054,.009,1],18:[.095,.042,.059,-4],
 19:[.18,-.155,.115,-4],19.5:[.104,.079,.025,3],
 20:[.13,.179,-.066,3.6],21:[.107,-.094,.042,-2.5]
}
export function lens(s,base,t,d,abs,dy){
 const key=s.key,eye=base.eye.slice(),aim=base.aim.slice()
 const [travel,side,rise,bank]=plot[key]
 const delta=aim.map((x,i)=>x-eye[i]),dist=Math.hypot(...delta),h=Math.hypot(...delta.slice(0,2))
 const right=[delta[1]/h,-delta[0]/h,0]
 const u=t/d,m=.59*u+.41*ease(u,0,1)-.5
 const night=s.light==='night',nervous=key===19||key===19.5
 const gait=nervous?.026:night?.012:key===13?.008:.002
 const sway=(x)=>.51*sin(abs*4.14+x)+.3*cos(abs*7.413+2*x)+.141*sin(abs*17.71-x)+.096*cos(abs*28.97+3*x)
 let thump=0
 if(abs>=77.5){for(let a=77.75;a<=81.25;a+=.5)thump+=shake(abs-a,.093)}
 if(key===13.5)thump=shake(t-.16,.081)+shake(t-.66,.11)
 if(key===14)thump=shake(t-.71,.073)
 if(nervous)thump+=shake(abs-75.46,.18)*.53+shake(abs-76.55,.133)*.38
 const push=travel*m+(key===7?.053*(ease(t,1.75,2.05)-.5):0)+(key===33?.059*ease(t,3.46,3.95):0)
 const track=(key===11?0:key===33?-.082*(1-ease(t,0,.76)):key===13?.086*ease(t,1.64,3.12):0)
 for(let i=0;i<3;i++){
   const y=i===1?dy:0
   eye[i]+=delta[i]*push+dist*(right[i]*(side*m+.62*gait*sway(.74))+(i===2?-.24*rise*m+.004*thump+gait*.24*sway(2.14):0))+y
   aim[i]+=dist*(right[i]*(track+side*m*.18+gait*sway(1.8))+(i===2?rise*m+gait*sway(4.19)-.024*thump:0))+y
 }
 if(key===15)aim[0]-=.31*(1-ease(t,.45,1))
 let roll=base.roll+bank*m*PI/180+gait*1.57*sway(2.5)+.009*thump
 let fov=base.fov
 if(key===1){
   // Open on the flash and Kit's reaction. The lens retreats with her glance.
   const mix=ease(t,0,1.63),a=[.415,-1.64,1.37],b=[.445,-.64,1.577]
   for(let i=0;i<3;i++){
     eye[i]=a[i]+(eye[i]-a[i])*mix
     aim[i]=b[i]+(aim[i]-b[i])*mix
   }
   roll=(-9*PI/180)*(1-mix)+roll*mix+.018*shake(t,.22)
   fov=76+(base.fov-76)*mix
 }
 return {eye,aim,roll,fov}
}
export function direct(T,k,block,stage,set,air,haze){
 const {lid,alarm,hull}=set
 let last=null,roots=[],base,home
 function reset(){
   for(const {g,p,q,r} of roots){
     g.position.copy(p);g.quaternion.copy(q);g.scale.copy(r)
     if(g.castRig)restore(g)
     else if(g===air)moveAir(T,g,0,0,0,0)
     else if(g.act)g.act(0,0,0)
     else if(g.name.startsWith('Egg Robo / '))moveBot(T,g,0,0,0,0,0)
   }
   last=null;roots=[];alarm.rotation.z=0;haze.position.z=0
   set.arrival(0);k.uni.time.value=1.45
 }
 const board=key=>{reset();return block(key)}
 board.frame=seconds=>{
   const now=Math.max(0,Math.min(shots.at(-1).end-1/600,seconds))
   const s=shots.find(a=>now<a.end),{key}=s
   // Original performance clock. Three seconds of air before Kit's line,
   // three more between the count of three and the whistle.
   const abs=now>=92?now-19:now>=86.5?now-17:now>=81.5?now-14:now>=76.5?now-11:now>=71.5?now-8:now>=53?now-6:now>=43?now-3:now
   const t=key===10?Math.max(0,now-43):now-s.start,d=key===10?10:s.end-s.start
   if(s!==last){
     base=board(key);last=s;home=lid.rotation.x
     // Keep the shadow frustum stable for this shot, including random seeks.
     k.p.focus=null;k.setFocus(base.eye,base.aim)
     roots=stage.children.map(g=>({g,p:g.position.clone(),q:g.quaternion.clone(),r:g.scale.clone()}))
   }
   const dy=key===20||key===21?-1.6*(Math.min(abs,81.25)-79.5):0
   let count=0
   for(const {g,p,q,r} of roots){
     g.position.copy(p);g.quaternion.copy(q);g.scale.copy(r)
     const march=g.userData.procession
     const clock=march?t+(key===17?2.5:0)+march.phase:t
     if(march)g.revise(g,key,t,d,abs)
     if(g.castRig)perform(T,g,key===15?7:key,key===15?1.95+t:clock,d,abs)
     else if(g===air)moveAir(T,g,key,t,d,abs)
     else if(g.act)g.act(key,t,abs)
     else if(g.name.startsWith('Egg Robo / '))moveBot(T,g,key,clock,d,abs,count++)
     else throw Error('Unbound performer '+g.name)
     if(!march)g.revise?.(g,key,t,d,abs)
   }
   k.uni.time.value=(now>=40&&now<66?now:abs)+1.45
   if(alarm.visible)alarm.rotation.z=.42*sin(abs*2.66)
   if(hull.visible&&abs>=74){hull.position.x=12-(abs-75.8)*4.88;hull.position.y=56-(abs-75)*1.86;hull.rotation.z=-.95+.009*(abs-75)}
   if(haze.visible)haze.position.z=.047*sin(abs*1.862)
   lid.rotation.x=home
   if(key===5)lid.rotation.x+=.925*ease(t,2.4,3.4)
   if(key===11)lid.rotation.x+=.014*sin(t*4.73)-.093*ease(t,1.36,2.73)
   if(key===12)lid.rotation.x+=.42*(1-ease(t,.09,1.39))+.018*sin(t*4.27)
   if(key===13)lid.rotation.x+=.31*ease(t,4.26,4.98)+.007*shake((now-50.26)%.6625,.1)
   if(key===15)lid.rotation.x+=.225*ease(t,.74,1.086)-.016*shake(t-1.086,.093)
   if(key===13.5)lid.rotation.x+=.057*ease(t,.32,.94)
   k.uni.hasMap.value=0
   set.arrival(now)
   const insert=now>=40&&now<66?outside(now):null
   if(insert)return insert
   const current=base.angle?.(t)??base
   return current.locked?current:lens(s,current,t,d,abs,dy)
 }
 board.clear=reset
 return board
}
