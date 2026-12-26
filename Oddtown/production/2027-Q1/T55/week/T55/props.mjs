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
 asset('paper',[bx(0,0,-.074,1.831,2.459,.128,teal),bx(0,0,0,1.727,2.381,.039,cream),...seq(11,i=>[bx(.023,.974-.189*i,.022,1.571,.007,.005,'#8bbcd3')]),bx(-.667,0,.024,.012,2.256,.005,pink),...seq(8,i=>[ring(-.84,.941-.268*i,.016,.097,.019,navy,[D,0,0])])]);
 asset('pencil',[cy(0,.038,0,.009,.076,ink,zero,.021,6),cy(0,.117,0,.058,.137,peach,zero,.014,6),cy(0,.647,0,.064,.977,gold,zero,.064,6),bx(0,.648,.053,.018,.983,.019,orange),cy(0,1.169,0,.072,.093,navy),cy(0,1.264,0,.068,.107,pink)]);
 asset('rubber',[bx(0,0,0,.374,.177,.104,pink),bx(-.041,0,0,.19,.193,.117,teal)]);
 asset('desk',[bx(0,.633,0,3.459,.139,1.316,wood),bx(0,.719,0,3.483,.04,1.339,peach),...pair(s=>[bx(s*1.489,.301,0,.121,.602,.798,wood)])]);
 const words=['I','HATE','MATH.','MATH','HATES','YOU','TOO.','WHY?','YOU ALWAYS','LEAVE MY','ANSWERS','BLANK.','3 + 4 =','5 + 2 =','9 − 1 =','7','MATH'];
 for(let [i,str] of words.entries())asset('word'+i,sign(str,.078*str.length+.06,.167,cream,(i>=3&&i<=6||i>=8&&i<12)?ruby:navy,cream));
 for(let i=0;i<2;i++){
  let star=new T.Shape();
  for(let j=0;j<10;j++){let a=j*PI/5,r=j%2?.087:.197;star[j?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)}
  star.closePath();asset('star'+i,[[new T.ExtrudeGeometry(star,{depth:.031,bevelThickness:.019,bevelSize:.011,bevelSegments:2}),0,0,0,i?pink:gold,zero]])
 }
}
