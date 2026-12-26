const ink=0x111327,deep=0x27365e,edge=0x53719a,steel=0x9caed0,pearl=0xffe8b5,gold=0xf39532,
      teal=0x4debd8,red=0xb41935,rose=0xff515a,sky=0x4baddd,indigo=0x272052;
export function star(k,x,y,z,r,hue=pearl){
 let p=i=>[x+r*(i%2?.48:1)*Math.sin(i*Math.PI/5),y,z+r*(i%2?.48:1)*Math.cos(i*Math.PI/5)];
 for(let a=0;a<10;a++) k.triangle([x,y-.026,z],p(a),p(a+1),hue,3);
 for(let s of [-1,1])k.face(x+s*r*.17,y-.028,z,.067*r,.007,ink,10,1);
}
export function consoleProps(k){
 const {part,box,face,hoop,rod,cyl,curve,orb,sign,ring,triangle}=k;
 const handset=part('Red receiver',[0,0,0],()=>{
  curve([[.018,0,.235],[0,-.036,.19],[-.013,-.056,0],[0,-.036,-.19],[.018,0,-.235]],.044,red,15);
  for(let s of [-1,1]){
   orb(.018,0,s*.204,.09,.093,.082,red);
   cyl(.018,.052,s*.206,.088,.094,red,24,.11,0,.21,[-1.57,0,0]);
   face(.018,.104,s*.206,.101,.022,ink);face(.018,.112,s*.206,.073,.022,edge);
   hoop(.018,.072,s*.206,.101,.009,gold);
   for(let j=-2;j<=2;j++)box(.018+j*.023,.126,s*.206,.014,.012,.091-.011*Math.abs(j),ink);
  }
 });
 const spiral=part('Spiral cable',[0,0,0],()=>{
  for(let i=0;i<110;i++){
    let p=j=>[.018*Math.cos(j*.8),.018*Math.sin(j*.8),-j*.01];
    rod(p(i),p(i+1),.008,ink,6);
  }
 });
 const cassette=part('Cassette player',[.804,-.534,1.189],()=>{
    box(0,0,0,.79,.22,.402,edge);box(0,-.119,0,.736,.047,.359,ink);
    box(0,-.154,.011,.544,.032,.288,pearl);
    box(0,-.178,.012,.482,.023,.126,indigo);
    box(0,-.187,-.092,.432,.02,.048,red);
    sign('CHAPTER 1',0,-.189,.111,.0067,ink);
    for(let s of [-1,1]){
      for(let j=0;j<7;j++)box(.319*s,-.146,.114-.031*j,.05,.024,.012,edge);
      face(.317*s,-.17,-.121,.028,.032,s<0?teal:rose,12,1);
    }
    for(let j=-2;j<=2;j++)box(j*.102,-.058,.21,.086,.075,.032,j==1?red:steel);
 });
 const reels=[-1,1].map(s=>part('Reel '+s,[.804+s*.117,-.739,1.201],()=>{
    face(0,0,0,.052,.021,pearl,18);face(0,-.012,0,.022,.017,ink);
    for(let i=0;i<3;i++){let a=i*2.094;face(.037*Math.cos(a),-.018,.037*Math.sin(a),.009,.012,ink,8)}
 }));
 const desk=part('Equipment table',[0,-.611,0],()=>{
  for(let s of [-1,1]){
   box(s*.876,0,.926,1.661,.538,.101,deep);
   box(s*.876,0,.983,1.66,.541,.028,edge);
   box(s*.876,-.272,.93,1.625,.035,.029,gold,0,1);
   for(let x of [.194,1.48]){cyl(s*x,0,.47,.047,.918,steel);cyl(s*x,0,.081,.095,.155,ink)}
   for(let i=0;i<7;i++)box(s*.176,-.14+i*.046,1,.131,.022,.011,ink);
  }
 });
 const panel=part('Call panel',[-.472,-.592,1.11],()=>{
   box(0,0,0,.58,.249,.212,deep);
   box(0,-.128,.005,.53,.026,.162,ink);
   for(let i=-2;i<=2;i++) face(i*.09,-.156,-.036,.021,.021,i<1?gold:teal,12,1);
   for(let i=-2;i<=2;i++)box(i*.093,.021,.127,.069,.078,.045,i===0?red:steel);
   box(.017,-.014,.254,.536,.113,.206,edge);
   box(.017,-.078,.254,.496,.028,.164,ink);
   for(let i=0;i<3;i++) face(-.168+i*.041,-.096,.209,.011,.01,teal,9,1);
 });
 const labels=['SAGE','HOLD','LINK','LIVE'].map((word,i)=>part(word,[-.455,-.693,1.383],()=>{
    sign(word,0,0,0,.0121,[pearl,rose,teal,gold][i]);
 }));
 const key=part('Override key',[-.472,-.619,1.254],()=>{cyl(0,0,0,.058,.041,red);ring(0,0,.007,.058,.005,gold)});
 const mute=part('Relay disconnect',[.382,-.354,1.038],()=>{
   cyl(0,0,0,.082,.04,deep);cyl(0,0,.024,.071,.029,rose,20,.069,1);ring(0,0,.008,.078,.005,pearl);
 });
 const ear=part('Listening headset',[0,0,0],()=>{
   k.arc([0,.054,.068],.289,0,Math.PI,28,.026,ink);
   for(let s of [-1,1]){
    rod([s*.245,.043,0],[s*.317,.043,0],.107,ink,20);
    rod([s*.313,.043,0],[s*.33,.043,0],.079,red,20);
    rod([s*.326,.043,0],[s*.345,.043,0],.04,rose,20,.039,1);
   }
 });
 return {handset,spiral,cassette,reels,labels,key,mute,ear,panel,desk};
}
export function bookProps(k){
 const {part,box,face,sign,curve,orb}=k;
 const book=part('The little star',[0,0,0],()=>{
   box(0,.025,0,.776,.062,.51,0x831439);
   for(let s of [-1,1]){
    box(.191*s,-.02,0,.375,.037,.479,pearl);
    box(.191*s,-.037,0,.339,.01,.438,indigo,0,1);
    box(.191*s,.066,0,.32,.012,.398,gold);
    box(.191*s,.074,0,.304,.012,.38,red);
    for(let i=0;i<43;i++)face(s*.186+(k.rand()-.5)*.284,-.047,(k.rand()-.5)*.4,.002+.004*k.rand(),.007,pearl,5,1);
   }
   sign('CHAPTER',-.189,-.05,.15,.0069,pearl);
   sign('2',-.189,-.051,.032,.016,gold);
   for(let j=0;j<3;j++)box(-.189,-.05,-.084-j*.034,.198-j*.027,.009,.009,pearl,0,1);
   box(0,-.016,0,.012,.059,.475,gold);
   box(-.12,-.012,-.25,.029,.01,.11,red);
 });
 const page=part('Turning leaf',[0,-.058,0],()=>{
   box(-.19,0,0,.376,.012,.47,pearl);
   box(-.19,-.008,0,.348,.007,.429,indigo,0,1);
   sign('CHAPTER',-.19,-.015,.138,.0069,pearl);
   sign('1',-.19,-.017,.023,.016,gold);
   for(let j=0;j<4;j++)box(-.19,-.017,-.069-j*.033,.21-j*.02,.009,.009,pearl,0,1);
   box(-.19,.009,0,.348,.007,.429,indigo,0,1);
 });book.add(page);
 const tiny=part('Little star',[.18,-.068,-.051],()=>star(k,0,0,0,.09,0xffdc5d));book.add(tiny);
 const moon=part('Moon lamp',[.249,-.093,.124],()=>{
   face(0,0,0,.074,.01,pearl,38,1);face(.032,-.009,.023,.061,.011,indigo,38,1);
 });book.add(moon);
 const glow=part('Moonlight',[.236,-.084,.121],()=>{
   for(let i=0;i<7;i++){let a=i*.489+3.36;k.rod([.092*Math.cos(a),0,.092*Math.sin(a)],[.142*Math.cos(a),0,.142*Math.sin(a)],.005,gold,6,.001,1)}
 });book.add(glow);
 return {book,page,tiny,moon,glow};
}
