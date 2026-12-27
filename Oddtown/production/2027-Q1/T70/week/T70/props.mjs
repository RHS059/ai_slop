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
 for(let [id,c,t]of [['dadpads',red,'D'],['joepads',sea,'J']]){
  asset(id,[bx(0,0,-.01,.339,.194,.061,navy),disc(0,0,.036,.111,.061,c),ring(0,0,.061,.102,.013,white),...shift(sign(t,.118,.132,c,white,c),0,0,.07)])
 }
 asset('pop', [shape(Array.from({length:20},(_,j)=>[cos(j*PI/10)*(j%2?.221:.336),sin(j*PI/10)*(j%2?.182:.263)]),.019,lemon),...shift(sign('POP!',.371,.169,lemon,red,lemon),0,0,.017)]);
 asset('barrel',[cy(0,0,0,.428,1.094,wood,zero,.428,18),...Array.from({length:18},(_,j)=>{let v=j*PI/9;return bx(.42*sin(v),0,.42*cos(v),.148,1.12,.078,[tan,wood,'#cf782f'][j%3],[0,v,0])}),...[-.477,0,.477].map(y=>cy(0,y,0,.474,.092,navy)),...sides.flatMap(k=>[cy(0,k*.553,0,.414,.042,brown),cy(0,k*.579,0,.362,.027,wood),cy(.177,k*.6,0,.074,.027,dark),...Array.from({length:9},(_,j)=>bl(.477*sin(j*2*PI/9),k*.477,.477*cos(j*2*PI/9),.028,.028,.028,ice))])]);
 asset('banner',[...sides.map(k=>bx(.88*k,1.022,0,.097,2.037,.098,wood)),...shift(sign('SPORTS DAY',2.001,.409,navy,butter),0,1.972,.044),...Array.from({length:9},(_,j)=>shape([[-.079,.062],[.079,.062],[0,-.095]],.025,[red,turq,lemon][j%3],(j-4)*.184,1.676,0))]);
 asset('pole',[bx(0,1.214,0,.083,2.418,.073,navy),...Array.from({length:12},(_,j)=>bx(0,.13+j*.191,.046,j%2?.088:.144,.031,.028,butter)),...shift(sign('BEST',.41,.178,red,butter),0,2.274,.079)]);
 asset('cup',[cy(0,0,0,.173,.261,gold,zero,.069,20),cy(0,-.198,0,.052,.141,tan),cy(0,-.289,0,.137,.065,dark),...sides.map(k=>ring(k*.144,.048,0,.084,.023,gold)),...shift(sign('1',.125,.139,gold,navy,gold),0,.01,.148)]);
 asset('week',sign('+ 1 WEEK',.741,.23,navy,lemon));
}
