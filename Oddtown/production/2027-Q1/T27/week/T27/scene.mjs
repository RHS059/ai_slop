import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(27);models();caption(meta,'week/T27/');
const {sin,cos,PI,abs,max}=Math;
const home=(b,title,eye,p,fov,dolly)=>shot(b,'new16',title,eye,p,fov,dolly,19.25);
const hall=(b,title,eye,p,fov)=>shot(b,'hall',title,eye,p,fov,null,17.8);
const west=(b,title,eye,p,fov)=>shot(b,'steps',title,eye,p,fov,null,19.44);
const sis=(x,z,yaw,opts)=>character('woman-2',x,z,yaw,{id:'sister',scale:.821,...opts});
const S=[0,.517,-.112],B=[0,.046,-.046];
function star(fn,shine=6,beam=false){
 for(let name of ['sunny','rim','aura'])move(name,fn,2);
 for(let i=0;i<shine;i++)move('sparkle',u=>{
  const [p,r,k]=fn(u),a=i*2.4+u*1.05,d=(.293+.034*sin(i*4+u*3.1))*k;
  return [plus(p,[d*cos(a),d*sin(a),-.055*cos(4*a)]),[0,.147,.16*sin(u*6+i)],.001+(.291+.433*(i%2))*k*(.5+.5*sin(u*14+2.36*i))]
 });
 if(beam)move('beam',u=>{let [p,r,k]=fn(u);return [plus(p,[0,-.368*k,0]),zero,k]})
}
const float=(p,k=1,turn=0)=>u=>[plus(p,[.042*sin(6*u),.028*cos(12*u),.013*sin(5*u)]),[-.039,turn+.193*sin(5*u),.162*cos(9*u)],k];
function book(fn,page=()=>0,lit=false){
 move('book',fn);
 if(page)move('leaf',u=>{
   let [p,r,k]=fn(u);
   return [plus(p,rot([0,.177*k,0],r)),[r[0],r[1],r[2]+PI*page(u)],k]
 },2);
 if(lit){
  move('leaflight',u=>{const [p,r,k]=fn(u);return [plus(p,rot([0,.148*k,0],r)),r,k]});
  for(let i=0;i<10;i++)move('glint',u=>{
   const [p,r,k]=fn(u),t=(u*1.851+i*.317)%1;
   return [plus(p,rot(mul([.207+.183*cos(i*2.1+t*.59),.157+.359*t,.255*sin(i*3.71+t*.446)],k),r)),[.12,.1,t*.54],.001+.67*k*sin(PI*t)]
  })
 }
}
const atBook=(p,k=1,r=zero)=>()=>[p,r,k];
function bedroom(quilt,reading=true){
 prop('rug',[0,.013,.999]);prop('bed');
 move('quilt',u=>[[0,1.226,.625],[quilt(u),0,0],1]);
 prop('streak',[0,.047,1.92]);
 if(reading){
  book(atBook(B,.895),u=>.061+.034*sin(9*u));
  star(float(S,.811),7,true)
 }
}
function trail(pos=zero){
 for(let i=0;i<11;i++)move('glint',u=>{
  const t=(u*.97+i*.357)%1;
  return [plus(pos,[.073*sin(i*2.394),.068+.093*sin(PI*t),3.36*(1-t)+.189]),[0,.174,t],.001+(.316+.15*(i%2))*sin(PI*t)]
 })
}
const readDown=[[0,.111,-.261,0],[.247,.376,-.42,.054],[.562,.279,-.248,-.071],[1,.361,.037,.076]];
const twoHands={R:[-1.325,0,.231],L:[-1.325,0,-.231]};
// 1–3. Glimpses of the borrowed star, then a turn of the card.
home(.455,'The night loan',[-.451,1.656,2.671],[-.191,1.392,.346],46);
{
 let a=joe(.021,.004,-.093,{R:[-1.356,0,.159],face:[[0,'happy'],[.394,'gasp'],[.722,'grin']],H:[[0,.224,-.35,0],[.436,-.179,-.43,.098],[1,.027,-.174,.031]]});
 let h=grip(a,-1,[.093,-.094,.056]);
 move('card',u=>[plus(h(u),[.051,.054,.094]),[-.087,-.163,.106],.931]);
 star(u=>{let t=fade(u,.11,.68);return [arc([-.312,1.157,.843],[-.463,1.565,.46],t,.142),[.06,-.073+.205*sin(u*8),.28*cos(u*7)],.527+.168*t]},7)
}
home(1,'Stars by the card',[.576,1.552,1.848],[.077,1.369,.674],46);
{
 let a=joe(-.301,-.013,.246,{L:[-1.586,0,-.123],H:[[0,.173,.412,.071],[1,-.219,.281,-.037]],face:'grin'});
 move('card',u=>[[.116,1.294+.027*sin(u*9),.772],[-.09,.224,.079*sin(u*8)],.729]);
 star(u=>[arc([.102,1.497,.669],[.043,2.346,.757],fade(u,.662,.948),.214*sin(PI*u)),[0,.21*sin(9*u),.21*cos(u*6)],.465],5)
}
home(2,'Read the red print',[-.443,1.675,2.242],[-.216,1.322,.431],45);
{
 let a=joe(0,0,-.087,{R:[-1.373,0,.187],H:readDown,face:[[0,'happy'],[.223,'gasp'],[.642,'worry']]});
 let h=grip(a,-1,[.162,-.186,.031]);
 move('late',u=>[plus(h(u),[.05,.096,.089]),[-.19,-.088+1.468*(1-fade(u,0,.31)),.143*sin(u*6)],.851]);
 burst([-.211,1.216,.727],5,.257,.36,.522)
}
// 4–7. Follow the stripe to the quilt. A single travelling camera goes beneath its raised hem.
home(2.407,'A line of light',[.813,2.453,4.45],[-.204,.533,1.417],53);
{
 bedroom(()=>0);trail();
 joe(-.849,.818,.46,{walk:[.889,.062,.616,3],H:[[0,.115,.26,.039],[.462,.46,.651,.03],[1,.32,.59,-.145]],face:'gasp',L:[-.468,0,.168]})
}
home(2.7,'Lift the hem',[.082,.935,3.419],[-.29,.633,.731],53);
{
 bedroom(u=>-1.494*fade(u,.21,.889));trail();
 let a=joe(-.827,1.361,.29,{H:[.449,.086,0],T:[[0,.168,0,0],[.257,.462,.034,-.051],[.768,.169,0,.03]],L:[[0,-.537,0,.088],[.312,-.862,0,.551],[.864,-1.55,0,.496]],face:'focus'});
}
home(3.155,'Into the reading nook',[0,.288,2.541],[0,.205,.044],49,[[.096,.371,1.096],[.009,.287,.015],63]);
{
 bedroom(()=>-1.534);trail()
}
home(4,'The night light',[.482,.493,.968],[.013,.312,-.087],67);
{
 bedroom(()=>-1.53,false);book(atBook(B,.846),u=>.027+.141*sin(PI*ramp(u,.279,.681))**2);
 star(u=>[plus(S,[.079*sin(u*5),.035*sin(u*11),.029]),[-.016,.268+.268*sin(u*7),.156*cos(u*11)],.801],7,true)
}
// 8–9. One sheet of paper left to read.
home(4.565,'One more page',[2.321,1.291,2.628],[.791,.744,.887],48);
{
 prop('bed',[-1.613,0,-.604]);prop('quilt',[-1.613,1.222,.018],1,[-.119,0,0]);prop('rug',[.187,.013,.633]);
 sis(.655,.487,.239,{seat:1,face:[[0,'happy'],[.278,'worry'],[.777,'sorry']],H:[[0,.46,.143,.034],[.546,-.169,.307,-.084],[1,.147,.223,.106]],R:[-1.088,0,.021],L:[-1.04,0,-.132]});
 book(atBook([.818,.505,1.134],.827,[.41,.221,0]),u=>.082+.043*sin(9*u));
 star(float([.498,.752,1.153],.488,.613),4)
}
home(5,'A single leaf',[.014,1.414,1.681],[0,.485,.617],64);
{
 prop('rug',[0,.011,.79]);sis(.034,-.221,0,{seat:1,H:[.54,0,0],face:'happy',...twoHands});
 book(atBook([0,.313,.564],1.051,[.163,.052,0]),u=>.033+.252*sin(PI*u)**2);
 star(float([-.317,.793,.233],.643),5)
}
// 10–12. Joe carries the book in both hands. Keep the star above the moving page.
function carry(x,z,yaw,distance){
 const j=joe(x,z,yaw,{walk:[distance,0,1],face:[[0,'focus'],[.434,'grin']],H:[[0,.219,.112,0],[.498,.038,-.113,.023],[1,.237,.061,-.068]],contact(a,k,u){for(let s of sides)k.bones['upper_arm.'+(s<0?'R':'L')]=[-1.176+.02*sin(13*u),0,-.208*s]}});
 let a=grip(j,-1,[0,-.05,.156]),b=grip(j,1,[0,-.05,.156]);
 const f=u=>[plus(mix(a(u),b(u),.5),[0,.019,.051]),[.14,yaw,.021*cos(11*u)],1.194];
 book(f,u=>.051+.032*cos(14*u));
 star(u=>[plus(f(u)[0],[.159+.069*cos(5*u),.498+.084*sin(9*u),.067]),[-.05,.133*sin(10*u),.09*sin(u*7)],.653],5)
}
home(5.387,'Both hands full',[.178,1.679,3.077],[.02,1.211,.564],49);
{
 joe(0,.02,.029,{face:[[0,'happy'],[.497,'grin']],T:[[0,.443,0,0],[.655,.018,0,0],[1,.012,.064,-.083]],H:[[0,.243,.144,.131],[.588,.078,-.04,0],[1,.177,.291,-.029]],R:[[0,-.796,0,.266],[.61,-1.184,0,.184]],L:[[0,-.796,0,-.266],[.61,-1.184,0,-.184]]});
 let f=u=>[[0,.624+.561*fade(u,0,.645),.699],[.107,.029,.051*cos(8*u)],1.169];
 book(f,u=>.033+.041*sin(PI*u));
 star(u=>[plus(f(u)[0],[.263,.436+.061*sin(9*u),0]),[.015,-.214,.184*cos(10*u)],.66],5)
}
hall(5.681,'Return trip',[-.391,1.62,4.654],[.242,1.199,.635],48);
{
 carry(-.177,-.459,.095,1.116);sis(.944,-.649,.045,{walk:[.87,.04,1],face:'happy',H:[.057,-.471,-.032]})
}
hall(6,'The returns desk',[2.643,1.958,3.229],[.186,1.274,.514],51);
{
 prop('bar');citizen('librarian',-.424,.008,.501,{face:[[0,'happy'],[.375,'gasp'],[.791,'grin']],L:[[0,-.312,0,.047],[.539,-1.368,0,-.071],[1,-1.231,0,.173]],H:[.117,.372,-.084]});
 book(atBook([.512,.997,1.067],.967,[-.091,.458,0]),u=>.046);
 star(u=>[arc([.703,1.309,1.211],[.011,1.353,.679],fade(u,.076,.819),.148),[0,.623+.56*cos(PI*2*u),.127*sin(11*u)],.762],7)
}
// 13–14. The stamp meets the card at 27.3 s.
hall(6.443,'Permission to finish',[.411,1.888,2.97],[.066,1.351,.624],47);
{
 prop('bar');let a=citizen('librarian',.216,-.094,-.066,{face:'grin',R:[[0,-.283,0,.046],[.468,-1.768,0,.082],[1,-1.473,0,.13]],H:readDown});
 hand(a,'stamp',.911,[0,-.181,-.124],[D,0,0]);
 prop('late',[.001,1.002,1.09],1.066,[-D,0,0]);
 star(float([.461,1.187,.626],.653),3)
}
hall(7,'Returned',[.123,1.887,1.903],[0,1.039,1.041],61);
{
 prop('bar');let t=.561;
 for(let [id,begin,end] of [['late',1,.001],['back',.001,1]])move(id,u=>[[0,.985,1.038],[-D,0,0],mix(begin,end,fade(u,.55,.567))*1.11],1);
 move('stamp',u=>[[0,1.018+.683*(1-ramp(u,.237,t)**2)+.742*fade(u,.607,.971),1.054],[0,.05,.041*sin(10*u)],1.01],2);
 burst([0,1.079,1.082],9,.547,.341,.77)
}
// 15–17. The final page catches the starlight.
function together(){
 prop('stairs');
 joe(-.548,.374,.272,{seat:1,y:.291,H:[[0,.341,.176,-.047],[.48,.46,.329,.023],[1,.218,.519,.01]],L:[-1.237,0,-.167],face:'grin'});
 sis(.535,.313,-.287,{seat:1,y:.384,H:[[0,.329,-.357,.042],[.592,.37,-.265,.076],[1,-.069,-.542,-.071]],R:[-1.121,0,.186],face:[[0,'happy'],[.715,'laugh']]})
}
west(7.416,'On the west steps',[.041,1.353,5.697],[.013,1.646,.095],43);
{
 together();book(atBook([.017,.747,1.024],1.023,[.227,0,0]),u=>.041+.043*sin(7*u))
}
west(8,'The very last page',[.192,2.205,2.875],[.036,1.104,1.045],55);
{
 together();book(atBook([.013,.777,1.046],1.015,[.327,0,0]),u=>.036+.939*fade(u,.039,.703),true);
 burst([.185,1.031,1.031],9,.619,.287,.411)
}
west(8.413,'The end lights up',[-.12,1.903,2.263],[.116,.965,1.062],53);
{
 together();book(atBook([.013,.777,1.049],.957,[.327,0,0]),()=>.984,true)
}
// 18–20. Tiny pools of golden light follow the book into the night.
function journey(){
 prop('stairs');let actor=sis(.446,1.438,.019,{walk:[1.414,.016,.955,6],face:'grin',H:[[0,.372,0,0],[.557,-.083,-.334,.054],[1,.122,-.207,.052]],contact(a,k,u){for(let s of sides)k.bones['upper_arm.'+(s<0?'R':'L')]=[-1.239+.032*sin(u*11),0,-.184*s]}});
 joe(-.716,1.544,.048,{walk:[1.38,.017,.964,5],face:'happy',H:[[0,.094,.228,0],[.613,.261,.358,.081],[1,.053,.384,-.041]]});
 let a=grip(actor),b=grip(actor,1);const f=u=>[plus(mix(a(u),b(u),.5),[0,.029,.116]),[.181,.019,.035*sin(13*u)],1.061];
 book(f,()=>.982,true);
 for(let j=0;j<7;j++)move('path',u=>[[.153+.127*sin(j*3),.113,1.321+j*.224],zero,.001+fade(u,j*.102,j*.102+.081)]);
}
west(9,'All the way home',[1.116,1.367,6.711],[.014,1.053,1.818],48);journey();
function journeyLights(){
 
 sis(-.198,.284,.189,{H:[[0,.35,.312,.08],[1,-.011,.281,-.032]],face:'grin',R:[-1.11,0,.238],L:[-1.111,0,-.023]});
 joe(.787,.042,-.524,{face:'happy',H:[[0,.143,-.221,.076],[1,.33,-.131,-.176]],L:[-.381,0,.094]});
}
west(9.47,'By starlight',[.051,1.473,3.865],[0,1.224,.925],54);
{
 journeyLights();book(atBook([.017,.747,1.024],1.023,[.227,0,0]),()=>.982,true);burst([.209,1.131,1.15],7,.23,.539,.486)
}
west(10,'A glint for the next reader',[.084,1.514,2.86],[.096,1.162,1.214],53);
{
 journeyLights();book(atBook([.017,.747,1.024],1.023,[.227,0,0]),()=>.982,true);
 star(u=>{let t=fade(u,.082,.561);return [arc([.196,.981,1.057],[.149,1.315,1.351],t,.081),[0,PI*2*t,.158*sin(u*12)],.001+.739*t]},6)
}
done();
