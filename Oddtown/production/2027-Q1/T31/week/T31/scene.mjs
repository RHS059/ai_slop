import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(31);models();caption(meta,'week/T31/');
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
import {loop} from './props.mjs';
const K=S('kitchen',0,()=>prop('table'));
const bank=4.22,B=S('meadow',bank,()=>prop('cut',[0,bank,0]));
const J=(z,o={})=>joe(0,z,0,{y:bank,H:down,face:'gasp',...o});
const base=[.014,.876,.88];
function breakfast(bite=true,stick=true,toast=true){
 prop('plate',[.014,.811,.88]);
 if(toast)prop('slice',base);
 if(bite)prop('bite',base);
 if(stick)for(let s of sides)prop('span',[.471,.881,.88+.215*s]);
}
function bridge(grow=false){
 for(let s of sides)move('span',u=>{let f=grow?fade(u,.114+.069*s,.717+.127*s):1;
 return [[s*.49,bank-.65-(1-f)*.427,0],[-.656*(1-f)*s,0,0],.001+8.49*f]});
}
const inspect={H:down,face:'grin',R:[-1.163,0,.065],L:[-1.063,0,.016]};
K(.271,'Breakfast map',[-.56,1.89,3.661],[.015,1.267,.419],47,[[.074,1.717,3.048],[0,1.218,.485],47]);
breakfast();joe(0,0,0,{...inspect,face:[[0,'happy'],[.39,'gasp'],[.75,'grin']],R:raise(.679,-1.21)});
K(.641,'From home to school',[.01,2.762,1.251],[-.037,.906,.873],49,[[0,2.451,.985],[-.081,.912,.866],47]);
breakfast();
move('glint',u=>{let f=fade(u,.095,.893);return [plus(base,[-.256-.164*sin(PI*f),.121,.196-.392*f]),[-D,0,7*u],.732]});
K(1,'The schoolhouse',[.196,1.674,1.477],[-.061,.949,.736],49);
breakfast();move('glint',u=>[[-.139+.119*cos(PI*2*u),1.168+.063*sin(6*u),.708+.074*sin(2*PI*u)],[-.556,.12,3*u],1.246]);burst([-.152,1.092,.658],6,.331,.429,.417);
K(1.423,'That curly bit',[-.25,2.085,.993],[-.253,.928,.885],45);
breakfast();move('glint',u=>[plus(base,[-.258-.172*sin(PI*u),.104,.155*cos(PI*u)]),[-D,.01,5*u],.592]);
B(2,'Long way around',[-1.03,10.983,2.451],[-1.035,0,-.173],49,[[-1.18,9.686,.727],[-1.182,0,-.23],46]);prop('detour',[0,bank,0]);J(-3.01,{walk:[.827,.07,.86,2],face:'happy'});
K(2.632,'A bite',[1.421,1.821,2.311],[.095,1.324,.362],51);breakfast(false,true,false);
{
 const rise=u=>fade(u,.03,.81),pos=u=>arc(base,[.219,1.47,.338],rise(u),.126);
 const spin=u=>[rise(u)*.37,rise(u)*-.214,.084*rise(u)];
 const a=joe(0,0,0,{H:[[0,.345,0,0],[.6,.073,.067,0],[1,.282,-.03,0]],face:[[0,'grin'],[.735,'gasp'],[.974,'happy']],L:[[0,-1.14,0,-.08],[.45,-1.831,0,-.052],[.853,-2.218,0,-.15],[1,-2.12,0,-.13]],R:[-1.051,0,.129]});
 move('slice',u=>[pos(u),spin(u),1]);move('bite',u=>[pos(u),spin(u),1-.999*fade(u,.89,.968)]);
 scatter(.88,1.22,[.002,1.469,.433],7,'crumb',.197,.6,.848);
}
K(3,'Missing crust',[-.212,2.562,1.058],[-.212,.947,.873],47);breakfast(false);scatter(0,.706,[-.257,1.118,.881],8,'crumb',.219,.671,.859);
B(3.423,'The street is gone',[0,9.714,.839],[0,.05,-.271],51);J(-3.15,{walk:[1.247,.011,.924,3]});
B(3.758,'At the edge',[.788,.451,-.256],[.004,.252,-1.909],44);
J(-2.235,{walk:[.345,.1,.783,1]});
B(4,'Whoa',[.263,1.582,.145],[.02,1.378,-1.89],46);J(-1.89,{face:[[0,'gasp'],[.731,'worry']],T:recoil,L:raise(.192,-1.312),R:raise(.33,-.936)});
K(4.494,'One thing left',[1.369,1.783,1.486],[.312,.904,.856],48);breakfast(false);move('glint',u=>[[.509,.974,.499+.776*u],[-.613,.471,6*u],1.376]);
K(5,'An idea',[.221,1.524,3.226],[.047,1.243,.435],48);breakfast(false,false);
const both={face:'grin',H:down,T:[.021,0,0],R:[-1.579,0,.086],L:[-1.579,0,-.086]};
function hold(u,s){return [s*.274,1.264+.028*sin(6*u),.669]}
joe(0,0,0,{...both,face:[[0,'worry'],[.327,'gasp'],[.739,'grin']],L:[[0,-1.056,0,0],[.84,-1.594,0,-.068],[1,-1.57,0,-.086]],R:raise(.792,-1.573)});
for(let s of sides)move('span',u=>{let t=fade(u,.071,.797);return [arc([.471,.881,.88-.215*s],[.217*s,1.267,.685],t,.096),[0,D*t,0],1]});
K(5.359,'Snap it in half',[-.182,1.417,2.755],[.001,1.252,.673],49);breakfast(false,false);
joe(0,0,0,{...both,face:[[0,'focus'],[.559,'gasp'],[.832,'happy']],L:[[0,-1.57,0,-.106],[.448,-1.63,0,-.1],[.551,-1.837,0,.074],[1,-1.618,0,.006]],R:[[0,-1.57,0,.106],[.448,-1.63,0,.1],[.551,-1.837,0,-.074],[1,-1.618,0,-.006]]});
const half=(u,s)=>[s*(.216+.092*fade(u,.431,.607)),1.259+.145*sin(PI*ramp(u,.401,.94)),.683];
for(let s of sides)move('span',u=>[half(u,s),[0,D,.36*s*fade(u,.41,.62)],1]);
scatter(.444,.925,[0,1.251,.703],11,'crumb',.385,.79,.931);
K(5.721,'Two spans',[.369,2.397,2.528],[-.096,1.014,.711],47);breakfast(false,false);
joe(0,0,0,{...both,T:[[0,.031,0,0],[1,.172,-.113,0]],L:[[0,-1.576,0,-.061],[1,-1.151,0,-.473]],R:[[0,-1.573,0,.115],[1,-1.083,0,.203]]});
const laid=s=>[-.321+s*.065,.918,.88];
for(let s of sides)move('span',u=>{let t=fade(u,.01,.808+.151*s);return [arc(half(1,s),laid(s),t,.157),[0,D*(1-t),.354*s*(1-t)],1]});
K(6,'Across the plate',[-.277,2.478,.968],[-.277,.918,.88],49);breakfast(false,false);for(let s of sides)prop('span',laid(s));move('glint',u=>[[-.297+.045*cos(u*5),1.055,.663+.413*u],[-D,0,6*u],1.394]);burst([-.37,1.011,.846],6,.12,.669,.394);
B(6.627,'Across the river',[0,8.976,.185],[0,.043,0],52);J(-1.988);bridge(true);burst([0,bank+.094,.066],10,.493,.457,2.56);
B(7,'The crunchy bridge',[2.385,1.297,3.416],[0,.102,-.258],57);bridge();J(-1.988,{face:'grin',L:raise(.604,-1.048)});
B(7.483,'First step',[.625,.566,.24],[0,.235,-1.524],46);bridge();J(-1.971,{walk:[.432,.087,.648,1]});
B(8,'Another',[.197,1.693,2.315],[0,.886,-1.163],46);bridge();J(-1.539,{walk:[.48,.155,.632,1],face:'focus',L:[-.577,0,.349],R:[-.613,0,-.41]});
B(8.718,'Behind me',[.223,1.64,.881],[0,1.443,-1.104],46);bridge();J(-1.059,{T:[[0,0,0,0],[.812,.05,-.564,0],[1,0,-.472,0]],H:[[0,.252,.058,0],[.312,-.15,-.11,.021],[.637,-.074,-.91,-.165],[1,.043,-.729,-.136]],face:[[0,'focus'],[.335,'gasp'],[.736,'worry']],R:raise(.745,-2.245)});
function ducks(z,dist,final=false){
 for(let i=0;i<6;i++){
  const row=Math.floor(i/(final?3:2)),s=final?(i%3)-1:((i%2)*2-1);
  const f=u=>u*dist*.993;
  const v=u=>i*1.71+u*(final?7:dist*10.9);
  const p=u=>[s*(final?.693:.398)+.034*cos(v(u)),bank+.046+.049*abs(sin(v(u))),z-row*(final?.906:.874)+f(u)+.027*sin(i)];
  const size=final?1.078:.92;
  move('bird',u=>[p(u),[.054*cos(v(u)),.06*sin(v(u)),.101*sin(v(u))],size],4);
  move('bill',u=>{const bite=final&&i===1?sin(PI*ramp(u,.187,.477)):0;return [plus(p(u),[0,.302*size-.219*bite,.184*size+.165*bite]),[.08*cos(v(u))+bite*1.022,final?.593*sin(5*u+i)*(1-fade(u,.374,.697)):.174*sin(5*u+i),.113*sin(v(u))],size]},4);
  for(let k of sides)move('foot',u=>{const q=p(u);return [[q[0]+k*.108,bank+.013+(final?0:.096*max(0,k*sin(v(u)))),q[2]+(final?0:.12*k*cos(v(u)))],[0,k*.22,0],size]},4)
 }
}
B(9,'Webbed feet',[.052,.194,-1.193],[.032,.233,-3.148],58);ducks(-3.861,1.218);
B(9.351,'A close race',[.187,1.286,3.115],[.01,.869,-.617],54,[[.143,1.516,5.834],[0,.878,1.627],50]);bridge();J(-1.059,{walk:[3.352,0,1,9],T:[.113,0,0],face:[[0,'gasp'],[.729,'laugh']],jump:[[.691,.994,.296]]});ducks(-2.641,3.311);
B(9.669,'Six in pursuit',[.127,7.569,3.014],[0,.386,1.029],55);bridge();J(2.293,{walk:[2.83,0,1,8],face:'laugh'});ducks(.67,2.54);
B(10,'Safe across',[.362,.918,6.681],[0,.486,3.412],57);bridge();ducks(3.21,1.716);
B(11,'The last crumb',[.021,2.375,9.176],[0,.52,4.691],54,[[.017,2.24,8.563],[0,.553,4.728],55]);bridge();ducks(4.874,0,true);
move('crumb',u=>[[0,bank+.062,5.446],[.08,.667,0],.001+2.481*(1-fade(u,.289,.357))]);burst([0,bank+.238,5.35],5,.32,.246,.654);
done()
