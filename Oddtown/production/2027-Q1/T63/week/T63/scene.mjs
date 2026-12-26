import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(63);models();caption(meta,'week/T63/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(i,t,e,p,f=49)=>shot(i,'plaza20',t,e,p,f,null,14);
const look=[[0,.018,.137,.057],[.338,.283,-.217,.123],[.693,-.084,.223,-.089],[1,.091,-.154,.072]],reach=[[0,-.961,0,-.067],[.407,-1.459,0,.087],[.729,-1.321,0,-.103],[1,-1.412,0,.048]],wave=[[0,-.531,0,.231],[.239,-2.334,0,.39],[.542,-2.421,0,-.112],[.797,-2.314,0,.319],[1,-.612,0,.103]];
function aim(y=1.31,yaw=0,k=1){
 move('frame0',u=>[[.173*sin(6*u),y+.071*cos(7*u),.777],[.051*cos(5*u),yaw+.084*sin(7*u),.042*cos(6*u)],k])
}
function prizes(){
 prop('table',[0,0,-.071]);prop('cup',[0,.749,.015],1.248);
 for(let s of sides)move('ribbon',u=>[[s*.783,.972,.197],[0,0,s*.127*cos(6*u)],1.018])
}
function blank(){
 joe(0,-.041,.031,{R:reach,L:reach,H:look,face:[[0,'focus'],[.438,'gasp'],[.791,'worry']]});aim(1.299,0,.953)
}
function broken(q,tape=false){
 character('friend',0,-.143,-.015,{H:look,L:reach,R:reach,face:[[0,'grin'],[.342,'gasp'],[.717,tape?'happy':'worry']]});
 for(let s of sides)move('half'+s,u=>[[s*.271*q(u),1.016-.135*q(u),.574],[0,s*.046,s*.297*q(u)],.796]);
 if(tape){
 for(let s of sides)move('finger',u=>[[s*(.076+.485*(1-fade(u,.088,.711))),.457+.044*sin(4*u),.771],[0,0,s*.159],.796]);
 move('spool',u=>[[-.563+1.383*fade(u,.038,.798),.684+.482*fade(u,.519,.952),.762],[0,0,u*4.712],.614]);
 for(let s of sides)move('tape',u=>[[0,1.017+.505*s,.662],[0,0,s*.112],.001+.819*fade(u,.29,.445)])
 }
}
function together(show=true){
 for(let s of sides){
  const q=u=>show?1-fade(u,.047,.689):1;
  const p=u=>[s*(.548+.276*q(u)),1.369+.07*sin(5*u),.219];
  const o=u=>[0,0,s*.234*q(u)];
  move('frame'+(s>0?1:0),u=>[p(u),o(u),.976]);
  if(show)move('photo'+s,u=>[p(u),o(u),.976]);
  else{burst([s*.738,1.41,.369],8,.14+.141*s,.571,1.515);move('photo'+s,u=>[p(u),o(u),.001+.975*fade(u,.395+.087*s,.71+.077*s)])}
 }
}
b(.418,'The empty frame',[.137,1.581,3.717],[.029,1.271,.326]);blank();
b(1,'Find the happiest moment',[.129,1.607,3.758],[0,1.456,.132],52);aim(1.461,.168,1.133);citizen('kid',-.833,-.658,.782,{walk:[1.426,.06,.84],H:look,L:wave,face:'laugh'});
b(2,'First prize',[.161,1.529,4.499],[0,1.113,.227],49);prizes();aim(1.141,.253,1.189);
b(3,'Nothing',[.071,1.644,3.623],[.017,1.373,.315],47);blank();
b(4,'The winner',[.138,1.528,4.241],[.058,1.206,.173]);citizen('student',0,-.027,.091,{L:wave,R:reach,face:'grin',H:look});aim(1.139,0,1.046);prop('ribbon',[.138,.965,.245],.696);
b(5,'Still blank',[.162,1.616,3.82],[.081,1.352,.113],49);blank();
b(5.496,'Beside me',[.057,1.477,5.393],[0,1.247,.16],51);joe(-.674,.256,.459,{H:look,face:'grin',R:reach});character('friend',.671,.139,-.231,{H:look,face:'grin',L:reach,R:reach});prop('frame1',[.651,1.098,.815],.829);
b(6,'Snap',[.269,1.564,4.081],[0,1.201,.203],48);broken(u=>fade(u,.147,.417));burst([0,1.28,.708],5,.118,.416,.752);
b(7,'Lower the frame',[.13,1.519,3.877],[.01,1.349,.244],51);joe(0,.061,.135,{face:[[0,'gasp'],[.577,'sorry']],H:look,R:reach,L:reach});move('frame0',u=>[[0,1.451-.918*fade(u,.116,.716),.789],[-.566*fade(u,.125,.676),.087,.037],.924]);
b(8,'Hold still',[.131,1.392,3.739],[.027,1.172,.382],47);broken(u=>1-fade(u,.132,.69));
b(8.498,'Tape it up',[.131,1.053,3.059],[.039,.893,.592],46);broken(()=>0,true);
b(9,'Thumbs meet',[.152,.679,1.948],[.053,.637,.596],49);broken(()=>0,true);burst([.008,.697,.942],6,.667,.287,.482);
b(10,'Two pictures',[.132,1.684,6.057],[0,1.323,.034],55);together(false);
b(10.516,'Our best smile',[.036,1.661,3.262],[0,1.496,.024],47);character('friend',0,0,.032,{H:look,face:[[0,'happy'],[.443,'laugh'],[.696,'grin']],L:wave,R:reach});
b(11,'Half in each frame',[.078,1.596,5.736],[0,1.359,.046],55);together();
b(12,'Which moment?',[.063,1.637,5.664],[0,1.364,.132],55);together();burst([.432,1.542,.389],6,.513,.389,.85);
done();
