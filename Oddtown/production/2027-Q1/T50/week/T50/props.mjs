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
 const puddle=[bl(0,.009,0,1.563,.041,1.312,blue),bl(0,.023,0,1.517,.039,1.263,'#00b9de')];
 for(let i=0;i<19;i++){let a=.331*i;puddle.push(bl(.693*cos(a),.014,.581*sin(a),.334,.041,.271,'#12a7cb'))}
 asset('pool',puddle);asset('wave',[ring(0,0,0,.424,.012,ice,[D,0,0])]);
 asset('drop',[bl(0,0,0,.061,.084,.059,turq)]);
 for(let side of sides){
  let shade=side<0?red:green;
  let shoe=[bx(0,.083,0,.297,.122,.525,navy),bl(.048*side,.079,.226,.393,.112,.356,navy),bl(.048*side,.131,.221,.376,.138,.356,white),bx(0,.139,0,.298,.114,.517,white),bx(0,.223,-.065,.279,.189,.384,shade),bl(side*.042,.181,.161,.328,.151,.329,shade),bl(0,.304,-.119,.227,.054,.236,dark),...shift(sign(side<0?'L':'R',.166,.132,shade,white),0,.133,.401)];
  for(let j=-1;j<=1;j++)shoe.push(bx(0,.322,.031+.046*j,.169,.018,.023,cream));
  asset(side<0?'left':'right',shoe)
 }
 asset('penny',[disc(0,0,0,.122,.037,toast),disc(0,0,.018,.101,.011,tan),ring(0,0,.021,.111,.009,orange),...shift(sign('1',.087,.134,tan,brown),0,0,.027)]);
 asset('mirror',[...sides.flatMap(s=>[bx(.767*s,0,0,.099,2.258,.17,gold),bx(0,1.087*s,0,1.612,.102,.177,gold),bl(.763*s,1.091,0,.171,.153,.218,orange),bx(.766*s,-1.11,.01,.298,.131,.482,teal)]),bx(0,0,-.578,1.592,2.186,.049,'#82ddef'),bx(0,0,-.536,1.419,2.061,.018,'#b4ebff')]);
 asset('sail',[cy(0,.216,0,.011,.449,wood),shape([[0,0],[.198,.014],[.017,.256]],.016,gold,0,.162,0),bl(0,.456,0,.036,.034,.039,red)]);
}
