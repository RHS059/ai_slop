import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(64);models();caption(meta,'week/T64/');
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
const chair=S('hall',0,()=>prop('chair')),field=S('meadow');
const near=(b,title)=>chair(b,title,[.053,1.421,2.031],[.017,1.316,.215],46);
function joseph(size=0,o={}){
 const a=joe(0,0,0,{seat:1,y:.236,face:'gasp',H:down,...o});
 if(size)for(let k of sides){
  const q=[.193*k,.14,.132];
  socket(a,'cheek','head',q,1,zero,Array.from({length:9},(_,i)=>[i/8,q,zero,.001+(typeof size==='number'?size:size(i/8,k))*(1+.048*cos(i*4))]))
 }
 return a
}
function dentist(){
 let a=citizen('doctor',.826,-.19,-.458,{face:[[0,'focus'],[.361,'gasp'],[.73,'happy']],H:gaze(-1),R:raise(.385,-1.496)});
 hand(a,'glass',.858,[0,-.021,.587],[1.36,.113,0]);
}
function chain(drop=false,count=11){
 for(let i=0;i<count;i++)move('pearl',u=>{
  const a=(i-5)*.209,from=[.367*sin(a),1.297-.315*cos(a)+.021*sin(9*u+.529*i),.337],t=drop?fade(u,.041*i,.337+.041*i):0;
  return [arc(from,[(i%5-2)*.153,.797,.562+.129*Math.floor(i/5)],t,.084),[0,.78*u,.63],.536+.066*cos(6*u+i)]})
}
chair(.278,'Dental mirror',[.234,1.569,3.92],[.278,1.25,.278],46);joseph(0,{H:gaze(1)});dentist();
chair(.576,'First fib',[.071,1.354,1.937],[.02,1.248,.373],46);joseph(0,{H:nod});move('glass',u=>[[-.124+.057*sin(6*u),1.234,.493],[0,.204*cos(8*u),.281],1]);move('pearl',u=>[arc([0,1.251,.216],[-.131,1.263,.667],fade(u,.126,.439),.094),[.177,.288,5*u],.001+fade(u,.19,.638)]);burst([-.136,1.23,.586],5,.405,.41,.326);
chair(1,'A whole necklace',[.197,1.397,2.764],[.014,1.137,.213],45);joseph(0,{face:[[0,'gasp'],[.616,'worry']],H:gaze(1)});chain();
chair(1.574,'I flossed',[.481,1.543,3.736],[.307,1.26,.092],44);joseph(0,{face:'happy',L:raise(.637,-1.443)});dentist();
chair(2,'The floss case',[.112,1.121,1.636],[.197,.987,.678],48);joseph(0,{H:down,L:[-1.463,0,-.312]});move('floss',u=>[[.209,.976+.049*sin(7*u),.674],[0,.18*cos(7*u),.089*sin(8*u)],1]);
near(3,'Twice');joseph(0,{H:nod});for(let k of sides)move('pearl',u=>[[.114*k,1.131+.067*sin(6*u),.431],[.174,.219,5*u],.001+1.066*fade(u,.193+.163*k,.389+.149*k)]);
near(4,'Every single day');joseph((u,k)=>k<0?.414+.689*fade(u,.04,.684):.083,{face:'focus',H:gaze(1)});
near(5,'Even on vacation');joseph((u,k)=>k<0?1.04:.079+.997*fade(u,.122,.704),{face:[[0,'grin'],[.533,'gasp']],H:nod});
near(5.587,'Puffed up');joseph((u,k)=>1.061+.368*fade(u,.083,.853),{H:gaze(-1),T:recoil});
chair(6,'No room for more',[.416,1.632,3.591],[.311,1.281,.058],48);joseph(1.409,{face:'worry',H:gaze(1)});dentist();chain();
chair(6.471,'The truth',[.037,1.643,2.628],[.017,1.223,.199],48);joseph(1.041,{face:[[0,'worry'],[.66,'grin']],R:raise(.47,-1.923),H:nod});chain();
chair(7,'A loose strand',[.239,1.229,1.917],[-.083,1.033,.479],49);joseph(.97,{R:[-1.47,0,.331]});move('floss',u=>[[-.157,.976+.043*cos(6*u),.676],[0,.137*sin(7*u),.118],1]);
function string(p,q){
 move('cord',u=>{
  let a=p(u),[x,y,z]=plus(q(u),mul(a,-1));
  return [a,[-Math.atan2(y,Math.hypot(x,z)),Math.atan2(x,z),0],Math.hypot(x,y,z)]
 })
}
const kite=(p,s=1)=>move('kite',u=>[p(u),[.119,.147*sin(6*u),.167*cos(7*u)],s]);
field(8,'Kite string',[.18,1.807,5.522],[.099,1.589,.352],48);joe(-.397,.025,.242,{face:'laugh',H:[-.427,.242,.06],L:raise(.163,-1.955)});let p=u=>[.476+.181*sin(7*u),2.656+.328*cos(4*u),.209];kite(p);string(u=>[.181,1.469,.547],p);
chair(8.531,'Into the tray',[.083,1.346,2.873],[.018,1.012,.416],46);joseph(u=>1.262*(1-fade(u,.049,.693)),{face:'gasp',H:down});prop('tray',[0,.741,.718]);chain(true);
chair(9,'A string of pearls',[.038,1.781,1.973],[0,.77,.724],54);move('tray',u=>[[.072*cos(6*u),.741,.73],[0,0,.032*cos(6*u)],1]);
for(let i=0;i<11;i++)move('pearl',u=>[[(i%5-2)*.156+.063*cos(u*6+.052*i),.824,.579+.157*Math.floor(i/5)],zero,.821]);
function meadow(near=false){
 if(!near){citizen('doctor',-.481,0,.271,{H:[-.442,.214,0],L:raise(.16,-1.961),face:'grin'});joe(.576,.043,-.239,{face:'laugh',H:[-.377,-.221,0],R:raise(.337,-1.775)})}
 const k=u=>[.073+.37*sin(5*u),3.154+.452*sin(4*u),.167];
 kite(k,1.282);string(u=>[.154,1.548,.444],k);
 const bead=(u,i)=>plus(k(u),[.253*sin(u*7-i*.376)-.164,-.649-.091*i,.05+.016*i]);
 for(let i=0;i<11;i++){
  move('pearl',u=>[bead(u,i),[0,1,5*u],.872]);
  if(i)string(u=>bead(u,i-1),u=>bead(u,i));
 }
}
field(9.41,'Out in the meadow',[.217,1.672,6.081],[0,1.726,.187],47);meadow();
field(9.704,'On the kite tail',[.142,2.326,3.112],[0,2.576,.109],53);meadow(true);
field(10,'Up it goes',[.066,1.982,5.988],[.054,1.723,.035],47);meadow();
field(10.476,'How long?',[.218,1.742,4.347],[.121,1.388,.096],52);meadow();
field(11,'The last pearl',[.161,2.852,3.894],[.009,2.891,.047],56);meadow(true);
done()
