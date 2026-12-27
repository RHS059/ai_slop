import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,cy,disc,ring,sign,panel,image,ink,navy,white,gold,cream,ice,black,orange,blue,red,green,wood,brown,gray} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const {PI,sin,cos,abs}=Math;
const coral='#f64237',sea='#046090',turq='#19c8bb',moss='#73b733',lemon='#ffe753',butter='#fffac9',pink='#ee506b',dark='#152440',tan='#f7b244',toast='#bf591a',teal='#03817a',clay='#af4525';
const bl=(x,y,z,w,h,d,c,r=zero)=>[new T.SphereGeometry(1,10,7).scale(w/2,h/2,d/2),x,y,z,c,r];
const shift=(parts,x,y,z)=>parts.map(([g,a,b,c,...q])=>[g,a+x,b+y,c+z,...q]);
function shape(points,depth,c,x=0,y=0,z=0,r=zero,bevel=.0){
 const s=new T.Shape();s.moveTo(...points[0]);for(let p of points.slice(1))s.lineTo(...p);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});g.translate(0,0,-depth/2);
 return [g,x,y,z,c,r]
}
function link(a,b,d,c,n=9){
 const u=new T.Vector3(...b).sub(new T.Vector3(...a)),len=u.length();
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.normalize()),r=new T.Euler().setFromQuaternion(q).toArray().slice(0,3);
 return cy(...a.map((v,i)=>(v+b[i])/2),d,len,c,r,d,n)
}
const line=(p,d,c)=>p.slice(1).map((b,i)=>link(p[i],b,d,c));
function common(){
 asset('glint',[bl(0,0,0,.039,.185,.022,butter),bl(0,0,0,.142,.039,.023,lemon)]);
 asset('crumb',[bx(0,0,0,.052,.048,.04,tan,[.54,.71,0]),bx(0,.02,0,.046,.027,.032,butter)]);
}
export function models(){
 common();
 const layers=[[-.124,.055,toast],[-.084,.043,butter],[-.049,.035,pink],[-.018,.028,lemon],[.011,.042,moss],[.047,.03,coral],[.08,.054,butter],[.117,.03,toast]];
 function meal(x,w,face){
  let a=layers.map(([y,h,c],i)=>bx(x,y,0,w+(i==4?.043:0),h,.336+(i==4?.028:0),c,[0,i==3?.12:0,0]));
  if(face)for(let k of sides)a.push(disc(.081*k,.081,.181,.026,.022,dark),disc(.081*k-.005,.088,.195,.007,.007,white),bl(.073*k,-.164,.024,.092,.05,.133,navy));
  return a
 }
 asset('lunch',meal(0,.438,true));asset('half',meal(0,.215,false));
 asset('wave',[bx(.047,.065,0,.03,.152,.043,clay,[0,0,-.54]),bl(.09,.146,0,.09,.084,.066,butter)]);
 asset('box',[bx(0,.018,0,.626,.036,.515,sea),...sides.flatMap(k=>[bx(.29*k,.094,0,.043,.186,.501,sea),bx(0,.094,k*.233,.613,.186,.039,sea),bx(.29*k,.19,0,.047,.024,.497,ice),bx(0,.19,.233*k,.622,.024,.043,ice)]),bx(0,.12,.265,.124,.074,.042,gold),bx(0,.047,0,.492,.015,.4,ice)]);
 asset('lid',[bx(0,0,.241,.643,.044,.527,red),bx(0,.024,.24,.43,.012,.314,coral),bx(0,-.043,.508,.109,.079,.032,gold)]);
 asset('clock',[disc(0,0,-.03,.383,.08,red),disc(0,0,.017,.334,.026,cream),...Array.from({length:12},(_,i)=>bx(.286*sin(i*PI/6),.286*cos(i*PI/6),.034,.021,.052,.014,navy,[0,0,-i*PI/6])),bx(.073,.047,.047,.182,.033,.024,navy,[0,0,.54]),disc(0,0,.077,.037,.033,red)]);
 asset('minute',[bx(0,.12,0,.017,.247,.024,red)]);
 asset('cab',[bx(0,.39,-.23,2.85,.481,.997,gold),bx(0,.327,.291,2.802,.091,.034,black),...sides.flatMap(k=>[bx(.813*k,.921,-.244,.077,.767,.992,gold),bx(1.414*k,.288,-.24,.128,.133,1.088,gray),bx(1.394*k,.491,.272,.116,.157,.042,k>0?butter:red)]),bx(0,1.304,-.24,1.847,.101,1.117,gold),bx(.155,.946,-.697,1.592,.601,.04,sea),bx(-.285,.95,-.24,.046,.655,1.01,navy),...Array.from({length:21},(_,i)=>bx((i-10)*.128,.488,.289,.129,.096,.022,i%2?white:black)),...shift(sign('TAXI',.573,.211,butter,black),0,1.45,-.101)]);
 asset('wheel',[disc(0,0,0,.241,.166,dark),disc(0,0,.087,.134,.028,ice),disc(0,0,.112,.059,.024,gray),disc(.073,0,.111,.021,.026,navy)]);
}
