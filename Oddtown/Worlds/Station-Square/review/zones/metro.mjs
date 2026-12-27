import {civicSign} from '../station/civic-type.mjs'
import {TAU} from './kit.mjs';
const {sin,cos,PI}=Math;
function city(k,night=false){
 const {part,box,cyl,rod,tint,pick,rand}=k;
 part('Skyline',[0,0,0],()=>{
  for(let i=-9;i<=9;i++){
    const x=i*3.82,y=(night?19:28)+rand()*12,w=3+rand()*1.73,h=(8+rand()*12)*(Math.abs(x)<4?.59:1);
    const c=night?pick([0x392053,0x2c1747,0x213461]):pick([0x4a85a9,0x54899f,0x9b9ba4]);
    box(x,y,h/2,w,3.78,h,c);
    box(x,y,h+.66,w*.66,2.78,1.32,c);
    cyl(x,y,h+2.1,.063,3.17,c,6);
    for(let j=0;j<Math.floor(h/.76);j++){
      for(let a=-2;a<=2;a++)if(!night||rand()>.36)box(x+w*.174*a,y-1.91,j*.76+.34,w*.11,.08,.42,night?pick([0x9053bd,0xd05091,0xffad58,0x59a5cf]):0x236788,0,night?1:0);
    }
    for(const s of [-1,1])box(x+s*w*.479,y-1.93,h/2,.073,.09,h,night?0xba40d9:0xd5ebea,0,night?1:0);
  }
 });
}
export function station(k){
 const {part,box,rod,cyl,orb,face,hoop,ring,arc,curve,sign,tint,pick,rand,fx}=k;
 const brass=0xe2a340,iron=0x12455b,cream=0xffe1ab,stone=0xdaa16f,navy=0x103551;
 city(k);
 part('Piazza',[0,0,0],()=>{
   box(0,0,-.681,36,34,1.279,0x997467);
   for(let i=-10;i<14;i++)for(let j=-8;j<=8;j++){
      const y=i*.628,x=(j+.5*(i%2))*.94;
      box(x,y,-.042,.925,.611,.084,tint(Math.abs(x)<1.6?0xe4b48e:0xba8b6f,.91+.145*rand()),0,5);
   }
   cyl(0,0,.006,1.26,.01,iron,48);
   for(const r of [.51,1.04,1.17])ring(0,0,.01,r,.018,brass,0,0,.16,48);
   for(let j=0;j<16;j++){
     const a=j*TAU/16;
     box(.788*cos(a),.788*sin(a),.016,.313,.132,.01,cream,a+PI/4);
   }
   cyl(0,0,.014,.49,.009,0xd69866,40);
   for(const s of [-1,1]){
     box(0,4.76+s*.57,.041,31,.111,.079,0x606075);
     for(let j=0;j<2;j++)box((1.55+j*.11)*s,.1,.003,.055,7.24,.01,j?cream:iron);
   }
 });
 part('Terminus',[0,8.6,0],()=>{
   for(const s of [-1,1]){
     box(s*6.88,1.73,2.88,7.39,3.47,5.76,stone,0,5);
     for(let i=0;i<5;i++){
       const x=s*(3.86+i*1.39);
       box(x,-.02,2.55,.95,.21,4.43,iron);
       for(const z of [1.05,2.19,3.33,4.47]){
         box(x,-.14,z,.82,.062,.92,0x438594,0,0,.22);
         box(x,-.193,z,.043,.061,.92,brass);
       }
       box(x-.65*s,-.21,2.81,.25,.44,5.47,cream,0,5);
     }
     for(const z of [.28,3.21,5.16,5.65])box(s*6.88,-.073,z,7.51,.57,.19,cream,0,5);
     box(s*6.88,.12,6.01,7.6,.94,.49,0x16766c);
   }
   box(0,.84,2.49,6.58,1.2,5,navy);
   face(0,.43,4.22,3.44,.53,0x1f7781,50);
   for(const r of [1.39,2.28,2.81,3.37])arc([0,-.12,4.22],r,0,PI,32,r>3?.23:.095,r>3?cream:iron);
   for(let i=0;i<17;i++){
     const a=PI*i/16;
     rod([0,-.067,4.22],[3.31*cos(a),-.067,4.22+3.31*sin(a)],.059,iron,7);
   }
   for(let i=0;i<7;i++){
     const x=(i-3)*.801;
     box(x,.21,2.11,.712,.097,3.72,0x196478,0,0,.35);
     for(const z of [1.76,2.91,3.76])box(x,.128,z,.726,.063,.058,brass);
   }
   for(const s of [-1,1]){
     const x=3.12*s;
     cyl(x,-.31,2.18,.31,4.52,cream,12,.249,5);
     for(const z of [.27,3.89,4.21])cyl(x,-.31,z,.394,.22,stone,12,.394,5);
     box(x,-.27,4.41,.889,.94,.235,cream);
   }
   box(0,-.66,3.02,7.77,1.88,.194,iron);
   box(0,-1.57,3.01,7.8,.13,.108,brass);
   for(let j=0;j<24;j++)orb(-3.67+j*.319,-1.59,2.89,.043,.043,.069,0xffd37e,1,0,0,0);
   box(0,-.72,3.85,5.03,.27,1.14,iron);
   for(const s of [-1,1])box(0,-.89,3.85+s*.502,4.98,.071,.061,brass);
   civicSign(k,'STATION');
   face(0,-.43,5.81,1.32,.55,iron,48);hoop(0,-.73,5.81,1.19,.116,brass);
   face(0,-.732,5.81,1.099,.077,0xfff4d4,48,1);
   for(let i=0;i<60;i++){
     const a=i*TAU/60;
     box(.948*sin(a),-.821,5.81+.948*cos(a),i%5?.024:.076,.04,i%5?.061:.199,navy,[0,a,0]);
   }
   rod([0,-.88,5.81],[-.531,-.88,6.14],.056,navy);
   rod([0,-.88,5.81],[.594,-.88,6.29],.044,navy);
   face(0,-.951,5.81,.096,.082,brass,16);
   for(const s of [-1,1]){
     cyl(3.06*s,.2,6.68,.421,2.2,cream,8,.33,5);
     cyl(3.06*s,.2,8.24,.58,1.39,0x13857c,8,.022);
     orb(3.06*s,.2,8.99,.108,.108,.108,brass);
   }
 });
 part('Second hand',[0,7.65,5.81],()=>box(0,0,.329,.036,.034,1.03,0xb61326),(g,t)=>g.rotation.y=2.11+t*PI/30);
 part('Harbor tram',[-1.94,4.76,0],()=>{
   box(0,0,.46,5.11,1.43,.56,0xb32029);
   box(0,0,1.49,5.13,1.41,1.71,0xffe291);
   for(let i=-3;i<=3;i++){
     const x=i*.695;
     box(x,-.732,1.784,.572,.08,.83,navy);
     box(x,-.778,1.841,.492,.046,.613,0x4687a4,0,0,.61);
     box(x,-.796,1.852,.57,.042,.037,cream);
   }
   for(const s of [-1,1]){
     box(s*2.56,0,1.78,.083,1.14,.79,0x214568);
     for(const x of [-1.89,-1.46,1.46,1.89])face(x,s*.694,.28,.21,.168,navy,14);
     box(0,.75*s,.866,5.14,.111,.61,0xd82b2c);
     box(0,.82*s,1.153,5.15,.046,.061,cream);
     face(s*2.22,-.851,.91,.105,.067,0xffffb5,14,1);
   }
   box(0,0,2.39,5.38,1.65,.18,iron);
   box(0,0,2.51,4.86,1.43,.117,0x639e9a);
   box(0,0,2.63,1.63,1.01,.15,0x497482);
   box(0,-.839,.874,1.43,.088,.441,navy);sign('BAY',0,-.9,.88,.049,cream);
 },(g,t)=>g.position.x=7.23*sin(t*.22-.654));
 for(const s of [-1,1]){
   const x=2.41*s,y=1.37;
   part('Lamp '+s,[x,y,0],()=>{
     cyl(0,0,1.41,.086,2.83,navy,10,.054);
     cyl(0,0,.28,.216,.546,iron,9,.178);
     for(const z of [.49,.59,2.31,2.71])ring(0,0,z,.098,.036,brass);
     cyl(0,0,2.85,.14,.19,brass,8,.254);
     cyl(0,0,3.16,.181,.48,0xffebac,8,.244,1);
     for(let j=0;j<4;j++)rod([.19*cos(j*1.57),.19*sin(j*1.57),2.94],[.253*cos(j*1.57),.253*sin(j*1.57),3.4],.023,navy);
     cyl(0,0,3.49,.344,.223,iron,8,.053);orb(0,0,3.65,.067,.067,.093,brass);
   });
   fx.halo([x,y-.27,3.18],0xffbf35,.56,.24);
   part('Orange tree '+s,[s*3.24,2.98,0],()=>{
      cyl(0,0,.37,.339,.73,0x933628,12,.49,5);ring(0,0,.706,.49,.064,0xd6854c);
      cyl(0,0,1.41,.087,1.67,0x663523,8,.052,2);
      for(let i=0;i<28;i++){const a=rand()*6.28;orb(.645*cos(a),.477*sin(a),2.26+rand()*.74,.45,.45,.58,pick([0x28603d,0x578a26,0x75b438]),3)}
      for(let i=0;i<19;i++)orb(rand()*1.5-.75,-.83,2.11+rand()*.97,.078,.071,.084,0xff9b16);
   });
 }
 part('Luggage trolley',[-1.74,-.39,0],()=>{
   for(const x of [-.39,.39])face(x,-.25,.109,.113,.113,navy);
   box(0,0,.221,1.17,.669,.099,brass);
   for(let i=0;i<2;i++){
     const z=.479+i*.387;
     box(0,0,z,1.01-i*.186,.54-i*.08,.377,i?0x9b392d:0x2f7679);
     for(const s of [-1,1])box(s*.269,0,z,.059,.55-i*.08,.386,0xf5ae60);
     hoop(0,0,z+.15,.109,.018,brass);
   }
 },null,-.34);
 part('Platform bench',[1.86,.39,0],()=>{
   for(const x of [-.56,.56])for(const y of [-.186,.186])cyl(x,y,.234,.041,.46,iron);
   for(let i=0;i<4;i++){box(0,(i-1.5)*.132,.481,1.69,.123,.071,0xc96b34,0,2);box(0,.249,.63+i*.126,1.69,.063,.113,0xab5125,0,2)}
   for(const x of [-.59,.59])box(x,.27,.69,.054,.054,.744,iron);
 },null,.82);
}

export function casino(k){
 const {part,box,orb,cyl,face,hoop,ring,rod,triangle,quad,sign,fx,rand,pick}=k;
 const pink=0xff2679,gold=0xffbf44,blue=0x2cdaf1,dark=0x160d2b,white=0xffefbf;
 city(k,true);
 function star(x,y,z,r,c){
    const v=i=>[x+r*(i%2?.41:1)*sin(i*PI/5),y,z+r*(i%2?.41:1)*cos(i*PI/5)];
    for(let i=0;i<10;i++)triangle([x,y,z],v(i),v(i+1),c,1);
 }
 part('Midnight promenade',[0,0,0],()=>{
   box(0,2,-.11,44,27,.19,0x7e4891);
   for(let j=-10;j<=13;j++)for(let i=-8;i<=8;i++)box(i*.92,j*.92,-.045,.911,.911,.09,(i+j)%2?0x211036:0x312451,0,9,.62);
   for(const s of [-1,1]){
     for(const x of [1.13,1.24,1.77])box(x*s,-.5,.006,.029,18,.012,x===1.77?pink:gold,0,1);
     for(let i=-5;i<8;i++)box(s*1.5,i,.008,.228,.228,.014,pink,PI/4,8);
   }
   for(let i=0;i<6;i++){
     box(0,4.1+i*.46,.084*i,6.66,.49,.187,0x362557);
     box(0,3.844+i*.46,.079*i+.054,6.65,.046,.038,i%2?pink:blue,0,1);
   }
   box(0,7.8,2.08,9.3,1.67,4.13,dark);
   for(const s of [-1,1]){
     for(let i=0;i<4;i++){
       const x=s*(2.53+i*.51),h=7.1-i*.89;
       box(x,7.64,h/2,.51,1.91,h,0x542371);
       box(x,6.62,h/2,.085,.071,h,i%2?pink:blue,0,1);
       star(x,6.56,h-.13,.31,gold);
     }
     for(let i=0;i<3;i++)box(s*(.56+.84*i),6.86,1.55,.777,.36,2.44,0x382455,0,0,.66);
     for(let i=0;i<3;i++)box(s*(.16+.84*i),6.62,1.55,.058,.075,2.45,gold,0,1);
   }
 });
 part('Roulette',[0,6.39,5.53],()=>{
   face(0,0,0,2.66,.57,0x7d234b,64);
   hoop(0,-.36,0,2.56,.1,pink,1);hoop(0,-.41,0,2.31,.069,gold,1);
   face(0,-.36,0,2.25,.17,dark,60);
   for(let i=0;i<30;i++){
     const a=i*TAU/30,b=a+TAU/30-.016;
     const p=(t,r)=>[r*cos(t),-.51,r*sin(t)];
     quad(p(a,1.19),p(a,2.21),p(b,2.21),p(b,1.19),!i?0x12d18e:i%2?0xe3284c:0x2f2045,1);
     rod(p(a,1.19),p(a,2.21),.028,white,6,.028,1);
     star(1.89*cos(a+.1),-.56,1.89*sin(a+.1),.127,gold);
   }
   hoop(0,-.49,0,1.19,.087,gold,1);hoop(0,-.53,0,1.01,.034,blue,1);
   face(0,-.51,0,.972,.1,0x722660,40);
   star(0,-.624,0,.851,gold);star(0,-.641,0,.54,white);
   for(let i=0;i<48;i++)orb(2.442*cos(i*TAU/48),-.436,2.442*sin(i*TAU/48),.07,.091,.07,white,8,0,0,0);
 },(g,t)=>g.rotation.y=.39*t);
 part('Ivory ball',[0,5.78,5.53],()=>orb(2.18,0,0,.117,.117,.117,white,1),(g,t)=>g.rotation.y=-t*1.34);
 fx.halo([0,5.72,5.54],gold,1.68,.29);

 part('Marquee',[0,5.09,3.39],()=>{
   box(0,0,0,5.79,.47,1.39,0x77144f);
   box(0,-.24,0,5.51,.072,1.12,dark);
   sign('CASINO',0,-.347,0,.127,white);
   for(const s of [-1,1]){
     box(0,-.29,.693*s,5.85,.062,.071,pink,0,1);
     box(2.87*s,-.29,0,.08,.07,1.43,blue,0,1);
     for(let j=0;j<24;j++)orb(.225*j-2.59,-.31,.556*s,.061,.063,.061,gold,8,0,0,0);
     star(2.49*s,-.344,0,.241,pink);
   }
 });
 for(const s of [-1,1]){
   part('Lucky sevens '+s,[s*2.14,1.34,.02],()=>{
     box(0,0,1,1.31,.81,2,0x63113d);box(0,-.22,1.55,1.22,.696,1.17,0xc02a66);
     box(0,-.581,1.55,1.17,.077,.755,dark);
     for(let i=-1;i<=1;i++){
       box(i*.367,-.643,1.55,.336,.104,.57,white,0,1);sign('7',i*.367,-.709,1.55,.056,0xec1529);
     }
     box(0,-.54,.947,1.29,.484,.134,gold);
     for(let j=0;j<3;j++)cyl(.21*j-.24,-.669,1.027,.071,.079,[pink,blue,white][j],10,.071,1);
     box(0,-.433,.54,.71,.12,.19,dark);
     for(const d of [-1,1]){
       box(d*.61,-.61,1.55,.043,.086,1.166,gold,0,1);
       box(0,-.612,1.55+d*.56,1.228,.088,.045,gold,0,1);
     }
     face(0,-.158,2.104,.51,.61,dark);hoop(0,-.481,2.104,.446,.051,blue,1);star(0,-.531,2.242,.32,gold);
     rod([-.689*s,0,1.18],[-.784*s,-.28,1.91],.036,0xffc85c);
     orb(-.784*s,-.28,1.91,.143,.143,.143,0xff254f,1);
   },null,.21*-s);
   part('Velvet cord '+s,[s*1.46,2.98,0],()=>{
     cyl(0,0,.56,.049,1.11,gold);cyl(0,0,.09,.197,.14,gold,22,.088);
     orb(0,0,1.11,.104,.104,.104,gold);
     k.curve([[0,0,.952],[.229*s,.568,.614],[.56*s,1.18,1]],.065,pink);
   });
   part('Chip pile '+s,[1.63*s,-.67,0],()=>{
     for(let i=0;i<7;i++){
       const z=.052+i*.081;
       cyl(0,0,z,.311,.082,s>0?0xfc1b3f:0x1066ca,24);
       for(let j=0;j<8;j++){const a=TAU*j/8+.076*i;box(.287*cos(a),.287*sin(a),z,.046,.081,.084,white,a,1)}
     }
     ring(0,0,.588,.187,.028,white,0,1);
   });
 }
}
