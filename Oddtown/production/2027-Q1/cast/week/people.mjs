/**
 * Oddtown R6 cast extension. Run from the studio root with node week/people.mjs.
 * The imported head UVs and leg geometry stay intact. All clothing is in joint
 * space, and the workbench's accessory picker can exchange each head ensemble.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from '../key/studio/vendor/three.module.min.js';
const studio='key/studio/', models='models/cast-people/', kits='models/accessories/';
const read=file=>JSON.parse(fs.readFileSync(studio+file));
const save=(name,bytes)=>{
 const path=studio+name, data=typeof bytes==='object'&&!Buffer.isBuffer(bytes)?Buffer.from(JSON.stringify(bytes,null,2)+'\n'):bytes;
 if(!fs.existsSync(path)||!fs.readFileSync(path).equals(data))fs.writeFileSync(path,data);
};
fs.mkdirSync(studio+models,{recursive:true});
const src=fs.readFileSync(studio+'models/cast-shoulder-r6/extra2-shoulder-r6.glb');
assert.equal(src.readUInt32LE(0),0x46546c67);
const end=20+src.readUInt32LE(12), original=JSON.parse(src.subarray(20,end)), bytes=src.subarray(end+8);
const Pi=Math.PI, half=Pi/2, turns=[-1,1], vec=a=>new T.Vector3(...a), spin=[half,0,0];
const white='#fff8ea', pearl='#fffbd9', brass='#ffb92f', silver='#c7e1f2', coal='#171827', navy='#182d55', ruby='#e3233f', sea='#008985', orange='#fe642a', denim='#265988', cream='#ffdf9e', plum='#422155', onyx='#28212b', gum='#542b23', ice='#afefff', mint='#52e6b3', pink='#ef4b79', bronze='#ad560c';
const glaze=new Set([brass,silver,pearl,bronze]);
const schema=[
 // ID, name, role, face, hair, coat, trousers, trim, kit, facial hair, lenses, earrings, body width, head size
 ['mayor_gilt','Mayor Gilt','Mayor','#ffd29f','#3b1e22',plum,'#20172b',brass,'top','handlebar','monocle','',1.36,1.42],
 ['conductor','Ellis','Conductor','#c47c4e','#52251b',navy,'#172442',ruby,'peak','walrus','','',1.03,1.16],
 ['driver','June','Bus driver','#88442d','#221922','#207997',navy,cream,'beret','','square','stud',.97,1.13],
 ['teacher','Ada','Teacher','#bd704b','#271c25','#ac2c4d','#20385b',cream,'bun','','wing','pearl',.94,1.16],
 ['doctor','Dr. Ravi','Doctor','#d59060','#2a1a23',white,'#07586a',sea,'sweep','goatee','round','',1,1.14],
 ['nurse','Marisol','Nurse','#edaa74','#6e3024','#008a7e',sea,white,'pony','','','stud',.91,1.17],
 ['foreman','Mack','Foreman','#ffcca0','#ab4f21',orange,'#28496d','#ffe15b','hard','square','','',1.15,1.15],
 ['coach','Bea','Coach','#804834','#251d2b','#b51f43',navy,white,'visor','','','hoop',1.04,1.14],
 ['pilot','Inez','Pilot','#985632',onyx,'#7b3821','#233047',cream,'flyer','','','stud',.96,1.15],
 ['ranger','Pine','Park ranger','#ebaf77','#694330','#649352','#2b4d3b','#ffc441','wide','chin','aviator','',1.05,1.14],
 ['reporter','Remy','Reporter','#ffd7b2',onyx,'#4271b2',navy,pink,'bob','','wing','drop',.92,1.17],
 ['baker','Gus','Baker','#ba7553','#643123',white,'#452e47',ruby,'toque','handlebar','','',1.08,1.17],
 ['jeweler','Opal','Jeweler','#814126','#ded2c3','#5a2077','#241636',mint,'turban','','round','drop',.94,1.17],
 ['librarian','Dot','Librarian','#ffcfb4','#aaaac5','#368381','#422040',cream,'knot','','round','pearl',.92,1.2],
 ['fisher','Sal','Fisher','#d18b60','#d6d2bf','#fdac13','#153858',navy,'watch','full','','hoop',1.07,1.21],
 ['student','Kit','Student','#a76041','#302032','#ffbb29','#2d4c7f',sea,'bunches','','round','stud',.87,1.27],
 ['skater','Zee','Skater','#ffbd8a','#422359','#253453','#242342',mint,'cap','','','hoop',.96,1.2],
 ['barista','Finn','Barista','#f2ae6c','#a63c1d','#107770','#492936',cream,'quiff','goatee','square','stud',.93,1.16],
 ['miner','Greta','Miner','#9d603c','#472a29','#455983','#1f2544','#f78c25','lamp','','','hoop',1.05,1.16],
 ['dad','Dad','Parent','#ffcfaa','#753729','#2f668f','#2c3751','#ffb42a','sweep','goatee','','',1.04,1.16],
 ['kid','Bo','Child','#ffbc82','#7c4127','#f4602a','#28587d','#ffe96b','quiff','','','',.89,1.31],
 ['janitor','Sol','Caretaker','#b86d43','#8b8073','#258783','#3b4655','#bcf194','flat','walrus','square','',1.03,1.17]
];
const cast=read('cast-assets.json'), hair=read(kits+'hair-accessories.json');
const catalogs=['project-base.json','asset-catalog.json'].map(path=>[path,read(path)]);
const profiles=schema.map(([id,name,role,skin,hair,coat,pants,trim,hat,beard,glasses,earrings,width,head])=>({id,name,role,skin,hair,coat,pants,trim,hat,beard,glasses,earrings,width,head}));
for(const p of profiles){
 for(const [,catalog] of catalogs){
  const prev=catalog.assets[p.id];
  assert(!prev||prev==='./'+models+p.id+'.glb','Conflicting actor ID '+p.id);
 }
}
// Retain indices and join material-compatible pieces per joint to keep draw calls down.
function file(base=false){
 const glb=base?structuredClone(original):{asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Head kit',children:[]}],materials:[],meshes:[],accessors:[],bufferViews:[],buffers:[{}]};
 glb.asset.generator='Oddtown • R6 citizens';
 const chunks=base?[bytes]:[], cache=new Map();
 let size=base?bytes.length:0;
 function material(color,metal=false){
  const key=color+' / '+metal;
  if(cache.has(key))return cache.get(key);
  const mat={name:key,pbrMetallicRoughness:{metallicFactor:metal?.42:.015,roughnessFactor:metal?.29:.79,baseColorFactor:[...new T.Color(color).toArray(),1]}};
  const ix=glb.materials.push(mat)-1;cache.set(key,ix);return ix;
 }
 function acc(src,dim,bounds=false){
  const arr=dim===1?new Uint32Array(src):new Float32Array(src),data=Buffer.from(arr.buffer);
  const view=glb.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.length,target:dim===1?34963:34962})-1;
  chunks.push(data);size+=data.length;
  const a={bufferView:view,componentType:dim===1?5125:5126,count:arr.length/dim,type:dim===1?'SCALAR':'VEC'+dim};
  if(bounds){
   a.min=Array(dim).fill(Infinity);a.max=Array(dim).fill(-Infinity);
   for(let i=0;i<arr.length;i++){const k=i%dim;assert(Number.isFinite(arr[i]));a.min[k]=Math.min(a.min[k],arr[i]);a.max[k]=Math.max(a.max[k],arr[i])}
  }
  return glb.accessors.push(a)-1;
 }
 const ctrl=n=>glb.nodes.find(a=>a.extras?.control===n);
 function mount(joint,pieces,label){
  const groups=new Map();
  for(const [g,c] of pieces){
   const metal=glaze.has(c),color=new T.Color(c);
   if(!groups.has(metal))groups.set(metal,{p:[],n:[],c:[],i:[]});
   const m=groups.get(metal),off=m.p.length/3;
   const {position:p,normal:n}=g.attributes;
   for(let i=0;i<p.count;i++){
    m.p.push(p.getX(i),p.getY(i),p.getZ(i));m.n.push(n.getX(i),n.getY(i),n.getZ(i));m.c.push(color.r,color.g,color.b);
   }
   if(g.index)for(const i of g.index.array)m.i.push(off+i);else for(let i=0;i<p.count;i++)m.i.push(off+i);
   g.dispose();
  }
  const parent=joint?ctrl(joint):glb.nodes[0];
  for(const [metal,m] of groups){
   const primitive={attributes:{POSITION:acc(m.p,3,true),NORMAL:acc(m.n,3),COLOR_0:acc(m.c,3)},indices:acc(m.i,1),material:material('#ffffff',metal)};
   const name=label+(metal?' • metal':' • cloth');
   const mesh=glb.meshes.push({name,primitives:[primitive]})-1;
   parent.children.push(glb.nodes.push({name,mesh})-1);
  }
 }
 function flush(name){
  glb.buffers[0].byteLength=size;
  const j=Buffer.from(JSON.stringify(glb)),b=Buffer.concat([j,Buffer.alloc((-j.length)&3,32)]);
  const u=(...a)=>Buffer.from(new Uint32Array(a).buffer);
  save(name,Buffer.concat([u(0x46546c67,2,28+b.length+size,b.length,0x4e4f534a),b,u(size,0x004e4942),...chunks]));
 }
 return {glb,ctrl,mount,material,flush};
}
// Modeling helpers use metres in native head, shoulder, torso or thigh coordinates.
function bench(){
 const pieces=[];
 function place(geo,c,x,y,z,r=[0,0,0]){
  geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...r))).translate(x,y,z);
  pieces.push([geo,c]);
 }
 const box=(c,x,y,z,w,h,d,r)=>place(new T.BoxGeometry(w,h,d),c,x,y,z,r);
 const ball=(c,x,y,z,w,h=w,d=w,r)=>place(new T.SphereGeometry(1,16,10).scale(w/2,h/2,d/2),c,x,y,z,r);
 const cyl=(c,x,y,z,rad,h,r,base=rad,n=28)=>place(new T.CylinderGeometry(rad,base,h,n),c,x,y,z,r);
 const disc=(c,x,y,z,rad,h=.01,n=28)=>cyl(c,x,y,z,rad,h,spin,rad,n);
 const ring=(c,x,y,z,rad,gauge,r)=>place(new T.TorusGeometry(rad,gauge,7,30),c,x,y,z,r);
 function stroke(c,gauge,pts,loop=false){
  const curve=new T.CatmullRomCurve3(pts.map(vec),loop);
  place(new T.TubeGeometry(curve,Math.max(5,4*pts.length),gauge,7,loop),c,0,0,0)
 }
 function patch(c,points,z,depth=.01){
  const shape=new T.Shape(points.map(a=>new T.Vector2(...a)));
  place(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),c,0,0,z)
 }
 function star(c,x,y,z,r,n=5){
  const pts=Array.from({length:2*n},(_,i)=>[x+r*Math.sin(i*Pi/n)*(i%2?.48:1),y+r*Math.cos(i*Pi/n)*(i%2?.48:1)]);
  patch(c,pts,z,.008)
 }
 return {pieces,box,ball,cyl,disc,ring,stroke,patch,star,place};
}
function headKit(p,hatless=false){
 const {hat,beard,glasses,earrings,hair:h,coat,trim}=p;
 const {pieces,box,ball,cyl,disc,ring,stroke,patch,star}=bench();
 const curl=(x,y,z,s)=>ball(h,x,y,z,s);
 const capHair=()=>ball(h,0,.333,-.026,.456,.182,.434);
 const bun=(x,y,z,r)=>{curl(x,y,z,r);for(let i=0;i<7;i++)curl(x+r*.354*Math.cos(i*2*Pi/7),y+r*.354*Math.sin(i*2*Pi/7),z+.018,r*.45)};
 const tied=()=>{ball(trim,0,.407,-.145,.21,.087,.2);bun(0,.466,-.166,.242)};
 const fringe=()=>{for(const s of turns)ball(h,.107*s,.348,.128,.26,.087,.136,[0,s*.29,-s*.3])};
 const bill=(c,tilt=0)=>ball(c,0,.342,.186,.415,.047,.297,[.11,0,tilt]);
 ball(h,0,.221,-.119,.402,.338,.227);
 for(const s of turns)ball(h,.18*s,.238,-.039,.103,.219,.287,[.25,0,0]);
 if(hat==='top'){
  for(const s of turns){
   ball('#867673',s*.193,.252,.048,.061,.126,.152,[0,0,s*.1]);
   for(let i=0;i<3;i++)ball(h,s*(.189+i*.017),.285-i*.026,.025,.104,.066,.22,[.36,0,.39*s]);
  }
  if(hatless){capHair();fringe()}
  else{
   cyl(coal,0,.373,0,.294,.038);cyl(brass,0,.367,0,.297,.011);
   cyl('#271629',0,.482,0,.226,.227,undefined,.197);cyl('#201227',0,.596,0,.232,.02);
   cyl(ruby,0,.424,0,.212,.055,undefined,.204);
   cyl(brass,0,.452,0,.213,.011);cyl(brass,0,.397,0,.208,.011);
   disc(brass,0,.429,.214,.045,.016,10);disc(ruby,0,.429,.224,.032,.01);star(pearl,0,.43,.231,.027);
  }
 }else if(hat==='peak'){
  cyl(coat,0,.423,0,.264,.119,undefined,.207);cyl(coal,0,.365,0,.228,.063);bill(coal);
  for(const y of [.365,.394])cyl(brass,0,y,0,.231,.01);
  disc(brass,0,.428,.26,.037,.013);star(coat,0,.428,.269,.024);
 }else if(hat==='beret'){
  bun(-.068,.19,-.203,.276);capHair();
  ball(coat,.043,.42,0,.53,.191,.479,[0,0,.18]);cyl(navy,0,.359,0,.221,.043);bill(navy);
  disc(trim,.064,.408,.235,.023);
 }else if(hat==='bun'||hat==='knot'){
  capHair();fringe();tied();
  if(hat==='bun')for(let i=0;i<7;i++){const t=i*.67;curl(.16*Math.cos(t),.342+.054*Math.sin(t),.122,.102)}
  else{ball('#ede7ef',-.076,.336,.164,.236,.088,.099,[0,.02,.44]);ball(ruby,.126,.38,.102,.066)}
 }else if(hat==='pony'){
  capHair();fringe();ball(h,0,.201,-.268,.196,.435,.176,[-.374,0,0]);ball(trim,0,.314,-.218,.132,.096,.133);
  cyl(coat,0,.379,0,.192,.112,undefined,.222);cyl('#00ad9d',0,.335,0,.223,.034);
  box(white,0,.382,.211,.084,.08,.021);box(ruby,0,.382,.224,.016,.058,.009);box(ruby,0,.382,.224,.058,.016,.009);
 }else if(hat==='hard'||hat==='lamp'){
  const color=hat==='hard'?'#ffc923':orange;
  ball(color,0,.358,0,.464,.319,.47);cyl(color,0,.35,0,.26,.041);
  box(color,0,.488,0,.055,.08,.243);for(const s of turns)box(color,s*.092,.459,0,.028,.077,.247);
  if(hat==='lamp'){
   cyl(coal,0,.396,0,.233,.047);disc(coal,0,.416,.225,.076,.068);disc(pearl,0,.416,.265,.057);ring(silver,0,.416,.272,.055,.008);
   for(const s of turns)for(let i=0;i<4;i++)curl(s*(.189+.015*i),.127-.041*i,-.1,.086-i*.008);
  }
 }else if(hat==='visor'){
  capHair();tied();cyl(coat,0,.34,0,.224,.058);bill(coat,.07);
  cyl(white,0,.356,0,.225,.009);star(white,0,.34,.225,.025);
 }else if(hat==='flyer'){
  ball(coat,0,.332,-.012,.49,.314,.459);cyl(cream,0,.35,0,.236,.028);
  for(const s of turns){
   ball(coat,s*.211,.219,0,.106,.26,.23);ball(coal,s*.249,.22,0,.059,.14,.16);
   disc('#19536c',s*.078,.378,.212,.064,.032);ring(brass,s*.078,.378,.232,.067,.012);
   ball(ice,s*.059,.406,.23,.044,.01,.009,[0,0,.61])
  }
  box(brass,0,.378,.216,.038,.017,.015);
 }else if(hat==='wide'){
  cyl('#92522a',0,.365,0,.316,.026);cyl('#ab6933',0,.418,0,.174,.144,undefined,.224);
  cyl('#4b3423',0,.391,0,.226,.04,undefined,.228);star(brass,0,.41,.224,.048);
 }else if(hat==='bob'){
  capHair();ball(h,0,.203,-.128,.511,.444,.331);
  for(const s of turns)ball(h,s*.199,.207,.039,.103,.39,.23,[.08,0,.105*s]);
  ball(h,-.065,.346,.157,.334,.126,.119,[0,-.12,.31]);ball(trim,.165,.319,.144,.066)
 }else if(hat==='toque'){
  cyl(white,0,.397,0,.201,.146,undefined,.216);cyl(trim,0,.347,0,.218,.021);
  for(let i=0;i<9;i++)ball(white,.146*Math.sin(i*Pi*2/9),.492,.147*Math.cos(i*Pi*2/9),.187,.173,.187);
  ball(white,0,.52,0,.299,.161,.308)
 }else if(hat==='turban'){
  ball(coat,0,.354,-.029,.514,.336,.5);
  for(const s of turns)ball(s===1?'#9d43a3':'#762886',s*.082,.382,.073,.35,.155,.316,[0,0,s*.363]);
  disc(brass,0,.36,.217,.054,.019,8);disc(trim,0,.36,.229,.041,.022,6);star(white,-.013,.374,.242,.014,4)
 }else if(hat==='watch'){
  ball(navy,0,.377,0,.445,.289,.46);cyl(navy,0,.361,0,.238,.104);
  for(const y of [.335,.358])cyl(coat,0,y,0,.239,.01);
  ball(coat,0,.515,0,.138)
 }else if(hat==='bunches'){
  capHair();fringe();
  for(const s of turns){ball(trim,s*.189,.351,-.09,.13);bun(s*.258,.382,-.081,.219)}
 }else if(hat==='cap'){
  capHair();ball(h,0,.305,-.155,.467,.261,.286);
  ball(trim,0,.376,.002,.46,.241,.467);cyl(trim,0,.358,0,.228,.05);
  ball(trim,.09,.34,-.211,.41,.051,.317);box(navy,0,.354,.228,.121,.036,.02);
  for(let i=-2;i<3;i++)disc(trim,.02*i,.355,.241,.006);
  for(const s of turns){ball(coal,s*.223,.189,0,.11,.194,.179);ball(silver,s*.263,.189,0,.06,.12,.114)}
 }else if(hat==='flat'){
  ball(navy,0,.392,.03,.488,.141,.537,[-.11,0,0]);bill(coat);
 }else{
  capHair();
  for(let i=0;i<5;i++)ball(h,-.152+i*.069,.36+.039*Math.sin(i*.83),.119,.162,.145,.153,[0,0,.45]);
  if(hat==='quiff')ball(h,.049,.394,.131,.323,.154,.207,[0,0,.26]);
  else for(const s of turns)ball('#94776a',s*.204,.267,.043,.047,.098,.12);
 }
 if(beard){
  const b=hat==='top'?'#311320':h;
  for(const s of turns){
   if(['handlebar','walrus'].includes(beard)){
    ball(b,.057*s,.174,.223,.124,.039,.04,[0,.21*s,-.164*s]);
    if(beard==='handlebar'){
     stroke(b,.014,[[.064*s,.173,.224],[.109*s,.157,.208],[.148*s,.163,.19],[.159*s,.189,.173],[.145*s,.195,.181]]);
     ball(b,.145*s,.195,.181,.028);
    }else ball(b,s*.089,.16,.209,.037,.071,.042,[0,0,s*.334]);
   }
   if(['square','chin','full'].includes(beard)){
    stroke(b,.036,[[s*.192,.206,.052],[s*.171,.124,.106],[s*.134,.078,.144],[s*.081,.055,.181],[0,.051,.195]]);
    if(beard!=='chin')for(let i=0;i<4;i++)ball(b,s*(.139-i*.037),.052-i*.018,.137+i*.017,.118,(beard==='full'?.152:.116)+.014*i,.105);
   }
  }
  if(beard==='goatee'){
   ball(b,0,.055,.191,.148,.078,.055);
   for(const s of turns)ball(b,s*.063,.067,.186,.047,.084,.049,[0,0,-s*.35]);
   patch(b,[[-.058,.051],[.058,.051],[.026,-.002],[-.019,-.009]],.188,.018);
  }
 }
 if(glasses==='monocle'){
  ring(brass,.056,.232,.229,.049,.007);
  stroke(brass,.0035,[[.102,.22,.225],[.149,.131,.19],[.202,.109,.103],[.21,.19,.031]]);
  ball(brass,.105,.222,.228,.015);
 }else if(glasses){
  const color=glasses==='wing'?'#771534':glasses==='aviator'?bronze:hat==='turban'?brass:coal;
  for(const s of turns){
   const x=.056*s;
   if(glasses==='round')ring(color,x,.228,.22,.045,.0065);
   else{
    const coords=glasses==='wing'?[[.012,.247],[.049,.257],[.129,.272],[.103,.208],[.059,.194],[.023,.205]]:[[.012,.257],[.098,.257],[.106,.226],[.098,.196],[.02,.196],[.012,.223]];
    stroke(color,.007,coords.map(([a,b])=>[s*a,b,.22]),true)
   }
   stroke(color,.0065,[[s*.103,.241,.218],[s*.192,.24,.157],[s*.211,.23,.012]]);
  }
  stroke(color,.006,[[-.015,.235,.221],[0,.239,.221],[.015,.235,.221]]);
 }
 if(earrings)for(const s of turns){
  const x=.213*s;
  ball(earrings==='pearl'?pearl:brass,x,.129,.067,.036);
  if(earrings==='hoop')ring(brass,.22*s,.092,.069,.04,.008);
  if(earrings==='drop'){
   stroke(brass,.005,[[x,.13,.069],[x,.08,.069]]);
   cyl(trim,x,.068,.069,.026,.061,undefined,.005,6);ring(brass,x,.073,.069,.037,.005)
  }
 }
 return pieces;
}
// The mayor's sash is sampled directly on the waistcoat ellipsoid.
function regalia(m){
 const {box,ball,ring,star,stroke,disc,patch,place}=m;
 ball(plum,0,-.063,.028,1.134,.78,.842);
 const surface=(x,y)=>Math.max(.19,.028+.421*Math.sqrt(Math.max(0,1-(x/.567)**2-((y+.063)/.39)**2)));
 function cloth(c,xCenter,w,y0,y1,offset){
  const points=[],idx=[];
  for(let j=0;j<=28;j++){
   const t=j/28,y=y0+t*(y1-y0),x=xCenter(t),a=w(t);
   for(let k=0;k<=5;k++){
    const u=x+a*(k/5-.5);points.push(u,y,surface(u,y)+offset);
    const n=j*6+k;
    if(j&&k)idx.push(n-7,n-6,n,n-7,n,n-1);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();place(g,c,0,0,0);
 }
 cloth('#832147',()=>0,t=>.31+.27*t,-.325,.28,.012);
 cloth(white,()=>0,t=>.02+.29*t,.067,.325,.018);
 for(const s of turns){
  cloth('#231431',t=>s*(.043+t*.205),t=>.045+t*.11,-.081,.327,.021);
  ball(ruby,.075*s,.254,surface(.075,.254)+.04,.16,.092,.076,[0,0,s*.13]);
  for(let i=0;i<3;i++){const y=-.24+i*.116;ball(brass,s*.091,y,surface(.091,y)+.019,.043)}
 }
 ball('#b11830',0,.25,surface(0,.25)+.051,.092,.085,.082);
 const diagonal=t=>-.365+.748*t;
 cloth(brass,diagonal,()=>.184,-.35,.333,.042);
 cloth(ruby,diagonal,()=>.149,-.35,.333,.046);
 cloth(white,t=>diagonal(t)-.048,()=>.019,-.35,.333,.05);
 const x=.202,y=.166,z=surface(x,y)+.075;
 disc(brass,x,y,z,.094,.037,14);disc(plum,x,y,z+.021,.072,.009);star(brass,x,y,z+.03,.061);
 const arc=Array.from({length:13},(_,i)=>{const t=i/12,x=.075+.298*t,y=-.057-.104*Math.sin(Pi*t);return[x,y,surface(x,y)+.039]});
 stroke(brass,.008,arc);for(const [x,y,z]of arc)ball(brass,x,y,z,.019);
}
function dress(p,m){
 const {box,ball,ring,star,stroke,disc,patch}=m;
 const {id,trim,pants,coat,width,earrings}=p;
 if(id==='mayor_gilt')return regalia(m);
 const w=.353*width;
 const badge=(color=trim)=>{
  box(color,.185,.156,.19,.154,.091,.021);box(white,.185,.156,.203,.132,.067,.006);
  disc(coat,.155,.156,.208,.022);for(const y of [.142,.165])box(navy,.211,y,.208,.045,.009,.007)
 };
 const cross=()=>{box(white,.205,.148,.19,.123,.123,.019);for(const d of [0,half])box(ruby,.205,.148,.204,.031,.091,.009,[0,0,d])};
 const belt=(color=coal)=>{box(color,0,-.263,0,2*w+.013,.081,.373);box(silver,0,-.263,.196,.134,.085,.025);box(color,0,-.263,.212,.087,.048,.01)};
 const collar=(color=white)=>{
  patch(color,[[-.146,.352],[.146,.352],[0,.117]],.18);
  for(const s of turns)patch(color,[[s*.169,.347],[s*.05,.306],[s*.122,.201],[s*.19,.276]],.196)
 };
 const pockets=(color=trim)=>{for(const s of turns){
  box(color,s*.202,.064,.186,.179,.165,.018);
  box(white,s*.202,.143,.2,.181,.024,.012);
  disc(silver,s*.202,.114,.207,.011)
 }};
 const fasten=(color=trim)=>{for(let j=0;j<4;j++)disc(color,0,.105-.105*j,.192,.017)};
 const backpack=()=>{box(trim,0,.05,-.237,w*1.64,.59,.207);for(const s of turns){
  box(trim,s*.238,.052,.188,.062,.603,.032);box(pants,s*.238,-.044,.211,.072,.064,.021)
 }};
 const pearls=(color=pearl)=>{for(let j=0;j<13;j++){const t=-1.23+j*2.46/12;ball(color,.16*Math.sin(t),.351-.216*Math.cos(t),.221,.045)}};
 if(['driver','conductor','ranger'].includes(id)){
  collar();belt();patch(trim,[[0,.319],[.047,.264],[.025,.182],[.057,.026],[0,-.027],[-.057,.026],[-.025,.182],[-.047,.264]],.207);
  if(id==='driver')badge();
  if(id==='conductor'){for(const s of turns)for(let i=0;i<3;i++)disc(brass,.171*s,.121-i*.132,.197,.021);star(brass,.239,.24,.192,.052)}
  if(id==='ranger'){star(brass,.215,.15,.199,.086);box('#547335',-.21,.092,.187,.168,.164,.023);box(cream,-.21,.156,.206,.17,.02,.011)}
 }else if(['nurse','doctor'].includes(id)){
  collar(id==='nurse'?white:sea);cross();
  if(id==='doctor'){
   stroke(navy,.017,[[-.116,.34,.201],[-.2,.17,.216],[-.175,.013,.232],[-.071,.01,.231],[.084,.176,.235],[.125,.321,.209]]);
   stroke(navy,.016,[[-.11,0,.233],[-.032,-.12,.22],[.144,-.103,.218]]);
   disc(coal,.145,-.103,.212,.069,.029);disc(silver,.145,-.103,.239,.051);
  }else{box('#006961',-.158,-.11,.192,.221,.183,.023);box(white,-.158,-.019,.209,.224,.017,.011);box(navy,-.121,.035,.195,.019,.087,.021)}
 }else if(['janitor','foreman','miner'].includes(id)){
  belt();pockets(id==='janitor'?'#026665':pants);
  for(const s of turns)box(trim,s*.2,.268,.192,.073,.17,.031);
  box(trim,0,-.123,.189,w*2,.079,.023);box(silver,0,-.123,.208,w*2,.024,.012);
  if(id==='janitor'){badge(brass);ring(brass,-.203,-.257,.204,.054,.009);for(const s of turns){box(brass,-.203+.044*s,-.318,.224,.022,.087,.021,[0,0,s*.42]);}}
 }else if(['barista','baker'].includes(id)){
  const apron=id==='baker'?ruby:gum;collar(trim);
  box(apron,0,-.172,.191,2*w-.087,.361,.032);box(apron,0,.103,.197,.392,.211,.029);
  for(const s of turns)box(apron,s*.162,.269,.213,.054,.157,.025,[0,0,s*.21]);
  box(trim,0,-.149,.217,.291,.16,.018);
  if(id==='barista'){ring(white,.065,.113,.214,.037,.01);box(white,0,.117,.216,.115,.08,.01);box(white,0,.062,.216,.159,.01,.01)}
  else for(let i=-1;i<2;i++)ball(cream,.056*i,.116,.223,.056,.128,.027,[0,0,-.42]);
 }else if(id==='pilot'||id==='fisher'){
  box(trim,0,.01,.19,.034,.66,.02);pockets(id==='pilot'?'#61261c':'#d9840a');
  box(trim,0,.301,0,.492,.139,.423);
  if(id==='pilot'){belt();for(let i=0;i<3;i++)box(brass,.206,.17+.02*i,.213,.078+.042*i,.012,.01);star(brass,.206,.201,.226,.04)}
  else{for(let i=0;i<3;i++)box(navy,0,.267+i*.041,.217,.495,.018,.01);box(white,0,-.219,0,2*w+.012,.048,.369)}
 }else if(id==='coach'){
  for(let j=0;j<2;j++)box(white,0,-.176+j*.092,.19,2*w,.057,.018);
  stroke(cream,.009,[[-.19,.34,.207],[0,.009,.222],[.19,.34,.207]]);
  ring(silver,0,.027,.224,.024,.008);box(coal,0,-.019,.228,.056,.079,.038);badge(navy);
 }else if(id==='reporter'){
  collar();stroke(coal,.018,[[-.208,.34,.212],[-.137,.019,.224],[.134,.019,.224],[.204,.34,.212]]);
  box(coal,0,-.069,.242,.378,.234,.131);disc(silver,0,-.067,.316,.093,.043);disc(navy,0,-.067,.349,.075,.027);disc(ice,-.023,-.04,.367,.022);box(white,.115,.013,.312,.092,.035,.012);
 }else if(id==='teacher'||id==='librarian'||id==='jeweler'){
  collar(id==='jeweler'?onyx:trim);fasten(brass);pearls(id==='jeweler'?brass:pearl);belt(pants);
  if(id==='jeweler'){disc(brass,0,.094,.244,.081,.031,8);disc(trim,0,.094,.272,.062,.033,6);star(white,-.019,.113,.291,.021,4)}
  else if(id==='teacher'){box('#7f1f33',-.194,-.092,.196,.183,.18,.023);for(const s of turns)box(s===1?brass:sea,-.194+s*.03,.06,.191,.029,.136,.019,[0,0,s*.09])}
  else{star(pink,.217,.18,.184,.073,7);disc(brass,.217,.18,.204,.023)}
 }else{
  if(id==='student'||id==='skater')backpack();
  if(id==='dad'){collar(cream);fasten();belt();box('#244e77',.196,.078,.196,.166,.168,.02);box(cream,.196,.159,.207,.166,.022,.019)}
  else{
   box(pants,0,-.169,.192,.393,.183,.027);star(trim,0,.117,.201,.13,5);
   if(id==='kid')for(const y of [-.26,-.177])box(trim,0,y,.209,.614,.03,.019);
   if(id==='skater'){stroke(brass,.012,[[-.16,.341,.235],[0,.133,.243],[.16,.341,.235]]);disc(brass,0,.105,.24,.043)}
  }
 }
}
function build(p){
 const f=file(true),{id,skin,coat,pants,width,head,trim}=p;
 const mayor=id==='mayor_gilt';
 const control=f.ctrl('head');control.scale=[head,head,head];control.translation[1]+=mayor?.047:.019;
 for(const n of f.glb.nodes){
  if(n.mesh==null)continue;
  const key=n.extras.source_mesh;
  const c=key.includes('Leg')?pants:key.includes('Torso')?coat:skin;
  f.glb.meshes[n.mesh].primitives[0].material=f.material(c);
  if(key.includes('Torso'))n.scale=[width,1,1];
 }
 const torso=bench();dress(p,torso);f.mount('torso',torso.pieces,id+' uniform');
 for(const s of turns){
  const letter=s===1?'L':'R',arm='upper_arm.'+letter,leg='thigh.'+letter,x=.17643*s;
  f.ctrl(arm).translation[0]=s*(.353*width+(mayor?.068:.006));
  const a=bench(),b=bench(),short=['nurse','kid','skater','coach'].includes(id);
  const cuff=short?-.151:-.344;
  a.box(coat,x,(.181+cuff)/2,0,.361,.181-cuff,.363);
  a.box(trim,x,cuff,0,.368,.046,.369);
  if(['conductor','pilot','mayor_gilt','coach','foreman','dad','kid'].includes(id))a.box(trim,x,cuff+.061,0,.364,.019,.366);
  if(mayor){a.box(white,x,cuff-.032,0,.363,.061,.365);a.disc(brass,x,cuff-.03,.191,.031);a.box('#261430',x,.158,0,.364,.047,.369);a.box(brass,x,.182,0,.367,.014,.37)}
  if((['driver','reporter','skater','pilot','jeweler','doctor','dad'].includes(id)&&s>0)||mayor&&s<0){
   a.box(mayor?brass:coal,x,-.409,0,.361,.053,.362);a.disc(mayor?brass:silver,x,-.409,.19,.053,.022);a.disc(mayor?plum:ice,x,-.409,.207,.036);
  }
  b.box(coal,-x,-.637,.009,.352,.135,.388);b.box(['student','kid','skater','coach','nurse'].includes(id)?white:'#2b2024',-x,-.683,.012,.353,.041,.395);
  if(['fisher','foreman','miner','ranger'].includes(id))b.box(gum,-x,-.542,0,.353,.104,.36);
  if(['student','kid','skater','coach'].includes(id))for(let i=0;i<2;i++)b.box(trim,-x,-.598-.032*i,.206,.202,.015,.012);
  if(mayor)b.box(brass,-x,-.602,.21,.114,.046,.015);
  f.mount(arm,a.pieces,id+' sleeve '+letter);f.mount(leg,b.pieces,id+' shoe '+letter);
 }
 const url=models+id+'.glb';f.flush(url);
 const key='people-'+id;
 function kit(name,hatless=false){
  const h=file(),path=kits+name+'.glb';h.mount(null,headKit(p,hatless),name);h.flush(path);
  hair[name]={file:path,label:p.name+' · '+(hatless?'hat off':p.role)};
 }
 kit(key);if(mayor)kit(key+'-bare',true);
 const face={preset:mayor?'smug':'happy',skin,faceCenterX:960,eyeMode:'normal',eyeSpacing:p.glasses?29:26,eyeWidth:9,eyeHeight:13,eyeY:p.beard?48:50,browMode:mayor?'angled':'arch',browAngle:mayor?.44:0,browHeight:14,browLength:16,browWidth:mayor?4.5:3.5,mouthMode:'smile',mouthWidth:31,mouthCurve:12,mouthY:['handlebar','walrus'].includes(p.beard)?78:69,eyeHighlight:true};
 const record={id,file:url,face,accessory:key,accessoryFile:hair[key].file,accessoryAttachment:'head',accessoryLocalOffset:[0,0,0]};
 const index=cast.actors.findIndex(a=>a.id===id);
 if(index>=0)cast.actors[index]=record;else cast.actors.push(record);
 for(const [,catalog] of catalogs){catalog.assets[id]='./'+url;catalog.assetKinds[id]='actor'}
}
for(const p of profiles)build(p);
for(const [name,value] of catalogs)save(name,value);
save('cast-assets.json',cast);save(kits+'hair-accessories.json',hair);
save('people.json',profiles.map(p=>({...p,accessory:'people-'+p.id,scale:p.id==='kid'?.71:p.id==='student'?.82:1})));
console.log(profiles.length+' citizens, '+(profiles.length+1)+' interchangeable head kits. Old cast retained.');
