/** Crossroads. Everything that moves with the hot-lunch van is parented to its chassis. */
export function crossroads(k){
 const {orb,box,rod,hoop,cyl,ring,part,face,sign,curve,arc,rand,pick,quad,triangle}=k;
 const {cos,sin,PI}=Math;
 const navy=0x16213c,sky=0x44c2ff,gold=0xffb715,cream=0xfff3ce,steel=0x7392ad,ruby=0xe12b29,mint=0x39ffd6;
 const trucks=[],stamps=[],chimes=[],lamp=[],holders=[],frost=[],dials=[];
 let logo,driver,brow,arm,lever,button;
 part('Factory road',[0,0,0],()=>{
  box(0,36,-.193,152,112,.376,0x505975);
  for(let j=-4;j<26;j++)for(let s of [-1,1]){
   if(j>=0||j< -2){
    box(2.573*s,3.47*j,.001,.071,3.49,.008,0xf3ce64);
    box(1.652*s,3.47*j,.001,.064,1.548,.008,cream);
    box(3.632*s,3.47*j,.064,1.541,3.439,.133,0xa5abb3);
    for(let a=0;a<5;a++)box(2.88*s,3.47*j-1.36+.691*a,.044,.201,.69,.081,a%2?navy:gold);
   }
   if(j>=0){
    const h=3+rand()*7,y=3.47*j,x=s*(5.967+rand()*.7);
    box(x,y,h*.5,3.773,3.473,h,pick([0x697aa2,0x3a6481,0x675278,0x8a6684]));
    box(x,y,h,3.898,3.548,.179,navy);
    for(let a=.86;a<h-.51;a+=.86){
     box(x-1.904*s,y,a,.073,2.995,.38,navy);
     for(let b=-1;b<=1;b++)box(x-1.946*s,y+b*.88,a,.022,.747,.26,pick([0xf4ca81,0x6497c1,0x5083a7]),0,1)
    }
    if(j%2===1){
     cyl(x,y,h+1.33,.431,2.71,0xbe4a3d,12,.278);
     for(let a=0;a<3;a++)cyl(x,y,h+2.471-.48*a,.32+.031*a,.22,cream,12);
     for(let a=0;a<5;a++)orb(x-.562*a,y,h+3.222+.567*a,.61+.24*a,.996,.729,0xfaf7f0,1);
    }
   }
  }
  for(let x=-4;x<=4;x++)box(.544*x,-1.024,.004,.311,1.232,.006,cream);
  box(0,-.242,.002,5.186,.145,.008,cream);
  for(let j=0;j<11;j++)for(let s of [-1,1]){
   let y=6.14*j;
   cyl(s*3.193,y,1.849,.063,3.7,navy,8);
   rod([s*3.193,y,3.676],[s*2.082,y,3.676],.049,navy,8);
   box(s*2.162,y,3.566,.541,.201,.158,steel);
   box(s*2.162,y,3.479,.472,.168,.032,cream,0,1);
   if(j%2===0&&j>0)curve([[-3.193,y,3.579],[0,y,3.227],[3.193,y,3.579]],.019,navy,9);
  }
  for(let j=0;j<6;j++){
   let y=5.244+j*11.49;
   for(let s of [-1,1])rod([-4.713,y+s*.183,4.55],[4.713,y+s*.183,4.55],.16,j%2?steel:ruby,12);
   for(let x=-4;x<=4;x++)box(x,y,4.49,.113,.81,.461,navy);
  }
 });
 function badge(){
  face(0,0,0,.424,.071,ruby);hoop(0,-.043,0,.393,.021,gold);
  box(0,-.061,-.113,.473,.032,.083,cream);
  arc([0,-.066,-.045],.152,0,PI,12,.034,gold);
  for(let d of [-.069,0,.069])curve([[d,-.076,.139],[d-.025,-.076,.2],[d+.022,-.076,.294]],.013,cream,7,.008);
  sign('HOT',0,-.083,-.235,.0141,cream);
 }
 for(let j=0;j<20;j++){
  let col=j===0?gold:pick([0x0ea6c0,ruby,0x2669ae,0xdd6143,gold,0x8f6ac2]);
  trucks.push(part('Freight '+j,[0,3.041+j*3.611,0],()=>{
   box(0,0,.056,1.719,3.229,.052,navy);
   box(0,0,.413,1.478,3.175,.403,navy);
   box(0,.521,1.283,1.847,2.014,1.664,j?0x9cacbd:cream);
   box(0,.521,2.135,1.927,2.062,.096,col);
   box(0,-1.058,1.005,1.749,1.21,1.286,col);
   box(0,-1.688,1.38,1.51,.071,.463,navy);
   box(0,-1.728,1.38,1.366,.021,.392,0x225373);
   box(0,-1.035,1.719,1.85,1.371,.156,j?cream:ruby);
   box(0,-1.697,.526,1.833,.18,.158,steel);
   box(0,-1.698,.848,.733,.091,.307,navy);
   for(let z of [.736,.81,.889,.951])box(0,-1.752,z,.654,.027,.036,steel);
   for(let s of [-1,1]){
    box(s*.851,-1.092,1.381,.075,.769,.462,navy);
    box(s*.965,-1.495,1.359,.146,.107,.242,navy);
    box(s*.624,-1.684,.868,.289,.085,.201,cream,0,1);
    for(let y of [-1.028,1.018]){
     rod([s*.713,y,.34],[s*.973,y,.34],.322,navy,14);
     rod([s*.969,y,.34],[s*.993,y,.34],.193,steel,12);
    }
    for(let j=-1;j<2;j++)box(s*.927,.541+j*.62,1.261,.053,.067,1.476,steel);
   }
   if(j===0){
    logo=part('Restaurant logo',[0,-1.751,2.013],badge);
    driver=part('Courier',[.317,-1.759,1.378],()=>{
     orb(0,0,0,.152,.123,.157,0xffd078);
     cyl(0,0,.116,.183,.066,ruby);box(0,-.138,.102,.324,.173,.035,ruby);
     orb(0,-.069,-.011,.139,.081,.097,navy);
     for(let s of [-1,1])orb(.054*s,-.149,.002,.018,.012,.043,mint,1);
     curve([[-.042,-.144,-.046],[0,-.158,-.064],[.042,-.144,-.046]],.008,cream,6,.006,1);
    });
    arm=part('Courier arm',[.548,-1.683,1.158],()=>{
     rod([0,0,0],[.132,-.267,.069],.051,navy);
     orb(.132,-.267,.089,.098,.075,.051,cream);
     for(let j=-1;j<=1;j++)orb(.134+.047*j,-.312,.109,.024,.051,.039,cream);
    });
   }
  }));
 }
 const pole=part('Traffic controller',[.865,.468,0],()=>{
  cyl(0,0,1.284,.074,2.616,navy);cyl(0,0,.247,.155,.484,gold);
  box(0,0,2.232,.578,.242,1.42,gold);
  box(0,-.117,2.232,.51,.088,1.35,navy);
  for(let j=0;j<3;j++){
   let z=2.651-.419*j;
   face(0,-.172,z,.176,.082,0x1f3043);
   hoop(0,-.224,z,.173,.017,steel);
   lamp.push(part('Traffic lamp '+j,[0,-.228,z],()=>face(0,0,0,.151,.043,[0xff171e,gold,0x20ff5a][j],28,1)));
  }
  box(0,0,1.244,.632,.251,.316,navy);sign('6 HRS',0,-.142,1.244,.0166,0xffcc4b);
 });
 const control=part('Override',[-.58,-.522,1.294],()=>{
  box(0,0,0,.355,.332,.156,navy);box(0,0,.084,.313,.287,.026,gold);
  cyl(0,0,-.661,.046,1.342,navy);
  button=part('Switch',[0,0,.124],()=>cyl(0,0,0,.106,.073,ruby,22));
 });
 let lid,food;
 const boxLunch=part('Delivery',[0,0,0],()=>{
  box(0,0,0,.759,.432,.143,cream);box(0,-.22,0,.761,.027,.092,ruby);sign('HOT LUNCH',0,-.243,0,.0108,cream);
  lid=part('Lid',[0,.209,.091],()=>{
   box(0,-.206,0,.753,.422,.037,ruby);
   box(0,-.205,-.023,.695,.341,.017,cream);
  });
  food=part("Chili dog",[0,0,0],()=>{
  for(let s of [-1,1])orb(0,.075*s,.14,.32,.062,.078,0xe89944,0,0,.048,2);
  orb(0,0,.179,.331,.076,.069,0xcd391d,0,0,.063,2);
  for(let j=-4;j<=4;j++)rod([.068*j,.034*(j%2?-1:1),.247],[.068*j+.068,.034*(j%2?1:-1),.247],.011,0xffda23);
  for(let j=0;j<6;j++)box((j-2.5)*.114,.081,.209,.062,.069,.068,0xabfaff,[.41,.48,j]);
  });
  for(let j=0;j<5;j++)frost.push(part('Flake '+j,[0,0,0],()=>{
   for(let i=0;i<3;i++)box(0,0,0,.103,.008,.009,0xdbffff,[0,PI*i/3,0],1);
  }));
 });
 const coin=part('Tip',[0,0,0],()=>hoop(0,0,0,.101,.022,0xffc01b,1,.21));
 const horn=part('Impatient driver',[0,0,0],()=>{
  for(let s of [-1,1])for(let j=0;j<3;j++)arc([0,0,0],.201+.061*j,s===1?-.641:PI-.641,s===1?.641:PI+.641,10,.014,0xffe140,1);
 });
 return {trucks,logo,driver,arm,pole,lamp,control,button,boxLunch,lid,food,frost,coin,horn};
}
