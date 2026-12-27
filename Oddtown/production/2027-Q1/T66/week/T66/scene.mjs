import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(66);models();caption(meta,'week/T66/');
const {sin,cos,PI,abs,max,min}=Math;
const P='veranda16',W='classroom';
const porch=(t,title,e,g,f=46)=>{shot(t,P,title,e,g,f);prop('air',[0,.006,.326]);prop('porch',[0,.093,.39]);};
const room=(t,title,e,g,f=46)=>{shot(t,W,title,e,g,f);prop('workshop')};
const down=[[0,.29,.13,-.036],[.41,.39,-.147,.018],[1,.23,.081,0]];
const lil=(face='worry',o={})=>joe(-.44,.413,.369,{y:.132,scale:.82,H:down,face,...o});
function granny(face='sorry',o={}){return character('woman-2',-.44,.293,.387,{face,H:gaze(1),y:.141,scale:.884,...o})}
const base=[0,1.386,.66];
function map(k=1){
 prop('map',base);
 if(k>0)prop('frame',[0,1.386,.593]);
 if(k>1)prop('patch',[0,1.386,.705]);
}
const maker=()=>citizen('teacher',.653,-.033,-.339,{face:[[0,'focus'],[.716,'happy']],H:down,L:raise(.523,-1.341),R:point});
const board=(j,u)=>[.309+.187*j,.105,.391];
function complete(){for(let j=0;j<4;j++)prop('plank',board(j,0))}
function swing(scale=1){
 prop("beam",[.11,2.204,.715]);
 const motion=u=>.221*sin(u*PI*2);
 move('dino',u=>[[.122,.737+.04*(1-cos(motion(u)*3)),.724+motion(u)],[motion(u),0,0],scale]);
 for(let k of sides)move('rope',u=>[[.124+k*.357,.872,.724+motion(u)],[-motion(u)/1.334,0,0],1])
}
porch(.279,'Town edge',[.01,1.721,3.951],[0,.842,.533]);lil('happy',{H:gaze(1),L:point});move('map',u=>[[0,1.018+.031*sin(8*u),1.029],[0,.112,.043*sin(u*6)],.732]);
porch(.651,'Where the map ends',[.239,1.337,2.418],[.143,1.064,.781],51);lil('gasp');move('map',u=>[[.014,1.103,.721],[0,-.23+.3*u,.021*cos(7*u)],1]);
porch(1,'Grandma looks down',[.711,1.794,4.196],[0,.751,.583]);granny('worry',{L:point,H:down});move('plank',u=>[[.328,.045-.135*u,.394],[.09,0,-.49*u],1]);
porch(2,'Half a step',[.163,2.26,1.574],[.14,.22,.693]);lil('focus',{walk:[.32,.07,.87,2]});move('plank',u=>[[.262,.034+.026*sin(u*9),.379],[0,0,-.283+.06*sin(u*10)],.546]);
porch(3,'Nothing below',[.443,2.579,1.07],[.503,0,.769]);for(let j=0;j<3;j++)move('cloud',u=>[[.21+.43*u+.13*j,.079,.258+.386*j],[0,0,0],.451]);
room(3.51,'The map workshop',[.181,1.684,5.394],[.014,1.328,.117]);maker();map(0);joe(-.542,.073,.274,{scale:.773,face:'gasp',H:gaze(1)});
room(4,'A clean diagonal',[.041,1.521,2.854],[.155,1.273,.721],49);map(0);move('blade',u=>[[.493-.451*fade(u,.212,.759),1.419-.452*fade(u,.212,.759),.773],[0,0,0],.82]);move('patch',u=>[[.77*fade(u,.55,.92),1.386-1.15*fade(u,.53,.96),.714],[0,0,-.63*u],1]);
room(5,'Fit the frame',[.193,1.636,3.284],[.031,1.422,.667],47);maker();map(0);move('frame',u=>[[0,2.813-1.427*fade(u,.063,.733),.612],[0,0,.051*sin(7*u)],1]);
room(5.49,'My best sheet',[-.418,1.411,2.839],[-.419,1.352,.243],47);joe(-.458,.017,.149,{face:'focus',L:raise(.362),H:nod});move('paper',u=>[[-.288,1.031+.293*fade(u,.36,.739),.719],[0,.149,.078*sin(6*u)],1]);
room(6,'The handoff',[.229,1.621,4.219],[0,1.276,.248]);joe(-.518,.067,.566,{L:raise(.481),face:'grin'});maker();move('paper',u=>[arc([-.323,1.117,.639],[.347,1.186,.641],fade(u,.21,.736),.19),[0,.106,.066*sin(u*8)],1]);
room(6.53,'Patch the gap',[.141,1.409,2.678],[.162,1.211,.693],49);map();move('patch',u=>[arc([.546,1.084,.825],[0,1.386,.705],fade(u,.029,.674),.119),zero,1]);
room(7,'Tape it down',[.319,1.149,1.847],[.239,1.177,.729],49);map(2);move('tape',u=>[[.229,1.16,.736+.38*(1-fade(u,.085,.431))],zero,.24+.844*fade(u,.107,.503)]);burst([.226,1.167,.735],7,.433,.412,.463);
porch(7.414,'The return',[.36,1.719,3.842],[0,.809,.507]);granny([[0,'sorry'],[.492,'gasp']],{H:down,T:recoil});move('plank',u=>[[.311,.108,.394],[0,0,.026*sin(12*u)],1]);
porch(8,'Four planks',[.558,2.493,1.566],[.412,.19,.586]);for(let j=0;j<4;j++)move('plank',u=>{let t=fade(u,.213*j,.232+.213*j);return [arc([.33+.187*j,.951,.376],board(j,u),t,0),[.051*(1-t),.46*(1-t),.35*(1-t)],t+.001]});
porch(8.54,'The purple drawing',[-.118,1.467,2.727],[.016,1.167,.756]);lil('grin');move('paper',u=>[[0,1.151,.814],[0,0,.025*sin(u*6)],1.636]);move('dino',u=>[[0,1.229,.861+.157*u],zero,.317+.033*sin(8*u)]);
porch(9,'Off the page',[.321,1.385,3.871],[.066,.952,.813]);complete();lil('gasp',{T:recoil});move('dino',u=>[arc([0,1.014,.783],[.146,.739,.741],fade(u,.047,.956),.479),[0,.33*sin(u*8),0],.318+.594*fade(u,.131,.834)]);
porch(9.484,'A new seat',[.073,.958,4.197],[.012,.857,.761]);complete();swing(.914);
function grandmaSwing(){granny('grin',{seat:1,scale:.676,y:.713,H:nod,L:raise(.541,-1.265),R:raise(.451,-1.631),contact:(a,k,u)=>{k.position[0]=.152;k.position[2]=.733+.221*sin(PI*2*u)}})}
porch(10,'Grandma rides',[.276,1.518,4.497],[.042,1.024,.662]);complete();swing(.915);grandmaSwing();
porch(11,'Your drawing',[.023,1.382,4.569],[.027,1.131,.618]);complete();swing(.885);grandmaSwing();joe(-.633,.867,.229,{face:[[0,'happy'],[.514,'grin']],scale:.689,y:.146,H:gaze(1),R:raise(.353,-1.785)});
done();
