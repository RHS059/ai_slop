import {init,done,cur,joe,socket,hand,prop,fade,mix,door,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(26);models();caption(meta,'week/T26/');
const {sin,cos,PI,abs,max}=Math;
const enter=(b,...a)=>shot(b,'bank_front',...a),vault=(b,...a)=>shot(b,'bank_vault',...a);
const tpos=[-.188,.69,-.284],lamp=[.546,.413,-.171],desk=[.546,.007,-.171],page=[-.188,.66,.032],seat=[-.188,.03,-.312];
function reader(fn,book){
 move('molar',fn);
 for(const i of sides)move('mitt',u=>{
  if(book){let [p,r,k]=book(u);return [plus(p,rot([i*.279*k,-.04,.037],r)),r,k]}
  let [p,r,k]=fn(u);return [plus(p,rot([i*.23*k,(-.014+i*.053*sin(u*10))*k,.056*k],r)),r,k]
 });
 if(book)move('daily',book)
}
function fixture(v=1){
 prop('suite',[0,0,0]);prop('chair',seat);prop('table',desk);
 if(v>0)prop('lamp',lamp);
}
function curtain(fn){
 for(let i of sides)move('velvet',u=>[[i*fn(u),1.665,1.05],[0,i<0?PI:0,0],1]);
}
function carton(fn,angle=()=>0){
 move('box',u=>[fn(u),zero,1]);
 for(let i of sides){
  move('flap',u=>[plus(fn(u),[0,.067,.246*i]),[angle(u),i<0?PI:0,0],1]);
  move('end',u=>[plus(fn(u),[.308*i,.067,0]),[angle(u),i*D,0],1])
 }
}
const place=[.045,0,.501];
const bouncing=(p,k=1)=>u=>[plus(p,[0,.032*sin(10*u),0]),[.052*sin(7*u),.139*sin(9*u),.071*cos(8*u)],k];
const glance=[[0,.16,-.21,.026],[.37,-.07,-.44,-.063],[.61,.35,-.55,.078],[1,.23,-.396,-.125]];
// 1–4. Follow a tooth high over a receipt and follow the receipt into the bank.
enter(.417,'The account holder',[-.319,1.69,2.302],[-.132,1.501,.217],48);
{
 let a=joe(0,-.019,-.158,{R:[[0,-1.45,0,.207],[.26,-1.68,0,.233],[.49,-1.51,0,.313],[1,-1.41,0,.144]],H:glance,face:[[0,'happy'],[.35,'gasp'],[.8,'grin']]});
 let p=grip(a,-1,[.192,-.106,.159]);
 reader(u=>[plus(p(u),[-.115,.152+.301*sin(PI*ramp(u,.16,.8)),0]),[0,-.34+.78*sin(u*PI),-.17*cos(8*u)],.51]);
 burst([-.35,1.68,.576],7,.24,.42,.52)
}
enter(1,'A slip from the bank',[.137,2.187,5.896],[0,1.408,0],45);
{
 let a=joe(.17,-.18,.21,{face:[[0,'grin'],[.685,'gasp']],walk:[.587,.06,.7,2],L:[[0,-.26,0,.089],[.55,-1.58,0,-.35],[1,-1.515,0,-.38]],H:[[0,-.176,.1,0],[.71,.296,.302,0],[1,.291,.291,-.132]]});
 let dst=grip(a,1,[-.062,-.136,.166]);
 move('slip',u=>{let t=ramp(u,.22,.745);return [plus(dst(u),[-1.14*(1-t),1.82*(1-t*t),.231*sin(PI*t)]),[.21*sin(8*u),(1-t)*1.22+.125,.25*sin(13*u)],1.01]});
 prop('counter',[0,0,0]);move('coin',u=>{let t=ramp(u,.04,.84);return [[-.681+t*1.27,1.15,.922],[0,0,-7*t],1]})
}
enter(2,'Rent paid in full',[-.076,1.513,2.288],[-.065,1.386,.56],48);
{
 let a=joe(.174,0,.094,{R:[-1.643,0,.198],face:'gasp',H:glance});
 let h=grip(a,-1,[.035,-.133,.072]);
 move('slip',u=>[plus(h(u),[.074,.025,.054]),[-.076,-.059,.065+.246*(1-fade(u,.016,.43))],1.016]);
 move('coin',u=>{let t=ramp(u,.427,.79);return [arc([.065,1.973,.824],[.028,1.184,.822],t,.08),[.056,.154,PI*2*t],.001+.422*fade(u,.41,.48)]});
 burst([.036,1.17,.817],6,.747,.201,.316)
}
vault(2.41,'Following the receipt',[.441,1.596,5.448],[.628,1.311,0],43);
{
 door(0,1.456,.102,.96);
 let a=joe(.746,.676,-2.56,{walk:[.873,.08,.932,3],face:'focus',R:[-1.548,0,.022],H:[[0,.23,.16,0],[.456,-.241,.208,.084],[1,.01,.06,0]]});
 hand(a,'slip',.593,[0,-.063,.149],[D,0,0])
}
// 5–7. The numbered door swings out. Push between two banks of fluted velvet.
vault(3,'Safe deposit box six',[.196,1.47,2.73],[0,1.27,.245],42);
{
 prop('vault');move('safeDoor',u=>[[-.37,1.274,.266],[0,-1.71*fade(u,.37,.9),0],1]);
 for(let i of sides)prop('velvet',[0,1.536,.137],.323,[0,i<0?PI:0,0]);
 burst([.297,1.281,.356],5,.335,.235,.27)
}
vault(3.55,'Through the curtain',[.061,1.052,3.961],[0,.922,.62],46,[[.018,.841,.965],[-.108,.727,-.19],54]);
{
 fixture();curtain(u=>.992*fade(u,.079,.702));
 reader(bouncing(tpos),u=>[plus(page,[0,.103+.017*sin(u*14),0]),[-.09,.119,.041*sin(12*u)],1])
}
vault(4,'Morning edition',[-.568,1.086,1.375],[-.191,.676,-.118],51);
{
 fixture();reader(u=>[plus(tpos,[0,.021*cos(13*u),0]),[.282-.393*fade(u,.412,.804),-.192*fade(u,.417,.721),.122*sin(u*9)],1],
 u=>[plus(page,[0,.111-.278*fade(u,.187,.499)+.031*cos(u*13),.029*sin(u*9)]),[-.106-.19*fade(u,.45,.728),-.137,.093*cos(14*u)],1])
}
// 8–9. The reading light.
vault(4.57,'One little lamp',[.822,.867,.913],[.502,.662,-.149],47);
{
 fixture();move('pull',u=>[[.679,.686,-.123],[.15*sin(u*16),0,.28*sin(u*14)],1]);burst([.533,.777,-.154],7,.412,.3,.477)
}
vault(5,'Looking for a new place',[.223,1.202,2.285],[.027,.66,-.167],50);
{
 fixture();reader(u=>[plus(tpos,[.078*fade(u,.253,.663),.12*sin(PI*ramp(u,.228,.824)),.013]),[-.054,.749*sin(u*4),-.123*cos(6*u)],1],
 u=>[plus(page,[0,-.186-.127*fade(u,.657,.976),.031]),[-.244-.83*fade(u,.657,.976),-.07,.091*sin(13*u)],1]);
 move('pull',u=>[[.679,.686,-.123],[.089*sin(u*12),0,.129*sin(u*10)],1])
}
// 10–12. Folded cardboard slides under the hem. Each side rises about its bottom edge.
vault(5.44,'Flat pack',[-.719,1.991,2.792],[-.156,1.172,.419],46);
{
 let j=joe(.165,.001,-.032,{H:glance,face:[[0,'focus'],[.618,'grin']],R:[[0,-1.05,0,.135],[.418,-1.67,0,.066],[1,-1.236,0,.19]]});
 let p=grip(j,-1,[.119,-.088,.196]);
 move('box',u=>[p(u),[0,.14,0],1.153]);move('flap',u=>[plus(p(u),[.009,.094,-.185]),[D,.03,0],1.12])
}
vault(5.741,'Under the door',[.031,.516,-.111],[.022,.187,.965],58);
{
 prop("suite");curtain(()=>0);carton(u=>[.019,0,1.905-1.25*fade(u,.082,.978)],()=>D)
}
vault(6,'Four folding sides',[.798,1.597,2.304],[.055,.361,.452],46);
{
 fixture();reader(bouncing(tpos));prop('daily',[-.18,.371,.001],.9,[-.61,-.053,.092]);
 carton(u=>mix([.019,0,.655],place,fade(u,0,.238)),u=>D*(1-fade(u,.14,.758))+.147*sin(PI*ramp(u,.755,.95)))
}
// 13–15. Three possessions in one box.
function pack(b,title,name,src,begin,end,prev=0){
 vault(b,title,[.374,1.413,2.598],[.049,.454,.238],48);
 fixture(prev<1?1:0);carton(()=>place);
 reader(u=>[plus(tpos,[.156*fade(u,.052,.484),.104*sin(PI*u),.09*fade(u,.184,.592)]),[.081+.204*fade(u,.446,.748),.341,.118*sin(u*9)],1]);
 for(let i=0;i<prev;i++){let thing=['daily','lamp'][i];prop(thing,plus(place,[-.101+.189*i,.276,0]),i===0?.579:.429,[-.54,.104,.21])}
 move(name,u=>{
  let t=ramp(u,begin,end),k=mix(name==='sock'?1.136:.968,name==='lamp'?.429:.579,t);
  return [arc(src,plus(place,[-.101+.189*(prev%2),prev===2?.397:.276,prev===2?.123:0]),t,.465),[-.53*t,.13*t,.18+sin(t*PI)*.94],k]
 });
 burst(plus(place,[0,.417,0]),4,end-.035,.171,.531)
}
pack(6.353,'The daily paper','daily',[-.18,.371,.001],.05,.755,0);
pack(6.681,'The lamp','lamp',lamp,.024,.742,1);
pack(7,'One striped sock','sock',[-.383,.341,.027],.1,.764,2);
// 16–17. The tooth settles into a real gap on the head socket.
function grandma(x=0,z=0,yaw=0,opts={}){
 let g=citizen('librarian',x,z,yaw,{id:'grandma',face:'happy',T:zero,H:zero,...opts});
 for(let q of [g,...g.keys])if(q.faceSlots?.mouth)Object.assign(q.faceSlots.mouth,{mouthMode:'line',mouthWidth:12,mouthY:77});
 socket(g,'smile','head',[0,.094,.211],.882);return g
}
vault(7.49,'A new address',[.134,1.754,2.22],[-.041,1.511,.146],43);
{
 let g=grandma(.134,.024,0,{H:[[0,.294,-.317,.111],[.519,.012,-.13,-.04],[1,0,0,0]],L:[-1.125,0,.22]});
 reader(u=>[arc([-.215,1.323,.625],[-.116,1.591,.517],fade(u,.312,.984),.182),[0,.182+2.16*fade(u,.26,.981),-.211*sin(6*u)],.424])
}
vault(8,'Perfect fit',[0,1.632,1.002],[0,1.612,.224],42);
{
 let g=grandma(0,0,0,{blink:[.87]});
 const pos=[0,.108,.244];
 let frames=[];
 for(let i=0;i<=56;i++){const u=i/56,t=ramp(u,.016,.711);frames.push([u,arc([-.081,.071,.388],pos,t,.073),[0,.165-.165*t,-.47*(1-t)],.176-.068*t])}
 socket(g,'molar','head',frames[0][1],frames[0][3],frames[0][2],frames);
 burst([0,1.554,.302],8,.7,.218,.263)
}
// 18–20. Rent travels back from Grandma to Joe. The last penny buys the matching sock.
vault(8.485,'Grandma pays up',[-.317,1.809,2.513],[-.154,1.408,.245],47);
{
 let g=grandma(.071,0,.08,{R:[[0,-.621,0,.164],[.351,-1.86,0,.274],[.677,-1.643,0,.277],[1,-1.171,0,.114]],H:[[0,.177,-.41,.053],[.35,-.049,.02,.052],[1,.213,-.18,-.068]]});
 socket(g,'molar','head',[0,.108,.244],.108);const h=grip(g,-1,[.036,-.079,.122]);
 move('coin',u=>[plus(h(u),[0,.026+.231*sin(PI*ramp(u,.365,.817)),0]),[0,.18*sin(7*u),PI*2*fade(u,.364,.817)],.781])
}
vault(9,'Rolling rent',[.33,1.627,3.054],[.046,1.317,.815],46);
{
 prop('counter');joe(.292,-.024,-.123,{face:[[0,'gasp'],[.574,'laugh']],H:[[0,.279,-.562,.056],[.734,.34,.124,-.068],[1,.281,.174,.026]],L:[-1.076,0,-.289]});
 move('coin',u=>{let t=ramp(u,.355,.715),w=fade(u,.718,.862);return [[-.441+.778*t,1.153-.153*w,1.127],[-D*w,0,-4.31*t],1]});
 burst([.353,1.045,1.093],6,.743,.199,.49)
}
vault(9.46,'Shopping list',[-.447,1.713,1.781],[-.137,1.49,.356],46);
{
 let a=joe(.015,0,-.181,{face:[[0,'happy'],[.606,'grin']],R:[[0,-1.039,0,.116],[.52,-1.686,0,.228],[1,-1.562,0,.191]],H:glance});
 let h=grip(a,-1,[.207,-.096,.144]);move('coin',u=>[h(u),[0,-.05,.15*sin(7*u)],.737])
}
vault(10,'A matching pair',[.048,.91,1.725],[0,.39,-.034],45);
{
 fixture();reader(u=>[[0,.531+.09*abs(sin(PI*2*u)),.076],[0,.061*sin(8*u),.109*sin(8*u)],1.18]);
 for(const i of sides)move('sock',u=>[[.128*i+.437*(i>0?1-fade(u,.105,.446):0),.199+.09*abs(sin(PI*2*u))+.183*(i>0?1-fade(u,.105,.428):0),.151],[0,i<0?PI:0,-.23*i*sin(u*9)],.83]);
 burst([.116,.214,.174],7,.456,.414,.471)
}
done();
