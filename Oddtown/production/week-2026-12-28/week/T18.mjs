import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
import {H,B,S,T,M,A,F,J,Y,W,R,K,c,C,p,a,j,f,m,g,r,o,h,z,l,D,N,q,Z,off,up,right,left,look,lift,label,fly,pop,swap,grip,av,pair,group,reveal,art,tiny,sweeps,balance,mid,finish} from './kit.mjs';
import {canteen,cook,dinner} from './kit.mjs';
import {borrow,snow} from './kit.mjs';
import {tools,grandma} from './kit.mjs';
import {stars,sweeping} from './kit.mjs';
init(18);
tools();canteen();snow();
let shade='#253456',eye='#e7fbfc';
for(let key of ['shadow','sleep'])a(key,[bx(0,.59,-.016,.648,.654,.066,shade),bx(0,1.132,-.015,.513,.518,.076,shade),bl(.011,1.347,-.009,.692,.275,.077,shade),bl(-.121,1.458,-.011,.481,.209,.072,shade),...[-1,1].flatMap(s=>[bx(.113*s,1.139,.028,.054,key==='shadow'?.107:.024,.014,eye),bx(.246*s,-.055,-.012,.297,.691,.058,shade,[0,0,.24*s])]),bl(.008,1.018,.024,.132,.047,.017,eye)]);
a('arm',[bx(0,-.394,0,.267,.697,.049,shade)]);a('quilt',[bx(0,0,0,1.081,1.31,.052,shade),bx(0,.572,0,1.078,.12,.063,navy)]);
a('lamp',[cy(0,.693,0,.046,1.397,navy),cy(0,.061,0,.29,.091,gray),cy(0,1.417,0,.12,.337,orange,z,.322)]);
a('light',[bl(0,0,0,.267,.281,.267,'#fffbb5')]);
let days='MON TUE WED THU FRI SAT'.split(' ');for(let d of days)a(d,[bl(0,.317,0,.617,.651,.588,green),cy(0,.658,0,.156,.185,green,z,.052),cy(0,.601,0,.114,.041,gold),...sign(d,.438,.244,cream,navy).map(([q,x,y,z,...t])=>[q,x,y+.337,z+.291,...t])]);
a('sack',[bx(0,0,0,.44,.705,.027,green),bx(0,.277,0,.457,.092,.035,gold)]);
a('leaves',Array.from({length:15},(_,i)=>bl(.347*Math.sin(i*3.87),.013,i*.0611-.45,.114,.015,.162,i%2?orange:gold,[0,i*.18,0])));
function lying(x=0,d=1.5,act=0,blink=false,dx=0){
 let f=Array.from({length:13},(_,i)=>{let t=i/12;return[t,[x+t*dx,.048,d],[-half,0,0]]});p(blink?'sleep':'shadow',f[0][1],1,f[0][2],f);
 for(let s of [-1,1]){let arcs=f.map(([t,[a,b,c]],i)=>[t,[a+.419*s,b,c-.832],[-half,0,s*(.86+act*Math.sin(i*pi/2))]]);p('arm',arcs[0][1],1,arcs[0][2],arcs)}}
function lamp(on=.25){p('lamp',[.815,0,.013]);if(on>=0)pop('light',[.815,1.261,.04],1,on)}
const overhead=(end,d=5.486,x=0,v=1)=>c(end,T,C(x,.342,d,.027,1.373,v));
const street=(end,d=6.561)=>c(end,T,C(0,.919,d,0,.449,.667));
street(.441);sweeping(-.153,.078,J,{face:'happy',H:look});lying(.21,2.589,.216);
overhead(1,4.663,0,1.596);lying(0,2.137,.831);p('leaves',[-.593,0,1.272]);
street(1.382);sweeping(-.103,0,J,{face:'worry'});lying(-.3,2.421,.254,false,.848);
c(1.671,T,C(.324,1.298,4.539));lamp(.437);j(-.37,0,.465,{L:o,H:g(),face:'focus'});
overhead(2,6.853);lying(-.642,1.784,.535);lying(.668,1.784,.545);lamp(0);
c(2.473,T,mid(0,1.15,5.429));let b=j(.235,0,.18,{R:[[0,-1.12,.587,0],[.461,-1.325,-.78,0],[.966,-1.375,.593,0]],face:'stern',H:g()});grip(b,'lamp',.67,[0,-.18,-.431],[1.341,0,0]);
street(3);lying(-.776,1.304,.141,false,1.49);for(let x of [.307,1.091])p('tin',[x,0,1.742],1.35);
const bags=()=>days.forEach((d,i)=>p(d,[(i%3-1)*.643,i<3?.633:0,i<3?-.29:.132]));
c(3.33,T,C(0,1.024,5.959,.038,.236,.263));bags();p('tin',[.061,0,.88],1.817,z,[[.73,[1.446,0,.88]]]);j(-1.076,.576,.7,{L:h,H:g(),face:q()});
c(3.714,T,C(0,.774,4.924,0,.058));bags();pop('leaves',[0,0,.77],1,.354);
reveal(4.177,T,J,'sack','gasp','sad',{H:look},.718);
c(4.441,T,C(.289,1.256,4.84));p('lamp',[.815,0,.013]);p('light',[.815,1.261,.04],1,z,[[.469,[.815,1.261,.04],z,1],[.484,[.815,1.261,.04],z,tiny]]);j(-.359,.124,.337,{L:o,H:g(),face:'sorry'});
street(4.8);sweeping(.432,.016,J,{face:'focus'});p('leaves',[0,.02,.539],1.369,z,[[.686,[-.689,0,.386],z,tiny]]);pop('SAT',[-.901,.023,.511],1,.622);
function joeRest(face='happy'){j(-.64,2.289,0,{y:.317,H:g(),face,blink:[.943],contact:(a,k)=>k.rotation=[-half,0,0]})}
overhead(5,6.863,0,1.219);joeRest();lying(.71,1.788,.159);
street(5.362,6.896);joeRest();p('shadow',[.717,.094,1.517],1,[-half,0,0],[[.84,[.715,.419,1.516],z]]);for(let s of [-1,1])p('arm',[.719+s*.412,.127,.688],1,[-half,0,s*.986],[[.84,[.716+s*.421,1.234,1.519],[0,0,s*.389]]]);
overhead(5.699,6.779,0,1.215);joeRest();lying(.718,1.769,.26);p('quilt',[.541,.158,1.31],.582,[-half,0,0],[[.528,[-.187,.781,1.731],[-half,0,.17],.936],[.945,[-.645,.548,1.717],[-half,0,0],1.169]]);
overhead(6,6.173,0,.86);joeRest('sleepy');lying(.719,1.752,.08,true);p('quilt',[-.645,.55,1.717],1.169,[-half,0,0]);done();
