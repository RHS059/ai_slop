export function cargo(k){
 const {part,box,rod,orb,hoop,face,ring,sign}=k;
 const brown=0xb36227,card=0xf7b452,tape=0xffda80,red=0xc22b36,paper=0xfff7d7,ink=0x20132b;
 const parcel=part('Parcel',[0,0,0],()=>{
   box(0,0,-.148,.544,.245,.023,brown);
   for(const s of [-1,1]){
    box(s*.263,0,0,.019,.245,.30,brown);
    box(0,s*.117,0,.545,.016,.30,card,0,2);
    box(s*.185,-.127,0,.046,.008,.3,tape);box(s*.185,-.127,-.062,.25*.55,.005,.011,brown);
    box(s*.228,-.128,.085,.052,.005,.066,red);box(s*.228,-.131,.085,.037,.004,.039,paper);
   }
   box(0,-.132,0,.395,.009,.192,paper);sign('POSTAGE',0,-.143,.047,.0083,ink);
   box(0,-.143,-.044,.235,.01,.079,red);sign('DUE',0,-.155,-.044,.0087,paper);
   for(let i=0;i<11;i++)box(.147+i*.004,-.141,-.059,i%2?.001:.003,.004,.042,ink);
 });
 const lids=[];
 for(const s of [-1,1]){
   const flap=part('Lid '+s,[s*.267,0,.15],()=>{
    box(-s*.132,0,0,.265,.251,.014,card);
    box(-s*.081,0,.008,.045,.24,.007,tape);
    box(-s*.132,0,-.009,.218,.205,.005,paper);
    box(-s*.132,0,-.015,.172,.077,.005,red);
   });
   parcel.add(flap);lids.push(flap);
 }
 const coin=part('Fare',[0,0,0],()=>{
   face(0,0,0,.102,.023,0xf1ad19,32,0,.18);
   for(const s of [-1,1]){
    hoop(0,s*.013,0,.088,.008,0xffed88,1);face(0,s*.013,0,.068,.01,0xffc022);
    sign('1',0,s*.027,0,.012,0x8b361c,1);
   }
 });
 const seal=part('Rubber seal',[0,0,0],()=>{
    hoop(0,0,0,.144,.043,ink,0,.08,56);
    hoop(0,-.012,0,.171,.014,0x2ef0c0,1,.06,56);
    hoop(0,.012,0,.171,.014,0x2ef0c0,1,.06,56);
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25;box(.144*Math.cos(a),-.04,.144*Math.sin(a),.024,.008,.026,0x575167,[0,-a,0]);
    }
 });
 return {seal,coin,parcel,lids};
}
