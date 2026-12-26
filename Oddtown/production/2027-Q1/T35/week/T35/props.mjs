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
 asset('plinth',[bx(0,.093,0,2.14,.184,1.493,navy),bx(0,.371,0,1.99,.411,1.354,teal),bx(0,.613,0,2.14,.112,1.516,navy),bx(0,.669,0,2.18,.049,1.556,gold),...sign('GILT',1.344,.298,gold,ink).map(v=>{v[2]+=.373;v[3]+=.697;return v})]);
 asset('hat',[cy(0,-.183,0,.282,.349,ink,zero,.247,18),cy(0,-.077,0,.294,.091,plum),cy(0,-.043,0,.296,.03,gold),cy(0,-.009,0,.421,.049,ink),cy(0,.023,0,.27,.021,black),ring(0,.034,0,.265,.029,plum,[D,0,0])]);
 asset('penny',[cy(0,0,0,.112,.027,ochre,[D,0,0],.112,12),cy(0,0,.018,.088,.013,peach,[D,0,0],.088,12),bx(0,.002,.028,.023,.113,.012,wood),bx(-.015,.041,.028,.038,.021,.012,wood),bx(0,-.046,.028,.061,.017,.012,wood)]);
 asset('camera',[bx(0,0,0,.734,.463,.243,navy),bx(0,.161,.006,.755,.119,.247,cream),bx(-.226,.244,.03,.131,.077,.091,red),bx(.149,.263,.04,.199,.136,.122,ink),bx(.148,.273,.108,.147,.071,.022,blue),disc(0,-.019,.172,.22,.208,ink),disc(0,-.019,.277,.207,.051,cream),disc(0,-.019,.313,.166,.047,teal),disc(0,-.019,.342,.129,.037,navy),disc(-.054,.034,.361,.043,.016,ice)]);
 asset('fly',[ball(0,0,0,.136,.089,.092,ink),...pair(s=>[ball(s*.028,.01,.035,.046,.05,.044,red),ball(s*.061,.052,-.003,.093,.048,.028,ice,[0,0,s*.597]),bx(.053*s,-.027,0,.014,.069,.021,ink,[0,0,s*.671])])]);
 asset('picture',[...pair(s=>[bx(s*.592,0,0,.082,1.403,.033,cream),bx(0,s*.653,0,1.235,.116,.033,cream)]),bx(0,-.669,0,.563,.038,.042,gold)]);
}
