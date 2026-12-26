/** The house moves separately from the piano. Its hinge cam bears on the low key. */
export function hall(k){
 const {part,box,cyl,rod,orb,curve,face,hoop,sign,ring,arc,rand,pick,quad,triangle}=k;
 const {PI,sin,cos}=Math;
 const key=0x171726,wood=0x7b3f39,navy=0x212941,red=0xb31f38,teal=0x27616b,cream=0xffe4ad,gold=0xffab1f,steel=0x97b3bf;
 const notes=[],bolts=[],bars=[];let door,bass,hammer;
 part('Autumn orchard',[0,0,0],()=>{
  box(0,0,-.201,94,94,.393,0x66834e);
  for(let j=-3;j<=3;j++)for(let i=-7;i<=7;i++)box(.86*i+.43*(j%2),.72*j,-.024,.856,.714,.048,pick([0xd99e76,0xeeb680,0xc58a6b]));
  for(let s of [-1,1]){
   for(let j=0;j<17;j++){
    let x=s*(3.8+rand()*6),y=rand()*9-1;
    cyl(x,y,1.45,.18,2.92,wood,9,.088);
    for(let r=0;r<4;r++)orb(x+rand()*.83,y+rand()*.61,2.38+rand()*1.69,.97,1.42,1.23,pick([0xff9a17,0xef5633,0xda392d,0xffba1b]));
   }
   for(let i=0;i<7;i++)box(s*(3+.361*i),1.831,.53,.231,.163,1.04,cream);
   for(let z of [.381,.779])box(s*3.875,1.891,z,2.427,.129,.109,cream);
  }
  for(let j=-11;j<=11;j++){
   let x=j*1.271,y=7.884+rand()*1.445;
   cyl(x,y,.938,.087,1.94,wood,6);
   orb(x,y,2.091+rand()*.682,1.273,1.124,1.554,pick([0xf38c23,0xe4b84e,0xcc5831,0x68a648]));
   box(x,12,2.031,1.835,2.623,2.661+rand()*3.253,0x6f80ae);
  }
  for(let j=0;j<75;j++)box(8*rand()-4,3*rand()-2,.009,.104,.042,.012,pick([0xfcd441,0xd33421,0xc55d36]),PI*rand());
 });
 const room=part('Music room',[0,0,0],()=>{
  box(-.31,1.033,.096,3.667,1.293,.176,wood);
  box(-1.448,.121,.106,1.303,.781,.211,wood);
  box(-1.448,-.284,.147,1.311,.064,.066,cream);
  box(-.284,1.586,1.615,3.922,.181,3.247,teal);
  for(let side of [-1,1]){
   let x=side<0?-2.013:1.334;
   box(x,.682,1.475,.311,1.838,2.911,teal);
   box(x,-.21,1.547,.226,.209,2.949,cream);
   for(let z of [.221,.438,2.67,2.898])box(x,-.201,z,.312,.226,.101,gold);
   for(let j=0;j<5;j++){
    let dx=(.871-.11*j)*Math.sign(side);
    cyl(.147+dx,.843,1.536,.109,2.914,j%2?0x921633:red,12);
   }
   box(.147+.912*side,1.431,1.51,.467,.059,2.18,cream);
  }
  box(.153,1.338,1.892,1.47,.13,1.972,0x80d7dc);
  for(let x of [-.592,.151,.891])box(x,1.242,1.89,.069,.089,1.994,cream);
  for(let z of [1.574,2.148,2.831])box(.153,1.25,z,1.522,.091,.067,cream);
  box(.153,.365,2.764,2.21,.141,.422,red);
  for(let j=0;j<7;j++)orb(.153+(j-3)*.298,.366,2.629,.179,.087,.159,red);
  box(-.336,.639,3.042,3.951,2.269,.234,wood);
  for(let side of [-1,1])box(-.336+side*1.008,.671,3.361,2.224,2.486,.142,red,[0,.341*side,0]);
  triangle([-2.232,-.47,3.082],[1.56,-.47,3.082],[-.336,-.47,3.788],teal);
  box(-.336,-.527,2.991,3.93,.117,.101,cream);
  box(-.336,-.563,3.205,1.714,.093,.342,key);sign('MUSIC ROOM',-.336,-.629,3.206,.023,0xffce63);
  for(let j=0;j<2;j++){
   let bx=-.65+j*.772;
   box(bx,.038,.076,.217,1.461,.119,navy);
   box(bx,-.648,.079,.244,.104,.088,gold);
   bolts.push(part('Brass screw '+j,[bx,-.582,.033],()=>{
    cyl(0,0,-.123,.051,.254,steel,12);
    for(let z=0;z<8;z++)ring(0,0,-.029*z,.054,.006,navy,0,0,.14,14);
    cyl(0,0,-.253,.116,.096,gold,6);cyl(0,0,-.309,.078,.031,navy,6);
   }));
  }
  door=part('Entrance hinge',[-.849,-.293,.211],()=>{
   box(-.527,0,1.18,1.046,.091,2.35,0x893e28);
   for(let x of [-.765,-.293])for(let z of [.611,1.761]){
    box(x,-.069,z,.369,.032,.996,wood);
    box(x,-.094,z,.302,.023,.88,0xa15331);
   }
   for(let z of [.158,2.222])cyl(.001,0,z,.051,.196,gold);
   face(-.875,-.158,1.282,.066,.126,gold);
   box(-.533,-.132,1.831,.648,.04,.214,key);sign('STUDIO',-.533,-.163,1.831,.014,cream);
   hammer=part('Brass door cam',[0,0,.884],()=>{
    rod([-.038,0,0],[.035,-.184,0],.035,gold);
    orb(.035,-.184,-.054,.069,.071,.071,gold);
   });
  });
 });
 const piano=part('Upright',[0,0,0],()=>{
  box(.132,.122,.85,1.746,.333,1.474,key);
  box(.132,.126,1.609,1.872,.414,.084,wood);
  box(.132,-.053,1.301,1.689,.071,.434,0x422638);
  for(let s of [-1,1]){
   box(.132,-.093,1.311+s*.191,1.669,.014,.008,gold);
   box(.132+s*.804,-.098,1.311,.009,.014,.385,gold);
   cyl(.132+s*.817,-.17,.437,.061,.69,wood,12,.051);
   cyl(.132+s*.817,-.17,.156,.069,.087,gold);
   face(.132+s*.817,-.174,.08,.077,.059,key,14);
  }
  box(.132,-.187,.824,1.856,.411,.141,wood);
  box(.132,-.397,.835,1.843,.033,.016,gold);
  for(let j=0;j<26;j++){
   const x=-.743+j*.0698;
   if(j===0)bass=part('Low key',[x,-.081,.925],()=>box(0,-.199,0,.068,.389,.057,0xfffbef));
   else box(x,-.238,.925,.066,.311,.057,0xfffbef);
   if(![0,3].includes(j%7))box(x-.036,-.192,.981,.043,.202,.065,key);
  }
  for(let j=-1;j<=1;j++)box(.133+j*.077,-.168,.218,.038,.257,.032,gold);
  sign('EGGMAN',.132,-.103,1.239,.0099,0xffc150);
  for(let j=0;j<9;j++){
   let x=.132+(j-4)*.104;
   box(x,-.101,1.376,.019,.027,.133-.015*Math.abs(j-4),gold);
  }
 });
 for(let j=0;j<7;j++)notes.push(part('Bass note '+j,[0,0,0],()=>{
  orb(0,0,0,.081,.029,.048,j%2?0xffd42a:0xffed9a,1,[0,-.41,0]);box(.062,0,.091,.023,.029,.19,gold,0,1);
  box(.124,0,.162,.132,.029,.046,gold,[0,.254,0],1);
 }));
 const wrench=part('Spanner',[0,0,0],()=>{
  ring(0,0,0,.121,.026,steel,0,0,.3,8);box(-.288,0,0,.356,.054,.043,steel);
  box(-.429,0,0,.291,.073,.067,red);
 });
 return {room,piano,door,hammer,bolts,wrench,bass,notes};
}
