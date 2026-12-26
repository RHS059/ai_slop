import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(19);
const tints=[green,orange,cyan,blue,red]
for(let i=1;i<=5;i++){let col=tints[i-1];
a('mat'+i,[bx(0,0,0,1.103,.034,.688,col),...[-1,1].map(s=>bx(.395*s,0,0,.102,.04,.686,cream)),...sign(i+'',.398,.473,cream,navy).map(([q,x,y,z,f,_,img])=>[q,x,z+.027,-y,f,[-half,0,0],img])]);
a('house'+i,[bx(0,.586,0,1.587,1.176,1.137,col),...[-1,1].map(s=>bx(.445*s,1.34,0,1.052,.114,1.27,ice,[0,0,-s*.479])),cy(0,1.343,0,0,.535,col,z,1.188,4),bx(-.416,.415,.58,.482,.811,.074,brown),disc(-.264,.402,.627,.037,.043,gold),bx(.346,.667,.585,.641,.642,.091,cream),bx(.346,.667,.643,.546,.551,.064,cyan),bx(.346,.667,.674,.035,.558,.025,white),bx(.348,.667,.675,.553,.033,.024,white),...sign(i+'',.407,.212,cream,navy).map(([q,x,y,z,...f])=>[q,x-.42,y+.959,z+.592,...f])]);}
a('smoke',[bl(0,0,0,.143,.153,.18,cream),bl(.087,.112,0,.209,.178,.173,ice)]);
a('stack',[bx(0,.324,0,.302,.683,.348,blue),bx(0,.641,0,.372,.112,.403,white)]);
a('bell',[bx(0,0,0,.238,.352,.061,navy),disc(0,0,.046,.074,.061,gold)]);
a('toast',[bx(0,0,0,.435,.366,.076,wood),bx(0,.018,.037,.381,.325,.039,cream),...[-1,1].map(s=>bx(.053*s,-.029*s,.081,.191,.156,s>0?.081:.047,gold,[0,0,.195*s]))]);
a('tracks',[-1,-.55,.55,1].map(s=>bx(.513*s,.025,.913,.052,.019,4.581,ice,[0,0,0])));
for(let i=4;i<=5;i++){const col=tints[i-1];a('frame'+i,[-1,1].flatMap(s=>[bx(s*.851,.016,0,.125,1.679,.134,col),bx(0,.778*s,0,1.754,.132,.134,col)]))}
const slide=(i,x,wait=.116,sc=1)=>{let s=(i%2?-1:1);p('mat'+i,[x+s*2.6,.037,1.013],sc,z,[[wait+.356,[x,.037,1.013]]]);p('house'+i,[x+s*3.192,0,-.165],sc,z,[[wait+.067,[x+s*3.073,0,-.165]],[wait+.652,[x,0,-.165]]])};
c(.589,T,C(0,.784,7.988,.094,.423,.347));for(let i=1;i<=3;i++)slide(i,(i-2)*1.162,.059*i,.662);
c(1,T,C(0,.874,5.116,.18,.437,.516));j(0,0,0,{R:right,L:left,H:look,face:q('happy','worry')});p('mat4',[0,.037,1.046]);
c(1.473,T,C(0,.15,3.505,0,1.147,1.046));p('mat4',[0,.037,1.046]);j(0,-.484,0,{walk:[.689],face:'focus'});
function smoke(x,y,z){for(let i=0;i<4;i++)fly('smoke',[x,y,z],[x+.738,y+1.681,z],.743+.151*i,.09,2,.218*i,.218*i+.344)}
c(2,T,C(0,1.468,3.784));j(-.106,0,.271,{H:g(),face:q('sad','focus')});smoke(-.327,.53,.441);
borrow('tap',1);
c(2.423,T,C(0,.616,6.44,.218,.76,1.064));p('tracks');p('house5',[0,0,-.329],1.221);j(-.117,2.688,pi,{walk:[1.42]});
c(2.718,T,C(-.356,1.396,4.474,.513,.204,.62));p('house5',[.05,0,-.56],2.12);p('bell',[-.145,1.271,.843]);j(-.764,1.477,pi,{R:r()});
c(3,T,C(-.179,1.331,2.352,0,.086,.729));p('house5',[.05,0,-.56],2.12);p('bell',[-.145,1.271,.843]);for(let i=0;i<2;i++)pop('tap',[-.145,1.273,.93],.672,.095+.467*i,.375+.467*i);
c(3.45,T,C(0,1.738,4.741,-.147,.217));p('house5',[0,0,0],1);p('stack',[.334,.47,0],1,z,[[.387,[.334,1.41,0]]]);smoke(.334,2.066,.022);
function nest(){p('frame4',[0,1.355,.363]);p('frame5',[0,1.355,.372],1.193);av(K,.009,0,'grin',{R:lift,H:N,scale:.824,y:.423,z:-.227})}
c(4,T,C(0,1.354,5.584));nest();c(4.359,T,C(.032,1.364,5.586,-.382,.087,.614));nest();grip(j(.358,1.286,pi,{R:h,H:g()}),'mat4',.811,[.396,-.176,.073],[0,0,0]);
c(5,T,mid(0,1.082,6.448,.54,.317,1.094));p('house5',[0,0,-.516],1.47);p('house4',[0,0,-.237],.887,z,[[.94,[0,0,.777],z,1.208]]);
grip(j(.073,1.362,pi,{R:h,walk:[-.99],strength:0,L:h}),'mat4',.802,[.368,-.197,.068],[0,0,0]);
c(5.377,T,C(0,.919,6.278,-.263,.216,.433));slide(4,0,.057,1.315);
c(5.73,H,mid(0,1.186,6.39));let [jj,kk]=pair(K,'grin','grin',{L:h},{R:h});grip(kk,'toast',1.129,[-.081,-.186,.12],[1.49,.23,0]);
reveal(6,H,J,'toast','gasp','grin',{H:g(-1)},1.128);done()
