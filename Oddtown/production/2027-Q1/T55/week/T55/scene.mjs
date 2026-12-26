import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(55);models();caption(meta,'week/T55/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(i,t,e,p,f=51)=>shot(i,'hall',t,e,p,f,null,13);
const look=[[0,.294,-.169,.074],[.421,.264,.241,.031],[.665,-.105,.131,-.138],[1,.166,-.227,.031]],arm=[[0,-.934,0,.183],[.412,-1.324,0,.568],[.612,-1.136,0,.234],[1,-1.437,0,.361]];
function writer(face='grin'){
 prop('desk',[0,0,.744]);prop('paper',[0,.792,.751],.485,[-D,0,0]);
 let a=joe(0,-.122,.087,{face,H:look,R:arm,L:[-.931,0,-.105]});let tip=grip(a);move('pencil',u=>[plus(tip(u),[.092,-.179,.092]),[-.026,0,.414+.079*sin(19*u)],.682])
}
const pos=(x,y,z=.057)=>[x,1.462+y,z];
function page(){prop('paper',pos(0,0,0))}
function line(i,x,y,scale=1){prop('word'+i,pos(x,y),scale)}
function ask(write=false){
 for(let i=0;i<3;i++)move('word'+i,u=>[pos([-.49,-.162,.313][i],.706),zero,write?.001+fade(u,.083+i*.266,.187+i*.266):1]);
 if(write)move('pencil',u=>[pos(-.593+1.343*fade(u,.049,.895),.681+.041*sin(68*u),.136),[.127,0,-.412+.056*sin(16*u)],.843]);
}
function reply(mode=0){
 for(let i=0;i<4;i++)move('word'+(3+i),u=>{
  let q=mode===1?fade(u,.153*(3-i),.375+.153*(3-i)):1;
  let v=mode===2?1-fade(u,.096+.172*i,.226+.172*i):1;
  return [pos(-.324+.533*(1-q)+.439*sin(PI*q),.388-.249*i-1.096*(1-q)),[0,0,.297*sin(PI*q)+.026*cos(11*u+i)],.001+1.19*v*q]
 });
 if(mode===2)move('rubber',u=>[pos(-.317+.287*sin(19*u),.534-1.169*u,.131),[0,0,.189*sin(18*u)],1.596])
}
function follow(x){move('pencil',u=>[pos(x+.091*sin(10*u),-.826+1.246*u+.062*cos(8*u),.157),[.079,0,-.311-.15*sin(9*u)],.724])}
function sums(answer=false){
 for(let i=0;i<3;i++){
 line(i+12,-.137,.623-i*.364,1.199)
 }
 if(answer)line(15,.401,.623,1.25);
}
function star(i,draw=false){
 const x=i?.314:-.284;
 move('star'+i,u=>[pos(x,-.638,.077),[0,.051*sin(8*u),.177*sin(8*u+i)],draw?.001+1.239*fade(u,.122,.739):1.24]);
 if(draw){
 burst(pos(x,-.638,.183),7,.379,.481,.914);
 move('pencil',u=>{let a=fade(u,.071,.811)*PI*4;return [pos(x+.196*sin(a),-.638+.199*cos(a),.172),[.098,0,i?-.454:.504],.731]})
 }
}
b(.47,'First thing in the morning',[.044,1.541,3.815],[.067,1.258,.181]);writer('focus');
b(1,'The empty page',[.351,1.783,4.351],[0,1.457,.035],48);page();line(16,0,.781,1.504);move('pencil',u=>[pos(-.527+.941*fade(u,.1,.837),-.628+.083*sin(12*u),.125),[0,0,-.338+.161*sin(5*u)],.917]);
b(2,'I hate math',[.116,2.437,3.436],[0,1.923,.042],49);page();ask(true);
b(3,'Backwards up the margin',[.152,1.717,4.293],[0,1.437,.023],47);page();ask();reply(1);follow(.478);
b(3.554,'Math answers',[.061,1.508,3.313],[-.178,1.601,.025],48);page();ask();reply();follow(.275);burst(pos(.157,-.34,.152),6,.123,.58,.81);
b(4,'Did it just say that?',[.068,1.688,2.97],[0,1.482,.016],46);writer([[0,'gasp'],[.697,'focus']]);
b(4.476,'Rub it out',[.084,1.718,3.581],[-.043,1.554,.023],48);page();ask();reply(2);
b(5,'Why?',[.194,1.599,3.276],[0,1.539,.026],46);page();move('word7',u=>[pos(.074,.07),zero,.001+1.739*fade(u,.176,.586)]);move('pencil',u=>[pos(-.364+.817*fade(u,.042,.712),.019+.034*sin(49*u),.127),[0,0,-.392],.764]);
b(6,'An honest answer',[.156,1.678,3.893],[0,1.526,.019],47);page();follow(.552);line(7,.073,.807,1.24);for(let i=0;i<4;i++)move('word'+(i+8),u=>[pos(.043,.406-.296*i),[0,0,.036*sin(8*u+i)],.001+1.215*fade(u,.12*i,.149+.12*i)]);
b(6.428,'Look closer',[.117,1.775,3.964],[0,1.283,.174],47);writer('worry');
b(7,'Three empty spaces',[.327,1.851,3.437],[.041,1.674,.028],48);page();sums();move('pencil',u=>[pos(.442,.658-.81*fade(u,.03,.864),.142),[0,0,-.257],.749]);
b(7.49,'Count it out',[.072,1.769,3.48],[.064,1.341,.129],49);writer([[0,'focus'],[.662,'gasp']]);
b(8,'Three plus four',[.012,2.195,3.038],[.069,1.906,.032],47);page();sums();move('word15',u=>[pos(.401,.623),zero,.001+1.25*fade(u,.34,.575)]);move('pencil',u=>[pos(.365+.097*sin(8*u),.625+.087*cos(7*u),.148),[.042,0,-.452],.813]);
b(9,'The first star',[.049,1.416,3.413],[.043,1.272,.027],49);page();sums(true);star(0,true);
b(10,'One in return',[.174,1.179,3.219],[0,1.13,.027],47);page();sums(true);star(0);star(1,true);
b(10.523,'The answer is seven',[.028,1.622,4.196],[0,1.426,.084],47);page();sums(true);star(0);star(1);
b(11,'What would you ask?',[.043,1.623,3.571],[0,1.329,.141],46);writer([[0,'grin'],[.521,'laugh'],[.883,'grin']]);
done();
