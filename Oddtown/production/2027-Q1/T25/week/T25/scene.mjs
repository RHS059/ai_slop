import * as T from '../../key/studio/vendor/three.module.min.js';
import {init,done,cut,cur,at,socket,hand,joe,prop,fade,mix,surfaceHeight,V} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {bake} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(25);bake();caption(meta,'week/T25/');
const {PI,sin,cos,min,max,atan,sqrt}=Math,D=PI/2,Z=[0,0,0],hill=atan(3.34/11.65),up='rise',bakehouse='bakery_door',home='bluehouse';
const add=(a,b)=>a.map((v,i)=>v+b[i]),rot=(v,r)=>V(v).applyEuler(new T.Euler(...r,'YXZ')).toArray(),ramp=(x,a,b)=>min(1,max(0,(x-a)/(b-a)));
function shot(end,name,set,eye,target,fov=46,fromTo){
 const i=meta.beats.findIndex(b=>b.end>=end),b=meta.beats[i],cam={eye,target,fov};
 if(fromTo){cam.endEye=fromTo[0];cam.endTarget=fromTo[1];cam.endFov=fromTo[2]||fov}
 const s=cut(end===b.end?i+1:i+(end-b.start)/(b.end-b.start),set,cam,name,10);
 if(end===12.22)s.stageHide=['Lamp.Posts.iron','Lamp.Glow.glasswarm','Lamp.Cages.iron'];
 if(set===up && end<14){prop('homes',[1.29,0,10.853],1,[0,PI,0]);prop('homes',[10.017,.672,-4.093],1,[0,-D,0]);prop('homes',[-10.017,.672,-1.093],1,[0,D,0])}
 if(set===bakehouse)prop('awning',[0,2.967,-.088],1,[.24,0,0]);
 return s
}
function move(id,fn,n=3){
 const steps=cur().end-cur().start-1,k=[];
 for(let i=0;i<steps;i+=n){let u=i/steps;k.push([u,...fn(u)])}
 k.push([1,...fn(1)]);return prop(id,k[0][1],k[0][3],k[0][2],k);
}
function pjs(a){
 a.outfitTexture='./models/week/T25_pajamas.png';socket(a,'seams','torso');return a
}
function pose(path,u){
 const [x,z,yaw,d,pitch=0,steer=0]=path(u);
 const origin=[x,surfaceHeight(cur().stage,z)+.001,z],r=[pitch,yaw,0],point=v=>add(origin,rot(v,r));
 return {point,r,d,steer,yaw,pitch}
}
const climb=(z,d,x=0)=>u=>[x,z-d*u,PI,d*u/cos(hill),-hill];
const down=(z,d,x=0)=>u=>[x,z+d*u,0,d*u/cos(hill),hill];
function ride(path,opts={}){
 const {adult=false,steer=true,scoot,leap,snack=false,detail=false}=opts;
 const b=u=>pose(path,u);
 const left=u=>typeof scoot==='function'?scoot(u):adult?-.616:0;
 const seat=u=>b(u).point([left(u),1.013+.019*sin(b(u).d*6.8),-.332]);
 move('bed',u=>[b(u).point(Z),b(u).r,1]);
 for(let i of [-1,1])for(let j of [-1,1]){
  const hub=u=>b(u).point([1.199*i,.219,j*1.36-.052]);
  move('pad',u=>[b(u).point([1.199*i,.007,j*1.36-.052]),b(u).r,1]);
  const arr=u=>{
   const {r,d,steer}=b(u);
   const hinges=new T.Quaternion().setFromEuler(new T.Euler(...r,'YXZ'));
   const wobble=.11*sin(8*d+i)+.075*sin(d*4.1+j);
   const q=hinges.multiply(new T.Quaternion().setFromEuler(new T.Euler(0,j>0?steer:0,wobble,'YXZ')));
   return new T.Euler().setFromQuaternion(q,'YXZ').toArray().slice(0,3)
  };
  move('fork',u=>[hub(u),arr(u),1]);
  move('wheel',u=>{let r=arr(u);r[0]+=b(u).d/.219;return [hub(u),r,1]},2)
 }
 const steering=u=>.17*sin(b(u).d*4.5)+b(u).steer*1.93;
 if(steer)move('tiller',u=>[b(u).point([left(u),1.456,.214]),[b(u).pitch-.508,b(u).yaw,steering(u)],.831]);
 const kinematics=(a,k,u,x)=>{
  const o=b(u),scale=a.scale;
  const center=x===null?seat(u):o.point([x,1.015+.013*sin(o.d*6),-.354]);
  k.position=add(center,rot([0,-.533*scale,0],o.r));k.rotation=o.r;k.yaw=0;
  for(const s of ['L','R'])k.bones['thigh.'+s]=[-1.546,0,0];
  if(x===null&&steer){
   for(const s of [-1,1]){
    const arm='upper_arm.'+(s<0?'R':'L');
    k.bones[arm]=[-1.278-s*.318*sin(steering(u)),0,-s*.253]
   }
  }
 };
 const j=pjs(joe(0,0,0,{scale:.823,T:[[0,.046,0,0],[.56,.113,0,.041],[1,-.062,0,-.029]],face:'happy',...opts.j,contact(a,k,u){kinematics(a,k,u,null)}}));
 if(snack){
  hand(j,'toast',.81,[.111,-.038,.056],[1.658,.04,.134],-1,[[0,[.111,-.038,.056],[1.658,.04,.134],.81],[.31,[.193,-.036,.091],[1.715,.04,.13],.81],[.52,[.209,-.045,.085],[1.71,.02,.1],.705],[1,[.111,-.041,.056],[1.658,.04,.154],.71]]);
 }
 if(adult){
  const a=citizen('dad',0,0,0,{scale:.971,face:'grin',...opts.a,contact(a,k,u){
   kinematics(a,k,u,.641);
   if(leap){
    const t=fade(u,.055,.911),arc=4*t*(1-t);
    k.position=mix([2.199,.009,b(u).point([0,0,-.34])[2]],k.position,t);
    k.position[1]+=.91*arc;
    k.yaw=-.89*(1-t);
    k.bones['thigh.R']=[-1.546*t+.29*arc,0,0];
    k.bones['thigh.L']=[-1.546*t-.26*arc,0,0]
   }
  }});
  if(snack)hand(a,'toast',.832,[-.16,-.063,.089],[1.628,.086,-.121],1,[[0,[-.139,-.063,.089],[1.628,.086,-.121],.876],[.46,[-.211,-.033,.109],[1.76,0,-.05],.876],[.79,[-.21,-.053,.084],[1.75,0,-.1],.691],[1,[-.132,-.064,.112],[1.621,0,-.145],.691]]);
  if(leap)socket(a,'tray','torso',[0,-.072,.601],.863,[-.049,0,0]);
  else{
   move('tray',u=>[b(u).point([.627,1.252,snack?.796:.372]),b(u).r,.91]);
   if(!snack)move('bag',u=>[b(u).point([-.846,1.404,1.008]),[b(u).pitch,b(u).yaw,-.084],.899]);
  }
 }
 return j
}
function slice(x,z,yaw=.29){
 let h=surfaceHeight(cur().stage,z),r=cur().stage===up?hill:0;
 prop('burn',[x,h+.093,z],1.015,[r-D,0,yaw]);
 for(let i=0;i<6;i++){
  let dx=.312*sin(2.5*i+.39)+.124,dz=.366*cos(i*2.196);
  prop('crumb',[x+dx,surfaceHeight(cur().stage,z+dz)+.024,z+dz],.47+.026*i,[r,i,.47])
 }
}
const hold={L:[-1.166,0,-.145],R:[-1.166,0,.145]};
function load(x,z,yaw,opts={}){
 const a=citizen('dad',x,z,yaw,{...hold,face:'worry',T:[[0,-.086,0,-.052],[.355,-.047,.04,.093],[.76,-.034,0,-.076],[1,-.011,.014,.033]],...opts});
 socket(a,'tray','torso',[0,-.057,.614],1.1,[.079,0,0]);
 socket(a,'bag','torso',[-.615,.206,.471],.94,[.053,0,.171]);
 return a
}
const day={face:[[0,'sleepy'],[.31,'gasp'],[.811,'happy']],H:[[0,.245,0,.08],[.225,.283,0,.094],[.345,-.19,-.028,.049],[.699,.03,.261,-.089],[1,.011,.014,0]]};
shot(2.12,'The alarm has wheels',home,[1.649,2.273,7.826],[.124,1.225,1.136],54);
ride(u=>[0,.993+1.708*u,0,1.708*u],{j:day});
shot(4.68,'Sunday delivery',home,[-.492,2.222,5.024],[0,1.652,1.954],43);
ride(u=>[0,1.702+1.278*u,0,1.278*u],{j:{face:[[0,'happy'],[.296,'laugh'],[.817,'grin']],H:[[0,.039,0,.02],[.44,-.104,-.178,-.081],[1,.148,.578,.029]]}});
shot(6.506,'Missed the stop',bakehouse,[1.77,2.096,7.649],[0,1.379,.83],59);
ride(u=>[3.131-5.692*u,1.384,-D,5.692*u],{j:{face:[[0,'happy'],[.579,'gasp']],H:[[0,0,.26,0],[.418,.061,.948,.075],[1,-.121,-.356,.034]]}});
shot(7.86,'Wait for me',bakehouse,[-2.899,2.243,2.917],[.127,1.847,1.381],45);
ride(u=>[.346-1.276*u,1.416,-D,1.276*u],{j:{face:'gasp',H:[[0,-.061,.057,0],[.43,-.087,.735,.108],[1,-.074,1.036,.087]],T:[.112,.332,-.11]}});
shot(9.79,'The wobbly caster',up,[-2.638,1.218,-2.316],[-1.18,1.012,-1.892],44,[[-2.638,1.93,-4.781],[-1.18,1.729,-4.357]]);
ride(climb(-.54,2.465));
shot(11.19,'One starry pair of pajamas',up,[.216,4.679,-6.911],[-.036,2.841,-3.781],46);
ride(climb(-3.48,.915),{j:{face:'worry',H:[[0,.102,-.277,0],[.48,.538,.158,.085],[1,.397,-.404,-.079]]}});
shot(12.22,'Up the steepest street',up,[-6.842,4.513,-6.315],[.021,2.549,-4.826],55);
prop('main',[1.96,surfaceHeight(up,-5.826),-5.826],.97,[0,-1.923,0]);
ride(climb(-4.021,1.72),{j:{face:'focus'}});
shot(13.88,'What is that?',up,[1.281,4.063,-6.12],[.046,2.704,-3.227],41);
ride(climb(-2.751,1.149),{j:{face:[[0,'focus'],[.391,'gasp'],[.79,'worry']],H:[[0,.026,.329,0],[.391,.496,-.315,-.08],[1,.677,-.317,.139]],T:[[0,.023,0,0],[1,.313,0,-.079]]}});
shot(15.44,'Extra crispy',up,[.714,3.277,-5.91],[.778,1.72,-5.11],40);
slice(.782,-5.03);ride(climb(-2.49,.638));
shot(16.95,'A second slice',up,[-1.753,3.394,-6.727],[-.382,1.952,-5.703],43);
slice(-.493,-5.718,-.181);slice(.782,-5.03);
ride(climb(-3.21,.702));
shot(18.71,'A crooked line of toast',up,[1.46,5.778,-2.42],[.33,1.922,-6.268],46);
slice(.782,-5.03);slice(-.493,-5.718,-.181);slice(.424,-6.815,.524);slice(-.201,-7.842,-.541);ride(climb(-2.969,.847));
shot(20.68,'At the delivery door',bakehouse,[-.726,.517,3.074],[-.303,.102,1.21],47,[[-.467,1.37,3.732],[.102,1.096,.406],50]);
slice(-.498,1.78);slice(.318,1.146,-.321);slice(-.119,.447);
load(.108,-.214,.11,{H:[.259,.051,-.048]});
shot(22.23,'Dad!',bakehouse,[.246,1.774,2.59],[.082,1.485,.029],46);
load(.108,-.214,.11,{face:[[0,'gasp'],[.48,'happy']],H:[[0,.297,.18,.069],[.382,-.13,-.074,-.077],[1,.046,-.061,.036]]});
shot(24.2,'The leaning tower of pancakes',bakehouse,[-.326,1.666,5.949],[.126,1.308,.223],49);
load(.088,-.124,.17,{walk:[.656,.038,.979,3],H:[[0,.135,.01,.07],[.336,-.116,.26,.133],[1,.204,-.303,-.105]],contact(a,k,u){k.bones['upper_arm.L']=[-1.133,0,-.089];k.bones['upper_arm.R']=[-1.139,0,.101]}});
slice(-.498,1.78);slice(.318,1.146,-.321);
shot(25.37,'There goes another one',bakehouse,[.903,1.372,3.626],[.516,.699,1.116],51);
load(.198,.509,.081,{face:'gasp',H:[.381,.085,.152]});
move('burn',u=>{let t=ramp(u,.049,.734);return [[.574+.298*t,1.462+.264*t-1.628*t*t,1.224+.411*t],[4.712*t,.33*(1-t),-.526*t],.967]},2);
shot(26.7,'A little help?',bakehouse,[-1.509,1.996,2.799],[.175,1.438,.642],41);
load(.198,.509,-.236,{face:[[0,'worry'],[.509,'gasp']],H:[[0,.382,.141,.013],[.516,-.147,-.431,.114],[1,-.046,-.221,.073]]});
shot(28.012,'Hard right',bakehouse,[-.326,2.471,6.539],[-.874,1.762,2.696],51);
ride(u=>[-1.362+1.142*u,2.472+.657*u,.98-.965*fade(u,.051,.958),1.346*u,0,-.683*sin(PI*u)],{j:{face:[[0,'focus'],[.762,'happy']],H:[[0,-.019,-.246,.01],[1,.082,.458,-.087]]}});
shot(29.06,'Room for two',bakehouse,[-.118,2.557,5.994],[-.668,1.543,2.466],47);
ride(u=>[-.392,2.435+.209*u,0,.209*u],{steer:false,scoot:u=>-.616*fade(u,.052,.921),j:{L:[[0,-.633,0,.019],[.627,-1.246,0,.83],[1,-.947,0,.112]],R:[-.471,0,-.164],H:[-.05,.674,.067],face:'grin'}});
shot(30.14,'All aboard',bakehouse,[1.11,2.186,7.953],[.682,1.565,2.145],54);
ride(u=>[0,2.314,0,0],{adult:true,leap:true,steer:false,a:{...hold,face:[[0,'gasp'],[.64,'laugh']]},j:{face:'laugh',H:[-.159,.648,.171]}});
const bite={
 j:{face:[[0,'grin'],[.313,'gasp'],[.476,'smug'],[.928,'happy']],R:[[0,-1.316,0,.272],[.331,-2.109,0,.616],[.525,-2.079,0,.637],[1,-1.321,0,.137]],H:[[0,.149,-.211,0],[.346,.292,-.272,.093],[1,.017,.396,-.08]]},
 a:{face:[[0,'happy'],[.547,'gasp'],[.732,'smug'],[.917,'grin']],L:[[0,-1.29,0,-.219],[.312,-1.649,0,-.298],[.553,-2.104,0,-.614],[.739,-2.075,0,-.621],[1,-1.356,0,-.188]],H:[[0,-.044,-.421,.147],[.571,.223,.257,-.112],[1,-.024,-.292,.034]]}
};
shot(31.24,'Back down Main Street',up,[-1.873,2.444,2.229],[0,2.239,-3.863],53);
ride(down(-5.49,2.656),{adult:true,snack:true,steer:false,j:{face:'laugh',R:[-1.312,0,.121]},a:{face:'grin',L:[-1.493,0,-.224]}});
shot(33.51,'Two bites',up,[.128,2.708,1.761],[0,2.597,-2.811],49,[[.128,2.289,3.197],[0,2.178,-1.375]]);
ride(down(-2.811,1.436),{adult:true,snack:true,steer:false,...bite});
shot(35.12,'Home again',home,[-2.222,2.568,7.143],[.127,1.432,.87],51);
ride(u=>[-1.049+1.122*(1-(1-u)**2),1.287,.423*(1-fade(u,0,.931)),1.122*(1-(1-u)**2)],{adult:true,steer:false,j:{H:[0,.534,.012],face:'grin'},a:{...hold,face:'gasp'}});
shot(37.74,'Breakfast in bed',home,[1.022,2.442,5.033],[.096,1.799,1.124],46);
ride(u=>[.073,1.287,0,0],{adult:true,steer:false,j:{face:'laugh',L:[-1.323,0,-.118],H:[-.126,.502,.066]},a:{...hold,face:[[0,'gasp'],[.31,'laugh'],[.8,'grin']],H:[[0,.462,.176,.051],[.36,-.124,-.271,-.063],[.72,.004,-.573,.039],[1,.194,-.053,.065]]}});
shot(40,'Where next?',home,[-.811,2.405,3.933],[-.537,1.951,1.168],45);
ride(u=>[.073,1.287,0,0],{adult:true,snack:true,steer:false,j:{face:[[0,'happy'],[.493,'grin'],[.86,'laugh']],H:[[0,-.109,.529,.034],[.421,.05,-.151,-.057],[1,-.069,-.103,.081]],R:[[0,-.909,0,.168],[.583,-1.726,0,.194],[1,-1.572,0,.14]]},a:{face:'happy',L:[-1.42,0,-.176],H:[.047,-.421,0]}});
done();
