import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(35);models();caption(meta,'week/T35/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(i,n,e,p,f=49)=>shot(i,i>9&&i<=10?'mansion':'plaza',n,e,p,f,null,14);
const raise=[[0,-.316,0,.242],[.448,-1.426,0,.092],[.791,-1.266,0,.028],[1,-1.397,0,.139]],wave=[[0,-.302,0,-.162],[.269,-2.337,0,-.429],[.52,-1.864,0,.121],[.782,-2.524,0,-.227],[1,-.383,0,-.227]];
const peer=[[0,.04,-.25,.05],[.46,-.113,.22,.117],[.822,.071,.157,-.161],[1,-.053,-.217,.083]];
function gilt(x=0,z=0,s=1,o={}){
 const {plinth=false,hat=false,tip=false,...opts}=o;
 if(plinth)prop('plinth',[x,0,z]);
 let a=citizen('mayor_gilt',x,z,0,{id:plinth?'statue':'mayor_gilt',y:plinth?.69:0,scale:s,blink:[],hatOff:hat,face:'mean',H:peer,R:wave,...opts});
 if(hat){
  const palm=grip(a,1,[0,-.151,.142]),rot=u=>tip?-2.415*fade(u,.076,.626):.076*sin(6*u);
  move('hat',u=>[plus(palm(u),[0,.255*s,.074*s]),[0,0,rot(u)],s]);
  for(let j=0;j<8;j++)move('penny',u=>{let p=plus(palm(u),[.139*s*cos(j*2.6),(.299+.028*(j%2))*s,(.086+.116*sin(j*2.6))*s]);let q=tip?ramp(u,.202+.039*j,.681+.04*j):0;return [arc(p,[2.54-.538*j,.13,1.786+.477*sin(2*j)],q,.438),[1.41*(1-q),.185*j,1.683*q],.614*s]});
 }
 return a;
}
function mirror(opt={}){gilt(-.774,.749,1,opt);gilt(.483,-.704,1.689,{plinth:true,...opt})}
function shoot(){
 let a=joe(.088,.031,.013,{face:[[0,'grin'],[.264,'focus'],[.82,'laugh']],R:[[0,-.707,0,.229],[.361,-1.922,0,.338],[.819,-1.845,0,.337],[1,-1.02,0,.221]],L:[[0,-.737,0,-.22],[.364,-1.901,0,-.337],[.82,-1.817,0,-.341],[1,-1.02,0,-.228]]});
 let l=grip(a,1),r=grip(a,-1);move('camera',u=>[plus(mix(l(u),r(u),.5),[-.108,-.049,.087]),[-.06,.019,.051*sin(7*u)],.809])
}
function fly(arrival=true){
 move('fly',u=>{let g=arrival?1-fade(u,.054,.682):fade(u,.299,.747);return [[g*(.183+.438*sin(u*10)),1.685+g*(.327+.193*cos(10*u)),.393+.049*g],[0,.25*sin(u*14),.337*sin(71*u)],.833]})
}
const swat=[[0,-.467,0,-.16],[.193,-2.156,0,-.727],[.384,-2.408,0,.787],[.529,-2.057,0,.633],[.886,-1.025,0,-.452]];
b(.41,'Twice as tall',[.269,2.56,5.62],[.217,2.566,-.712],53);gilt(.217,-.712,1.67,{plinth:true});
b(1,'Follow the leader',[.018,2.573,7.012],[.053,2.074,-.259],54);mirror();
b(2,'Staring contest',[.041,1.751,2.191],[0,1.62,.163],46);gilt(0,0,1,{R:[-.123,0,-.114],H:[[0,.122,-.171,0],[.562,-.065,.091,.123],[1,.028,0,.034]],face:[[0,'focus'],[.517,'mean']]});
b(2.527,'One penny',[.069,1.612,3.166],[0,1.381,.18],51);let a=gilt(0,0,1,{R:[[0,-.507,0,-.045],[.292,-1.257,0,.231],[1,-1.349,0,.297]]}),r=grip(a);move('penny',u=>[plus(r(u),[0,.224+.381*sin(PI*u),.035]),[0,12*u,.273],1.565]);
b(3,'Pay for the monument',[.265,2.066,7.338],[0,2.124,-.29],52);mirror({R:[-.458,0,-.36],L:raise});
b(4,'The mayor collects',[-.133,1.927,3.975],[.326,1.328,.223],48);gilt(0,0,1,{hat:true,L:raise,R:[-.427,0,-.064]});
b(5,'The monument collects',[1.336,3.247,5.153],[.499,2.765,.198],53);gilt(0,-.42,1.716,{plinth:true,hat:true,L:raise,R:[-.427,0,-.064]});
b(5.426,'Point and shoot',[-.201,1.622,3.285],[0,1.38,.237]);shoot();
b(6,'A visitor on his nose',[.041,1.634,1.902],[0,1.592,.199],45);gilt(0,0,1,{hat:true,L:[-1.39,0,.121],R:[-.216,0,-.08],H:[0,0,0],T:[0,0,0],face:[[0,'mean'],[.593,'gasp']]});fly();
b(7,'Shoo!',[.127,1.718,3.699],[0,1.357,.249],54);gilt(0,0,1,{hat:true,L:[-1.39,0,.121],R:swat,H:[[0,0,0,0],[.33,0,0,0],[.46,.147,.43,-.172],[1,.106,-.294,.112]],face:[[0,'gasp'],[.386,'deny'],[.634,'worry']]});fly(false);
b(8,'The other hat',[.394,2.881,5.888],[.357,2.434,.172],54);gilt(0,-.588,1.692,{plinth:true,hat:true,tip:true,L:[-1.328,0,.001],R:swat,face:'gasp'});
function shower(n){for(let j=0;j<n;j++)move('penny',u=>{
 let q=ramp(u,.014*j,.563+.014*j),y=(.137+.34*abs(sin(11*q))*(1-q));
 return [[(1.067+1.124*q)*sin(2.2*j)+.174*cos(5*q+j),y,-1.341+q*(3.542+.526*cos(j))],[1.521*fade(q,.889,1),.4*cos(j),-18*q],1+.263*cos(j*7)]
 },4)}
b(8.445,'Rolling downhill',[.009,.382,3.584],[.068,.227,.673],57);shower(30);
b(9,'Refunds all around',[.25,1.164,5.84],[.044,.941,-.054],54);shower(26);for(let [i,id] of ['kid','teacher','student'].entries())citizen(id,(i-1)*1.044,-.739,id==='kid'?.392:-.226,{face:'grin',R:wave,L:raise,jump:[[.09+i*.154,.437+i*.154,.217]]});
b(9.44,'Candid camera',[.044,1.59,2.877],[0,1.443,.257],51);shoot();burst([.091,1.553,1.134],8,.52,.328,1.115);
b(10,'The perfect picture',[.067,1.702,3.838],[0,1.557,.389],46);gilt(0,0,1,{face:[[0,'gasp'],[.368,'deny'],[.759,'worry']],H:peer,R:[-1.436,0,-.19]});move('picture',u=>[[0,1.655,.849],[0,0,-.037-.058*sin(5*u)],.964]);
b(10.528,'One last pose',[.137,2.149,7.212],[0,2.02,-.164],52);mirror({face:'grin',L:raise});
b(11,'What would you do?',[.052,1.733,3.681],[0,1.317,.207],52);shoot();
done();
