import {buildDescent} from './downhill.mjs';
// Invoke in the new studio root after importing original actor tracks.
import {make,bx,disc,ring,panel,image,ink,loadImage,navy,cream,white} from './week/shapes.mjs';
const portrait=await loadImage('week/press/portrait.jpg');

function paper(found) {
 const art=image(640,848,(g,w,h)=>{
   g.fillStyle='#fff2d9';g.fillRect(0,0,w,h);
   g.fillStyle=navy;g.fillRect(20,15,600,8);g.fillRect(20,99,600,5);
   ink(g,'THE ODDTOWN DAILY',320,56,568,69);
   ink(g,'T O M O R R O W    •    M O R N I N G   E D I T I O N',320,130,528,23);
   g.fillRect(20,153,600,3);
   ink(g,found?'FOUND':'MISSING',320,227,586,164,found?'#04775c':'#be1426');
   g.fillStyle=navy;g.fillRect(27,315,586,371);g.drawImage(portrait,214,472,622,384,34,322,572,357);
   g.fillStyle=found?'#04775c':navy;g.fillRect(27,695,586,135);
   ink(g,found?'8:01 AM':'AT  8 AM',320,754,525,130,white);
 });
 make('T01_'+(found?'found':'missing'),[
   bx(.007,0,-.01,.858,1.124,.017,cream,[0,0,-.018]),
   bx(0,0,0,.86,1.14,.014,cream),panel(0,0,.008,.86,1.14,art)]);
}
function box(){
 const sides='#c58649',edges='#e4b471',inside='#96612f',seams='#79502f';
 const p=[bx(0,.038,0,1.09,.076,1.87,inside)];
 for(const s of [-1,1]){
   p.push(bx(s*.58,.171,0,.07,.342,1.97,sides),
          bx(0,.17,s*.947,1.16,.34,.077,'#d39955'),
          bx(s*.58,.346,0,.071,.022,1.97,edges),
          bx(0,.346,s*.947,1.10,.022,.077,edges),
          bx(s*.58,.051,0,.073,.014,1.95,inside),
          bx(0,.051,s*.947,1.147,.014,.079,inside),
          bx(0,.168,s*.988,.164,.334,.008,'#aa6b39'),
          bx(0,.169,s*.994,.01,.335,.004,seams));
   p.push(bx(s*.618,.224,-.12,.007,.083,.36,seams),bx(s*.623,.18,-.12,.007,.012,.36,edges));
 }
 p.push(bx(.333,.226,.993,.32,.15,.011,'#faf3d6'));
 for(let j=0;j<12;j++)p.push(bx(.215+j*.021,.224,1.001,.005+.007*(j%3===0),.084,.004,'#453020'));
 make('T02_box',p);
}
function lane(){
 const a=.125, slope=[a,0,0],top=.28,cap=.055;
 const p=[bx(0,top,0,3.18,.11,4.5,'#596470',slope)];
 const strip=(x,z,width,len,y,height,col)=>bx(x,top+Math.cos(a)*y-Math.sin(a)*z,Math.cos(a)*z+Math.sin(a)*y,width,height,len,col,slope);
 for(const s of [-1,1]){
   p.push(strip(s*1.52,0,.17,4.5,.10,.16,'#b8ada0'),strip(s*1.34,0,.045,4.49,cap+.004,.006,'#ffdd86'));
   for(let j=0;j<5;j++)p.push(strip(s*1.52,-1.8+j*.9,.175,.878,.176,.034,'#e0d8c4'));
   for(let j=0;j<29;j++){const z=-2.186+j*.156,y=.29-z*.126;p.push(bx(s*1.52,y*.5,z,.155,y,.16,'#908a84'))}
 }
 make('T02_lane',p);
}
export function block(p,tag){
 if(tag==='T01'){
   paper(false);paper(true);
   for(const i of [1,3])p.shots[i].camera.fov=44;
   const gust=p.shots[9].subjects.find(a=>a.asset==='T01_missing');
   gust.keys.forEach((k,i)=>k.frame=[1209,1235,1256][i]);
   gust.keys[1].position=[.46,1.51,.55];
   const steel=[disc(0,1.22,-.056,1.24,.198,'#314c65'),
     disc(0,1.22,.05,1.17,.025,'#617d97'),
     ring(0,1.22,.053,1.09,.048,'#a3bfd4'),
     ring(0,1.22,.062,.82,.028,'#3e5a70')];
   for(let i=0;i<18;i++){
     const a=2*Math.PI*i/18;
     steel.push(disc(.984*Math.cos(a),1.22+.984*Math.sin(a),.073,.045,.04,'#223e59'));
   }
   make('T01_innerPlate',steel);
   p.assets.T01_innerPlate='./models/week/T01_innerPlate.glb';p.assetKinds.T01_innerPlate='prop';
   for(const s of p.shots)if(s.stage==='bank_vault')for(const a of s.subjects)
       if(a.asset==='T01_panel')a.asset='T01_innerPlate';
 }
 if(tag==='T02'){
   box();lane();buildDescent();
   const remap=(s,u,v)=>{
     for(const a of s.subjects){
       const hold=new Map();
       for(const k of a.keys||[]){
         k.frame=u+Math.round((v-u-1)*(k.frame-s.start)/(s.end-s.start-1));
         hold.set(k.frame,Object.assign(hold.get(k.frame)||{},k));
       }
       if(a.keys)a.keys=[...hold.values()];
     }
     s.start=u;s.end=v;
   };
   remap(p.shots[0],0,102);remap(p.shots[1],102,206);
   const s=p.shots[2];remap(s,206,480);
   s.subjects=s.subjects.filter(a=>a.asset==='joe');
   const joe=s.subjects[0];
   joe.yaw=2.84;
   for(const pos of [joe,...joe.keys])if(pos.position)pos.position=[-.66,.007,.49];
   for(const k of p.shots[8].subjects){
     if(k.asset==='joe'){
       for(const pos of [k,...k.keys])if(pos.position)pos.position=[-.66,.007,.49];
       k.yaw=2.84;
     }
   }
 }
 if(tag==='T03'){
   const diners=p.shots[2];
   diners.camera={eye:[-.65,2.87,8.89],target:[-.04,1.36,.21],fov:46};
   for(const a of diners.subjects)if(a.id.startsWith('bg'))a.scale=.931;
   for(const i of [13,14]){
     for(const a of p.shots[i].subjects)if(['joe','woman-2'].includes(a.asset)){
       for(const k of [a,...a.keys]){
         if(k.position)k.position[1]+=(a.asset==='joe'?.327:i===13?.297:.307);
         for(const n of ['thigh.L','thigh.R']){
           if(k.bones?.[n]) k.bones[n][0]=-1.548;
           if(k.jointPositions?.[n]) k.jointPositions[n][2]-=.141;
         }
       }
     }
   }
   p.shots[13].camera={eye:[.12,1.65,6.28],target:[.022,1.088,0],fov:44};
 }
 return p;
}
