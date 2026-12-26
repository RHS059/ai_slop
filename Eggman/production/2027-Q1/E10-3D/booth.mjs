const ink=0x111327,deep=0x27365e,edge=0x53719a,steel=0x9caed0,pearl=0xffe8b5,gold=0xf39532,
      teal=0x4debd8,red=0xb41935,rose=0xff515a,sky=0x4baddd,indigo=0x272052;
export function booth(k){
 const {part,box,face,hoop,rod,cyl,curve,orb,rand,sign,ring,triangle}=k;
 const rim=part('Deck plates',[0,0,0],()=>{
  box(0,0,-.095,15,9,.132,ink);
  for(let i=-8;i<=8;i++){
   box(i*.52,-.3,-.02,.503,7,.038,i%2?0x26355b:0x253255);
   for(let y of [-1.4,1.2])box(i*.52,y,.001,.466,.026,.004,edge);
  }
  for(let s of [-1,1]){
   box(3.48*s,0,1.87,.2,7.2,3.75,deep);
   for(let j=0;j<8;j++)box(3.37*s,-2.5+.6*j,1.87,.2,.036,3.75,ink);
   for(let h of [.28,2.9])box(3.31*s,.25,h,.035,6.35,.035,s>0?teal:gold,0,1);
  }
  box(0,2.36,.67,7,.25,1.35,ink);
  for(let x of [-3,-2,-1,0,1,2,3]){
   box(x,2.21,.65,.98,.11,1.25,deep);
   for(let j=0;j<5;j++)box(x,2.15,.41+.073*j,.76,.056,.032,ink);
  }
  for(let h of [1.32,3.28]){
   box(0,2.35,h,7,.36,.13,edge);
   box(0,2.154,h+.07,7,.08,.044,sky,0,1);
   box(0,2.23,h-.09,7,.21,.071,ink);
  }
  for(let x of [-3,-1.71,0,1.71,3]){
   box(x,2.3,2.29,.13,.18,1.97,edge);
   box(x,2.18,2.29,.078,.07,1.97,ink);
   for(let z of [1.48,3.1])face(x,2.14,z,.04,.06,steel,8);
  }
  box(0,2.38,3.86,7,.2,1,deep);
  for(let s of [-1,1]){
   box(s*1.29,1.392,2.69,2.34,.181,.363,ink);
   for(let j=0;j<9;j++){
     const x=s*1.29+(j-4)*.25;
     face(x,1.281,2.69,.108,.081,edge,18);
     face(x,1.239,2.69,.087,.018,0x141735,16);
   }
  }
  box(0,0,4,12,7,.18,ink);
  for(let x of [-2.6,-1.3,1.3,2.6])box(x,0,3.882,.11,6,.038,pearl,0,1);
 });
 const stars=part('Passing stars',[0,5.4,0],()=>{
   for(let i=0;i<430;i++){
    const r=.003+rand()**3*.014,x=rand()*19-9.5,z=rand()*7-1.;
    face(x,rand()*1.6,z,r,.006,rand()>.62?pearl:0xa2e8ff,5,4);
   }
 });
 const glass=part('Divider',[0,0,0],()=>{
  for(let y of [-1.19,1.72]){
   box(0,y,1.64,.062,.076,3.28,ink);
   for(let s of [-1,1])box(.032*s,y-.017,1.64,.012,.026,3.25,sky,0,1);
   box(0,y-.045,1.68,.019,.012,3.15,0x85dafa,0,1);
   for(let z of [.19,.39,2.88,3.1])box(0,y,z,.09,.12,.082,gold);
  }
  for(let z of [.06,3.29])box(0,.26,z,.14,3.07,.088,edge);
  for(let s of [-1,1]){
   box(s*.014,.23,.56,.026,2.81,1,deep);
   for(let y of [-.93,.32,1.18])box(s*.05,y,.56,.038,.07,.98,edge);
  }
  box(0,.23,1.05,.126,2.91,.042,teal,0,1);
 });
 // A glass pane with three glancing highlights. Keep the center transparent.
 const glassPanel=new k.T.Mesh(new k.T.PlaneGeometry(2.84,2.14),new k.T.ShaderMaterial({
   transparent:true,depthWrite:false,side:k.T.DoubleSide,
   vertexShader:'varying vec2 st;varying vec3 point;void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:'varying vec2 st;varying vec3 point;void main(){float h=st.x-.40*st.y-.07*normalize(cameraPosition-point).y;float shine=step(abs(h-.49),.023)+step(abs(h-.553),.008)+step(abs(h+.219),.043);float edge=pow(abs(st.x-.5)*2.,8.);gl_FragColor=vec4(.58,.92,1.,.049+.18*shine+.14*edge);}'
 }));glassPanel.position.set(0,.25,2.148);glassPanel.rotation.set(Math.PI/2,Math.PI/2,0,'ZXY');glassPanel.rotation.z=Math.PI/2;glassPanel.rotation.y=0;
 glass.add(glassPanel);
 // Telephone exchanges blink in columns. Both banks lose power to the relay rhythm.
 const lamps=[];
 for(let s of [-1,1]){
  part(s<0?'West exchange':'East exchange',[s*1.29,1.418,0],()=>{
   box(0,0,.72,2.37,.38,1.44,deep);
   box(0,0,1.54,2.43,.48,.17,steel);
   box(0,0,1.598,2.305,.55,.083,ink);
   for(let j=0;j<9;j++){
     let x=(j-4)*.25;
     box(x,-.191,.777,.232,.072,1.08,ink);
     for(let i=0;i<4;i++){
       const z=.414+.247*i;
       face(x,-.25,z,.079,.058,edge,16);face(x,-.279,z,.063,.025,0x181e39,16);
     }
     box(x,-.308,1.547,.199,.046,.058,0x232844);
     lamps.push(part('Line '+s+'/'+j,[x,-.306,0],()=>{
       face(0,.11,2.69,.086,.027,[rose,teal,pearl,teal][j%4],20,1);
       for(let i=0;i<4;i++)face(0,0,.414+.247*i,.058,.035,[rose,teal,pearl,teal][(i+j)%4],16,1);
       box(0,-.036,1.54,.173,.028,.031,pearl,0,1);
     }));
   }
   for(let j of [-1,1])box(j*1.161,-.228,.77,.045,.068,1.29,gold);
  });
 }
 const chair=part('Swivel chair',[-.83,.091,0],()=>{
   for(let i=0;i<5;i++){
    let a=6.283*i/5;
    rod([0,0,.2],[.396*Math.cos(a),.396*Math.sin(a),.118],.046,edge,8);
    orb(.396*Math.cos(a),.396*Math.sin(a),.076,.076,.065,.074,ink);
   }
   cyl(0,0,.405,.066,.48,steel);cyl(0,0,.284,.093,.204,ink);
   cyl(0,0,.668,.387,.138,red,32);ring(0,0,.672,.382,.017,gold);
   box(0,.35,1.07,.164,.093,.77,edge);
   box(0,.387,1.21,.713,.134,.574,red);
   box(0,.407,1.496,.705,.133,.023,gold);
 });
 return {rim,stars,glass,lamps,chair};
}
