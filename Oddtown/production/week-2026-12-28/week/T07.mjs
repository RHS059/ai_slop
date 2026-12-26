import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {grandma} from "./kit.mjs";init(7);grandma();

const light='#ffdf73';
a('sun',[cy(0,.006,0,.663,.015,'#f9b644'),cy(0,.017,0,.578,.012,light),cy(0,.025,0,.453,.009,'#fff0a2')]);
for(let n=0;n<2;n++)a('watch'+n,[bx(0,0,0,.432,.259,.133,navy),disc(0,0,.089,.207,.098,gold),disc(0,0,.143,.184,.059,n?light:gray),...Array.from({length:12},(_,i)=>{let t=i*pi/6;return bx(.155*Math.sin(t),.155*Math.cos(t),.176,.012,.032,.02,navy,[0,0,-t])}),bx(0,.051,.173,.021,.107,.025,black),bx(n?.049:-.05,0,.179,.117,.018,.026,red)]);
const dial=(t,w=W)=>{c(t,T,C(-.212,1.258,2.326,-.172,.224,.526),'One minute',18.6);let who=av(w,.231,0,q('happy','worry'),{R:h,H:look,L:o});let or=[0,-.15,.042];
for(let n of [1,0])hand(who,'watch'+n,1,or,[half,0,.04],-1,[[0,or,up,n?1:tiny],[.49,or,[half,0,-.14],n?1:tiny],[.52,or,up,n?tiny:1]])};
dial(.456);
const cross=(t,w,k=1)=>{c(t,T,mid(.1,.995,5.334,.201,.262),'Crossing',19);const who=av(W,.689,-.654,'happy',{R:h,H:look});grip(who,'watch1',.59);av(w,-.346,-.321,'grin',{scale:.654,walk:[1.428,.179,.967],L:r(.35,-1.81),R:right,H:g()});pop('sun',[-.61,.018,.356],k,.269);pop('sun',[-.91,.018,1.387],k,.59)};
cross(1,F);cross(1.42,K,.943);dial(1.702);cross(2,R);
c(2.46,H,mid(0,1.21,5.338),'After dark',20);group([K,R],0,-.33,false,.742);j(.07,1,2.682,{H:g(),R:o,face:'worry'});
c(3,T,C(.212,1.34,3.921,-.19),'Left behind',21);j(.14,.106,.37,{H:g(-1),face:q('happy','worry'),R:r(.57,-.516)});
c(3.5,T,mid(0,1.03,5.707),'Long walk',22);av(W,0,.12,'sad',{z:-.676,walk:[1.227],H:look});
dial(4,J);

c(4.32,H,mid(0,1.04,5.377),'Take mine',20);pair(W,'focus','grin',{R:o,L:h},{H:N});pop('sun',[.562,.017,.095],1.07);
dial(4.69,F);cross(5,K);c(5.41,T,mid(.082,1.033,6.3,-.19,.32,.19),'Lights',20);for(let i=0;i<4;i++)pop('sun',[.42*Math.sin(i*1.5),.028,-1.14+i*1.08],1,.183*i+.017);av(W,.22,.052,'happy',{z:-.873,walk:[1.982],R:r(.47,-1.25)});
c(5.72,H,mid(.09,.895,7.89,0,.918,.23),'Escort',20);group([F,K,J,R],0,.523,true,.67);av(W,0,pi,'happy',{z:-.712,H:N});for(let i=0;i<4;i++)pop('sun',[-1.48+i,.012,.517],.925,i*.127+.05);
c(6,H,C(0,1.247,4.82,.122,.125),'Home',19);av(W,.055,.19,q('happy','grin'),{L:lift,H:N});p('sun',[0,.023,.104],1.283);done();
