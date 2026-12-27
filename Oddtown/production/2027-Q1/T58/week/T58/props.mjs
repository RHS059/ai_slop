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
 asset('chair',[bx(0,.56,0,1.214,.191,.946,red),bx(0,1.111,-.344,1.184,1.137,.211,red),...sides.flatMap(s=>[bx(s*.583,.724,.017,.156,.375,.861,clay),bx(s*.582,.926,.048,.161,.082,.842,cream)]),cy(0,.268,0,.141,.521,gray),cy(0,.074,0,.641,.088,dark)]);
 asset('cape',[cy(0,-.189,.083,.254,.867,turq,[.012,0,0],.594,24),cy(0,.251,.083,.314,.071,navy),cy(0,-.617,.083,.596,.059,sea)]);
 asset('glass',[...sides.flatMap(s=>[bx(s*.801,1.274,0,.108,1.893,.089,tan),bx(0,1.274+s*.892,0,1.619,.107,.089,tan),cy(s*1.043,1.225,0,.085,1.576,white),...Array.from({length:9},(_,i)=>cy(s*1.043,.54+.173*i,0,.087,.087,i%2?red:blue)),...sides.map(k=>bl(s*1.043,1.23+.824*k,0,.196,.226,.191,gold))]),bx(0,1.257,-.716,1.552,1.811,.099,'#93d4ed')]);
 asset('blade',[ring(-.188,0,0,.071,.023,navy),bx(-.063,0,0,.143,.039,.028,blue),shape([[0,-.039],[.384,.005],[.032,.042]],.029,ice),disc(0,0,.023,.041,.023,red)]);
 let pts=Array.from({length:33},(_,j)=>[.103*cos(j*.391),.103*sin(j*.391)+.017*j,-.014*j]);
 asset('curl',line(pts,.024,brown,8));
 asset('comb',[bx(0,0,0,.792,.115,.044,sea),...Array.from({length:12},(_,i)=>bx((i-5.5)*.066,.159,0,.031,i===6?.336:.237,.042,i===6?gold:blue))]);
 asset('tissue',[bx(0,0,0,.236,.27,.034,white),bx(.163,-.017,0,.142,.253,.036,white,[0,.512,-.186])]);
 asset('speech',sign('THANK…',.716,.206,navy,white));
 for(let [j,k] of [...'YOU'].entries())asset('letter'+j,sign(k,.182,.203,teal,white));
 asset('shout',sign('THANK YOU',.734,.179,teal,white));
}
