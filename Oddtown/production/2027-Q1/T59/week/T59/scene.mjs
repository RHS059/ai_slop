import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(59);models();caption(meta,'week/T59/');
const {sin,cos,PI,abs,max,min}=Math;
const rotations=[];
const A='upper_row',B='press',sh=(t,n,e,g,f=45,d=null)=>{let s=shot(t,t<=6?A:B,n,e,g,f,d,14); if(t<=6&&t!==3&&t!==5)rotations.push(s);return s};
const down=[[0,.31,0,.05],[.48,.23,.14,-.04],[1,.34,-.13,.01]];
const clock=(p)=>{prop('clock',p);move('minute',u=>[plus(p,[0,0,.067]),[0,0,.137-.049*fade(u,.27,.39)],1])};
function box(p,close=()=>0){
 move('box',u=>[p(u),zero,1]);move('lid',u=>[plus(p(u),[0,.212,-.242]),[-1.62*(1-close(u)),0,0],1]);
}
function eat(p,s=1,wave=false){
 move('lunch',u=>[p(u),[.025*sin(u*7),.08*cos(u*7),.043*sin(8*u)],s]);
 if(wave)move('wave',u=>[plus(p(u),[.21*s,.02*s,0]),[0,0,.63*sin(u*17)],s])
}
function cab(x,z=-.3,face='happy'){
 move('cab',u=>[[x(u),.016+.005*sin(u*19),z],zero,1]);
 for(let k of sides)move('wheel',u=>[[x(u)+k*.863,.25,z+.348],[0,0,-x(u)*4.12],1]);
 let a=citizen('driver',.29,z-.239,.03,{face,y:.378,seat:1,scale:.583,H:gaze(-1),L:raise(.486,-1.411),contact:(a,k,u)=>k.position[0]+=x(u)});
 return a
}
const hold=(x=0,h=.773)=>{let p=u=>[x,h+.024*sin(7*u),.681];box(p);return p};
const carry=(face='happy',opts={})=>joe(0,0,0,{face,L:[-1.378,0,-.26],R:[-1.378,0,.26],H:down,...opts});
sh(.335,'Lunch hour',[.02,1.375,3.764],[0,1.183,.158],47);carry('grin');let b=hold();eat(u=>plus(b(u),[0,.236,0]));clock([.472,1.88,.271]);
sh(.69,'In the tin',[.017,1.715,2.369],[0,1.269,.667],49);carry('happy');b=hold();eat(u=>plus(b(u),[0,.243+.037*abs(sin(u*6)),0]));
sh(1,'Deadline',[-.205,1.622,3.257],[.149,1.465,.31],44);carry([[0,'happy'],[.39,'gasp']],{H:gaze(1)});b=hold(0,.663);clock([.394,1.384,.69]);
sh(2,'One fifty-nine',[.117,1.468,2.51],[.35,1.414,.692],48,[[.293,1.434,2.359],[.389,1.393,.691],45]);carry('worry');clock([.394,1.384,.69]);
sh(3,'Three blocks',[4.64,1.39,.761],[0,.95,0],45,[[3.67,1.38,.636],[.181,.996,0],46]);joe(-.85,0,1.489,{walk:[1.52,0,1,4],face:'worry',R:point});
sh(3.494,'Escape',[.132,1.487,2.942],[0,1.19,.598],49);carry([[0,'focus'],[.273,'gasp']],{T:recoil});b=hold(0,.831);eat(u=>arc(plus(b(u),[0,.234,0]),[.316,.21,.827],fade(u,.175,.964),.378));
sh(4,'Taxi!',[.125,.273,1.836],[.059,.27,.462],49);eat(u=>[0,.214+.045*abs(sin(8*u)),.478],1,true);cab(u=>mix(-2.62,.174,fade(u,.43,1)),-.364);
sh(4.526,'A low fare',[.162,.728,3.689],[0,.804,-.16],49,[[.541,.875,3.695],[.422,.89,-.112],48]);cab(u=>-.21+.769*u);eat(u=>[-.752+.769*u,.831+.017*sin(16*u),-.054],.79,true);
sh(5,'Catch up',[3.332,1.324,.818],[0,.96,0],45,[[4.003,1.25,.759],[.95,1,0],46]);let a=joe(-.761,0,1.445,{walk:[1.879,.02,1,6],face:'worry',T:[[0,.196,0,0],[1,.284,0,0]]});let g=grip(a,1,[0,-.138,.065]);box(g);
sh(5.46,'Wait',[.122,1.531,2.74],[0,1.415,.292],46);carry([[0,'worry'],[.491,'gasp']],{H:nod});hold(0,.713);
sh(6,'Its house',[.11,2.39,1.967],[0,.983,.683],42);carry('grin');hold(0,.981);burst([0,1.111,.714],7,.05,.633,.69);
sh(6.473,'Flag it down',[-.188,1.79,3.593],[0,1.412,.448],47);a=joe(0,0,0,{face:'grin',L:raise(.57,-2.14),R:raise(.387,-2.61)});g=grip(a,1,[-.142,-.09,.076]);box(g);
sh(7,'Brake',[.242,.873,3.735],[0,.781,0],49);cab(u=>mix(-2.47,.17,fade(u,.031,.715)),-.256,'gasp');eat(u=>[mix(-2.47,.17,fade(u,.031,.715))-.549,.822,-.158],.76);
sh(7.562,'Climb out',[.242,1.074,2.953],[-.18,.747,.227],49);cab(()=>.185);box(()=>[.037,.381,.802]);eat(u=>arc([-.364,.809,.094],[.037,.623,.801],fade(u,.239,.949),.583),.872);
sh(8,'Home sweet home',[.247,1.334,2.338],[0,.691,.815],43);cab(()=>.185);box(()=>[0,.381,.802]);eat(u=>[0,.6+.06*abs(sin(u*7))*(1-u),.807],.83);
sh(9,'Snap',[.175,.984,2.361],[0,.58,.802],43);cab(()=>.185);box(()=>[0,.381,.802],u=>fade(u,.383,.551));burst([0,.526,1.071],6,.538,.355,.43);
sh(9.527,'The driver',[.33,.934,1.688],[.267,.922,-.14],49);cab(()=>0,-.3,[[0,'happy'],[.371,'focus']]);
sh(10,'Half fare',[.149,1.144,1.705],[.226,.917,.34],46);cab(()=>0,-.3,'grin');for(let k of sides)move('half',u=>[[.203+k*(.111+.132*fade(u,.22,.768)),.82+.053*sin(7*u),.432],[0,k*.19*u,k*.21*u],.948]);
sh(11,'Your fare',[.143,1.284,3.678],[.065,.998,.102],46,[[.077,1.362,3.627],[.023,1.013,.122],46]);cab(()=>.184,-.43,'grin');joe(-.425,.519,.352,{face:[[0,'focus'],[.373,'grin'],[.718,'laugh']],L:raise(.291),H:gaze(1),scale:.816});for(let k of sides)move('half',u=>[[k*.314,.914+.048*sin(7*u+k),.954],[0,k*.227,k*.147*sin(7*u)],.933]);
// Face down the narrow back lane for all of the close-ups.
for(const s of rotations){
 const turn=([x,y,z])=>[z,y,-x];
 for(const k of ['eye','target','endEye','endTarget'])if(s.camera[k])s.camera[k]=turn(s.camera[k]);
 for(const a of s.subjects)if(!a.attach){
  a.yaw=(a.yaw||0)+D;
  for(let k of [a,...(a.keys||[])])if(k.position)k.position=turn(k.position);
 }
}
done();
