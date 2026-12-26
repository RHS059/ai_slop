import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(21);
borrow('missing',1);borrow('found',1);borrow('tap',1);
const honey='#fff5a6';for(let name of ['warm','cold'])a(name,[cy(0,.146,0,.063,.113,navy),bl(0,.013,0,.224,.297,.227,name==='warm'?gold:gray),bl(-.021,.041,.083,.132,.217,.092,name==='warm'?honey:navy),...(name==='warm'?Array.from({length:7},(_,i)=>{let t=(i-3)*.637;return bx(.26*Math.sin(t),-.26*Math.cos(t),0,.021,.096,.023,honey,[0,0,t])}):[])]);
a('cable',[bx(0,0,0,3.77,.036,.04,green)]);
a('torch',[disc(0,0,.036,.083,.486,navy),cy(0,0,.31,.149,.148,orange,up,.082),disc(0,0,.389,.126,.032,cream),disc(0,0,.41,.099,.014,honey)]);
a('pool',[bl(0,0,0,.904,.013,1.868,'#f5d678'),bl(0,.006,0,.772,.009,1.63,'#fff6bc')]);
a('snow',[bx(0,-.05,0,8,.116,6,ice)]);
let sky=[[0,-.116,0,0],[.389,-.649,.209,0],[.792,-.435,-.158,0],[1,-.523,.031,0]];
function light(decay=false,off=false){p('cable',[0,2.436,-.268]);for(let i=-3;i<=3;i++){let pos=[i*.532,2.233,-.268];if(decay&&i||off&&!i)swap('warm','cold',pos,1,off?.539:.722-.14*Math.abs(i)+i*.043);else p(i?'cold':'warm',pos)}}
const night=(end,cam,st=H)=>c(end,st,cam,'',20);
night(.628,C(0,2.335,6.23,0,-.166));light(true);j(0,0,0,{H:sky,face:'happy',L:o});
night(1,C(0,2.231,2.383,.118,-.096));light();pop('tap',[0,2.236,-.237],1.169,.517,.65);

night(1.353,mid(0,1.233,6.451));pair(K,'grin','happy',{L:o,H:N},{R:h,H:sky});light();
night(1.618,mid(0,1.276,6.599));pair(Y,'happy','smug',{L:o},{R:o,L:r(.236,-1.974)});light();
night(1.852,C(0,1.364,3.962));m(0,.031,0,{L:lift,R:o,H:N,face:'smug'});
night(2,C(0,2.266,2.08,-.075,-.2));light();pop('tap',[0,2.217,-.237],1.215,.326,.74);
night(2.449,C(0,1.55,5.736,.063,.109,.321));light();p('snow',[0,0,1.15]);j(.018,1.613,pi,{H:sky,walk:[1.042]});p('pool',[0,.025,.754],1.443);
night(3,C(0,.302,3.152,.219,.564,.983));p('snow',[0,0,1.15]);p('pool',[0,.025,.841],1.371);j(.02,2.21,pi,{walk:[1.683,.017,.863]});
night(3.358,C(-.143,1.314,4.618,-.091,.088,.174));hand(j(.232,0,0,{R:h,H:g(-1),face:q('worry','gasp')}),'found',.696,[-.147,-.186,.04],[1.62,0,-.132]);
night(3.689,C(0,1.363,2.671,0,.031,.196));p('found',[0,1.383,.696],1,z,[[.731,[.028,1.385,.725],[0,0,-.053]]]);
night(4,C(-.266,1.272,.905,0,.021,.696));p('found',[0,1.383,.696],1,z,[[1,[.009,1.361,.688],[0,0,-.021]]]);
night(4.225,C(0,1.219,2.26,.163,.121,.173));f(.099,0,.054,{H:g(-1),R:r(.386,-.876),face:'happy'});
night(4.656,C(0,1.343,6.564,.059,.122,.131));light();pair(F,'grin','happy',{L:r(.401,-1.546),H:N},{R:r(.561,-1.489),H:g(-1)});
night(4.868,C(-.138,1.255,4.249,.18,.091));j(0,0,.268,{face:'grin',R:o,H:sky});light();
night(5,C(0,2.249,3.107,-.063,.052));light(false,true);
function torch(who,x,t,walk=0){let b=av(who,x,0,'grin',{walk:walk?[walk,.007,.977]:null,R:[-1.257,0,0],strength:0,H:g(x>0?-1:1)});grip(b,'torch',.917,off,[1.47,0,0]);let pos=[x-.199-Math.sign(x)*.378,.027,1.692];p('pool',pos,.001,[0,-Math.sign(x)*.26,0],[[t,pos,undefined,.001],[t+.041,pos,undefined,1],[1,[x-.233-Math.sign(x)*.345,.027,1.692+walk],[0,-Math.sign(x)*.281,0],1]])}
night(5.535,mid(-.132,.881,7.182,-.112,.383,.742));p('snow',[0,0,1.691]);torch(F,.706,.093);torch(J,-.702,.596);
night(5.803,C(-.119,.686,6.924,.061,1.16,1.271),T);p('snow',[0,0,1.546]);torch(F,.694,.001,.865);torch(J,-.692,.001,.989);
night(6,C(-.072,.698,7.38,.031,.318,.75),T);p('snow',[0,0,1.944]);torch(F,.694,.001,3.76);torch(J,-.692,.001,3.544);
done()
