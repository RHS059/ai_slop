import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,ring,disc,HALF,zero,gold,white,ice,orange} from '../shapes.mjs';
const caramel='#cf742e',creamPaw='#fff6df',fur='#ec913f',choc='#642e20',black='#150f18',glint='#ffde5e',brass='#bd6518',leather='#ed0932',steel='#b6dfea';
const axis=[0,0,HALF],sides=[-1,1];
function rod(a,b,r,c){
 const mid=a.map((v,i)=>(v+b[i])/2),v=new T.Vector3(...b).sub(new T.Vector3(...a));
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
 return cy(...mid,r,v.length(),c,new T.Euler().setFromQuaternion(q).toArray().slice(0,3),r,12)
}
export function buildProps(){
 // Copper coin with a raised gold paw on both faces.
 const penny=[disc(0,0,0,.112,.038,brass)];
 for(const s of sides){
  penny.push(disc(0,0,s*.019,.103,.009,orange),ring(0,0,s*.024,.096,.008,glint),
    disc(0,-.023,s*.025,.036,.009,glint));
  for(let i=-1;i<=1;i++)penny.push(disc(i*.04,.044-.013*Math.abs(i),s*.025,.015,.009,glint))
 }
 asset('penny',penny);
 asset('ripple',[ring(0,0,0,.39,.014,ice,[HALF,0,0]),ring(0,0,0,.19,.009,'#64d7ff',[HALF,0,0])]);
 asset('splash',[bl(0,0,0,.055,.124,.055,'#75dafe'),bl(.011,.023,.013,.038,.05,.032,white)]);
 asset('spark',[cy(0,.06,0,.001,.12,glint,zero,.042,5),cy(0,-.06,0,.042,.12,gold,zero,.001,5),
  cy(-.05,0,0,.001,.1,glint,axis,.031,5),cy(.05,0,0,.031,.1,gold,axis,.001,5)]);
 asset('pup',[bl(0,.331,0,.467,.418,.697,caramel),bl(0,.312,.131,.415,.412,.527,creamPaw),
  bl(0,.449,.214,.351,.326,.351,fur),cy(0,.475,.212,.204,.093,leather),
  ring(0,.479,.416,.033,.007,steel),disc(0,.411,.426,.051,.03,glint),
  disc(0,.411,.445,.034,.009,brass),disc(0,.411,.451,.022,.004,glint),
  bl(.005,.431,.464,.017,.017,.017,white)]);
 const head=[bl(0,0,0,.623,.539,.514,fur),bl(0,.071,.184,.143,.335,.134,creamPaw),
  bl(0,-.122,.238,.225,.139,.095,black),
  bl(0,-.168,.294,.119,.126,.044,'#ff5981'),bl(0,-.145,.317,.008,.056,.008,'#bc2556')];
 for(const s of sides)head.push(bl(.139*s,.053,.18,.179,.207,.133,choc),
  bl(.128*s,.045,.212,.128,.153,.116,black),bl(.128*s-.021,.072,.265,.045,.049,.031,white),
  bl(.128*s+.021,.026,.267,.018,.019,.012,'#ffedbd'),bl(.065*s,-.079,.229,.223,.142,.174,creamPaw),
  bl(.145*s,.159,.15,.083,.038,.044,choc,[0,0,-s*.31]));
 head.push(bl(0,-.031,.302,.131,.097,.083,black),bl(-.025,-.012,.337,.043,.022,.012,white));
 asset('head',head);
 asset('ear',[bl(0,-.129,0,.14,.355,.218,choc),bl(0,-.195,.069,.126,.195,.105,'#86402c')]);
 asset('leg',[cy(0,-.081,0,.083,.185,caramel,zero,.061),bl(0,-.17,.018,.16,.139,.204,creamPaw)]);
 asset('tail',[rod([0,0,0],[0,.094,-.133],.047,caramel),bl(0,.094,-.133,.104,.117,.115,fur),
  rod([0,.094,-.133],[0,.189,-.155],.052,creamPaw),bl(0,.19,-.155,.104,.1,.104,creamPaw)]);
 asset('loop',[ring(0,0,0,.165,.028,leather),bx(0,-.18,0,.079,.083,.046,brass),
  disc(0,-.176,.026,.019,.008,glint)]);
 asset('strap',[cy(0,0,0,.019,.2,leather,zero,.019,12),bl(0,.1,0,.038,.038,.038,leather)]);
 asset('clip',[ring(0,-.056,0,.048,.014,steel),bx(0,.001,0,.053,.073,.043,glint),ring(0,.058,0,.034,.012,steel)]);
 const coil=[bx(0,.003,0,.074,.478,.165,brass),disc(0,.006,.079,.025,.028,gold)];
 for(let i=0;i<3;i++)coil.push(ring(i*.041-.04,0,i*.05-.05,.214,.028,leather));
 coil.push(rod([-.209,0,0],[-.212,-.286,.052],.024,leather),ring(-.212,-.33,.052,.043,.016,steel),
  ring(.216,.222,.084,.142,.028,leather));
 asset('coil',coil)
}
// Street behind the reverse angles, outside the paved area and out of the foreground.
export function neighborhood(){
 const homes=[];
 for(let i=-2;i<=3;i++){
  const x=i*4,h=i%2?3.76:4.26,paint=['#759ecb','#edc15e','#79b4aa','#cc7959','#68a5c2','#bcc961'][i+2];
  homes.push(bx(x,h/2,0,3.86,h,3.88,paint),bx(x,h+.019,0,4.036,.203,4.045,'#28547a'),
   bx(x,.964,1.985,.953,1.856,.091,'#4f3232'),bl(x-.291,.89,2.052,.092,.092,.092,gold),
   bx(x,.095,2.046,1.21,.188,.532,'#c9cbcb'),bx(x,h-.166,1.999,3.846,.108,.156,creamPaw));
  for(const X of [-1.195,0,1.195])for(const Y of [.977,h-1.038]){
   if(!X&&Y<2)continue;
   homes.push(bx(x+X,Y,1.99,.843,1.131,.075,creamPaw),bx(x+X,Y,2.031,.707,.998,.026,'#2874a5'),
    bx(x+X,Y,2.051,.737,.045,.026,white),bx(x+X,Y,2.052,.043,.997,.026,white))
  }
  if(i%2===0)continue;
  const t=x-.779;
  homes.push(cy(t,1,3.26,.124,2,'#703d2a',zero,.185,9));
  for(const [dx,h,z,r,c] of [[.502,1.938,.083,.913,'#3f8c28'],[-.378,2.129,0,1.042,'#459c36'],[.071,2.869,-.048,1.089,'#69aa2c']]){
   homes.push([new T.IcosahedronGeometry(r,1),t+dx,h,3.26+z,c,zero])
  }
 }
 asset('homes',homes)
}
