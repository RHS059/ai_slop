import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
init(10);

tools();borrow('door',3);borrow('chair',3);borrow('pencil',1);label('page','MAYORUARY',1.28,.481,cream,red);
a('bulb',[bl(0,0,0,.174,.174,.11,gold)]);a('rail',[bx(0,.946,0,2.46,.072,.081,gold),...[-1,0,1].map(s=>bx(s*1.123,.451,0,.065,.91,.065,wood))]);
a('phone',[bx(0,0,0,.328,.562,.074,navy),bx(0,0,.041,.28,.467,.017,black),...Array.from({length:11},(_,i)=>bx((i-5)*.022,0,.058,.016,.05+.187*Math.abs(Math.sin(i*2.99)),.02,cyan))]);
const clock=t=>{c(t,M,C(0,1.65,4.531,.02,.049));p('dial',[0,1.57,.144]);p('pointer',[0,1.57,.245],1,z,[[.874,undefined,[0,0,-2*pi]]]);p('pointer',[0,1.57,.278],.68,[0,0,-.261],[[.86,undefined,z]]);for(let i=1;i<13;i++)pop('bulb',[.798*Math.sin(i*pi/6),1.57+.798*Math.cos(i*pi/6),.251],1,i*.072)};
clock(.676);reveal(1,T,J,null,'happy','gasp',{H:[-.267,0,0],L:r(.327,-2.258)});
c(1.376,A,mid(.038,1.317,4.719));m(0,0,0,{H:look,face:'smug',L:o,R:sweeps(3)});p('page',[0,1.06,.716],.91);p('pencil',[.38,1.18,.826],.658,[0,0,.628],[[.626,[-.329,1.21,.812]]]);
c(1.68,M,mid());p('chair',[.81,0,.238]);j(-.791,.082,.57,{H:g(),L:o,face:q('neutral','worry')});
c(2,M,C(.47,.952,3.231,.441));p('chair',[.48,0,.22]);p('dial',[.45,2.01,-.516],.73);
reveal(2.387,T,J,'phone','worry','focus',{R:h,H:g(-1)});clock(2.66);
c(3,T,mid(.127,1.141,4.172));p('rail',[0,0,.687]);j(.27,0,.064,{H:look,R:sweeps(2,-1,1.16,.173),face:q('neutral','shock')});

borrow('tap',1);
c(3.345,T,C(-.227,1.01,2.073,.515,.194,.399));p('rail',[0,0,.666]);j(.221,0,0,{T:z,H:look,R:sweeps(2,-1,1.294,.328)});pop('tap',[-.284,1.052,.734],.811,.223,.42);pop('tap',[-.284,1.052,.734],.811,.748,.877);
c(3.589,T,mid(.07,1.092,4.071));p('rail',[0,0,.589]);pop('tap',[.654,1.062,.723],1,.534,.789);j(.043,0,.147,{face:q(),T:recoil,H:g()});
c(4,M,mid(0,1.159,5.334,.335,.236));p('rail',[0,0,.612]);j(-.77,.004,half,{walk:[1.51],face:'focus',H:g(-1),R:l});
c(4.37,H,C(0,1.237,4.864));p('door',[0,0,-.812]);p('broom',[0,.967,-.624],1,[0,0,half]);pop('tap',[.345,1.541,-.638],.632,.456,.714);
c(4.658,H,mid());p('door',[0,0,-.812]);p('broom',[0,.967,-.624],1,[0,0,half],[[.487,[-.029,1.345,-.235],[0,0,1.21]],[1,[-.16,.963,.292],z]]);j(-.427,.274,2.759,{R:r(),L:r(),T:recoil});
c(5,M,mid());pair(R,'gasp','worry',{L:h},{R:h,T:recoil,z:-.67,walk:[.965]});
c(5.47,M,C(0,1.321,4.291));grip(av(R,.173,.072,q('worry','laugh'),{R:sweeps(4,-1,1.587,.154),L:left}),'bell',1.41);
reveal(6,A,Y,'page','smug','defeated',{H:g(-1)},.646);done();
