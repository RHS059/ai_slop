import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(28);models();caption(meta,'week/T28/');
const {sin,cos,PI,abs,max}=Math;
function field(b,title,eye,target,fov=47,dolly=null){
 const s=shot(b,'meadow',title,eye,target,fov,dolly,14.4);
 prop('flags',[0,0,-1.816]);for(let side of sides)prop('cone',[1.47*side,.009,.136],.697);return s
}
const park=(b,title,eye,target,fov=47,dolly=null)=>shot(b,'park',title,eye,target,fov,dolly,14.4);
const bo=(x,z,yaw,o)=>citizen('kid',x,z,yaw,o);
const lookDown=[[0,.07,.031,0],[.277,.428,.132,.053],[.559,.354,.1,-.07],[1,.285,-.044,.036]];
const inspect={face:[[0,'grin'],[.275,'gasp'],[.556,'worry']],H:lookDown,T:recoil,R:[[0,-.213,0,-.03],[.321,-1.128,0,.097],[1,-.943,0,-.04]],L:[-.231,0,.086]};
// Each score travels on the torso through turns, steps and seat changes.
function score(actor,from,to=null,change=.5,open=false){
 const P=[.086,-.159,.255],C=[.086,.105,.219],A=[.086,-.047,.285];
 socket(actor,'pocket','torso',P);
 if(open)socket(actor,'flap','torso',A,1,zero,[[0,A,zero,1],[change-.064,A,[.03,0,0],1],[change,A,[-2.77,0,0],1],[change+.103,A,[-3.09,0,0],.001],[1,A,zero,.001]]);
 for(let [k,id] of [from,to].entries()){
  if(!id)continue;
  const art=id==='scores'?'scores':'grade'+id;
  const hidden=[.086,-.132,.219];
  const keys=!to&&!open?[]:k===0?[[0,C,zero,1],[max(.021,change-.122),C,zero,1],[change-.007,hidden,[0,0,.101],.001],[1,hidden,zero,.001]]:[[0,hidden,zero,.001],[change-.012,hidden,[0,0,-.09],.001],[change+.071,plus(C,[0,.05,0]),[0,0,-.083],1.037],[change+.167,C,zero,1],[1,C,zero,1]];
  socket(actor,art,'torso',C,1,zero,keys)
 }
 return actor
}
const J=(x,z,yaw,o,...grades)=>score(joe(x,z,yaw,o),...grades);
const pocketView=(beat,title)=>field(beat,title,[.058,1.186,1.409],[.086,1.09,.213],46);
function grass(x,z,d,t0=.07){
 for(let i=0;i<10;i++)move('fleck',u=>{let t=ramp(u,t0+i*.062,t0+i*.062+.286);
 return [[x+.173*cos(i*3.205)+.12*t*sin(i*3.1),.018+.217*4*t*(1-t),z+d*(t0+i*.062)-.198*t],[.632,1.1,.612*cos(i)+2*t],.001+.926*sin(PI*t)]})
}
// Open on Joe, push in to read the card, then reveal the grade.
field(.46,'Something in my pocket',[-.6,1.552,3.174],[-.084,1.283,.14],45,[[.131,1.415,2.135],[.088,1.216,.136],43]);
J(0,0,.015,{face:[[0,'happy'],[.61,'gasp']],H:[[0,-.074,-.184,0],[.504,.009,.06,-.038],[.772,.426,.073,.061],[1,.293,0,-.046]],R:raise(.769,-1.15)},null,'scores',.732,true);
pocketView(1,'Report card');J(0,0,0,{H:lookDown,R:[-1.064,0,.052],T:[[0,.001,.052,.051],[.48,-.019,-.064,-.019],[1,.01,.019,.041]]},'scores');
pocketView(1.509,'Red ink');J(0,0,0,{H:lookDown,T:recoil},'scores','F',.093);burst([.086,1.142,.262],7,.078,.464,.641);
field(2,'Failed recess',[.231,1.61,2.486],[.091,1.363,.01],46);
J(0,0,.061,inspect,'F');
// The two tags happen at the midpoint of each chase, when the trailing hand reaches the runner's arm.
field(2.587,'A clean tag',[-1.058,1.164,5.888],[0,1.064,.371],49,[[-.343,1.489,5.666],[.053,1.056,1.482],48]);
{
 J(-.467,-1.217,.032,{walk:[2.936,0,1,8],face:[[0,'focus'],[.6,'grin']],T:[.179,0,0],H:[-.106,.359,0],contact(a,k,u){k.bones['upper_arm.L']=[-.302-1.16*fade(u,.115,.519)+.692*fade(u,.633,.938),0,.16]}},'C');
 citizen('student',.543,.054,.017,{walk:[1.46,0,.929,5],jump:[[.521,.884,.221]],face:[[0,'grin'],[.547,'gasp']],H:[-.061,-.313,0]});
 grass(-.589,-1.217,2.936);burst([.254,1.065,.789],8,.523,.373,.563)
}
pocketView(3,'C to D');J(0,0,0,{H:lookDown,T:recoil},'C','D',.477);
field(3.512,'Even the coach',[-.865,1.462,5.647],[.035,1.071,.413],54);
{
 J(-.698,-1.031,.137,{walk:[2.693,0,1,7],face:'grin',H:[.026,.276,0],contact(a,k,u){k.bones['upper_arm.L']=[-.548-.941*fade(u,.138,.437),0,.199]}},'D');
 citizen('coach',.685,.027,-.009,{walk:[1.336,0,.793,4],jump:[[.412,.912,.237]],face:[[0,'focus'],[.519,'gasp']],H:gaze(-1),T:recoil,L:raise(.657,-2.086),R:[[0,-.381,0,-.08],[.462,-.693,0,-.125],[.678,-1.943,0,-.062],[1,-.947,0,-.04]]});
 grass(-.759,-1.031,2.693);burst([.167,1.219,.825],7,.474,.352,.68)
}
field(4,'Out of breath',[-.759,1.611,4.295],[.057,1.317,.457],52);
{
 J(-.465,.334,.082,{face:[[0,'laugh'],[.824,'gasp']],H:lookDown,L:raise(.321,-1.43),R:[-.702,0,.03]},'D','F',.748);
 citizen('coach',.678,-.092,-.368,{H:gaze(-1),T:[[0,.064,0,0],[.39,.53,.037,-.132],[.716,.327,.009,0],[1,.488,.079,-.046]],R:[-.452,0,.014],L:[-.628,0,.053],face:[[0,'gasp'],[.621,'defeated']]})
}
field(5,'A quiet corner',[.147,1.64,2.49],[.028,1.343,.11],44);
J(0,0,.078,{face:[[0,'worry'],[.38,'gasp'],[.825,'happy']],H:[[0,.375,.094,0],[.247,.153,.062,.032],[.441,-.093,.597,-.086],[1,.073,.686,.04]],T:[[0,.126,0,0],[1,.02,.242,-.037]]},'F');
// Bo sits on the actual East Park seat. The pen tip stays on the paper as the wrist sweeps.
const base=[.875,.757,-1.047],padRot=[.234,0,0];
const paper=(x,z,h=.062)=>plus(base,rot([x,h,z],padRot));
function sketch(react=false,insert=false){
 const b=bo(.911,-1.487,-.031,{seat:1,y:.291,face:react?[[0,'focus'],[.35,'gasp'],[.72,'grin']]:'happy',H:react?[[0,.402,-.143,-.051],[.51,-.111,-.59,.087],[1,.16,-.336,0]]:[[0,.393,-.144,.047],[.53,.454,.04,-.041],[1,.35,-.111,0]],T:[.072,0,0],L:[-1.054,0,-.165],contact(a,k,u){k.bones['upper_arm.R']=[-1.45+.054*sin(24*u),.034,.198+.191*sin(15*u)]}});
 prop('sketch',base,1,padRot);const gripAt=grip(b,-1,[.042,-.171,.001]);
 move('pencil',u=>{
  const point=paper(-.158+.073*sin(15*u)+.081*u,.115+.032*cos(22*u)),hand=plus(gripAt(u),[.032,.194,.012]);
  const [x,y,z]=plus(hand,mul(point,-1));
  return [point,[Math.atan2(z,y),0,-Math.atan2(x,Math.hypot(y,z))],.936]
 },2);
 if(insert)move('lead',u=>[paper(-.258,.17),padRot,.003+.869*fade(u,.048,.949)]);
 return b
}
function benchJoe(sitting,ask){
 const R=[-.468,0,-.137],L=ask?[[0,-.612,0,-.106],[.362,-1.449,0,.19],[.69,-1.319,0,.113],[1,-1.477,0,.179]]:[-.786,0,.017];
 return J(-.203,-1.48,.106,{face:ask?[[0,'happy'],[.337,'gasp'],[.677,'grin']]:'happy',seat:sitting?[[0,0],[.37,.3],[.66,1],[1,1]]:1,ride:sitting?[[0,0,.004,.571],[.45,0,.082,.227],[.72,0,.21,0],[1,0,.21,0]]:undefined,y:sitting?0:.21,H:[[0,.069,.411,.062],[.536,.275,.441,-.053],[1,.123,.572,.012]],T:[[0,.046,.09,0],[.428,.158,.185,.016],[1,.011,.076,-.049]],L,R},'F')
}
park(5.502,'A bench for two',[-.485,1.632,2.643],[.373,1.142,-1.379],44,[[.766,1.629,1.375],[.813,1.021,-1.228],43]);
sketch();
park(6,'Two runners on the page',[.588,1.724,.033],[.882,.875,-1.089],52);
sketch(false,true);
park(6.484,'Joe takes the empty seat',[.857,1.528,3.088],[.252,1.195,-1.239],51);
benchJoe(true,false);sketch(true);
park(7,'A request',[-.708,1.512,1.943],[.363,1.164,-1.167],54);
benchJoe(false,true);sketch(true);
park(7.337,'From paper to grass',[1.007,1.734,-.237],[.799,.825,-1.048],55);
sketch(false,true);
function stripe(progress){
 for(let j=0;j<20;j++){
  const p=[-1.16+.116*j,.024,.741];
  if(!progress)prop('stripe',p);
  else move('stripe',u=>[p,zero,.001+.999*ramp(progress(u)*20,j,j+1)],2)
 }
}
field(8,'The starting line',[-1.105,.748,1.678],[-1.109,.181,.741],58,[[1.106,.785,1.691],[1.101,.154,.741],58]);
{
 const t=u=>ramp(u,.004,.991);stripe(t);
 move('pencil',u=>[[-1.16+2.32*t(u),.057+.063*fade(u,.938,1),.741],[-.221,.073,.449+.16*cos(u*6)],1.36],2);
 move('glint',u=>[[-1.16+2.32*t(u),.079,.797],[.145,.25,9*u],.262+.424*sin(PI*u)**2]);
 for(let i=0;i<6;i++)move('fleck',u=>{let g=ramp(u,.151*i,.151*i+.252);return [[-1.124+2.32*t(.151*i)+.081*g,.308*4*g*(1-g),.831-.12*g],[0,.331,3.14*g],.001+sin(PI*g)]})
}
field(8.48,'You’re it!',[-.432,1.34,4.397],[.011,1.048,.413],53);
{
 stripe();
 J(-.494,.159,.389,{face:[[0,'happy'],[.445,'gasp'],[.819,'laugh']],T:recoil,H:[[0,.316,.516,0],[.52,.239,.434,-.145],[1,.092,.556,0]],L:[-.123,0,.054]},'F');
 const b=bo(.573,.317,-.991,{face:[[0,'grin'],[.581,'laugh']],jump:[[.198,.723,.195]],R:[[0,-.474,0,-.031],[.441,-1.421,0,-.292],[.525,-1.551,0,-.244],[1,-.388,0,.087]],H:[-.185,-.119,.038]});
 burst([.032,1.071,.452],8,.412,.39,.733)
}
field(9,'Catch me!',[-.177,1.243,5.624],[.026,.837,.992],49,[[.513,1.331,7.214],[.085,1.012,2.356],51]);
{
 stripe();J(-.534,-.139,.027,{walk:[2.341,.113,1,7],T:[.187,0,0],face:'grin',H:[-.024,.295,0]},'F');
 bo(.552,.425,-.038,{walk:[2.984,0,1,10],face:'laugh',H:[[0,-.046,-.421,-.034],[.577,-.062,.184,.009],[1,.039,-.156,.114]],T:[.173,0,0]});
 grass(.54,.425,2.984);grass(-.534,-.139,2.341,.192)
}
pocketView(9.431,'Joe’s grade');J(0,0,0,{face:'happy',T:recoil},'F','A',.291);burst([.092,1.116,.273],7,.294,.499,.577);
field(9.741,'Bo’s grade',[.038,.836,1.052],[.061,.768,.131],46);
score(bo(0,0,0,{face:'happy',T:recoil}),null,'A',.386,true);burst([.073,.824,.219],7,.402,.451,.469);
field(10,'Two A’s',[.108,1.254,4.39],[.039,1.091,.025],53);
J(-.49,0,.053,{face:'laugh',R:raise(.336,-2.32),H:gaze(1),jump:[[.073,.943,.122]]},'A');
score(bo(.572,.273,-.091,{face:'grin',H:gaze(-1),L:raise(.35,-2.521),jump:[[.093,.971,.301]]}),'A');
// A red flag planted in the sandwich makes the final grade easy to read.
function lunch(close,share=false,finish=false){
 const a=J(-.232,-.003,.072,{face:finish?[[0,'laugh'],[.39,'grin']]:share?[[0,'worry'],[.429,'laugh']]:[[0,'grin'],[.41,'gasp'],[.781,'defeated']],R:[-1.047,0,.239],L:[-1.264,0,-.092],H:share?[[0,.181,.544,0],[.646,-.061,.083,-.092],[1,.026,.24,.024]]:lookDown},'A');
 const b=share?score(bo(.806,.131,-.289,{face:finish?'grin':[[0,'gasp'],[.506,'laugh']],H:[-.123,-.072,.041],R:finish?[-1.598,0,-.013]:raise(.302,-1.598)}),'A'):null;
 const p=u=>[-.159+.023*sin(u*5)+(finish?.125*fade(u,.23,.891):0),.968+.018*cos(u*9)+(finish?.057+.083*fade(u,.161,.824):share?.054*fade(u,.368,.951):0),.824];
 const r=u=>[.081+.061*sin(6*u),.008,.052*sin(u*9)-.106];
 move('sandwich',u=>[p(u),r(u),1.026]);
 const flag=u=>[plus(p(u),rot([.085,.47,.064],r(u))),r(u),.94];
 if(close||share)move('gradelunch',u=>{const [q,o,s]=flag(u),g=finish?0:share?1-fade(u,.627,.935):fade(u,.096,.263);return [plus(q,[0,.291*(1-g),0]),[o[0],o[1],o[2]+.069*sin(10*u)],.001+g*s]});
 if(close)burst([-.034,1.427,.941],6,.239,.461,.553);
 let catchAt=b?grip(b,-1,[.025,-.176,.132]):null;
 move('tomato',u=>{
  const tip=plus(p(u),rot([.284,.013,.267],r(u)));
  const t=finish?1:share?.156+.844*fade(u,.011,.46):close?.156*fade(u,.584,.977):0;
  return [arc(tip,catchAt?catchAt(u):[.834,1.023,.793],t,.212),[.304+t*7.28,.32,-.179+.221*t],.887]
 });
}
field(10.437,'Lunch inspection',[-.629,1.491,3.139],[-.191,1.257,.561],48);lunch(false);
field(11,'Needs work',[-.014,1.481,2.455],[-.137,1.193,.927],55);lunch(true);
field(11.506,'Save the tomato',[.445,1.436,4.637],[.137,1.116,.598],54);lunch(false,true);
field(12,'Want half?',[.712,1.621,4.168],[.195,1.249,.503],54);lunch(false,true,true);
done();
