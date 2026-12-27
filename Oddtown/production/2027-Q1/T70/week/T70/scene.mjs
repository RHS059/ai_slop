import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(70);models();caption(meta,'week/T70/');
const {sin,cos,PI,abs,max,min}=Math;
const A='yard16',B='upper_row',turn=[];
const garden=(b,n,e,g,f=46)=>{shot(b,A,n,e,g,f);prop('banner',[0,0,-.832])};
const lane=(b,n,e,g,f=46)=>turn.push(shot(b,B,n,e,g,f));
function pads(a,id){for(let k of sides)socket(a,id,'thigh.'+(k===1?'L':'R'),[-k*.176,-.312,.18]);return a}
function kid(x=0,z=0,r=0,o={}){return pads(joe(x,z,r,{face:'happy',...o}),'dadpads')}
function dad(x=0,z=0,r=0,o={}){return pads(citizen('dad',x,z,r,{face:'grin',...o}),'joepads')}
function pop(p,delay=.211){move('pop',u=>{let t=ramp(u,delay,delay+.41);return [plus(p,[0,.143*t,0]),[0,0,.141*sin(t*8)],.001+.83*sin(PI*t)**.42]});burst(p,6,delay,.25,.693)}
const crouch=[[0,.051,0,0],[.289,.471,.083,.043],[.573,.389,-.035,.031],[.674,.052,.098,.037],[1,.079,0,0]];
function duck(o={}){return kid(0,0,0,{face:[[0,'focus'],[.516,'gasp'],[.832,'worry']],T:crouch,H:gaze(-1),L:raise(.312,-1.232),R:raise(.331,-1.27),seat:[[0,0],[.267,.873],[.566,.872],[.712,0],[1,0]],...o})}
function barrel(z=.66,x=.081){prop('barrel',[x,.385,z],.797,[0,0,D])}
function rolling(from,to){move('barrel',u=>{let z=mix(from,to,u);return [[.046,.385,z],[(z-from)/.375,0,D],.797]})}
garden(.317,'Sports day',[.085,1.352,4.956],[0,1.123,.074]);kid(-.432,.136,.279,{H:gaze(1),L:raise(.458,-1.91),scale:.861});dad(.515,0,-.32,{H:gaze(-1),R:point});
garden(.668,'Trade',[.045,.54,2.36],[0,.442,.196],49);joe(-.399,0,0,{scale:.834});citizen('dad',.474,0,0);for(let k of sides)for(let j of sides)move(k>0?'dadpads':'joepads',u=>[arc([.425*k+.151*j,.381,.204],[-.424*k+.15*j,.358,.203],fade(u,.158,.75),k>0?.477:.144),[0,.179*sin(u*6),0],.819]);
garden(1,'Dad’s knees',[.041,.56,1.628],[0,.397,.155]);kid(0,0,0,{walk:[.119,.211,.684,1]});burst([.176,.493,.32],6,.611,.31,.387);
garden(1.553,'Get low',[.238,1.222,3.177],[0,.783,.284]);duck();
garden(2,'Pop pop',[.209,.613,2.69],[0,.482,.31],46);duck();pop([-.19,.658,.611],.217);pop([.18,.665,.617],.534);
garden(2.54,'They heard that',[.076,1.551,2.196],[0,1.497,.162]);kid(0,0,0,{face:[[0,'gasp'],[.63,'defeated']],T:recoil,H:gaze(-1)});
garden(3,'Found you',[.101,1.286,4.677],[0,.931,.016]);kid(-.379,.337,.145,{face:'sorry',H:nod,scale:.78});citizen('student',.413,-.155,-.335,{face:'grin',R:point,walk:[.497,0,.847,2]});
lane(3.559,'A place to hide',[.345,.657,4.791],[0,.825,.614]);kid(-.383,-.831,.135,{T:[[0,.315,0,0],[.72,.438,0,0],[1,.392,.064,0]],walk:[1.091,.043,.941,4],face:'focus',scale:.808});barrel(1.01);
lane(4,'Behind the barrel',[.167,.721,3.031],[0,.622,.581]);kid(-.282,-.098,0,{face:'focus',scale:.719,T:crouch,seat:[[0,.128],[.534,.91],[1,.85]]});barrel(.729);
lane(4.385,'One loud pop',[-.461,.657,2.997],[0,.721,.471],49);kid(-.343,-.091,.093,{face:[[0,'worry'],[.547,'gasp']],scale:.729,seat:.761,H:nod});barrel(.715);pop([.112,.947,.972],.501);
lane(4.696,'Push',[.356,.579,3.928],[.014,.629,.724]);kid(0,-.127,0,{face:'grin',L:raise(.243,-1.239),R:raise(.266,-1.229),T:crouch,scale:.719});rolling(.656,1.844);
lane(5,'Knee high',[.296,.553,4.037],[.068,.513,.366],48);rolling(-1.974,2.078);
lane(5.529,'The chase',[.053,.811,5.216],[0,.638,.45],46);rolling(.334,2.388);for(let k of sides)citizen(k===1?'student':'skater',k*.363,-1.029,0,{scale:.623,face:'gasp',walk:[1.763,.021,.98,6]});
lane(6,'Everybody runs',[.218,.687,3.814],[0,.844,.291]);for(let k of sides)citizen(k===1?'student':'skater',k*.396,-.676,0,{scale:.763,face:'focus',walk:[2.794,0,1,8]});
lane(7,'Still here',[.123,1.319,3.019],[0,1.129,0]);kid(0,0,0,{face:[[0,'focus'],[.442,'grin'],[.749,'laugh']],H:gaze(1),L:raise(.688,-1.925),scale:.894});
garden(7.432,'The other pair',[.142,.547,1.759],[0,.436,.135]);dad(0,0,0,{seat:[[0,.037],[.593,.69],[1,.194]],face:'focus'});
garden(8,'Personal best',[.113,1.291,5.17],[0,1.283,.112]);prop('pole',[.793,.021,-.001]);dad(0,0,0,{face:[[0,'focus'],[.38,'gasp'],[.694,'grin']],L:raise(.288,-2.598),R:raise(.292,-2.597),jump:[[.154,.817,.973]]});burst([.578,2.241,.17],7,.419,.266,.63);
garden(8.418,'First prize',[.073,1.404,3.512],[0,1.343,.243]);let a=dad(0,0,.13,{face:'grin',H:nod,L:raise(.519,-1.581)});let h=grip(a,1,[-.131,-.041,.122]);move('cup',u=>[plus(h(u),[0,.196,0]),zero,.938]);
garden(9,'Another week',[.15,1.483,3.566],[0,1.183,.285]);dad(0,0,0,{face:'laugh',H:gaze(-1),L:raise(.399),R:raise(.413)});move('week',u=>[[0,.996+.042*sin(u*8),.749],[0,.09,.066*cos(u*6)],.001+fade(u,.166,.458)]);
garden(10,'Your pick',[.127,1.323,4.865],[0,1.096,.207]);kid(-.434,.174,.246,{face:[[0,'happy'],[.472,'gasp'],[.728,'laugh']],scale:.836,H:gaze(1),R:raise(.389,-1.849)});dad(.448,0,-.16,{face:'grin',H:nod,L:raise(.569,-2.154)});
for(let s of turn){
 const rot=([x,y,z])=>[z,y,-x];
 for(let k of ['eye','target'])s.camera[k]=rot(s.camera[k]);
 for(let a of s.subjects)if(!a.attach){
  a.yaw=(a.yaw||0)+D;
  for(let k of [a,...(a.keys||[])])if(k.position)k.position=rot(k.position);
 }
}
done();
