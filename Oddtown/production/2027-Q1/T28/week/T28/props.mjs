import * as T from '../../key/studio/vendor/three.module.min.js';
import {asset} from '../core.mjs';
import {bx,bl,cy,disc,ring,sign,panel,image,ink,navy,white,gold,cream,ice,black,orange} from '../shapes.mjs';
import {sides,zero,D} from './action.mjs';
const {PI,sin,cos}=Math;
const coral='#f64237',blue='#046090',turq='#19c8bb',moss='#3d9822',lemon='#ffe753',butter='#fffac9',pink='#ee506b',inkblue='#152440';
function report(head,grade,col){
 return image(380,298,(c,w,h)=>{
  c.fillStyle='#fff8df';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,0,w,72);
  ink(c,head,w/2,32,w*.93,67,white);ink(c,grade,w/2,169,217,210,col);
  c.lineWidth=9;c.strokeStyle=col;c.strokeRect(3,3,w-6,h-6);
  c.beginPath();c.moveTo(86,255);c.bezierCurveTo(147,234,239,267,294,238);c.stroke();
 })
}
function reportCards(){
 let pocket=[bx(0,0,0,.459,.225,.032,navy),bx(0,.096,.012,.467,.035,.027,blue),bx(0,-.067,.018,.422,.021,.013,turq),disc(0,.023,.024,.027,.015,gold)];
 for(let i=0;i<11;i++)pocket.push(bx(-.205+.041*i,.098,.026,.018,.007,.006,white));
 asset('pocket',pocket);
 asset('flap',[bx(0,-.065,.002,.467,.133,.022,blue),disc(0,-.085,.017,.027,.018,gold)]);
 for(let [grade,mark,col] of [['A','A','#04834a'],['C','C','#bf6411'],['D','D','#d94816'],['F','F','#d31c32'],['lunch','D−','#cd192b']]){
 const lunch=grade==='lunch',w=lunch?.39:.409,h=w*.784;
 const items=[bx(0,0,0,w,h,.018,cream),panel(0,0,.012,w,h,report(lunch?'SANDWICH':'RECESS',mark,col))];
 if(lunch)items.push(cy(0,-.264,-.018,.008,.426,'#c78437',zero,.012,8),bl(0,.187,-.018,.054,.057,.05,coral));
 asset('grade'+grade,items);
 }
 asset('scores',[bx(0,0,0,.408,.323,.018,cream),panel(0,0,.011,.408,.323,image(480,380,(g,w,h)=>{
  g.fillStyle='#fff9e4';g.fillRect(0,0,w,h);g.fillStyle=navy;g.fillRect(0,0,w,90);ink(g,'REPORT CARD',240,42,452,79,white);
  for(let [i,k] of ['MATH','ART','TAG'].entries()){let y=137+i*93;ink(g,k,120,y,190,72,inkblue);ink(g,i<2?'A':'?',376,y,170,81,i<2?'#038151':coral);g.fillStyle='#b4bcb8';g.fillRect(10,y+42,460,3)}
 }))]);
}
function pencils(){
 const graphite='#282f44',wood='#f3b667';
 asset('pencil',[cy(0,.03,0,.017,.06,graphite,zero,0,7),cy(0,.074,0,.041,.062,wood,zero,.012,7),cy(0,.298,0,.041,.402,gold,zero,.041,7),cy(0,.51,0,.043,.064,'#85c3bd',zero,.043,8),cy(0,.568,0,.039,.059,pink,zero,.039,8),bx(.004,.29,.039,.017,.374,.006,lemon),cy(0,.507,0,.045,.008,navy,zero,.045,8)]);
 const drawing=image(717,511,(g,w,h)=>{
  g.fillStyle='#fff4cc';g.fillRect(0,0,w,h);
  const line=(pts,color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.stroke()};
  const circle=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
  for(let j=0;j<2;j++){
   let x=j?478:245,y=j?154:199,col=j?blue:coral;
   line([[x-66,y+206],[x-8,y+206],[x+6,y+139],[x+59,y+118],[x+99,y+168]],navy,14);
   line([[x+16,y+41],[x+5,y+139]],col,53);
   line([[x-86,y+89],[x-43,y+39],[x+11,y+77],[x+68,y+41],[x+69,y+4]],col,15);
   circle(x+13,y-9,52,navy);circle(x+13,y-9,44,'#ffdaa7');circle(x+7,y-17,6,navy);circle(x+35,y-17,6,navy);
   line([[x+9,y+6],[x+20,y+11],[x+32,y+4]],navy,6);
   for(let i=0;i<3;i++)line([[x-114,y+78+19*i],[x-152+i*19,y+86+19*i]],col,6)
  }
  for(let i=0;i<9;i++)line([[61+i*74,449],[124+i*74,434]],moss,9)
 });
 const pad=[bx(0,0,0,.708,.047,.526,blue),bx(0,.034,0,.677,.046,.501,cream),panel(0,.059,0,.672,.485,drawing,[-D,0,0])];
 for(let j=0;j<9;j++)pad.push(ring(-.296+.074*j,.026,-.255,.048,.009,inkblue,[0,D,0]));
 asset('sketch',pad);asset('lead',[bx(.152,.008,0,.304,.008,.018,graphite)]);
 asset('stripe',[bx(.058,.012,0,.121,.027,.125,butter),bx(.057,.028,-.045,.116,.01,.027,gold)]);
 asset('glint',[bl(0,0,0,.039,.185,.022,butter),bl(0,0,0,.142,.039,.023,lemon)]);
}
function course(){
 let sides=[-1,1],p=[];
 for(let s of sides){
   p.push(cy(2.33*s,1.27,0,.035,2.54,blue),bl(2.33*s,2.55,0,.122,.122,.122,gold));
   for(let j=0;j<2;j++)p.push(cy(2.33*s,j*.084+.043,0,j?.132:.21,.079,j?white:coral));
 }
 p.push(bx(0,2.438,0,4.684,.016,.016,navy));
 for(let i=-6;i<=6;i++){
   let shape=new T.Shape();shape.moveTo(-.156,0);shape.lineTo(.156,0);shape.lineTo(0,-.291);shape.closePath();
   p.push([new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:false}),.353*i,2.435,.005,[coral,gold,turq][(i+6)%3],zero]);
 }
 asset('flags',p);asset('cone',[bx(0,.037,0,.368,.059,.368,coral),cy(0,.24,0,.022,.36,orange,zero,.159,9),cy(0,.239,0,.067,.085,white,zero,.104,9)]);
 asset('fleck',[bx(0,0,0,.019,.086,.011,'#98ca21',[0,0,.23])]);
}
function sandwich(){
 const crust='#d37820',bread='#ffca5e',cheese='#ffb716';
 let sub=[];
 for(let s of [-1,1]){
  let y=s*.106;sub.push(bx(0,y,0,.687,.113,.564,crust),bx(0,y+.017*s,0,.655,.12,.542,bread));
  for(let i=0;i<4;i++)sub.push(cy(.219-.143*i,.18*s,.086*Math.sin(4*i),.016,.012,cream,zero,.014,6));
 }
 sub.push(bx(0,-.027,0,.688,.05,.55,pink,[0,.16,0]),bx(.016,.037,0,.67,.06,.583,cheese,[0,-.26,0]));
 for(let i=0;i<7;i++)sub.push(bl((i-3)*.1,-.011,.27+.027*Math.cos(5*i),.171,.083,.116,i%2?moss:'#7dbe1a'));
 sub.push(cy(-.24,.023,.226,.129,.058,coral));
 asset('sandwich',sub);
 const slice=[cy(0,0,0,.147,.044,coral),cy(0,.023,0,.122,.007,'#ff8551')];
 for(let j=0;j<5;j++)slice.push(bl(.063*cos(j*PI*.4),.028,.063*sin(j*PI*.4),.021,.006,.033,cream));
 asset('tomato',slice);
}
export function models(){reportCards();pencils();course();sandwich()}
