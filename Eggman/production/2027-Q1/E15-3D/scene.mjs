import {stage,mix} from './camera.mjs';
import {hall} from './room.mjs';
const {PI,sin,cos}=Math;
export const cuts=[[0,'A simple favor'],[1.44,'Volunteer'],[3.061,'One piano'],[5.41,'The heavy end'],[7.283,'Find a grip'],[8.99,'Heave'],[10.81,'The music room'],[12.75,'Held high'],[13.91,'Level keys'],[15.47,'The gap'],[16.85,'Crawl'],[18.45,'Find the bolts'],[19.74,'The first bolt'],[21.43,'Just one more'],[22.697,'The last bolt'],[24.631,'Free'],[26.238,'One key'],[27.801,'Set it down'],[29.851,'The front door'],[31.674,'Contact'],[33.836,'Low C'],[35.476,'Try again'],[37.421,'A doorbell'],[39.736,'Encore']];
export function shoot(T,scene){
 const {k,egg,co,eg,cg,V,local,place,ik,poseEgg,plant,tick,focus}=stage(T,scene,'knuckles','Music room steps',{bounce:0xc1b3ba,light:0xffe4b9,key:[-.561,-.749,.972],mist:0xffc881,fog:.043});
 const R=hall(k);
 function frame(cam,f){
  const {t,u,shot:i,q}=tick(f,cuts,42);
  const crouch=q(6.891,8.077)-q(9.017,10.936)+q(26.612,28.156)-q(28.63,29.61);
  const shift=q(25.91,27.134),jump=q(9.073,12.131)-q(26.432,28.134),move=-.0698*shift;
  const impact=Math.exp(-7*Math.max(t-28.094,0))*Math.max(0,sin(25*(t-28.094)))*(t>28.094?1:0);
  const height=1.527*jump+.073*impact;
  R.room.position.set(move,0,height);
  const press=q(31.535,31.808)-q(32.884,33.414)+q(35.91,36.146)-q(36.797,37.267)+q(39.976,40.386)-q(41.34,41.789);
  const door=q(30.344,31.834)-q(32.727,33.427)+q(35.108,36.092)-q(36.871,37.354)+q(39.368,40.291)-q(41.164,41.979);
  R.door.rotation.z=1.095*door;
  R.hammer.position.z=.884-.087*press;
  R.bass.rotation.x=.151*press;
  R.notes.forEach((a,j)=>{
   const times=[31.726,36.061,40.261],born=times.filter(b=>b<t).at(-1);
   const w=(t-born-.113*j)/2.731;
   a.visible=w>0&&w<1;if(!a.visible)return;
   a.position.set(-.755+.592*w+.196*sin(8.181*w+j),-.585-.32*w,1.01+w*1.023+.16*sin(j*3.072));
   a.scale.setScalar(.072+.767*sin(w*PI));a.rotation.y=.36*sin(w*7.5+j);
  });
  const lift=q(7.03,7.931)-q(28.38,29.376);
  const cx=1.622+move+.092*(1-lift),cy=-.464+.069*jump;
  const cz=-.441*crouch+.011*sin(PI*jump);
  place(co,cx,cy,cz,-.511,.00813);plant(1,cx,cy,0,.305,.24);
  cg.Body.rotation.x=.17*crouch-.162*jump+.033*sin(t*4.243);
  cg.Head.rotation.set(.38*crouch-.284*jump+.047*sin(4.136*t),.05*cos(3*t),-.103+.147*sin(2.46*t)-.224*press);
  const blink=[1.94,4.91,7.91,12.43,15.72,25.14,28.28,31.92,36.42,39.47].reduce((s,x)=>s+q(x-.091,x)-q(x,x+.09),0);
  for(let s of [-1,1]){
   let side=s>0?'L':'R';
   cg['Pupil.'+side].scale.z=cg['Eye.'+side].scale.z=1-.944*blink;
   cg['Lock1.'+side].rotation.x=.103*sin(t*5.113)+.239*crouch;
   const g=local(co,s*.349,-.09,.835+.058*sin(3*t+s));
   g.lerp(V(1.421+move+.139*s,-.213-.135*s,height+.202),lift);
   ik(co,s,g,-.309-1.639*lift,0,-.567-.273*lift);
   ik(co,s,V(cx+s*.199-.097*crouch,cy-.068*crouch+.053*s,.235),0,0,-.433,true);
  }
  const crawl=i>=10&&i<=14;
  const point=q(5.304,6.159)-q(7.688,8.391),surprise=q(10.399,11.911)-q(15.539,16.84);
  const approach=q(16.693,18.931),second=q(20.975,22.422);
  let x=-1.198-.179*surprise,y=-.901-.069*sin(3*t);
  if(t>=29.851){x=-1.635-.573*door;y=-1.236-.532*door}
  place(egg,x,y,0,.367+.402*point);plant(0,x,y,0,.452,.353);
  poseEgg(t,-.363*surprise+.082*point+.214*press,.14+.127*sin(2.566*t)-.328*press,.058*point+.028*press,.118*surprise+.091*press);
  if(crawl){
   x=-3.718+1.084*approach+.749*second;y=-.661;
   egg.root.position.set(x,y,.362+.026*sin(t*9));egg.root.rotation.set(1.489,0,PI/2,'ZYX');
   eg.Head.rotation.set(-.951+.095*sin(5*t),-.196,.038*sin(4.956*t));
   plant(0,x+1.166,y,0,1.101,.433);
  }
  const a=R.bolts;
  let spin=q(19.727,20.874)+q(22.806,23.97),free=q(20.689,21.286)+q(23.758,24.411);
  for(let j=0;j<2;j++){
   const part=Math.min(1,Math.max(0,spin-j)),drop=Math.min(1,Math.max(0,free-j));
   a[j].rotation.z=PI*5.81*part;a[j].rotation.x=-.91*drop;a[j].position.z=.033-.215*part-.771*drop*drop;
   a[j].visible=drop<.982;
  }
  const choice=i>=13?1:0,attach=a[choice].localToWorld(V(0,0,-.255));
  R.wrench.position.copy(attach);R.wrench.rotation.z=-.34+.803*sin(10.61*t);
  R.wrench.visible=i>=11&&i<=14;
  for(let s of [-1,1]){
   let g=local(egg,s*.417,-.244,1.324+.049*cos(t*4+s));
   if(s===1)g.lerp(local(egg,.489,-.587,1.573),point);
   if(s<0)g.lerp(local(egg,-.485,-.223,2.076),surprise);
   if(crawl){
    g.set(x+1.783+.133*sin(t*9+s),y+s*.362,.204+.111*cos(7.217*t+s));
    if(s<0&&i>=11)g.copy(R.wrench.localToWorld(V(-.393,-.029,-.057)));
   }
   if(i>=18&&s>0)g.lerp(R.door.localToWorld(V(-.873,-.224,1.411)),q(29.81,30.52)-q(37.819,38.446)+q(39.25,39.88));
   ik(egg,s,g,crawl?-1.42:-.928-.578*point,0,crawl?1.27:.724);
  }
  egg.root.visible=![1,2,4,5,7,8,12,14,16,19,20].includes(i);
  co.root.visible=![0,3,8,9,10,11,12,13,14,16,18,19,20].includes(i);
  k.props['Contact A'].visible=egg.root.visible;k.props['Contact B'].visible=co.root.visible;
  const C=(a,b,l=53,r=0)=>focus(cam,a,b,l,r);
  switch(i){
   case 0:C([-1.41+.835*u,-3.039+.286*u,2.106-.441*u],[-1.064,-.984,1.977],52);break;
   case 1:C([1.237+.719*u,-2.816+.383*u,1.032+.459*u],[1.609,-.598,1.289],53);break;
   case 2:C([.895-1.558*u,-4.492+.615*u,1.179+.582*u],[.17,-.131,1.022],52);break;
   case 3:C([-1.893+1.159*u,-3.746+.154*u,1.546+.329*u],[-.973,-.936,1.669],56);break;
   case 4:C([1.986-.378*u,-2.797+.318*u,.619-.363*u],[1.399,-.314,.712-.271*u],53);break;
   case 5:C([2.241-.639*u,-3.421+.433*u,.451+.486*u],[1.391,-.181,.853+.553*jump],53);break;
   case 6:C([.514-.771*u,-8.27+.249*u,1.406+.382*u],[0,0,2.226],57);break;
   case 7:C([.697+.242*u,-3.231+.454*u,1.267+.323*u],[1.522,-.281,1.329],55);break;
   case 8:C([-.916+1.761*u,-3.879+.321*u,1.804-.522*u],[.115,-.18,1.071],54);break;
   case 9:C([.661-.725*u,-6.807+.686*u,.796-.379*u],[-.282,-.18,1.391],55);break;
   case 10:C([x+2.009,-3.252+.326*u,.592-.187*u],[x+1.554,-.095,.612],55);break;
   case 11:C([-1.466+.768*u,-3.081+.376*u,.467+.178*u],[-.753,-.524,.942],53);break;
   case 12:C([-.916+.432*u,-1.766+.093*u,1.041+.209*u],[-.689,-.597,1.275-.294*u],51);break;
   case 13:C([-.384+.894*u,-3.226+.287*u,.744+.102*u],[x+1.932,-.569,.892],54);break;
   case 14:C([.556-.541*u,-1.867+.183*u,1.163-.228*u],[.078,-.582,1.253-.239*u],49);break;
   case 15:C([-1.183+2.165*u,-7.791+.419*u,1.119+.47*u],[0,-.084,2.05],56);break;
   case 16:C([-.132+.669*u,-3.469+.307*u,1.28-.259*u],[.174,-.18,1.257],58);break;
   case 17:C([1.737-2.049*u,-7.897+.29*u,1.61-.867*u],[-.207,-.191,1.712+.088*impact],59);break;
   case 18:C([-1.04+.827*u,-5.313+.411*u,1.584-.326*u],[-1.424,-.721,1.411],54);break;
   case 19:C([-.328-.353*u,-1.55+.225*u,1.369-.238*u],[-.706,-.275,.938],53);break;
   case 20:C([-.955+.647*u,-2.856+.151*u,.821+.359*u],[-.491,-.344,1.442],53);break;
   case 21:C([.914+1.161*u,-4.171+.434*u,1.281+.457*u],[1.455,-.297,1.259],56);break;
   case 22:C([-.776-1.371*u,-4.227+.461*u,1.378+.459*u],[-1.572,-1.35,1.717],56);break;
   case 23:C([.389-.965*u,-9.227-.603*u,.799+.495*u],[-.361,-.375,1.647],57);break;
  }
  return i;
 }
 return {frame};
}
