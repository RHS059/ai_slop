const {PI,sin,cos}=Math
const tau=PI*2
export function landmarks(T,k){
 const {part,box,quad,orb,cyl,rod,triangle,tint}=k
 const metal=0x325572,cream=0xffecd2,navy=0x0d304e,coral=0xf04230
 // Observation airship. A stitched, ribbed envelope, a keel, and two propeller pods.
 part('North Bay · airship',[22,57.8,40.9],()=>{
   const g=(a,u,m=1)=>{
     const p=(u+1)*.5,G=Math.sqrt(Math.max(0,1-u*u))*(1-.227*u)
     return [u*11.7,.0+m*3.21*G*cos(a),.17*u+m*3.077*G*sin(a)]
   }
   for(let i=0;i<40;i++){
    let a=tau*i/40,b=tau*(i+1)/40
    for(let j=0;j<36;j++){
     const u=-cos(j*PI/36),v=-cos((j+1)*PI/36)
     let c=j<3||j>32?coral:j===4||j===29?0xe49535:j===5||j>29?0x0d606d:i>=24&&i<=35?0x206084:i===23||i===36?coral:0xefe4c8
     quad(g(a,u),g(b,u),g(b,v),g(a,v),tint(c,i%2?.98:1.018))
     if(!(i%4))rod(g(a,u,1.001),g(a,v,1.001),.014,0x939290,5)
    }
   }
   for(let m of [-1,1]){
    const sq=part('North Bay · livery '+m,[0,0,0],()=>{
     k.type('SUN COAST',-.54,-3.21,-.44,6.155,1.04,cream,1,.061)
    },null,m>0?0:PI)
    for(let j=0;j<2;j++){
     const p=(x,h,w)=>[x,j?m*h:w,j?w:m*h]
     for(let t of [-1,1]){
       quad(p(6,1,t*.115),p(9.5,4.131,t*.115),p(11.527,4.37,t*.115),p(11.527,.156,t*.115),coral)
       quad(p(7.32,2.171,t*.131),p(8.21,2.97,t*.131),p(11.53,3.21,t*.131),p(11.54,2.538,t*.131),cream)
     }
     rod(p(6,1,0),p(9.5,4.131,0),.117,metal)
     rod(p(9.5,4.131,0),p(11.527,4.37,0),.146,metal)
    }
    orb(.6,m*1.11,-3.51,1.07,.346,.38,coral,0,0,.2,2)
    for(let t=0;t<3;t++){
      let a=t*tau/3+.21
      rod([1.69,m*1.11,-3.51],[1.69,m*1.11+.77*cos(a),-3.51+.77*sin(a)],.126,metal,7,.042)
    }
   }
   box(-2.618,0,-3.398,4.371,1.576,.94,cream)
   box(-2.618,0,-3.476,4.402,1.599,.541,navy)
   for(let j=-3;j<=3;j++)box(-2.618+.639*j,0,-3.471,.094,1.634,.573,0xffd78e)
   box(-2.618,0,-3.948,4.16,1.527,.174,0xc35332)
 },null,-.078)
 // Terraced park behind the station. The promenade on top runs along the foot of the new town.
 part('Station · ridge walk',[0,0,0],()=>{
   box(-24.6,26.134,5.124,94.44,9.26,.09,0x629a55,0,3)
   for(let i=-71;i<22;i+=2)box(i,27.412,5.185,1.995,2.051,.078,0xc2bba6,0,5)
   for(let m of [-1,1])box(-24.67,27.412+m*1.03,5.224,94.2,.111,.117,0xf1e3c8)
   for(let j=0;j<37;j++){
     let X=-70+j*2.455,H=1.73+.37*cos(j*14.37),Y=24.5+cos(j*3.57)
     if(X>16)continue
     cyl(X,Y,5.5,.132,2,.0+0x6c5235,6,.093)
     for(let n=0;n<3;n++)orb(X+.51*cos(n*2.13),Y+.4*sin(n*2.13),6.011+H*.48+(n===1?.47:0),.871,.866,1.013,j%2?0x50963b:0x25835d,3,0,0,0)
   }
   for(let j=0;j<10;j++){
     let x=60.786+j*3.131
     box(x+1.566,21.405,1.754,3.12,.36,6.68,0x918376,0,12)
     box(x+1.566,21.234,4.962,3.13,.623,.241,0xd1c6a1)
     orb(x,19.76,-1,5.78,6.678,3.17+1.73*sin(j),0x447b4e,3)
   }
 })
}
// From the plaza the nearer ridge hides the podiums. As the viewpoint leaves
// the plaza the remaining office floors are gradually revealed behind it.
export function revealCity(T,k){
 const sky=k.uni.horizon
 k.uni.expansion={value:1}
 const materials=new Map()
 for(let obj of k.root.children){
  if(!/^High City · Office /.test(obj.name))continue
  obj.traverse(mesh=>{
    if(!mesh.isMesh)return
    let m=mesh.material
    if(!materials.has(m)){
      const mat=new T.ShaderMaterial({uniforms:k.uni,side:T.DoubleSide,fragmentShader:m.fragmentShader,vertexShader:'uniform float expansion;\n'+m.vertexShader.replace('P=p.xyz;', 'p.z-=max(0.,p.z-9.67)*(1.-expansion); P=p.xyz;')})
      materials.set(m,mat)
    }
    mesh.material=materials.get(m)
  })
 }
 const focus=k.setFocus
 k.setFocus=(eye,aim)=>{
    focus(eye,aim)
    const d=Math.hypot(eye[0]*.89,eye[1]+5.5,Math.max(0,eye[2]-2)*2.2)
    let t=Math.min(1,Math.max(0,(d-16)/26));t=t*t*(3-2*t)
    k.uni.expansion.value=t
    k.uni.haze.value+=.004*(1.-t)
 }
}
