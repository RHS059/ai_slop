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
export const loop=Array.from({length:16},(_,i)=>[-.258-.172*sin(i*PI/15),.081,-.155*cos(i*PI/15)]);
export function models(){
 common();
 const plate=[cy(0,0,0,.64,.046,white,zero,.531,48),ring(0,.025,0,.591,.024,teal,[D,0,0]),ring(0,.02,0,.539,.009,gold,[D,0,0])];
 asset('plate',plate);
 let table=[bx(0,.723,.898,2.59,.079,1.315,wood),bx(0,.771,.898,2.59,.026,1.315,'#f6d7a3')];
 for(let i=-7;i<=7;i++)for(let s of sides)table.push(bx(i*.169,.786,.898+s*.534,.08,.006,.089,coral));
 asset('table',table);
 const bread=[[-.303,-.308],[.318,-.308],[.318,.157],[.361,.209],[.371,.285],[.327,.351],[.211,.385],[-.201,.385],[-.303,.363],[-.378,.299],[-.372,.221],[-.316,.169],[-.244,.143],[-.231,.082],[-.169,.041],[-.199,-.044],[-.211,-.117],[-.303,-.147]];
 let slice=[shape(bread,.087,toast,0,0,0,[-D,0,0],.01),shape(bread.map(([x,y])=>[x*.906,y*.919]),.016,'#ffd783',0,.049,0,[-D,0,0],.006)];
 for(let i=0;i<28;i++)slice.push(cy(.078+.156*sin(7.1*i),.059,.212*cos(i*4.51),.007+i%3*.005,.005,'#f0af52',zero,.008,6));
 for(let s of sides){
  for(let i=0;i<4;i++)slice.push(bx(-.262,.071,s*(.156+.034*i),.011,.011,.019,cream));
  const z=s*.242;
  slice.push(bx(-.159,.107,z,.126,.098,.102,s>0?coral:turq),bx(-.16,.102,z+.055,.047,.076,.013,dark),shape([[-.085,0],[.085,0],[0,.067]],.138,s>0?red:blue,-.16,.155,z))
 }
 slice.push(bl(.065,.055,-.001,.268,.206,.272,'#89bf31'),cy(.062,.167,0,.01,.12,wood),bx(.109,.218,0,.095,.048,.021,red));
 asset('slice',slice);
 const bite=[...line(loop.map(([x,y,z])=>[x,y-.071,z]),.056,toast)];
 for(let i=0;i<16;i++)bite.push(bl(loop[i][0],.055,loop[i][2],.049,.036,.051,i%2?butter:tan));
 asset('bite',bite);
 const span=[cy(0,0,0,.061,.43,toast,[D,0,0],.067,10),cy(0,.018,0,.059,.426,tan,[D,0,0],.064,10)];
 for(let i=0;i<5;i++)span.push(bx(0,.076,-.171+i*.081,.061,.012,.026,butter,[.02,.5,0]));
 span.push(cy(0,0,.218,.052,.009,butter,[D,0,0],.05,9));
 asset('span',span);
 const c=[bx(0,-1.31,0,32,.8,5,'#109fc4')];
 for(let i=0;i<19;i++)c.push(bx((i-9)*.56,-.898,1.34*sin(i*1.619),.41,.019,.083,ice,[0,.15,0]));
 for(let s of sides){
  c.push(bx(0,-1.37,7.77*s,21,2.57,12.32,clay),bx(0,-.135,7.79*s,21,.205,12.33,moss),bx(0,-.071,7.72*s,3.19,.142,12.26,'#435366'));
  for(let j of sides){
   c.push(bx(j*1.412,.004,s*7.73,.069,.018,12.17,cream));
   for(let i=0;i<6;i++){
    const z=s*(2.27+i*1.54);c.push(bx(0,.003,z,.102,.019,.69,gold),bx(j*1.966,.039,z,.719,.174,1.49,'#d7c397'));
    if(i%2===0)c.push(cy(2.67*j,.66,z,.154,1.37,brown),bl(2.67*j,1.71,z,1.47,1.76,1.31,j>0?moss:green));
   }
   c.push(bx(1.54*j,.452,1.72*s,.185,.926,.21,white),bx(1.54*j,.53,1.72*s,.194,.245,.227,coral));
  }
 }
 c.push(bl(-5.48,-.147,0,6.14,7.34,8.99,'#4ba131'),bl(-4.15,-.152,.166,3.74,4.23,5.97,'#8cc731'));
 asset('cut',c);
 const road=loop.map(([x,y,z])=>[(x+.258)*11,.018,z*10.38]);
 asset('detour',[...road.slice(1).flatMap(([x,y,z],i)=>{
  let a=road[i],theta=Math.atan2(x-a[0],z-a[2]),X=(x+a[0])/2,Z=(z+a[2])/2;
  return [bx(X,-.187,Z,2.83,.371,.782,'#455464',[0,theta,0]),bx(X,.004,Z,.12,.018,.27,gold,[0,theta,0])]
 })]);
 asset('bill',[bl(0,.209,0,.453,.419,.445,gold),bl(0,.211,.211,.267,.117,.246,orange),bl(0,.174,.222,.258,.047,.216,'#b64b07'),...sides.flatMap(s=>[bl(.126*s,.265,.164,.071,.094,.073,black),bl(.111*s,.285,.19,.019,.023,.015,white)])]);
 asset('bird',[bl(0,.206,0,.496,.409,.667,gold),bl(0,.185,.161,.393,.327,.398,butter),bl(0,.31,-.292,.274,.201,.244,tan,[-.48,0,0]),...sides.map(s=>bl(.213*s,.24,-.031,.166,.229,.455,lemon,[.19,0,0]))]);
 asset('foot',[cy(0,.044,0,.025,.104,orange),bl(0,.017,.055,.159,.057,.195,orange),...[-1,0,1].map(s=>bl(s*.059,.021,.123,.079,.042,.112,orange,[0,s*.19,0]))]);
}
