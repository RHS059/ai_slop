import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(17);
canteen();tools();
a('tray',[bx(0,0,0,.531,.082,.456,brown),...[-1,1].map(s=>bx(.233*s,.064,0,.061,.139,.468,wood)),...[-1,0,1].flatMap(s=>[cy(.117*s,.145,0,.067,.203+.04*s,gold),cy(.117*s,.201,0,.069,.013,orange)])]);
for(let color of ['blue','cover']){let x=color==='blue'?blue:gold;a(color,[cy(0,.216,0,.082,.235,brown),cy(0,-.039,0,.185,.346,x,z,.292),ring(0,-.204,0,.282,.036,x,up),bl(0,-.235,0,.171,.138,.171,navy),...(color==='blue'?[cy(0,-.078,.258,.131,.092,white,z,.053),bx(.084,-.018,.259,.018,.129,.018,ice,[0,0,-.49])]:[])])}
a('paint',[bl(.044,0,0,.133,.132,.018,gold),bl(-.049,-.042,0,.075,.072,.029,gold),bl(-.056,.076,0,.061,.068,.02,gold)]);
a('spindle',[disc(0,0,0,.072,.286,gray),disc(0,0,.137,.037,.042,navy)]);
a('plier',[...[-1,1].flatMap(s=>[bx(.052*s,-.072,0,.056,.501,.067,gray,[0,0,.523*s]),bx(.131*s,-.205,0,.059,.269,.072,red,[0,0,.523*s])]),disc(0,.019,.036,.046,.051,black)]);
let center=[0,1.495,-.638];
function shake(n='cover',v=0,u=1){p(n,center,1,z,Array.from({length:17},(_,i)=>[v+i*(u-v)/16,center,[0,0,(i%2?1:-1)*(i==0||i===16?0:.195)]]))}
function counter(){p('table',[0,0,.534]);for(let x of [-.651,0,.651])p('tray',[x,.91,.561],1,z,[[.09,[x,.91,.656]],[.459,[x,.91,.849]]])}
function grasp(who=J,release=true){let g=release?[[0,-2.03,0,0],[.287,-2.031,0,0],[.626,-.3,0,0],[1,-.45,0,0]]:r(.479,-2.05);av(who,-.551,pi,'focus',{z:-.093,R:g})}

c(.441,B,C(0,1.487,2.847,0,.052,-.551));p('dial',center,.75);p('pointer',[0,1.495,-.53],1,[0,0,.682],[[.639,[0,1.495,-.53],z]]);
c(1,B,C(0,1.612,5.12,-.066,.13,-.751));shake();
c(1.432,B,C(0,1.462,4.712));m(0,.052,0,{R:o,L:l,face:'smug',H:N});counter();
c(1.681,B,C(0,1.214,4.588,.038,.565,.51));counter();
c(2.162,B,C(0,1.329,5.511,.03,.26,.395));counter();j(-.681,0,half,{walk:[1.33],face:'focus',H:[[0,0,-1,.499],[.548,.066,-.85,.659],[1,.03,-.822,.345]],T:[[0,0,-.344,0],[.51,.03,-.374,.296],[1,.04,-.411,.22]]});
c(2.632,B,C(-.204,1.487,4.012,.612,.172,-.452));grasp(R);shake('cover',.415);
c(3,B,C(0,1.516,2.396,.076,.101,-.537));shake();
c(3.374,B,C(-.197,1.499,3.52,.668,.18,-.312));grasp(J,false);shake('cover',0,.41);
c(3.616,B,C(-.212,1.497,2.712,.839,.135,-.38));grasp();p('cover',center);pop('blue',[0,1.497,-.61],.962,.607);
c(4,B,C(-.354,1.387,2.82,0,.068,.241));grip(j(.174,0,0,{R:h,H:g(-1),face:q('worry','gasp')}),'paint',1.129,[0,-.225,.005]);
c(4.264,B,C(-.19,1.551,2.975,.737,.169,-.341));av(J,-.526,pi,'focus',{z:-.095,R:sweeps(2,-1,2.023,.269,.029)});swap('cover','blue',center,1,.371);
c(4.493,B,C(.012,1.526,2.235,.04,.055,-.535));shake('blue');
const lunch=()=>{dinner(0,.553);p('blue',[0,.64,1.046],.851);for(let x of [-.78,.78])p('chair',[x,0,.347],.72)};
c(4.741,S,C(0,.759,2.972,.075,.064,.946));lunch();c(5,S,C(0,1.147,6.632,.098,.193,.48));lunch();m(-.578,-.126,.426,{R:r(),L:o,face:'smug'});av(J,.691,-.18,'worry',{R:o,H:look});
c(5.521,T,C(0,1.191,6.463,-.021,.126,.45));dinner(0,.589);hand(j(-.411,0,0,{L:h,face:'grin',H:N}),'blue',.789,[0,-.189,-.119],up,1,Array.from({length:9},(_,i)=>[i/8,[0,-.189,-.119],[half,(i%2?-1:1)*.28,0]]));f(.911,0,-.284,{face:'grin',L:r(),H:g(-1)});
c(5.809,B,C(-.21,1.486,3.571,.627,.133,-.387));p('spindle',center);let y=av(Y,-.59,pi,'stern',{R:sweeps(2,-1,1.69,.055,.026),z:-.065});grip(y,'plier',1,[0,-.199,.204],[1.863,0,0]);c(6,B,C(0,1.423,3.816));let e=m(0,0,0,{R:h,H:look,T:recoil,face:q('worry','gasp')});fly('plier',[-.536,1.441,.697],[-.317,.043,.829],1.192,.089,6,0,.554);done()
