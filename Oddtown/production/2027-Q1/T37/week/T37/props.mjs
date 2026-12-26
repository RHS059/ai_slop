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
 let bun=[bl(0,.173,0,.759,.438,.622,toast),bl(0,.209,0,.747,.409,.611,tan),bl(0,.293,0,.608,.262,.565,'#e98c29')];
 for(let i=-1;i<=1;i++)bun.push(bl(i*.154,.418-i*i*.03,0,.044,.035,.304,cream,[0,.352,-.34*i]));
 asset('bun',bun);
 asset('tray',[bx(0,0,0,.971,.032,.743,gray),...sides.flatMap(s=>[bx(s*.479,.047,0,.027,.12,.751,ice),bx(0,.051,s*.364,.979,.129,.021,ice)])]);
 asset('apron',[bx(0,-.219,.214,.597,.968,.027,teal),bx(0,-.299,.236,.464,.235,.018,turq),...sides.flatMap(s=>[bx(.222*s,.304,.212,.073,.162,.021,teal),...Array.from({length:13},(_,i)=>bx(.268*s,.217-i*.069,.231,.018,.032,.012,cream))])]);
 asset('glasses',[...sides.flatMap(s=>[ring(s*.113,0,0,.101,.014,blue),bx(s*.215,0,-.133,.023,.022,.274,blue)]),bx(0,.018,.001,.047,.022,.023,blue)]);
 for(let n=1;n<=2;n++)asset('line'+n,[...sign('LINE '+n,.674,.326,n===1?red:teal,white),cy(0,-.471,-.025,.023,.741,wood),cy(0,-.847,-.026,.153,.04,blue)]);
 const ruler=[bx(0,.244,0,.152,.488,.029,gold)];
 for(let i=0;i<17;i++)ruler.push(bx(i%4===0?-.023:-.051,.02275*i+.009,.016,i%4===0?.101:.044,.004,.006,brown));
 for(let i=1;i<=4;i++)ruler.push(...shift(sign(String(i),.048,.07,gold,dark),.043,.02275*4*i+.011,.017));
 asset('ruler',ruler);
 asset('sill',[bx(0,1.032,0,2.4,1.458,.144,wood),bx(0,.357,.009,2.41,.096,.159,brown),bx(0,.923,.061,1.924,.827,.054,toast)]);
 asset('cart',[bx(0,.191,0,.846,.075,.536,red),...sides.flatMap(s=>[bx(s*.416,.263,0,.027,.158,.538,coral),bx(0,.259,s*.261,.842,.183,.025,red),bx(0,.35,s*.261,.858,.023,.029,cream)]),link([.351,.188,0],[.715,.136,0],.014,black),link([.712,.136,-.122],[.712,.136,.122],.017,blue)]);
 asset('wheel',[disc(0,0,0,.101,.062,dark),disc(0,0,0,.066,.066,cream),disc(0,0,0,.022,.075,blue),bx(0,.032,0,.011,.042,.072,red)]);
}
