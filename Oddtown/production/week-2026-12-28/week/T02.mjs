import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
init(2);

for(let i of [0,1,2,8,9,10])label('n'+i,''+i,.31,.23,i===10?red:navy,white);
a('coin',[disc(0,0,0,.165,.052,gold),ring(0,0,.027,.139,.013,wood),bx(0,0,.031,.039,.166,.018,wood),bx(-.025,.06,.031,.06,.034,.018,wood,[0,0,.3])]);
a('box',[bx(0,.05,0,1.09,.1,1.87,red),...[-1,1].flatMap(s=>[bx(s*.58,.158,0,.07,.31,1.97,red),bx(0,.16,s*.947,1.16,.29,.077,red),bx(s*.615,.16,0,.012,.285,.28,gold)]),bx(0,.155,.996,.26,.29,.025,gold)]);
a('lane',[bx(0,.28,0,2.05,.11,4.5,ice,[.125,0,0]),...[-1,1].map(s=>bx(s*.99,.34,0,.075,.19,4.5,red,[.125,0,0]))]);
a('till',[bx(0,.49,0,.78,.98,.53,wood),bx(0,1,0,.91,.13,.62,gold),bx(0,1.12,0,.65,.14,.46,black)]);
a('sandwich',[...[-1,1].map(s=>cy(0,s*.074,0,.175,.074,'#f5bb52',z,.179,4)),cy(0,0,0,.215,.07,green,z,.205,4),cy(0,.035,0,.193,.031,red,z,.19,4)]);
const meter=(b,n,m,t)=>{const add=(i,k,keys=[])=>socket(b,'n'+i,'thigh.R',[.176,-.51,.174],k,z,keys);if(m===undefined)add(n,1);else{const e=s=>[s,undefined,undefined,1],d=s=>[s,undefined,undefined,tiny];add(n,1,[e(t),d(t+.002)]);add(m,tiny,[d(t),e(t+.002)])}return b}
const boots=(t,who=J,n=9,k=10)=>{c(t,T,C(-.13,.48,1.51,.14,.16));meter(av(who,0,0,'happy',{walk:[.43,.07,.76],z:-.31}),n,k,.52)};
boots(.3);
c(.68,T,mid(0,1.35,6.1));meter(j(-.69,0,.24,{face:q(),T:recoil,R:o}),10);m(.92,-.33,-.34,{face:'smug',R:r(),H:g(-1)});p('till',[.91,0,.34]);fly('coin',[-.69,.63,.38],[.85,1.09,.39],1,.91,7,.23,.76);
c(1,M,mid(0,1.27,5.42,.46,.34));p('lane',[0,0,.31]);j(0,-.04,0,{face:'worry',H:look,R:o,y:.369});

c(1.31,T,mid());pair(Y,'worry','smug',{H:look},{R:r(.35,-.85),H:look});boots(1.62,J,10,0);reveal(2,H,J,'coin','neutral','worry');
c(2.48,T,mid(0,1.12,4.35,.61,.12));meter(j(-.32,-.24,.51,{walk:[1.08,.08,.94,2],R:r(.37,-1.95),L:left,face:'focus',H:look}),1,2,.6);
c(2.75,H,C(0,1.08,3.24,0,.19,.32));meter(j(-.02,0,.1,{R:right,H:look,face:'worry',T:recoil}),2);
c(3,H,C(0,1.45,6.83,.08,.1,-.4));j(.3,2,pi,{R:o,face:'shock',H:g()});
c(3.39,T,mid());f(.48,-.78,-.22,{face:q(),R:r(.5,-.21),L:left,T:recoil});p('box',[.1,1,.12],.77,[.21,0,.1],[[.38,[.1,.23,.33],[.11,0,-.17]],[.5,[.1,.13,.53],z],[.64,[.1,0,.7],z],[1,[.1,0,1.52],z]]);
c(3.69,T,mid(0,.88,5.5,.44,.33));p('lane',[0,0,1]);p('box',[0,.48,-.07],.83,[.125,0,0],[[1,[0,.135,2.6]]]);
reveal(4,T,J,null,'worry','grin',{H:g(),R:r(.71,-2.24)});
const sled=(t,az=0,friend=true)=>{c(t,T,mid(0,.86,5.52,az,.22,.84));p('lane',[0,0,1]);p('box',[0,.446,.15],.91,[.125,0,0],[[.25,[0,.446,.15]],[1,[0,.12,2.74]]]);
meter(j(0,-.09,0,{...balance,y:.48,ride:[[0,0,0,0],[.25,0,0,0],[1,0,-.326,2.59]]}),2);
if(friend)f(.05,-1.27,0,{R:r(.18),L:r(.18),H:look,face:'grin',y:.6,T:[[0,0,0,0],[.24,.26,0,0],[1,-.1,0,0]]})};
sled(4.38,.76);sled(4.64,-.1,false);c(5,T,mid(0,1,5));meter(m(0,-.85,0,{walk:[2.08,.06,1,5],face:'deny',L:o}),8,9,.81);
boots(5.26,Y);c(5.67,T,mid(0,1.1,5.72,-.18));p('till',[-.96,0,-.4]);m(.64,.12,-.34,{face:'shock',R:o,H:g(-1),T:recoil});fly('coin',[.64,.45,.42],[-.96,1.1,-.43],1,1.04,8,.04,.8);
c(6,H,C(0,1.42,3.54,.09));grip(j(.08,0,0,{face:q('happy','laugh'),H:look,R:[[0,-1.39,0,.32],[.51,-1.94,0,.52],[.8,-1.58,0,.29],[1,-1.51,0,.33]]}),'sandwich',1.35,[0,-.14,.044]);done();
