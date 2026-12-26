import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(20);
canteen();tools();
label('forecast','BREAKFAST',1.792,.413);label('cake','1   PANCAKE',1.77,.534,cream,brown);label('drip','1   SYRUP DROP',1.77,.531,cream,red);
a('china',[cy(0,0,0,.339,.058,cream,z,.246),ring(0,.038,0,.323,.021,blue,up),ring(0,.027,0,.224,.014,gold,up)]);
a('cake1',[cy(0,0,0,1,.14,'#d48537'),cy(0,.067,0,.996,.036,'#fac36e'),ring(0,.021,0,.978,.029,cream,up),...Array.from({length:23},(_,i)=>bl(.918*Math.sin(i*.4),.088,.776*Math.cos(i*.548),.12,.012,.092,'#e59c49'))]);
a('pat',[bx(0,0,0,.812,.352,.415,'#ffda31'),bx(.239,0,0,.372,.373,.427,ice),...sign('BUTTER',.42,.182,blue,cream).map(([q,x,y,z,...f])=>[q,x+.192,y,z+.219,...f])]);
a('drop',[bl(0,0,0,1.123,1.191,1.117,'#a8460a'),cy(0,.587,0,.035,.741,'#a8460a',z,.514),bl(-.207,.131,.491,.147,.366,.119,'#ffd688',[.1,-.188,-.291])]);
a('tower',[bx(0,2.537,0,1.455,5.063,1.496,wood),cy(0,5.583,0,.063,1.155,red,z,1.217,4),...[-1,1].map(s=>bx(s*.538,2.547,.722,.083,4.863,.089,cream))]);
a('shadow',[cy(0,.007,0,1,.013,'#3c485d')]);
const tv=(t,item='cake')=>{c(t,T,C(0,1.53,4.871,-.045,.032));p('forecast',[0,2.361,.055]);p(item,[0,1.884,.085],1,[half,0,0],[[.354,[0,1.884,.085],z]])};
tv(.485);fly('cake1',[0,2,.24],[0,.985,.24],.721,.161,1,0,.618,[.571,0,0]);

let sky=[[0,-.12,0,0],[.338,-.68,.2,0],[.704,-.55,-.325,0],[1,-.686,-.192,0]];
reveal(1.265,T,J,null,'happy','gasp',{H:sky});
function plate(run=true){let b=m(.251,run?-.51:0,0,{R:h,L:o,H:sky,face:q('smug','grin'),walk:run?[1.182]:null,strength:0});grip(b,'china',1,[0,-.111,.243],up);return b}
c(1.723,T,C(0,1.219,5.647,-.133,.234,.415));plate();
c(2,T,C(-.226,1.363,2.829,-.515,.479,.381));plate(false);
c(2.359,T,C(0,1.199,7.497,.1,.855,.25));plate(false);p('shadow',[-3.993,.006,0],2.951,z,[[.766,[0,.01,0],z,2.949]]);
c(2.634,T,C(0,1.556,4.649,.085,-.253),'Storm',21);j(.018,0,0,{face:q('focus','worry'),R:o,H:sky});
c(3,T,C(0,4.467,7.188,.206,-.165));p('tower',[-.517,0,-.203]);p('dial',[-.517,4.29,.569],.744);p('pointer',[-.517,4.3,.685],.773);fly('pat',[-1.91,5.838,1.201],[1.71,4.131,1.278],1.723,.13,1.322,0,.975);
c(3.35,T,C(.112,2.219,6.426,.158,-.141));fly('pat',[.198,3.868,.691],[-.128,2.666,.697],2.564,.09,.42,.019,.86);j(0,0,0,{H:sky,R:o,face:q()});
reveal(3.628,T,J,null,'shock','focus',{H:g(),L:o});

function tables(v=false){for(let i of [-1,1])for(let j of [-1,0,1])p('table',[1.05*i,0,1+.961*j],1,z,v?[[0,[1.599*i,0,1+1.431*j]],[.91,[1.043*i,0,1+.961*j]]]:[])}
c(4,T,C(0,.69,11.642,.126,1.103,1.024));tables(true);for(let i of [-1,1])av(i<0?J:F,i*2.921,-i*half,'focus',{z:.893,walk:[.474],L:h,R:h,strength:0});
c(4.413,T,C(0,1.531,10.536,.19,.465,.991));tables();fly('cake1',[0,5.874,1],[0,1.052,1],2.174,.236,.3,0,.567);fly('pat',[0,6.43,1],[0,1.434,1],1.103,.32,.73,0,.721);
c(4.729,T,C(0,1.512,8.653,.072,.602,1.24));tables();p('cake1',[0,1.055,1],2.147);p('pat',[0,1.434,1],1.108);group([J,F,Y],0,-.437,true,.955);

c(5,T,C(-.086,1.373,3.551,-.146,.31,.348));let y=m(.208,0,0,{R:h,H:look,face:q('smug','grin')});grip(y,'china',1,[0,-.128,.213],up);grip(y,'cake1',.279,[0,-.127,.286],up);grip(y,'pat',.192,[0,-.126,.343],up);
tv(5.341,'drip');fly('drop',[0,1.369,.116],[0,.794,.116],.634,.198,.41,0,.88);
c(5.636,T,C(0,1.131,6.984));for(let i of [-1,0,1])av([J,F,W][i+1],i*.981,i*1.426,'shock',{walk:[3.042,.117,.871],scale:.681,H:sky});
c(6,T,C(0,4.438,8.888,.132,-.454));fly('drop',[0,8.643,0],[0,2.349,.931],2.604,.463,.889);done()
