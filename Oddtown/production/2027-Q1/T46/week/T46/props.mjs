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
 let bed=[bx(0,.376,0,1.598,.249,2.077,blue),bx(0,.579,0,1.592,.188,2.047,white),bx(0,.699,.231,1.628,.106,1.632,teal),bx(0,.736,.621,1.634,.063,.134,turq),bx(0,.597,-1.079,1.694,1.13,.13,wood),bl(0,.721,-.781,1.181,.262,.581,cream)];
 for(let s of sides)for(let z of sides)bed.push(cy(.683*s,.183,z*.883,.082,.36,brown));
 asset('bed',bed);
 for(let i=0;i<=10;i++)asset('count'+i,sign('BOUNCES  '+i,.989,.265,i?navy:red,white));
 asset('ball',[bl(0,0,0,.494,.484,.494,red),ring(0,0,0,.244,.017,lemon),ring(0,0,0,.244,.019,butter,[D,0,0]),ring(0,0,0,.244,.016,navy,[0,D,0]),bl(-.072,.123,.201,.066,.078,.029,cream)]);
 asset('pit',[bl(0,.013,0,1.207,.046,1.076,brown),...Array.from({length:16},(_,i)=>bl(.581*cos(i*PI/8),.053,.509*sin(i*PI/8),.309,.104+.043*cos(i),.276,i%2?wood:clay))]);
 asset('splat',[bl(0,0,0,.628,.111,.502,brown),...Array.from({length:12},(_,i)=>bl(.282*cos(i*PI/6),.02,.235*sin(i*PI/6),.135+.041*sin(i),.095,.118,brown))]);
 asset('mud',[bl(0,0,0,.253,.227,.226,brown),bl(-.081,.044,.038,.141,.164,.146,wood),bl(.062,-.068,-.016,.199,.156,.169,clay)]);
 asset('fleck',[bl(0,0,0,.069,.083,.058,brown)]);
 asset('rope',[cy(0,0,.507,.022,1.04,gold,[D,0,0],.022,8)]);
 asset('pane',[...sides.flatMap(s=>[bx(.754*s,0,0,.121,1.963,.185,blue),bx(0,.878*s,0,1.619,.119,.196,blue)]),bx(0,-.968,0,1.872,.116,.437,cream)]);
}
