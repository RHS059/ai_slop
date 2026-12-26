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
 let track=[bx(0,.014,0,3.671,.018,19,'#ca5631')];
 for(let s of sides)for(let x of [1.74,1.45])track.push(bx(s*x,.025,0,.044,.012,19,cream));
 for(let i=0;i<16;i++)for(let s of sides)track.push(bx(s*1.569,.027,i*1.16-8.701,.244,.021,.046,cream));
 track.push(bx(0,-.122,0,29,.224,27,moss));
 for(let k of sides)for(let i=0;i<7;i++){let z=i*2.117-6.4;track.push(cy(k*2.73,.579,z,.057,1.198,white),bl(k*2.73,1.216,z,.139,.138,.139,gold),bx(k*2.73,.571,z,.097,.114,2.19,blue));if(i%2===0)track.push(cy(k*4.23,1.106,z,.182,2.27,wood),bl(k*4.23,2.369,z,2.081,2.572,2.16,green))}
 asset('track',track);
 const line=[...sign('START',.71,.271,teal,white)];
 asset('start',[...shift(line,-1.454,.951,0),cy(-1.454,.462,-.015,.037,.929,wood),...sides.flatMap(s=>Array.from({length:18},(_,i)=>bx((i-8.5)*.171,.034,.084*s,.171,.011,.174,(s>0?i%2:1-i%2)?cream:black)))]);
 asset('post',[cy(0,.758,0,.039,1.351,blue),bl(0,1.482,0,.179,.164,.18,gold),cy(0,.477,0,.061,.509,ice),cy(0,.605,0,.067,.069,red)]);
 asset('shoe',[bx(0,.045,.044,.234,.081,.475,cream),bl(0,.121,.042,.241,.206,.443,red),...[-1,0,1].map(k=>bx(0,.202,.09+.053*k,.123,.029,.024,white))]);
 asset('tape',[...sign('FINISH',.833,.302,red,white),bx(0,0,-.009,2.537,.218,.027,red),...sides.flatMap(s=>Array.from({length:6},(_,i)=>bx(s*(.533+.111*i),0,.008,.046,.198,.026,white,[0,0,-.311])))]);
 asset('medal',[disc(0,0,0,.164,.051,orange),disc(0,0,.03,.145,.021,gold),...shift(sign('1',.123,.19,gold,navy),0,0,.046),...sides.map(s=>link([.185*s,.481,-.073],[0,.119,0],.038,blue))]);
 asset('dust',[bl(0,0,0,.084,.079,.093,cream)]);
}
