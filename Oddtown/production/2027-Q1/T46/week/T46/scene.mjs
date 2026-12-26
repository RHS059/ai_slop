import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(46);models();caption(meta,'week/T46/');
const {sin,cos,PI,abs,max,min}=Math;
const down=[[0,.256,-.184,0],[.264,.407,.068,-.059],[.642,.324,.183,.071],[1,.427,-.119,.022]];
const amazed={face:[[0,'happy'],[.224,'gasp'],[.71,'grin']],T:recoil,H:down};
const S=(place,offset=0,dress=()=>{})=>(b,title,e,t,f=47,v=null,h=13)=>{
 const up=p=>plus(p,[0,offset,0]);
 const s=shot(b,place,title,up(e),up(t),f,v?[up(v[0]),up(v[1]),v[2]]:null,h);dress(s);return s
};
function scatter(start,end,p,n=8,col='crumb',amp=.28,scale=.8,ground=.01){
 for(let i=0;i<n;i++)move(col,u=>{const t=ramp(u,start+.076*(i%3),end+.036*(i%2)),v=i*2.4,r=amp*(.47+.1*(i%6));
 return [arc(p,[p[0]+sin(v)*r,ground,p[2]+cos(v)*r],t,r*.39),[i*.6+6*t,6*t,.272*i],.001+scale*sin(PI*t)**.43]})
}
const bed=S('hall',0,()=>prop('bed',[0,0,0])),yard=S('park',0,()=>prop('pit',[0,.004,.669])),home=S('joe_window',0,()=>prop('pane',[0,1.133,.394]));
function count(f){
 for(let n=0;n<11;n++){
  if(typeof f==='number'){if(n===f&&!['Zero','My empty counter'].includes(cur().title))prop('count'+n,[0,1.265,-1.083]);else if(n===f)move('count'+n,u=>[[.039*sin(u*8),1.265+.044*sin(u*8),-1.083],[0,.041*cos(u*6),.071*sin(u*7.4)],1]);continue}
  move('count'+n,u=>[[0,1.275+.028*sin(18*u),-1.083],zero,n===f(u)?1:.001],2)
 }
}
function bounce(n,height=.219){
 return joe(0,.106,0,{y:.747,face:[[0,'grin'],[.629,'gasp']],H:nod,L:raise(.487,-2.166),R:raise(.399,-2.014),jump:Array.from({length:n},(_,i)=>[i/n,(i+1)/n,height])})
}
bed(.572,'Morning bounce',[.582,1.647,4.798],[.021,1.392,.016],48);bounce(3,.183);count(10);
bed(1,'Daily allowance',[-.111,1.432,1.041],[0,1.282,-1.088],54);count(u=>10-Math.floor(u*3.9));burst([0,1.261,-.873],6,.154,.731,.717);
bed(1.545,'All gone',[.303,1.615,5.328],[0,1.356,.012],47);bounce(6);count(u=>7-Math.floor(u*6.991));
bed(1.785,'One last leap',[-.261,1.412,5.269],[0,1.306,.079],47);joe(0,.208,0,{ride:[[0,0,.747,0],[.913,.908,0,1.024],[1,.923,0,1.139]],jump:[[0,.94,.458]],face:'gasp',L:raise(.41,-2.323),R:raise(.407,-2.212)});count(0);
bed(2,'Zero',[.031,1.472,1.07],[0,1.283,-1.052],52);count(0);move('glint',u=>[[-.33+.742*u,1.347+.063*cos(6*u),-.949],[.021,.147,5*u],1]);
yard(2.387,'My cousin',[.271,1.603,3.685],[-.375,1.039,.306],49);citizen('student',-.55,0,.148,{face:[[0,'happy'],[.52,'gasp']],L:raise(.324,-1.61),H:down});move('ball',u=>[arc([-.49,1.199,.602],[0,.231,.669],ramp(u,.059,.973),.746),[u*4,.572,u*5],1]);
yard(2.669,'In the ditch',[.18,.673,2.227],[0,.307,.666],49);move('ball',u=>[arc([0,.207,.669],[0,.214,.669],ramp(u,0,.753),.119),[0,.085,2.134*u],1]);scatter(.082,.819,[0,.219,.686],9,'fleck',.469,1.22,.047);
home(3,'Below my window',[.303,1.274,3.87],[0,1.178,.123],48);joe(0,0,0,amazed);
function tie(release=0,second=0){
 const a=joe(-.741,0,.108,{face:release?'focus':'happy',H:down,L:[-1.121,0,-.092],R:[-.488,0,.1]});
 const b=citizen('student',.741,0,-.126,{face:release?[[0,'focus'],[.622,'grin']]:'happy',H:down,R:release?[[0,-1.105,0,.123],[.369,-.837,0,.136],[.592,-1.739,0,.109],[1,-1.406,0,.141]]:[-1.107,0,.122]});
 const left=grip(a,1,[.148,-.129,.031]),right=grip(b,-1,[-.152,-.134,.046]);
 const lift=u=>release?fade(u,.337,.679):0;
 const center=u=>[0,.053+.656*lift(u),.622+(release?0:.479*(1-fade(.5*u+.5*second,.038,.789)))];
 for(let f of [left,right])move('rope',u=>{
   const p=f(u),[x,y,z]=plus(center(u),mul(p,-1));
   return [p,[-Math.atan2(y,Math.hypot(x,z)),Math.atan2(x,z),0],Math.hypot(x,y,z)]
 });
 move('ball',u=>[[0,.263+.617*lift(u)+(release?1.973*fade(u,.587,.981):0),.671],[.113,.046,u*(release?4.5:.471)],1])
}
yard(3.526,'The jump rope',[-.118,1.297,4.927],[0,.918,.352],55);tie();
yard(4,'Underneath',[.493,.632,2.289],[0,.345,.698],53);tie(0,1);
yard(4.491,'One bounce',[.564,1.376,2.579],[.639,1.232,.218],49);tie(1);
yard(5,'Launch',[.247,1.076,5.3],[0,1.336,.376],54);tie(1);scatter(.51,.933,[0,.189,.662],9,'fleck',.373,1.085,.041);
home(5.468,'Airborne',[-.097,1.374,3.604],[0,1.187,.171],48);joe(0,0,0,{H:nod,face:'gasp',L:raise(.83,-1.347),R:raise(.847,-1.331)});move('ball',u=>[arc([.026,-.41,1.081],[.068,1.147,.681],u,1.163),[u*5,.046,5*u],1]);
home(6,'Caught it',[.128,1.439,2.927],[0,1.274,.374],51);joe(0,0,0,{...amazed,L:[-1.263,0,-.252],R:[-1.276,0,.262]});move('ball',u=>[arc([.068,1.147,.681],[0,1.092,.741],u,.092),[.184,.264,.294*u],1]);
yard(6.37,'One more thing',[.15,.924,2.604],[0,.512,.642],53);move('mud',u=>[arc([0,.083,.669],[0,1.936,.617],fade(u,.071,.96),.094),[3*u,1.48,2*u],1]);scatter(.337,.81,[0,.45,.669],11,'fleck',.629,1.161,.029);
home(6.759,'Duck!',[.138,1.162,3.785],[0,1.126,.291],48);joe(0,0,0,{face:'gasp',ride:[[0,0,0,0],[.499,.837,-.595,0],[1,.907,-.719,0]],H:[-.12,-.48,0]});
move('mud',u=>[arc([-.516,.169,1.521],[0,1.211,-.361],u,.879),[u*3,1.11,3*u],1.12]);
bed(7,'Across the room',[.107,1.361,4.117],[0,1.142,.046],45);count(0);
move('mud',u=>[arc([-.614,1.756,1.354],[0,.978,-.719],u,.372),[u*3,1.11,3*u],1.12]);
function stain(day=false){
 move('splat',u=>[[0,.865,-.743],[.058,0,.026],day?1.27:.001+1.269*fade(u,.128,.356)]);
 if(!day){move('mud',u=>[[0,1.217-.352*fade(u,0,.233),-.741],[.142,.456,.917],1-.999*fade(u,.114,.276)]);scatter(.211,.797,[0,.932,-.758],12,'fleck',.526,1.361,.782)}
}
bed(7.387,'Splat',[.273,1.972,1.203],[0,.849,-.733],44);stain();count(0);
bed(7.718,'Where I slept',[.235,1.865,3.886],[.371,1.152,-.138],49);count(0);stain(true);joe(.986,-.237,-.667,{face:[[0,'gasp'],[.517,'defeated']],H:down,R:raise(.48,-1.081)});
bed(8,'Not again',[.548,1.587,1.82],[.947,1.384,-.195],53);stain(true);joe(.986,-.237,-.338,{face:[[0,'worry'],[.594,'defeated']],T:recoil,H:nod});
bed(8.467,'My empty counter',[.024,1.442,1.297],[.042,1.153,-.967],49);count(0);stain(true);move('fleck',u=>[[.31,1.343-.479*u,-.928+.16*u],[0,1,4*u],1.89]);
bed(9,'Save a bounce',[.349,1.723,3.625],[.464,1.149,-.25],53);count(0);stain(true);joe(.967,-.241,-.276,{face:[[0,'worry'],[.229,'gasp'],[.683,'grin']],H:gaze(-1),R:raise(.447,-1.264)});prop('ball',[.411,.993,.632]);
done()
