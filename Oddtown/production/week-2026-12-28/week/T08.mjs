import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
init(8);

snow();const step=(x,y,d)=>[bx(x,y-.098,d,.138,.098,.019,orange),bx(x,y+.041,d,.166,.113,.019,orange),bl(x,y+.091,d,.161,.114,.019,orange),bx(x,y+.059,d+.012,.156,.012,.005,cream)];a('foot',step(0,0,0));
a('ball',[bl(0,0,0,.242,.242,.242,white)]);
a('buggy',[...[-1,1].flatMap(s=>[-1,1].map(t=>cy(.346*s,.124,.24*t,.128,.075,navy,[0,0,half]))),bx(0,.35,0,.665,.315,.739,red),bl(0,.468,-.164,.689,.642,.573,orange),bx(0,.726,-.454,.581,.073,.09,brown),bx(0,.57,-.416,.088,.355,.094,brown),bl(0,.542,.178,.288,.288,.311,cream)]);
const photo=await loadImage('winter/stills/02550.jpg');
const banner=()=>[bx(0,1.398,0,1.471,2.803,.045,ice),panel(0,1.4,-.033,1.41,2.765,image(420,780,(c,w,h)=>{c.fillStyle=gold;c.fillRect(0,0,w,h);c.drawImage(photo,56,330,206,330,18,22,384,619);ink(c,'MAYOR',210,698,389,119,navy)}),[0,pi,0]),...[-1,1].map(s=>bx(s*.72,1.394,0,.034,2.81,.075,blue))];a('banner',banner());a('printed',[...banner(),...Array.from({length:6},(_,i)=>step(i%2?.167:-.167,.26+i*.45,.047)).flat()]);
const wall=(show=6,sway=false)=>{
p(sway?'printed':'banner',[.085,.051,-.4],1,z,sway?[[.27,[.085,.053,-.4],z],[.5,[.085,.058,-.4],[.21,.22,.038]],[.77,[.085,.061,-.4],[-.023,-.1,.02]],[1,[.085,.051,-.4],z]]:[]);
for(let i=0;i<(sway?4:10);i++){let pos=[.082+(i%2?.167:-.167),i<4?.071:.27+(i-4)*.45,i<4?1.164-i*.431:-.341],rot=i<4?[-half,0,0]:z;show===6?p('foot',pos,1,rot):pop('foot',pos,1,.065+i*.082,1,rot)}
};
c(.49,T,C(0,1.141,5.179,.102,.211,.142));wall(0);
c(1,T,mid(0,1.299,5.479,.398,.19,.41));wall();j(-.734,.982,2.83,{H:g(),R:o,L:left});
c(1.44,T,C(.051,1.22,3.998,.106,.031));wall();c(1.725,T,C(.01,.372,1.577,.202,.21));j(0,0,0,{walk:[.288,.2,.92]});reveal(2,T,J,null,'worry','shock',{H:[-.412,.19,.039]});

c(2.43,T,mid(.023,1.116,5.44,.295,.227,.429));wall(6,true);j(-.51,1.34,pi,{R:r(.292,-2.163),L:left,H:g()});fly('ball',[-.061,1.471,.989],[.043,.419,-.27],1,.311,0,.187,.555);
c(2.69,T,C(.071,1.433,4.863,.54,.139));wall(6,true);
c(3,S,C(0,.375,1.967,.371,.177));p('buggy',[0,.006,0],1,z,[[.28,[.084,.027,.071]],[.68,[-.06,.005,0]],[1,[.04,.028,.068]]]);p('snow',[.289,-.109,.209],.669);
c(3.465,T,mid());p('buggy',[0,0,.73]);p('snow',[0,-.093,1.04],.78);j(0,0,0,{R:l,L:l,H:look,face:'worry',T:recoil});
c(4,T,C(0,1.274,4.517,.108,.138));p('banner',[0,.125,0],1,z,[[.61,[0,.125,0],[0,pi,0]],[1,[0,.122,0],[0,pi+.176,0]]]);
c(4.33,T,mid(.04,.965,6.167,.43,.358,.467));p('banner',[0,.061,-.681],1,z,[[1,[0,.059,-.681],[half,0,0]]]);j(-.98,.24,1.462,{L:r(.311,-1.82),H:g(),R:o});
const road=(t,d)=>{c(t,T,C(.011,.818,d,.48,.532,.708));p('banner',[0,.078,-.681],1,[half,0,0]);j(.032,-.635,0,{y:.126,walk:[1.908,0,1,6],H:look,L:l,R:l,strength:0});p('buggy',[0,.113,.36],1,z,[[1,[0,.113,2.282]]])};
road(5,5.42);road(5.615,3.771);
c(6,T,C(0,.22,3.72,0,1.477,.712));p('banner',[0,.072,-.681],1,[half,0,0]);a('trail',[bx(-.344,0,0,.064,.011,2.42,brown),bx(.342,0,0,.064,.011,2.42,brown)]);p('trail',[0,.121,-1.31],1,z,[[1,[0,.125,.676]]]);p('buggy',[0,.132,.124],1,z,[[1,[0,.132,2.24]]]);done();
