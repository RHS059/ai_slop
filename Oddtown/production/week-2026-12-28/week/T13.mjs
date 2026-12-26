import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(13);

a('cart',[bx(0,.343,0,.824,.382,1.036,red),bx(0,.53,0,.84,.066,1.09,gold),bx(.053,.736,-.028,.581,.377,.647,wood),bx(.053,.936,-.028,.081,.027,.647,cream),...[-1,1].flatMap(s=>[-1,1].map(t=>cy(.412*s,.16,.337*t,.154,.086,navy,[0,0,half])))]);
a('box',[bx(0,0,0,.532,.341,.45,wood),bx(0,0,.009,.117,.356,.451,gold)]);
a('bush',[...Array.from({length:8},(_,i)=>bl(.41*Math.sin(i),.356+.256*Math.cos(i*1.86),.26*Math.cos(i),.783,.812,.725,i%2?green:'#55b748'))]);
label('rule','NO LEFT TURNS',1.713,.452,red,white);
a('map',[panel(0,0,0,1.218,.867,image(640,485,(g,w,h)=>{g.fillStyle=cream;g.fillRect(0,0,w,h);ink(g,'ODDTOWN SHORTCUTS',320,58,554,75,navy);for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.fillStyle=[green,blue,orange,navy][(i+j*5)%4];g.fillRect(41+i*149,115+j*110,107,72)}g.strokeStyle=red;g.lineWidth=17;g.beginPath();g.moveTo(314,372);for(let p of [[314,206],[163,206],[163,313],[265,313]])g.lineTo(...p);g.stroke();ink(g,'X',271,317,48,74,red)}))]);
a('dot',[cy(0,0,0,.067,.061,gold)]);
a('block',[bx(0,.491,0,1.933,.977,1.754,cream),bx(0,1.019,0,2.098,.146,1.924,red),bx(.56,1.173,.355,.248,.312,.241,brown)]);
const cart=(t,where,sign=1)=>{c(t,where,mid(.021,.979,5.879,.021,.18));p('cart',[-2*sign,0,.871],1,[0,sign*half,0],[[1,[2*sign,0,.873]]]);j(.209,-.426,.034,{H:g(sign),R:o,face:q()})};
c(.459,H,mid(0,1.415,5.724));p('rule',[0,2.28,-.466]);j(0,0,0,{face:q(),H:g(-1),R:o,T:recoil});

const spin=(t,d,y)=>{c(t,H,C(.036,y,d,.146,.177));j(0,0,0,{jump:[[.219,.619,.246]],L:left,R:right,H:g(),face:'gasp',contact:(a,k,u)=>k.yaw=.294-.304*fade(u,.063,.227)-1.485*fade(u,.243,.594)})};spin(1,1.973,.447);spin(1.427,4.273,1.013);
c(2,H,mid(.029,1.042,4.811,.29));p('bush',[.347,0,-.546]);j(.226,1.077,0,{walk:[-1.346],R:right,L:left,face:'shock',H:g(-1)});
cart(2.358,T);cart(2.67,B,-1);cart(3,M);
c(3.434,H,mid(0,1.038,5.627,.09,.365));j(.815,0,-.874,{R:o,H:g(),face:'gasp'});p('cart',[-.81,0,1.287],1,[0,pi,0],[[.844,[-.81,0,-.351]]]);
const path=[[-1.5,0,2.58],[-1.5,0,-.326],[1.5,0,-.326],[1.5,0,2.58],[0,0,2.58]];
c(4,T,C(0,.123,10.93,0,1.472,1.036));p('block',[0,0,1.106]);p('cart',path[0],.831,[0,pi,0],path.slice(1).flatMap((pos,i)=>[[i*.245,path[i],[0,pi-i*half,0]],[i*.245+.216,pos,[0,pi-i*half,0]]]));
for(let i=0;i<4;i++){c(4+(i+1)*.25,T,C(0,.123,10.93,0,1.472,1.036));p('block',[0,0,1.106]);j(path[i][0],path[i][2],pi-i*half,{scale:.76,walk:[i===3?1.5:i%2?3:2.906,0,1,8]});
for(let q=0;q<=i;q++)for(let k=0;k<6;k++)p('dot',mix(path[q],path[q+1],k/6).map((v,l)=>l===1?.067:v))}
c(5.389,H,mid());pair(R,'happy','grin',{L:h},{R:h});p('box',[.362,1.26,.728],1,z,[[.642,[-.106,1.224,.719]]]);reveal(5.666,H,J,'box','happy','worry');
c(6,H,C(-.024,1.127,4.331));p('map',[-.083,1.243,.821],.09,z,[[.315,[-.031,1.066,.783],z,.924],[1,[0,1.011,.787],[0,.027,.044],.946]]);j(0,0,0,{L:h,R:h,H:look,face:q()});done();
