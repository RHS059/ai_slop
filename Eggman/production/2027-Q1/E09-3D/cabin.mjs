const {sin,cos,PI}=Math,TAU=2*PI;
const steel=0x42708a,navy=0x14283c,ink=0x0d1829,sky=0x82d8d6,brass=0xffac38,gold=0xffde79,red=0xe7292c,rust=0x8e2929,mint=0x5cffd7,white=0xfff4cc;
export const port=[.721,-.166,1.2],tube=[1.454,-.46,1.6],rug=[.45,-1.75,.019];
export function cabin(k){
 const {part,box,orb,rod,face,hoop,ring,cyl,sign,curve,triangle,tint,rand}=k;
 function studs(x,y,z,r,n,R,col){
  for(let i=0;i<n;i++){const a=i*TAU/n;face(x+r*cos(a),y,z+r*sin(a),R,.027,col,6,0,.33)}
 }
 function dial(x,y,z,r){
  face(x,y,z,r,.071,brass,32,0,.28);
  face(x,y-.04,z,r*.87,.021,ink);face(x,y-.052,z,r*.81,.007,white);
  for(let i=0;i<13;i++){
   const a=PI*(1.18-i*.115);rod([x+r*.62*cos(a),y-.062,z+r*.62*sin(a)],[x+r*.78*cos(a),y-.062,z+r*.78*sin(a)],r*.028,i>9?red:navy,5);
  }
  rod([x,y-.065,z],[x+.52*r,y-.065,z+.48*r],r*.052,red,6,.007);face(x,y-.079,z,.12*r,.02,ink);
 }
 const main=part('Pressure hull',[0,0,0],()=>{
  for(let i=0;i<32;i++){
   const a=TAU*i/32;
   box(1.34*cos(a),.085,1.57+1.34*sin(a),1.08,.14,.35,steel,[0,-a,0]);
  }
  for(const s of [-1,1]){
   box(s*3.66,.06,1.76,4.32,.18,5,steel);
   if(s<0){box(s*1.98,-2.6,1.83,.12,5.4,4.4,navy);
   for(let i=0;i<6;i++){
    const y=-.31-i*.84;
    box(s*1.92,y,1.86,.12,.13,3.8,steel);
    for(let j=0;j<4;j++)box(s*1.87,y,1.28+j*.46,.048,.18,.1,brass);
    box(s*1.88,y-.38,2.78,.045,.54,.048,sky,0,1);
   }
   }for(let i=0;i<2;i++){
    const x=s*(1.71+i*.139);rod([x,-.14,0],[x,-.14,3.06],.065,i?brass:rust,10);
    for(let j=0;j<7;j++)rod([x,-.14,.26+j*.47],[x,-.14,.307+j*.47],.085,ink,10);
   }
   box(0,.061,1.65+1.55*s,3.47,.14,1.01,steel);
   rod([s*1.33,-3.86,3.17],[s*1.33,-.05,3.17],.086,brass,12);
  }
  box(0,-2,3.49,5,5,.18,navy);
  box(0,-2,-.057,9,5,.114,ink);
  for(let i=0;i<11;i++)box((i-5)*.36,-2,.002,.354,4,.008,i%2?0x345363:0x2d455b);
  // Rear lounge and the two pilot stations
  box(0,-4.08,1.57,7,.15,4,steel);
  for(let i=0;i<3;i++){
   const x=(i-1)*1.28;
   box(x,-3.94,1.35,1.187,.28,2.28,navy);
   for(let j=0;j<6;j++)box(x,-3.768,2.15-j*.084,.735,.07,.041,j===i?sky:0x325277,0,j===i?1:0);
   for(let j=0;j<10;j++)box(x+(j-4.5)*.093,-3.757,.758,.068,.076,.28*(.32+rand()),j%3?brass:sky,0,8);
   dial(x,-3.718,1.304,.316);
   box(x,-3.769,2.62,.701,.15,.169,white,0,1);
   for(const s of [-1,1])rod([x+.558*s,-3.64,0],[x+.558*s,-3.64,3.2],.041,brass);
  }
  const xx=-1.33;
  box(xx,-.05,1.61,.549,.23,2.29,navy);
  for(let i=0;i<3;i++)dial(xx,-.19,2.42-i*.49,.203);
  box(xx,-.184,1.04,.468,.094,.271,ink);sign('600 FT',xx,-.241,1.049,.012,mint);
  for(let j=0;j<5;j++)face(xx+(j-2)*.092,-.21,.734,.035,.081,j===2?red:gold,12,8);
  for(let i=0;i<5;i++){
   const x=(i-2)*.296;box(x,-.063,2.83,.21,.123,.09,i%2?white:gold,0,1);
  }
 });
 const window=part('Porthole',[0,0,1.57],()=>{
  hoop(0,-.056,0,.885,.144,navy,0,.17,64);hoop(0,-.146,0,.873,.08,steel,0,.23,64);
  hoop(0,-.162,0,.989,.034,brass,0,.17,64);hoop(0,-.164,0,.769,.023,gold,0,.35,64);
  hoop(0,.111,0,.804,.049,brass,0,.17,64);
  studs(0,-.226,0,.88,24,.044,ink);studs(0,-.241,0,.88,24,.025,gold);
  for(const s of [-1,1]){
   for(let i=0;i<5;i++){
    const a=PI*.5+s*(.37+i*.095);box(1.058*cos(a),-.064,1.058*sin(a),.067,.04,.044,i%2?ink:gold,[0,PI/2-a+.24,0]);
   }
  }
 });
 const leak=part('Leaking service plug',port,()=>{
  face(0,-.099,0,.242,.125,navy,20);face(0,-.177,0,.228,.036,brass,20,0,.22);
  face(0,-.201,0,.199,.019,steel,40);face(0,-.216,0,.159,.014,ink,40);
  face(0,-.228,0,.10,.019,brass,16);face(0,-.248,0,.069,.023,navy,6);
  hoop(0,-.23,0,.169,.009,white);
  studs(0,-.219,0,.197,8,.014,rust);
 });
 const pipe=part('Sample tube',tube,()=>{
  rod([0,0,0],[0,.66,0],.442,navy,36);face(0,-.013,0,.407,.022,ink,44);
  hoop(0,-.044,0,.397,.051,brass,0,.29);hoop(0,-.091,0,.346,.016,mint,1);
  studs(0,-.091,0,.404,16,.018,navy);
  box(0,-.035,-.512,.79,.124,.158,navy);sign('SAMPLE',0,-.106,-.512,.016,white);
  box(0,-.034,.521,.46,.10,.13,navy);for(let i=-1;i<=1;i++)face(i*.127,-.096,.521,.037,.041,i===0?mint:gold,12,8);
  for(const s of [-1,1])rod([s*.24,.2,-.5],[s*.24,.2,-1.58],.045,brass);
 });
 const carpet=part('Paid in full',rug,()=>{
  for(const [i,w,h,c]of [[0,2.23,1.69,rust],[1,2.154,1.602,gold],[2,2.071,1.52,0x7c1334],[3,1.945,1.383,0xc4303a]]){
   box(0,0,i*.003,w,h,.007,c,0,2);
  }
  for(const s of [-1,1]){
   for(let i=0;i<26;i++){
    const x=(i-12.5)*.083;
    box(x,.9*s,0,.044,.157,.017,white);
    if(i%2===0)box(x,.723*s,.012,.05,.05,.01,gold,PI*.25);
   }
   for(let i=0;i<11;i++)box(1.003*s,(i-5)*.129,.012,.037,.037,.01,gold,PI*.25);
  }
  ring(0,0,.013,.538,.019,gold);
  cyl(0,0,.018,.396,.013,brass,48);
  for(const s of [-1,1]){
   cyl(.132*s,-.03,.032,.135,.012,ink,24);
   cyl(.149*s,-.029,.04,.091,.012,0x32bfc7,24);
   triangle([s*.06,.15,.039],[s*.55,-.07,.039],[s*.243,.295,.039],ink);
   triangle([s*.06,.15,.041],[s*.48,.27,.041],[s*.2,.36,.041],ink);
  }
  cyl(0,.085,.055,.103,.015,0x95272a,20);
 });
 return {room:main,window,leak,pipe,carpet};
}
