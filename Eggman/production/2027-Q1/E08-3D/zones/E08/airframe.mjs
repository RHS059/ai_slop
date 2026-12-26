// Geometry laid out from the supplied front, side, rear and quarter views.
const {PI,sin,cos}=Math;
export function airframe(k){
 const {part,rod,orb,box,cyl,hoop,face,quad,triangle,sign,ring,curve}=k;
 const blue=0x2446c3,ink=0x0c1739,red=0xeb2831,gold=0xffb816,pearl=0xfffcec;
 const frame=part('Tornado',[0,0,0],()=>{
   // Vary fuselage radius, crown and keel independently around the cockpit.
   const stations=[[-1.79,.59,2.37],[-1.34,.66,2.38],[-.72,.671,2.39],[.36,.60,2.385],[1.17,.49,2.37],[2.94,.296,2.44],[4.84,.155,2.47],[5.08,.043,2.48]];
   const p=(i,j)=>{const [y,r,z]=stations[i],a=j*PI/16;return [sin(a)*r,y,z+cos(a)*r]};
   for(let i=0;i<stations.length-1;i++)for(let j=0;j<32;j++){
     const c=(j>=20&&j<23||j<=11&&j>=9||i===0)?gold:i===6?red:blue;
     quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),c);
   }
   orb(0,.427,2.915,.479,.759,.185,ink);
   for(const s of [-1,1]){
     curve([[s*.398,-.061,2.92],[s*.467,.414,2.99],[s*.327,1.01,2.88]],.053,0x353246);
     rod([s*.292,-1.16,2.89],[s*.65,-.56,3.856],.061,ink);
     rod([s*.361,.13,2.82],[s*.65,-.56,3.856],.061,ink);
     rod([s*.58,-1.42,2.66],[s*.662,-.98,2.67],.064,0x333a47);
     for(let i=0;i<3;i++)orb(s*.59,-1.41+.094*i,2.43,.07,.039,.074,ink);
     part('Fuselage type '+s,[s*.449,2.106,2.432],()=>{box(0,.016,0,1.73,.043,.478,blue);sign('SONIC',0,-.045,0,.051,pearl)},null,s*1.69);
   }
   // Radial engine, cowl, intake, hub and removable four-blade propeller.
   for(const [y,r,d,c] of [[-1.94,.644,.59,0x566272],[-1.73,.658,.067,0x313849],[-2.17,.668,.089,0x889ba0],[-2.258,.542,.094,0x151f31],[-2.368,.221,.18,red]])face(0,y,2.387,r,d,c,36,0,.42);
   for(let j=0;j<14;j++){
     const a=j*PI/7;
     box(.393*cos(a),-2.321,2.387+.393*sin(a),.214,.079,.083,0x646e79,[0,-a,0]);
   }
   hoop(0,-2.319,2.387,.524,.037,0xb5c7c8);
   part('Propeller',[0,-2.445,2.387],()=>{
     for(let j=0;j<4;j++){
       const a=PI*j/2;
       rod([0,0,0],[1.092*cos(a),0,1.092*sin(a)],.064,0x232738,9,.143);
       rod([1.092*cos(a),0,1.092*sin(a)],[1.247*cos(a),0,1.247*sin(a)],.143,gold,9,.062);
     }
     orb(0,-.093,0,.256,.351,.256,gold,0,0,.54,2);
   });
   function wing(z,y,r,d,camber){
     box(0,y,z,r*2,d,camber*1.66,blue,0,0,.21);
     rod([-r,y-d/2,z],[r,y-d/2,z],camber,gold,14);
     rod([-r,y+d/2,z],[r,y+d/2,z],camber*.66,ink,10);
     for(const s of [-1,1]){
       orb(s*r,y,z,.53,d*.63,.112,red,0,0,.17,2);
       for(let j=1;j<=10;j++){
         box(s*r*j/11,y,z+camber*.866,.037,d,.013,0x4067eb);
         box(s*r*j/11,y,z-camber*.866,.037,d,.013,0x173193);
       }
     }
   }
   wing(2.006,-.483,4.21,1.34,.104);
   wing(3.96,-.817,4.807,1.36,.108);
   wing(2.549,4.025,1.513,.81,.069);
   for(const s of [-1,1]){
     for(const d of [-1,1]){
       const a=[s*3.55,-.483+d*.489,2.066],b=[s*3.91,-.817+d*.489,3.926];
       rod(a,b,.082,ink,10,.082,0,.284);
       orb(...a,.106,.119,.105,0x394052);
       orb(...b,.106,.119,.105,0x394052);
     }
     // Reinforced struts and an exposed axle on the aircraft's left.
     part('Strut '+s,[0,0,s<0?-.2:0],()=>{
     rod([s*.61,-.418,1.981+(s<0?.2:0)],[s*1.47,-.674,1.121],.153,blue,12,.119);
     rod([s*.628,.157,1.966+(s<0?.2:0)],[s*1.47,-.674,1.121],.077,ink,9);
     rod([s*1.34,-.674,1.121],[s*1.822,-.674,1.121],.107,0xa8b7bd,14,.101,0,.46);
     rod([s*1.47,-.674,1.121],[s*1.555,-.674,1.121],.168,gold,12);
     });
   }
   rod([1.78,-.674,1.121],[1.837,-.674,1.121],.127,0x4e5963,8,.127,0,.41);
   orb(-1.57,-.679,1.02,.293,.53,.264,blue);
   orb(-1.57,-.679,1.137,.241,.431,.187,gold);
   part('Right wheel',[-1.577,-.674,.853],()=>{
     cyl(0,0,0,.395,.292,0x172131,26,.395,0,.04,[0,PI/2,0]);
     for(const s of [-1,1]){
       cyl(.155*s,0,0,.245,.041,0x68778b,16,.245,0,.22,[0,PI/2,0]);
       cyl(.187*s,0,0,.132,.056,blue,16,.132,0,.17,[0,PI/2,0]);
       box(.216*s,0,.13,.021,.056,.097,pearl);
     }
   });
   rod([0,4.19,2.36],[0,4.47,1.973],.057,ink,8);
   cyl(0,4.47,1.888,.153,.151,ink,16,.153,0,0,[0,PI/2,0]);
   for(const s of [-1,1]){
     const x=.078*s;
     quad([x,3.1,2.57],[x,4.313,4.075],[x,4.886,4.075],[x,5.06,2.491],blue);
     quad([x,4.313,4.075],[x,4.49,4.277],[x,4.79,4.277],[x,4.886,4.075],red);
     rod([x,4.886,4.075],[x,5.06,2.491],.045,red);
     const X=x*1.12;
     for(let j=0;j<3;j++)orb(X,4.497+.034*j,3.7-j*.087,.045,.19-.02*j,.054,pearl,1,[.3,0,0]);
     orb(X*1.29,4.31,3.61,.061,.152,.151,gold,1);
     for(const d of [-1,1])orb(X*1.31,4.29+d*.05,3.47,.053,.055,.147,gold,1,[d*.49,0,0]);
   }
   box(0,4.476,3.083,.157,.73,1.61,blue);
 });
 return frame;
}
export function logbook(k){
 const {part,sign,box,ring,rod,face}=k;
 const red=0xc52021,ink=0x173049,paper=0xffecb4;
 const book=part('Logbook',[0,0,0],()=>{
   box(0,0,0,1.81,.143,1.316,ink);
   box(.033,-.082,0,1.687,.036,1.21,paper,0,1);
   for(let j=0;j<7;j++)box(.036,-.106,.284-j*.128,1.51,.008,.006,0x8597a6);
   for(let j=0;j<8;j++){
     const z=.53-j*.15;
     face(-.733,-.117,z,.026,.019,ink);
     rod([-.929,-.152,z],[-.731,-.136,z],.022,0xc69042);
   }
   sign('FLIGHT LOG',.047,-.127,.45,.019,ink,0);
   sign('DR EGGMAN',.067,-.124,.175,.015,ink,0);
   box(.07,-.123,-.131,1.447,.018,.292,0xffefc4,0,1);
   box(.3,-.128,-.487,.671,.012,.013,ink);
   sign('SIGN',-.336,-.138,-.456,.011,ink,0);
   part('Assignment stamp',[.071,-.155,-.132],()=>{
     for(const s of [-1,1]){
       box(0,0,s*.124,1.449,.014,.018,red);
       box(.719*s,0,0,.017,.014,.263,red);
     }
     sign('LANDING GEAR',0,-.027,0,.0186,red,0);
   });
 });
 return book;
}
