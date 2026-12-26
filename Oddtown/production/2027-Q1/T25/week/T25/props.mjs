import fs from 'node:fs';
import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,panel,image,ink,HALF as D,PI,zero} from '../shapes.mjs';
const navy='#17345b',ice='#e6ffff',aqua='#23abbe',teal='#087589',plum='#711f39',scarlet='#f5354d',rose='#ff7164',cream='#fff4d7',gold='#ffaf28',lemon='#ffe174',brass='#ca651b',inkBlue='#11213e',steel='#9bbed6',white='#fffdf8',oak='#965033',sides=[-1,1];
const rad=[0,0,D],flat=[D,0,0];
function rbox(x,y,z,w,h,d,c,r=.044,angle=zero,n=3){
 const g=new T.BoxGeometry(w,h,d,n,n,n),attr=g.getAttribute('position');
 const radii=new T.Vector3(w/2-r,h/2-r,d/2-r);
 for(let i=0;i<attr.count;i++){
  const a=new T.Vector3().fromBufferAttribute(attr,i),b=a.clone().clamp(radii.clone().negate(),radii);
  a.sub(b).normalize().multiplyScalar(r).add(b);attr.setXYZ(i,a.x,a.y,a.z)
 }
 g.computeVertexNormals();return [g,x,y,z,c,angle]
}
function pastry(x,y,z,s=1,rot=zero,c='#e89940'){
 const geo=new T.Shape();
 geo.moveTo(-.182,-.187);geo.lineTo(.182,-.187);geo.lineTo(.182,.056);geo.bezierCurveTo(.32,.202,.04,.235,0,.183);geo.bezierCurveTo(-.04,.235,-.32,.202,-.182,.056);geo.closePath();
 const m=new T.ExtrudeGeometry(geo,{depth:.038,bevelEnabled:true,bevelSegments:1,bevelSize:.014,bevelThickness:.012,curveSegments:8});m.translate(0,0,-.019).scale(s,s,s);
 return [m,x,y,z,c,rot]
}
function slice(burned,bite=false){
 const parts=[pastry(0,0,0,1,zero,burned?'#472025':'#a04e1f')];
 for(let s of sides){
  const top=.031*s;
  parts.push(pastry(0,-.004,top,.875,zero,burned?'#c57329':'#f6b44c'));
  if(burned){
   parts.push(pastry(0,0,.037*s,.77,zero,'#633121'),pastry(0,0,.046*s,.655,zero,'#301718'));
   for(let j=0;j<11;j++)parts.push(disc(Math.sin(j*2.4)*.122,Math.cos(j*4)*.112,.07*s,.016,.008,'#8d4012'))
  }else parts.push(rbox(.003,.029,.064*s,.114,.104,.027,lemon,.01,[0,0,.21]));
 }
 return parts
}
export function bake(){
 const print=image(1536,768,(g,w,h)=>{
  g.scale(3,3);g.fillStyle='#104d91';g.fillRect(0,0,512,256);
  for(let y=0;y<=235;y+=12)for(let x=(y%24?4:10);x<512;x+=13){
   g.fillStyle=(x+y)%3===0?'#fff5c2':'#5ddaf1';g.beginPath();
   for(let i=0;i<10;i++){let a=i*PI/5,r=(i%2?1.01:2.69);g.lineTo(x+r*Math.sin(a),y-r*Math.cos(a))}g.closePath();g.fill()
  }
  for(let x of [11,86,161,236,311]){
   g.fillStyle='#79dfee';g.fillRect(x,0,2.9,195);g.fillRect(x+47.5,0,3,195);
  }
  g.fillStyle=cream;g.fillRect(310,160,58,38);
 });
 fs.writeFileSync('key/studio/models/week/T25_pajamas.png',print);
 const stripe='#63d6e8';
 const pajamas=[bx(0,-.009,.182,.029,.68,.014,stripe),bx(-.085,.24,.188,.256,.072,.018,stripe,[0,0,-.81]),bx(.085,.24,.188,.256,.072,.018,stripe,[0,0,.81])];
 for(let j=0;j<3;j++)pajamas.push(disc(0,.075-j*.154,.197,.029,.012,lemon));
 for(let s of sides)pajamas.push(bx(.24*s,-.126,.182,.162,.116,.012,'#1275bd'),bx(.24*s,-.063,.188,.168,.026,.014,stripe));
 asset('seams',pajamas);
 asset('toast',slice(false));asset('burn',slice(true));asset('crumb',[bx(0,0,0,.039,.04,.033,'#e5a33d')]);
 const bed=[
  rbox(0,.585,0,2.74,.176,3.274,teal,.044),rbox(0,.497,0,2.68,.059,3.214,navy,.022),rbox(0,.648,0,2.767,.05,3.29,gold,.015),
  rbox(0,.809,0,2.684,.301,3.19,cream,.127,zero,7),rbox(0,.822,0,2.692,.029,3.202,'#ffada0',.013),
  rbox(0,.974,.025,2.704,.119,3.184,scarlet,.047),rbox(0,1.083,1.024,2.75,.21,1.175,scarlet,.101,zero,7),
  rbox(0,1.125,.531,2.755,.197,.348,ice,.096,zero,6),rbox(0,1.2,.598,2.718,.053,.045,'#7fcfdb',.021),
  rbox(0,.932,-1.604,2.693,.912,.134,teal,.06),rbox(0,1.385,-1.604,2.712,.08,.148,gold,.029),rbox(0,.775,1.599,2.681,.29,.11,teal,.043),
  rbox(0,.915,1.593,2.708,.064,.147,gold,.018)];
 for(let i=-5;i<=5;i++)bed.push(bx(.242*i,1.184,1.056,.048,.012,.79,rose));
 for(let i=0;i<3;i++)bed.push(bx(0,1.189,.828+i*.242,2.544,.012,.053,rose));
 for(let s of sides){
  bed.push(rbox(s*.641,1.179,-1.102,1.228,.352,.795,white,.165,[-.26,.05*s,.04*s],9),
    rbox(s*.641,1.164,-1.105,1.24,.036,.808,'#aacbd9',.015,[-.26,.05*s,.04*s],7));
  for(let f of sides){
   const x=s*1.304,z=f*1.564,y=f<0?1.48:1.083;
   bed.push(cy(x,(y+.5)/2,z,.068,y-.5,aqua,zero,.068,14),cy(x,y-.05,z,.092,.079,brass),bl(x,y+.049,z,.202,.196,.202,gold),cy(x,y-.131,z,.084,.037,lemon));
   bed.push(cy(1.199*s,.453,1.36*f,.083,.122,steel),cy(1.199*s,.43,1.36*f,.118,.041,navy));
  }
 }
 asset('bed',bed);
 asset('pad',[cy(0,0,0,.147,.006,'#746755',zero,.147,18)]);
 const homes=[];
 for(let i=-3;i<=3;i++){
  const x=i*3.64,h=4.2+Math.sin(i)*.539;
  homes.push(bx(x,h/2-.9,0,3.5,h+1.8,2.76,['#7baac9','#ffc561','#db836e','#a8c586'][Math.abs(i)]),bx(x,h,0,3.65,.212,2.86,navy),bx(x,1.11,1.391,.784,1.78,.051,'#34588f'));
  for(let j of [-1,0,1])for(let k of [1.46,h-.836])if(k>2||j)homes.push(bx(x+1.08*j,k,1.425,.824,1.03,.061,white),bx(x+1.08*j,k,1.463,.692,.85,.041,'#418cc4'),bx(x+1.08*j,k,1.49,.729,.049,.033,ice));
  if(i%2){homes.push(cy(x,1,2.24,.091,2,oak));for(let j of [-1,0,1])homes.push([new T.IcosahedronGeometry(.808,1),x+.588*j,2.376-.599*Math.abs(j),2.212,j?'#5aa536':'#89c441',zero])}
 }
 asset('homes',homes);
 const wheel=[cy(0,0,0,.217,.14,inkBlue,rad,.217,32)];
 for(let s of sides){
  wheel.push(cy(.072*s,0,0,.181,.021,cream,rad),cy(.087*s,0,0,.14,.017,brass,rad),cy(.099*s,0,0,.117,.015,navy,rad));
  for(let i=0;i<4;i++)wheel.push(bx(.112*s,0,0,.017,.034,.24,gold,[i*PI/4,0,0]));
  wheel.push(cy(.125*s,0,0,.049,.045,lemon,rad),cy(.149*s,0,0,.027,.032,teal,rad,.027,6))
 }
 for(let i=0;i<24;i++){
  const a=i*PI/12;wheel.push(bx(0,.217*Math.cos(a),.217*Math.sin(a),.128,.009,.017,'#344563',[a,0,0]))
 }
 asset('wheel',wheel);
 asset('fork',sides.flatMap(s=>[bx(.16*s,.115,.023,.039,.256,.057,steel,[.27,0,0]),cy(.162*s,0,0,.041,.042,steel,rad),cy(.195*s,0,0,.024,.032,brass,rad,.024,6),bx(.083*s,.217,.048,.21,.052,.094,steel)]));
 asset('tiller',[ring(0,0,0,.314,.029,navy),bx(0,0,0,.614,.052,.03,gold),bx(0,-.15,0,.046,.295,.032,gold),disc(0,0,0,.089,.087,brass),disc(0,0,.046,.073,.032,rose)]);
 const tray=[rbox(0,0,0,1.156,.066,.766,oak,.026),rbox(0,.047,0,1.075,.042,.722,cream,.021)];
 for(let s of sides)tray.push(bx(.538*s,.071,0,.067,.119,.761,brass),bx(0,.067,.35*s,1.112,.09,.049,brass));
 for(let i=0;i<5;i++)tray.push(cy(-.19,.119+.076*i,.066,.235,.086,i%2?brass:'#ea9340',zero,.226,24));
 tray.push(bx(-.191,.488,.065,.147,.05,.132,lemon,[0,.44,0]),cy(.283,.22,.132,.101,.314,'#fd9126',zero,.086,20),ring(.283,.375,.132,.093,.013,cream,flat),cy(.283,.338,.132,.085,.046,gold));
 for(let j=0;j<4;j++)tray.push(pastry(.051+.088*j,.251,-.179,.865,[0,D,-.18]));
 asset('tray',tray);asset('plate',[cy(0,0,0,.27,.044,ice,zero,.227),ring(0,.019,0,.247,.016,teal,flat)]);
 const bag=[rbox(0,0,0,.486,.47,.323,'#d7944d',.022),bx(0,.206,0,.505,.065,.366,'#ffe6b2')];
 for(let i=0;i<3;i++){
  const x=-.151+i*.14;bag.push(bl(x,.302+.03*i,0,.186,.689,.19,'#e18a2e',[0,0,-x*1.65]));
  for(let j=0;j<2;j++)bag.push(bl(x*(1.24+.17*j),.39+.09*j+i*.03,.081,.114,.036,.027,cream,[0,0,.39]))
 }
 asset('bag',bag);
 const fascia=[bx(0,0,0,4.55,.14,.84,'#aa2738')];
 for(let i=-8;i<=8;i++){const c=i%2?ice:scarlet;fascia.push(bx(i*.268,0,.028,.268,.158,.92,c),bl(.268*i,-.061,.486,.268,.282,.044,c))}
 asset('awning',fascia);
 asset('main',[bx(0,1.32,0,.068,2.64,.068,navy),cy(0,2.63,0,.063,.116,gold),bx(0,2.389,0,1.66,.453,.073,teal),panel(0,2.389,.041,1.61,.394,image(510,125,(g,w,h)=>{g.fillStyle=teal;g.fillRect(0,0,w,h);g.lineWidth=6;g.strokeStyle=cream;g.strokeRect(3,3,504,119);ink(g,'MAIN STREET',255,60,455,92,white)}))]);
}
