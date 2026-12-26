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
 let news=[bx(0,0,0,.789,.021,.968,cream)];
 for(let s of sides){
  const parts=sign('LOST PETS',.637,.123,s===1?navy:teal,white);
  for(let [g,x,y,z,c,r,texture] of parts)news.push([g,x,s*(.011+z),s*(-.389-y),c,[-D*s,0,0],texture]);
  for(let j of sides)news.push(bx(j*.27,.001,.007,.007,.028,.548,navy),bx(0,.001,.007+j*.272,.548,.028,.008,navy));
  for(let i=0;i<6;i++)for(let j of sides)news.push(bx(.175*j,.001,.315+.022*i,i===5?.216:.322,.028,.009,navy));
  for(let i=0;i<15;i++)for(let j of sides)news.push(bx(.331*j,.001,-.26+.036*i,.079,.029,.008,gray));
 }
 asset('paper',news);
 let counter=[bx(0,.691,1.055,2.943,.153,1.389,wood),bx(0,.789,1.055,2.965,.055,1.393,tan)];
 for(let i of sides)counter.push(bx(i*1.291,.33,1.047,.126,.709,1.211,toast));
 asset('stand',counter);
 asset('ink',[cy(0,.065,0,.156,.128,blue),cy(0,.154,0,.121,.061,dark),cy(0,.182,0,.131,.043,navy),cy(0,.204,0,.092,.007,white),cy(0,.209,0,.079,.009,gray),cy(.034,.217,0,.022,.011,black),...shift(sign('INK',.214,.096),0,.092,.155)]);
 asset('pen',[cy(0,.047,0,.041,.092,tan,zero,.005,8),cy(0,.015,0,.018,.032,black,zero,.001,8),cy(0,.288,0,.04,.406,gold,zero,.04,8),cy(0,.499,0,.041,.057,navy),cy(0,.551,0,.04,.064,pink)]);
 asset('dash',[bx(0,0,0,.222,.003,.006,gray)]);
 asset('part',[bx(0,0,0,.041,.009,.014,red)]);
 asset('body',[bl(0,.213,0,.39,.427,.69,toast),bl(0,.214,.141,.37,.429,.421,cream),cy(0,.321,.218,.187,.079,red),bl(0,.288,.398,.065,.071,.064,gold)]);
 asset('face',[bl(0,0,0,.513,.471,.483,tan),bl(-.096,.012,.151,.195,.243,.169,toast),bl(0,-.073,.194,.293,.169,.2,cream),...sides.flatMap(s=>[bl(.107*s,.048,.205,.071,.093,.069,black),bl(.107*s-.009,.072,.231,.023,.024,.021,white)]),bl(0,-.128,.253,.114,.076,.062,dark),bl(0,-.175,.265,.069,.095,.048,pink)]);
 asset('ear',[bl(0,-.102,0,.147,.329,.179,brown),bl(0,-.111,.041,.119,.23,.114,toast)]);
 asset('nose',[bl(0,0,0,.147,.115,.092,black),bl(-.027,.022,.041,.043,.024,.012,white)]);
 asset('tail',[link([0,0,0],[0,.186,-.124],.054,toast),link([0,.186,-.124],[0,.267,-.132],.055,cream)]);
 asset('paw',[cy(0,-.081,0,.063,.181,tan),bl(0,-.164,.029,.154,.108,.189,brown),bl(0,-.127,.02,.152,.061,.177,'#743d23')]);
 asset('track',[cy(0,0,-.014,.049,.006,brown,zero,.05,8),...[-1,0,1].map(k=>cy(.043*k,0,.057-.019*abs(k),.019,.007,brown,zero,.021,8))]);
 asset('spot',[bl(0,0,0,.032,.029,.037,brown)]);
}
