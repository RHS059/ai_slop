import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(49);models();caption(meta,'week/T49/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(n,t,e,p,f=52)=>shot(n,n<=3?'kitchen':n<=7?'hallway16':'bluehouse',t,e,p,f,null,14);
const look=[[0,.027,.113,.071],[.353,.295,-.277,-.059],[.756,.011,.329,.129],[1,-.117,-.249,-.082]],reach=[[0,-.546,0,-.037],[.391,-1.236,0,.073],[.708,-1.152,0,-.017],[1,-.447,0,-.13]];
function breakfast(i=0){
 prop('counter',[0,0,.648]);prop('toaster',[-.437,.791,.843]);prop('butter',[.469,.788,.849]);prop('day',[0,.502,1.337]);
 let q=u=>ramp(u,.068,.966);
 move('toast',u=>[[-.437,1.059+.967*4*q(u)*(1-q(u)),.862],[0,.096,.246*sin(6*u)],.898]);
 if(i)prop('n'+i,[.726,1.561,.706],1.254);
 citizen('dad',.327,-.147,-.099,{H:look,face:[[0,'grin'],[.242,i?'worry':'gasp'],[.806,i?'sorry':'grin']],L:reach,R:reach})
}
function rug(j,z,dir=0){
 for(let i=0;i<9;i++)move('piece'+j,u=>{
  let m=dir?fade(u,.009+i*.09,.19+i*.094):1;
  return [[0,0,(typeof z==='function'?z(u):z)+.18*i],zero,dir===1?.001+m:dir===-1?1.001-m:1]
 },6);
 if(dir)move('roll'+j,u=>[[0,.246,z+u*1.646],[u*6.963,0,0],dir>0?1.001-.997*fade(u,.784,1):.192+.808*fade(u,.042,.219)])
}
function pair(z,walk=0,seat=false){
 for(let s of sides){
  let a=s<0?joe:((...args)=>citizen('dad',...args));
  let p=a(.586*s,z,-.076*s,{scale:.893,y:seat?.41:.061,walk:walk?[walk,.037,.916]:null,seat:seat?1:0,face:seat?[[0,'grin'],[.477,'laugh'],[.73,'happy']]:[[0,'focus'],[.577,'gasp'],[.887,'grin']],R:seat?[[0,-1.041,0,.198],[.416,-1.794,0,.593],[.708,-1.806,0,.579],[1,-1.15,0,.166]]:reach,L:[-.883,0,.181],H:look});
  if(seat){let r=grip(p);move('sandwich',u=>[plus(r(u),[0,-.097,0]),[.127,0,.118*cos(7*u)],.698])}
 }
}
b(.318,'Monday again',[.093,1.712,4.781],[.06,1.203,.373],49);breakfast();
b(.707,'Watch your step',[.347,.589,3.119],[.046,.277,.18],48);prop('piece0',[0,0,-.669]);citizen('dad',.011,-.882,.012,{walk:[1.203,.061,.742],jump:[[.451,.771,.213]],R:reach,H:look,face:'worry'});burst([.135,.158,.062],6,.547,.412,.932);
b(1,'Reset',[.07,1.482,4.559],[.041,1.341,.344],53);breakfast();
for(let i=1;i<5;i++){b(1+i*.25,'Breakfast '+i,[.078,1.522,4.656],[.052,1.161,.34],49);breakfast(i)}
b(2.481,'Pass the butter',[.419,1.473,2.589],[.453,1.001,.807],49);breakfast();
b(3,'One more time',[.083,1.744,4.695],[.063,1.311,.245],52);breakfast();
b(3.535,'Two rugs',[.092,2.434,5.228],[.017,.667,.021],53);rug(0,-1.79);rug(1,u=>.668-.839*fade(u,.027,.836));
joe(-.168,.294,2.922,{R:reach,H:look,T:[[0,.169,0,0],[.34,.503,0,0],[1,.059,0,0]],walk:[.742,.021,.802],face:'focus'});
b(4,'Edge to edge',[.183,2.496,2.791],[.124,.159,-.136],54);rug(0,-1.79);rug(1,u=>.594-.754*fade(u,.011,.656));burst([.024,.081,-.256]);
b(5,'Shuffle',[.016,1.166,5.267],[0,.861,.138],54);rug(0,-1.79);rug(1,-.16);pair(-.881,1.44);
b(5.449,'Roll it up',[.31,1.627,3.926],[.01,.374,-.51],54);rug(0,-1.79,-1);rug(1,-.162);joe(-.337,-1.716,.119,{walk:[.977,.121,.889],H:look,R:reach,face:'grin'});
b(6,'Push ahead',[.063,1.268,5.374],[.011,.733,.277],52);rug(1,-.944);pair(-.572,.461);move('roll0',u=>[[0,.26,.137+2.02*u],[9.05*u,0,0],1]);
b(7,'All the way to the step',[-.143,.823,4.982],[0,.408,.228],53);rug(1,-1.876);rug(0,-.251,1);pair(-1.161,.858);
b(8,'Fresh air',[.222,1.873,5.815],[0,1.127,.065],49);prop('steps',[0,0,-.827]);pair(.366,.538);
b(9,'Lunch is saved',[.061,1.531,4.189],[0,1.232,.26],47);let a=citizen('dad',-.193,.071,-.011,{face:[[0,'gasp'],[.577,'grin']],H:look,L:[[0,-.396,0,.147],[.477,-1.697,0,.082],[1,-1.472,0,-.188]],R:reach});let g=grip(a,1);move('lunch',u=>[plus(g(u),[0,-.329,.054]),[0,0,.09*sin(u*6)],1]);
b(10,'Lunch with feet up',[.226,1.481,5.533],[0,.924,.079],51);prop('steps');pair(.094,0,true);
b(10.529,'Dare we?',[.124,1.407,4.099],[.569,1.241,.076],47);prop('steps');pair(.094,0,true);
b(11,'One more breakfast',[.071,1.565,4.61],[0,1.164,.427],51);breakfast();burst([-.429,1.653,.994],7,.343,.449,1.366);
done();
