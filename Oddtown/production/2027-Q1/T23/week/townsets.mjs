/**
 * Oddtown locations and practical effects. From the built studio root run
 * node week/townsets.mjs once. In a script use dressSet(cut(1,'lake')).
 * Geometry, print artwork and animation curves are authored here. No downloads.
 */
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import * as T from '../key/studio/vendor/three.module.min.js';
import {image,ink} from './shapes.mjs';

const studio='key/studio/',read=f=>JSON.parse(fs.readFileSync(f)),write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');
const pi=Math.PI,H=pi/2,Z=[0,0,0],Y=r=>[0,r,0],X=r=>[r,0,0],R=r=>[0,0,r],v=a=>new T.Vector3(...a);
const {sin,cos}=Math,sides=f=>[-1,1].forEach(f),times=(n,f)=>{for(let i=0;i<n;i++)f(i)};
const noise=n=>{const a=sin(17.141+n*461.23)*91846.62;return a-Math.floor(a)};
const inkblue='#14273d',navy='#203f59',slate='#48637b',smoke='#91a7b7',steel='#c6d7dd',white='#fbfcf3',cream='#ffefc4',gold='#ffbe37',orange='#e87830',red='#d43731',wine='#8b303a',pine='#17685a',leaf='#6da748',teal='#218887',mint='#89cdb7',aqua='#8bd4e2',surf='#369bb6',blue='#3068a7',black='#18202b',brown='#693e31',oak='#ac6839',honey='#dfac6a',rose='#e47791',violet='#705888',glass='#25536a',light='*#fff3bc';
const back=[navy,pine,teal,blue,red,orange,honey,leaf];
const identity=()=>new T.Matrix4(),rotation=a=>new T.Quaternion().setFromEuler(new T.Euler(...a,'YXZ'));
const mat=(pos,rot=Z,scale=1)=>identity().compose(v(pos),rotation(rot),new T.Vector3().setScalar(scale));
let root,batch,space;
function fresh(name){
 root=batch={name,groups:new Map(),children:[],pos:Z,rot:Z};space=identity();
}
// A named child is also an exposed workbench control when marked movable.
function part(name,pos,draw,rot=Z,movable=true){
 const old=batch,save=space;
 batch={name,pos,rot,movable,groups:new Map(),children:[]};old.children.push(batch);
 space=identity();draw();batch=old;space=save;
}
function place(x,y,z,draw,rot=Z,scale=1){
 const save=space;space=save.clone().multiply(mat([x,y,z],rot,scale));draw();space=save;
}
function geom(g,x,y,z,c,r=Z,png=null){
 const type=png||({'*':'lit','~':'glow','@':'lacquer'}[c[0]]||'paint');
 const color=new T.Color(c.slice(-7));
 const group=batch.groups.get(type)||{p:[],n:[],c:[],uv:[],idx:[],png,type};batch.groups.set(type,group);
 g.applyMatrix4(space.clone().multiply(mat([x,y,z],r)));
 const {position:p,normal:n,uv}=g.attributes,first=group.p.length/3;
 for(let i=0;i<p.count;i++){
  group.p.push(p.getX(i),p.getY(i),p.getZ(i));group.n.push(n.getX(i),n.getY(i),n.getZ(i));
  group.c.push(color.r,color.g,color.b);if(png)group.uv.push(uv.getX(i),1-uv.getY(i));
 }
 if(g.index)for(const i of g.index.array)group.idx.push(first+i);
 else for(let i=0;i<p.count;i++)group.idx.push(first+i);
 g.dispose();
}
const box=(x,y,z,w,h,d,c,r)=>geom(new T.BoxGeometry(w,h,d),x,y,z,c,r);
const cyl=(x,y,z,r,h,c,rot=Z,b=r,n=14)=>geom(new T.CylinderGeometry(r,b,h,n),x,y,z,c,rot);
const dot=(x,y,z,r,h,c,n=20)=>cyl(x,y,z,r,h,c,X(H),r,n);
const hoop=(x,y,z,r,h,c,rot=Z,n=24)=>geom(new T.TorusGeometry(r,h,6,n),x,y,z,c,rot);
const rock=(x,y,z,w,h,d,c,rot=Z,level=0)=>geom(new T.DodecahedronGeometry(1,level).scale(w/2,h/2,d/2),x,y,z,c,rot);
const bulb=(x,y,z,w,h,d,c,rot=Z)=>geom(new T.SphereGeometry(1,14,9).scale(w/2,h/2,d/2),x,y,z,c,rot);
function rod(a,b,r,c,n=8){
 const dir=v(b).sub(v(a)),g=new T.CylinderGeometry(r,r,dir.length(),n);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
 geom(g,...v(a).lerp(v(b),.5).toArray(),c);
}
function wire(points,r,c){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c)}
function print(x,y,z,w,h,draw,rot=Z){
 const png=image(768,Math.round(768*h/w),draw);geom(new T.PlaneGeometry(w,h),x,y,z,white,rot,png);
}
function label(x,y,z,w,h,text,bg=navy,fg=cream,rot=Z){
 place(x,y,z,()=>{
  box(0,0,-.024,w,h,.047,bg);
  print(0,0,.001,w,h,(g,W,D)=>{
   g.fillStyle=bg;g.fillRect(0,0,W,D);g.strokeStyle=fg;g.lineWidth=D*.025;
   g.strokeRect(.06*D,.06*D,W-D*.12,D*.88);
   ink(g,text,W/2,.48*D,W-.36*D,D*.76,fg);
  });
 },rot);
}
// One indexed batch per finish and part. A control's pivot sits at its bearing.
function saveModel(path){
 const chunks=[],j={asset:{version:'2.0',generator:'Oddtown scenery'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[{}],materials:[],images:[],textures:[]};
 let size=0;
 function data(buf){
  const i=j.bufferViews.push({buffer:0,byteOffset:size,byteLength:buf.length})-1;
  const pad=(4-buf.length%4)%4;chunks.push(buf,Buffer.alloc(pad));size+=buf.length+pad;return i;
 }
 function vec(arr,len=3,bounds=false){
  const a=len===1?new Uint32Array(arr):new Float32Array(arr);
  const d={bufferView:data(Buffer.from(a.buffer)),componentType:len===1?5125:5126,count:a.length/len,type:len===1?'SCALAR':'VEC'+len};
  if(bounds){
   d.min=[Infinity,Infinity,Infinity];d.max=[-Infinity,-Infinity,-Infinity];
   a.forEach((v,k)=>{if(!Number.isFinite(v))throw Error(path+' invalid vertex');const t=k%3;d.min[t]=Math.min(v,d.min[t]);d.max[t]=Math.max(v,d.max[t]);});
  }
  return j.accessors.push(d)-1;
 }
 const mats=new Map();
 function emit(b){
  const n={name:b.name,translation:b.pos,rotation:rotation(b.rot).toArray()};
  const index=j.nodes.push(n)-1;
  if(b.movable)n.extras={control:b.name};
  if(b.groups.size){
   const primitives=[];n.mesh=j.meshes.push({primitives})-1;
   for(const {p,c,uv,n:normal,png,idx,type} of b.groups.values()){
    const glossy=type==='lacquer',pbr={metallicFactor:glossy?.17:.015,roughnessFactor:glossy?.27:.79};
    const m={name:png?'Lettering':type,pbrMetallicRoughness:pbr};
    const attrs={POSITION:vec(p,3,true),NORMAL:vec(normal),COLOR_0:vec(c)};
    if(png){
     const source=j.images.push({bufferView:data(png),mimeType:'image/png'})-1;
     pbr.baseColorTexture={index:j.textures.push({source})-1};
     attrs.TEXCOORD_0=vec(uv,2);m.emissiveTexture=pbr.baseColorTexture;m.emissiveFactor=[.22,.22,.22];m.alphaMode='MASK';m.alphaCutoff=.5;
    }
    if(type==='lit')m.emissiveFactor=[1,.62,.2];
    if(type==='glow')m.emissiveFactor=[.06,.19,.24];
    if(!mats.has(type))mats.set(type,j.materials.push(m)-1);
    primitives.push({attributes:attrs,indices:vec(idx,1),material:mats.get(type)});
   }
  }
  if(b.children.length)n.children=b.children.map(emit);
  return index;
 }
 emit(root);if(!j.images.length){delete j.images;delete j.textures}
 j.buffers[0].byteLength=size;
 const int=(...v)=>Buffer.from(new Uint32Array(v).buffer),jbuf=Buffer.from(JSON.stringify(j)),header=Buffer.concat([jbuf,Buffer.alloc((4-jbuf.length%4)%4,32)]);
 const body=Buffer.concat([int(0x46546c67,2,28+header.length+size,header.length,0x4e4f534a),header,int(size,0x004e4942),...chunks]);
 fs.writeFileSync(studio+path,body);
}

function fir(x,y,z,k=1){
 place(x,y,z,()=>{
  cyl(0,.8,0,.115,1.6,brown,Z,.16,7);
  times(3,i=>cyl(0,1.25+.54*i,0,.04,1.38,[pine,'#337855','#548e51'][i],Z,.86-.15*i,7));
 },Z,k);
}
function greenery(x,y,z,k=1,c=orange){
 place(x,y,z,()=>{
  cyl(0,.195,0,.26,.39,c,Z,.19,10);cyl(0,.36,0,.283,.09,c,Z,.283,10);cyl(0,.409,0,.235,.016,brown);
  times(9,i=>{const a=2.4*i,d=i*.035;bulb(d*sin(a),.88-.035*i,d*cos(a),.18,.94-.049*i,.1,i%2?pine:leaf,[i*.145,a,0])});
 },Z,k);
}
function clock(x,y,z,r){
 dot(x,y,z,r,.1,navy,32);dot(x,y,z+.065,r*.89,.05,cream,32);
 times(12,i=>{const a=i*pi/6;box(x+sin(a)*r*.72,y+cos(a)*r*.72,z+.1,.044*r,.157*r,.013,navy,R(-a))});
 rod([x,y,z+.117],[x-.48*r,y+.19*r,z+.117],r*.055,navy);rod([x,y,z+.117],[x+.46*r,y+.55*r,z+.117],r*.045,navy);
 dot(x,y,z+.13,.093*r,.031,red);
}
function paving(c1='#c4c4b9',c2='#c6c9c5',n=14,base=0,w=1,d=.74){
 box(0,base-.14,0,23,.25,21,'#8b8f8f');
 times(n,i=>times(20,j=>box((j-9.5)*w,base-.023,(i-n/2)*d,w-.011,.046,d-.011,(i+j)%2?c1:c2)));
}
function boards(n=23){
 box(0,-.12,0,18,.21,16,brown);
 times(n,i=>times(6,j=>box((j-2.5)*2.4+(i%2)*1.2,-.031,(i-n/2)*.39,2.39,.062,.383,['#c7884d','#dd9c62','#dca65e','#d0965b'][(i+3*j)%4])));
}
function skyline(z,y=0,k=1){
 place(0,y,z,()=>{
  times(15,i=>{
   const x=(i-7)*3.35,h=4+noise(i)*7;
   const c=['#6686a0','#4295a2','#889cb4','#696881','#91b2c0'][i%5];
   box(x,h/2-4,-(i%3),3.2,h,3,c);
   box(x,h-4,-(i%3),3.35,.22,3.18,steel);
   box(x+.7,h-3.75,-(i%3),1.1,.5,1.5,slate);
   if(i%3===0){cyl(x,h-2.9,-(i%3),.05,2.3,navy);bulb(x,h-1.7,-(i%3),.17,.17,.17,light)}
   times(Math.floor(h/.8)-1,j=>times(4,n=>box(x+(n-1.5)*.73,h-4.7-j*.8,1.525-(i%3),.48,.47,.085,noise(i*50+j*4+n)>.78?'~#ffe6a6':glass)));
  });
 },Z,k);
}
function pendant(x,y,z,c=red){
 cyl(x,y+.5,z,.016,1.04,navy);cyl(x,y+.08,z,.082,.25,c,Z,.31);cyl(x,y-.046,z,.316,.045,c);
 bulb(x,y-.07,z,.3,.16,.3,light);
}
function rail(x,y,z,n,spacing=1.55){
 times(n,i=>{const a=x+spacing*i;cyl(a,y+.49,z,.04,.98,slate);cyl(a,y+.07,z,.094,.14,navy)});
 for(const h of [.46,.98])rod([x,y+h,z],[x+(n-1)*spacing,y+h,z],.039,steel);
}
function lifeRing(x,y,z,r){
 hoop(x,y,z,r,.26*r,orange);
 times(4,i=>{const a=i*H+.785;geom(new T.TorusGeometry(r,.269*r,7,5,.41),x,y,z,white,R(a-.2))});
}
function wheel(b,c=navy){
 cyl(0,0,0,b,b*.67,black,R(H),b,20);
 sides(s=>{
  cyl(s*b*.33,0,0,b*.69,b*.07,c,R(H),b*.69,20);
  cyl(s*b*.38,0,0,b*.54,b*.07,steel,R(H));
  cyl(s*b*.43,0,0,b*.26,b*.12,slate,R(H));
  times(6,i=>cyl(s*b*.447,b*.405*sin(i*pi/3),b*.405*cos(i*pi/3),b*.06,b*.07,navy,R(H),b*.06,6));
 });
}

// Stepped elliptical hull, rubbing strake, pilot house and pennant.
function ferry(){
 const belt=(y,x,d,h,c,b=1)=>geom(new T.CylinderGeometry(1,b,h,12).scale(x,1,d),0,y,0,c);
 belt(.08,1.05,2.33,.7,navy,.76);belt(.41,1.05,2.33,.16,red);belt(.54,1.08,2.39,.12,cream);
 belt(.64,1.10,2.41,.10,black);belt(.697,1.04,2.34,.038,honey);
 box(0,1.27,-.33,1.57,1.16,2.04,cream);
 sides(s=>{
  times(3,i=>{const z=i*.615-.95;box(.789*s,1.467,z,.05,.584,.532,navy);box(.818*s,1.47,z,.015,.486,.434,'@'+glass)});
  box(.764*s,1.015,-.32,.1,.145,2.03,red);
  place(s*.869,1.04,-.72,()=>lifeRing(0,0,0,.24),Y(H));
  box(.364*s,1.484,.703,.63,.583,.04,navy);box(.364*s,1.484,.733,.535,.485,.04,'@'+glass);
  times(3,i=>{const a=.49+i*.475;cyl(s*1.08*sin(a),.89,2.35*cos(a),.026,.39,white)});
  wire([[0,1.08,2.34],...[.49,.965,1.44].map(a=>[s*1.08*sin(a),1.08,2.35*cos(a)])],.024,white);
  times(3,i=>{const z=i*.78-.78;hoop(s*1.02,.509,z,.169,.059,black,Y(H));rod([s*1.06,.7,z],[s*1.06,.89,z],.017,brown)});
 });
 box(0,1.887,-.34,1.81,.143,2.32,red);box(0,1.968,-.34,1.74,.04,2.22,cream);
 cyl(0,2.25,-.85,.214,.56,inkblue);cyl(0,2.39,-.85,.223,.14,red);cyl(0,2.54,-.85,.24,.065,black);
 cyl(0,2.64,.304,.033,1.38,navy);rod([-.52,2.78,.304],[.52,2.78,.304],.029,navy);
 box(0,3.04,.074,.04,.273,.455,gold);bulb(0,3.33,.304,.114,.114,.114,light);
 label(0,.994,.72,1.09,.265,'MINNOW',navy,cream);
}
function pier(){
 box(0,-.62,-7,59,.4,40,'@#258fa7');
 times(172,i=>box(noise(i)*25-12.5,-.412-.004*noise(i*3),-noise(i+7)*17,.16+noise(i*4)*1.12,.01,.025+.095*noise(i+9),[aqua,'#56c2ce','#2286a3','#48acbb'][i%4]));
 times(24,i=>box(0,-.073,-1.31+.306*i,6,.146,.296,['#ac6b3f','#c6854c','#c88453','#d6995a'][i%4]));
 sides(s=>{times(4,i=>{
  const z=-1.28+1.95*i;cyl(2.72*s,.065,z,.136,1.37,brown,Z,.15,9);cyl(2.72*s,.756,z,.146,.083,honey);
  times(3,j=>cyl(2.72*s,.48+.056*j,z,.159,.047,cream));
  if(i<3)wire([[s*2.72,.53,z],[s*2.72,.31,z+.975],[s*2.72,.53,z+1.95]],.039,cream);
 })});
 cyl(-1.604,.315,-1.3,.117,1.41,oak);lifeRing(-1.604,.76,-1.152,.329);
 times(11,i=>{
  const x=4.55*i-22.75,h=3+noise(i)*6;
  rock(x,0,-23,11,h*2,10,['#4d7a92','#4e8e90','#57848a'][i%3],Y(i*.73));
  rock(x,.3,-17,8,3.14,6,pine,Y(i*.22));
  times(3,j=>fir(x+j*1.22,.12,-14.48-noise(j+i)*1.23,.57+noise(j+31*i)*1.145));
 });
 place(-1.24,0,-10,()=>{
  rock(0,-.48,0,4,2,3,slate);
  cyl(0,2,0,.509,3.4,white,Z,.914,12);cyl(0,2.495,0,.596,.65,red,Z,.676,12);
  cyl(0,3.707,0,.83,.19,navy);cyl(0,4.093,0,.447,.702,light);
  times(6,i=>cyl(.463*cos(i*pi/3),4.098,.463*sin(i*pi/3),.036,.729,navy));
  cyl(0,4.66,0,.077,.52,red,Z,.74,8);cyl(0,5.03,0,.043,.42,navy);
  box(0,1.05,.824,.565,1.47,.144,navy);dot(0,2.989,.615,.166,.079,navy);
 },Z,1.219);
}
function transit(train){
 const l=train?4.34:3.29,body=train?teal:'#e8a02c',trim=train?red:inkblue,w=train?1.28:1.09;
 box(0,.58,0,w*1.88,.376,l*1.95,black);
 box(0,1.134,0,w*2,1.234,l*2,body);box(0,2.213,0,w*1.998,1.322,l*1.994,cream);
 box(0,2.965,0,w*2.025,.239,l*2.013,train?steel:body);
 box(0,3.115,0,w*1.81,.111,l*1.889,cream);
 box(0,3.232,-.21,w*1.21,.167,2.21,smoke);
 times(7,i=>box(0,3.311,.57-i*.264,1.125,.05,.163,slate));
 box(0,2.11,l+.017,w*1.938,1.292,.092,black);
 box(0,.611,l+.066,w*2.018,.191,.23,slate);
 box(0,.984,l+.027,w*.989,.516,.079,inkblue);
 times(4,i=>box(0,.829+.112*i,l+.078,w*.827,.038,.038,smoke));
 sides(s=>{
  box(.445*w*s,2.079,l+.073,w*.844,.946,.045,'@'+glass);
  box(.445*w*s,2.404,l+.107,w*.839,.22,.029,'@#467d92');
  rod([s*w*.379,1.6,l+.123],[s*w*.519,1.99,l+.125],.019,black);
  rod([s*w*.244,1.937,l+.129],[s*w*.735,2.045,l+.129],.025,black);
  dot(.772*w*s,1.06,l+.041,.217,.127,navy);dot(.772*w*s,1.06,l+.115,.148,.085,light);
  dot(.763*w*s,.796,l+.115,.067,.065,orange);
  box(w*s,1.318,0,.029,.172,2.01*l,trim);box(w*s,1.477,0,.033,.049,2.02*l,cream);
  const count=train?8:6,gap=2*l/count;
  times(count,i=>{
   const z=l-gap*(i+.5);
   if(i===(train?1:0)){
    box(w*s,1.644,z,.083,2.323,.993*gap,navy);
    sides(t=>{
     box((w+.05)*s,1.625,z+.225*t,.046,2.149,.422,train?red:slate);
     box((w+.09)*s,2.03,z+.225*t,.034,1.101,.327,'@'+glass);
     box((w+.088)*s,1.129,z+.225*t,.035,.555,.326,inkblue);
    });
   }else{
    box(w*s,2.171,z,.067,1.124,gap-.063,inkblue);
    box((w+.04)*s,2.174,z,.041,.979,gap-.151,'@'+glass);
    box((w+.067)*s,2.477,z,.019,.268,gap-.165,'@#47809a');
    box((w+.073)*s,2.304,z,.023,.059,gap-.082,navy);
   }
  });
  if(!train){
   rod([w*.897*s,2.717,l],[1.348*s,2.681,l+.158],.036,black);
   box(1.342*s,2.501,l+.158,.181,.364,.11,inkblue);
  }
 });
 for(const [i,offset] of (train?[3.201,2.4,-2.4,-3.201]:[1.79,-1.944]).entries()){
  part('Axle'+i,[0,train?.355:.431,offset],()=>sides(s=>place(s*(train?.86:1),0,0,()=>wheel(train?.355:.431))));
 }
 if(train){
  box(0,.424,l+.212,.584,.235,.328,black);
  wire([[0,3.276,-2.577],[0,4.019,-1.389],[0,4.643,-2.467]],.064,navy);
  rod([-.865,4.643,-2.467],[.865,4.643,-2.467],.061,navy);
  label(0,2.788,l+.089,1.752,.375,'03   CENTRAL',inkblue,gold);
 }else label(0,2.788,l+.089,1.684,.375,'12   LAKE LOOP',inkblue,gold);
 label(0,.651,l+.186,.696,.185,train?'OT 103':'OT 012',cream,inkblue);
}
function station(train){
 const offset=train?-3.108:-3.254;
 box(0,-.77,0,45,1.19,20,'#4a505b');
 times(11,i=>times(27,j=>box(j-13,-.096,i*.744-1,.995,.192,.735,(i+j)%2?'#cdbea9':'#c0b9af')));
 box(0,.009,-1.174,27,.018,.211,gold);
 times(62,i=>box(i*.4-12,.013,-1.172,.038,.024,.16,honey));
 if(train){
  times(54,i=>box(i*.61-16,-.155,offset,.27,.11,2.335,brown));
  sides(s=>box(0,-.05,offset+s*.864,39,.104,.16,slate));
  times(5,i=>{
   const x=(i-2)*6+2.94;box(x,2.188,-5.053,.16,4.92,.16,navy);
   box(x,4.694,-4.044,.16,.132,2.91,navy);
   rod([x,3.916,-5.053],[x,4.688,-4.304],.044,slate);
  });
  rod([-19,4.658,offset],[19,4.658,offset],.026,inkblue);
 }else{
  times(26,i=>box((i-13)*1.47,-.163,-5,.777,.04,.103,white));
  cyl(-1.839,1.484,-1.031,.056,2.952,navy);
  dot(-1.839,2.854,-1.031,.395,.091,pine);dot(-1.839,2.854,-.979,.344,.045,cream);
  label(-1.839,2.85,-.94,.452,.398,'12',pine,white);
  label(-1.839,2.263,-.961,.982,.282,'LAKE LOOP',pine,cream);
 }
 skyline(-14,.853,1.118);
 times(11,i=>fir(2.391*(i-5),-.105,-8-noise(i)*2,.899+noise(i)*.899));
 if(train){
  times(6,i=>{
   const x=i*4.734-11.835;box(x,2.391,-.401,.146,4.791,.174,pine);
   sides(s=>rod([x,3.887,-.401],[x+s*.951,4.658,-.401],.077,pine));
   box(x,4.681,-.401,4.758,.138,2.477,teal);
  });
  label(-.9,4.098,-.11,2.11,.555,'CENTRAL   •   3',navy,cream);
  clock(1.252,4.081,-.257,.349);
 }
}

// Classroom, city office and patient bay.
function volumes(x,y,z,n=9){
 times(n,i=>{const h=.22+.19*noise(i*3);box(x+i*.102,y+h/2,z,.095,h,.246,back[i%8]);box(x+i*.102,y+.061,z+.125,.067,.021,.01,cream)});
}
function globe(){
 bulb(0,0,0,.582,.582,.582,surf);
 for(const [a,b,w,h] of [[1.31,.24,.32,.219],[.5,.51,.49,.167],[-.809,.22,.297,.209],[-.56,-.4,.151,.366],[.412,-.241,.182,.256],[1.835,-.65,.164,.128],[3,.15,.302,.36]]){
  place(0,0,0,()=>rock(0,0,.273,w,h,.076,leaf),[-b,a,.24]);
 }
 hoop(0,0,0,.291,.006,cream,X(H));hoop(0,0,0,.294,.006,cream);
}
function classroom(){
 boards();box(0,2.67,-3.76,14,5.34,.32,'#efcc88');box(0,.477,-3.563,14,.954,.112,mint);
 box(0,.979,-3.474,14,.099,.189,oak);box(0,.101,-3.46,14,.2,.17,oak);
 box(0,2.156,-3.424,4.65,2.174,.211,brown);
 box(0,2.156,-3.296,4.478,1.998,.084,'#236154');
 box(0,1.16,-3.197,4.641,.069,.356,honey);
 box(-1.84,1.238,-3.113,.326,.086,.135,navy);box(-1.231,1.213,-3.112,.161,.04,.04,white);
 print(0,2.163,-3.246,4.346,1.911,(g,w,h)=>{
  g.fillStyle='#206151';g.fillRect(0,0,w,h);
  ink(g,'ODDTOWN   •   GEOGRAPHY',w*.5,48,w*.8,47,'#ffe190');
  g.strokeStyle='#a0cec0';g.lineWidth=3;g.beginPath();g.moveTo(71,87);g.lineTo(w-71,87);g.stroke();
  g.strokeStyle=cream;g.lineWidth=4;
  const outline=p=>{g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.stroke()};
  g.beginPath();g.arc(156,147,30,0,2*pi);g.stroke();
  outline([[36,258],[235,132],[352,226],[437,174],[554,259]]);
  outline([[157,185],[205,204],[243,177],[265,208],[289,175]]);
  times(4,i=>outline([[321+i*84,295],[396+i*84,295]]));
  outline([[519,257],[715,257],[689,282],[558,282],[519,257]]);
  outline([[605,249],[605,114],[685,235],[605,235]]);outline([[592,234],[551,234],[592,168],[592,234]]);
 });
 clock(0,3.708,-3.431,.343);
 sides(s=>{
  box(s*3.5,2.253,-3.438,1.8,2.458,.112,brown);box(s*3.5,2.253,-3.366,1.66,2.276,.062,aqua);
  box(s*3.5,2.253,-3.3,.085,2.276,.073,cream);box(s*3.5,2.253,-3.302,1.66,.085,.07,cream);
  box(s*2.924,.515,-2.963,1.723,1.028,.551,oak);
  for(const y of [.087,.549]){box(s*2.924,y+.21,-2.664,1.554,.414,.09,brown);volumes(s*2.924-.707,y,-2.58,14)}
  pendant(s*1.187,3.744,-1.25,red);
  for(const z of [-.503,.916,2.298]){
   const x=s*1.782;
   box(x,.789,z,1.18,.079,.625,honey);box(x,.675,z,1.123,.161,.517,oak);
   sides(t=>{box(x+t*.466,.3,z,.071,.611,.453,teal);box(x+t*.231,.207,z+.507,.062,.42,.302,teal);box(x+t*.23,.595,z+.702,.044,.449,.064,teal)});
   box(x,.431,z+.523,.628,.074,.44,red);box(x,.816,z+.703,.628,.256,.073,red);
   box(x,.851,z,.38,.041,.239,white,Y(.13));box(x,.882,z,.398,.022,.251,teal,Y(.13));
  }
 });
 box(-.917,.928,-2.243,2.356,.133,.856,honey);box(-.917,.46,-2.276,2.17,.917,.688,oak);
 box(-.917,.517,-1.925,1.983,.591,.042,brown);box(-.917,.517,-1.896,1.893,.502,.053,oak);
 cyl(-1.398,1.035,-2.247,.201,.079,navy);cyl(-1.398,1.148,-2.247,.039,.243,gold);
 hoop(-1.398,1.504,-2.247,.344,.021,gold);
 times(3,i=>box(-.536,1.035+.078*i,-2.274,.476,.071,.292,[red,cream,blue][i],Y(.121*i)));
 greenery(2.431,1.03,-2.92,.776);
}
function monitor(x,y,z){
 box(x,y+.037,z,.574,.074,.331,slate);box(x,y+.185,z,.113,.353,.088,navy);
 box(x,y+.637,z,1.162,.749,.104,inkblue);
 box(x,y+.641,z+.062,1.073,.647,.042,'~#133a50');
 times(6,i=>box(x-.408+i*.147,y+.412+i*.029,z+.091,.092,.103+.058*i,.019,i===5?gold:mint));
 box(x,y+.883,z+.093,.843,.033,.019,cream);box(x,y+.025,z+.381,.668,.044,.199,slate);
 times(10,i=>box(x-.275+i*.061,y+.047,z+.381,.047,.014,.149,steel));
}
function mug(){
 cyl(0,.117,0,.107,.233,red);hoop(.107,.125,0,.069,.017,red);
 cyl(0,.229,0,.091,.009,brown);hoop(0,.235,0,.1,.009,cream,X(H));
}
function fan(){
 cyl(0,0,0,.061,.133,gold,X(H));
 times(4,i=>place(0,0,0,()=>bulb(0,.153,0,.139,.259,.035,teal,R(-.247)),R(i*H)));
}
function office(){
 paving('#70838f','#788a93',17);skyline(-11,1.187,1.073);
 box(0,.528,-4.7,15,1.056,.25,pine);box(0,4.55,-.952,15,.248,8,cream);
 times(10,i=>box((i-4.5)*1.416,2.609,-4.683,.083,4.02,.186,navy));
 for(const y of [1.051,2.651,4.433])box(0,y,-4.625,15,.109,.169,navy);
 times(7,i=>box(0,4.347-i*.097,-4.475,15,.081,.104,cream,X(.349)));
 sides(s=>{
  const x=s*1.97;
  box(x,.794,-1.947,2.718,.095,1.156,honey);
  box(x,.365,-2.217,2.579,.731,.621,teal);
  sides(t=>box(x+t*1.116,.381,-2.015,.117,.763,.996,navy));
  monitor(x+.11*s,.842,-2.155);
  place(x-.691*s,.843,-1.627,mug);
  for(const z of [-1.231]){
   cyl(x,.234,z,.053,.447,black);box(x,.47,z,.746,.127,.639,navy);
   box(x,.862,z+.284,.742,.773,.134,navy,X(.154));
   times(5,i=>{const a=i*pi*.4;rod([x,.111,z],[x+.336*sin(a),.079,z+.336*cos(a)],.03,black);bulb(x+.336*sin(a),.066,z+.336*cos(a),.139,.126,.126,black)});
  }
  box(s*3.951,1.325,-3.862,1.535,2.649,.639,oak);
  times(5,i=>{const y=.15+i*.483;box(s*3.951,y+.214,-3.507,1.397,.431,.089,brown);volumes(s*3.951-.595,y,-3.398,12)});
  greenery(s*2.941,0,-3.713,1.497);
  pendant(s*1.206,3.531,-2.615,teal);
 });
 box(0,.543,-3.731,2.199,1.086,.739,slate);
 times(3,i=>sides(s=>{box(s*.521,.21+i*.343,-3.344,.976,.306,.08,steel);box(s*.521,.228+i*.343,-3.272,.274,.048,.076,slate)}));
 box(0,1.119,-3.696,2.278,.078,.829,honey);
 cyl(.689,1.197,-3.721,.214,.082,navy);cyl(.689,1.473,-3.721,.044,.517,slate);
 hoop(.689,1.751,-3.681,.31,.022,navy);hoop(.689,1.751,-3.58,.314,.019,navy);
 volumes(-.917,1.16,-3.771,6);
}
function trace(){
 box(0,0,0,.031,.438,.014,'~#92f7ab');
}
function hospital(){
 paving('#c4ded7','#e2eee6',15);box(0,2.5,-3.916,13,5,.335,'#d9eddf');
 box(0,.698,-3.692,13,1.396,.116,mint);box(0,1.418,-3.636,13,.111,.159,teal);
 box(0,.124,-3.597,13,.247,.155,teal);
 box(0,2.956,-3.669,3.65,.801,.174,teal);label(.263,2.96,-3.561,2.608,.643,'ODDTOWN   CLINIC',teal,white);
 box(-1.338,2.956,-3.554,.446,.148,.071,white);box(-1.338,2.956,-3.554,.148,.446,.071,white);
 for(const x of [-2.63,2.649]){
  box(x,1.872,-3.501,1.47,2.192,.166,white);box(x,1.872,-3.391,1.294,1.999,.078,aqua);
  times(8,i=>box(x,2.852-i*.098,-3.315,1.267,.074,.09,white,X(.23)));
 }
 box(-.876,.484,-2.621,2.811,.221,1.17,slate);
 box(-.876,.709,-2.621,2.748,.263,1.145,white);
 box(-.496,.869,-2.618,1.893,.151,1.156,teal);
 box(-1.861,.989,-2.621,.63,.255,1.004,cream,R(-.209));
 sides(s=>{
  const x=-.876+s*1.421;box(x,.883,-2.621,.1,.743,1.151,steel);box(x,1.279,-2.621,.119,.112,1.176,teal);
  sides(t=>{const z=-2.621+t*.433;cyl(x,.334,z,.055,.427,slate);dot(x,.132,z,.122,.091,navy);dot(x,.132,z+.058,.069,.063,steel)});
 });
 cyl(1.091,.855,-2.887,.061,1.714,steel);cyl(1.091,.049,-2.887,.373,.097,slate);
 box(1.091,1.758,-2.887,1.204,.921,.271,white);box(1.091,1.758,-2.738,1.062,.819,.069,inkblue);
 wire([[.639,1.76,-2.682],[.753,1.76,-2.682],[.867,1.898,-2.682],[.953,1.535,-2.682],[1.047,2.066,-2.682],[1.123,1.72,-2.682],[1.253,1.76,-2.682],[1.519,1.76,-2.682]],.016,'~#56fba7');
 label(1.371,1.993,-2.675,.293,.174,'72',inkblue,mint);
 times(3,i=>dot(.765+i*.098,1.474,-2.691,.026,.046,[mint,gold,red][i]));
 cyl(-2.591,1.198,-2.911,.036,2.397,steel);cyl(-2.591,.04,-2.911,.226,.079,slate);
 rod([-2.91,2.369,-2.911],[-2.257,2.369,-2.911],.025,steel);
 box(-2.353,2.081,-2.911,.284,.487,.137,white);box(-2.353,2.011,-2.837,.227,.258,.035,surf);
 wire([[-2.353,1.843,-2.911],[-2.241,1.179,-2.803],[-1.754,.913,-2.711]],.013,slate);
 clock(2.538,3.294,-3.476,.306);
}

// Athletics and parcel line.
function basketball(){
 bulb(0,0,0,.448,.448,.448,orange);
 for(const r of [Z,X(H),Y(H)])hoop(0,0,0,.222,.008,black,r);
 sides(s=>hoop(.121*s,0,0,.188,.008,black,Y(H)));
}
function court(){
 boards(36);box(0,.002,-2.57,2.934,.006,4.08,'#298887');
 sides(s=>box(1.508*s,.009,-2.55,.068,.012,4.152,white));
 box(0,.01,-.508,3.071,.008,.065,white);hoop(0,.011,-.507,1.488,.032,white,X(H),48);
 box(0,.01,-4.615,14,.017,.089,white);hoop(0,.005,-4.1,5.4,.046,cream,X(H),70);
 times(5,i=>{const y=i*.472;
  box(0,y+.23,-6.158-.891*i,17,.46,1.096,slate);
  times(21,j=>{
   const x=(j-10)*.754,z=-6.26-.885*i,c=(j+i)%6===0?gold:j<10?red:blue;
   box(x,y+.568,z,.625,.143,.533,c);box(x,y+.84,z-.255,.624,.553,.11,c,X(-.162));
  });
 });
 box(0,4.113,-10.978,24,8.226,.272,cream);
 box(0,3.713,-10.79,24,.396,.146,teal);
 box(0,6.562,-10.626,5.644,2.248,.306,navy);
 label(-1.704,7.153,-10.448,1.702,.499,'HOME',red,white);label(1.704,7.153,-10.448,1.702,.499,'AWAY',blue,white);
 label(0,6.353,-10.439,4.962,.989,'12       0:08       11',inkblue,gold);
 sides(s=>{
  for(const i of [0,1,2]){const x=s*(3.741+1.362*i);box(x,5.431,-10.729,.917,2.707,.111,[teal,red,gold][i]);label(x,5.339,-10.659,.668,.752,'0'+(i+1),navy,cream)}
  box(s*4.847,3.04,-5.29,.227,6.082,.227,teal);
 });
 const x=.856;
 box(x,1.587,-5.087,.214,3.176,.289,navy);box(x,.854,-5.087,.439,1.709,.491,red);
 box(x,3.244,-4.865,2.263,1.419,.138,navy);box(x,3.244,-4.772,2.103,1.29,.074,white);
 box(x,3.093,-4.721,.934,.689,.045,red);box(x,3.093,-4.688,.81,.565,.035,white);
 box(x,2.774,-4.568,.202,.09,.271,red);hoop(x,2.799,-4.15,.349,.037,red,X(H));
 times(12,i=>{const a=i*pi/6;sides(s=>rod([x+.337*sin(a),2.78,-4.15+.337*cos(a)],[x+.178*sin(a+s*.86),2.344,-4.15+.178*cos(a+s*.86)],.011,white,5))});
 hoop(x,2.34,-4.15,.182,.012,white,X(H));
}
function parcel(){
 box(0,.251,0,.62,.502,.514,honey);box(0,.255,0,.096,.515,.519,oak);
 box(.159,.319,.261,.181,.118,.014,white);times(6,i=>box(.099+i*.021,.327,.273,.009,.069,.007,black));
}
function gear(){
 dot(0,0,0,.479,.132,gold);
 times(12,i=>place(0,0,0,()=>box(0,.485,0,.124,.167,.119,gold),R(i*pi/6)));
 dot(0,0,.069,.371,.062,navy);dot(0,0,.131,.214,.087,orange);
 times(5,i=>dot(.284*sin(i*pi*.4),.284*cos(i*pi*.4),.11,.045,.018,steel));
 dot(0,0,.179,.081,.041,slate,6);
}
function factory(){
 paving('#778594','#8092a1');
 box(0,3.048,-4.697,16,6.096,.302,'#42596d');
 times(47,i=>box((i-23)*.336,2.99,-4.519,.317,5.977,.111,slate));
 for(const y of [1.801,3.037,4.26]){rod([-7,y,-4.274],[7,y,-4.274],.143,orange);times(8,i=>cyl((i-4)*1.814,y,-4.274,.17,.118,navy,R(H)))}
 box(0,1.888,-3.516,3.481,3.776,1.39,teal);box(0,1.537,-2.785,2.912,2.152,.091,inkblue);
 label(0,3.332,-2.715,2.787,.61,'PARCELS   •   04',navy,gold);
 sides(s=>{
  box(1.503*s,1.671,-2.598,.301,3.342,.476,orange);
  box(1.496*s,3.792,-3.029,.261,.142,.261,navy);cyl(1.496*s,3.961,-3.029,.104,.201,light);
  box(s*3.687,2.809,-3.497,.256,5.618,.294,inkblue);
  pendant(s*2.231,3.479,-1.81,gold);
 });
 times(4,i=>{const x=2.651+i*.611;cyl(x,1.693,-2.966,.244,3.313,steel);cyl(x,3.428,-2.966,.269,.176,navy);dot(x,2.765,-2.71,.189,.11,navy);dot(x,2.765,-2.633,.164,.07,white);rod([x,2.765,-2.581],[x+.099,2.823,-2.581],.015,red)});
 box(0,.734,-1.758,14,.349,1.035,navy);box(0,.941,-1.755,14,.096,.872,black);
 times(15,i=>{const x=(i-7)*.943;box(x,.311,-1.771,.149,.621,.748,orange);dot(x,.741,-1.219,.116,.093,slate);dot(x,.741,-1.161,.058,.059,steel)});
 times(43,i=>{cyl((i-21)*.319,.943,-1.755,.075,.807,slate,X(H));box((i-21)*.319,.882,-1.216,.166,.092,.064,gold,R(-.495))});
 times(21,i=>box((i-10)*.575,.014,-.788,.35,.019,.123,gold,Y(-.4)));
}
function lantern(){
 cyl(0,.056,0,.158,.112,inkblue);cyl(0,.257,0,.129,.308,light,Z,.129,8);cyl(0,.452,0,.072,.115,oak,Z,.187,8);
 sides(s=>cyl(s*.132,.261,0,.019,.345,navy));hoop(0,.547,0,.091,.017,navy);
}
function crystal(x,y,z,k=1){
 place(x,y,z,()=>{
  times(5,i=>place(0,0,0,()=>{
   const h=1-.115*i,c=['~#56d8e5','#2aa2c0','#6785e4','~#a779d4','#5fbab1'][i];
   cyl(0,h/2,0,.131,h,c,Z,.153,5);cyl(0,h+.146,0,.003,.294,c,Z,.131,5);
  },[i*.231,i*2.4,0]));
 },Z,k);
}
function mine(){
 box(0,-.177,-2,18,.354,22,'#725854');box(0,3.108,-14,14,6.216,.585,inkblue);
 for(let i=0;i<9;i++){
  const z=1.06-i*1.7;
  sides(s=>{
   rock(s*(3.086+noise(i)*.556),1.71,z,3.719,5.99,3.411,[slate,'#524760','#5e5b6d'][i%3],[i*.881,i*.319,0]);
   rock(s*2.397,.216,z,1.151,1.333,1.721,navy,Y(i));
   rock(s*1.41,4.433,z,4.317,2.041,3.28,navy,Y(i));
   if(i%2===1){box(s*1.556,1.572,z,.273,3.157,.303,oak,R(s*.055));box(s*1.467,2.756,z,.345,.231,.365,slate);box(s*1.617,.403,z,.31,.149,.344,slate)}
   if(i>1)cyl(s*(.432+noise(i)),3.369,z,.378,.441+noise(i),slate,Z,.015,6);
  });
  if(i%2===1)box(0,3.113,z,3.721,.278,.356,oak);
 }
 times(12,i=>{const z=-1.361-i*.918;box(0,.027,z,1.511,.083,.26,brown)});
 sides(s=>box(s*.457,.123,-6.603,.087,.116,10.941,steel));
 for(const [x,z,k] of [[-1.367,-1.432,1.143],[1.471,-.895,.751],[1.061,-3.625,1.341],[-1.067,-5.4,.801],[.832,-7.682,.662]])crystal(x,0,z,k);
 times(37,i=>{const x=(1.052+noise(i))*(i%2?1:-1),z=2-noise(i*71)*8;rock(x,.043,z,.384,.235,.365,i%2?slate:'#957a68',Y(i))});
 wire([[-1.51,2.791,-.488],[-.964,2.636,-.488],[.25,2.566,-.488],[1.47,2.792,-.488]],.024,black);
}
function bat(){
 bulb(0,0,0,.114,.167,.113,inkblue);
 sides(s=>{box(s*.034,.081,0,.031,.085,.047,inkblue,R(s*.23));dot(s*.021,.028,.057,.011,.012,light)});
 for(const [i,s] of [-1,1].entries())part('Wing'+i,[.037*s,0,0],()=>{box(.107*s,.029,0,.242,.122,.054,black,R(.317*s));box(.247*s,.011,0,.13,.082,.049,black,R(-.719*s))});
}

function manor(){
 box(0,-.17,-3,31,.318,29,'#394955');
 times(12,i=>times(4,j=>box((j-1.5)*.814,-.043,2.166-i*.546,.794,.086,.526,[slate,'#807a89','#686683'][(i+j)%3])));
 box(0,3.292,-8.657,10,6.585,4.738,'#674f69');
 times(24,i=>box(0,.148+i*.269,-6.243,9.944,.258,.158,i%2?'#624663':'#755270'));
 box(0,6.61,-8.493,10.308,.248,5.467,navy);
 cyl(0,7.951,-8.493,1.801,2.882,inkblue,Y(pi/4),7.342,4);
 function gothic(x,y,z){
  box(x,y,z,1.055,1.66,.188,navy);box(x,y,z+.111,.886,1.504,.079,light);
  box(x,y,z+.178,.097,1.566,.072,navy);box(x,y+.121,z+.176,.934,.083,.072,navy);
  box(x,y-.853,z+.089,1.24,.119,.432,smoke);
  sides(s=>box(x+.302*s,y+1.048,z,.821,.125,.269,slate,R(-s*.594)));
 }
 sides(s=>{
  const x=s*3.373;
  cyl(x,3.391,-5.279,1.441,6.782,'#564862',Y(pi/8),1.441,8);
  cyl(x,6.831,-5.279,1.632,.329,slate,Y(pi/8),1.632,8);
  cyl(x,8.862,-5.279,.038,3.85,inkblue,Y(pi/8),1.791,8);
  cyl(x,10.955,-5.279,.036,.828,navy);bulb(x,11.392,-5.279,.144,.144,.144,light);
  for(const y of [1.767,4.748])gothic(x,y,-3.924);
  gothic(1.126*s,4.693,-6.066);
  box(s*1.433,1.533,-4.684,.2,3.066,.22,slate);
  box(s*1.433,.345,-4.684,.422,.691,.442,navy);
  for(const [z,h] of [[-2.771,1.397],[-.435,1.072]]){
   const a=s*(z< -1?1.722:2.203);
   box(a,h/2,z,.349,h,.367,slate);box(a,h,z,.445,.17,.457,navy);place(a,h+.085,z,lantern);
  }
  sides(t=>{const xx=x+.556*t;wire([[xx,0,-2.774],[xx+.203*t,1.664,-2.777],[xx-.226*t,3.627,-2.626],[xx-.129*t,4.973,-2.502]],.132,inkblue);rod([xx,2.728,-2.672],[xx-.641*t,3.246,-2.641],.084,inkblue)});
  for(let i=0;i<13;i++){
   const u=s*(1.925+i*.358);box(u,.581,-2.865,.063,1.16,.064,inkblue);cyl(u,1.267,-2.865,0,.255,inkblue,Z,.105,4);
  }
  for(const h of [.349,.891])box(s*4.05,h,-2.865,4.466,.058,.083,inkblue);
 });
 box(0,3.011,-5.332,3.893,.245,2.087,navy);
 box(0,1.331,-6.016,2.04,2.663,.333,navy);
 box(0,1.306,-5.794,1.741,2.613,.119,'#1b162d');
 for(const i of [0,1,2])box(0,.109*i-.053,-3.765-i*.273,2.774,.188,.364,slate);
 box(0,.113,-5.43,2.774,.32,2.004,slate);
 dot(0,6.086,-6.043,.449,.169,navy);dot(0,6.086,-5.936,.366,.081,light);box(0,6.086,-5.874,.089,.75,.056,navy);
}
function manorDoor(){
 box(.845,1.216,0,1.69,2.432,.158,wine);
 sides(s=>times(2,i=>{
  const x=.845+s*.384,y=.642+1.123*i;box(x,y,.093,.653,.949,.074,brown);box(x,y,.144,.53,.826,.055,wine);
 }));
 dot(1.49,1.18,.229,.082,.111,gold);
}
function helicopter(){
 // Cabin faces +Z. Narrowing tail boom and swept fin terminate at the anti-torque rotor.
 bulb(0,1.347,.288,2.118,1.989,3.721,red);bulb(0,1.492,.85,2.058,1.694,2.609,'@'+glass);
 bulb(0,.986,.667,2.033,.971,2.929,red);
 box(0,1.37,-.337,1.789,1.462,1.41,red);
 box(0,2.217,-.432,1.269,.501,1.935,cream);
 cyl(0,1.578,-2.839,.477,3.824,red,X(H-.094),.108,10);
 box(0,2.241,-4.469,.147,1.386,.478,red,X(-.295));box(0,2.82,-4.644,.159,.231,.478,cream,X(-.295));
 box(0,1.781,-3.871,1.288,.092,.465,white);
 wire([[0,2.251,.924],[0,2.113,1.697],[0,1.78,2.079],[0,1.39,2.175]],.053,cream);
 sides(s=>{
  const x=.792*s;
  box(.935*s,1.442,-.231,.146,1.286,1.343,red);
  box(1.021*s,1.698,-.224,.068,.623,1.221,navy);
  box(1.06*s,1.698,-.224,.03,.536,1.102,'@'+glass);
  dot(.434*s,2.23,-1.446,.199,.311,navy);
  box(1.027*s,1.049,-.231,.073,.151,.518,cream);box(1.028*s,1.049,-.231,.071,.518,.151,cream);
  for(const z of [-.656,.918])rod([.507*s,.751,z],[x,.102,z+.182],.058,navy);
  wire([[x,.089,-1.409],[x,.089,1.332],[x,.284,1.643]],.074,inkblue);
  dot(.368*s,1.062,2.085,.116,.092,light);
 });
 cyl(0,2.554,0,.091,.351,navy);
 part('MainRotor',[0,2.782,0],()=>{
  cyl(0,0,0,.201,.141,slate);
  times(4,i=>place(0,0,0,()=>{box(1.786,0,0,3.458,.052,.181,black);box(3.411,0,0,.203,.056,.185,gold)},Y(i*H)));
 });
 part('TailRotor',[-.148,2.021,-4.48],()=>{
  cyl(0,0,0,.071,.201,navy,R(H));
  times(3,i=>place(0,0,0,()=>{box(0,.299,0,.059,.554,.086,black);box(0,.534,0,.064,.074,.09,cream)},X(i*2*pi/3)));
 });
}
function roof(){
 box(0,-.119,-2.47,19,.238,16,slate);
 cyl(0,.001,-3.279,4.138,.019,navy,Z,4.138,64);
 geom(new T.RingGeometry(3.692,3.855,72),0,.017,-3.279,gold,X(-H));
 sides(s=>{box(s*.842,.015,-3.279,.39,.018,3.131,white);rail(s<0?-8.992:3.2,0,-8.69,5,1.448)});
 box(0,.016,-3.279,1.326,.017,.416,white);
 times(12,i=>{const a=i*pi/6,x=4.047*sin(a),z=-3.279+4.047*cos(a);cyl(x,.059,z,.073,.106,black);cyl(x,.138,z,.066,.096,light)});
 skyline(-18.716,.212,1.116);
 place(-4.029,0,-5.231,()=>{
  cyl(0,1.821,0,.049,3.645,steel);cyl(0,3.612,0,.098,.124,red);
  times(6,i=>cyl(.114+i*.227,3.393-i*.019,0,.287-i*.029,.231,i%2?white:red,R(-H-.079),.315-i*.029,10));
 });
}
function cloud(){
 times(12,i=>{const a=i*2.399;rock(1.277*cos(a),.064+.124*(i%3),.488*sin(a),1.73,1.037+.385*noise(i),1.426,i%3?'#eff8fc':'#d3e7f9',Y(i))});
 rock(0,.514,.014,2.423,1.928,1.568,white);
}
function rain(){
 // Duplicate each sheet at a one-cycle offset. A frame-exact reset
 // keeps the falling drops continuous through the visible volume.
 times(443,i=>{
  const x=8*noise(i*7)-4,y=noise(i*3)*5,z=5.21*noise(i*49)-2.605;
  for(const k of [0,1])box(x-.15*y-.75*k,y+5*k,z,.009,.109+.144*noise(i+23),.009,'~#9ed9ed',R(.15));
 });
}
function umbrella(){
 cyl(0,.978,0,.039,1.943,slate);hoop(0,.128,0,.124,.029,brown);
 times(12,i=>geom(new T.CylinderGeometry(.021,.84,.409,1,1,false,i*pi/6,pi/6),0,1.696,0,i%2?red:cream));
 cyl(0,1.955,0,.043,.142,navy);
}

const props={train_view:()=>passingView(true),bus_view:()=>passingView(false),shoreline,drip,ferry,commuter:()=>transit(true),loop_bus:()=>transit(false),globe,fan,mug,trace,basketball,parcel,gear,lantern,bat,manor_door:manorDoor,helicopter,cloud,rain,umbrella,life_ring:()=>lifeRing(0,0,0,.285)};
const moving={
 boat_deck:[['shoreline',Z]],
 bus_inside:[['bus_view',Z]],
 train_inside:[['train_view',Z]],
 cavern:[['drip',[-.676,2.219,-2.676]],['bat',[.367,2.574,-1.119]]],
 lake:[['ferry',[.843,-.412,-3.877],Y(.831)]],
 train:[['commuter',[-3.713,0,-3.108],Y(H)]],
 bus:[['loop_bus',[-2.997,-.171,-3.254],Y(H)]],
 classroom:[['globe',[-1.398,1.504,-2.247],R(.218)]],
 office:[['fan',[.689,1.751,-3.647]]],
 sports:[['basketball',[.663,.224,.014]]],
 hospital:[['trace',[.71,1.744,-2.663]]],
 factory:[['gear',[-.423,2.074,-2.48]],['gear',[.619,2.074,-2.48],R(.2618)],['parcel',[.591,1.017,-1.741]]],
 cave:[['lantern',[-.964,2.061,-.488]],['bat',[.479,2.317,-.788]]],
 haunted:[['manor_door',[-.845,.274,-5.583]],['bat',[.751,3.249,-2.463]]],
 helipad:[['helicopter',[.171,.027,-3.239],Y(.819)]]
};
const stages={boat_deck:sundeck,bus_inside:()=>carriage(false),train_inside:()=>carriage(true),cavern,lake:pier,train:()=>station(true),bus:()=>station(false),classroom,office,sports:court,hospital,factory,cave:mine,haunted:manor,helipad:roof};
function mark(label,role,eye,target,fov,actorX,yaw,hour,indoor,x,z,story,framing){
 return {label,role,source:'new',category:'New set',anchor:Z,actorZone:{x,z},actor:[actorX,.007,0],ground:.007,indoor,hour,facingDegrees:yaw,camera:{eye,target,fov},story,framing};
}
export const townPlaces={
 lake:mark('Minnow pier','fisher',[-.346,2.783,7.126],[0,1.372,-.504],47,-.632,2,10,false,[-1.08,1.704],[-.488,1.827],'Catch the little ferry, pass a life ring or signal the lighthouse.','The pier ends at z −1.46. The waterline is y −0.42.'),
 train:mark('Central Station','conductor',[4.667,2.169,5.552],[0,1.757,-.728],48,-.321,28,11,false,[-1.182,1.262],[-.509,1.885],'A last-minute arrival on platform three.','Track runs along X. Keep actors behind the yellow line at z −1.17.'),
 bus:mark('Lake Loop stop','driver',[4.24,1.932,5.762],[0,1.417,-.849],47,.28,33,14,false,[-.994,1.175],[-.418,1.576],'Flag down the number 12 or race the last bus.','Route runs toward +X behind the waiting mark.'),
 classroom:mark('Geography class','teacher',[-.042,1.629,5.822],[0,1.459,-.457],47,.551,-6,11,true,[-.677,.862],[-.898,1.686],'Spin a globe, point to a chalk drawing or pass a note between desks.','Leave the center aisle open. Globe center is left of the classroom board.'),
 office:mark('Skyline office','reporter',[-.513,1.829,5.772],[0,1.351,-.524],47,-.306,6,15,true,[-1.039,1.068],[-.55,1.373],'Chase a missing report past the desk fan or compare two charts.','Camera looks through the aisle toward a real skyline beyond the window.'),
 sports:mark('Overtime court','coach',[-.685,1.688,6.354],[0,1.878,-.485],49,-.364,8,13,true,[-1.794,.137],[-.952,1.55],'Beat the buzzer or chase a lost basketball.','Rim center is [0.856, 2.799, −4.15]. Ball radius is 0.224.'),
 hospital:mark('Oddtown clinic','doctor',[.341,1.872,5.426],[0,1.367,-.709],47,.277,-1,10,true,[-1.256,1.379],[-.762,1.628],'Read the monitor, visit a patient or inspect a strange X-ray.','The bed sits on the left. The monitor faces +Z.'),
 factory:mark('Parcel works','foreman',[-.886,1.941,6.239],[0,1.46,-.484],46,-.356,2,12,true,[-1.447,1.241],[-.407,1.741],'Stop a parcel between the meshing gears and the end of the line.','The rollers carry parcels toward +X at y 1.018, z −1.75.'),
 cave:mark('Firefly mine','miner',[.073,1.614,5.783],[0,1.383,-.266],45,.297,-6,18.627,false,[-.686,.682],[-.656,1.349],'Track a bat between crystal seams beneath the hanging lantern.','The rail bed starts beyond z −1.13. Keep feet on the cleared floor.'),
 haunted:mark('Briar Hall','ranger',[.726,1.359,8.437],[0,2.841,-.562],52,-.665,11,18.682,false,[-1.102,1.103],[-1.221,1.573],'Approach the haunted mansion just as the door swings open.','The first stone step begins at z −3.58. Door hinge is on the left.'),
 helipad:mark('Rescue rooftop','pilot',[.543,2.639,7.654],[-.248,1.379,-.948],49,-.72,18,16,false,[-1.51,-.33],[-.316,1.907],'Board a rescue helicopter above the skyline.','The helicopter rises behind the actor. Rotor radius is 3.52.')
,
 boat_deck:mark('Aboard the Minnow','fisher',[.037,1.763,5.689],[0,1.467,-.22],60,.155,2,11,false,[-.79,.79],[-1.426,1.73],'Ride the lake ferry past pines, rocky islands and sailboats.','Bow rail at z −2.35. Port and starboard benches face the center walkway.'),
 train_inside:mark('Central local carriage','conductor',[.091,1.944,4.163],[0,1.236,-.192],59,-.022,7,11,true,[-.172,.172],[-2.75,2.76],'Check the tickets between blue seats as houses go by the carriage windows.','Clear center aisle runs down Z. Seats face +Z. Use passenger() for seated actors.'),
 bus_inside:mark('Lake Loop aisle','driver',[-.083,1.873,4.171],[0,1.161,-.218],58,.035,-4,13,true,[-.166,.166],[-2.646,2.759],'Watch for the next stop, drop a fare or press the red request button.','Green benches face +Z. Keep the aisle clear between yellow poles.'),
 cavern:mark('Echo grotto','miner',[-.479,1.672,5.263],[0,1.359,-.242],47,.18,-3,17.71,false,[-.382,.895],[-.819,1.318],'Follow falling water into a rocky cave with stalactites and an underground pool.','The dry shelf ends at z −2.14. A lantern stands to the left of the safe zone.')
};
export const passengerRows=[-3.109,-1.812,-.515,.782,2.079,3.376];
const parked=i=>'Parked'+i;
const ease=u=>u*u*(3-2*u);
const bound=x=>Math.min(1,Math.max(0,x));
function addTrack(shot,name,id,motion,step=4){
 const end=shot.end-shot.start-1,keys=[];
 if(!Number.isInteger(end)||end<0)throw Error('Invalid shot duration');
 if(shot.subjects.some(a=>a.id===id))throw Error('Duplicate dressing '+id);
 function sample(f){return {frame:shot.start+f,...motion(f,f/Math.max(end,1))}}
 for(let f=0;f<end;f+=step)keys.push(sample(f));
 keys.push(sample(end));const {frame,...start}=keys[0];
 const a={id,asset:'town_'+name,pose:'prop',contact:false,scale:1,rotation:Z,...start,keys};
 shot.subjects.push(a);return a;
}
/** Weather may also be added to any existing location. Frame units use the studio fps. */
export function weather(shot,{rain=false,clouds=true,center=[0,0,-.568],fps=60}={}){
 const [x,y,z]=center;
 if(clouds)for(const [i,sign] of [-1,1].entries()){
  addTrack(shot,'cloud','sky'+i,f=>({position:[x+sign*2.164+f/fps*.233,y+5.411+i*.426,z-8.37-i*2.8],scale:.994+i*.116}),120);
 }
 if(rain){
  shot.overcast=true;
  const cycle=Math.max(2,Math.round(fps*.59));
  addTrack(shot,'rain','rain',f=>{const u=f%cycle/cycle;return {position:[x+.75*u,y-5*u,z]}},1);
 }
 return shot;
}
/** Set travel in world units, lift in metres, fps in frames per second.
 * Default moving props replace the parked set dressing using stageHide.
 * Pass motion:false to keep parked props. Works in ordinary 60 fps cuts.
 */
export function dressSet(shot,{motion=true,travel=2.34,lift=1.571,fps=60,rain=false,clouds=false}={}){
 if(!moving[shot.stage])throw Error('Unknown town set '+shot.stage);
 if(motion)for(const [i,[name,pos,rot=Z]] of moving[shot.stage].entries()){
  (shot.stageHide??=[]).push(parked(i));
  addTrack(shot,name,'set_'+name+'_'+i,(f,u)=>{
   const t=f/fps,angle=t*2*pi,position=[...pos],rotation=[...rot],bones={};
   switch(name){
    case 'bus_view':case 'train_view':position[2]=Math.min(11.4,Math.max(-11.4,travel*(u-.5)*3.42));break;
    case 'shoreline':position[0]=travel*(u-.5);position[1]=.067*sin(t*2.316);position[2]=.257*cos(t*1.38);break;
    case 'drip':position[1]=2.519-2.821*(t%1)**2;break;
    case 'ferry':position[1]+=.043*sin(t*2.8);rotation[2]=.041*sin(t*2.8+.41);rotation[0]=.021*cos(t*2.8);break;
    case 'commuter':case 'loop_bus':{
     const d=-travel*(1-ease(bound(u/.784)));
     position[0]+=d;times(name==='commuter'?4:2,k=>bones['Axle'+k]=X(d/(name==='commuter'?.355:.431)));break;
    }
    case 'globe':rotation[1]=angle*.23;break;
    case 'fan':rotation[2]=angle*2.32;break;
    case 'basketball':{
     const phase=t*1.183%1;
     position[1]+=1.063*4*phase*(1-phase);rotation[2]=angle*.526;break;
    }
    case 'trace':position[0]=.633+.872*(t%1);break;
    case 'parcel':position[0]=-2.76+5.52*u;break;
    case 'gear':rotation[2]+=(i===1?-1:1)*angle*.251;break;
    case 'lantern':rotation[2]=.156*sin(angle*.478);position[0]+=.547*sin(rotation[2]);position[1]+=.547*(1-cos(rotation[2]));break;
    case 'bat':position[0]+=.712*sin(angle*.481);position[1]+=.156*sin(angle*.963);
     bones.Wing0=R(sin(angle*4.14)*.749);bones.Wing1=R(-bones.Wing0[2]);break;
    case 'manor_door':rotation[1]=-1.294*ease(bound((u-.134)/.726));break;
    case 'helicopter':position[1]+=lift*ease(bound((u-.16)/.84));bones.MainRotor=Y(angle*2.43);bones.TailRotor=X(angle*5.43);break;
   }
   return {position,rotation,...(Object.keys(bones).length?{bones}:{})};
  },['trace','basketball'].includes(name)?1:name==='bat'?2:4);
 }
 if(rain||clouds)weather(shot,{rain,clouds,fps});
 return shot;
}
export function buildTownSets(){
 const catalog=read(studio+'asset-catalog.json'),base=read(studio+'project-base.json'),places=read(studio+'places.json');
 fs.mkdirSync(studio+'models/townsets',{recursive:true});
 const register=(id,kind,build)=>{
  const path='./models/townsets/'+id+'.glb';
  for(const data of [catalog,base]){
   if(data.assets[id]&&data.assets[id]!==path)throw Error('Asset ID already used '+id);
   data.assets[id]=path;data.assetKinds[id]=kind;
  }
  fresh(id);build();saveModel(path);
 };
 for(const [id,fn] of Object.entries(props))register('town_'+id,'prop',fn);
 for(const [id,fn] of Object.entries(stages)){
  register(id,'stage',()=>{
   fn();
   moving[id].forEach(([key,pos,rot],i)=>part(parked(i),pos,props[key],rot,false));
  });
  catalog.places[id]=places[id]=townPlaces[id];
 }
 write(studio+'project-base.json',base);write(studio+'asset-catalog.json',catalog);write(studio+'places.json',places);
 if(fs.existsSync('places.json'))write('places.json',{...read('places.json'),...townPlaces});
 console.log('Installed',Object.keys(stages).length,'sets and',Object.keys(props).length,'independent props.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)buildTownSets();

// Passenger sets are in vehicle-local coordinates. The world moves outside
// the windows, so the same standing and seat controls work throughout a ride.
function carriage(train){
 const base=train?teal:'#e8a02c',trim=train?red:gold,seat=train?blue:pine,roof=train?3.054:2.727;
 const w=1.897;
 box(0,-.086,0,2*w,.172,9.175,'#566576');
 box(0,.002,0,1.434,.007,9.122,train?'#476e87':'#708085');
 box(0,roof+.06,0,2*w,.125,9.175,cream);
 times(9,i=>{const z=(i-4)*.986;
  box(0,roof-.023,z,1.252,.045,.545,steel);box(0,roof-.057,z,1.146,.036,.447,light);
 });
 sides(s=>{
  const edge=s*w;
  box(.717*s,.008,0,.034,.007,9.122,trim);
  box(edge,.456,0,.118,.914,9.175,base);
  box(edge,roof-.201,0,.141,.4,9.175,cream);
  box(edge,.934,0,.205,.093,9.175,navy);
  box(edge,roof-.41,0,.17,.084,9.175,navy);
  times(8,i=>{
   box(edge,1.653,(i-3.5)*1.294,.15,1.821,.101,navy);
   box(edge-s*.043,1.674,(i-3.5)*1.294,.103,1.731,.051,steel);
  });
  rod([s*.769,2.469,-4.512],[s*.769,2.469,4.512],.038,trim);
  if(train){
   box(s*1.623,2.347,0,.536,.063,9.173,steel);
   box(s*1.352,2.43,0,.058,.182,9.173,navy);
   for(let i=0;i<4;i++)place(s*1.622,2.58,1.813*i-3.209,()=>{box(0,0,0,.375,.409,.776,[red,honey,teal,navy][i]);sides(q=>box(0,0,.212*q,.388,.419,.059,brown));hoop(0,.178,0,.093,.019,inkblue,Y(H))});
  }
  for(const z of [-3.109,-1.812,-.515,.782,2.079,3.376]){
   const x=s*1.304;
   box(x,.167,z,.243,.328,.306,slate);
   box(x,.347,z,1.066,.117,.568,seat);
   box(x,.754,z-.251,1.066,.927,.124,seat,X(-.09));
   box(x,1.147,z-.232,1.064,.122,.143,trim);
   if(train)box(x,1.077,z-.201,.71,.217,.151,cream);
   if(!train){
    rod([x-s*.43,1.156,z-.259],[x-s*.43,1.36,z-.259],.028,trim);
    rod([x+s*.43,1.156,z-.259],[x+s*.43,1.36,z-.259],.028,trim);
    rod([x-s*.43,1.36,z-.259],[x+s*.43,1.36,z-.259],.028,trim);
   }
   if(z===-1.812||z===2.079){
    cyl(.763*s,roof/2,z-.272,.031,roof,trim);
    if(!train){box(s*.763,1.46,z-.272,.112,.186,.108,red);dot(.763*s,1.469,z-.201,.036,.044,cream)}
   }
  }
  for(const z of [-3.118,-1.726,-.312,1.068,2.438,3.833]){
   box(.769*s,2.322,z,.042,.269,.047,navy);
   hoop(.769*s,2.124,z,.106,.021,trim);
  }
 });
 if(train){
  box(0,1.54,-4.52,3.781,3.09,.163,steel);
  box(0,1.271,-4.377,1.906,2.537,.177,navy);
  sides(s=>{
   const x=.452*s;
   box(x,1.223,-4.272,.873,2.386,.071,teal);
   box(x,1.606,-4.205,.648,1.184,.084,navy);box(x,1.606,-4.156,.562,1.084,.038,'@'+glass);
   box(x,.589,-4.221,.873,.135,.075,cream);
   box(1.362*s,1.668,-4.389,.543,.918,.086,cream);
   times(5,i=>box(1.364*s,1.336+i*.167,-4.324,.434,.034,.033,back[i]));
  });
  label(0,2.748,-4.225,1.557,.407,'NEXT   CENTRAL',inkblue,gold);
 }else{
  box(0,.587,-4.516,w*2,1.173,.199,base);
  box(0,2.481,-4.514,w*2,.532,.197,base);
  box(0,1.611,-4.516,.103,1.756,.137,navy);
  box(0,1.05,-4.268,w*2,.139,.517,navy);
  label(0,2.466,-4.34,1.686,.386,'12   LAKE LOOP',inkblue,gold);
  hoop(-.862,1.344,-3.957,.308,.039,black,X(.541));
  rod([-.862,1.344,-3.957],[-.862,.973,-4.309],.056,navy);
  box(.347,1.256,-3.857,.462,.644,.337,slate);label(.347,1.396,-3.667,.388,.163,'FARE',navy,cream);
  box(.347,1.189,-3.673,.251,.057,.08,black);
 }
 box(0,roof/2,4.584,w*2,roof,.164,base);
}
function passingView(train){
 sides(s=>{
  times(19,i=>{
   const z=(i-9)*2.316,x=s*(5.11+noise(i+31)*1.661);
   if(i%3===0){
    box(x,1.287,z,2.816,3.826,2.71,back[i%8]);
    box(x,3.222,z,3.018,.16,2.904,cream);
    cyl(x,3.933,z,.144,1.316,navy,Y(pi/4),2.223,4);
    for(const y of [.744,2.213])sides(q=>{box(x-1.412*s,y,z+q*.707,.146,.997,.713,cream);box(x-1.516*s,y,z+q*.707,.095,.862,.583,glass)});
   }else fir(x,-.813,z,.964+noise(71*i)*.873);
  });
  box(s*6.221,-.912,0,9,.237,60,leaf);
  rod([s*3.655,.437,-22],[s*3.655,.437,22],.063,steel);
  times(13,i=>cyl(s*3.655,-.241,(i-6)*3.2,.068,1.37,slate));
 });
 if(!train){
  box(0,-.794,0,7,.109,46,slate);
  times(19,i=>box(0,-.722,(i-9)*2.13,.116,.036,1.469,cream));
  times(11,i=>fir((i-5)*2.114,-.817,-18-noise(i)*2,1.417));
 }
}
function sundeck(){
 box(0,-.267,.446,4.697,.412,5.87,navy);
 times(25,i=>box(0,-.037,-2.359+i*.234,4.715,.074,.227,i%2?honey:'#c58c57'));
 box(0,-.464,-2.39,4.696,.343,.154,red);
 rail(-2.297,0,-2.35,6,.919);
 sides(s=>place(2.297*s,0,-2.35,()=>rail(0,0,0,7,.91),Y(-H)));
 lifeRing(1.173,.563,-2.271,.311);lifeRing(-1.22,.563,-2.271,.311);
 sides(s=>{
  const x=1.832*s;
  for(const z of [-.788,.863]){
   sides(q=>box(x,.176,z+q*.556,.411,.353,.074,red));
   times(4,i=>box(x+(i-1.5)*.145,.387,z,.134,.073,1.586,oak));
   times(3,i=>box(x+s*.279,.512+i*.133,z,.067,.123,1.584,honey));
  }
  cyl(2.234*s,1.569,2.916,.054,3.138,white);
 });
 box(0,3.175,3.123,4.94,.143,.724,red);
 times(15,i=>box((i-7)*.327,3.047,2.797,.327,.194,.096,i%2?cream:red));
 cyl(-2.196,1.576,-1.927,.041,3.147,white);box(-1.747,2.799,-1.927,.894,.539,.051,red);
 label(-1.747,2.799,-1.873,.845,.432,'MINNOW',red,cream);
}
function shoreline(){
 box(0,-.917,-4,54,.344,44,'@#319db8');
 times(193,i=>box(noise(i)*28-14,-.741,-noise(i+7)*16,.16+noise(i*4)*1.173,.011,.039+.087*noise(i+9),[aqua,'#56c2ce','#2286a3','#48acbb'][i%4]));
 times(17,i=>{
  const x=(i-8)*2.63;rock(x,-.323,-21.64,9,6.18+noise(i)*6,9,'#699799',Y(i*.341));rock(x,-.737,-13.873,5.118,2.639,4.9,pine,Y(i*.199));
  fir(x,-.421,-11.287,.78+noise(i)*.836);fir(x+.713,-.189,-12.265,.682+noise(i+4)*.411);
 });
 for(const x of [-5.84,3.731]){
  place(x,-.745,-7.102,()=>{
   cyl(0,.218,0,.361,.433,navy,Z,.745,8);cyl(0,1.414,0,.029,2.166,oak);
   const sail=new T.Shape();sail.moveTo(.073,.477);sail.lineTo(.947,.477);sail.lineTo(.073,2.373);sail.closePath();
   geom(new T.ExtrudeGeometry(sail,{depth:.047,bevelEnabled:false}),0,0,0,cream);
   box(.173,2.49,0,.341,.151,.056,red);
  });
 }
}
function cavern(){
 box(0,-.114,.773,18,.228,5.827,'#796261');
 box(0,-.694,-6.742,14,.933,9.463,'@#164760');
 box(0,2.946,-13.274,13,8.113,.937,navy);
 times(100,i=>box(noise(i)*8-4,-.224,-2.244-7*noise(i+7),.034+noise(i*4)*.719,.011,.028,i%2?'~#37859a':teal));
 times(66,i=>{
  const s=i%2===0?-1:1,q=i%3;
  const z=2.83-noise(i)*15;
  const c=['#405679','#546287','#635679','#41516e','#857682'][i%5];
  if(q===0)rock(s*(.642+noise(i*99)*2),4.633,z,4.979,1.071+noise(i*31)*2.216,3.771,c,Y(i*.831));
  else rock(s*(3.078+noise(i*4)*1.47),q===1?.714:2.887,z,3.277+noise(i*9),3.941,3.178,c,[i*.88,i*.97,0]);
 });
 for(let i=0;i<31;i++){
  const x=6*noise(i)-3,z=-noise(i*91)*10-1.43,h=.59+noise(i*7)*1.217;
  cyl(x,4.179-h*.5,z,.41,h,'#6a7d98',Z,.026,5);
  cyl(x,3.621-h*.5,z,.286,h,'#5b7493',Z,.021,5);
 }
 for(const [x,z,k] of [[-1.637,-.946,1.012],[1.677,-1.072,.759],[1.218,-3.817,1.457],[-1.107,-6.411,.979],[.432,-9.513,1.827]]){
  rock(x,-.166,z,1.826,.752,1.386,slate,Y(k));crystal(x,.106,z,k);
 }
 times(48,i=>{const x=(1.071+noise(i))*(i%2?1:-1),z=2-noise(i*71)*4;rock(x,.057,z,.175+.397*noise(i),.114+.258*noise(i*11),.52,i%2?slate:'#957a68',Y(i))});
 place(-.866,0,-.23,lantern);
}
function drip(){
 bulb(0,0,0,.068,.104,.068,'~#73ceeb');cyl(0,.082,0,.007,.112,'~#73ceeb',Z,.034,6);
}

/** Seat an existing studio actor at a measured cushion mark. The R6 box leg
 * extends 0.176 below its horizontal pivot. Keep the sole off the floor. */
function seatActor(shot,asset,id,mark,yaw,scale,cheer=0){
 const [x,y,z]=mark;
 const actor=addTrack(shot,asset,id,(frame,u)=>{
  const phase=pi*4*u+cheer,arm=cheer?1.88+.54*sin(phase):.42;
  return {position:[x,y-.529*scale,z],scale,yaw,bones:{
   torso:[.017*cos(phase),0,.021*sin(phase)],head:[.027*sin(phase),.174*cos(phase),.025],
   'thigh.L':X(-H),'thigh.R':X(-H),'upper_arm.R':[-arm,0,-.056],'upper_arm.L':[-arm+.05,0,.056]
  }};
 },12);
 actor.asset=asset;actor.face={preset:'happy'};delete actor.pose;return actor;
}
export function passenger(shot,asset,side,row,{id='seat_'+side+'_'+row,scale=.77}={}){
 if(![-1,1].includes(side)||!Number.isInteger(row)||row<0)throw Error('Use side -1 or 1 and a zero-based row.');
 if(shot.stage==='boat_deck'&&row<2)return seatActor(shot,asset,id,[1.795*side,.423,[-.788,.863][row]],-side*H,scale);
 if(['train_inside','bus_inside'].includes(shot.stage)&&row<passengerRows.length)return seatActor(shot,asset,id,[1.304*side,.406,passengerRows[row]],0,scale);
 throw Error('No passenger mark '+shot.stage+' row '+row);
}
export function crowd(shot,cast=['joe','friend','rich','clerk','woman-2','extra2']){
 if(shot.stage!=='sports'||!cast.length)throw Error('Choose the sports court and a non-empty cast.');
 const fans=[];
 times(4,r=>times(9,j=>{
  if((r*11+j)%7===3)return;
  const index=9*r+j,asset=cast[(j*7+r*5)%cast.length];
  fans.push(seatActor(shot,asset,'fan_'+index,[(j-4)*.754,.64+r*.472,-6.249-r*.885],.028*(4-j),.472+.026*noise(index),1+noise(index)*6));
 }));
 return fans;
}
/** Send the court ball through the rim. Pass a release point in stage space
 * and the frame of release and rim contact relative to the start of this cut. */
export function shootBasket(shot,from=[-.307,1.824,.516],release=12,rim=76,fps=60){
 const ball=shot.subjects.find(a=>a.asset==='town_basketball');
 if(!ball||rim<=release||release<0||rim>=shot.end-shot.start)throw Error('Dress a court shot and choose valid release and rim frames.');
 const dur=(rim-release)/fps,g=9.81;
 const speed=(2.799-from[1])/dur+.5*g*dur;
 const fall=(speed-g*dur),land=(fall+Math.sqrt(fall*fall+2*g*(2.799-.224)))/g;
 ball.keys=Array.from({length:shot.end-shot.start},(_,f)=>{
  const time=Math.max(0,(f-release)/fps),u=Math.min(1,time/dur),v=Math.max(0,time-dur),d=Math.min(v,land);
  const x=from[0]+(.856-from[0])*u,z=from[2]+(-4.15-from[2])*u;
  const y=time<dur?from[1]+speed*time-.5*g*time*time:2.799+fall*d-.5*g*d*d;
  const bounce=Math.min(.762,Math.max(0,v-land));
  return {frame:shot.start+f,position:[x,y+4.905*bounce*(.762-bounce),z+bounce*1.422],rotation:X(-6*time)};
 });
 ball.position=ball.keys[0].position;return ball;
}
