import {stage,mix} from './camera.mjs';
import {crossroads} from './road.mjs';
const {sin,cos,PI}=Math;
export const cuts=[[0,'You own the light'],[1.49,'Toe tap'],[3.26,'Six hours'],[4.39,'The red'],[6.09,'Perfect trap'],[7.92,'Horns'],[9.57,'At the line'],[11.14,'To the horizon'],[13.98,'Keep honking'],[15.48,'Unmoved'],[17.43,'A double take'],[18.71,'Behind Sonic'],[20.09,'Recognition'],[22.96,'My lunch'],[24.43,'Regret'],[26.13,'Reach'],[27.84,'Go'],[28.63,'The van moves'],[29.84,'Delivered'],[31.83,'Stone cold'],[34.23,'A tip'],[35.84,'For waiting'],[37.45,'Thank you'],[39.21,'Long lunch break']];
export function shoot(T,scene){
 const {k,V,egg,co,eg,cg,place,plant,ik,local,poseEgg,tick,focus}=stage(T,scene,'sonic','Industrial crossroads',{bounce:0xb3bfe1,light:0xffe4b5,key:[-.682,-.43,.971],fog:.038,mist:0xc7dcff});
 const R=crossroads(k);
 function frame(cam,f){
  const {t,u,shot:i,q}=tick(f,cuts,44);
  const call=q(14.11,14.76)-q(15.51,16.31),see=q(17.45,18.31),react=q(22.93,23.41)-q(25.7,26.02),reach=q(25.72,26.53)-q(28.13,28.7),tap=q(27.18,27.908)-q(28,28.336);
  const green=t>28.112,drive=q(28.39,31.341),trick=q(29.11,30.594),reveal=q(31.901,32.698);
  const front=3.041-1.053*drive;
  for(let [j,v] of R.trucks.entries()){
   v.position.y=front+3.611*j;v.position.z=.005*cos(26.381*t+2.11*j);
   v.rotation.y=.005*sin(t*14.71+j);v.visible=j<3||[4,6,7,8,17,23].includes(i);
  }
  const honk=[8.27,9.29,12.47,13.76,17.73].reduce((v,a)=>v+q(a-.14,a)-q(a+.03,a+.337),0);
  R.horn.visible=honk>.01;R.horn.position.set(.12,front-1.79,1.582);R.horn.scale.setScalar(1.522+1.53*honk);
  R.logo.rotation.x=-1.59*(1-q(18.642,19.772));R.logo.position.z=1.83+.198*q(18.642,19.772);R.control.visible=i<17;R.pole.visible=i<18;R.button.position.z=.153-.056*tap;
  R.lamp.forEach((a,j)=>{a.visible=j===(green?2:0);a.scale.setScalar(.949+.052*sin(7*t))});
  const lx=-1.011-.048*sin(2.94*t),ly=-.681;
  R.boxLunch.visible=t>=29.81;
  R.boxLunch.position.set(lx+.056*(1-trick),ly+.38*(1-trick),1.344+.038*cos(t*3.09)+.145*sin(trick*PI));
  R.boxLunch.rotation.set(.142+.16*reveal,-.061*sin(t*2.181),.167);
  R.food.scale.z=.284+.716*reveal;R.food.position.z=.013+.045*reveal;
  R.lid.rotation.x=-1.862*reveal-.084*sin(PI*reveal);
  R.frost.forEach((g,j)=>{let w=(.843*t+.223*j)%1;g.visible=reveal>.658;g.position.set(.339*sin(3.82*j+t),-.102,.264+.43*w);g.scale.setScalar(.889*sin(w*PI));g.rotation.y=t*2.27+j});
  const ex=-1.046,ey=-.101;
  place(egg,ex,ey,.001,.386+.223*call-.187*trick);
  plant(0,ex,ey,0,.429,.291);
  poseEgg(t,.131-.439*react+.263*trick,.271-.331*call+.261*see-.708*trick,.063*trick+.129*reach,.051+.14*react-.067*reveal);
  for(let s of [-1,1]){
   let g=local(egg,s*.431,-.253,1.351+.076*sin(t*4.48+s));
   if(s>0)g.lerp(V(-.642,-.467,1.843-.232*tap),reach);
   else g.lerp(V(-1.398,-.298,2.15),call);
   let p=R.boxLunch.localToWorld(V(s*.393,.058,.009));
   if(s>0)p.lerp(R.lid.localToWorld(V(.357,-.324,.052)),q(31.45,31.97)-q(32.71,33.67));
   g.lerp(p,trick);
   ik(egg,s,g,-.718+.53*reach-.979*trick);
  }
  const dash=q(28.033,28.727),move=q(28.79,29.677),tip=q(34.32,35.114)-q(36.71,37.61);
  const sx=.036+.128*dash+1.047*move,sy=.066-.647*dash+.305*move;
  const sr=-.152+.162*sin(t*1.63)-.82*move;
  place(co,sx,sy,0,sr,.00843);plant(1,sx,sy-.061,0,.297,.211,sr);
  const restless=q(1.53,2.14)-q(3.429,4.12),cycle=sin(22.932*t),stride=sin(PI*dash);
  cg.Body.rotation.x=.024*sin(3.78*t)+.217*stride;
  cg.Head.rotation.set(-.29*(1-move)+.186*restless-.071*tip+.061*sin(t*2.8),-.083*cos(t*3.27),.386-.907*move+.116*sin(t*2.41));
  const blink=[2.9,5.68,8.68,10.4,14.54,17.75,23.92,27.61,30.15,37.03,40.27,42.67].reduce((s,a)=>s+q(a-.096,a)-q(a,a+.094),0);
  R.driver.rotation.set(.071*cos(4*t),.091*sin(3.4*t),.251*move);
  R.arm.rotation.x=-.51*(1-tip)+.195*sin(t*3);
  for(let s of [-1,1]){
   let side=s>0?'L':'R';
   cg['Eye.'+side].scale.z=cg['Pupil.'+side].scale.z=1-.948*blink;
   cg['UpperLeg.'+side].rotation.x=.65*s*cycle*stride;
   cg['LowerLeg.'+side].rotation.x=.891*Math.max(cycle*s,0)*stride;
   cg['Foot.'+side].rotation.x=s<0?-.211*restless*(1-cos(13.733*t)):0;
   let g=local(co,.243*s,-.112+.16*cycle*s*stride,.773+.047*sin(3*t+s));
   g.lerp(local(co,s*.073,-.213,.94),.754*(1-move));
   if(s<0)g.lerp(V(.842,-.263,1.187),tip);
   ik(co,s,g,-.55-1.31*tip);
  }
  let start=cg['Hand.R'].getWorldPosition(V()).add(V(-.045,0,.074)),end=R.arm.localToWorld(V(.132,-.254,.205));
  const toss=q(35.73,36.67);
  R.coin.position.copy(start).lerp(end,toss);R.coin.position.z+=.354*sin(PI*toss);R.coin.rotation.set(.11+.075*sin(t*3),0,.32+2*PI*toss);
  R.coin.visible=t>34.24;
  egg.root.visible=![1,2,3,5,6,7,11,12,13,16,17,20,21,22].includes(i);
  co.root.visible=![0,2,3,5,8,9,10,12,13,14,15,16,18,19].includes(i);
  k.props['Contact A'].visible=egg.root.visible;k.props['Contact B'].visible=co.root.visible;
  let C=(a,b,l=52,r=0)=>focus(cam,a,b,l,r);
  switch(i){
   case 0:C([-1.711+1.038*u,-2.119+.314*u,1.839+.267*u],[-1.019,-.2,1.94]);break;
   case 1:C([-.315+.64*u,-1.137-2.229*u,.163+1.413*u],[.012,.031,.143+1.097*u],55);break;
   case 2:C([.51+.439*u,-1.303+.22*u,1.443-.29*u],[.861,.348,1.258],50);break;
   case 3:C([1.2-.519*u,-1.605+.341*u,1.873+.832*u],[.875,.222,2.341],48);break;
   case 4:C([-1.5+1.94*u,-5.722+.282*u,1.529+1.58*u],[-.106,.174,1.519],53);break;
   case 5:C([.1-.764*u,-2.587+.522*u,1.334+.382*u],[.13,1.32,1.237],53);break;
   case 6:C([-.421+1.174*u,-2.226-.842*u,.173+2.447*u],[.012,.178,.496+1.178*u],54);break;
   case 7:C([2.174-1.339*u,-3.713+7.369*u,4.07+8.249*u],[0,7.589+8.781*u,1.122],59);break;
   case 8:C([-.597+.564*u,-3.679+.819*u,2.931-1.364*u],[-.879,-.042,1.744],52);break;
   case 9:C([-.998+.622*u,-2.011+.304*u,1.845+.314*u],[-.963,-.223,1.991],55);break;
   case 10:C([-1.829+.73*u,-1.93+.373*u,2.195-.184*u],[-.966,-.191,2.077],54);break;
   case 11:C([-.559+.904*u,-3.742+1.91*u,1.271+1.293*u],[0,.616,1.389+.614*u],52);break;
   case 12:C([.733-.793*u,-2.022+1.287*u,2.653-.652*u],[0,1.219,2.016],50);break;
   case 13:C([.51-.452*u,-.858+.217*u,1.581+.436*u],[.022,1.213,2.064],50);break;
   case 14:C([-1.467+.812*u,-2.324+.489*u,1.93+.315*u],[-1.023,-.183,2.021],48);break;
   case 15:C([-.433+.297*u,-1.846+.233*u,1.846-.106*u],[-.578,-.519,1.595],50);break;
   case 16:C([.482+.248*u,-1.334+.181*u,1.634+.091*u],[.86,.241,1.944],49);break;
   case 17:C([-.16+.376*u,-4.56-.46*u,1.139+.58*u],[.062,.168,1.112],53);break;
   case 18:C([-1.478+.603*u,-3.028+.359*u,2.199-.379*u],[-.992,-.405,1.604],52);break;
   case 19:C([-.98-.127*u,-2.513+.238*u,2.725-.329*u],[lx,ly,1.637],54);break;
   case 20:C([1.523-.666*u,-2.276+.209*u,1.028+.51*u],[.99,-.255,1.138],56);break;
   case 21:C([.261+.383*u,-1.741+.203*u,1.316+.195*u],[.639,-.101,1.414],52);break;
   case 22:C([.147+.509*u,-1.531+.132*u,1.64-.439*u],[.421,.204,1.36],52);break;
   case 23:C([.495-1.381*u,-5.48-.996*u,1.676-1.072*u],[.077,-.131,1.259],55);break;
  }
  return i;
 }
 return {frame};
}
