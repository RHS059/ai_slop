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
 const violet='#923edc',orchid='#db93ff',mint='#87ebbd';
 asset('porch',[...Array.from({length:6},(_,i)=>bx(-.83+.19*i,.013,.024,.18,.104,1.44,i%2?tan:wood)),bx(-.38,-.073,.66,1.14,.131,.131,clay),...sides.map(k=>bx(-.87,.59,k*.65,.088,1.227,.088,butter)),bx(-.87,1.201,0,.129,.093,1.47,teal)]);
 asset('plank',[bx(0,0,0,.176,.099,1.433,tan),...sides.map(k=>cy(0,.052,.626*k,.016,.009,dark))]);
 asset('air',[bx(0,-.011,.14,4,.024,3,'#64cbf0'),...Array.from({length:8},(_,i)=>bl(.52+.52*sin(i*5),.001,.489+.38*cos(i*3),.416,.022,.191,ice))]);
 asset('cloud',[bl(0,0,0,.61,.19,.16,ice),bl(-.092,.064,.014,.244,.19,.157,ice)]);
 asset('dino',[bl(0,0,0,1.031,.427,.49,violet),bl(-.462,.246,.025,.261,.791,.293,violet,[0,0,.37]),bl(-.643,.563,.021,.497,.319,.357,violet),bl(-.726,.51,.054,.367,.143,.361,orchid),disc(-.609,.621,.193,.049,.027,white),disc(-.624,.615,.21,.024,.016,navy),disc(-.82,.546,.201,.017,.01,navy),shape([[.278,-.117],[.62,.061],[.827,.339],[.497,.174],[.233,.11]],.21,violet),...sides.flatMap(k=>[bx(k*.279,-.184,.024,.163,.281,.289,violet),bl(k*.279,-.324,.051,.222,.104,.322,orchid)]),...Array.from({length:5},(_,j)=>disc(-.331+.151*j,.016,.23,.035,.041,orchid))]);
 asset('beam',[bx(0,0,0,1.86,.122,.152,clay),...sides.map(k=>bx(.872*k,-1.03,0,.092,2.088,.091,wood))]);
 asset('rope',[cy(0,.666,0,.017,1.352,brown),ring(0,.039,0,.042,.012,gold)]);
 asset('paper',[bx(0,0,0,.456,.449,.034,white),...shift(sign('MY ART',.298,.086,white,navy),0,-.143,.024)]);
 asset('patch',[shape([[0,-.47],[.478,-.47],[.478,.013]],.025,cream),bx(.341,-.344,.024,.285,.086,.022,'#67c3fb',[0,0,.41])]);
 asset('tape',[bx(0,0,0,.227,.079,.028,tan,[0,0,-.69])]);
 asset('blade',[bx(0,.006,0,.437,.046,.036,gray,[0,0,.791]),bl(.172,.172,.013,.118,.118,.069,red)]);
 asset('map',[shape([[-.48,-.47],[0,-.47],[.478,.013],[.478,.47],[-.48,.47]],.041,cream),...Array.from({length:3},(_,j)=>bx(-.196+j*.109,.092,.029,.031,.66,.012,tan)),...Array.from({length:3},(_,j)=>bx(-.029,.043+.141*j,.034,.749,.031,.016,tan)),...Array.from({length:7},(_,i)=>bx(-.35+.256*(i%3),.39-.208*Math.floor(i/3),.052,.141,.098,.021,[mint,teal,green][i%3])),bx(-.178,-.218,.045,.158,.114,.026,coral),shape([[-.288,-.167],[-.18,-.076],[-.069,-.167]],.054,clay,0,0,.051),bx(-.147,-.347,.043,.047,.147,.022,wood)]);
 asset('frame',sides.flatMap(k=>[bx(k*.523,0,0,.083,1.119,.079,brown),bx(0,k*.519,0,1.106,.083,.079,wood)]));
 asset('workshop',[bx(0,1.7,-.887,8,4.2,.115,teal),bx(0,-.04,.027,8,.087,6,wood),bx(0,.358,.385,3.401,.758,.575,clay),bx(0,.752,.404,3.402,.183,.929,wood),bx(0,.806,.404,3.42,.115,.992,tan),...sides.flatMap(k=>[bx(k*1.32,.394,.511,.148,.791,.138,clay),bx(k*1.135,1.797,-.715,.814,1.104,.141,butter),...Array.from({length:5},(_,j)=>bx(k*1.135,1.392+.183*j,-.613,.61,.042,.026,sea,[0,0,.27*sin(j)]))]),...Array.from({length:6},(_,i)=>cy(-1.038+i*.104,1.057,.493,.052,.382+i*.026,i%2?cream:ice)),...shift(sign('MAP SHOP',1.339,.301,navy,butter),0,2.353,-.638)]);
}
