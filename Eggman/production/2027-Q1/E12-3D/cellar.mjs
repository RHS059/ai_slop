export function cellar(k){
 const {part,box,cyl,rod,orb,curve,face,hoop,sign,ring,arc}=k;
 const {PI,sin,cos}=Math,nav=0x17132c,cold=0x374879,gold=0xf58c23,edge=0x7f9bad,mint=0x5bffdf,hot=0xfff688,red=0xd72d42;
 const bulbs=[],spokes=[],frames=[];
 function lamp(x,y,z,i){
  cyl(x,y,z+.255,.01,.56,nav);cyl(x,y,z+.094,.063,.102,nav);cyl(x,y,z+.077,.106,.052,gold,12,.059);
  orb(x,y,z,.073,.073,.086,0x475884);
  bulbs.push([i,part('Glow '+i,[x,y,z],()=>{orb(0,0,0,.077,.077,.088,hot,1);for(let j=0;j<6;j++){let a=PI/3*j;rod([.112*cos(a),0,.112*sin(a)],[.162*cos(a),0,.162*sin(a)],.009,0xffbe28,5,.002,1)}})]);
 }
 part('Cellar shell',[0,0,0],()=>{
  box(0,0,-.078,24,23,.14,nav);
  for(let i=-5;i<=5;i++)for(let j=-4;j<3;j++)box(i,j,-.022,.985,.986,.041,(i+j)%2?0x43516e:0x303b5a);
  box(0,2.31,2,17,.23,6,nav);
  for(let i=-6;i<=6;i++){
   box(i,2.18,2,.985,.126,4.2,cold);box(i,2.098,2,.8,.085,3.62,0x253354);
   for(let j of [-1,1])for(let z of [.26,3.73])face(i+.34*j,2.035,z,.022,.033,edge,8);
   if(i%2===0){
    box(i,1.98,1.14,.45,.12,2.23,nav);
    for(let j=0;j<8;j++)box(i,1.91,.27+.21*j,.35,.036,.116,0x617199);
   }
  }
  for(let j=0;j<4;j++){
   const z=1.2+j*.112;
   rod([-7,1.62,z],[7,1.62,z],.041,[red,gold,0x166db3,0x785c95][j],10);
   for(let i=-6;i<=6;i++)rod([i-.033,1.62,z],[i+.033,1.62,z],.064,nav,10);
  }
  for(let j of [-1,1]){
   rod([0,j===1?1.91:1.76,3.33],[6*j,j===1?1.91:1.76,3.33],.088,gold);
   for(let i=0;i<3;i++){
    const x=j*(2.71+.209*i);
    rod([x,.83,.02],[x,.83,4.64],.093,[gold,red,edge][i]);
    for(let z of [.39,1.66,2.9])cyl(x,.83,z,.109,.124,nav,12);
   }
  }
  for(let i=0;i<9;i++){
   let x=(i-4)*.654;
   lamp(x,1.44,3.101-.038*(i%2),i);
   lamp(x,.18,3.51-.121*(i%3),9+i);
  }
  lamp(1.152,.48,2.823,18);
 });
 const frame=part('Power station',[-1.63,.485,0],()=>{
  box(0,0,.76,1.188,.448,1.52,nav);box(0,-.23,.745,1.106,.093,1.39,0x206e89);
  box(0,-.287,1.35,.95,.02,.155,nav);sign('BACKUP',0,-.31,1.35,.0167,mint);
  face(0,-.299,.778,.441,.135,nav);hoop(0,-.376,.775,.39,.038,edge);
  for(let j=0;j<10;j++){let a=j*PI/5;box(.379*cos(a),-.391,.775+.379*sin(a),.079,.056,.043,gold,[0,-a,0])}
  spokes.push(part('Alternator',[0,-.398,.775],()=>{
   for(let j=0;j<4;j++)box(0,0,0,.645,.032,.087,edge,[0,j*PI/4,0]);
   face(0,-.043,0,.116,.071,0xce344a);
   hoop(0,-.096,0,.056,.01,mint,1)
  }));
  for(let i=-2;i<3;i++)box(i*.18,-.319,.143,.13,.024,.058,0xfee251,0,3);
  for(let i of [-1,1]){
   cyl(i*.394,0,1.64,.094,.21,gold,12);
   curve([[i*.394,0,1.705],[i*.52,.153,1.946],[i*.801,.52,1.716],[i*.876,1.093,1.421]],.036,nav);
  }
 });
 const bike=part('Backup bike',[-1.54,-.445,0],()=>{
  for(let s of [-1,1]){
   rod([s*.5+.251,-.332,.075],[s*.5+.251,.332,.075],.065,nav);
   rod([s*.5+.251,0,.079],[.25,0,.41],.036,red);
  }
  rod([.25,0,.42],[-.05,0,.996],.052,red);
  rod([.25,0,.42],[.622,0,.905],.046,red);
  rod([-.018,0,.85],[.611,0,.77],.051,gold);
  rod([.611,0,.67],[.461,0,1.36],.036,edge);
  rod([.465,-.34,1.36],[.465,.34,1.36],.036,nav);
  orb(-.05,0,.935,.17,.166,.052,nav);
  face(.25,0,.389,.161,.138,nav);hoop(.25,-.076,.389,.151,.018,gold);
  spokes.push(part('Crank arms',[.25,0,.389],()=>{
   for(let s of [-1,1])rod([0,.069*s,0],[.156*s,.181*s,0],.023,edge);
  }));
  for(let s of [-1,1])frames.push(part('Pedal '+s,[0,.215*s,0],()=>{box(0,0,0,.212,.116,.046,gold);box(0,0,.024,.183,.122,.016,nav)}));
 });
 const desk=part('Register',[1.37,-.44,0],()=>{
  box(0,0,.432,.616,.44,.864,0x1c3752);box(0,-.237,.449,.559,.051,.761,0x684679);
  box(0,0,.895,.739,.54,.093,gold);box(0,0,1.04,.576,.409,.203,red);
  box(0,0,1.243,.47,.212,.247,nav);sign('1',-.089,-.123,1.24,.019,mint);hoop(.05,-.131,1.234,.066,.016,gold,1);
  for(let i=-2;i<=2;i++)box(i*.082,-.139,1.156,.058,.066,.042,hot);
 });
 const cash=part('Drawer',[1.37,-.625,1.032],()=>{
  box(0,.163,0,.529,.322,.086,nav);box(0,0,0,.561,.048,.111,red);box(0,-.032,0,.141,.054,.035,hot);
  for(let j=-2;j<=2;j++)for(let d=0;d<3;d++)ring(j*.092,.147,.05+d*.014,.038,.008,0xffbf26,0,1);
 });
 const marquee=part('Offer',[1.135,.741,2.326],()=>{
  box(0,0,0,1.663,.129,.832,nav);
  for(let s of [-1,1])rod([.651*s,0,.393],[.651*s,0,1.234],.014,nav);
 });
 const ad=part('Exercise bike rental',[1.135,.741,2.326],()=>{
  for(let s of [-1,1]){
   box(0,-.08,s*.378,1.576,.017,.016,mint,0,1);
   box(s*.789,-.08,0,.015,.017,.76,mint,0,1);
   for(let i=-3;i<=3;i++)face(s*.721,-.099,.097*i,.017,.011,hot,8,1)
  }
  for(let [label,z,h,c] of [['EXERCISE',.223,.024,hot],['BIKE',.019,.027,hot],['RENTAL',-.212,.03,mint]])sign(label,0,-.095,z,h,c);
 });
 const lightning=part('Arcing contact',[0,0,0],()=>{
  for(let s of [-1,1]){
   let p=[0,0,0];
   for(let j=1;j<=8;j++){
    const next=[s*j*.07,0,.1*sin(j*2.53+s)+.03*j];
    rod(p,next,.015,0xb9ff49,5,.009,1);p=next;
   }
  }
 });
 return {bulbs,spokes,frames,frame,bike,cash,desk,ad,lightning};
}
