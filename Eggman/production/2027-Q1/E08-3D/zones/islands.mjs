import {TAU} from './kit.mjs';
const {sin,cos,PI}=Math;
export function green(k,n){
 const {part,box,cyl,rod,orb,quad,face,hoop,sign,rand,tint,pick}=k;
 const {palm,flower,tuft,spire,falls,shoreline}=n;
 part('Lagoon and distant stacks',[0,0,0],()=>{
   shoreline(3,-.91);
   for(let i=-4;i<=4;i++)spire(i*5.1,27+rand()*4,-1,6+rand()*9,2+rand()*1.46,0x12627c,0x44af45);
   for(const [x,y,h,r] of [[-6.2,13,7.9,2.12],[5.2,12.9,6.2,2.21],[2.9,17,8.48,2.08],[-1.54,18,7.3,3]])
     spire(x,y,-1,h,r,0x935335,0x68bd22);
   palm(3.78,16.75,7.57,2.41,-.17);palm(-5.69,12.4,7,2.61,.17);
 });
 part('Three cascades',[0,0,0],()=>{
   falls(-1.24,14.5,-.91,2.6,7.32);falls(1.59,14.57,-.91,.67,8.2);falls(4.67,10.36,-.91,1.31,6.17);
 });
 part('Wind-carved arch',[0,7.8,.35],()=>{
   const point=(a,r,y)=>[r*cos(a),y,r*sin(a)];
   for(let i=0;i<28;i++){
     const a=PI*i/28,b=PI*(i+1)/28;
     for(let j=0;j<3;j++){
       const r=2.71+j*.431,R=r+.433;
       quad(point(a,r,-.97),point(b,r,-.97),point(b,R,-.97),point(a,R,-.97),(j+i)%2?0xb55b23:0xe3973c,5);
     }
     quad(point(a,2.71,-.97),point(b,2.71,-.97),point(b,2.71,1.15),point(a,2.71,1.15),i%2?0x79391f:0xaa542f,5);
     quad(point(a,4,-.97),point(b,4,-.97),point(b,4,1.15),point(a,4,1.15),0x7cd02a,3);
     rod(point(a,2.74,-.981),point(b,2.74,-.981),.08,0xffc65f,7);
     const p=point(a,4,-.86);
     orb(...p,.42,.62,.38,pick([0x76bf1d,0x7cd424,0x9de431]),3);
     if(i%2===0)tuft(...p,.59,0x86d325);
   }
   for(const s of [-1,1])spire(3.14*s,0,-1.33,1.68,1.48,0xad5a2a,0x8acf26);
 });
 part('Turf and terraced banks',[0,0,0],()=>{
   box(0,-4,-.82,24,14.5,1.2,0x994626,0,5);
   box(0,-4,-.119,24,14.5,.238,0x80c926,0,3);
   for(let i=0;i<38;i++){
     const x=-7.4+i*.4,y=3.31+.26*cos(i);
     orb(x,y,-.28,.45,.43,.336,0x71bc23,3);
     tuft(x,y,.02,.18+rand()*.45);
   }
   for(let i=0;i<170;i++){
     const x=rand()*10-5,y=rand()*8-5;
     if(Math.abs(x)<1.43&&y<2)continue;
     tuft(x,y,.01,rand()*.46+.086,pick([0x42962c,0x97de45,0x58b123]));
     if(i%7===0)orb(x,y,.01,.21,.17,.176,pick([0xc56640,0xe8994f,0x8fa0ab]),5,0,0,0);
   }
 });
 part('Palms',[0,0,0],()=>{palm(-2.99,1.99,0,4.29,.19);palm(3.21,2.66,0,4.99,-.165);palm(-4.3,7.03,.25,3.66,.12)});
 part('Sunflowers',[0,0,0],()=>{
   for(const [x,y,h] of [[-1.91,-.12,1.52],[-1.53,-.55,.89],[1.74,-.38,1.02],[2.27,.76,1.57],[-2.43,2.7,1.23],[1.42,2.94,.67]])flower(x,y,0,h);
   for(let i=0;i<25;i++)flower((i%2?1:-1)*(1.27+rand()*1.33),rand()*4-1.44,0,.29+.24*rand(),pick([0xff8be1,0xe247bc,0xfff4fa]));
 });
 part('Trail marker',[1.68,2.14,0],()=>{
   cyl(0,0,.79,.059,1.58,0x974d20,8,.065,2);
   face(0,0,1.38,.397,.09,0x144aad);hoop(0,-.058,1.38,.349,.037,0xfdf9ca);
   box(-.047,-.064,1.38,.35,.036,.076,0xfffdce);
   for(const s of [-1,1])box(.084,-.062,1.38+s*.081,.267,.044,.079,0xfffdce,[0,s*.71,0]);
 },null,-.21);
}

export function resort(k,n){
 const {part,box,rod,orb,ring,cyl,face,hoop,sign,curve,quad,triangle,pick,rand}=k;
 const {shoreline,palm,tuft}=n;
 const white=0xfff6d9,red=0xf34c3a,teal=0x138f9f;
 part('Boardwalk',[0,0,0],()=>{
   shoreline(3,-.53);
   box(0,-4,-.4,28,17,.733,0xffd694,0,5);
   for(let i=0;i<35;i++){
     const y=-7+i*.314;
     box(0,y,-.045,2.56,.303,.09,pick([0xce8a54,0xdf9d6c,0xefba7c,0xda9759]),0,2);
     for(const s of [-1,1])cyl(1.139*s,y,.003,.023,.008,0x795845,6);
   }
   for(const s of [-1,1]){
     for(let i=0;i<2;i++){
       const x=s*(1.4+i*1.47);
       cyl(x,3.47,.32,.093,.93,0x794225,10,.096,2);
       for(let j=0;j<3;j++)ring(x,3.47,.57+.041*j,.093,.022,white);
     }
     curve([[1.4*s,3.47,.62],[2.14*s,3.47,.39],[2.87*s,3.47,.62]],.028,white);
   }
   for(let i=0;i<35;i++)tuft((i%2?-1:1)*(1.45+rand()*3.21),rand()*4-2,0,.16+rand()*.31);
 });
 part('Wavecrest Hotel',[8.36,19,0],()=>{
   cyl(0,0,.07,7.04,.77,0xf4cf89,26);
   for(let j=0;j<9;j++){
     const h=j*.82+.53;
     cyl(0,0,h,3.84,.82,j%3?0x288ab5:0x50b5c9,32);
     cyl(0,0,h+.44,4.14,.18,white,32);
     for(let i=0;i<17;i++){const a=PI*i/17;box(3.85*cos(a),-3.85*sin(a),h,.096,.096,.87,white)}
   }
   cyl(0,0,8.06,2.3,.64,teal,24);cyl(0,0,8.39,2.53,.16,white,24);
   for(let i=0;i<6;i++)palm(-5.5+1.6*i,-4.87,.28,2+rand()*1.31,rand()*.3-.15);
 });
 part('Resort palms',[0,0,0],()=>{palm(-3.3,2.16,0,4.68,.24);palm(3.2,2.41,0,5.21,-.24)});
 part('Catamaran',[-1.48,9.28,-.53],()=>{
   for(const y of [-.41,.41]){
     orb(0,y,.144,2.12,.27,.304,white,0,0,.4,2);
     orb(0,y,.105,2.16,.274,.16,0x00578d,0,0,.4,2);
   }
   box(0,0,.39,3.19,.82,.14,0xd77838);
   cyl(-.53,0,2.41,.044,4.1,0x533621,8);
   const L=[-.42,-.04,.71],H=[-.42,-.04,4.35],R=[1.79,-.04,.84];
   triangle(L,H,R,white);
   triangle([-.62,-.062,3.9],[-.62,-.062,.71],[-1.97,-.062,.76],0xff4d30);
   for(let i=0;i<4;i++){
     const t=.07+i*.19;
     const p=(a,s)=>[-.42+2.21*a*s,-.066,4.35-(3.64-.13*s)*a];
     quad(p(t,0),p(t,1),p(t+.1,1),p(t+.1,0),i%2?teal:0xffb624);
   }
   triangle([-.52,0,4.49],[-.52,0,4.09],[-1.24,0,4.34],0xff4025,4);
 },(g,t)=>{g.position.z=-.53+.062*sin(t*2.1);g.rotation.y=.049*sin(t*1.81);g.position.x=-1.19+.73*sin(t*.43)},-.41);
 for(const s of [-1,1]){
   const color=s<0?red:teal;
   part('Parasol '+s,[2.25*s,1.33,0],()=>{
     cyl(0,0,1.16,.043,2.38,0xf7d392,10);
     for(let i=0;i<14;i++){
       const a=TAU*i/14,b=TAU*(i+1)/14,c=i%2?white:color;
       const v=(r,t,z)=>[r*cos(t),r*sin(t),z];
       triangle([0,0,2.47],v(.84,a,2.254),v(.84,b,2.254),c);
       quad(v(.84,a,2.254),v(.84,b,2.254),v(1.21,b,1.96),v(1.21,a,1.96),c);
       triangle(v(1.21,a,1.96),v(1.21,b,1.96),v(1.21,(a+b)*.5,1.81),c);
       rod([0,0,2.17],v(1.205,a,1.95),.015,0x947051);
     }
     orb(0,0,2.5,.072,.072,.097,color);
   });
   part('Deck chair '+s,[1.91*s,.16,0],()=>{
     for(const d of [-1,1]){
       const x=d*.39;
       rod([x,-.44,.042],[x,.53,.576],.032,white);
       rod([x,-.5,.48],[x,.44,.03],.032,white);
       rod([x,.11,.408],[x,.53,1.194],.036,white);
     }
     for(let i=0;i<7;i++){
       const x=(i-3)*.102,c=i%2?white:color;
       box(x,-.117,.408,.103,.65,.052,c);
       box(x,.322,.78,.103,.046,.856,c,[-.51,0,0]);
     }
   },null,-s*.35);
 }
 part('Life ring',[1.22,3.22,.69],()=>{
   hoop(0,0,0,.286,.084,red);
   for(let j=0;j<4;j++){const a=j*PI/2+.69;box(.286*cos(a),0,.286*sin(a),.18,.175,.12,white,[0,-a,0])}
 });
 part('Cooler',[-1.64,-1.31,.17],()=>{
   box(0,0,0,.56,.39,.39,teal);box(0,0,.22,.59,.43,.084,white);
   for(const x of [-.123,.114]){cyl(x,0,.39,.061,.24,red,14,.08);cyl(x,0,.514,.084,.018,white);rod([x,0,.52],[x+.046,0,.694],.013,teal)}
 },null,-.41);
}
export function highland(k,n){
 const {part,box,rod,orb,ring,cyl,face,hoop,curve,quad,triangle,tint,pick,rand,fx}=k;
 const {spire,conifer,tuft,falls}=n;
 const wood=0xa45a32,cream=0xffe499;
 part('Cinder valley',[0,0,0],()=>{
   for(let i=-6;i<=6;i++){
     const x=i*5+1.8*rand(),h=11+rand()*9;
     cyl(x,30+rand()*8,h*.5-6,6.21,h,0x704278,7,.34,5);
     cyl(x,31+rand(),h*.5-7,4.71,h,0x422c59,7,.45,5);
   }
   for(const [x,y,h,r] of [[-6,13,11.4,2.38],[4.92,16,10.13,2.56],[-1.17,20,6.02,1.6],[.8,23,7.34,2.15],[-5.3,23.5,9,2],[6.9,8.8,10.52,3]]){
     spire(x,y,-6,h,r,0x4f375f,0xa8b549,13);
     for(let i=0;i<6;i++)conifer(x+rand()*r-r*.46,y+rand()*r,h-6+r*.128,1.17+rand()*2.32);
   }
   falls(-4.83,10.37,-5.5,1.31,10.99,true);falls(3.88,13.2,-5.66,1.06,10.04,true);
   for(let i=0;i<49;i++)orb((rand()-.5)*36,6+rand()*15,-3-rand()*2.28,2+rand()*2.54,2.33,1.4+rand(),0xffc1a1,0,0,0,1);
 });
 part('Observation post',[0,0,0],()=>{
   box(0,-3.61,-.154,21,13,.3,0x97ad3e,0,3);
   for(let i=0;i<35;i++){
     const x=-7+i*.41;
     tuft(x,2.81,.01,.39+rand()*.66,0x94b730);
     if(i%3===0)orb(x,2.57,.03,.31,.21,.23,0x813c40,5,0,0,0);
   }
   for(let i=0;i<23;i++){
     const y=-5+i*.331;
     box(.03*sin(i),y,-.047,2.64+.27*rand(),.322,.102,tint(wood,.86+rand()*.38),0,2);
     for(const s of [-1,1])cyl(s*1.04,y,.006,.031,.018,0x644250,8);
   }
   for(const s of [-1,1]){
     conifer(s*2.86,1.73,0,s<0?4.44:3.17);
     conifer(s*3.37,1.04,0,2.67);
     for(let i=0;i<20;i++)tuft(s*(1.28+rand()*1.4),rand()*4-2,0,.144+rand()*.6,0xb8ba49);
   }
   for(let i=-3;i<=3;i++){
     const x=i*1.44;
     if(x!==0)box(x,2.46,.53,.17,.17,1.1,wood,0,2);
     if(i!==3&&i!==0&&i!==-1)for(const h of [.47,.945])box(x+.72,2.46,h,1.49,.13,.147,0xbf7537,0,2);
   }
   curve([[-1.44,2.46,.88],[0,2.46,.46],[1.44,2.46,.88]],.036,cream);
 });
 part('Cable and sheaves',[0,0,0],()=>{
    for(const d of [0,.27])rod([-24,6,1.34+d],[24,6,8.06+d],.036,0x382435);
 });
 part('Sky tram',[0,6,4.7],()=>{
   for(const x of [-.27,.27]){face(x,0,.129+.14*x,.144,.18,0x382937);face(x,-.095,.129+.14*x,.078,.028,cream)}
   rod([0,0,0],[.11,0,-.48],.041,0x302444);
   box(0,0,-.48,1.73,1.08,.13,0xffac25);
   box(0,0,-.93,1.58,.94,.82,0x236a86,0,0,.56);
   for(const x of [-.76,-.259,.259,.76])box(x,-.497,-.94,.062,.066,.94,cream);
   box(0,0,-1.49,1.71,1.04,.54,0xe7441d);
   box(0,0,-1.318,1.74,1.056,.082,cream);
   box(0,0,-1.781,1.46,.9,.09,0x483344);
   face(0,-.551,-1.538,.124,.068,cream,12,1);
 },(g,t)=>{g.position.x=5.45*sin(t*.33-.26);g.position.z=4.7+g.position.x*.14;g.rotation.y=.035*sin(t*1.75)});
 part('Coin telescope',[-1.49,.49,0],()=>{
   cyl(0,0,.088,.29,.156,0x342a46,16,.24);cyl(0,0,.694,.091,1.16,0x442d49,12,.072);
   cyl(0,0,1.02,.133,.17,0xe6a340,12);
   for(const s of [-1,1])rod([0,0,1.25],[.26*s,0,1.48],.052,0x613d41);
   for(const s of [-1,1]){
     const x=s*.169;
     rod([x,-.25,1.47],[x,.34,1.61],.133,0xee9929,10,.193);
     rod([x,-.32,1.45],[x,-.25,1.47],.112,0x27283d,10);
     face(x,-.324,1.45,.067,.016,0x53d5ec);
   }
 },null,.64);
 part('Windsock mast',[1.83,1.99,0],()=>{cyl(0,0,1.41,.042,2.81,0x39344a);orb(0,0,2.84,.08,.08,.08,cream)});
 part('Windsock',[1.83,1.99,2.71],()=>{
   const at=i=>[-i*.247,0,-i*i*.018+.044*sin(i)];
   for(let i=0;i<5;i++)rod(at(i),at(i+1),.19-.02*i,i%2?cream:0xff4e26,10,.172-.02*i,4);
 },(g,t)=>{g.rotation.y=.12*sin(t*3);g.rotation.z=.3*sin(t*1.67)});
 const flecks=Array.from({length:46},()=>[rand(),rand(),rand()]);
 fx.draw((t,sprite)=>flecks.forEach(([a,b,d])=>{const u=(a+t*(.09+.14*d))%1;sprite([b*10-5+.17*sin(t*3+d*22),d*7,u*5],0xffaf27,.012+.059*d,sin(u*PI)*.88,1.21,.23,false)}));
}

export function grove(k,n){
 const {part,box,rod,orb,ring,cyl,face,hoop,curve,quad,triangle,tint,pick,rand,fx}=k;
 const {frond,tuft}=n;
 function cap(x,y,z,h,r,col,rich=true){
   const a=rand()*.3-.15;
   const sway=t=>a*h*t*t;
   curve([[x,y,z],[x-.1*r,y,z+.41*h],[x+sway(.82),y,z+.82*h],[x+sway(1),y,z+h]],r*.25,0xecd59f,11,r*.137,5);
   const X=x+sway(1),lit=0xffcf65;
   cyl(X,y,z+.95*h,.184*r,.244*r,0xecab67,16,.49*r);
   const levels=[[0,.55],[.245,.534],[.46,.472],[.684,.368],[.86,.224],[.97,.097],[1,0],[.98,-.073],[.64,-.117],[.123,-.202]];
   const point=(i,j,d=.0)=>{
     const [R,H]=levels[i],A=TAU*j/22;
     return [X+r*R*cos(A),y+r*R*sin(A),z+h+r*(H+.045*R*sin(A*3+1)+d)];
   };
   for(let j=0;j<22;j++)for(let i=0;i<levels.length-1;i++){
     const shade=i>6?(j%2?0xe18548:0xffca73):i===6?0xffb041:tint(col,1.05-i*.041+rand()*.073);
     quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),shade,i>5?11:0);
     if(i===7&&rich)rod(point(7,j,-.008),point(9,j,-.012),.009*r,0xffecad,5,.023*r,1);
   }
   for(let j=0;j<(rich?27:11);j++){
     const a=j*2.4,R=[.225,.56,.79,.89][j%4],w=r*(.043+.057*rand());
     const H=[.531,.415,.266,.172][j%4]+.045*R*sin(a*3+1);
     orb(X+r*R*cos(a),y+r*R*sin(a),z+h+r*H,w,w,w*.72,0xffe695,11,0,0,0);
   }
   if(rich){
      fx.halo([X,y-r*.33,z+h-r*.23],lit,r*.62,.29);
      for(let i=0;i<3;i++)orb(x+.32*r*cos(i*2),y+.32*r*sin(i*2),z,r*.31,r*.24,.25*r,0x3b9f59,3);
   }
 }
 part('Spore forest',[0,0,0],()=>{
   box(0,9,-.15,52,50,.3,0x3b964e,0,3);
   for(let i=0;i<34;i++){
     const x=(rand()-.5)*31,y=9+rand()*23,h=8+rand()*6;
     cyl(x,y,h*.5,1.1,h,0x382433,9,.73,2);
     for(let j=0;j<3;j++)orb(x+rand()*2,y,h*.83+rand()*2.6,3.39,2.69,2.7,0x1e7355,3,0,0,0);
   }
   for(let i=0;i<16;i++)cap(rand()*19-9.5,10+rand()*12,0,2.4+rand()*5.2,1.48+rand()*1.21,pick([0xbf3152,0x913783,0xf06536]),false);
   for(const s of [-1,1]){
     const x=4.77*s;
     cyl(x,5.4,5.7,.97,12,0x392038,11,1.22,2);
     for(let i=0;i<6;i++)curve([[x,5.4,2.4],[x+s*(i*.55-1.38),4,.67],[x+s*(i*.78-2),2,.32],[x+s*(i*.94-2.4),1,.02]],.39,0x613846,10,.09,2);
     for(let i=0;i<8;i++)orb(x+rand()*2-1.6,5.27,7+rand()*2,1.68,1.23,1.44,0x165346,3);
   }
 });
 part('Giant caps',[0,0,0],()=>{
    cap(-2.43,3.66,0,4.26,2.02,0xff433a);cap(2.88,5.67,0,5.17,2.71,0xee412b);
    cap(-2.68,6.41,0,6.38,1.44,0xeb6819);cap(.63,9,0,3.33,1.69,0xf77c27);
    cap(2.76,2.09,0,2.73,1.54,0xcd3f74);
    cap(-1.92,.19,0,1.11,.71,0xf44c2f);cap(1.69,-.41,0,.97,.56,0xeb4a41);
 });
 part('Mossy stepping stones',[0,0,0],()=>{
   for(let i=0;i<20;i++){
     const y=i*.73-4.8,x=.31*cos(y*1.14);
     for(let j=0;j<2;j++){
       const xx=x+(j-.5)*.871;
       const c=pick([0x997451,0xb1895f,0xab8265,0x89765d]);
       orb(xx,y+rand()*.17,-.038,.59,.51,.104,c,5,0,0,1);
     }
   }
   for(let i=0;i<118;i++){
     const x=(i%2?1:-1)*(1.24+rand()*2),y=rand()*10-3;
     tuft(x,y,0,.18+.48*rand(),pick([0x498c11,0x00a575,0x80c237]));
     if(i%4===1)cap(x,y,.01,.19+rand()*.44,.11+rand()*.2,pick([0x16d1e3,0xff6436,0xb254b3]),false);
     if(i%11===0)for(let j=0;j<7;j++)frond(x,y,0,TAU*j/7,.55+rand()*.51,0x38b85b,rand()*.73);
   }
 });
 part('Lantern vines',[0,0,0],()=>{
   for(const [x,y,z,l] of [[-1.64,3.14,3.9,1.13],[-2.11,3.24,3.79,.69],[1.73,4.99,4.77,1.82],[1.21,5.17,4.91,1.26],[.58,8.01,3.14,.7]]){
     curve([[x,y,z+.18],[x+.07,y,z-l*.5],[x,y,z-l]],.017,0x473331);
     cyl(x,y,z-l,.158,.1,0xaa652e,7,.09);
     orb(x,y,z-l-.164,.153,.153,.219,0xffb938,1);
     orb(x,y-.08,z-l-.168,.079,.09,.17,0xffec8a,1);
     cyl(x,y,z-l-.344,.08,.076,0x9c412c,8,.124);
     fx.halo([x,y-.21,z-l-.174],0xffb530,.55,.51,l);
   }
 });
 const spores=Array.from({length:138},()=>[rand(),rand(),rand()]);
 fx.draw((t,sprite)=>spores.forEach(([a,b,d])=>{
   const u=(a+.056*t)%1,sp=[b*9-4.5+.17*sin(t*1.72+d*27),d*7,5*u],v=.42+.39*sin(t*2.2+a*81);
   sprite(sp,0xfcdf62,.028+.014*d,v);sprite(sp,0x8bb214,.103,v*.41);
 }));
}
