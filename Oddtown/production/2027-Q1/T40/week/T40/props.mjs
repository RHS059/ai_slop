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
 const label=(t,x,y,z,w,h,c=cream,f=navy)=>sign(t,w,h,c,f).map(v=>{v[1]+=x;v[2]+=y;v[3]+=z;return v});
 asset('book',[bx(0,.055,0,4.62,.104,3.802,ruby),bx(0,.137,0,4.542,.103,3.702,peach),...pair(s=>[bx(s*1.129,.223,0,2.234,.097,3.687,cream),...seq(4,i=>[bx(1.124*s,.277,.053+i*.344,1.683-i*.135,.011,.042,ochre)]),bx(s*1.976,.279,1.615,.182,.014,.134,red)]),bx(0,.224,0,.091,.101,3.68,ochre),...seq(6,i=>[ball(-1.68+i*.113,.293,-.894+.13*cos(i),.657,.879-.128*i,.888,white)])]);
 asset('page',[...label('PANCAKES',0,.536,0,1.539,.354,cream,ruby),...label('6',.612,-.499,.027,.342,.361,red,cream),...seq(4,i=>[bx(-.061,.228-.139*i,.02,1.243-.081*i,.027,.015,wood)])]);
 asset('bookmark',[bx(0,0,0,.182,.965,.043,red),...pair(s=>[bx(s*.074,.014,0,.009,.928,.055,gold),bx(s*.043,-.485,0,.112,.127,.041,red,[0,0,-.693*s])]),disc(0,.344,.024,.051,.023,gold)]);
 asset('pin',[cy(0,0,0,.376,2.211,peach,[0,0,D]),...pair(s=>[cy(s*1.232,0,0,.101,.389,wood,[0,0,D]),cy(s*1.485,0,0,.167,.431,red,[0,0,D]),ball(s*1.699,0,0,.168,.33,.326,red)]),bx(0,.352,.104,2.172,.042,.093,ochre),bx(0,-.29,.211,2.172,.047,.093,ochre)]);
 asset('fridge',[bx(0,1.341,-.397,1.694,2.681,.966,teal),bx(0,1.673,.121,1.665,1.934,.176,'#7ee3df'),bx(0,.387,.117,1.662,.595,.18,'#6bcccc'),bx(-.675,1.598,.268,.081,.776,.124,navy),bx(-.665,.389,.272,.078,.261,.104,navy),...pair(s=>[disc(.581*s,2.421,.237,.089,.092,s<0?gold:red)]),...label('ICE',0,2.347,.23,.394,.197,teal,white)]);
 asset('home',[bx(0,0,0,.989,.818,.058,cream),bx(0,.014,.034,.889,.695,.043,blue),bx(0,-.195,.069,.869,.262,.047,pear),bx(0,-.066,.114,.402,.303,.097,cream),bx(0,-.123,.19,.103,.192,.072,teal),...pair(s=>[bx(.123*s,.143,.147,.342,.069,.176,red,[0,0,-.575*s]),bx(.13*s,-.027,.182,.079,.092,.03,blue)]),disc(-.309,.231,.093,.075,.026,gold),disc(.361,.353,.089,.076,.064,red)]);
 asset('pan',[cy(0,0,0,.547,.102,navy,zero,.487,24),cy(0,.055,0,.484,.031,black),bx(-.731,.008,0,.522,.076,.081,navy),bx(-.931,.026,0,.399,.101,.126,ruby)]);
 asset('cake',[cy(0,0,0,.433,.088,ochre),cy(0,.041,0,.429,.036,peach),cy(0,.063,0,.37,.02,orange),bx(.076,.099,.043,.161,.066,.144,gold,[0,.466,0]),bx(0,-.054,0,.731,.024,.714,cream),...sign('7',.393,.499,cream,red).map(v=>{v[2]=-.076-v[3];v[3]=0;v[5]=[D,0,0];return v}),...seq(4,i=>[ball(.249*cos(i*1.51),-.081,.272*sin(i*1.51),.086,.023,.124,ochre)])]);
 asset('plate',[cy(0,.046,0,.621,.086,ice,zero,.504),ring(0,.091,0,.55,.033,teal,[D,0,0])]);
 asset('counter',[bx(0,.358,0,3.675,.697,1.234,teal),bx(0,.732,0,3.753,.099,1.388,peach),...pair(s=>[bx(.847*s,.359,.632,1.608,.514,.037,mint),disc(.276*s,.48,.676,.063,.059,gold)])]);
}
