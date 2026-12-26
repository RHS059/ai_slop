import fs from 'node:fs';
import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,sign,navy,white,gold,cream,ice,black,orange} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const {PI,sin,cos}=Math;
const bark='#65353b',ocean='#056b84',teal='#1fd6cb',dark='#161845',purple='#493887',berry='#cb2251',scarlet='#ed4142',brass='#bf7022',lemon='#ffea62',butter='#ffffb1',ink='#1c1741',ivory='#fff0bd';
// Keep the particles and reflected light as real emissive meshes in the editor too.
function luminous(name,shapes,color,opacity=1){
 const id=asset(name,shapes);const f='key/studio/models/week/'+id+'.glb';
 const src=fs.readFileSync(f),n=src.readUInt32LE(12);let j=JSON.parse(src.subarray(20,20+n));
 for(let m of j.materials){
  m.emissiveFactor=color;
  if(opacity<1){m.alphaMode='BLEND'; m.pbrMetallicRoughness.baseColorFactor=[1,1,1,opacity]}
 }
 const raw=Buffer.from(JSON.stringify(j)),text=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)]);
 const out=Buffer.concat([src.subarray(0,20),text,src.subarray(n+20)]);out.writeUInt32LE(out.length,8);out.writeUInt32LE(text.length,12);fs.writeFileSync(f,out)
}
function label(text,x,y,z,w,h,bg,fg,rot=0){
 return sign(text,w,h,bg,fg,bg).map(s=>{const d=s[3];s[1]=x;s[2]=y-d*sin(rot);s[3]=z+d*cos(rot);s[5]=[rot,0,0];return s})
}
function star(r,z,color,depth=.057,bevel=.012){
 const shape=new T.Shape();
 for(let i=0;i<10;i++){let a=i*PI/5,s=r*(i%2?.499:1);shape[i?'lineTo':'moveTo'](s*sin(a),s*cos(a))}
 shape.closePath();
 return [new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel}),0,0,z,color,zero]
}
function starlet(){
 const s=[star(.239,-.043,'#ff8513',.068),star(.209,.028,lemon,.026),star(.175,.059,'#ffe935',.018,.008)];
 for(let i of sides)s.push(bl(i*.048,.026,.087,.024,.046,.011,ink),bl(i*.047-.004,.038,.093,.008,.011,.005,white),bl(i*.069,-.004,.084,.031,.018,.01,'#ff7923'));
 let smile=new T.CatmullRomCurve3([new T.Vector3(-.021,-.006,.086),new T.Vector3(0,-.017,.087),new T.Vector3(.021,-.006,.086)]);
 s.push([new T.TubeGeometry(smile,14,.005,7,false),0,0,0,ink,zero]);asset('sunny',s);
 luminous('sparkle',[bl(0,0,0,.04,.154,.032,lemon),bl(0,0,0,.127,.036,.035,cream)],[.92,.6,.14]);
 luminous('glint',[bl(0,0,0,.022,.12,.015,butter),bl(0,0,0,.094,.022,.015,lemon)],[.87,.61,.12]);
 luminous('rim',[star(.262,-.078,lemon,.018,.011)],[.84,.64,.12]);
 luminous('beam',[cy(0,.19,0,.051,.377,lemon,zero,.331,30)],[.82,.53,.09],.13);
 luminous('aura',[bl(0,0,0,.574,.534,.312,lemon)],[.84,.62,.13],.105);
 luminous('streak',[bx(0,0,0,.109,.016,3.93,butter),bx(.089,0,0,.043,.009,3.93,lemon),bx(-.089,0,0,.043,.009,3.93,lemon)],[.8,.55,.07]);
 luminous('path',[cy(0,0,0,.174,.011,lemon)],[.84,.5,.06],.6);
}
function book(){
 const b=[cy(0,.008,0,.053,.637,berry,[D,0,0]),bx(-.116,-.009,.37,.066,.012,.151,scarlet)];
 for(let i of sides){
  b.push(bx(.212*i,0,0,.424,.056,.621,berry),bx(.21*i,.036,0,.397,.04,.588,'#d97727'),bx(.207*i,.066,0,.393,.049,.577,ivory),bx(.209*i,.103,0,.397,.036,.586,'#fff6d9'));
  for(let j=0;j<2;j++)b.push(bx(.207*i,.135,j===0?-.244:.244,.309,.004,.009,brass))
 }
 // A little paper night sky, each line of type and each star is a physical relief.
 b.push(bx(-.205,.134,-.114,.306,.018,.199,dark),cy(-.249,.145,-.119,.066,.012,lemon),cy(-.221,.154,-.138,.058,.009,dark));
 for(let i=0;i<6;i++)b.push(cy(-.111+.031*sin(i*4.1),.15,-.173+i*.025,.008,.014,white,zero,.008,5));
 for(let j=0;j<6;j++)b.push(bx(-.207,.136,.03+j*.031,.282-.027*(j%3),.01,.009,'#704749'));
 b.push(...label('THE END',.205,.136,-.023,.322,.113,lemon,ink,-D));
 for(let j of sides)for(let i=-1;i<=1;i++)b.push(bx(.207+.059*i,.141,.13*j,.046,.008,.046,gold,[0,PI/4,0]));
 asset('book',b);
 const page=[bx(.206,0,0,.399,.012,.574,'#fff7df')];
 for(let i of sides){
  for(let j=0;j<11;j++)page.push(bx(.211,.008*i,-.203+j*.041,.291-.016*(j%3),.006,.012,j===0?berry:navy));
  page.push(bx(.211,.008*i,-.251,.275,.007,.02,brass))
 }
 asset('leaf',page);
 luminous('leaflight',[bx(.206,.002,.285,.407,.016,.022,butter),bx(.394,0,0,.022,.016,.581,butter),bx(.206,.002,-.285,.407,.016,.022,butter)],[.89,.69,.16]);
}
function furniture(){
 const bed=[bx(0,.857,-.273,3.054,.139,1.726,bark),bx(0,1.012,-.273,3.007,.243,1.728,'#d8bdf7'),bx(0,1.164,-.273,3.095,.143,1.744,purple),bx(.127,.512,-1.128,3.117,1.122,.052,'#17193a'),bl(.788,1.331,-.389,.901,.231,.956,ice)];
 for(let i of sides){
  bed.push(bx(i*1.483,.635,.493,.145,1.27,.143,bark),bl(i*1.483,1.298,.493,.201,.195,.199,'#b27d4e'));
  for(let j=0;j<5;j++)bed.push(bx((j+.5)*.28*i,1.235,-.28,.168,.028,1.607,'#5a4ea6'))
 }
 asset('bed',bed);
 const quilt=[bx(0,-.546,0,2.836,1.083,.057,purple),bx(0,-.996,.006,2.836,.094,.076,'#72cad6')];
 for(let j=-4;j<5;j++){
  quilt.push(bx(.311*j,-.48,.011,.196,.927,.041,'#514797'));
  for(let r=0;r<3;r++){
   let x=.311*j,y=-.152-.31*r;
   quilt.push(bx(x,y,.037,.148,.148,.018,(r+j)%2?ocean:'#6a66bd',[0,0,PI/4]));
   if((r+j)%2)quilt.push(bx(x,y,.049,.068,.068,.015,'#8be4d7',[0,0,PI/4]))
  }
 }
 asset('quilt',quilt);
 asset('rug',[bx(0,0,0,2.99,.018,4.57,dark),bx(0,.012,0,2.824,.012,4.38,purple),bx(0,.019,0,2.731,.009,4.228,dark)]);
 const steps=[bx(0,.098,.561,4.06,.192,1.413,'#505e83'),bx(0,.289,.046,4.06,.191,1.613,'#56688c'),bx(0,.48,-.384,4.06,.194,1.684,'#65769a'),bx(0,.667,-.763,4.06,.194,1.626,'#697ca1'),bx(0,1.922,-1.615,4.47,3.806,.241,'#283867')];
 for(let s of sides){
  steps.push(bx(s*.459,1.823,-1.449,.901,2.152,.094,'#713d56'),bx(s*.463,2.191,-1.393,.712,1.097,.046,'#f9c264'),bx(s*.457,2.211,-1.349,.04,1.112,.039,navy),bx(s*.457,2.211,-1.35,.714,.04,.036,navy),bl(s*.115,1.568,-1.323,.075,.086,.123,gold),cy(1.517*s,1.964,-1.066,.189,2.57,'#919ace'),cy(1.517*s,.779,-1.066,.254,.229,ice),cy(1.517*s,3.156,-1.066,.248,.212,ice))
 }
 for(let j=0;j<4;j++)steps.push(bx(0,.192*(j+1),[1.268,.851,.461,.052][j],4.11,.042,.104,'#b5c3e8'));
 steps.push(...label('LIBRARY',0,3.242,-1.123,2.371,.502,navy,lemon),bx(0,3.616,-1.194,4.591,.151,1.295,brass));
 asset('stairs',steps);
 asset('bar',[bx(0,.444,.97,3.881,.886,.956,bark),bx(0,.913,.97,3.99,.086,1.053,'#bb714d'),bx(0,.724,1.454,3.916,.045,.023,gold),...label('RETURNS',0,.456,1.475,1.546,.314,ocean,butter)]);
}
export function models(){
 starlet();book();furniture();
 for(const [id,text,fg] of [['card','LIBRARY',ocean],['late','OVERDUE',berry],['back','RETURNED','#047862']]){
  const c=[bx(0,0,0,.593,.36,.029,ivory),bx(0,.123,.015,.582,.078,.014,fg),...label(text,0,.017,.019,.538,.121,ivory,fg)];
  for(let i=-9;i<=9;i++)c.push(bx(.024*i,-.099,.019,.009+.003*(i%3),.067,.017,ink));
  asset(id,c)
 }
 asset('stamp',[bx(0,.035,0,.401,.061,.207,'#16213d'),bx(0,.094,0,.402,.076,.216,'#bb5531'),cy(0,.202,0,.044,.207,bark),bl(0,.294,0,.154,.132,.154,berry)]);
}
