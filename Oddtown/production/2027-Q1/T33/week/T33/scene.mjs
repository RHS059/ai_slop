import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(33);models();caption(meta,'week/T33/');
const {sin,cos,PI,abs,max,min}=Math;
const down=[[0,.256,-.184,0],[.264,.407,.068,-.059],[.642,.324,.183,.071],[1,.427,-.119,.022]];
const amazed={face:[[0,'happy'],[.224,'gasp'],[.71,'grin']],T:recoil,H:down};
const S=(place,offset=0,dress=()=>{})=>(b,title,e,t,f=47,v=null,h=13)=>{
 const up=p=>plus(p,[0,offset,0]);
 const s=shot(b,place,title,up(e),up(t),f,v?[up(v[0]),up(v[1]),v[2]]:null,h);dress(s);return s
};
function scatter(start,end,p,n=8,col='crumb',amp=.28,scale=.8,ground=.01){
 for(let i=0;i<n;i++)move(col,u=>{const t=ramp(u,start+.076*(i%3),end+.036*(i%2)),v=i*2.4,r=amp*(.47+.1*(i%6));
 return [arc(p,[p[0]+sin(v)*r,ground,p[2]+cos(v)*r],t,r*.39),[i*.6+6*t,6*t,.272*i],.001+scale*sin(PI*t)**.43]})
}
const N=S('press',0,()=>prop('stand'));
const P=[0,.846,.973],sheet=()=>prop('paper',P,1,[PI,0,0]);
const read=(face='happy',H=down)=>joe(0,.078,0,{face,H,R:[-1.149,0,.119],L:[-1.193,0,-.091]});
const overhead=(b,title,dist=1.43,x=0)=>N(b,title,[x,.85+dist,1.202],[x,.872,.961],49);
const view=(b,title)=>N(b,title,[-.18,1.534,2.651],[.004,1.417,.181],49);
function holdPage(open=false,shake=false){
 move('paper',u=>{const t=open?fade(u,.083,.799):0,k=shake?sin(32*u)*(1-u):0;
 return [[0,1.186-.34*t+.078*k,.735+.238*t],[-.72*(1-t),.095*sin(6*u)*(1-t),.124*k],1]});
}
function marks(t,u){
 const a=2*PI*t;
 return [.215*cos(a),.885,.973+.214*sin(a)]
}
function circle(animate=false){
 for(let i=0;i<36;i++){
  let p=marks(i/36),r=[0,-D-i*PI/18,0];
  if(!animate)prop('part',p,1,r);
  else move('part',u=>[p,r,.001+fade(u,.088+.796*i/36,.106+.796*i/36)],5)
 }
}
function rub(draw=false){
 for(let i=0;i<15;i++){
  let p=[.048*sin(3*i),.872,.853+.019*i],r=[0,.087+.094*cos(i),0];
  if(!draw)prop('dash',p,.96,r);
  else move('dash',u=>[p,r,.001+.927*fade(u,.047*i,.047*i+.133)],5);
 }
}
function reveal(ears=1,nose=1){
 for(let k of sides)move('ear',u=>[[k*.118,.896,.948],[-D,.34*k,.096*k],.001+.544*(typeof ears==='number'?ears:ears(u,k))]);
 if(nose)move('nose',u=>[[0,.914,1.021],[-D,0,0],.001+.806*(typeof nose==='number'?nose:nose(u))])
}
function puppy(path,yaw=0,run=0,scale=1){
 const phase=u=>u*(run?run*2*PI:6.282);
 const go=(part,off,rotator)=>move(part,u=>{let [p,q]=path(u),val=phase(u),d=typeof off==='function'?off(u,val):off;
 return [plus(p,rot(mul(d,q*scale),[0,yaw,0])),plus([0,yaw,0],rotator(u,val)),max(.001,scale*q)]},3);
 const lean=(u,v)=>.091*sin(v*1.3);
 go('body',[0,.036,0],(u,v)=>[run?.096*cos(v):.017*cos(v),0,0]);
 go('tail',[0,.276,-.276],(u,v)=>[.078*cos(v),.762*sin(24*u),0]);
 const head=(u,v)=>[0,.537+.028*sin(v),.229];
 go('face',head,(u,v)=>[lean(u,v),0,.157*sin(1.6*v)]);
 go('nose',(u,v)=>plus(head(u,v),[0,-.035-.029*sin(v*1.3),.287]),()=>zero);
 for(let s of sides){
  go('ear',(u,v)=>plus(head(u,v),[s*.222,.123+.034*sin(1.6*v)*s,0]),(u,v)=>[.169*cos(2*v),.114*s,s*(.317+.239*sin(12*u))]);
  for(let z of sides)go('paw',(u,v)=>[s*.117,.217+(run?.061*max(0,s*z*cos(v)):0),z*.178],(u,v)=>[run?s*z*.716*sin(v):0,0,0]);
 }
}
N(.302,'Whose ad?',[-.64,1.631,3.824],[0,1.151,.486],49);read([[0,'happy'],[.521,'gasp']]);holdPage();
N(.611,'Inside the paper',[.362,2.083,2.544],[0,1.077,.767],48);read();holdPage(true);
overhead(1,'Circle the ad',1.959);prop('paper',P);circle(true);
move('pen',u=>[marks(ramp(u,.091,.892)),[.234,.03,-.391],1]);
N(1.381,'Morning edition',[.614,1.732,3.581],[0,1.194,.498],45);read('focus');holdPage();
overhead(1.706,'Nothing here',1.52);move('paper',u=>[plus(P,[0,.034*abs(sin(14*u)),0]),[.041*sin(14*u),.028*cos(13*u),0],1]);
view(2,'Ruff!');joe(0,0,0,{...amazed,face:[[0,'happy'],[.169,'gasp'],[.681,'worry']],R:raise(.31,-1.7),L:raise(.318,-1.76)});holdPage(false,true);
N(2.497,'Printer’s ink',[.829,1.866,1.984],[.263,.965,.904],47);prop('paper',[-.19,.846,.944]);prop('ink',[.478,.82,.942]);read('worry');
N(3,'A single drop',[.499,1.793,1.315],[.481,1.009,.954],44);move('ink',u=>[[.478+.012*sin(9*u),.82,.942],[0,.172*sin(9*u),.088*cos(7*u)],1]);
move('spot',u=>[[.501,1.039+.155*sin(PI*ramp(u,.161,.771)),.944],[0,4*u,0],.002+.815*sin(PI*ramp(u,.161,.771))]);
N(3.376,'Flip the page',[-.548,2.481,2.349],[0,.973,.951],50);read('focus');move('paper',u=>[arc(P,P,fade(u,.046,.921),.524),[PI*fade(u,.046,.921),0,0],1]);
N(3.628,'The pencil',[.578,1.922,2.992],[.047,1.143,.514],44);sheet();let j=read('happy');hand(j,'pen',1,[.046,-.112,.069],[.971,.095,-.185]);
overhead(4,'Graphite rubbing',1.403);sheet();rub(true);move('pen',u=>[[.119*sin(46*u),.876,.859+.261*ramp(u,0,.836)],[.094,.033,-.529+.051*sin(34*u)],1]);
overhead(4.542,'Two floppy ears',1.092);sheet();rub();reveal((u,k)=>fade(u,.227+.151*k,.517+.147*k),0);
view(5,'Did that move?');read([[0,'focus'],[.437,'gasp']],[[0,.429,-.26,0],[.334,.319,.14,.096],[1,.179,-.067,-.162]]);
overhead(5.632,'A tiny nose',.937);sheet();rub();reveal(1,u=>fade(u,.04,.796)*(1+.262*sin(12*u)));burst([0,.966,1.02],5,.453,.367,.268);
N(6,'Sniff',[.245,1.28,1.617],[0,.923,.957],48);sheet();rub();reveal(1,u=>1+.174*sin(15*u));
overhead(6.779,'Draw the circle',1.354);sheet();rub();reveal();circle(true);move('pen',u=>[marks(ramp(u,.092,.89)),[.17,.017,-.631],1],2);
N(7,'Something is coming',[.437,1.512,1.967],[0,.881,.981],49);sheet();circle();rub();reveal();burst([0,.928,.941],9,.079,.66,.577);
N(7.455,'Pop!',[-.291,1.474,2.985],[0,1.151,.918],48);sheet();circle();read('gasp');puppy(u=>{let p=fade(u,.134,.851);return [[0,.877+.244*sin(PI*p),.968],.002+.829*p]});scatter(.203,.946,[0,.961,.988],14,'spot',.456,1.19,.855);
N(8,'Out he comes',[.693,1.559,4.119],[.267,1.248,.836],50);sheet();circle();read([[0,'gasp'],[.659,'laugh']]);puppy(u=>[arc([0,.877,.968],[.805,.839,1.136],fade(u,.022,.782),.489),.826],.599,1);
const row=(start,finish,paint,still=false)=>{
 for(let i=-1;i<=1;i++){
  prop('paper',[i*.841,.846,1.041]);for(let s of sides){
   let x=.841*i+.146*s,p=[x,.88,1.041+.086*s],r=[0,D,0];
   if(paint)move('track',u=>[p,r,.002+1.447*fade(u,(x-start)/(finish-start)+.023,(x-start)/(finish-start)+.117)]);
   else prop('track',p,1.447,r);
  }
 }
 if(!still)puppy(u=>[[mix(start,finish,u),.889+.034*abs(sin(22*u)),1.052],.801],D,4);
};
N(8.539,'Run across the stack',[-.529,2.024,4.671],[0,1.059,1.021],61);read('laugh');row(-1.17,1.19,true);
N(9,'The last muddy step',[.547,1.154,2.484],[.687,1.069,1.043],49);row(.137,1.265,true);
overhead(9.528,'Paw prints',2.212);for(let i=-1;i<=1;i++){const center=u=>[i*.841+.268*(.5-u),.846,1.041+.066*sin(6.28*u)];move('paper',u=>[center(u),zero,1]);for(let k of sides)move('track',u=>[plus(center(u),[.146*k,.036,.086*k]),[0,D,0],1.446]);}move('glint',u=>[[-.174+.362*u,.959,1.041+.082*sin(6*u)],[-D,0,7*u],1.34]);burst([.056,.936,.995],7,.058,.705,.685);
N(10,'On every copy',[.402,3.986,4.563],[.036,.923,.943],61);row(0,1,false,true);read('grin');puppy(u=>[[.788,.887,1.04],.798],-.326);
N(11,'Find a missing cat',[.402,1.629,3.53],[.007,1.254,.641],46);row(0,1,false,true);joe(-.236,0,0,{face:[[0,'laugh'],[.594,'happy']],L:raise(.662,-1.361),H:[[0,.298,.511,0],[.637,-.061,.12,-.023],[1,.043,.12,.048]]});puppy(u=>[[.312,.886,1.062],.806],-.099);
done();
