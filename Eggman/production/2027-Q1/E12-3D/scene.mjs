import {stage} from './camera.mjs';
import {cellar} from './cellar.mjs';
import {buildSurge} from './surge.mjs';
const {sin,cos,PI}=Math;
export const cuts=[[0,'The short'],[1.53,'A spark in the dark'],[3.68,'Cut power'],[5.24,'One ring'],[6.77,'Open till'],[8.33,'No deal'],[10.11,'Lights out'],[11.62,'The wall'],[13.83,'Manual power'],[15.73,'Crank'],[17.18,'Pedals'],[19.45,'Work'],[20.92,'Cadence'],[22.45,'Current'],[24,'The grid'],[25.98,'One left'],[27.72,'A glint'],[29.48,'Terms of service'],[31.83,'Till receipt'],[33.06,'Still pedaling'],[34.72,'A difficult realization'],[36.89,'Another turn'],[38.61,'Business is good'],[40.06,'Loop']];
export function shoot(T,scene){
 const S=stage(T,scene,null,'Generator cellar',{}),{k,egg,eg,V,ik,local,place,plant,poseEgg,tick,focus}=S;
 const R=cellar(k),A=buildSurge(k);
 function frame(cam,f){
  const {t,u,q,shot:i}=tick(f,cuts,41);
  const shock=q(.79,.97)-q(1.28,1.5)+q(3.74,3.989)-q(4.63,4.8)+q(10.11,10.23)-q(10.59,10.91);
  const power=1-q(.88,1.06)+q(22.57,25.32);
  k.uni.bounce.value.set(.221+.56*power,.374+.355*power,.657+.032*power);
  k.uni.lightColor.value.set(.51+.49*power+.32*shock,.69+.21*power+.24*shock,1-.25*power);
  const ped=t>=17.18,pace=Math.max(0,t-17.31),angle=pace*5.52-1.23*sin(pace*1.5),ride=ped?1:0,walk=q(11,14.48);
  const x=ped?-1.54:-.544-1.768*walk,y=ped?-.445:.033+.79*walk;
  const shake=(q(8.43,8.77)-q(9.73,10.03))*sin(13*t);
  let rot=ped?1.47:.317-1.49*walk;
  place(egg,x,y,ped?-.141+.027*Math.cos(2*angle):.037*sin(9.8*t)*sin(PI*walk),rot);
  plant(0,x,y,0,.49,.338,rot);plant(1,.868,.009,0,.411,.203);
  const disbelief=q(33.12,34.7)-q(37.08,38.82);
  poseEgg(t,.17*shock-.25*walk*(1-ride)+.321*disbelief+.051*cos(2*angle)*ride,.5*shake+.2*(1-walk)-1.04*ride-.28*disbelief,-.207*ride+.032*sin(2*angle)*ride,.112*shake+.18*disbelief);
  for(let s of [-1,1]){
   let grip=local(egg,s*.421,-.27,1.25+.048*sin(t*4+s));
   if(s===1)grip.lerp(local(egg,.435,-.42,1.851-.154*shake),q(7.97,8.61)-q(9.93,10.37));
   if(s<0)grip.lerp(V(x-.221,1.445,1.429+.078*sin(t*5)),q(11.1,11.94)-q(14.57,15.43));
   if(ped)grip.set(-1.128,-.445+.31*s,1.432+.016*cos(2*angle));
   ik(egg,s,grip,ped?-.69:walk&&!ped?-1.34:-1.028,0,rot);
   const p=R.frames[s===1?1:0];
   p.position.x=.25+s*.156*cos(angle);p.position.z=.389-s*.156*sin(angle);p.rotation.y=0;
   if(ped)ik(egg,s,V(p.position.x-1.635,p.position.y-.445,p.position.z+.3),.051*sin(angle)*s,0,PI/2,true);
   else{
    let d=sin(PI*walk)*.397*sin(9.91*t+s*PI/2);
    eg['UpperLeg.'+(s>0?'L':'R')].rotation.x=d;
    eg['LowerLeg.'+(s>0?'L':'R')].rotation.x=Math.max(0,d*.66);
   }
  }
  R.spokes[1].rotation.y=angle;R.spokes[0].rotation.y=angle*1.67;
  R.bike.visible=t>14.7;R.frame.visible=!(t>10.12&&t<13.83);
  const offer=q(1.63,2.4)-q(8.47,9.8)+q(30.88,31.93),smirk=q(29.24,30.13);
  A.root.position.set(.864,.01,.004);A.root.rotation.z=-.208+.067*sin(2*t);
  A.head.rotation.set(.062*cos(3*t)+.28*(q(25.93,27.13)-q(29.11,30.09)),.145*sin(2.41*t),-.33+.262*smirk+.09*cos(4*t));
  A.tail.rotation.set(.097*sin(4*t),.09*cos(t*3),.035*sin(5*t));
  const blink=[2.85,4.87,7.34,10.39,15,22,26.9,31.56,34.14,39.58].reduce((n,x)=>n+q(x-.08,x)-q(x,x+.088),0);
  A.eyes.forEach(g=>g.scale.z=1-.92*blink);A.irises.forEach(g=>g.position.y=-.039+.014*blink);
  A.arms[0].rotation.set(-.36-.723*offer,.15+.1*sin(3*t),0);
  A.hands[0].rotation.set(-.58-1.35*offer,.14+.098*cos(4*t),0);
  A.arms[1].rotation.set(-.251-.563*smirk,-.39-.452*smirk,.068);
  A.hands[1].rotation.set(-.571-.44*smirk+.201*sin(t*3),.515,0);
  A.prize.visible=offer>.02;A.prize.rotation.x=.94+2.072*offer;A.prize.rotation.z=.29+.452*sin(3.51*t);
  R.cash.position.y=-.647-.31*(q(6.57,6.85)-q(7.95,8.23)+q(31.91,32.19)-q(35.1,35.92));
  R.ad.visible=t>29.51;R.ad.scale.setScalar(1+.008*sin(9*t));
  R.lightning.visible=shock>.01||i===13;R.lightning.position.copy(A.prize.getWorldPosition(V()));R.lightning.rotation.y=.165*sin(57*t);R.lightning.scale.setScalar(.83+.15*sin(33*t));
  if(i===13)R.lightning.position.set(-1.474,-.125,1.749);
  R.bulbs.forEach(([j,p])=>{p.visible=j===18?t>27.84:t<.921||t>22.69+.155*j;p.scale.setScalar(1+.042*sin(j+12*t))});
  let C=(eye,target,lens=51,r=0)=>focus(cam,eye,target,lens,r);
  switch(i){
   case 0:C([-1.03+.82*u,-2.027+.26*u,2.031+.144*u],[-.524,-.139,1.965]);break;
   case 1:C([.134+.722*u,-2.001+.352*u,1.54-.275*u],[.817,-.077,1.322],54);break;
   case 2:C([1.35-1.76*u,-5.39+.64*u,1.68+.434*u],[.341,-.041,1.359]);break;
   case 3:{let p=A.prize.getWorldPosition(V());C([p.x-.22+.393*u,p.y-1.04+.158*u,p.z+.184],[p.x,p.y,p.z],47);break}
   case 4:C([1.14+.394*u,-2+.24*u,1.41+.17*u],[1.36,-.68,1.132],54);break;
   case 5:C([.06-.857*u,-2.01+.21*u,1.799+.388*u],[-.472,-.153,1.934],53);break;
   case 6:C([.313-.55*u,-4.93+.28*u,1.919],[.17-.62*u,.026,1.12],54,.035*sin(PI*u));break;
   case 7:{let p=eg['Hand.R'].getWorldPosition(V());C([p.x-.452,p.y-1.192,p.z+.362],[p.x-.049,p.y+.076,p.z],53,-.088);break}
   case 8:C([-2.113+.617*u,-2.47+.425*u,1.13+.438*u],[-1.618,.101,1.176],54);break;
   case 9:C([-1.14+.342*u,-1.796+.24*u,.881-.443*u],[-1.276,-.44,.472],51);break;
   case 10:C([-1.996+1.129*u,-2.389+.264*u,.185+.54*u],[-1.321,-.52,.623],58);break;
   case 11:C([-1.883+.692*u,-3.008+.362*u,1.971-.357*u],[-1.433,-.493,1.608],55);break;
   case 12:C([-2.592+.857*u,-3.91+.203*u,.682+.576*u],[-1.349,-.591,1.095],56);break;
   case 13:C([-1.87+.67*u,-2.713+.296*u,2.227+.443*u],[-1.5,.141,1.81],56);break;
   case 14:C([-2.85+5.38*u,-1.65,1.77+.36*u],[-1.91+3.881*u,1.416,3.075],53);break;
   case 15:C([1.419-.803*u,-2.059+.3*u,1.27+.748*u],[.86,.041,1.352+.506*u],54);break;
   case 16:C([1.349-.259*u,-.83+.29*u,2.482+.294*u],[1.152,.48,2.838],55);break;
   case 17:C([.756+.537*u,-3.149+.409*u,2.524-.133*u],[1.134,.742,2.262],54);break;
   case 18:C([1.013+.441*u,-2.23+.282*u,1.81-.269*u],[1.369,-.734,1.138]);break;
   case 19:C([-1.733+.914*u,-2.268+.211*u,.442+.349*u],[-1.3,-.52,.56],55);break;
   case 20:C([-.394-.83*u,-2.329+.189*u,2.251-.355*u],[-1.407,-.431,1.869],52);break;
   case 21:C([-1.83+.951*u,-4.247+.418*u,1.461-.412*u],[-1.341,-.42,1.11],53);break;
   case 22:C([1.032-.46*u,-6.684-.78*u,1.36+.778*u],[-.111,.043,1.522],53);break;
   case 23:C([-.74-.351*u,-2.61+.383*u,1.351+.685*u],[-1.504,-.47,1.848],54);break;
  }
  return i;
 }
 return {frame};
}
