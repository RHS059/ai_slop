import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(16);
tools();canteen();
a('room',[bx(0,.02,0,2.81,.05,1.65,cream),bx(0,.73,-.756,2.81,1.41,.1,cyan),bx(.89,.47,-.51,.83,.89,.611,white),bx(.89,.47,-.19,.68,.51,.045,navy),bx(.89,.49,-.16,.481,.32,.027,orange),...[-.19,0,.19].map(s=>disc(.89+s,.802,-.182,.053,.071,red)),bx(-.597,.488,-.52,1.36,.931,.52,red),bx(-.597,.961,-.51,1.41,.061,.53,white),...[-1.03,-.625,-.235].map(x=>disc(x,.761,-.229,.05,.075,gold)),disc(0,1.211,-.649,.14,.08,gold)]);
a('lid',[bx(.71,.026,0,1.413,.056,1.645,blue),bx(.694,.018,.027,1.341,.062,1.513,cyan)]);
a('fold',[bx(0,0,0,.467,.424,.087,blue),bx(0,0,.046,.394,.34,.025,cyan),bx(0,-.04,.064,.14,.141,.021,white),cy(0,.05,.07,0,.115,orange,z,.149,4)]);
a('pillow',[bl(0,0,0,.862,.551,.32,ice),...[-1,1].flatMap(x=>[-1,1].map(y=>bl(.329*x,.181*y,0,.205,.153,.139,white))),bx(0,0,0,.757,.493,.211,ice)]);
a('truck',[bx(0,1.14,-.316,2.32,1.941,1.053,blue),bx(0,.316,-.432,2.292,.162,1.45,navy),...[-1,1].map(s=>disc(s*.814,.213,.14,.22,.32,black))]);a('vanDoor',[bx(.553,.025,0,1.126,1.831,.082,white),bx(.548,-.13,0,1.124,.302,.102,orange),bx(.98,.021,0,.088,.387,.123,black)]);
a('wall',[bx(0,.824,0,.116,1.691,1.837,wood),bx(0,.826,0,.148,.416,1.834,cream)]);
a('sheet',[bx(0,-.562,0,2.38,1.191,.032,blue),...Array.from({length:8},(_,i)=>bx(i*.285-1,-.566,0,.132,1.188,.05,cyan))]);
function folded(u=true,delay=.08,open=.7){for(const s of [-1,1]){let r=v=>[0,0,s*half*(v?.025:.986)+(s<0?pi:0)],pt=[-s*1.4,.056,.25];p('lid',pt,1,r(!u),[[delay,pt,r(!u)],[open,pt,r(u)]])}}
const sister=(x=0,yaw=0,face='sad')=>av(W,x,yaw,face,{scale:.821,R:[-1.31,0,-.287],L:[-1.31,0,.287],H:g(-1)});
const pillow=b=>socket(b,'pillow','torso',[0,.028,.52]);
function unfold(stage=A,val=1){c(val,stage,C(0,.76,6.25,0,.35));for(let s of [-1,1])p('wall',[s*(stage===A?1.245:.914),0,.24]);p('room',[0,.25,.24],.12,z,[[.4,[0,0,.24],z,1],[.53,[0,0,.24],z,.976],[.67,[0,.33,.24],z,tiny]]);pop('fold',[0,.315,.32],1,.654)}
c(.5,A,C(0,.75,7.46,-.064,.266));p('room',[0,0,.25],1,z,[[.37,[0,0,.25],z,1],[.69,[0,.33,.25],z,tiny]]);folded();pop('fold',[0,.416,.297],1.4,.68);
c(1,A,C(-.16,1.119,3.79));let b=j(.181,0,0,{R:[[0,-1.5,0,0],[.51,-1.49,0,0],[.825,-.417,0,.11],[1,-.249,0,.08]],face:'grin',H:look});hand(b,'fold',1,off,up,-1,[[.482,off,up,1],[.769,off,[.431,0,0],.48],[.846,off,[.21,0,0],tiny]]);
c(1.41,H,C(0,1.02,3.425,-.18));pillow(sister(0,-.21));c(1.76,T,mid(0,1,6.41));j(-.678,0,.54,{L:o,face:'sorry'});pillow(sister(.678,1.127));
c(2,T,mid(0,1,6.59));p('truck');for(let s of [-1,1]){let pt=[s*1.124,1.143,.269];p('vanDoor',pt,1,[0,s===-1?-half:pi+half,0],[[.57+.119*s,pt,[0,s===-1?0:pi,0]]])}
reveal(2.32,H,J,'fold','grin','happy',{H:look},1);unfold(A,2.764);reveal(3,H,J,'fold','gasp','worry');unfold(A,3.29);unfold(H,3.61);
c(4,T,mid(0,.956,6.21));j(-.72,0,.53,{face:q('sad','happy'),H:g()});av(W,.624,-.45,'grin',{R:r(.46,-1.34),scale:.849});fly('pillow',[.642,.958,.45],[.914,.15,.48],1,0,0,.04,.47,up);
c(4.344,T,mid(0,.863,6.915,0,.16));j(-.852,0,.637,{L:h,H:look,face:'focus'});av(W,.772,-.647,'focus',{R:h,H:look});p('fold',[0,1.116,.756],1,z,[[.735,[0,.896,.751],z,1.85]]);
c(4.73,T,C(0,1,8.626,-.109,.312));pop('room',[0,0,.078],1,.011);for(let s of [-1,1])pop('chair',[s*1.21,.025,1.812],1,.182+.068*s);pop('table',[0,0,1.044],1.182,.404);
function fort(shift=0){p('table',[0,0,0],1.475);p('sheet',[0,1.262,.684],1,z,shift?[[.182,[0,1.262,.684],z],[.712,[0,1.262,.684],[-1.52,0,0]]]:[]);p('bell',[-.817,1.017,.806],1,z,Array.from({length:9},(_,i)=>[i/8,[-.817,1.017,.806],[0,0,(i%2?1:-1)*.386]]))}
c(5,T,C(-.843,1.021,1.778,0,0,.747));fort();c(5.385,T,C(0,.759,5.527,-.1,.051));fort(true);p('pillow',[0,.14,.022],1.206,up);
c(5.67,T,C(0,.692,4.317));p('table',[0,0,.375],1.541);av(W,.278,0,'grin',{R:o,L:h,seat:1,scale:.705});fly('pillow',[.36,.711,.862],[-.349,.123,.627],.82,.105,1,.127,.693,up);
c(6,T,C(0,.66,4.754,0,.065,.17));p('table',[0,0,.375],1.586);av(W,.595,-.29,'grin',{R:r(),L:l,seat:1,scale:.698});j(-.592,0,.261,{face:q('happy','grin'),H:g(),seat:1,scale:.759});for(let x of [-.53,.53])p('pillow',[x,.141,.543],.862,up);done();
