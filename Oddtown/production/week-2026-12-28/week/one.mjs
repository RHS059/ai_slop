import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
init(1);
const photo=await loadImage('winter/stills/00593.jpg');
for(const mode of ['missing','found'])asset(mode,[
 bx(.007,0,-.01,.858,1.124,.017,cream,[0,0,-.018]),bx(0,0,0,.86,1.14,.014,cream),panel(0,0,.008,.86,1.14,image(640,848,(g,w,h)=>{
  g.fillStyle='#ffefd6';g.fillRect(0,0,w,h);g.fillStyle=navy;g.fillRect(18,17,604,8);g.fillRect(18,103,604,6);
  ink(g,'THE ODDTOWN DAILY',320,57,571,72);
  ink(g,'T O M O R R O W   •   W I N T E R   E D I T I O N',320,133,593,25);
  ink(g,'MISSING',320,228,590,176,'#bf122b');
  g.fillStyle=navy;g.fillRect(27,318,584,365);g.drawImage(photo,110,235,414,257,34,325,570,350);
  g.save();g.translate(60,381);g.rotate(-.16);g.fillStyle=wood;
  for(let x of [0,79])g.fillRect(x,-70,14,390);for(let y=0;y<310;y+=40)g.fillRect(6,y,74,8);
  g.fillStyle=red;g.fillRect(-10,-15,108,30);g.fillRect(48,-6,35,145);g.fillRect(-10,-8,37,94);g.fillStyle=cream;g.fillRect(48,111,35,8);g.fillRect(-10,59,37,8);g.restore();
  g.fillStyle=mode==='missing'?navy:'#04775c';g.fillRect(27,694,584,136);ink(g,mode==='missing'?'AT  8 AM':'8:01 AM',320,755,535,133,white);
  if(mode==='found'){g.save();g.translate(320,234);g.rotate(-.088);g.fillStyle='#04775c';g.fillRect(-297,-74,594,148);ink(g,'FOUND',0,-7,552,145,white);g.restore()}
 }))]);
asset('pencil',[cy(0,0,0,.035,.6,gold),cy(0,.36,0,.002,.12,cream,zero,.036),cy(0,.43,0,.002,.05,black,zero,.011),cy(0,-.32,0,.038,.06,red)]);
asset('panel',[bx(0,1.08,0,1.44,2.16,.12,blue),...[-.66,-.34,0,.34,.66].map(x=>bx(x,1.08,.059,.022,2.15,.018,navy)),bx(0,2.17,0,1.52,.07,.15,white)]);
asset('tap',[ring(0,0,0,.17,.018,gold),...Array.from({length:5},(_,i)=>{let a=i*.53;return bx(.288*Math.cos(a),.288*Math.sin(a),0,.12,.038,.026,cream,[0,0,a])})]);
const pose={R:[-1.62,0,.15],H:gaze(-1),face:react('worry','gasp'),T:[[0,0,0,0],[.52,-.024,.03,0],[1,.035,0,-.015]]};
const show=(a,mode='missing',scale=.81)=>hand(a,mode,scale,[-.203,-.18,.045],[1.62,0,-.12]);
const close=(t,mode='missing',z=0)=>{cut(t,'town',cam(0,1.38,2.98,0,.035,0,41));prop(mode,[0,1.42,.83],.94,[-.09,-.08,.08],[[.53,[.035,1.45,.835],[.024,.012,-.03]],[1,[0,1.46,.84],[-.015,-.014,.01]]])};
cut(.33,'town',cam(-.12,1.43,4.1,-.08,.03));show(joe(.205,0,.06,{...pose,R:[[0,-1.18,0,.15],[.39,-1.73,0,.15],[.58,-1.62,0,.15],[1,-1.61,0,.15]]}));
close(.65);
cut(1,'town',cam(-.092,1.41,3.96,-.08,.035));show(joe(.21,0,.03,{...pose,face:react('shock','sorry'),L:raise(.6,-1.17)}));
close(1.39);
cut(1.7,'town',cam(-.2,1.31,6,0,.08));show(joe(-.62,0,.32,{...pose,H:gaze(),face:'worry',L:raise(.75)}),undefined,.65);
friend(.8,-1.05,-.33,{walk:[1,0,.7],R:raise(.77),face:'focus',H:gaze(-1)});
cut(2,'town',cam(0,1.22,2.2,0,.22,.3));
joe(-.838,0,.31,{L:[-1.48,0,0],face:'worry',H:gaze()});friend(.838,0,-.31,{R:raise(.48,-1.48),face:'focus',H:gaze(-1)});

asset('wheel',[cy(0,0,-.075,.066,.16,gray,[half,0,0]),disc(0,0,0,.09,.07,gold),ring(0,0,0,.357,.032,gold),...[0,1,2].map(i=>bx(0,0,0,.68,.035,.04,gray,[0,0,i*pi/3]))]);
function knock(actor,wall,ts){
 let chain=[[0,-.78,0,-.05]];
 for(let u of ts){
 chain.push([u-.105,-.69,0,0],[u,-1.54,0,0],[u+.021,-1.56,0,0],[u+.11,-.91,0,0]);
 prop('tap',[.05,1.26,wall+.03],.001,[0,.56,0],[[u-.016,undefined,undefined,.001],[u,[.05,1.26,wall+.03],undefined,.5],[u+.077,[.06,1.3,wall+.06],undefined,1.26],[u+.085,undefined,undefined,.001]]);
 }
 actor(-.53,wall+.718,pi,{R:chain,T:zero,H:[[0,.17,0,0],[.24,.05,-.28,0],[1,.07,-.11,0]],face:'focus'});
}
cut(2.29,'home',cam(-.09,1.28,5,0,.06),'Knock lesson',17);
friend(-.79,.15,.84,{face:'focus',H:gaze(),L:raise(.38,-1.56)});joe(.89,0,-.79,{H:nod,face:'worry'});
for(let [t,actor,hr] of [[2.66,friend,17],[3,joe,20]]){
 cut(t,'home',cam(-.12,1.33,2.93,1.09,.14,-.38,45),'Two knocks and one',hr);
 prop('panel',[0,0,-.78]);knock(actor,-.71,[.19,.43,.85]);
}
asset('clock',sign('7:59 AM',1.23,.42,navy,cream));
cut(3.22,'town',cam(0,1.23,4.76,0,.08),'A gust',9);prop('clock',[.04,2.28,-.4]);
joe(-.37,0,.2,{face:react(),R:raise(.26),H:gaze(),L:raise(.45,-1.9)});
prop('missing',[-.55,1.05,.81],.63,zero,[[.27,[-.4,1.41,.67],[-.36,.23,.15]],[.58,[.44,1.9,.6],[.29,-.45,.91]],[.95,[2,2.22,.7],[1,2,1.38]]]);

cut(3.52,'bank',cam(-.35,1.62,7.3,-.12,.09,-.55),'Beat the clock');door(1.71,1.71);joe(-.4,1.88,pi,{walk:[3.05,0,1],face:'shock',R:point,L:raise(.68,-1.27)});
prop('missing',[-.3,1.65,.45],.75,[.15,0,-.3],[[.47,[.15,1.54,-1.42],[-.27,1.11,.46]],[1,[.04,.8,-3.33],[.81,2.67,-.64]]]);
cut(3.77,'bank',cam(-.2,1.41,3.97,0,.04,-1.7),'Catch');door(1.71,1.71);
joe(-.08,-3.2,0,{walk:[.91,0,.74],R:raise(.43),face:react('focus','shock',.7)});
prop('missing',[-.81,1.75,-1.8],.7,[.22,.18,.43],[[.5,[-.54,1.23,-1.96],[0,0,.04]],[1,[-.59,1.26,-1.59],[0,0,.065]]]);
cut(4,'bank',cam(-.24,1.52,5,0,.05,-1.51),'Lockdown');door(1.71,0,.12,.62);show(joe(.2,-2.55,.03,{face:'gasp',R:hold,H:gaze(),L:raise(.35,-2.32)}),'missing',.58);
cut(4.32,'bank',cam(.075,1.42,1.44,.09,.06,-3.37,63),'No answer',20);joe(.08,-3.44,.06,{face:react('gasp','sorry',.63),T:recoil,H:gaze(-1),L:raise(.38,-1.89),R:point});
cut(4.53,'bank',cam(-.14,1.32,3.95,1.08,.02,-.42),'Steel wheel');
prop('panel',[0,0,-.81]);prop('wheel',[0,1.23,-.61]);joe(-.51,.35,pi,{walk:[.34],H:gaze(-1),R:raise(.75,-.98)});
cut(5,'bank',cam(-.145,1.28,2.97,1.02,.085,-.36),'SOS');prop('panel',[0,0,-.81]);prop('wheel',[0,1.23,-.61]);knock(joe,-.57,[.155,.386,.84]);

cut(5.22,'bank',cam(.06,1.23,2.63,.98,.1,-.4),'Answer');knock(friend,-.91,[.28,.65]);
cut(5.49,'bank',cam(-.39,1.63,6.94,0,.086,-.67),'Rescue');door(.01,1.72,.24,.95);friend(-1.49,.43,1.25,{face:'worry',R:point,H:nod});character('clerk',-1.09,-.71,1.58,{R:raise(),H:gaze(),face:'focus'});joe(.05,-2.62,0,{walk:[.44,.66,1],L:raise(.82,-2),face:'happy'});
cut(5.69,'bank',cam(0,1.22,5.36,0,.073),'Safe');door(1.72,1.72);
friend(-.81,0,.52,{H:gaze(),face:'grin',L:raise(.4,-1.37)});joe(.73,-.86,-.4,{face:react('worry','laugh'),walk:[1.02,0,.65],R:raise(.65),H:gaze(-1)});
cut(5.83,'town',cam(0,1.4,2.27,.06,.04,.08),'Pencil');prop('missing',[0,1.39,.68],.62);
prop('pencil',[.35,1.14,.735],.8,[0,.1,.44],[[.63,[-.26,1.18,.735],[0,.17,-.12]],[.98,[.26,1.19,.735],[0,.11,.16]]]);
cut(6,'town',cam(-.135,1.39,4.1,-.05,.047),'Found');show(joe(.2,0,.08,{...pose,face:'grin',L:[[0,-.51,0,.07],[.32,-.82,0,1.98],[.57,-.55,0,2.21],[.78,-.67,0,1.94],[1,-.73,0,2.16]],H:nod}),'found');done();
