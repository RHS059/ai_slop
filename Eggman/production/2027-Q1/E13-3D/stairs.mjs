/** The stairwell is built tread by tread so each plank and hinge can move. */
export function timber(k){
 const {orb,box,rod,hoop,cyl,ring,part,face,sign,curve,arc,rand,pick}=k;
 const {cos,sin,PI}=Math;
 const navy=0x161428,brass=0xde923e,silver=0x98a2b9,ruby=0x9e2340,blue=0x57d1f8;
 const steps=[],poles=[],bars=[];
 part('Vault corridor',[0,0,0],()=>{
  box(0,0,-.117,17,24,.166,navy);
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)box(1.46*i,1.27*j,-.051,1.445,1.26,.102,pick([0x526478,0x627087,0x69758c]));
  for(let i=0;i<225;i++)box(rand()*6-3,rand()*6-2,.002,rand()*.035+.015,.009,.004,0x414d6c);
  box(0,3.84,1.94,16,.16,5.4,navy);
  for(let i=-6;i<=6;i++){
    box(i,3.71,2,.986,.13,4.33,i%2?0x293a63:0x2e3c61);
    box(i,3.622,2,.087,.093,4.27,brass);
    box(i+.5,3.602,.324,.9,.096,.54,navy);
    box(i+.5,3.602,2.87,.211,.105,1.707,navy);
    box(i+.5,3.522,2.87,.064,.091,1.587,blue,0,3);
  }
  for(let s of [-1,1]){
   for(let j=-2;j<=3;j++){
    box(s*3.75,j,1.88,.124,.99,4.7,0x17274c);
    box(s*3.61,j,1.94,.23,.14,4.42,0x51618e);
    box(s*3.476,j,1.74,.02,.093,1.236,blue,0,3);
   }
   rod([s*3.35,-6,.66],[s*3.35,3.64,.66],.062,brass);
   box(.422+s*.94,3.485,1.948,.126,.066,2.519,brass);
  }
  box(.422,3.51,1.979,1.83,.172,2.46,ruby);
  box(.422,3.409,2.013,.048,.03,2.32,navy);
  face(.422,3.34,2,.417,.155,navy);
  hoop(.422,3.246,2,.295,.021,brass);
  for(let i=0;i<5;i++)box(.422,3.206,2,.568,.053,.067,brass,[0,i*PI/5,0]);
  face(.422,3.143,2,.11,.132,ruby);
  box(.422,3.323,3.317,1.94,.236,.31,navy);
  sign('SECRET',.422,3.164,3.326,.032,0xffc962);
  box(.422,3.163,.483,1.93,.653,.966,0x502735);
 });
 function board(j,wood){
  return part('Step '+j,[.422,0,0],()=>{
   box(0,0,-.073,1.733,.528,.138,wood);
   for(let m=-2;m<=2;m++){
    box(0,.104*m,-.007,1.71,.1,.018,wood);
    box(.14*(m%2),.104*m,-.001,1.182,.003,.005,0x77402a);
   }
   box(0,-.256,-.035,1.755,.056,.066,0xd17d37);
   for(let s of [-1,1]){
    box(.642*s,-.283,-.075,.185,.025,.129,brass);
    for(let d of [-.041,.041])face(.642*s+d,-.307,-.075,.013,.029,navy,8);
    rod([.642*s-.113,-.295,-.064],[.642*s+.113,-.295,-.064],.029,silver,10);
    for(let d of [-.065,.065])rod([.642*s+d-.023,-.295,-.064],[.642*s+d+.023,-.295,-.064],.033,navy,10);
   }
  });
 }
 for(let j=0;j<5;j++)steps.push(board(j,[0x995130,0xab6239][j%2]));
 const spare=board('spare',0xe1a151);
 for(let s of [-1,1]){
  const x=.422+s*.85;
  bars.push(part('Banister '+s,[x,1.094,.969],()=>{
   for(let j=0;j<5;j++){
    let z=-.874+.184*j,y=(j-2)*.565;
    cyl(0,y,z+.395,.028,.775,navy,10);cyl(0,y,z+.281,.051,.052,brass,10);
    orb(0,y,z+.785,.068,.068,.067,brass);
   }
   rod([0,-1.21,-.136],[0,1.224,.689],.041,brass);
   rod([0,-1.22,-.897],[0,1.224,-.077],.059,navy);
  }));
 }
 const duck=part('Tiny duck',[0,0,0],()=>{
  orb(0,0,.071,.134,.082,.065,0xffc209,0,0,.156,2);
  orb(-.063,0,.14,.074,.072,.072,0xffd90b,0,0,.18,2);
  orb(-.127,0,.121,.066,.053,.023,0xfb4e0d,0,[0,.072,0]);
  orb(.111,0,.104,.056,.046,.029,0xffbf0a,0,[0,-.658,0]);
  for(let s of [-1,1]){
   orb(-.094,s*.057,.159,.014,.014,.017,navy);
   orb(-.099,s*.068,.164,.005,.005,.005,0xffffff,1);
   orb(.019,s*.069,.081,.071,.018,.035,0xff9e17,0,[0,-.25,0]);
  }
 });
 const blast=part('Squeak lines',[0,0,0],()=>{
  for(let s of [-1,1])for(let j=-1;j<=1;j++)rod([.141*s,0,.053*j],[s*(.247-.027*Math.abs(j)),0,.116*j],.014,0xffef63,6,.004,1);
 });
 const oil=part('Oil pump',[0,0,0],()=>{
  cyl(0,0,.114,.108,.22,ruby,20,.085);
  cyl(0,0,.018,.111,.031,silver,20);cyl(0,0,.211,.091,.037,brass);
  cyl(0,0,.282,.031,.118,silver);box(0,0,.338,.169,.062,.026,ruby);
  box(0,-.093,.112,.151,.025,.078,navy);sign('OIL',0,-.112,.115,.0063,0xffe692);
  curve([[.02,0,.181],[.16,0,.21],[.244,0,.26],[.357,0,.197]],.023,brass,15,.008);
  hoop(-.119,0,.14,.068,.016,silver);
 });
 const drops=Array.from({length:4},(_,j)=>part('Lubricant '+j,[0,0,0],()=>orb(0,0,0,.016,.019,.033,0xffbe40,1)));
 return {bars,steps,spare,duck,blast,oil,drops};
}
