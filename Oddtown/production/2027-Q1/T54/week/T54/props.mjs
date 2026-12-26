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
 let plate=[cy(0,.007,0,.331,.044,white,zero,.282),ring(0,.036,0,.313,.018,sea,[D,0,0]),ring(0,.034,0,.264,.011,gold,[D,0,0])];
 asset('plate',plate);
 asset('boot',[bx(0,.12,.112,.341,.149,.542,wood),bl(0,.129,.312,.346,.154,.258,wood),bx(0,.042,.141,.348,.081,.604,brown),bx(0,.291,.004,.328,.301,.296,toast),bx(0,.402,0,.348,.069,.325,tan),...[-1,0,1].map(k=>bx(0,.279+.063*k,.161,.197,.022,.025,cream))]);
 asset('mail',[bx(0,0,0,.412,.278,.031,cream),link([-.206,.139,.019],[0,-.025,.019],.012,red),link([.206,.139,.019],[0,-.025,.019],.012,red),bl(0,-.024,.033,.072,.071,.03,red)]);
 asset('board',[bx(0,.835,0,2.379,.071,1.201,wood),bx(0,.884,0,2.396,.033,1.214,cream),...sides.flatMap(s=>sides.map(k=>bx(s*1.062,.441,k*.481,.104,.873,.126,wood)))]);
 asset('cloth',[bx(0,-.364,0,2.397,.757,.039,coral),bx(0,-.655,.022,2.394,.079,.017,cream),...Array.from({length:10},(_,i)=>bx((i-4.5)*.242,-.144,.027,.118,.163,.014,cream))]);
 asset('chair',[bx(0,.731,0,1.079,.164,.992,wood),bx(0,.816,0,1.089,.093,1.012,teal),bx(0,1.337,-.422,1.079,1.307,.104,wood),bx(0,1.437,-.354,.945,.958,.074,teal),...sides.flatMap(s=>sides.map(k=>bx(.443*s,.342,.401*k,.103,.664,.107,brown)))]);
 asset('hatch',[bx(0,.008,0,1.38,.016,1.191,dark),...sides.flatMap(s=>[bx(.703*s,.034,0,.091,.051,1.31,wood),bx(0,.036,.617*s,1.495,.062,.067,wood)])]);
 asset('ladder',[...sides.map(s=>bx(.344*s,0,0,.096,2.403,.088,wood)),...Array.from({length:9},(_,i)=>bx(0,(i-4)*.271,0,.684,.058,.077,tan))]);
 asset('floor',[...sides.flatMap(s=>[bx(2.579*s,-.129,0,3.644,.239,7.9,'#eab774'),bx(0,-.128,2.306*s,1.518,.244,3.305,'#d7a163'),bx(.754*s,.015,0,.046,.074,1.287,wood),bx(0,.017,.651*s,1.539,.068,.048,wood)])]);
}
