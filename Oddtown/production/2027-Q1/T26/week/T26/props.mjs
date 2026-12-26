import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,sign,navy,white,gold,cream,ice,black,orange} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const red='#c01c42',wine='#740d35',coral='#ff5247',mint='#68ddbc',sea='#087f82',dark='#103253',teak='#783428',paper='#fff7de',brass='#c68125',lemon='#ffeb72',ink='#170f25',box='#cb7438';
function label(txt,x,y,z,w,h,bg,fg){return sign(txt,w,h,bg,fg,fg).map(s=>{s[1]+=x;s[2]+=y;s[3]+=z;return s})}
const rounded=(x,y,z,w,h,d,r,col)=>{
 const g=new T.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let q=new T.Vector3().fromBufferAttribute(p,i),c=q.clone().clamp(new T.Vector3(-w/2+r,-h/2+r,-d/2+r),new T.Vector3(w/2-r,h/2-r,d/2-r));q.sub(c).normalize().multiplyScalar(r).add(c);p.setXYZ(i,q.x,q.y,q.z)}
 g.computeVertexNormals();return [g,x,y,z,col,zero]
}
function molar(){
 const enamel='#fffefe';
 let m=[rounded(0,.061,0,.437,.306,.328,.128,enamel)];
 for(let i of sides){
  m.push(bl(.095*i,.141,0,.262,.201,.317,enamel),bl(.109*i,-.096,0,.154,.348,.213,enamel,[0,0,-.143*i]),
   bl(.089*i,.083,.162,.057,.088,.029,ink),bl(.089*i-.008,.101,.176,.018,.023,.011,white),
   bl(.129*i,.028,.149,.062,.031,.023,'#ff93a6',[0,.29*i,0]));
 }
 const line=new T.CatmullRomCurve3([new T.Vector3(-.05,.035,.168),new T.Vector3(0,.01,.171),new T.Vector3(.05,.035,.168)]);
 m.push([new T.TubeGeometry(line,15,.009,7,false),0,0,0,ink,zero]);
 asset('molar',m);asset('mitt',[bl(0,0,0,.09,.112,.097,white)]);
}
export function models(){
 molar();
 asset('glint',[cy(0,0,0,.003,.175,lemon,[0,0,-.03],.003,6),bl(0,0,0,.038,.178,.032,lemon),bl(0,0,0,.127,.035,.035,gold)]);
 const coin=[disc(0,0,0,.181,.039,brass)];
 for(const s of sides)coin.push(disc(0,0,.022*s,.168,.01,gold),ring(0,0,.029*s,.148,.009,lemon),bx(0,0,.029*s,.031,.181,.014,brass),bx(-.018,.062,.03*s,.065,.033,.012,brass,[0,0,.61]),bx(0,-.085,.029*s,.106,.021,.015,brass));
 asset('coin',coin);
 const slip=[bx(0,0,0,.464,.673,.019,paper),...label('RENT',0,.21,.01,.416,.132,dark,lemon),...label('BOX 6',0,.065,.01,.384,.112,paper,navy),...label('PAID',0,-.183,.011,.387,.119,'#087a69',paper)];
 for(let j=0;j<17;j++)slip.push(bx((j-8)*.023,-.047,.011,.006+.004*(j%3),.083,.01,navy));
 asset('slip',slip);
 asset('counter',[bx(0,.445,.973,3.45,.89,.784,teak),bx(0,.929,.973,3.6,.083,.957,'#d98839'),bx(0,.835,1.381,3.537,.036,.033,gold),...label('DEPOSITS',0,.578,1.392,1.13,.281,navy,cream)]);
 const wall=[bx(0,.125,0,2.42,.25,.553,dark),bx(0,2.339,0,2.42,.115,.55,dark),bx(0,1.291,-.238,2.31,2.13,.128,navy)];
 for(let col=-1;col<2;col++)for(let r of [0,1,2]){
  const x=col*.774,y=.604+.67*r;
  if(col===0&&r===1)continue;
  wall.push(bx(x,y,0,.74,.628,.421,'#466888'),bx(x,y,.218,.701,.596,.048,'#6995ae'),disc(x,y+.022,.245,.107,.017,brass),ring(x,y+.022,.262,.07,.017,gold),bx(x,y-.06,.277,.05,.043,.069,gold));
 }
 asset('vault',wall);asset('safeDoor',[bx(.369,0,0,.74,.632,.083,sea),...label('6',.34,0,.054,.304,.341,navy,lemon),disc(.63,0,.078,.061,.089,gold),cy(.011,0,.026,.046,.661,gold)]);
 let apartment=[bx(0,-.056,0,3.225,.111,2.641,teak),bx(0,1.55,-1.13,3.225,3.15,.101,'#167479'),bx(0,.174,-1.066,3.225,.332,.05,dark),bx(0,.331,-1.03,3.225,.027,.062,gold)];
 for(let s of sides)apartment.push(bx(1.53*s,.99,0,.114,2.014,2.593,sea),bx(s*1.288,.915,1.116,.493,1.875,.153,navy),bx(s*1.049,.924,1.208,.066,1.908,.087,brass));
 for(let j=0;j<10;j++)apartment.push(bx(0,.004,-.972+j*.237,3.176,.014,.229,j%2?'#c77b43':'#d78a4b'));
 apartment.push(bx(0,1.816,1.116,2.424,.292,.23,navy),...label('6',0,1.835,1.249,.263,.219,navy,lemon),cy(0,1.663,1.126,.038,2.305,gold,[0,0,D]),cy(0,.016,.178,.776,.014,wine),cy(0,.028,.178,.728,.012,'#ef7951'),cy(0,.037,.178,.698,.01,wine),ring(0,.044,.178,.57,.012,'#ec9e51',[D,0,0]));
 for(let i=-7;i<8;i++)apartment.push(bx(i*.195,1.161,-1.06,.008,1.618,.016,'#37a58b'));
 // Framed crescent and inset stars above the miniature reading chair.
 apartment.push(bx(-.405,1.294,-1.024,.598,.541,.079,brass),bx(-.405,1.294,-.971,.549,.492,.036,navy),disc(-.475,1.322,-.95,.153,.024,lemon),disc(-.402,1.374,-.931,.15,.022,navy));
 for(let i=0;i<4;i++)apartment.push(disc(-.262+.064*Math.sin(4*i),1.144+.068*i,-.925,.012,.014,cream));
 for(const part of apartment)if(part[3]<-.90&&part[2]>.03)part[3]+=.325;asset("suite",apartment);
 let curtain=[];for(let j=0;j<12;j++)curtain.push(cy(.048+j*.09,-.777,.046*Math.sin(j*2.33),.073,1.548,j%2?red:'#df2645',zero,.075,12),cy(.048+j*.09,-1.479,.046*Math.sin(j*2.33),.079,.039,gold,zero,.079,12));
 asset('velvet',curtain);
 let chair=[rounded(0,.482,-.245,.736,.899,.212,.105,'#ec4b3d'),rounded(0,.295,.009,.651,.158,.58,.07,'#ff9b4a')];
 for(let i of sides){chair.push(rounded(.37*i,.384,.022,.135,.295,.586,.066,'#f35235'));for(let j of sides)chair.push(cy(.264*i,.147,.173*j,.052,.24,teak))}
 asset('chair',chair);
 asset('table',[cy(0,.379,0,.232,.051,teak),cy(0,.19,0,.053,.38,brass),cy(0,.051,0,.149,.066,teak)]);
 asset('lamp',[cy(0,.025,0,.107,.05,brass),cy(0,.168,0,.016,.285,brass),bl(0,.303,0,.112,.14,.11,lemon),cy(0,.369,0,.103,.189,'#ffd73d',zero,.171,20),cy(0,.277,0,.176,.021,'#ff9632'),cy(0,.46,0,.104,.017,brass),bl(0,.495,0,.036,.078,.036,gold)]);
 asset('pull',[cy(0,-.085,0,.005,.172,brass),bl(0,-.19,0,.041,.046,.041,lemon)]);
 const news=[bx(0,0,0,.588,.373,.022,paper),...label('DAILY',0,.091,.009,.514,.118,paper,navy)];
 for(let x of [-.18,0,.18])for(let j=0;j<6;j++)news.push(bx(x,-.015-j*.025,.017,j===5?.107:.145,.011,.008,j===0?navy:'#587a87'));
 news.push(bx(0,-.065,.021,.146,.116,.009,sea),disc(0,-.065,.027,.038,.012,gold));
 asset('daily',news);
 asset('sock',[cy(0,.029,0,.057,.224,red),cy(0,.129,0,.063,.043,ice),cy(0,.054,0,.059,.026,mint),cy(0,.002,0,.059,.026,mint),bl(.045,-.082,0,.197,.108,.114,red),bl(.116,-.081,0,.064,.097,.102,cream)]);
 asset('box',[bx(0,.063,0,.63,.026,.51,box)]);
 asset('flap',[bx(0,.18,0,.638,.363,.023,'#d99250'),bx(0,.337,.01,.64,.036,.018,'#f4c080'),bx(0,.203,.012,.205,.062,.017,'#8b4223')]);
 asset('end',[bx(0,.179,0,.509,.357,.023,box)]);
 const smile=[bl(0,0,0,.306,.121,.049,'#42142a'),bl(0,-.032,.014,.172,.047,.022,'#e35670')];
 for(let i of [-2,-1,1,2])smile.push(rounded(.053*i,.009+.004*i*i,.022,.051,.062,.023,.01,white));
 asset('smile',smile);
}
