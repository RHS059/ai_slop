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
 for(let i=0;i<2;i++){
 let c=i?teal:ochre;
 const half=s=>[bx(s*.526,0,0,.099,1.336,.091,c),bx(s*.494,0,.055,.025,1.279,.022,gold),...pair(j=>[bx(s*.265,j*.637,0,.533,.104,.087,c),bx(s*.252,j*.606,.046,.503,.018,.026,gold),disc(s*.529,j*.629,.062,.034,.027,cream)])];
 asset('frame'+i,[...half(-1),...half(1)]);
 if(i)for(let s of sides)asset('half'+s,half(s));
 }
 for(let s of sides){
 let pts=seq(9,j=>[[s*.824*j/8-s*.553,-.287+.244*(j/8)**2+.083*s*j/8,.079]]);
 asset('photo'+s,[bx(0,0,-.047,.97,1.171,.047,blue),bx(0,0,-.012,.958,1.119,.048,cream),...seq(6,i=>[ball(.181*i-.451,.526,.024,.213,.181+.193*cos(1.51*i)**2,.157,wood)]),ball(-s*.119,.134,.063,.132,.181,.097,ink),ball(-s*.149,.167,.114,.041,.044,.026,white),tube(pts,.041,ink,12),ball(.172*s,-.071,.048,.154,.086,.061,'#ffa37a')])
 }
 asset('table',[bx(0,.314,0,2.63,.638,.812,teal),bx(0,.689,0,2.739,.116,.959,peach),...sign('PRIZES',1.379,.381,cream,navy).map(v=>{v[2]+=.342;v[3]+=.427;return v})]);
 asset('cup',[cy(0,.049,0,.271,.094,navy),cy(0,.129,0,.202,.067,gold),cy(0,.249,0,.076,.26,orange),cy(0,.537,0,.281,.387,gold,zero,.119,12),cy(0,.732,0,.304,.057,peach),...pair(s=>[ring(s*.231,.535,0,.141,.033,gold)])]);
 asset('ribbon',[disc(0,0,0,.189,.066,ruby),disc(0,0,.039,.155,.031,red),disc(0,0,.065,.097,.022,gold),...pair(s=>[bx(s*.099,-.203,-.037,.116,.341,.031,pink,[0,0,.341*s])])]);
 asset('tape',[bx(0,0,0,.316,.131,.019,'#ffe79b'),bx(.08,0,.016,.026,.126,.015,white)]);
 asset('finger',[bx(0,0,0,.174,.232,.201,white),bx(.023,.119,.064,.081,.126,.095,cream)]);
 asset('spool',[ring(0,0,0,.172,.064,gold),ring(0,0,.049,.133,.021,cream)]);
}
