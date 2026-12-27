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
 asset('pearl',[bl(0,0,0,.122,.124,.121,'#e9d5ff'),bl(-.009,.013,.009,.111,.113,.112,cream),bl(-.021,.034,.047,.026,.027,.025,white)]);
 asset('cheek',[bl(0,0,0,.216,.228,.172,white),bl(0,-.023,.062,.134,.091,.054,'#ffaaaa')]);
 asset('chair',[bx(0,.476,0,1.081,.195,.937,teal),bx(0,1.091,-.342,.997,1.204,.178,turq),bx(0,1.633,-.339,.677,.412,.177,teal),cy(0,.145,0,.221,.349,gray),cy(0,.071,0,.517,.082,sea),...sides.map(k=>bx(k*.552,.703,.105,.14,.168,.766,white))]);
 asset('glass',[disc(0,0,0,.202,.035,gray),disc(0,0,.022,.185,.021,'#ace6ef'),ring(0,0,.031,.193,.016,white),link([0,-.183,0],[0,-.622,0],.032,gray),link([0,-.478,0],[0,-.673,0],.041,teal)]);
 asset('tray',[bx(0,0,0,.968,.044,.635,gray),...sides.flatMap(s=>[bx(.461*s,.054,0,.054,.131,.654,ice),bx(0,.057,.304*s,.936,.138,.038,ice)])]);
 asset('floss',[cy(0,0,0,.169,.173,white),cy(0,.089,0,.169,.041,teal),cy(0,.099,0,.076,.051,dark),...shift(sign('FLOSS',.274,.11,teal,white),0,0,.171)]);
 asset('kite',[shape([[0,.526],[-.396,.07],[0,-.54]],.024,red),shape([[0,.526],[.396,.07],[0,-.54]],.023,gold),link([0,.526,.018],[0,-.54,.018],.014,wood),link([-.396,.07,.018],[.396,.07,.018],.014,wood),disc(0,.061,.042,.072,.036,white)]);
 asset('cord',[cy(0,0,.508,.006,1.028,white,[D,0,0],.006,6)]);
}
