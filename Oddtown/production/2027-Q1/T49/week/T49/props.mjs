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
 asset('counter',[bx(0,.336,0,3.26,.68,1.319,teal),bx(0,.734,0,3.289,.109,1.393,peach),...pair(s=>[bx(.786*s,.363,.665,1.423,.468,.056,mint)])]);
 asset('toast',[bx(0,0,0,.431,.451,.113,ochre),ball(0,.189,0,.51,.241,.132,ochre),bx(0,0,.063,.368,.391,.031,peach),ball(0,.165,.064,.426,.192,.051,peach),bx(-.013,.026,.087,.166,.128,.021,gold,[0,0,.273])]);
 asset('toaster',[bx(0,.196,0,.689,.383,.437,red),bx(0,.06,0,.721,.065,.446,ruby),bx(0,.388,0,.696,.059,.441,cream),bx(0,.425,.046,.557,.027,.166,ink),disc(-.202,.216,.235,.071,.055,gold),disc(.184,.212,.24,.092,.061,cream)]);
 asset('butter',[bx(0,.041,0,.644,.068,.414,ice),bx(0,.169,0,.439,.213,.272,gold),bx(.12,.274,0,.022,.017,.255,ochre)]);
 asset('day',sign('MONDAY',1.015,.284,cream,red));
 for(let i=1;i<=4;i++)asset('n'+i,sign(''+i,.256,.288,red,white));
 for(let j=0;j<2;j++){
 let c=j?teal:ruby,k=j?mint:gold;
 asset('piece'+j,[bx(0,.032,0,2.529,.052,.184,c),...pair(s=>[bx(1.108*s,.061,0,.061,.014,.182,k)]),bx(0,.061,0,.056,.013,.056,k,[0,PI/4,0])]);
 asset('roll'+j,[cy(0,0,0,.238,2.529,c,[0,0,D],.238,14),...pair(s=>[cy(1.1*s,0,0,.245,.063,k,[0,0,D]),ring(1.264*s,0,0,.144,.025,k,[0,D,0])]),bx(0,.235,0,2.525,.024,.056,k)]);
 }
 asset('steps',[bx(0,.12,0,3.683,.24,1.646,wood),bx(0,.264,0,3.739,.068,1.601,ochre),bx(0,.417,-.291,3.691,.271,.932,teal),bx(0,.574,-.291,3.739,.059,.961,mint)]);
 asset('lunch',[bx(0,0,0,.614,.426,.33,red),bx(0,.164,0,.62,.063,.34,cream),bx(0,.334,0,.321,.064,.085,navy),...pair(s=>[bx(.138*s,.248,0,.057,.161,.091,navy)]),bx(0,.089,.178,.084,.103,.039,gold),disc(0,-.059,.184,.074,.03,cream)]);
 asset('sandwich',[...pair(s=>[bx(0,s*.075,0,.442,.068,.355,peach),bx(0,s*.115,0,.425,.034,.346,cream)]),bx(0,-.032,0,.433,.043,.382,leaf,[0,.149,0]),bx(0,.022,0,.484,.048,.373,gold,[0,-.339,0]),disc(0,.012,.141,.093,.073,red)]);
}
