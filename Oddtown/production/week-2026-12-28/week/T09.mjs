import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
init(9);

borrow('chair',3);borrow('post',4);label('stand','NO STANDING',1.858,.54,red,white);label('take','TAKE A SEAT',1.79,.517,green,white);label('move','KEEP MOVING',1.844,.54,blue);
a('hammer',[bx(0,0,0,.062,.564,.057,wood),bx(0,.24,0,.321,.14,.12,gray),bx(-.156,.24,0,.06,.18,.156,navy)]);
const board=(what,reveal=false)=>{p('post',[0,0,-.731],1.34);if(reveal)p(what,[0,2.236,-.268],1,[0,-half,0],[[.34,[0,2.236,-.268],z]]);else p(what,[0,2.236,-.268])}
const crowd=(sit=true,n=3)=>{for(let i=0;i<n;i++)av([J,F,R][i],(i-1)*.983,.19*(1-i),q('happy','shock',.396),{scale:.75,seat:sit?1.099:[[0,0],[.33,0],[.5,1.079],[.62,.99],[.86,1.064]],H:g(1),R:right,L:left})};
c(.416,T,C(0,1.652,4.818));board('stand',true);m(-.026,.041,.059,{R:o,L:r(.31,-2.28),face:'smug'});
c(1,T,mid(0,1.177,6.862,.114,.2));board('stand');crowd(false);
c(1.49,T,C(-.591,.948,3.622,.203));crowd();
c(2,M,C(.04,.312,2.442,-.42,.031));m(.012,-.066,0,{walk:[.181,.26,.62],face:'deny'});
c(2.47,M,mid(0,1.271,5.604));board('take',true);for(let i of [-1,0,1])p('chair',[i*.875,0,.491]);
c(3,T,mid(.028,.934,4.971));for(let i of [-1,1]){
av(i<0?J:F,i*.599,0,'grin',{seat:.71,scale:.898,R:h,L:h});
p('chair',[i*.6,0,.869],.89,z,[[.311,[i*.6,0,.789]],[.729,[i*.6,.342,.481],[.061,.1,.082]]])}

const roll=(t,n,az=0)=>{c(t,T,mid(.052,.936,6.471,az,.369,.593));for(let i=0;i<n;i++){let x=(i-(n-1)*.5)*1.093,start=(i%2)*.44-.567;p('chair',[x,0,start],.837,z,[[1,[x,0,start+2.291]]]);av([F,J,R][i],x,.015,'grin',{...balance,z:start,y:.135,scale:.746,ride:[[0,0,0,0],[1,0,0,2.291]]})}};
roll(3.42,2,.577);
c(4,M,mid(-.04,1.132,5.725));m(0,.026,0,{H:look,L:left,R:o,face:q('stern','deny')});for(let i of [-1,0,1])p('chair',[.847*i,0,.844],1,[0,i*.153,0],[[.511,[.784*i,0,.44],[0,i*.26,0]]]);
reveal(4.39,M,Y,'hammer','stern','grin',{R:sweeps(3,-1,1.68,.288)},.901);
c(4.681,T,mid());board('move',true);grip(m(-.56,.161,.62,{R:sweeps(2,-1,1.88,.338),H:g(),face:'focus'}),'hammer',1.05,[0,-.058,.061]);
c(5,T,C(0,1.93,4.181,.07));board('move');crowd();
c(5.348,T,C(0,1.492,3.7));m(0,0,0,{face:q('smug','gasp'),R:r(),L:left,T:recoil});
roll(5.732,3);
c(6,T,mid(0,1.18,5.628));board('move');m(0,0,0,{H:g(),T:recoil,face:q('worry','defeated'),L:left,R:right});done();
