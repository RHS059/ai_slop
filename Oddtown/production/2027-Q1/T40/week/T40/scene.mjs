import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(40);models();caption(meta,'week/T40/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(i,title,e,p,f=52)=>shot(i,'kitchen',title,e,p,f,null,12);
const look=[[0,.071,-.232,.08],[.307,.147,.285,-.055],[.758,-.184,.489,.111],[1,.149,-.174,-.04]],point=[[0,-.334,0,-.044],[.481,-1.637,0,-.261],[.766,-1.287,0,-.073],[1,-.893,0,-.087]];
function book(){
 prop('book',[0,0,.172]);prop('page',[1.081,.289,-.564],1,[-D,0,0]);
}
function ribbon(a,k=.925){
 let r=grip(a);move('bookmark',u=>[plus(r(u),[0,.291*k,.028]),[0,.114*sin(5*u),-.149+.227*sin(6*u)],k])
}
function waking(page=true){
 let a=joe(.217,.436,.051,{y:page?.275:0,scale:page?.74:1,face:[[0,'neutral'],[.354,'gasp'],[.713,'grin']],blink:[.041,.114,.663],R:point,H:look,seat:[[0,1],[.174,1],[.511,0]],L:[[0,-.247,0,.044],[.358,-1.525,0,.423],[.819,-.573,0,.091]]});ribbon(a,.827)
}
function fridge(x=0,z=-.385){
 prop('fridge',[x,0,z]);prop('home',[x+.094,1.608,z+.333],1,[0,0,.067]);
}
function kitchen(){prop('counter',[0,0,.789]);prop('plate',[.585,.78,.864]);}
function father(toss=false){
 const a=citizen('dad',-.309,-.095,.108,{H:[[0,.211,.037,.15],[.34,-.228,.243,-.023],[.77,.247,.37,-.071],[1,-.086,.174,0]],face:[[0,'grin'],[.622,'gasp'],[.914,'laugh']],L:[-.672,0,.399],R:[[0,-1.29,0,-.032],[.146,-1.058,0,.059],[.309,-1.677,0,.042],[.577,-1.041,0,-.029],[1,-1.228,0,-.146]]});
 const hand=grip(a),pan=u=>plus(hand(u),[.837,.035,.173]);
 move('pan',u=>[pan(u),[.194,0,.024+.104*sin(11*u)],.931]);
 move('cake',u=>{let t=toss?ramp(u,.237,.931):0;let p=plus(pan(toss?min(.237,u):u),[0,.173,0]);return [arc(p,[.585,.997,.84],t,.932),[.162+PI*t,0,.099*sin(6*u)],.951]})
}
function landing(tilt){
 kitchen();move('cake',u=>[[.585,.987+tilt(u)*.466,.864],[PI+tilt(u)*1.087,0,.088*sin(5*u)],1]);
}
b(.514,'Breakfast in a book',[.064,1.862,3.519],[.076,1.207,.298],49);book();waking();
b(1,'The striped bookmark',[-.19,2.126,3.141],[-.086,1.227,.73],47);book();waking();
b(1.451,'A recipe for six',[.431,3.684,1.724],[1.047,.23,-.437],49);book();move('bookmark',u=>[[.335,.36+.139*sin(u*4),-.482+.617*fade(u,.151,.756)],[-D,.334*sin(6*u),0],1]);burst([1.719,.354,-.057],5,.121,.665,.947);
b(2,'Joe and the flour pile',[1.132,4.028,5.453],[.04,.961,-.074],56);book();
joe(-.579,.186,.648,{scale:.645,y:.272,walk:[.978,.047,.85],face:'focus',H:look,R:point});
b(2.427,'A rolling obstacle',[.073,1.228,5.427],[.02,.83,-.022],57);book();
move('pin',u=>[[0,.665,-1.203+1.518*u],[3.997*u,0,0],1]);joe(.071,1.043,2.941,{scale:.584,y:.275,face:'gasp',R:point});
b(3,'Leap on page six',[1.074,1.877,5.765],[.09,1.063,.338],56);book();
move('pin',u=>[[0,.665,.304+1.958*u],[4+5.176*u,0,0],1]);joe(.045,1.021,.047,{scale:.617,y:.27,face:[[0,'gasp'],[.699,'grin']],jump:[[.046,.829,1.637]],R:[-2.34,0,-.481],L:[-2.293,0,.583],H:look});
b(4,'There’s the fridge',[.107,1.668,5.367],[.039,1.382,-.047],51);fridge(.411,-.36);
joe(-.686,.443,.971,{scale:.769,H:[[0,-.173,-.426,0],[.48,-.317,.271,.051],[1,-.151,.464,.117]],face:'grin',L:[-1.97,0,.176],R:point});
b(4.483,'Put the ribbon behind the photo',[.187,1.599,2.887],[.061,1.632,-.024],45);fridge();
move('bookmark',u=>[[.274+.324*(1-fade(u,.04,.647)),1.697+.772*(1-fade(u,.143,.796)),-.111],[0,0,-.156+.181*(1-u)],1.235]);burst([.438,1.967,.052],6,.704,.274,.86);
b(4.788,'Look at home',[.062,1.731,1.866],[.061,1.604,.01],47);fridge();move('bookmark',u=>[[.274,1.682+.028*sin(6*u),-.111],[0,0,-.11+.023*sin(8*u)],1.235]);burst([.212,1.615,.163]);
b(5,'Close your eyes',[.057,1.574,2.329],[0,1.557,.206],49);
joe(0,0,0,{face:'happy',H:[[0,-.14,.203,0],[.501,.018,0,.072],[1,.228,0,.072]],blink:[.413,.507,.597,.691,.784,.877,.97],R:[[0,-.354,0,.127],[.54,-2.08,0,.534],[1,-2.058,0,.552]],L:[[0,-.413,0,-.15],[.531,-2.016,0,-.562],[1,-2.057,0,-.542]]});
b(5.512,'Back in the kitchen',[.193,1.821,4.011],[0,1.211,.289]);waking(false);
b(6,'Dad on duty',[.042,1.478,4.414],[.019,1.175,.359],51);kitchen();father();
b(7,'Pancake toss',[.117,1.924,4.913],[.051,1.55,.309],51);kitchen();father(true);
b(7.42,'The landing',[.407,2.938,2.681],[.557,.918,.814],46);landing(u=>.315*(1-u)*abs(sin(13*u)));
b(7.753,'The sticky side',[.445,1.941,2.883],[.581,1.328,.818],47);landing(u=>.34+.651*fade(u,.042,.619));burst([.623,1.434,1.047],6,.38,.433,.944);
b(8,'Seven for breakfast',[.053,1.767,4.786],[0,1.344,.289],48);landing(u=>.991-.988*fade(u,.226,.828));joe(-.296,-.029,.179,{H:look,L:[-1.271,0,.135],R:point,face:[[0,'gasp'],[.66,'laugh']]});
b(8.456,'Save your place',[.269,2.779,3.992],[.416,1.026,.84],45);landing(()=>.017);move('bookmark',u=>[[.082,.877+.57*(1-fade(u,.056,.749)),.916],[-D*fade(u,.021,.703),0,-.413],.939]);
b(9,'Pick your page',[.157,1.614,3.893],[.048,1.362,.488],50);kitchen();let a=joe(.124,.014,.111,{face:[[0,'grin'],[.573,'gasp'],[.741,'laugh']],R:point,H:look,L:[-.698,0,.533]});ribbon(a);prop('cake',[.587,.987,.864],.946,[PI,0,0]);
done();
