import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,sign,navy,white,gold,cream,ice,black,orange} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const {PI,sin,cos,abs}=Math,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat(),pair=f=>sides.flatMap(f);
const teal='#008888',peach='#ffb05d',blue='#39c6e3',red='#d12544',pink='#f95067',ruby='#841f40',violet='#7335de',lilac='#a772f2',plum='#472274',ochre='#b96523',wood='#784034',bark='#54253b',ink='#191439',mint='#9af4c3',pear='#85d047',leaf='#269558';
const ball=(x,y,z,w,h,d,c,r=zero)=>[new T.SphereGeometry(1,10,6).scale(w/2,h/2,d/2),x,y,z,c,r];
function tube(points,w,c,n=12){let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return [new T.TubeGeometry(curve,n,w,6,false),0,0,0,c,zero]}
export function models(){
 asset('glint',[ball(0,0,0,.024,.134,.022,gold),ball(0,0,0,.101,.023,.018,cream)]);
 const label=(t,x,y,z,w,h,c=cream,f=navy)=>sign(t,w,h,c,f).map(v=>{v[1]+=x;v[2]+=y;v[3]+=z;return v});
 asset('tray',[bx(0,0,0,1.708,.058,1.096,'#7794ad'),bx(0,.035,0,1.573,.024,.941,cream),...pair(s=>[bx(s*.856,.044,0,.059,.116,1.153,navy),bx(0,.044,s*.567,1.768,.116,.041,navy),bx(s*.914,.075,0,.238,.054,.321,red)])]);
 asset('counter',[bx(0,.324,0,3.851,.647,1.506,teal),bx(0,.691,0,3.901,.101,1.559,peach)]);
 for(let [i,c] of [peach,orange,ochre].entries())asset('roll'+i,[ball(0,.134,0,.462,.281,.54,c),...seq(3,j=>[ball(0,.266-.023*abs(j-1),.104*(j-1),.261,.045,.04,i===2?cream:wood,[0,-.357,0])]),...(i===1?[ball(.09,.267,.099,.122,.087,.127,red)]:[])]);
 asset('tomorrow',[...sign('TOMORROW',1.648,.403,ruby,cream),...pair(s=>[bx(s*.692,-.336,-.043,.053,.557,.041,wood)])]);
 asset('apron',[bx(0,-.076,0,.781,.682,.097,red),bx(0,-.131,.054,.482,.291,.043,pink),...pair(s=>[bx(s*.284,.321,0,.103,.36,.044,red)]),bx(0,.463,0,.632,.079,.063,red),...label('DAD',0,-.108,.088,.337,.164,cream,red)]);
 asset('flour',[bx(0,.406,0,.778,.812,.56,cream),bx(0,.077,0,.81,.121,.581,ruby),bx(0,.762,0,.81,.114,.581,ruby),...label('FLOUR',0,.418,.294,.684,.234,teal,white)]);
 asset('flap',[bx(0,0,.156,.801,.062,.314,peach)]);
 asset('dust',[ball(0,0,0,.31,.271,.272,cream),ball(.087,.056,0,.217,.222,.168,white),ball(-.118,.036,0,.182,.15,.191,white)]);
 asset('lamp',[disc(0,0,0,.839,.199,ochre),disc(0,0,.101,.786,.091,gold),disc(0,0,.16,.723,.067,cream),disc(0,0,.202,.654,.045,white),bx(0,-.866,0,.141,.857,.121,teal)]);
 for(const n of [1,24]){
 let sheet=new T.Shape();sheet.moveTo(-.736,-.426);sheet.lineTo(-.736,.426);sheet.lineTo(.736,.426);sheet.lineTo(.736,-.426);sheet.closePath();
 for(let i=0;i<n;i++){
  let h=new T.Path(),j=i%8,x=n===1?.012:(Math.floor(i/8)-1)*.438+.157*cos(j*PI/4),y=n===1?.035:.177*sin(j*PI/4);
  h.absellipse(x,y,n===1?.046:.041,n===1?.046:.053,0,PI*2,false,j*PI/4);
  sheet.holes.push(h);
 }
 asset('sheet'+n,[[new T.ExtrudeGeometry(sheet,{depth:.016,bevelEnabled:false,curveSegments:4}),0,0,0,'#ffe2ac',zero],...pair(s=>[bx(0,.393*s,.019,1.376,.017,.011,red),bx(.687*s,0,.019,.017,.793,.011,red)])]);
 }
}
