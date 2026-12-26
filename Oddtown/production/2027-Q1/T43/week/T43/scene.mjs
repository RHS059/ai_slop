import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(43);models();caption(meta,'week/T43/');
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
const Y=4.08,F=S('meadow',Y,()=>prop('track',[0,Y,0]));
function finish(z,d,yaw=0,stop=1){
 const path=u=>[0,Y+.032,z+d*ramp(u,0,stop)],w=u=>u*PI*max(1,Math.round(abs(d)*2.91))/stop;
 for(let k of sides){
  move('post',u=>[plus(path(u),[k*1.224,.1+.075*max(0,k*cos(w(u))),0]),[.113*sin(w(u)),0,-.043*k],1]);
  move('shoe',u=>[plus(path(u),[k*1.224,.119*max(0,k*cos(w(u))),.148*k*sin(w(u))]),[.234*k*sin(w(u)),yaw,0],1]);
 }
 move('tape',u=>[plus(path(u),[0,1.174+.083*abs(sin(w(u))),0]),[0,yaw,.043*cos(w(u))],1])
}
const run=(z,d,yaw=0,face='focus',o={})=>joe(0,z,yaw,{walk:[d,0,1,Math.ceil(abs(d)/.408)],y:Y+.021,T:[.164,0,0],H:[-.128,0,.017],face,...o});
const start=(z=0)=>prop('start',[0,Y,z],1,[0,PI,0]);
const third=(b,title)=>F(b,title,[-.33,1.488,3.182],[0,1.159,.073],46);
F(.326,'A moving finish',[.03,1.636,5.649],[0,1.083,.316],53);finish(.018,.881);run(-1.393,1.151);
F(.631,'Reach for it',[-.771,1.197,3.806],[0,1.079,.561],50);finish(.731,.876);run(-.691,1.348,0,'gasp',{L:raise(.421,-1.671)});
F(1,'The ribbon flees',[-.398,3.866,5.946],[0,.876,.927],61);finish(.357,2.725);run(-1.632,1.94,0,'focus');citizen('coach',.785,-2.856,.019,{y:Y+.022,walk:[1.921,0,1,5],face:'gasp'});
F(1.47,'Sprint',[-.441,1.511,4.146],[0,1.082,-.161],46);run(-1.097,2.397,0,'focus');
F(1.71,'Red shoes',[1.416,.369,2.038],[1.221,.286,.076],50);finish(-.907,1.812);
F(2,'Faster still',[-.041,4.874,5.545],[0,.986,.034],57);run(-2.839,2.303);finish(-.367,3.126);
third(2.46,'I stop');run(-.516,.753,0,[[0,'focus'],[.414,'gasp']],{walk:[.753,.032,.443,2],T:recoil,H:nod,R:raise(.447,-.653)});
F(3,'Matching skid',[.221,1.631,4.714],[0,.963,.885],56);finish(.339,.573,0,.375);run(-.521,0,0,'worry',{H:down,T:recoil});scatter(.264,.929,[1.146,Y+.123,1.069],7,'dust',.369,.884,Y+.029);
third(3.416,'An idea');joe(0,0,0,{y:Y+.022,face:[[0,'worry'],[.226,'gasp'],[.589,'grin']],H:gaze(-1),contact(a,k,u){k.yaw=-PI*fade(u,.432,.912)}});
F(3.752,'The other way',[.664,1.713,-4.599],[0,1.129,.216],53);run(1.451,2.446,PI,'grin');
F(4,'Turn around',[.039,2.186,-5.912],[0,.819,.694],51);run(.447,1.83,PI,'grin');finish(2.918,-2.978,PI);
F(4.412,'Here it comes',[.007,1.471,-5.312],[0,1.042,.37],53);run(.527,2.311,PI,'gasp',{H:gaze(1)});finish(2.357,-2.72,PI);
F(4.762,'The starting stripe',[.006,4.914,-5.224],[0,.441,.268],55);run(.969,2.429,PI,'grin',{jump:[[.237,.586,.259]]});finish(2.282,-2.42,PI);start();
F(5,'Across the line',[.388,1.073,-5.447],[0,.841,-.133],56);run(-1.46,1.168,PI,'laugh');finish(-.142,-1.718,PI);start();
F(5.453,'Backward victory',[.372,1.524,-4.254],[0,1.033,.044],47);run(.247,.516,PI,'laugh',{L:raise(.279,-2.794),R:raise(.32,-2.742),jump:[[.217,.807,.433]]});burst([0,Y+1.469,-.449],10,.208,.551,1.735);
F(6,'Behind me?',[-.371,1.564,-2.686],[0,1.386,.001],47);joe(0,0,PI,{y:Y+.022,H:gaze(-1),face:[[0,'grin'],[.34,'gasp']],T:[[0,.041,0,0],[1,.1,-.811,0]]});
function prize(drop=false,walk=0){
 let a=run(.121,walk,PI,'grin',{H:gaze(1),T:walk?[.165,0,0]:recoil});
 socket(a,'medal','torso',[0,-.068,-.246],1,[0,PI,0],drop?[[0,[0,.989,-.341],[.615,PI,0],1],[.538,[0,-.093,-.248],[0,PI,.209],1],[.694,[0,-.029,-.281],[0,PI,-.121],1],[1,[0,-.068,-.246],[0,PI,.035],1]]:[])
}
F(6.453,'A medal drops',[-.167,1.565,2.614],[0,1.337,.12],46);prize(true);
F(7,'Number one',[.043,1.188,1.507],[0,1.111,.33],51);prize();burst([0,Y+1.038,.427],7,.222,.618,.731);
F(7.438,'One more race',[.23,2.766,5.629],[0,1.126,0],54);finish(-.839,1.918);prize(.0,1.87);
third(8,'Your turn');joe(0,0,0,{y:Y+.022,face:[[0,'happy'],[.37,'gasp'],[.793,'laugh']],H:gaze(1),L:raise(.617,-1.792)});finish(-2.531,.497);
done()
