import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(58);models();caption(meta,'week/T58/');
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
const H=S('hall',0,()=>{prop('chair');prop('glass',[0,0,.567]);});
function barber(face='happy',o={}){
 let a=joe(0,0,0,{face,seat:1,y:.286,H:gaze(1),...o});
 socket(a,'cape','torso',[0,.074,-.071]);return a
}
function snip(base=[.371,1.564,.312],n=2){
 for(let k of sides)move('blade',u=>[plus(base,[.062*sin(6*u),.239+.047*cos(7*u),k*.027]),[0,.095,PI+k*.343*abs(cos(n*PI*u))],1])
}
function lock(p,q,t=.5,scale=.539){
 move('curl',u=>[arc(p,q,fade(u,.083,.847),t),[.083,1.451*sin(6*u),.26*cos(7*u)],scale])
}
function word(v=0){
 move(v?'shout':'speech',u=>[[.024,1.082+.023*sin(7*u),.681],[0,.048,.069*sin(5*u)],.987]);
}
const close=(b,title)=>H(b,title,[-.113,1.579,2.297],[0,1.311,.18],49);
H(.284,'Trim please',[.233,1.679,4.449],[0,1.145,.226],48);barber();snip();
H(.627,'The blades',[.131,1.827,1.937],[.218,1.691,.288],48);barber('focus');snip();
close(1,'Listen to that');barber([[0,'happy'],[.384,'gasp'],[.761,'grin']],{H:nod});snip([.394,1.5,.26]);lock([.266,1.591,.281],[.156,.858,.604],.061);
H(1.483,'One curl',[.103,1.346,2.031],[.107,1.264,.304],46);barber('focus');lock([.246,1.581,.309],[.106,.922,.658],.041,.698);
H(2,'A tissue',[.226,1.58,2.861],[.123,1.225,.166],48);barber([[0,'focus'],[.162,'gasp'],[.454,'laugh']],{T:recoil});move('tissue',u=>[arc([0,1.297,.445],[.791,.374,.74],fade(u,.039,.934),.587),[u*4.75,.261,8*u],.922]);
close(2.541,'A second snip');barber('happy');snip([.344,1.516,.238],1);
H(3,'A bounce on the cape',[.083,1.301,1.636],[.074,1.067,.321],48);barber([[0,'gasp'],[.53,'sorry']],{H:nod});lock([.103,1.129,.504],[.174,.744,.744],.19,.462);
H(3.476,'Mirror talk',[.263,1.702,4.493],[.196,1.249,.152],51);barber('grin');joe(.763,1.037,-2.886,{id:'viewer',scale:.739,face:'grin',H:gaze(-1)});snip();
H(4,'My whole speech',[-.118,1.649,2.92],[0,1.23,.143],48);barber([[0,'happy'],[.29,'gasp'],[.617,'happy'],[.846,'worry']]);word();lock([.271,1.583,.292],[.237,.899,.661],.263,.944);
H(4.472,'The last curl',[.351,1.379,2.404],[.132,1.189,.362],49);barber('worry',{L:raise(.523,-1.792),H:down});lock([-.104,1.487,.453],[.346,1.113,.657],.146,.531);
H(5,'Catch',[.487,1.282,1.694],[.379,1.148,.624],48);
{
 let a=barber('focus',{L:[-1.703,0,-.233],H:down});const end=grip(a,1,[-.108,-.177,.071]);move('curl',u=>[end(u),[.126,.313*sin(9*u),.137*cos(6*u)],.512]);
}
close(5.571,'Stuck');barber([[0,'worry'],[.373,'defeated'],[.803,'gasp']],{H:down,T:recoil});word();
H(6,'All week',[.055,1.494,3.083],[.076,1.171,.22],46);barber([[0,'worry'],[.533,'happy']],{L:raise(.429,-1.634),H:down});lock([.304,1.09,.621],[.38,.981,.627],.114,.511);
const tooth=(b,title)=>H(b,title,[.072,1.293,1.98],[.031,1.099,.766],52);
function comb(step){
 const p=u=>[.029,.903+.043*sin(7*u),.706];move('comb',u=>[p(u),[.048,.066,.056*cos(9*u)],1]);
 move('curl',u=>{const t=fade(u,.046,.913),q=step===0?arc([.391,1.383,.763],[.063,1.129,.795],t,.091):step===1?[.062,1.167+.036*cos(9*u),.81]:arc([.062,1.158,.794],[.071,.909,1.048],t,.083);return [q,[.033,sin(7*u),.159*sin(6*u)],step===2?.497-.491*t:.521]});
}
H(6.461,'Through the teeth',[.183,1.484,2.948],[.02,1.171,.337],48);barber('focus',{H:down,L:[-1.639,0,-.176],R:[-1.341,0,.107]});comb(0);
tooth(7,'The gold tooth');barber('focus',{H:down});comb(1);
tooth(8,'Pull it through');barber('gasp',{H:down});comb(2);
H(8.479,'One letter at a time',[.071,1.232,2.426],[.033,1.186,.58],47);barber('gasp',{H:down});
for(let i=0;i<3;i++)move('letter'+i,u=>{let f=fade(u,.253*i,.253*i+.369);return [arc([0,.991,.703],[(i-1)*.211,1.17,.717],f,.139),[0,.09,.298*(1-f)],.001+f]});
close(9,'Nice and slow');barber([[0,'worry'],[.397,'gasp'],[.664,'grin']],{H:nod});word(1);
close(10,'I say it too');barber([[0,'happy'],[.273,'gasp'],[.426,'happy'],[.532,'gasp'],[.769,'laugh']],{H:nod,T:recoil});word(1);
H(11,'Choose a sound',[.189,1.456,3.714],[0,1.218,.242],48);barber([[0,'grin'],[.427,'gasp'],[.784,'laugh']],{H:gaze(1),R:raise(.417,-1.637)});snip();lock([.252,1.581,.271],[.121,.673,.703],.093,.738);
done()
