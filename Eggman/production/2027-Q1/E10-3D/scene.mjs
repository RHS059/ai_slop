import {art} from './kit.mjs';
import {loadCast} from './cast.mjs';
import {booth} from './booth.mjs';
import {consoleProps,bookProps} from './console.mjs';
const {sin,cos,PI}=Math;
function ease(t,a,b){let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
export const cuts=[
 [0,'Call again'],[1.51,'Listening'],[3.68,'Busy'],[4.51,'Through the glass'],
 [6.47,'Averted gaze'],[8.39,'On hold'],[9.65,'Again'],[10.61,'Override'],
 [12.63,'Tape starts'],[13.97,'Bedtime'],[16.85,'The little star'],[19.87,'Recognition'],
 [22.62,'Chapter one'],[25.73,'Every night'],[28.52,'Pull up a chair'],[30.43,'Turn the page'],
 [31.61,'The storyteller'],[33.32,'Moonlight'],[35.63,'She looks up'],[37.28,'Disconnect'],
 [38.33,'All other lines'],[40.46,'One line left'],[41.47,'An unwritten ending'],[43.31,'Goodnight']
];
export function shoot(T,scene){
 const k=art(T,'Switchboard',{top:0x252051,horizon:0x7d438a,mist:0x563370,light:0xffe5ce,bounce:0xa4abd5,key:[-.37,-.69,.92],fog:.055});
 const set=booth(k),p=consoleProps(k),b=bookProps(k);
 const base=set.rim.children[0].material;
 const egg=loadCast(T,base,'model'),sage=loadCast(T,base,'sage');
 const eg=egg.bones,sg=sage.bones,V=(...a)=>new T.Vector3(...a);
 scene.add(k.root,egg.root,sage.root);
 const marks=k.part('Hearing the voice',[0,0,0],()=>{
   for(let j=0;j<3;j++)k.arc([0,0,0],.094+.048*j,-.97,.97,12,.009,0xffdf7b,1);
 });
 function frame(cam,f){
  const t=f/60,q=(a,b)=>ease(t,a,b),shot=cuts.findLastIndex(([a])=>t>=a),u=(t-cuts[shot][0])/((cuts[shot+1]?.[0]||45)-cuts[shot][0]);
  k.uni.time.value=t;set.stars.position.x=.77*sin(.15*t);
  const tap=shot===7;
  const sit=q(29.53,30.38),read=q(30.3,31.35),look=q(4.64,5.86)-q(7.89,8.88)+q(35.73,36.67)-q(37.14,37.61)+q(38.49,39.22);
  const press=q(11.28,11.73)-q(11.9,12.32),cut=q(37.38,38.08)-q(38.38,39.29);
  const x=-.808,y=.005-.026*sit-.143*(q(10.27,11.12)-q(12.04,12.62)),z=.004-.365*sit,theta=.166+.243*look*(1-sit)+.24*sit;
  egg.root.scale.setScalar(.00838);
  egg.root.position.set(x,y,z);egg.root.rotation.z=theta;
  const nod=.085*sin(t*3.95)+.129*q(20.06,21.17)-.121*q(21.71,22.28);
  const answer=q(19.93,21.08)-q(22.25,23.13);
  const speak=(q(43.31,43.56)-q(44.7,44.96)+q(31.56,31.68)-q(32.42,32.61)+q(33.3,33.42)-q(35.24,35.39))*(.55+.45*sin(t*29));
  eg.Head.rotation.set(nod-.15*read+.29*answer+.21*look,.062*sin(3.09*t)+.107*answer,.097*sin(t*3.02)+.51*look-.24*read);
  eg.Body.rotation.x=.017*sin(3.1*t)-.103*press-.086*read;
  eg.Moustache.rotation.y=.024*sin(8*t)+.077*speak;
  eg.Moustache.rotation.x=.049*sin(6*t)+.075*speak;
  const pull=q(28.68,29.57),tuck=Math.acos(1-.84*sit)/1.41010567;
  set.chair.position.set(x-.77*(1-pull),.092+.18*(1-pull),0);
  set.chair.rotation.z=-.62*(1-pull)+theta*pull;
  for(let s of [-1,1]){
   const side=s>0?'L':'R';
   eg['UpperLeg.'+side].rotation.x=-1.41*tuck;
   eg['LowerLeg.'+side].rotation.x=1.24*tuck;
   eg['Foot.'+side].rotation.x=.17*tuck;
  }
  const phoneDown=q(4.2,5.6)-q(7.2,8.16)+.48*answer+q(28.36,29.58)-q(29.78,31.7);
  const phone=egg.root.localToWorld(V(-34,-15-17*phoneDown,227-49*phoneDown));
  const hover=.023*sin(3.48*t);
  p.handset.position.copy(phone);p.handset.position.z+=hover;
  p.handset.rotation.set(-.14+.14*phoneDown,.23*phoneDown,theta-1.11);
  let cord=p.handset.localToWorld(V(0,0,-.253));
  p.spiral.position.copy(cord);p.spiral.scale.z=Math.max(.07,(cord.z-.985)/1.1);
  const bookCenter=V(-.978+.068*read,-.572,1.132+.166*read+.018*sin(3.28*t));
  p.panel.position.x=-.372;p.panel.position.y=-.696;
  p.labels.forEach(a=>{a.position.x=-.355;a.position.y=-.797});
  p.key.position.x=-.372;p.key.position.y=-.711;
  b.book.position.copy(bookCenter);
  b.book.rotation.set(1.32-.491*read,.044*sin(2*t),3.09+.13*read,"ZYX");b.book.scale.setScalar(.806);
  b.book.visible=shot>=14;
  for(let s of [-1,1]){
   const side=s===1?'L':'R';
   const goal=s<0?phone.clone().add(V(-.033,.069,-.046)):V(x+.446,y-.288,1.48+.07*sin(4*t));
   if(s>0) {
    goal.lerp(V(-.388,-.639,1.919-.26*press),q(10.08,11.12)-q(12.2,12.62));
    goal.lerp(V(-.514,-.149,1.325),q(28.5,29.15)-q(29.47,30.06));
    goal.lerp(b.book.localToWorld(V(-.348,.06,.002)),q(29.73,30.67));
   }
   egg.chain('Arm',side,goal,V(s*.94,.52,-.868));
   egg.angle(eg['Hand.'+side],s<0?-1.24:tap?-.194:-1.177-.42*read,0,theta);
  }
  
  p.key.position.z=1.487-.018*press;
  p.labels.forEach((o,i)=>o.visible=i===(t<8.64?0:t<11.71?1:t<31.53?2:3));
  const tapeVisible=![1,4,9,13,18,19].includes(shot);
  p.cassette.visible=tapeVisible;p.reels.forEach(o=>o.visible=tapeVisible);
  p.reels.forEach(o=>o.rotation.y=(Math.min(20.21,Math.max(t,13.16))-13.16)*5.18+q(25,25.86)*17.5);
  const catching=q(13.91,14.75)-q(27.98,28.54),soft=q(39.76,41.14);
  const sy=.059,sz=.29+.031*sin(t*3.09)-.147*soft;
  sage.root.position.set(.752-.113*cut,sy,sz);sage.root.rotation.z=-.171-.37*look-.212*cut;
  sage.root.scale.setScalar(.00823);
  sg.Head.rotation.set(-.072+.059*cos(t*3.11)-.186*catching+.206*look-.092*soft,.064*sin(3.41*t)-.18*catching-.098*soft,.041*sin(t*2.35)-.443*look+.296*(q(6.69,7.76)-q(9.14,9.89)));
  sg.Hair.rotation.y=.039*sin(t*4+.11);sg.Fringe.rotation.z=.045*sin(t*4);
  const ear=sg.Head.localToWorld(V(0,0,15.4));p.ear.position.copy(ear);p.ear.quaternion.copy(sg.Head.getWorldQuaternion(new T.Quaternion()));
  const blink=[2.65,5.76,7.94,14.45,16.31,26.34,27.53,36.23,38.94,42.15].reduce((v,a)=>v+q(a-.09,a)-q(a,a+.10),0);
  for(let s of [-1,1]){
   const side=s>0?'L':'R';
   sg['Eye.'+side].scale.z=1-.941*blink;
   sg['UpperLeg.'+side].rotation.x=.17+.2*sin(t*3.8+s);
   sg['LowerLeg.'+side].rotation.x=.31+.148*cos(t*2.67+s);
   const goal=V(.752+.264*s,-.111,sz+.806+.061*sin(t*3+s));
   const hold=(q(.86,1.85)-q(5.53,6.45))+(q(12.76,14.47)-q(26.92,28.42));
   goal.lerp(ear.clone().add(V(.241*s,-.08,-.12)),hold);
   if(s<0)goal.lerp(V(.398,-.326,1.144),cut);
   sage.chain('Arm',side,goal,V(s*.352,.5,-.66));
   sage.angle(sg['Hand.'+side],hold?2.64:-.576+.431*cut,0,-.3);
  }
  p.mute.position.z=1.038-.02*cut;
  const turn=q(30.74,31.58);
  b.page.rotation.z=3.14*turn;b.page.visible=turn<.986;
  b.tiny.position.set(.154+.024*cos(t*4.11),-.091,-.041+.044*sin(t*3.96));
  b.tiny.rotation.y=.142*sin(t*3.05);
  b.moon.visible=b.glow.visible=t>33.58;
  const moon=q(33.55,34.41);b.moon.scale.setScalar(moon+.142*sin(PI*moon));b.glow.scale.setScalar(moon*(1+.094*sin(t*6)));
  const story=shot===10||shot===15||shot===17;
  if(story){
    b.book.visible=true;b.book.scale.setScalar(1);b.book.position.set(-.848,-.982,1.495);b.book.rotation.set(-.216,.022*sin(t*2.02),.046);
  }
  set.lamps.forEach((g,i)=>g.visible=t<[38.114,38.758,39.414,40.001][Math.floor(i/4.5)]);
  marks.visible=shot===11&&t<20.99;marks.position.set(-.529,-.192,2.307);marks.scale.setScalar(.63+.34*sin(t*11));
  egg.root.visible=!story;
  set.rim.visible=set.glass.visible=p.desk.visible=set.chair.visible=!story;
  set.lamps.forEach(g=>g.parent.visible=!story);
  p.handset.visible=p.spiral.visible=egg.root.visible;
  const panelInFrame=!story&&![0,4,6,11,16,18,22].includes(shot);
  p.panel.visible=panelInFrame;p.key.visible=panelInFrame;p.labels.forEach(o=>o.visible=o.visible&&panelInFrame);
  cam.up.set(0,0,1);
  function lookAt(eye,point,lens){
    const target=V(...point);
    cam.position.set(...eye);cam.lookAt(target);cam.fov=lens;
    const d=cam.position.distanceTo(target);
    k.uni.depthBase.value=d*.378;k.uni.depthRange.value=Math.max(.42,d*1.631);
  }
  switch(shot){
   case 0:lookAt([-1.228+.911*u,-2.29+.395*u,1.91+.205*u],[-.852,-.128,1.964],52);break;
   case 1:lookAt([1.023-.57*u,-1.861+.349*u,1.434+.309*u],[.739,-.072,1.53],52);break;
   case 2:lookAt([-.791+.242*u,-1.882+.221*u,1.217],[-.355,-.775,1.355],54);break;
   case 3:lookAt([-.87+1.415*u,-5.534+.69*u,2.416-.74*u],[0,0,1.53],54);break;
   case 4:lookAt([-.925+.322*u,-1.152-.154*u,1.783],[.713+.055*u,-.011,1.542],47);break;
   case 5:lookAt([-.42+.044*u,-1.994+.216*u,1.481],[-.358,-.736,1.34],46);break;
   case 6:lookAt([-.32-.31*u,-1.952+.251*u,2.15],[-.787,-.146,2.038],48);break;
   case 7:lookAt([-.913+.276*u,-1.791+.105*u,2.077],[-.402,-.691,1.521],53);break;
   case 8:lookAt([1.318-.621*u,-2.42+.28*u,1.44],[.798,-.553,1.192],54);break;
   case 9:lookAt([.142+.432*u,-1.955+.252*u,1.844+.173*u],[.748,-.103,1.539],49);break;
   case 10:lookAt([-.97+.27*u,-3.119+.35*u,1.969-.16*u],[-.871+.058*u,-1.042,1.508],45);break;
   case 11:lookAt([-.248-.633*u,-1.926+.338*u,1.867+.273*u],[-.797,-.128,2.071],55);break;
   case 12:lookAt([.661+.243*u,-1.91+.274*u,1.309],[.808,-.704,1.23],49);break;
   case 13:lookAt([.324+.418*u,-1.452-.183*u,1.936-.132*u],[.739,-.05,1.57],53);break;
   case 14:lookAt([-3.186+.38*u,-3.075-.071*u,1.813-.372*u],[-1.263+.312*u,.07,1.17],52);break;
   case 15:lookAt([-1.313+.825*u,-3.211+.275*u,2.147],[-.896,-.997,1.46],49);break;
   case 16:lookAt([-.79+.73*u,-2.924+.372*u,1.96+.267*u],[-.815,-.241,1.582],50);break;
   case 17:lookAt([-.684-.16*u,-3.285+.334*u,1.91-.15*u],[-.81,-1.053,1.525],47);break;
   case 18:lookAt([-.259+.515*u,-1.501+.228*u,1.339+.283*u],[.617,-.092,1.528],52);break;
   case 19:lookAt([.07+.06*u,-1.873+.066*u,1.976],[.498,-.233,1.354],49);break;
   case 20:lookAt([-.574+1.03*u,-4.502-1.557*u,1.286+.601*u],[0,.23,1.394],54);break;
   case 21:lookAt([-.812+.193*u,-1.905+.154*u,1.321],[-.349,-.781,1.35],49);break;
   case 22:lookAt([-.159-.822*u,-2.617+.217*u,1.537+.481*u],[-.809,-.125,1.557],54);break;
   case 23:lookAt([.353-.912*u,-4.653-.907*u,1.655+.566*u],[0,0,1.398],56);break;
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld();scene.updateMatrixWorld(true);return shot;
 }
 return {frame};
}

