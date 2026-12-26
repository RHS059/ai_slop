import {stage,mix} from './camera.mjs';
import {timber} from './stairs.mjs';
const {sin,cos,PI}=Math;
export const cuts=[[0,'Vibration'],[1.48,'The intruder'],[3.09,'Secret entrance'],[4.54,'The culprit'],[6.11,'Up'],[7.56,'And down'],[9.32,'Routine maintenance'],[10.41,'One drop'],[12.62,'Replacement'],[14.31,'Test'],[15.52,'Railing'],[17.28,'Dismantle'],[19.45,'The landing'],[21.37,'Concrete'],[22.82,'You heard it'],[24.13,'Trace the sound'],[25.59,'Lift the heel'],[27.21,'Peel'],[28.43,'A duck'],[29.84,'Hand off'],[31.27,'Deliberate placement'],[32.96,'He knows'],[34.27,'Again'],[35.88,'Whose duck']];
export function shoot(T,scene){
 const S=stage(T,scene,'shadow','Secret staircase',{key:[-.34,-.45,.88],mist:0x425384,fog:.049});
 const {k,egg,co,eg,cg,V,local,place,ik,poseEgg,tick,plant,focus}=S;
 const R=timber(k);
 const helper=new T.Group(),glove=eg['Hand.L'].clone(),wrist=k.part('Sleeve insert',[0,0,0],()=>{
  k.rod([0,0,0],[-.01,0,.818],.1,0xe42435,14,.129);
  k.cyl(0,0,.115,.138,.118,0xffad17,16);k.cyl(0,0,.026,.115,.071,0x171728,16);
 });
 glove.position.set(0,0,0);glove.scale.setScalar(.00838);helper.add(glove,wrist);scene.add(helper);
 const receive=new T.Group(),paw=cg['Hand.R'].clone(),cuff=k.part('Inhibitor band',[0,0,0],()=>{
  k.cyl(0,0,.224,.046,.443,0x211e32);k.cyl(0,0,.099,.09,.061,0xffb934,18);k.cyl(0,0,.031,.089,.061,0xffffff);
 });
 paw.position.set(0,0,0);paw.scale.setScalar(.0084);receive.add(paw,cuff);scene.add(receive);
 function frame(cam,f){
  const {t,shot:i,u,q}=tick(f,cuts,39);
  const squeaks=[.23,5.091,22.16,28.09,34.96,35.35],squeak=squeaks.reduce((v,a)=>v+q(a-.098,a)-q(a+.033,a+.32),0);
  const shiver=.013*sin(86*t)*squeak;
  const up=q(6.3,6.86)+q(6.95,7.48)-q(7.5,8.14)-q(8.25,8.84),speed=sin(up*PI),settle=q(19.61,22.134),lift=q(25.3,26.94)-q(34.36,34.966)+.685*q(35.41,35.813);
  const concrete=t>=15.53,px=concrete?.725-.291*settle:.488,py=concrete?1.023-1.461*settle:.32+.282*up,pz=concrete?0:.184+.092*up;
  const sy=concrete?-.15:-.09;
  const heel=concrete?.066*squeak:0;
  const lower=concrete?-.025-.074*lift:0;
  place(co,px,py,pz+lower+.02*Math.abs(speed),sy,.00843);
  plant(1,px,py-.019,pz,.31,.205,sy);
  const knees=q(9.13,9.95)-q(15.16,15.52),stare=q(22.78,23.34)-q(25.1,25.5)+q(28.46,29.25);
  const ex=-1.232+.19*knees,ey=-.136-.206*knees;
  place(egg,ex,ey,-.527*knees,.589);plant(0,ex,ey,0,.437,.351);
  poseEgg(t,.271+.21*knees-.217*stare,.353+.32*stare,.526*knees+.037*stare,.17*stare+.04*squeak);
  cg.Head.rotation.set(-.031+.318*(q(3.1,4.27)-q(9.8,11))+.21*lift+.087*cos(t*3.44),.071*sin(2.3*t)-.168*stare,-.44*(q(1.5,2.83)-q(3.67,4.32))-.28*stare+.088*cos(3.07*t));
  cg.Body.rotation.set(-.057+.052*sin(t*3),.048*sin(t*3.77),0);
  const blink=[2.28,5.68,7.83,14.83,19.83,23.14,25.14,33.73,37.19].reduce((s,a)=>s+q(a-.076,a)-q(a,a+.091),0);
  for(let side of ['L','R']){
   cg['Eye.'+side].scale.z=1-.953*blink;cg['Pupil.'+side].scale.z=1-.953*blink;
  }
  const kick=1-q(.07,.252)+q(4.44,4.86)-q(4.86,5.076)+q(14.32,14.77)-q(14.77,14.985);
  const feet=[];
  for(let s of [-1,1]){
   const side=s>0?'L':'R';
   let walk=sin(8.19*t+PI*s/2),wave=sin(PI*settle);
   let level=0,footY=0,h=0;
   if(!concrete){
    let a=s>0?q(6.3,6.86)-q(8.25,8.84):q(6.95,7.48)-q(7.5,8.14);
    level=.184+.184*a;footY=.305+.565*a;h=.201*sin(PI*a)+(s<0?kick*.136+shiver:0);
   }else{
    level=0;footY=py+.153*walk*wave-(s<0?.059:0);
    h=.181*Math.max(0,-walk)*wave+(s<0?.275*lift+.022*(1-lift)+.146*(q(21.36,21.84)-q(21.84,22.11))+.034*(q(28.09,28.34)-q(34.8,34.99)):0);
   }
   let p=V(px+.153*s,footY,level+.235+h);
   feet.push(p);ik(co,s,p,s<0?.227*lift:0,0,sy,true);
   ik(co,s,local(co,s*.241,-.085-.095*walk*wave,.787+.044*sin(4*t+s)+.056*stare),-.503-.31*wave*walk,0,sy);
   ik(egg,s,local(egg,s*.411,-.184-.213*knees,1.321+.094*sin(4.73*t+s)-.367*knees+.287*stare),-.82-.366*stare);
   ik(egg,s,V(ex+.188*s+.131*knees,ey-.28*knees,.281),0,0,.589,true);
  }
  const baseHeight=j=>.184*(j+1);
  for(let [j,a] of R.steps.entries()){
   const remove=q(16.9+.294*(4-j),17.92+.294*(4-j)),replace=j===0?q(12.53,13.021):0,arc=sin(remove*PI);
   a.position.set(.422-1.985*remove-2.37*replace,.308+j*.565+1.134*remove-.701*replace,baseHeight(j)*(1-remove)+(.08+.144*j)*remove+.938*arc+.433*replace+(j===0?shiver:0));
   a.rotation.set(.323*arc,-.385*arc-.563*replace,-.619*remove);
   a.visible=replace<.997&&i<16;
  }
  const install=q(12.69,14.32);
  R.spare.position.copy(R.steps[0].position);R.spare.rotation.copy(R.steps[0].rotation);
  R.spare.visible=i>=8&&i<=11;
  R.spare.position.set(.422-1.78*(1-install),.308-.62*(1-install),.184+.921*(1-install)+.1*sin(PI*install));
  R.spare.rotation.set(.087*sin(PI*install),.273*(1-install),-.43*(1-install));
  if(i===11)R.spare.visible=false;
  if(i===11)R.steps[0].visible=true;
  for(let [j,b] of R.bars.entries()){
   let s=j?1:-1,detach=q(15.55+.26*j,17.31+.26*j);
   b.position.set(.422+s*(.85+1.858*detach),1.094,.969+.461*sin(PI*detach)-.119*detach);
   b.rotation.set(0,1.48*s*detach,-.161*s*detach);
   b.visible=![7,8].includes(i)&&i<13;
  }
  R.oil.visible=i===6||i===7;
  const pump=q(10.36,10.759)-q(11.51,12.49);
  R.oil.position.set(-.57,-.078,.336+.28*(1-pump));R.oil.rotation.y=.36*pump;
  R.drops.forEach((g,j)=>{let a=q(10.69+.192*j,11.05+.192*j);g.visible=a>0&&a<1;g.position.set(-.189,.016,.374-.24*a)});
  let p=feet[0].clone().add(V(.006,.071,-.192));
  const peel=q(27.23,28.15),give=q(29.82,30.876),setDown=q(30.92,32.33);
  p.lerp(V(-.064,-.568,.372+.047*sin(t*4.7)),peel);p.lerp(V(.226,-.486,.477+.025*sin(4*t)),give);p.lerp(V(.285,-.461,.006),setDown);
  R.duck.position.copy(p);
  const press=q(34.83,34.977)-q(35.007,35.251)+q(35.29,35.386)-q(35.49,35.666);
  R.duck.scale.set(1+.232*press,1+.202*press,.337+.663*peel-.734*press);
  R.duck.rotation.set(.025*cos(8*t),.279*sin(PI*peel)-.214*sin(PI*give),-.288+.196*sin(t*3));
  R.duck.visible=i>=16;
  R.blast.visible=squeak>.028;R.blast.position.copy(i>=16?p:feet[0]);R.blast.position.y-=.211;R.blast.position.z+=i>=16?.084:-.037;
  R.blast.scale.setScalar(.82+.842*squeak);
  helper.visible=[7,8,17,18,19].includes(i);
  const close=q(26.83,27.65)-q(30.41,31.113);
  helper.position.copy(p).add(V(-.255-.494*(1-close),-.018,.111+.044*cos(4.21*t)));
  helper.rotation.set(0,-1.01,.031);
  if(i===7)helper.position.copy(R.oil.position).add(V(-.198,.01,.214));
  if(i===8)helper.position.copy(R.spare.position).add(V(-1.019,-.056,.067));
  receive.visible=i===19||i===20;
  receive.position.copy(p).add(V(.252+.297*(1-q(29.82,30.22)+q(32.29,32.89)),0,.138));
  receive.rotation.set(0,.916,.038);
  egg.root.visible=![0,1,3,4,7,8,9,12,13,15,16,17,18,19,20,21,22].includes(i);
  co.root.visible=![6,7,8,10,11,14,18,19,20].includes(i);
  k.props['Contact A'].visible=egg.root.visible;k.props['Contact B'].visible=co.root.visible;
  let C=(a,b,l=52,r=0)=>focus(cam,a,b,l,r);
  switch(i){
   case 0:C([-.177+.429*u,-1.138+.223*u,.234+.126*u],[.395,.088,.348+shiver],52);break;
   case 1:C([.158+.651*u,-1.479+.221*u,1.428+.319*u],[.492,.123,1.44],53);break;
   case 2:C([-1.626+1.527*u,-6.302+.671*u,1.621+.848*u],[-.123,.573,1.618],51);break;
   case 3:C([-.224+.496*u,-.985+.164*u,.633-.335*u],[.379,.104,.323+shiver],52);break;
   case 4:C([1.53+.586*u,-2.506+.449*u,1.141+.517*u],[.487,py,.82+pz],53);break;
   case 5:C([-.241+.567*u,-1.645+.142*u,.423+.334*u],[.452,py-.105,.256+pz],49);break;
   case 6:C([-1.642+.621*u,-2.788+.184*u,1.521-.629*u],[-.814,-.591,1.119],53);break;
   case 7:C([-.812+.396*u,-1.586+.219*u,.651-.265*u],[-.419,-.037,.356],53);break;
   case 8:C([-1.712+1.631*u,-3.679-.46*u,1.62-.656*u],[R.spare.position.x,-.081,R.spare.position.z+.123],56);break;
   case 9:C([.053+.78*u,-1.737+.203*u,.289+.263*u],[.444,.153,.294],52);break;
   case 10:C([.571-1.319*u,-5.883+.713*u,1.327+.823*u],[-.124,.48,1.315],59);break;
   case 11:C([-2.916+.77*u,-4.262-.557*u,2.216+.959*u],[-.266-.41*u,.889,1.047],59);break;
   case 12:C([.004+.614*u,-2.093-.724*u,.383+.61*u],[px,py,.908],54);break;
   case 13:C([-.462+.482*u,-1.901+.169*u,.234+.068*u],[.361,-.57,.179],53);break;
   case 14:C([-.617-.649*u,-1.787+.129*u,2.148+.094*u],[-1.124,-.171,2.024],57);break;
   case 15:C([.264+.452*u,-2.286+.173*u,1.62-1.198*u],[.414,-.547,1.22-.892*u],56);break;
   case 16:C([-.791+.206*u,-.976+.187*u,.073+.194*u],[.278,-.478,.212+.087*u],47);break;
   case 17:C([-.193+.16*u,-1.68+.193*u,.333+.192*u],[p.x,-.524,p.z+.089],52);break;
   case 18:C([-.103+.211*u,-1.562+.161*u,.436+.189*u],[-.087,-.566,.472],49);break;
   case 19:C([.272-.468*u,-1.845+.234*u,.823-.283*u],[.091,-.516,.557],53);break;
   case 20:C([.138+.371*u,-1.54+.221*u,.633-.451*u],[.256,-.5,p.z+.118],53);break;
   case 21:C([-.246+.867*u,-2.482+.352*u,1.319+.272*u],[.419,-.561,1.197],52);break;
   case 22:C([-.68+.168*u,-1.009+.183*u,.148-.057*u],[.285,-.495,.149],47);break;
   case 23:C([-.785+1.089*u,-5.522+.437*u,.448+.946*u],[-.325,-.245,1.062],53);break;
  }
  return i;
 }
 return {frame};
}
