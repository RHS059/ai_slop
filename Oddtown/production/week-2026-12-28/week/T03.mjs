import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
init(3);

canteen();label('kitchen','KITCHEN',1.26,.39,green);
a('line',[ring(0,0,0,.263,.027,wood),ring(-.035,0,0,.245,.028,wood),bx(0,-.3,0,.033,.366,.042,wood,[0,0,.37])]);
a('door',[bx(0,1,0,1.42,2,.12,green),bx(0,.89,.06,1.12,1.39,.038,'#246657'),disc(.426,1.097,.099,.074,.074,gold)]);
const kitchen=(x=.535,z=-.832)=>{p('door',[x,0,z]);p('kitchen',[x,1.756,z+.085])}
const roll=(x=-1.01,pos=.421,dest=.45)=>p('chair',[x,0,pos],1,[0,.41,0],[[.3,[x+.2,0,pos+.136],[0,.14,0]],[.76,[dest,0,-.312],[0,0,0]],[.84,[dest,0,-.207]],[1,[dest,0,-.3]]]);
c(.48,S,mid(0,1.14,6.78,.09));kitchen();dinner(-1.83,-.31);roll();j(-.54,-.45,.85,{L:r(),face:q(),H:g()});
c(1,S,C(.2,.791,3.45,.23,.22,-.05));kitchen();roll(-.4,.77);
c(1.47,A,mid(0,1.39,7.23));group([K,F,R,Y],0,-.321,false,.757);dinner(.65,.25);dinner(-1.44,.25);j(.39,1.36,-1.9,{R:sweeps(3,-1,1.47,.145),H:g(-1),T:recoil});
c(2,A,mid(.06,1.36,5.6));pair(Y,'worry','smug',{L:point},{H:N,R:point});dinner(.82,.617);
c(2.45,S,mid());f(-.856,0,.48,{face:'grin',R:r()});j(.869,-.08,-.78,{R:l,L:l,T:recoil,H:look,face:'focus'});p('chair',[.648,0,.596],1,[0,-.2,0],[[.49,[0,0,.539],[0,.016,0]],[1,[-.091,0,.45]]]);

c(2.65,S,C(-.08,.27,1.71,.52,.18));p('chair',[.02,0,.021],1,[0,.151,0],[[.58,[.02,0,.021],[0,.151,0]],[1,[.536,0,-.571],[0,-.45,0]]]);
c(3,S,mid(.08,1.09,5));kitchen();roll();j(-.72,-.21,.4,{face:'gasp',R:right,L:left,H:g()});
reveal(3.55,S,J,'line','focus','gasp',{H:g()});c(4,S,C(.061,1.509,3.22,0,.11));j(.51,0,-.51,{face:'worry',L:r(.33,-2.57),H:g(-1),T:recoil});kitchen(-.54);
c(4.34,A,C(.1,.86,2.5,.21,.21,.415));p('tin',[.095,.027,.54]);p('soup',[.095,.671,.54]);cook(-.35,.026,.08,{R:l,L:sweeps(2,1,.8,.24),H:look});
c(5,A,mid(.08,1.22,4.26,.12));cook(-.11,.045,.15,{face:'sad',L:sweeps(3,1,1.41,.12),H:look});p('tin',[.432,.028,.552]);p('soup',[.429,.675,.553]);
c(5.35,A,mid(0,1,6.82));cook(.829,-.077,-.44,{H:g(-1),face:q('sad','happy')});j(-1.32,.36,half,{walk:[.53,0,.55],R:l,L:l,H:look});p('chair',[-.63,0,.408],1,[0,-.78,0],[[.55,[.19,0,.45]],[1,[.592,0,.31],[0,-.39,0]]]);
c(5.61,S,C(.127,1.275,4.73,.09));grip(j(.252,-.458,-.139,{face:'grin',walk:[.844],R:h,H:look,strength:0}),'soup',1,[0,-.13,.177]);
c(5.84,A,mid(.02,1.027,5.8));p('chair',[.77,0,-.066],1,[0,-.51,0]);p('tin',[-.75,0,-.089]);grip(cook(.75,0,-.51,{seat:1,y:.14,face:'grin',R:h,H:g(-1)}),'soup',.88,[0,-.1,.176]);grip(j(-.75,0,.58,{seat:1,y:.14,R:h,face:'happy',H:N}),'soup',.91,[0,-.11,.18]);
c(6,A,C(.15,.383,2.221,.49,.12));p('chair');cook(0,0,0,{seat:1,y:.13,face:'grin',H:N});done();
