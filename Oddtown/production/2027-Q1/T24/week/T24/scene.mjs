import fs from 'node:fs';
import * as T from '../../key/studio/vendor/three.module.min.js';
import {sample,tracks} from '../../key/studio/timeline.js';
import {init,done,cur,cut,joe,friend,hand,prop,at,V,Q,mix,fade} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {buildProps,neighborhood} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(24),root='week/T24/';buildProps();neighborhood();caption(meta,root);
const {PI,sin,cos,abs,min,max,hypot}=Math,D=PI/2,sides=[-1,1],blank=[0,0,0];
const kit=(...args)=>citizen('student',...args);
const ramp=(u,a,b)=>min(1,max(0,(u-a)/(b-a))),pulse=(u,mid,w)=>Math.exp(-((u-mid)**2)/(w*w));
const plus=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),turn=(a,y)=>[a[0]*cos(y)+a[2]*sin(y),a[1],a[2]*cos(y)-a[0]*sin(y)];
const rotate=(a,e)=>V(a).applyEuler(new T.Euler(...e,'YXZ')).toArray();
function shot(b,title,eye,target,fov=44,stage='fountain',to=null){
 const camera={eye,target,fov};
 if(to){camera.endEye=to[0];camera.endTarget=to[1];camera.endFov=to[2]||fov}
 const s=cut(b,stage,camera,title,13);
 if(stage==='fountain'&&(eye[2]<target[2]+.1||eye[0]<-2.1||b===4.614)){
   prop('homes',[1.29,0,11.218],1,[0,PI,0]);
   prop('homes',[12.417,0,.454],1,[0,-D,0])
 }
 return s;
}
function move(id,fn,stride=3){
 const len=cur().end-cur().start-1,keys=[];
 for(let i=0;i<len;i+=stride){const t=i/len;keys.push([t,...fn(t)])}
 keys.push([1,...fn(1)]);
 return prop(id,keys[0][1],keys[0][3],keys[0][2],keys);
}
// Sample the same shoulder rig as the editor for the instant a hand releases a coin or catches the lead.
function grip(a,side=-1,offset=[0,-.057,.143]){
 const seq=tracks(a,cur().start),name='upper_arm.'+(side<0?'R':'L');
 return u=>{
  const f=cur().start+at(u),k=sample(seq,f);
  const pivot=[(a.id==='student'?.31311:.352854)*side,.176426,0];
  const point=V([.176*side,-.525,0]).add(V(offset)).applyQuaternion(Q(k.bones[name])).add(V(pivot));
  point.applyQuaternion(Q(k.bones.torso)).add(V([0,1.05858,0])).add(V(jointPosition(a,'torso',f,cur().start)));
  return point.multiplyScalar(k.scale).applyAxisAngle(V([0,1,0]),k.yaw).add(V(k.position)).toArray();
 }
}
function sparks(center,n,start,duration,size){
 for(let i=0;i<n;i++){
  const dir=i*2.399963,offset=start+.075*duration*(i%5);
  move('spark',u=>{
   const t=ramp(u,offset,offset+duration),r=(.2+.56*t)*size;
   return [plus(center,[r*cos(dir),r*sin(dir)+t*.19,.26*sin(dir*5)*size]),[0,.3,t*2+i*.7],max(.001,sin(PI*t)*(.52+.15*(i%3))*size)]
  },3)
 }
}
function coin(a,start,end,dest,side=-1,high=.47){
 const h=grip(a,side),source=h(start);
 move('penny',u=>{
  const t=ramp(u,start,end),pos=u<start?h(u):mix(source,dest,t);
  pos[1]+=high*4*t*(1-t);
  return [pos,[t*PI*3.5+.2,-.28+.79*t,.154+t*3],max(.001,1-fade(u,end,end+.026))]
 },2);
 move('ripple',u=>{
  const t=ramp(u,end,end+.26);
  return [plus(dest,[0,.014-.069*t*t,0]),blank,max(.001,t*1.13)]
 });
 for(let i=0;i<10;i++){
  const dir=i*2.4;
  move('splash',u=>{
   const t=ramp(u,end,end+.23+.028*(i%3)),r=t*(.42+.07*(i%4)),p=plus(dest,[r*sin(dir),4*t*(1-t)*(.52-.078*(i%4)),r*cos(dir)]);
   return [p,[t*3,dir,t*.2],max(.001,sin(PI*t))]
  })
 }
}
function jointPosition(a,name,f,start){
 const keys=a.keys.filter(k=>k.jointPositions?.[name]);
 if(!keys.length)return blank;
 const right=keys.findIndex(k=>k.frame>f);
 if(right<=0)return keys[right<0?keys.length-1:0].jointPositions[name];
 const l=keys[right-1],r=keys[right];
 return mix(l.jointPositions[name],r.jointPositions[name],ramp(f,l.frame,r.frame))
}
// Each ear moves around a hinge in the rotated skull. Opposite paw pairs share a stride.
function puppy(path){
 function pose(u){
  const [x,z,yaw=0,y=.007,look=0,tilt=0,flop=0,d=0,running=0,pitch=0]=path(u);
  const phase=PI*2*d/.682,bob=running*.029*abs(sin(phase)),p=[x,y+bob,z];
  const local=v=>plus(p,turn(v,yaw)),h=local([0,.709,.222]),r=[pitch,yaw+look,tilt+.026*sin(u*8)];
  return {p,local,h,r,yaw,phase,flop,running}
 }
 move('pup',u=>{const a=pose(u);return [a.p,[0,a.yaw,0],1]});
 move('head',u=>{const a=pose(u);return [a.h,a.r,1]});
 move('tail',u=>{const a=pose(u);return [a.local([0,.397,-.251]),[.12*sin(u*27),a.yaw+.86*sin(u*43),0],1]});
 for(const s of sides){
  move('ear',u=>{const a=pose(u);
   return [plus(a.h,rotate([.251*s,.139,.007],a.r)),[a.r[0]-.16-.29*a.flop,a.r[1],a.r[2]+s*(.287+1.33*a.flop+.31*a.running*abs(sin(a.phase)))],1]
  });
  for(const j of sides)move('leg',u=>{
   const a=pose(u),bend=.821*sin(a.phase)*j*s*a.running;
   return [a.local([.127*s,.239-.051*abs(bend),.185*j]),[bend,a.yaw,0],1]
  },2)
 }
 return u=>pose(u).local([0,.542,.079])
}
function lead(a,collar,{side=1,pickup=false}={}){
 const wrist=grip(a,side,[0,.01,.06]);
 const loop=u=>plus(wrist(u),[0,pickup?1.751*(1-fade(u,.044,.542)):0,0]);
 move('loop',u=>[loop(u),[.036,0,.05*sin(5*u)],1]);
 const clip=u=>plus(collar(u),[0,.057,0]);
 move('clip',u=>[clip(u),[0,.055,.71],1]);
 const cord=(u,t)=>{
  const start=plus(loop(u),[0,-.192,0]),end=plus(clip(u),[-.035,.052,0]);
  return plus(mix(start,end,t),[0,-(.162+.029*sin(u*12))*4*t*(1-t),sin(t*5.92)*.046])
 };
 for(let i=0;i<9;i++){
  move('strap',u=>{
   const a=cord(u,i/9),b=cord(u,(i+1)/9),d=V(b).sub(V(a));
   const rot=new T.Quaternion().setFromUnitVectors(V([0,1,0]),d.clone().normalize());
   return [mix(a,b,.5),new T.Euler().setFromQuaternion(rot,'YXZ').toArray().slice(0,3),d.length()*5.14]
  })
 }
}
const castCoin={R:[[0,-.61,0,0],[.11,-.415,0,-.015],[.344,-1.863,0,.09],[.511,-1.65,0,.045],[1,-.42,0,.03]],
 H:[[0,.148,-.084,-.022],[.369,-.18,-.153,.04],[.65,.31,-.21,0],[1,.188,.207,0]]};
const first=[.017,-.438,-.619],second=[.653,.845,-.57],third=[1.35,2.138,-.66];
// 01–03. Catch the glint, show the basin and then follow the queue.
shot(.261,'One copper paw',[-.901,1.703,2.078],[-.349,1.585,-.03],47);
{
 const a=joe(...first,{face:[[0,'grin'],[.42,'gasp'],[.87,'happy']],H:[[0,.11,-.125,-.03],[.49,-.196,.091,.066],[1,.145,.17,-.04]],R:[[0,-1.55,0,.1],[.25,-1.46,0,.05],[.44,-1.973,0,.065],[1,-1.643,0,.041]]});
 const h=grip(a);
 move('penny',u=>{
  const t=ramp(u,.36,.961);
  return [plus(h(u),[.125*sin(t*PI),.39*sin(t*PI),.045*sin(t*PI)]),[t*2*PI,.412,t*PI*1.95],1.35]
 },2)
}
shot(.654,'The wishing pool',[2.592,5.741,-4.072],[.289,.692,-.284],53);
{
 const a=joe(.017,-.438,-2.48,{face:'grin',R:[-1.412,0,.118]});
 hand(a,'penny',1,[0,-.085,.143],[1.385,.26,.02]);
 friend(.653,.845,-2.25,{face:'happy',walk:[.24,.17,.747]});
 kit(.747,1.951,-2.36,{face:'grin',walk:[.226,.29,.85]});
}
shot(1,'Next in line',[-3.436,2.484,.954],[.867,1.16,1.351],47);

friend(.653,.845,-1.814,{face:[[0,'happy'],[.526,'laugh']],jump:[[.419,.79,.156]],L:[[0,-.23,0,0],[.621,-1.22,0,.78],[1,-.91,0,.39]]});
kit(1.35,2.138,-1.925,{face:'happy',H:[-.05,.066,-.015]});
// 04–05. The first penny lands at 7.0 seconds.
shot(1.46,'A wish in flight',[-3.347,2.297,-2.65],[-.473,1.014,-1.042],49);
coin(joe(.017,-.438,-2.48,{...castCoin,face:[[0,'focus'],[.382,'happy']]}),.273,.575,[-.764,.31,-1.481]);
shot(2,'Open arms',[-1.557,1.71,1.77],[-.012,1.301,-.441],47);
joe(...first,{face:[[0,'happy'],[.39,'grin'],[.916,'worry']],L:[[0,-.3,0,0],[.335,-1.262,0,.681],[1,-.995,0,.424]],R:[[0,-.3,0,0],[.335,-1.262,0,-.681],[1,-.995,0,-.424]],H:[[0,.118,-.284,0],[.357,-.217,0,.072],[.739,.184,.023,.022],[1,.178,.808,-.14]]});
// 06–07. Land on the second child’s mark. The floppy ears keep moving after each bounce.
shot(2.483,'Someone else gets the puppy',[-.018,1.406,4.067],[.637,1.012,1.18],47);
friend(.681,.617,-.126,{face:[[0,'gasp'],[.69,'laugh']],H:[[0,-.232,0,0],[.46,.33,0,.118],[.738,.237,-.32,-.085],[1,.361,.07,0]],
 L:[[0,-.414,0,.31],[.352,-1.478,0,.25],[1,-.825,0,.188]],R:[[0,-.45,0,-.4],[.375,-1.35,0,-.15],[1,-.85,0,-.14]]});
puppy(u=>[.592,1.35,-.135,.007+1.952*(1-ramp(u,.169,.46)**2)+.156*sin(PI*ramp(u,.46,.676)),.257*sin(u*7),.204*cos(u*9),.91*pulse(u,.417,.107)+.656*pulse(u,.581,.084)]);
sparks([.639,.67,1.36],11,.23,.45,.997);
shot(3,'Those ears',[.346,.68,3.807],[.572,.617,1.59],43);
friend(.681,.617,-.126,{face:'laugh',H:[.375,0,0]});
puppy(u=>[.592,1.35,-.135,.007+.129*abs(sin(u*PI*2.25))**4,.165*sin(u*7),.2*cos(u*9),.093+.923*abs(sin(u*PI*2.25))**4]);
// 08–09. A quiet wish, followed by a very red answer.
shot(3.503,'A quiet request',[-2.437,1.989,-2.378],[.066,1.218,-.935],49);
{
 const a=friend(.238,-.598,-2.459,{...castCoin,face:[[0,'focus'],[.644,'grin']],L:[[0,-1.226,0,-.044],[.32,-2.046,0,-.349],[.61,-1.952,0,-.349],[1,-.55,0,.171]],
 R:[[0,-.41,0,0],[.476,-.731,0,0],[.715,-1.839,0,.178],[1,-1.58,0,0]]});
 coin(a,.637,.837,[-.162,.31,-1.66],-1,.141)
}
shot(4,'A red leash for Kit',[.519,1.21,4.692],[1.36,.997,1.613],43);
const waitHands={L:[-1.321,0,.112],R:[-1.395,0,.044]};
{
 const a=kit(1.181,1.481,-.135,{...waitHands,face:[[0,'gasp'],[.527,'grin']],H:[[0,-.34,0,.088],[.46,.206,.18,0],[.65,.239,-.175,-.093],[1,.082,-.144,.021]]});
 const h=grip(a,1,[0,-.02,.303]);
 move('coil',u=>[plus(h(u),[0,2.48*(1-ramp(u,.049,.413)**2)+.109*pulse(u,.489,.027),0]),[0,-.176,3.95*(1-fade(u,.15,.519))],.926]);
 sparks(h(.5),11,.261,.376,.845)
}
// 10–12. Spot the gap. Leave the front of the queue and sprint around to the other side.
shot(4.274,'One empty spot',[-.647,1.635,2.173],[-.457,1.43,.451],41);
joe(-.477,.429,.158,{face:[[0,'worry'],[.31,'gasp'],[.825,'focus']],H:[[0,.019,-.267,-.059],[.337,-.048,.646,.163],[1,.032,.599,.039]],R:[[0,-.72,0,0],[.839,-1.068,0,.636],[1,-1.119,0,.636]]});
shot(4.614,'Nobody behind her',[-1.751,2.575,2.49],[1.191,.963,1.829],51);
{
 const a=kit(1.181,1.481,-1.778,{...waitHands,face:'happy',H:[[0,-.085,-.084,0],[.79,.062,-.919,-.182]]});
 hand(a,'coil',.937,[0,-.02,.301],[1.303,.15,0],1)
}
shot(5,'Taking the long way round',[-.161,2.151,6.127],[-.154,.966,1.679],55);
joe(-1.091,.013,.424,{walk:[3.371,.016,1,9],face:[[0,'focus'],[.812,'grin']],strength:1.52,H:[-.126,.088,0],T:[.158,.033,.069]});
shot(5.36,'Made it',[-3.538,2.563,2.186],[.891,1.107,1.712],56);
{
 const a=kit(.743,.938,-1.532,{...waitHands,face:'happy',H:[[0,0,.242,0],[.473,-.11,-.562,.025],[1,-.057,.06,.175]]});
 hand(a,'coil',.937,[0,-.02,.301],[1.303,.15,0],1);
 joe(1.36,3.812,-2.826,{walk:[1.398,.014,.534,4],face:[[0,'focus'],[.526,'grin']],H:[[0,.055,.093,0],[.693,.234,.344,-.22],[1,.052,.417,0]],R:[[0,-.2,0,0],[.68,-1.001,0,-.47],[1,-.922,0,-.291]]})
}
shot(5.622,'The last coin',[-2.377,2.047,-2.879],[-.077,.923,-1.083],48);
coin(kit(.131,-.588,-2.36,{...castCoin,face:'grin'}),.376,.811,[-.154,.31,-1.647],-1,.171);
shot(6,'She points to Joe',[-.865,1.965,4.477],[.68,1.11,.912],52);
kit(.112,.315,-.414,{face:'grin',L:[[0,-.39,0,.05],[.316,-1.762,0,.618],[.67,-1.79,0,.579],[1,-1.567,0,.545]],
 H:[[0,.011,-.334,0],[.421,-.192,.704,.164],[1,-.238,.701,-.034]]});
joe(1.146,1.474,-1.364,{face:[[0,'happy'],[.417,'gasp'],[.818,'grin']],H:[.113,-.46,-.076]});
// 16–17. First the clip catches the collar. Then the loop catches Joe.
shot(6.418,'The brass clip',[-1.991,.795,1.877],[-.232,.531,.538],45);
{
 const c=puppy(u=>[-.251,.388,.646,.007,-.615*fade(u,.14,.742),.147*cos(7*u),.111*pulse(u,.57,.068),0,0,-.164]);
 const clip=u=>plus(c(u),[-.253,-.012+1.238*(1-fade(u,.18,.604)),.172]);
 move('clip',u=>[clip(u),[.075,-.976,.736],1.36]);
 for(let i=1;i<=9;i++)move('strap',u=>[plus(clip(u),[-.092*i,.142*i,.05*i]),[0,.498,.636],.907]);
 sparks(c(.61),7,.58,.32,.424)
}
const arm={L:[[0,-1.336,0,.044],[.535,-1.327,0,.067],[.637,-1.01,0,.082],[1,-1.195,0,.031]]};
shot(7,'The other end of the job',[.874,1.553,4.751],[.036,1.006,.521],50);
{
 const a=joe(-.441,.084,.101,{...arm,face:[[0,'worry'],[.491,'gasp'],[.764,'laugh']],
 H:[[0,-.131,.214,.04],[.564,.46,.255,-.161],[.873,.271,.355,.044]]});
 const c=puppy(u=>[.673,1.114,-.247,.007,-.513+.378*sin(u*7),.233*cos(u*5),.35*pulse(u,.74,.073),0,0,-.157]);
 lead(a,c,{pickup:true});
 sparks(grip(a,1)(.541),9,.467,.309,.551)
}
// 18–19. Keep the leash on the hand throughout the jog and let the puppy pick the route.
function jog(x,z,distance,yaw,swerve=0){
 const a=joe(x,z,yaw,{walk:[distance,0,1],face:[[0,'grin'],[.296,'gasp'],[.63,'laugh']],
 H:[[0,.259,.312,-.048],[.459,.073,.19,.056],[1,.199,.17,-.126]],T:[.107,0,.045],
 contact(a,k,u){k.bones['upper_arm.L']=[-1.238+.075*cos(u*17),0,.063]}});
 const c=puppy(u=>{
  const d=distance*u,off=turn([.927+swerve*sin(u*PI),0,1.335+d],yaw),rot=yaw+swerve*cos(u*PI);
  return [x+off[0],z+off[2],rot,.007,.144*sin(u*6),.071*sin(17*u),.108,d,1]
 });
 lead(a,c)
}
shot(7.494,'He sets the pace',[.19,1.438,4.014],[-.232,1.022,-.097],49,'park',[[.19,1.438,6.825],[-.232,1.022,2.714]]);
jog(-.752,-.687,2.811,0);
shot(8,'Turn left at the bench',[-1.108,.64,3.987],[-.628,.923,.741],52,'park',[[-1.108,.64,6.598],[-.628,.923,3.352]]);
jog(-.897,-.431,2.611,0,-.518);
// 20. The next customer is already in line.
shot(9,'One more wish',[-4.116,1.519,.649],[.174,.929,.522],48);
{
 const a=joe(-.181,.072,-1.645,{face:[[0,'happy'],[.605,'grin']],H:[[0,.033,-.306,.031],[.428,.095,.339,0],[.722,.264,.807,.06],[1,.157,.777,-.056]],R:[-1.411,0,.107]});
 hand(a,'penny',1,[0,-.099,.163],[1.411,.111,0]);
 puppy(u=>{
  const t=ramp(u,.015,.671);
  return [.491,2.371-1.113*t,-2.488+.786*fade(u,.637,.839),.007,.099,.243*fade(u,.738,.856),.39*pulse(u,.856,.081),t*1.113,1-fade(u,.601,.725),-.124]
 })
}
done();
