// The centerline, touchdown markings, skid patches, edge lights and buildings
// move as a single physical deck for an aircraft anchored near the origin.
export function runway(k,n){
 const {part,box,rod,cyl,orb,ring,face,sign,rand,tint}=k;
 const {palm,shoreline}=n;
 const white=0xffedd1,red=0xd43927,blue=0x16466a,cream=0xfde6a9;
 part('Coastal shelf',[0,0,0],()=>{
    shoreline(-80,-.89);
    box(0,-122,-.97,403,65,.16,0x1eb5de,0,6);
    box(0,0,-.62,27,270,1,0x85b535,0,3);
    box(0,0,-.089,13.6,270,.158,0x545766,0,5);
    for(const s of [-1,1]){
      box(s*6,0,-.001,.176,268,.015,white);
      box(s*6.36,0,-.001,.05,268,.015,0xffaf22);
    }
 });
 part('Touchdown lane',[0,0,0],()=>{
   for(let i=-11;i<=11;i++){
     const y=i*9;
     box(0,y,.002,.263,5.1,.013,white);
     for(const s of [-1,1]){
       cyl(s*6.64,y,.064,.087,.159,blue,8);
       orb(s*6.64,y,.174,.08,.081,.08,0x8bd4fa,1);
       if(i%3===0)for(let j=0;j<3;j++)box(s*(3.56+j*.55),y,.003,.39,5.4,.012,white);
       for(let j=0;j<7;j++)box(s*(1.18+rand()*1.28),y+rand()*6,.001,.02+rand()*.086,rand()*2.64+.34,.008,tint(0x3c4050,.86+rand()*.28),0,5);
     }
   }
 });
 part('Island tower',[9.11,31.5,0],()=>{
   cyl(0,0,2.11,1.11,4.63,cream,8,.84);
   for(const z of [1.11,2.11,3.11])cyl(0,0,z,1.14-.06*z,.37,red,8,1.108-.06*z);
   cyl(0,0,4.44,1.53,.68,blue,8,2.11);
   cyl(0,0,5.22,1.48,.99,0x3782a1,8,1.76);
   for(let j=0;j<8;j++){
     const a=j*Math.PI/4;
     rod([1.49*Math.cos(a),1.49*Math.sin(a),4.73],[1.77*Math.cos(a),1.77*Math.sin(a),5.75],.076,cream);
   }
   cyl(0,0,5.85,2.07,.29,red,8,1.84);
   cyl(0,0,6.71,.063,1.69,blue,8);
   orb(0,0,7.54,.106,.106,.106,0xff5023,1);
 });
 part('Hangar',[10.41,24.48,0],()=>{
   box(0,0,1.52,6.38,6.37,3.12,cream);
   box(-3.2,0,1.42,.067,5.62,2.91,blue);
   box(0,0,3.17,6.75,6.83,.33,red);
   for(let i=0;i<4;i++)box(-2.24+i*1.52,-3.237,1.77,1.23,.067,.933,0x467a92);
   box(0,-3.18,.43,6.44,.15,.63,red);
   sign('AIR',0,-3.263,2.59,.082,blue);
 });
 part('Airfield palms',[0,0,0],()=>{
    for(let i=0;i<9;i++)palm(-9.4-rand()*3.76,-14+i*11,0,3.5+rand()*3,-.26+rand()*.47);
    for(let i=0;i<4;i++)palm(10+rand()*2.38,36+i*6,0,4.5+rand()*2,-.24+rand()*.37);
 });
 part('Signal cabin',[-8.38,26,0],()=>{
    for(const s of [-1,1])for(const a of [-1,1])cyl(.94*s,1.12*a,1.04,.086,2.34,white,8);
    box(0,0,2.17,2.81,3.13,.24,blue);
    box(0,0,3.12,2.14,2.59,1.78,red);
    for(const s of [-1,1])box(.48*s,-1.32,3.34,.75,.09,.77,0x264b71);
    box(1.1,0,3.34,.09,1.9,.77,0x264b71);
    box(0,0,4.02,2.61,3.04,.26,white);
 });
 part('Windsock pole',[-7.36,21.09,0],()=>{
    for(let i=0;i<7;i++)cyl(0,0,.29+.58*i,.05,.58,i%2?white:red,10);
 });
 part('Crosswind',[-7.36,21.09,4],()=>{
    const q=i=>[i*.452,.08*Math.sin(i),-i*i*.023];
    for(let i=0;i<6;i++)rod(q(i),q(i+1),.32-i*.032,i%2?white:red,12,.29-i*.032,4);
 },(g,t)=>{g.rotation.y=.14*Math.sin(t*2.31);g.rotation.z=.14*Math.sin(t*3.76)});
}

