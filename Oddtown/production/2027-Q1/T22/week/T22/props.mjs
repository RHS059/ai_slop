import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,ring,disc,PI,HALF,zero,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,orange,black,gray} from '../shapes.mjs';
import {half,length} from './hill.mjs';
const steel='#c5e0ed',rubber='#171728',paint='#00a8ce',scarlet='#f62c38',road='#606c7e',lip='#ad2536',inside='#280920';
const axis=[0,0,HALF],sides=[-1,1];
function rod(a,b,r,c){
 const mid=a.map((v,i)=>(v+b[i])/2),v=new T.Vector3(...b).sub(new T.Vector3(...a));
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
 return cy(...mid,r,v.length(),c,new T.Euler().setFromQuaternion(q).toArray().slice(0,3),r,12)
}
function wheel(id,r,trim){
 const set=[ring(0,0,0,r*.866,r*.134,rubber,[0,HALF,0]),ring(0,0,0,r*.733,.019,trim,[0,HALF,0]),cy(0,0,0,r*.23,.149,trim,axis),cy(0,0,0,r*.12,.159,steel,axis)];
 for(let i=0;i<10;i++){const t=i*PI/5;set.push(rod([0,0,0],[0,Math.cos(t)*r*.75,Math.sin(t)*r*.75],.009,steel))}
 for(const s of sides)set.push(bx(s*.019,r*.637,0,.044,.044,r*.24,gold));
 asset(id,set)
}
export function buildProps(){
 wheel('wheel',.345,cream);wheel('front',.292,cream);wheel('rear',.169,scarlet);
 const B=[bl(0,.955,.234,.19,.1,.372,rubber),cy(0,.802,.263,.036,.291,steel),
  rod([0,.286,.093],[0,.92,.257],.049,paint),rod([0,.286,.093],[0,.777,-.427],.067,paint),
  rod([0,.793,.23],[0,.812,-.437],.054,paint),rod([0,.764,-.44],[0,1.09,-.371],.047,steel),
  cy(0,1.09,-.37,.026,.691,steel,axis),cy(0,.281,.09,.128,.073,navy,axis),
  bl(.165,1.162,-.38,.121,.086,.121,gold),cy(.165,1.126,-.38,.065,.023,rubber)];
 for(const s of sides)B.push(
  rod([s*.065,.345,.571],[0,.769,.228],.024,paint),rod([s*.065,.345,.571],[0,.284,.09],.024,paint),
  rod([s*.062,.345,-.571],[0,.811,-.427],.035,paint),
  cy(.31*s,1.09,-.37,.044,.158,rubber,axis),cy(.218*s,1.09,-.37,.048,.024,gold,axis)
 );
 for(const y of [.201,.369])B.push(rod([.076,y,.09],[.076,.345+(y-.285)*.45,.575],.009,rubber));
 asset('bike',B);
 const T3=[cy(0,.169,.308,.049,.74,steel,axis),rod([0,.169,.308],[0,.227,.066],.063,scarlet),
  rod([0,.227,.066],[0,.561,-.29],.073,scarlet),rod([0,.531,-.298],[0,.891,-.234],.034,steel),
  cy(0,.894,-.234,.026,1.07,steel,axis),cy(0,.326,.241,.034,.26,steel),
  bl(0,.456,.241,.352,.127,.326,scarlet),bl(0,.473,.258,.32,.124,.278,rubber),
  bl(0,.552,.393,.359,.178,.082,scarlet),bl(0,.384,.386,.231,.077,.041,gold),
  disc(0,.579,-.33,.078,.061,cream)];
 for(const s of sides)T3.push(rod([s*.069,.292,-.332],[0,.612,-.279],.034,scarlet),
   cy(.467*s,.894,-.234,.043,.18,gold,axis),
   cy(.542*s,.894,-.234,.048,.023,red,axis),
   bx(.54*s,.851,-.234,.021,.132,.018,cyan),bx(.529*s,.821,-.206,.02,.151,.017,scarlet));
 asset('trike',T3);
 const crank=[];
 for(const s of sides)crank.push(rod([.083*s,0,0],[.083*s,.118*s,0],.019,steel),bx(.206*s,.118*s,0,.191,.041,.068,rubber),bx(.206*s,.118*s,.035,.139,.023,.008,gold));
 asset('crank',crank);
 asset('bell',[cy(0,-.063,0,.047,.141,rubber),bl(0,.024,0,.331,.222,.331,gold),cy(0,-.028,0,.172,.033,navy),cy(0,.127,0,.032,.042,steel),bx(.144,-.022,0,.147,.036,.044,rubber),bl(.221,0,0,.062,.076,.078,red)]);
 asset('shovel',[cy(0,.103,0,.035,1.468,wood),ring(0,.845,0,.135,.034,orange),cy(0,.939,0,.038,.222,rubber,axis),
  bx(0,-.661,0,.44,.34,.07,gray),bl(0,-.8,0,.438,.158,.073,steel),bx(0,-.77,.03,.406,.021,.028,steel),
  cy(0,-.48,.029,.049,.19,steel),...sides.map(s=>bx(.211*s,-.655,.045,.04,.326,.077,steel))]);
 const P=[cy(0,0,0,.131,.376,'#603c35'),cy(0,.195,0,.147,.105,steel),cy(0,.139,0,.153,.028,navy),cy(0,-.185,0,.143,.04,steel),
  cy(0,.011,0,.135,.167,cream),cy(0,.08,0,.138,.025,red),cy(0,-.061,0,.138,.025,red)];
 for(let i=0;i<9;i++){
  const a=i*PI*2/9;
  P.push(cy(.079*Math.sin(a),.25,.079*Math.cos(a),.014,.005,rubber),bl(.127*Math.sin(a),-.117,.127*Math.cos(a),.027,.032,.027,black))
 }
 for(let i=0;i<3;i++)P.push(bl((i-1)*.049,i===1?.03:-.01,.129,.046,.047,.027,rubber));
 asset('pepper',P);
 asset('grains',Array.from({length:11},(_,i)=>bl(Math.sin(i*5.73)*.091,.126*Math.cos(i*2.174),.116*Math.sin(i*3.72),.032,.034,.03,i%3?rubber:brown)));
 asset('pit',[bx(0,-2.54,0,2*half+.21,.28,3.21,inside),...sides.flatMap(s=>[
  bx((half+.08)*s,-1.274,0,.166,2.482,3.199,inside),bx(0,-1.273,(length+.075)*s,3.06,2.48,.158,inside),
  bl(0,-.124,s*length,2.865,.296,.201,lip),bl(s*half,-.121,0,.154,.28,3,lip)
 ]),bl(0,-1.58,-.3,1.68,.565,1.33,red)]);
 for(const s of sides){
  const d=-s,A=[bx(0,-.084,d*.737,half*2-.008,.162,1.466,road),bx(0,-.061,d*1.417,2.833,.155,.138,lip),
   bx(0,.002,d*.751,.079,.011,.624,cream)];
  for(let j=-3;j<=3;j++)A.push(bx(j*.362,.006,d*1.309,.315,.122,.279,cream),bl(j*.362,.038,d*1.309,.302,.114,.25,white));
  asset(s>0?'upper':'lower',A)
 }
 asset('eye',[bl(0,0,0,.813,.769,.731,white),bl(0,.096,-.291,.424,.453,.19,'#185876'),bl(0,.099,-.353,.297,.319,.128,black),bl(-.062,.173,-.417,.093,.101,.048,white)]);
 asset('brow',[bl(0,0,0,.771,.126,.174,rubber)]);
 asset('bulge',[bl(0,0,0,1.282,.711,1.4,road),bl(.06,.312,0,.089,.081,.583,cream)]);
 asset('puff',[bl(0,0,0,.402,.466,.416,ice),bl(.19,.06,0,.286,.299,.308,white),bl(-.147,.053,0,.295,.314,.272,white)]);
 const trees=[];
 for(let i=-8;i<=8;i++){
  const x=i*1.137,z=5.188+Math.cos(i*2.04)*.746,k=1.05+.34*Math.sin(i*2.74+1.12);
  if(Math.abs(x)<2.04)continue;
  trees.push(cy(x,k*.72,z,.131,1.56*k,wood,zero,.175,8));
  for(let j=0;j<3;j++)trees.push(cy(x,k*(1.4+j*.579),z,.037,1.614*k,['#1b7042','#3b944d','#6dbc4c'][j],zero,(.94-j*.114)*k,9));
 }
 asset('grove',trees);
 asset('ping',[ring(0,0,0,.276,.019,gold)]);
}
