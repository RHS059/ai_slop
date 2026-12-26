import {init,done,cut,cur,joe,cam,prop,half,zero,point,nod,gaze,raise,hold,recoil,react} from '../kit.mjs';
import {citizen} from '../citizen.mjs';
import {props} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(23);
props();caption(meta,'week/T23/');
const {sin,cos,PI}=Math,limit=u=>Math.max(0,Math.min(1,u)),ramp=(x,a,b)=>limit((x-a)/(b-a)),smooth=(x,a,b)=>{const u=ramp(x,a,b);return u*u*(3-2*u)};
const front=(x,y,d,z=0,fov=43,az=0,tilt=.063)=>cam(x,y,d,az,tilt,z,fov);
function shot(b,title,camera){
 const s=cut(b,null,camera,title);
 if(b>2){prop('rack',[.086,.016,-1.562]);prop('desk',[0,.01,.831],.758);prop('town_globe',[1.62,.953,.851]);}
 return s;
}
function move(id,fn,stride=3){
 const span=cur().end-cur().start-1,k=[];
 for(let i=0;i<span;i+=stride)k.push([i/span,...fn(i/span)]);
 k.push([1,...fn(1)]);return prop(id,k[0][1],k[0][3],k[0][2],k);
}
function weatherShop(){
 prop('stall',[0,.006,1.331]);if(cur().start!==0)prop('post',[.503,1.793,.469]);
 move('sun',t=>[[.314,2.368,.522],[0,0,t*.73],.551]);
 prop('town_cloud',[.517,2.298,.612],.079);
 prop('cup',[1.303,1.204,1.289],1,[0,.143,0]);prop('cup',[-1.169,1.204,1.319],1,[0,-.186,0]);
}

function child(x=.517,face='happy',options={}){
 return citizen('student',x,-.142,-.143,{scale:.947,id:'priya',face,H:gaze(-1),...options});
}
function hover(x,y,sz=.36,dark=false){
 move(dark?'storm':'town_cloud',t=>[[x+.049*sin(2*PI*t),y+.049*sin(4.17*t),.663],[0,.226*sin(3*t),.086*sin(5*t)],sz*(1+.04*sin(5.42*t))]);
}
function upturnedBook(x){
 prop('atlas',[x,1.055,.797],.531,[-.173,0,.019]);
}
function shower(x,y,height,width,first=0,end=1,n=18){
 for(let i=0;i<n;i++){
  const drift=i*.618033%1-.5;
  move('inkdrop',t=>{
   const a=(i*.381966+t*(2.029+i%3*.409))%1;
   const amt=smooth(t,first,first+.082)*(1-smooth(t,end-.08,end));
   return [[x+drift*width+.102*a,y-height*a,.867+.061*cos(i)],[0,0,.041],Math.max(.0002,amt*(.257+.041*(i%4))*Math.min(1,a*11,(1-a)*9))];
  },2);
 }
}
function boats(scale,origin,fn,escort=false){
 const [x,y,z]=origin;
 move('town_ferry',t=>{const [u,b,water]=fn(t);return [[x+scale*u,y+scale*b,z+scale*.132],[0,.946+.17*sin(t*3.7),.055*sin(12*t)],scale*water*.085]});
 if(escort)for(const i of [-1,1])move('sail',t=>{
  const [u,b,water]=fn(t);return [[x+scale*(u+i*.196-.172),y+scale*(b+.092*i),z+scale*.168],[0,.379,.085*sin(t*7+i)],scale*water*.15];
 });
}
function sea(){
 prop('atlas',[0,1.32,.815],1);
 prop('wave',[0,1.19,.914],.856);
}
const study=(x=-.66,extra={})=>joe(x,-.163,.201,{H:gaze(1),face:'happy',...extra});

// A complete counter, including two spare cups, holds the opening closeup.
shot(.473,'Weather by the cup',front(0,1.364,2.182,1.361,42,.039,.165));
weatherShop();prop('cup',[0,1.204,1.329]);
move('town_cloud',u=>[[0,1.549+.038*sin(6*u),1.331],[0,u*.33,.037*sin(5*u)],.173+.021*sin(4*u)]);
move('inkdrop',u=>[[.057,1.484-.129*(u*2%1),1.569],zero,.347]);
shot(1,'A five-cent forecast',front(0,1.425,5.284,.744,42,-.055));
weatherShop();prop('cup',[0,1.204,1.329]);move('town_cloud',u=>[[.001,1.562+.029*sin(6*u),1.33],[0,.33*u,0],.166]);
joe(-.672,.627,.256,{face:'grin',H:nod,L:raise(.482,-1.486)});
shot(2,'Just enough rain',front(-.069,1.534,4.357,.774,43,.041));
weatherShop();joe(-.472,.646,.164,{face:[[0,'happy'],[.45,'grin'],[.766,'gasp']],H:[[0,.237,0,.024],[.55,-.085,.228,.034],[1,.237,.26,-.13]],L:raise(.46,-1.31),R:[-.455,0,-.12]});
move('cup',u=>[[.175,1.207+.011*sin(PI*u),1.325],[0,.111,.147*sin(u*12)*smooth(u,.47,.69)],1]);
move('town_cloud',u=>[[.176,1.565+.089*smooth(u,.492,.85),1.325],[0,u*.36,.085*sin(u*13)],.159+.011*sin(8*u)]);

shot(2.48,'Into the reading room',front(-.056,1.213,5.133,.137,45,.076));
joe(-1.544,-.247,1.458,{walk:[1.033,.025,.872,3],face:'happy',H:nod,L:raise(.537,-1.251)});
prop('cup',[.214,.878,.968]);move('town_cloud',u=>[[.214,1.242+.031*sin(5*u),.964],[0,.296*u,0],.161]);
child(.724,'happy',{H:nod,R:raise(.374,-.979)});
shot(3,'One wobble too many',front(.039,1.216,3.492,.657,43,-.054,.135));
study(-.547,{face:react('happy','gasp',.372),L:raise(.326,-1.382),T:recoil});
move('cup',u=>{const t=smooth(u,.18,.665),a=.131*sin(u*20)*(1-t);return [[.187+.297*t,.881+.054*sin(t*PI),.947],[0,-.124,-half*t+a],1]});
move('town_cloud',u=>[[.174+.307*sin(u*2.93),1.222+.936*smooth(u,.255,1),.945],[0,u*.296,-.225*sin(PI*u)],.143+.14*u]);
move('splash',u=>[[.358,.889+.394*sin(PI*u),.982],zero,.51*Math.max(.001,sin(u*PI))]);
shot(3.496,'The cloud gets loose',front(.191,1.517,4.788,.307,44,.075));
study(-.572,{face:'gasp',H:[[0,.135,.15,0],[.544,-.356,.31,-.058],[1,-.461,.176,0]],L:raise(.607,-2.236)});child(.778,'shock',{H:[-.426,-.258,.068]});
prop('cup',[.484,.889,.947],1,[0,-.124,-half]);
move('town_cloud',u=>[[.31-.194*u,1.99+.995*smooth(u,0,.95),.94-.891*u],[0,.231*u,.121*sin(u*5)],.243+.086*u]);
shot(4,'A storm over geography',front(.079,2.702,3.835,-.469,44,.056,.044));
move('town_cloud',u=>[[.007,3.154,-.347],[0,.363*u,0],Math.max(.001,.36*(1-smooth(u,.11,.48)))]);
move('storm',u=>[[.007,3.155+.042*sin(7*u),-.347],[0,.363*u,.032*sin(8*u)],.001+.546*smooth(u,0,.557)]);
move('inkdrop',u=>[[.187,2.941-.149*smooth(u,.55,.969),-.136],zero,.001+.782*smooth(u,.43,.925)]);

shot(4.467,'Priya finds the atlas',front(.43,1.304,3.261,.522,46,-.076));
child(.517,[[0,'gasp'],[.583,'happy']],{H:nod,R:raise(.497,-1.443),L:raise(.497,-1.477)});
move('atlas',u=>[[.444,.787+.263*smooth(u,.087,.679),.811],[-1.467+1.332*smooth(u,.121,.747),-.072,.012],.539]);
shot(5,'Quick, find somewhere that needs rain',front(.019,1.384,5.078,.327,44,.043));
child(.554,'happy',{R:hold,L:hold,H:gaze(-1)});
study(-.759,{face:react('gasp','grin',.5),L:point,H:[[0,-.172,.29,0],[.421,.323,.348,0],[1,-.225,.339,0]]});
upturnedBook(.612);hover(-.297,2.334,.427,true);

shot(5.61,'Tip it toward the sea',front(.026,1.527,5.072,.543,45,-.072));
study(-.756,{face:'focus',L:[[0,-.747,0,.086],[.331,-2.21,0,.14],[.661,-2.452,0,.066],[1,-1.844,0,.14]],H:[[-.01,-.157,.285,.024],[.675,-.314,.291,.069],[1,.168,.366,0]]});
child(.763,'gasp',{R:hold,L:hold,H:[-.18,-.285,-.04]});
upturnedBook(.588);
move('storm',u=>[[-.325+.607*smooth(u,.107,.827),2.318-.173*u,.666],[0,.205,-.447*smooth(u,.326,.72)],.409]);
shower(.307,1.971,.946,.403,.586,1,11);

// The atlas fills the frame as the first drop strikes its printed ocean.
const dive=front(.086,1.324,3.041,.823,46,.044,.012);
Object.assign(dive,{endEye:[.105,1.276,2.293],endTarget:[.054,1.233,.9],endFov:39});
shot(6,'Through the coast',dive);prop('atlas',[0,1.32,.815]);
move('inkdrop',u=>[[.042,1.953-.751*smooth(u,.06,.609),1],[0,0,.066],Math.max(.001,1.237*(1-smooth(u,.561,.718)))]);
move('wave',u=>[[.028,1.189,.914],zero,.001+.881*smooth(u,.537,.931)]);
move('splash',u=>[[.031,1.19,.942],zero,.001+.523*sin(PI*ramp(u,.541,.968))]);
shot(6.466,'Not a drop on the shelf',front(-.116,1.463,5.121,.092,45,-.041));
study(-.706,{face:react('focus','happy',.463),H:gaze(-1),R:point});
child(.763,'happy',{H:nod,R:hold,L:hold});upturnedBook(.566);
shower(.537,1.987,.964,.463,0,.846,10);hover(.511,2.199,.326,true);
shot(7,'Except one',front(.056,1.328,3.35,.85,46,.053));
sea();shower(.052,2.094,.902,.734,0,.876,14);
boats(.741,[0,1.193,.903],u=>[-.194,.009+.012*sin(5*u),.655+.225*u]);
shot(7.537,'A tiny horn',front(-.139,1.277,1.588,1.039,46,-.043,.112));
sea();boats(1.031,[0,1.173,.883],u=>[-.197+.061*u,.011*sin(8*u),.941+.143*u]);
move('town_cloud',u=>[[-.318-.066*u,1.394+.126*u,1.031],[0,.277*u,0],.001+.041*sin(PI*u)]);
shot(8,'The Minnow casts off',front(.038,1.286,1.784,1.072,44,.073,.139));
sea();boats(1,[0,1.173,.876],u=>[-.131+.341*smooth(u,0,1),.013*sin(7*u),1.077],true);
shot(8.46,'Page twelve',front(.024,1.283,3.122,.87,46,.03,.061));
sea();boats(1,[0,1.184,.881],u=>[.192+.102*u,.015*sin(9*u),1.047],true);
shot(9,'A hundred years of waiting',front(.02,1.319,4.946,.299,44,.042));
child(.731,[[0,'gasp'],[.447,'grin']],{H:nod,R:hold,L:hold});
study(-.794,{face:'laugh',H:gaze(1),L:raise(.684,-1.967)});
upturnedBook(.447);
prop('wave',[.451,.971,.939],.451);boats(.477,[.391,.945,.938],u=>[.229+.19*u,.018*sin(9*u),.975],true);
shot(10,'Your turn',front(-.017,1.325,3.353,.583,45,.053,.092));
study(-.346,{face:'grin',H:nod,L:raise(.45,-1.391),R:raise(.741,-1.464)});
prop('cup',[.253,.884,.973]);move('town_cloud',u=>[[.303,1.237+.026*sin(u*6),.955],[0,.22*u,0],.165]);
prop('atlas',[-.502,.73,1.036],.747,[-1.459,0,.046]);
move('town_ferry',u=>[[-.593+.693*u,.871+.009*sin(7*u),1.315],[0,1.163,.051*sin(9*u)],.084]);
done();
