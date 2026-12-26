import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(44);models();caption(meta,'week/T44/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(n,t,e,p,f=52)=>shot(n,'bakery',t,e,p,f,null,12);
const look=[[0,.021,-.242,.053],[.293,.316,.064,.167],[.704,.276,-.154,-.08],[1,-.037,.318,.016]],hold=[[0,-.929,0,-.089],[.382,-1.22,0,-.093],[.782,-1.171,0,-.17],[1,-.95,0,-.012]];
function counter(){prop('counter',[0,0,.714])}
function dad(face='grin',L=hold,R=hold,x=-.043){
 return citizen('dad',x,-.203,.063,{H:look,face,L,R})
}
function tray(arrive=false,rolls=false,vanish=false){
 counter();let path=u=>[arrive?1.94*(1-fade(u,.024,.487)):0,.78+(arrive?.175*(1-fade(u,.036,.467)):0),.765];
 move('tray',u=>[path(u),[0,0,.082*sin(21*u)*(1-u)*(arrive?1:.14)],1]);
 if(rolls)for(let i=0;i<3;i++)move('roll'+i,u=>{
  let v=vanish?1-fade(u,.129+.301*i,.337+.298*i):1;
  return [plus(path(u),[(i-1)*.521,.062+.079*sin(i*1.54+7*u)**2,0]),[0,.36*sin(6*u+i),0],.001+v]
 })
}
function light(n=24,tilt=0){
 prop('lamp',[0,1.491,-.414]);
 move('sheet'+n,u=>[[0,1.473+.043*sin(6*u),.135],[.123*cos(6*u),tilt*(1-fade(u,0,.818)),.055*sin(5*u)],1]);
}
function baker(upright=true){
 counter();dad([[0,'worry'],[.308,'gasp'],[.64,'grin']],[[0,-1.037,0,.042],[.451,-1.736,0,.149],[.871,-.989,0,.441]],hold,-.478);
 prop('flour',[.379,.743,.763]);
 for(let s of sides)move('flap',u=>[[.376,1.574,.763-s*.276],[-1.813*(upright?1:fade(u,.227,.561))+(s<0?PI:0),0,0],1]);
 if(upright)for(let i=0;i<12;i++)move('dust',u=>{let t=ramp(u,.028*i,.542+.04*i);return [[.386+.69*cos(2.17*i)*t,1.518+(.61+i*.039)*t,.761+.32*t*sin(i*2.28)],[0,0,.387*cos(6*t)],.001+.709*sin(PI*t)]})
}
b(.381,'Fresh from tomorrow',[.172,1.606,4.778],[0,1.361,.471],48);tray(true,true);prop('tomorrow',[0,1.591,.219]);
b(.712,'Three delicious samples',[.328,2.383,4.127],[0,1.017,.683],49);tray(false,true);burst([.022,1.082,.856]);
b(1,'The taste test',[.113,1.745,4.364],[0,1.319,.377],49);tray(false,true);dad();
b(1.561,'The tray comes back',[.306,2.728,3.772],[0,.91,.651],52);tray(true);
b(2,'Not a crumb',[.129,1.659,4.332],[0,1.304,.321],49);tray();dad([[0,'grin'],[.314,'gasp'],[.618,'sorry']]);
b(2.523,'Closing time',[.084,1.603,3.859],[0,1.239,.33],47);counter();dad('sorry');move('apron',u=>[[0,1.023+.041*sin(4*u),.284],[0,0,.04*sin(u*5)],.817]);
b(3,'Fold the apron',[.391,2.382,3.524],[0,1.056,.594],46);counter();dad('sorry');move('apron',u=>[[0,1.066-.238*fade(u,.177,.672),.353+.448*fade(u,0,.786)],[-D*fade(u,.074,.639),0,.039],1]);
b(3.464,'A tiny clue',[.082,1.734,3.995],[0,1.203,.272],49);counter();joe(0,-.193,.081,{H:look,L:hold,R:hold,face:[[0,'focus'],[.579,'gasp']]});move('sheet1',u=>[[0,1.064+.086*sin(u*5),.519],[-.834+.366*sin(u*4),0,.021],.847]);
b(4,'A pinhole',[.018,1.598,1.586],[0,1.498,.12],48);light(1,.337);burst([.023,1.496,.193],5,.157,.628,.541);
b(5,'Up to the light',[.042,1.671,4.088],[.046,1.29,.264],47);counter();prop('lamp',[.452,1.735,-.504]);joe(-.513,-.063,.386,{H:look,L:[[0,-1.062,0,.137],[.646,-2.32,0,.416],[1,-2.12,0,.261]],R:hold,face:'gasp'});move('sheet1',u=>[[.23,1.063+.577*fade(u,.092,.739),.658],[-.916*(1-u),.161,.114*sin(6*u)],.794]);
b(6,'Bite by bite',[.072,1.527,3.223],[.026,1.467,.027],49);light(24,1.061);burst([.46,1.448,.25],6,.453,.499,.686);
b(7,'Three missing rolls',[.164,2.381,3.962],[0,1.013,.612],48);tray(false,true,true);
b(7.526,'Through the paper',[.177,1.569,2.001],[.012,1.464,.077],51);light(24,.279);
b(8,'All gone',[.123,1.553,3.846],[0,1.327,.277],48);tray();joe(0,-.152,.026,{face:[[0,'gasp'],[.443,'grin']],H:look,L:hold,R:hold});
b(8.436,'A fresh bag',[.318,1.729,4.782],[.002,1.317,.323],49);baker(false);
b(9,'Back to baking',[.266,1.971,4.594],[.041,1.437,.211],48);baker(true);
b(9.517,'Pick a roll',[.268,2.382,4.167],[0,1.068,.517],48);tray(false,true);burst([-.487,1.141,.917]);burst([.493,1.116,.849],5,.507,.387,.731);
b(10,'Your turn',[.131,1.777,4.377],[0,1.331,.242],46);tray(false,true);joe(0,-.21,.046,{face:[[0,'grin'],[.503,'laugh'],[.766,'grin']],H:look,R:hold,L:[[0,-.579,0,.163],[.335,-2.281,0,.522],[.617,-2.45,0,.06],[1,-1.192,0,.264]]});
done();
