const {sin,cos,PI}=Math;
export function ocean(k,T){
 const {part,box,orb,rod,face,hoop,cyl,curve,rand,triangle}=k;
 const reef=part('Twilight reef',[0,0,0],()=>{
   box(0,3,-2.39,39,31,1.24,0x144467);
   for(let i=0;i<48;i++){
    const x=(rand()-.5)*22,y=rand()*8+3;
    const z=-1.6+rand()*1.55+.6*cos(x*3.4);
    orb(x,y,z-1.8,1.9,2.1,2.2,0x163959,5,0,0,0);
    for(let j=-2;j<=2;j++){
      const a=.36*j,h=.73+rand()*2.7;
      curve([[x,y,z],[x+.18+a*.22,y-.16,z+.23*h],[x-.1+a*.55,y,z+.72*h],[x+a,y-.13,z+h]],.092,j%2?0x078a83:0x116969,5,.008);
    }
   }
   for(let i=0;i<22;i++){
    const x=rand()*9-4.5,y=2.1+rand()*2.83,z=rand()*.5-.56;
    for(let s=-1;s<=1;s+=2){
     const col=i%2?0xea6971:0xd89a49;
     const h=rand()*.89+.51;
     curve([[x,y,z],[x+s*.14,y,z+h*.56],[x+s*.19,y,z+h]],.055,col,5,.028);
     for(let j=0;j<3;j++){
       const b=z+h*(.2+j*.17);
       curve([[x+s*.087,y,b],[x+s*(.32+j*.11),y,b+.1],[x+s*(.32+j*.11),y,b+.25]],.03,col,4,.02);
     }
    }
   }
 });
 const fish=[];
 for(let i=0;i<17;i++){
   fish.push(part('Lanternfish '+i,[0,0,0],()=>{
    const a=i%3?0xffad0a:0x32efad;
    orb(0,0,0,.151,.056,.067,a,0,0,0,0);orb(-.03,0,.013,.023,.059,.065,0x17385a);
    triangle([-.093,0,0],[-.216,0,.079],[-.216,0,-.073],a);
    orb(.08,-.046,.016,.027,.014,.024,0x0a1b2a);orb(.083,-.058,.022,.007,.008,.007,0xedffe5,1);
   }));
 }
 const veil=part('Bubbles',[0,0,0],()=>{});
 const sphere=new T.SphereGeometry(1,12,8);
 const bubble=new T.ShaderMaterial({
 vertexShader:`varying vec3 n,v;void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 n,v;void main(){vec3 N=normalize(n);float f=pow(1.-max(0.,dot(N,normalize(v))),2.);float spot=smoothstep(.909,.964,dot(N,vec3(-.51,.49,.71)));gl_FragColor=vec4(mix(vec3(.28,.91,1.),vec3(.98,1.,1.),spot),.036+.79*f+.93*spot);}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(let i=0;i<94;i++){
   let b=new T.Mesh(sphere,bubble);veil.add(b);b.userData=[rand(),rand(),rand(),rand()];
 }
 const boat=part('Bathyscaphe',[0,0,1.36],()=>{
   const navy=0x172c40,yellow=0xffaa20,red=0xd5352d,black=0x101a32;
   orb(.18,0,0,1.86,.9,.92,yellow,0,0,.24,3);
   orb(.18,0,-.179,1.824,.851,.844,navy,0,0,.22,3);
   orb(-.71,-.249,0,.906,.733,.78,red,0,0,.21,2);
   for(let i=0;i<5;i++){
    const x=-1.1+.401*i,y=-.989+(x+.72)**2*.19;
    face(x,y,.09,.19,.055,navy,24);hoop(x,y-.04,.09,.166,.027,0xffcf5c);face(x,y-.054,.09,.139,.01,0x5febe0,20,8);
   }
   orb(-1.55,-.23,.086,.388,.538,.53,navy);
   face(-1.55,-.64,.10,.226,.063,0xfcd333,24);face(-1.55,-.68,.1,.18,.025,0xffffcc,24,1);
   for(let i=0;i<14;i++)face(.86+i*.054,-.796+i*.017,.051,.012,.059,black,6);
   for(let i=0;i<3;i++)box(1.04+i*.154,-.695+i*.064,.104,.057,.075,.355,navy,[0,.28,0]);
   cyl(0,0,.945,.367,.441,red);cyl(0,0,1.205,.386,.082,navy);cyl(-.03,.02,1.412,.087,.43,0xffcc36);rod([.058,.02,1.58],[-.354,.02,1.58],.096,0xffcc36);rod([-.323,.02,1.58],[-.395,.02,1.58],.12,navy);
   triangle([.965,-.16,.32],[1.92,-.16,.29],[2.2,-.16,1.03],red);
   triangle([.965,-.16,-.32],[1.92,-.16,-.29],[2.2,-.16,-1.03],red);
   rod([1.84,0,0],[2.283,0,0],.152,navy);
   for(const side of [-1,1]){
     orb(-.41*side,-.759,-.382,.56,.14,.109,0x611d17,0,[0,-side*.13,0]);
     orb(-.235*side,-.851,-.29,.235,.074,.136,navy);orb(-.235*side,-.921,-.29,.146,.034,.09,0x55ebff,1);
   }
   orb(0,-.943,-.45,.159,.14,.101,red);
 });
 const blades=part('Propeller',[2.237,0,0],()=>{
   for(let s of [-1,1])orb(0,0,.33*s,.066,.164,.348,0xfaa32a,0,[.25,0,0]);
 });
 boat.add(blades);
 return (t,wide)=>{
   reef.visible=true;boat.visible=wide;
   boat.rotation.set(.06*cos(t*2),.04*sin(2*t),.20+.16*sin(t*1.5));boat.position.z=1.57+.17*sin(2.36*t);blades.rotation.x=t*13.;
   for(const [i,b]of veil.children.entries()){
     const [u,v,w,e]=b.userData;
     const z=-.3+((t*(.73+e*.87)+v*4.76)%4.76);
     const x=(u-.5)*(wide?6.3:2.47)+.081*sin(z*4.+t+v*8.);
     const y=wide?w*4.96-3.77:.043+w*1.27;
     b.position.set(x,y,z);const d=(wide?.079:.036)*(.13+e**3*1.4);
     b.scale.set(d,d,d*(.89+.083*sin(13*t+i)));
   }
   for(const [i,obj]of fish.entries()){
     const h=i%3===0?-1:1;
     const x=(((t*.73+i*.44+(i%3)*.89)%9)-4.5)*h;
     obj.position.set(x,1.21+(i%6)*.35,(i%3)*1.21+.44+.21*sin(i*6.74+t*2.68));
     obj.scale.x=h;obj.rotation.z=.19*sin(i+t*5.71);
   }
 };
}
