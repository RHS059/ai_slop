/** Jointed cellar rig based on the supplied character turnaround. */
export function buildSurge(k){
 const {part,box,orb,cyl,rod,curve,ring,hoop,triangle,quad,arc}=k;
 const {sin,cos,PI}=Math;
 const green=0xa3ed16,lime=0xcafb24,dark=0x151327,gray=0x343345,skin=0xffca84,steel=0x99aabd,gold=0xffc513,white=0xfffaf1;
 let head,tail,arms=[],hands=[],eyes=[],irises=[],prize;
 function spike([x0,y0,z0],[x1,y1,z1],[x2,y2,z2],r,c){
  let prev;
  for(let i=0;i<=12;i++){
    const u=i/12,v=1-u,R=r*(.63+.48*sin(u*PI))*Math.sqrt(v);
    const x=v*v*x0+2*u*v*x1+u*u*x2,y=v*v*y0+2*u*v*y1+u*u*y2,z=v*v*z0+2*u*v*z1+u*u*z2;
    const a=Math.atan2((z1-z0)*v+(z2-z1)*u,(x1-x0)*v+(x2-x1)*u);
    let next=[];
    for(let j=0;j<=12;j++){
     const b=2*j*PI/12;
     next.push([x-R*cos(b)*sin(a),y+.82*R*sin(b),z+R*cos(b)*cos(a)]);
     if(prev&&j)quad(prev[j-1],prev[j],next[j],next[j-1],j===9?lime:c);
    }prev=next;
  }
 }
 const root=part('Surge',[0,0,0],()=>{
  for(let s of [-1,1]){
   let x=.146*s;
   orb(x,-.048,.083,.134,.188,.08,dark);
   orb(x,-.05,.127,.121,.169,.088,gray);orb(x,-.149,.135,.102,.091,.078,steel);
   for(let j=-1;j<2;j++)orb(x+j*.065,-.222+Math.abs(j)*.014,.076,.014,.014,.014,steel);
   cyl(x,0,.212,.082,.056,gold,12);cyl(x,0,.26,.046,.081,green);
   cyl(x,0,.318,.071,.072,dark);
   rod([x,0,.355],[s*.064,0,.733],.107,gold,14,.068);
   orb(x,0,.427,.124,.12,.115,gold);
   rod([s*.26,0,.407],[s*.131,0,.742],.019,dark,8,.014);
   arms.push(part('Sleeve '+s,[s*.093,0,.918],()=>{
     rod([0,0,0],[s*.112,0,-.224],.032,skin,10,.026);
     orb(0,0,0,.059,.063,.061,dark);
     hands.push(part('Forearm '+s,[s*.112,0,-.224],()=>{
      rod([0,0,0],[s*.02,0,-.185],.029,skin,10,.038);
      cyl(s*.02,0,-.148,.073,.062,dark,14);
      for(let j=0;j<8;j++)orb(s*.02+.073*cos(j*PI/4),.073*sin(j*PI/4),-.145,.016,.016,.016,steel);
      orb(s*.02,-.016,-.24,.066,.068,.089,white);
      for(let j=-1;j<2;j++)orb(s*.02+j*.029,-.047,-.299,.022,.028,.054,white);
      orb(-s*.042,-.052,-.239,.032,.034,.05,white);
      if(s<0)prize=part('Tariff ring',[.01,-.024,-.386],()=>hoop(0,0,0,.102,.023,0xffc117,1,.38));
     }));
   }));
  }
  cyl(0,0,.701,.124,.12,gold,16,.097);cyl(0,0,.757,.125,.055,dark);box(0,-.12,.76,.059,.026,.048,steel);
  cyl(0,0,.802,.081,.071,skin);cyl(0,0,.914,.1,.161,dark,16,.145);cyl(0,0,1,.064,.094,green);
  head=part('Surge head',[0,0,1.208],()=>{
   orb(0,0,0,.246,.225,.257,green,0,0,.08,3);
   orb(0,-.114,-.005,.204,.152,.206,dark,0,0,.09,3);
   for(let s of [-1,1]){
    spike([.12*s,.04,-.077],[.30*s,.025,-.206],[.34*s,-.013,-.028],.102,green);
    rod([.15*s,0,.144],[.2*s,0,.376],.088,green,10,.009);
    triangle([.139*s,-.086,.189],[.22*s,-.083,.17],[.2*s,-.033,.33],skin);
    for(let j=0;j<2;j++)ring(.22*s,0,.232+j*.054,.043,.012,steel,[0,.18*s,0]);
    eyes.push(part('Lid '+s,[.091*s,-.235,-.028],()=>{
     orb(0,0,0,.115,.043,.067,white,0,[0,-s*.65,0],0,2);
     irises.push(part('Iris '+s,[-.022*s,-.039,-.016],()=>{
       orb(0,0,0,.024,.014,.047,0x08ffff,1);orb(0,-.007,0,.013,.011,.033,dark);orb(.005,-.014,.017,.005,.005,.008,white,1)
     }));
     curve([[-s*.085,-.031,-.044],[s*.036,-.036,.068],[s*.144,-.004,.126]],.019,dark,9,.002);
    }));
   }
   orb(0,-.215,-.104,.18,.079,.079,skin,0,0,0,3);
   orb(0,-.29,-.079,.03,.023,.016,dark);
   curve([[-.049,-.293,-.124],[.045,-.294,-.131],[.133,-.273,-.087]],.009,dark,12,.006);
   for(let j=0;j<4;j++)triangle([.022*j,-.298,-.126+.005*j],[.022*j+.019,-.298,-.125+.005*j],[.022*j+.01,-.298,-.136+.005*j],white);
   tail=part('Electric crest',[0,.067,.219],()=>{
    cyl(0,0,.021,.103,.079,dark,14);ring(0,0,.053,.099,.008,gray);
    spike([0,0,.043],[-.244,.086,.112],[-.46,.113,-.127],.115,green);
    spike([-.025,0,.039],[-.173,.029,.336],[-.557,0,.186],.145,green);
    spike([.036,.033,.051],[.268,.027,.108],[.429,.063,.228],.119,green);
    spike([.065,.018,.037],[.358,.104,.347],[.034,.052,.621],.157,green);
    spike([0,-.046,.043],[-.022,-.057,.508],[-.457,-.03,.573],.181,green);
   });
  });
 });
 return {root,arms,hands,head,tail,eyes,irises,prize};
}
