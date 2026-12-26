import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
init(5);

a('stamp',[bx(0,0,0,.23,.242,.024,red),disc(0,0,.021,.062,.017,cream),ring(0,0,.027,.097,.006,gold)]);
a('mail',[bx(0,0,0,.634,.384,.026,cream),...[-1,1].map(s=>bx(.148*s,.082,.019,.36,.017,.014,wood,[0,0,.56*s])),disc(0,0,.029,.062,.019,red),bx(.25,.117,.022,.083,.106,.016,blue)]);
a('note',[bl(-.051,-.044,0,.152,.108,.071,gold),bx(.013,.066,0,.027,.229,.034,gold),bx(.062,.16,0,.121,.049,.028,gold,[0,0,-.231])]);
a('frame',[...[-1,1].map(s=>bx(.751*s,1.15,0,.107,2.27,.23,wood)),bx(0,.978,0,1.64,.123,.4,cream),bx(0,2.233,0,1.64,.122,.28,white),bx(0,.441,0,1.6,.881,.219,blue)]);
a('drift',[bl(0,.083,0,3.24,1.05,1.655,white),bl(.965,.211,0,1.365,1.531,1.11,ice)]);
a('drawer',[bx(0,.099,0,1,.072,.73,wood),...[-1,1].flatMap(s=>[bx(.491*s,.236,0,.049,.298,.697,brown),bx(0,.236,.334*s,1,.301,.047,wood)]),disc(0,.232,.38,.069,.034,gold)]);
const note=(x,y,t,n=1)=>{for(let i=0;i<n;i++)fly('note',[x,y,.515],[x+.48,y+.907,.586],.84,.065,.12,t+i*.16,t+.26+i*.16)};
const whistle=(time,who,az=0)=>{c(time,who===J?H:M,C(0,1.49,4.157,az,.029));p('frame',[0,0,.39]);av(who,0,0,q('happy','shock',.22),{R:r(),H:N});note(.254,1.58,.29,2)};
c(.44,H,C(.018,1.38,2.236,.1,.055,.198));p('mail',[0,1.29,.608]);fly('stamp',[.234,1.398,.65],[.27,1.91,.631],.631,.146,2.4,.18,.733);note(-.114,1.505,.45);
reveal(.74,H,J,'stamp','neutral','shock',{R:[-1.99,0,.23]},1.04);
whistle(1,W,.183);whistle(1.37,J,-.16);whistle(1.62,W,.217);
const both=(end,v=false)=>{c(end,T,mid(0,1.307,7.43));for(let s of [-1,1]){p('frame',[s*.86,0,.452]);av(s<0?J:W,s*.86,-s*.4,'happy',{H:g(-s),R:r(.47,-1.99)});if(v)note(s*.86+.16,1.57,.21,3)}p('drift',[0,0,1.11],.89)};
both(2);

c(2.37,H,C(.093,1.09,4.61));p('drift',[0,0,-.769],1.4);j(.09,.44,pi,{H:look,R:o,face:'shock'});
const send=(t,s=1)=>{c(t,T,mid(0,1.45,5.98));p('drift',[0,0,.72]);fly('mail',[-1.84*s,1.388,.11],[1.86*s,1.39,0],.926,.736,1.723*s,.02,.982,[0,-.71*s,.21*s])};
send(2.63);c(3,H,C(.015,1.463,3.26,.121));grip(j(.099,.006,.02,{R:[-1.91,0,.346],face:'shock',H:look}),'stamp',1.12);note(-.211,1.611,.466);
send(3.24,-1);whistle(3.49,J);send(3.74);whistle(4,W);reveal(4.28,H,J,'mail','grin','gasp');
c(4.593,H,C(.09,.764,2.324,.193,.651,.158));p('drawer',[0,.214,.048],1,z,[[.372,[0,.214,.74]],[.6,[0,.214,.61]],[.792,[0,.214,.74]]]);j(0,-.516,0,{R:l,L:l,H:look,T:recoil,face:'worry'});
c(5,M,C(.053,1.47,3.315,.092));p('frame',[0,0,.376]);av(W,0,0,'worry',{R:r(.32,-2.45),H:g(-1),T:recoil});
whistle(5.35,J);whistle(5.56,W);both(6,true);done();
