import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,sign,navy,white,gold,cream,ice,black,orange} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const {PI,sin,cos}=Math,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat(),pair=f=>sides.flatMap(f);
const teal='#008888',peach='#ffb05d',blue='#39c6e3',red='#d12544',pink='#f95067',ruby='#841f40',violet='#7335de',lilac='#a772f2',plum='#472274',ochre='#b96523',wood='#784034',bark='#54253b',ink='#191439',mint='#9af4c3',pear='#85d047',leaf='#269558';
const ball=(x,y,z,w,h,d,c,r=zero)=>[new T.SphereGeometry(1,10,6).scale(w/2,h/2,d/2),x,y,z,c,r];
function tube(points,w,c,n=12){let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return [new T.TubeGeometry(curve,n,w,6,false),0,0,0,c,zero]}
export function models(){
 asset('glint',[ball(0,0,0,.024,.134,.022,gold),ball(0,0,0,.101,.023,.018,cream)]);
 asset('cab',[bx(0,.381,0,1.298,.179,2.173,navy),bx(0,.787,.426,1.384,.759,1.132,'#1489c4'),bx(0,1.508,.447,1.427,.114,1.139,teal),bx(0,1.108,.991,1.372,.101,.036,blue),bx(0,.657,1.046,1.376,.353,.193,blue),bx(0,.381,1.146,1.478,.143,.134,cream),...seq(4,i=>[bx(0,.544+.076*i,1.151,.649,.036,.025,navy)]),bx(0,.798,-.586,1.314,.807,1.091,orange),...pair(s=>[disc(s*.492,.671,1.162,.12,.042,cream),disc(s*.494,.674,1.184,.082,.016,gold),bx(s*.648,1.289,.916,.081,.458,.092,teal),bx(s*.633,1.289,-.015,.087,.467,.101,teal),bx(s*.725,.864,.437,.106,.522,.744,teal),bx(s*.722,.945,.474,.154,.087,.262,cream),bx(s*.696,.906,-.53,.087,.29,.887,gold),bx(s*.806,1.211,.912,.153,.224,.112,navy)])]);
 asset('wheel',[cy(0,0,0,.284,.169,ink,[0,0,D],.284,16),...pair(s=>[cy(.089*s,0,0,.174,.018,cream,[0,0,D],.174,12),cy(.102*s,0,0,.103,.021,teal,[0,0,D],.103,12),bx(.119*s,.119,0,.012,.052,.028,red)])]);
 asset('signal',[cy(0,.689,0,.059,1.378,navy),cy(0,.089,0,.206,.178,navy),bx(0,1.777,0,.506,1.271,.334,gold),bx(0,1.776,.166,.443,1.194,.067,ink),...seq(3,i=>[disc(0,2.144-i*.371,.211,.17,.074,navy),disc(0,2.144-i*.371,.259,.141,.037,[red,ochre,teal][i])])]);
 asset('redlamp',[disc(0,0,0,.143,.039,'#ff2336'),disc(-.038,.039,.023,.048,.009,'#ff9998')]);
 for(let [i,c] of [red,leaf].entries())asset('button'+i,[disc(0,0,0,.117,.076,c),ring(0,0,.033,.103,.011,i?pear:pink),...pair(s=>pair(t=>[disc(.028*s,.028*t,.043,.014,.011,ink)]))]);
 asset('cover',[bx(0,0,0,.539,.456,.076,navy),bx(0,-.194,.041,.537,.042,.028,teal)]);
}
