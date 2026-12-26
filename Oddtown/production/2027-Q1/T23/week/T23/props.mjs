import {asset,cy,bx,bl,disc,ring,sign,zero as z,image,ink,panel,half as h,red,navy,cream,gold,blue,green,brown,white,orange,cyan,gray} from '../kit.mjs';
import * as T from '../../key/studio/vendor/three.module.min.js';
const wood='#cb8852',teal='#117779',aqua='#52cadd',dark='#143550';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat(),sides=f=>[-1,1].flatMap(f);
const tag=(t,x,y,d,w,k,bg,fg)=>sign(t,w,k,bg,fg).map(([g,X,Y,Z,...rest])=>[g,x+X,y+Y,d+Z,...rest]);
function atlasPage(){
 return image(1450,970,(g,w,d)=>{
  g.fillStyle='#fff1c8';g.fillRect(0,0,w,d);g.fillStyle='#91d5d7';g.fillRect(42,46,w-84,d-92);
  g.strokeStyle='#bce6df';g.lineWidth=3;
  for(let i=1;i<19;i++){g.beginPath();g.moveTo(42+72*i,47);g.lineTo(42+72*i,d-46);g.stroke()}
  for(let i=1;i<12;i++){g.beginPath();g.moveTo(43,46+73*i);g.lineTo(w-42,46+73*i);g.stroke()}
  const land=(pts,c)=>{
   g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();
   for(const [co,l] of [['#6bb9be',27],['#397793',12],['#ffea95',6]]){g.strokeStyle=co;g.lineWidth=l;g.stroke()}
   g.fillStyle=c;g.fill();
  };
  land([[52,55],[431,55],[482,121],[411,174],[478,232],[385,273],[363,321],[301,372],[258,405],[308,492],[221,455],[119,489],[158,560],[217,609],[97,611],[52,537]],'#91bd5d');
  land([[232,554],[344,531],[411,577],[479,624],[535,654],[481,741],[417,766],[348,907],[255,897],[288,768],[220,679],[187,631]],'#8db467');
  land([[1134,55],[1398,55],[1398,909],[1246,901],[1274,717],[1172,625],[1056,621],[991,515],[1037,389],[1147,351],[1168,287],[1101,239],[1153,208],[1089,148]],'#dbbe6e');
  land([[509,56],[741,56],[719,126],[646,196],[592,174]],cream);
  for(const [x,y] of [[598,641],[965,339],[408,427],[1063,227],[429,424]]){g.fillStyle='#639354';g.beginPath();g.arc(x,y,13,0,Math.PI*2);g.fill()}
  g.strokeStyle=navy;g.strokeRect(40,44,w-80,d-88);
  ink(g,'ATLANTIC',733,313,568,95,navy);ink(g,'O C E A N',733,392,489,52,navy);ink(g,'12',w-86,d-77,56,45,navy);
  g.translate(1245,155);g.strokeStyle=navy;g.lineWidth=4;g.beginPath();g.arc(0,0,68,0,2*Math.PI);g.stroke();
  for(let i=0;i<4;i++){g.fillStyle=i===0?red:navy;g.beginPath();g.moveTo(-23,0);g.lineTo(0,-84);g.lineTo(23,0);g.fill();g.rotate(h)}
 });
}
export function props(){
 asset('atlas',[bx(0,0,-.072,2.081,1.438,.104,red),bx(0,0,.006,2.021,1.384,.118,cream),
 bx(0,0,-.114,.156,1.458,.139,brown),panel(0,0,.069,2.008,1.361,atlasPage()),
 bx(0,0,.073,.009,1.37,.004,'#7daaaa'),bx(-.66,-.723,-.076,.146,.268,.029,red)]);
 asset('wave',[bl(0,0,0,1.345,.438,.035,'#29a9c2'),...seq(23,i=>{const a=i*2.4,r=Math.sqrt(i/24);return [bx(.611*r*Math.sin(a),.194*r*Math.cos(a),.021,.023+(i%5)*.017,.006,.004,white)]})]);
 asset('cup',[cy(0,0,0,.221,.399,teal,z,.161,22),cy(0,.028,0,.218,.108,cream,z,.198,22),cy(0,.202,0,.222,.023,cream),
 cy(0,.216,0,.202,.004,navy),ring(0,.217,0,.221,.017,gold,[h,0,0]),ring(.237,.016,0,.122,.032,teal),cy(0,-.206,0,.151,.03,cream),
 ...tag('RAIN',0,.026,.222,.287,.121,navy,cream)]);
 asset('stall',[bx(0,.431,0,4.737,.872,.734,teal),bx(0,.916,0,4.914,.127,.881,wood),...seq(20,i=>[bx((i-9.5)*.224,.439,.369,.198,.731,.043,i%2?teal:'#2a8e8e')]),...tag('WEATHER',0,.485,.419,1.262,.392,navy,cream)]);
 asset('rack',[bx(0,1.316,0,4.678,2.629,.499,brown),...seq(6,j=>[bx(0,.091+j*.441,.271,4.761,.073,.549,wood),...seq(29,i=>{const a=.232+.048*((i+3*j)%4);return [bx((i-14)*.154,.129+j*.441+a/2,.329,.148,a,.362,[navy,teal,red,blue,'#5ba773',wood,gold][(i*3+j)%7]),bx((i-14)*.154,.185+j*.441,.514,.103,.016,.011,cream)]})]),...sides(s=>[bx(s*2.318,1.299,.276,.117,2.612,.564,wood)]),...tag('GEOGRAPHY',0,2.463,.634,2.316,.396,navy,gold)]);
 asset('desk',[bx(0,.742,0,4.887,.103,.964,brown),bx(0,.814,0,4.931,.079,.996,wood),...sides(s=>[bx(s*1.827,.362,0,.148,.724,.775,teal)])]);
 asset('inkdrop',[bl(0,0,0,.126,.174,.129,cyan),cy(0,.097,0,.002,.111,cyan,z,.06),bl(-.026,.015,.059,.032,.062,.014,white)]);
 asset('puddle',[ring(0,0,0,.214,.014,aqua,[h,0,0])]);
 asset('splash',[...seq(15,i=>[bl(Math.sin(i*2.4)*.382,.114*(i%4),Math.cos(i*2.4)*.09,.057,.119,.063,aqua,[0,0,.356*Math.cos(i)])])]);
 asset('storm',[...seq(11,i=>{const x=Math.cos(2.4*i),y=Math.sin(i*.89);return [[new T.DodecahedronGeometry(.441).scale(1.3,1.059,1),x*.78,y*.174,Math.sin(2.4*i)*.286,['#576684','#7c8eab','#596582'][i%3],[i*.78,i,0]]]})]);
 asset('sail',[cy(0,.07,0,.346,.139,red,z,.272,9),cy(0,.467,0,.022,.735,wood),bx(.141,.479,0,.223,.449,.037,cream,[0,0,.214]),bx(-.117,.404,0,.165,.306,.035,gold,[0,0,-.219]),bx(.112,.829,0,.212,.102,.031,red)]);
 asset('sun',[disc(0,0,0,.223,.14,gold),...seq(10,i=>{const a=i*Math.PI/5;return [bx(.313*Math.cos(a),.313*Math.sin(a),0,.111,.045,.065,gold,[0,0,a])]})]);
 asset('post',[...tag('ONE CUP',0,.324,0,.955,.327,navy,white),...tag('RAIN   5¢',0,-.063,0,.955,.327,cream,teal)]);
}
