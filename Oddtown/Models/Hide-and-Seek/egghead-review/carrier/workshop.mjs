// Starboard mechanical works at the landing deck datum. +X leads out from the hangar.
// One static stand-in for the production pilot. Rebuild from the supplied pilot using make-cradle.py.
function pilot(T,k,b,at){
 const n=new DataView(b).getUint32(0,true)
 const xyz=Float32Array.from(new Int16Array(b,4,3*n),v=>v*.0001)
 const colors=new Uint8Array(b,4+n*9,n),rgb=new Uint8Array(n*3),fx=new Float32Array(n*2)
 const palette=[0x142033,0xff5210,0xffcb22,0x48efff,0x586278,0x343d53]
 for(let i=0;i<n;i++){
   const c=palette[colors[i]]
   rgb[3*i]=c>>16;rgb[3*i+1]=(c>>8)&255;rgb[3*i+2]=c&255
   fx[2*i]=colors[i]===3?1:0;fx[2*i+1]=colors[i]===1?.56:.24
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,4+6*n,3*n),3,true))
 geo.setAttribute('pigment',new T.BufferAttribute(rgb,3,true))
 geo.setAttribute('fx',new T.BufferAttribute(fx,2))
 geo.setIndex(new T.BufferAttribute(new Uint16Array(b,4+10*n),1))
 const m=new T.Mesh(geo,k.props['Works • floor'].children[0].material)
 m.name='P1 • service cradle';m.position.set(...at);m.layers.enable(2);k.root.add(m);k.props[m.name]=m
}
export function workshop(T,k,assets){
 const {part,box,quad,rod,cyl,ring,face,orb,hoop,arc,curve,tint}=k
 const pi=Math.PI,tau=pi*2,{cos,sin}=Math,side=[-1,1]
 const ink=0x0a1122,blue=0x27344c,graph=0x19233a,steel=0x505e76,slate=0x77859e,iron=0xa3b1c5,
 white=0xece9d7,cream=0xffefcf,gold=0xffae13,lemon=0xffce28,red=0xe52130,darkRed=0x821a2a,
 ice=0x45ebff,mint=0x53ffc6,orange=0xff6d12,bronze=0xb66c2f,teal=0x0f846d
 function type(t,x,y,z,w,h,c=white,f=1){
  if(k.type)k.type(t,x,y,z,w,h,c,f)
  else k.sign(t.replace(/[^A-Z127 ]/g,' '),x,y,z,Math.min(w/(6*t.length),h/7),c,f)
 }
 function rivet(x,y,z,r=.035,c=iron){face(x,y,z,r,.036,c,6)}
 function beam(a,b,r,c,f=0){rod(a,b,r,c,8,r,f,.34)}
 function taper(x,y,z,r,h,c,R=r,f=0,n=24){cyl(x,y,z,r,h,c,n,R,f,.41)}
 function edge(x,y,z,w,d,h,c,bevel=.1,f=0){
  const b=Math.min(bevel,w*.4,h*.4),poly=[[-w/2+b,-h/2],[w/2-b,-h/2],[w/2,-h/2+b],[w/2,h/2-b],[w/2-b,h/2],[-w/2+b,h/2],[-w/2,h/2-b],[-w/2,-h/2+b]]
  for(let i=0;i<8;i++){
   let a=poly[i],b=poly[(i+1)%8]
   const v=(p,s)=>[x+p[0],y+d*s*.5,z+p[1]]
   quad(v(a,-1),v(a,1),v(b,1),v(b,-1),c,f)
   for(const s of side)k.triangle([x,y+s*d*.5,z],v(a,s),v(b,s),c,f)
  }
 }
 function stripe(x,y,z,w,h,n,paint=gold){
  box(x,y,z,w,.045,h,ink)
  let step=w/n
  for(let i=0;i<n;i++){
   const a=x+(i-n/2)*step,b=y-.025
   quad([a,b,z-h/2],[a+step*.53,b,z-h/2],[a+step,b,z+h/2],[a+step*.47,b,z+h/2],paint)
  }
 }
 function oval(x,y,z,w,d,c=ink){taper(x,y,z,w,.008,c,w,0,32)}
 function disc(x,y,z,r,c){oval(x,y,z,r,r,c)}
 function badge(x,y,z,r,c){
  for(const [d,a,q] of [[0,1,ink],[-.033,.95,iron],[-.066,.86,c],[-.09,.75,graph],[-.115,.51,steel],[-.141,.407,ink],[-.168,.26,slate]]){
   face(x,y+d,z,r*a,.055,q,24,0,.37)
  }
  for(let j=0;j<8;j++)rivet(x+r*.64*cos(j*tau/8),y-.124,z+r*.64*sin(j*tau/8),r*.061)
 }
 function trestles(x,y,z,w,h,d,c){
  for(const s of side)box(x,y,z+s*h*.5,w,d,.073,c)
  box(x,y,z,w,d*.27,h,steel)
 }
 function piston(a,b,r){
   const pt=t=>a.map((v,j)=>v*(1-t)+b[j]*t)
   for(const [u,v,m,c] of [[0,1,.52,iron],[0,.56,1,graph],[0,.12,1.24,steel],[.41,.47,1.08,bronze],[.47,.58,1.17,slate],[.88,.97,.92,ink],[.95,1,.99,red]])beam(pt(u),pt(v),r*m,c)
 }
 // The aisle markings carry across the uninterrupted walk from the E03 passage.
 part('Works • floor',[10.5,.6,0],()=>{
  box(0,0,-.126,13,12.8,.19,ink)
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
   let x=i*1.18,y=j*1.16
   box(x,y,-.028,1.168,1.148,.055,tint(j===0?0x707f90:0x454f65,.92+.013*((17*i+23*j+432)%12)))
   for(let s of side)for(let u of side)box(x+.505*s,y+.501*u,.001,.046,.046,.005,graph)
  }
  for(let s of side){
   let y=-.28+1.09*s
   box(0,y,.003,13,.234,.009,ink)
   for(let t of side)box(0,y+t*.106,.009,13,.018,.005,iron)
   for(let i=0;i<12;i++){
    box(-5.96+i*1.08,y,.009,.929,.061,.008,i%3===0?ice:lemon,0,i%3===0?1:0)
    box(-5.45+i*1.08,y,.012,.031,.112,.012,iron)
   }
   for(let x of [-4.44,-4.09,2.54,2.89])box(x,-.28+s*.166,.004,.093,.426,.009,white,s*.634)
  }
  for(let x of [-4.77,4.77])for(let s of side){
   box(x,3,.003,.37,5.7,.01,ink)
   for(let i=0;i<34;i++)box(x,.215+i*.17,.009,.313,.08,.008,slate)
  }
 })
 part('Works • envelope',[10.5,.6,0],()=>{
  box(0,0,5.884,13,12.8,.232,graph)
  for(let s of side)box(0,s*6.31,2.85,13,.178,5.81,blue)
  box(6.4,0,2.88,.19,12.48,5.82,blue)
  for(let s of side){
   const start=s<0?-6.38:1.09,end=s<0?-1.65:6.38
   box(-6.399,(start+end)*.5,2.9,.198,end-start,5.85,blue)
   for(let h of [.25,4.8])box(0,6.189*s,h,12.88,.152,.37,steel)
   for(let x of [-5.76,-4.4,-3,-1.52,0,1.52,3,4.4,5.76]){
    box(x,6.183*s,2.67,1.314,.09,4.189,graph)
    for(let z of [1.428,3.86])box(x,6.091*s,z,1.22,.18,1.423,steel)
   }
  }
  box(-6.399,-.28,4.367,.198,2.74,2.932,blue)
  for(let s of side)for(let i=0;i<5;i++){
   const z=4.65+.16*i
   beam([s*6.11,-6.21,z],[s*6.11,6.21,z],.07,[red,iron,ink,bronze,orange][i])
  }
  for(let y of [-5.477,-2.76,-1.994,2.36,5.23]){
   trestles(0,y,5.388,12.65,.462,.334,slate)
   for(let s of side){
    box(5.686*s,y,4.816,.36,.3,1.731,steel,[0,-s*.864,0])
    box(6.155*s,y,2.702,.398,.36,5.404,graph)
    for(let h of [.428,2.754,4.237])box(6.155*s,y,h,.446,.441,.289,gold)
    for(let u of side)box(6.029*s,y+u*.19,1.596,.116,.052,1.402,ice,0,1)
    for(let j=0;j<9;j++)box(s*(.42+j*.593),y-.071,5.391,.079,.086,.58,iron,[0,j%2?-.703:.703,0])
    box(3*s,y,5.279,2.9,.451,.248,graph)
    box(3*s,y,5.112,2.783,.38,.094,ink)
    for(let u of side)box(3*s,y+u*.091,5.038,2.673,.106,.066,cream,0,1)
   }
  }
  for(let s of side)for(let x of [1.075,4.756])box(s*x,0,5.639,.236,12.44,.243,steel)
 })
 // Chamfered entry and two-color service air lock.
 part('Works • threshold',[4.28,.32,0],()=>{
  for(let s of side){
   box(1.5*s,0,1.476,.259,.54,2.947,ink)
   box(1.39*s,0,1.456,.088,.55,2.91,orange)
   box(1.35*s,0,1.438,.046,.562,2.873,cream,0,1)
   box(1.64*s,0,1.456,.164,.55,2.91,steel)
   for(let z of [.315,1.455,2.52])edge(s*1.553,0,z,.333,.619,.55,darkRed,.044)
   box(s*1.568,-.313,1.473,.266,.041,.406,ink)
   for(let u of [-1,0,1])box(1.57*s,-.338,1.473+.093*u,.196,.022,.039,mint,0,1)
  }
  box(0,0,3.061,3.424,.538,.315,graph)
  box(0,0,2.91,2.69,.559,.042,cream,0,1)
  edge(0,0,3.569,3.404,.561,.697,gold)
  edge(0,-.29,3.569,3.21,.052,.53,graph)
  type('HANGAR',0,-.329,3.552,1.7,.286)
  for(let s of side)for(let y of [-.061,.071])box(s*1.263+y,-.33,3.57,.072,.039,.244,lemon,[0,-s*.523,0],1)
  box(0,0,.011,2.72,.538,.022,steel)
  for(let i=-7;i<=7;i++)box(i*.171,0,.023,.089,.44,.013,i%3===0?gold:ink,.23)
 },null,pi/2)
 // A pair of heavy six-axis arms. All tools have independent spindles, flex and hydraulic return lines.
 function arm(s){
  part('Works • manipulator '+s,[10.55+s*2.713,4.15,0],()=>{
   for(let [z,r,h,c,R] of [[.022,.955,.038,graph],[.085,.821,.112,ink],[.21,.764,.163,steel,.71],[.329,.684,.083,ink],[.429,.673,.128,orange],[.524,.656,.071,graph],[.581,.651,.051,ice],[.665,.624,.115,steel,.503],[.876,.511,.311,gold,.418]])taper(0,0,z,r,h,c,R,c===ice?1:0)
   for(let j=0;j<12;j++){
    let a=j*tau/12
    taper(.719*cos(a),.719*sin(a),.217,.059,.204,slate,.059,0,6)
    box(.674*cos(a),.674*sin(a),.432,.016,.145,.113,ink,a)
   }
   const joint=(x,z,r)=>{
    face(x,0,z,r,r*1.65,ink,24)
    face(x,.41*r,z,r*.87,1.15*r,steel,24)
    face(x,1.04*r,z,r*.53,.29*r,orange,24)
    badge(x,-r*.826,z,r,gold)
   }
   function link(x1,z1,x2,z2,r){
    const w=Math.hypot(x2-x1,z2-z1),angle=Math.atan2(x2-x1,z2-z1)
    const b=(dx,y,dz,w1,d,h,c,f=0)=>box((x1+x2)*.5+cos(angle)*dx+sin(angle)*dz,y,(z1+z2)*.5+cos(angle)*dz-sin(angle)*dx,w1,d,h,c,[0,angle,0],f)
    b(0,0,0,1.57*r,r*1.42,w,graph)
    for(let j of side){
     b(j*.65*r,0,0,.28*r,1.52*r,w*.87,orange)
     b(0,j*.675*r,0,1.39*r,.239*r,w*.84,gold)
     b(0,j*.817*r,0,.956*r,.055*r,w*.627,ink)
     b(.292*r,j*.853*r,.035,.164*r,.041*r,w*.492,ice,1)
     for(let i=-1;i<=1;i++)b(-.146*r,j*.863*r,i*r*.345,.45*r,.112*r,.151*r,steel)
    }
   }
   let ax=s*.39,bx=-s*(s<0?.855:1.216),az=s<0?3.29:3.579,bz=s<0?2.934:3.249
   link(0,1.139,ax,az,.476);link(ax,az,bx,bz,.343)
   joint(0,1.139,.524);joint(ax,az,.418);joint(bx,bz,.305)
   piston([-.412*s,-.085,1.066],[ax-.313*s,-.085,az-.234],.094)
   piston([.434*s,.061,1.284],[ax+.358*s,.061,az-.154],.074)
   for(let j of [0,1]){
    let y=.096+j*.134
    curve([[0,.386,.565],[.921*s,y,1.38],[1.12*s,y,2.944],[.646*s,y,az+.47],[ax-.162*s,y,az+.473],[bx,y,bz+.354],[bx-.33*s,y,bz+.137],[bx,.322,bz-.073]],.063,j?red:ink,22)
   }
   const x=-s*1.32,z=s<0?2.37:2.586
   beam([bx,0,bz],[x,0,z],.212,steel)
   beam([bx,0,bz],[.36*x+.64*bx,0,.36*z+.64*bz],.255,orange)
   joint(x,z,.214)
   const dir=s<0?.296:.911
   let v=l=>[x-s*l*cos(dir),0,z-l*sin(dir)]
   for(let [l,r,a,c] of [[.12,.18,.27,ink],[.27,.143,.327,iron],[.327,.162,.392,red],[.392,.103,.513,ink],[.513,.068,.621,ice]])beam(v(l),v(a),r,c,c===ice?1:0)
   let e=v(.628)
   if(s<0)for(let j of side){
    let q=[x+.37,-j*.162,z-.098],u=[x+.554,-j*.142,z-.16]
    beam(v(.265),q,.052,steel);beam(q,u,.044,white);beam(u,[x+.63,-j*.09,z-.19],.042,ink)
   }
   k.fx.halo([10.55+s*2.713+e[0],4.15,e[2]],ice,.208,.17)
  })
 }
 for(let s of side)arm(s)
 part('Works • pilot hoist',[10.55,4.15,0],()=>{
  for(let [z,r,h,c,R] of [[.045,1.586,.085,graph],[.155,1.468,.135,slate,1.35],[.259,1.32,.071,ink],[.326,1.277,.058,ice],[.513,1.319,.299,graph],[.705,1.346,.097,gold],[.814,1.375,.116,steel,1.273],[.9,1.261,.062,graph],[.942,1.104,.024,blue]])taper(0,0,z,r,h,c,R,c===ice?1:0,44)
  for(let i=0;i<32;i++){
   let a=tau*i/32
   box(1.305*cos(a),1.305*sin(a),.512,.097,.17,.218,i%2===0?orange:steel,a)
   box(1.175*cos(a),1.175*sin(a),.933,.093,.042,.01,i%4===0?cream:iron,a)
  }
  for(let s of side){
   box(s*.316,-.058,.95,.551,.678,.021,ink)
   for(let u of side)box(s*.316+u*.262,-.058,1.002,.052,.55,.116,lemon)
   box(s*.86,.883,2.014,.178,.19,3.97,steel)
   box(s*.86,.762,2.368,.081,.069,3.02,ice,0,1)
   for(let j=0;j<7;j++)box(s*.856,.705,1.245+j*.423,.184,.068,.049,ink)
   curve([[s*.854,.91,3.921],[s*.74,1.06,3.62],[s*.35,.89,2.155],[s*.15,.48,1.963]],.058,s>0?orange:ink)
  }
  for(let r of [1.42,1.6,1.68])hoop(0,1.352,2.286,r,r===1.6?.088:.046,r===1.42?ice:slate,r===1.42?1:0,.34,48)
  face(0,1.42,2.286,1.65,.124,ink,48)
  for(let j=0;j<28;j++){
   let a=j*tau/28
   box(1.535*cos(a),1.258,2.286+1.535*sin(a),.114,.096,.171,j%7===0?ice:steel,[0,-a,0],j%7===0?1:0)
  }
  type('P1',0,1.302,3.382,.451,.253,ice)
  for(let s of side){
   if(s===1)for(let h of [4.268,4.843])box(0,1.857,h,11.686,.5,.162,graph)
   for(let v of [0,1]){
    const x=(v===0?4.534:2.5)*s
    box(x,1.925,2.284,.209,.51,4.242,ink)
    box(x,1.617,2.184,.087,.147,3.374,ice,0,1)
    for(let h of [.612,1.66,3.74])box(x,1.626,h,.315,.261,.192,red)
   }
  }
  edge(0,1.516,4.499,5.201,.317,.878,gold)
  edge(0,1.328,4.499,4.997,.092,.73,ink)
  type('ASSEMBLY',0,1.261,4.485,2.864,.431,cream)
  for(let s of side)for(let i=0;i<4;i++)box(s*(1.731+i*.149),1.261,4.477,.083,.051,.368,lemon,[0,-s*.39,0],1)
  for(let i=-2;i<=2;i++){
   box(i*.491,.164,4.983,.399,1.845,.158,graph)
   box(i*.491,.164,4.879,.171,1.654,.061,cream,0,1)
  }
  k.fx.halo([10.55,5.38,2.614],ice,1.882,.13)
 })
 pilot(T,k,assets['cradle.bin'],[10.55,4.15,.962])
 // Follow the original mouth plate with individual luminous grating segments.
 part('Works • P1 optics',[10.55,4.15,.962],()=>{
  const pt=(x,y,z)=>[x,-.556+.648*x*x+2.374*x**4+y,1.203+.241*x*x+z]
  for(let i=-9;i<9;i++){
   let a=i*.0464+.0028,b=(i+1)*.0464-.0028
   const q=(u,v,d,c)=>quad(pt(u,d,-.027),pt(v,d,-.027),pt(v,d,.027),pt(u,d,.027),c,1)
   q(a,b,0,ice)
   for(let z of [-.027,.027])quad(pt(a,.032,z),pt(a,0,z),pt(b,0,z),pt(b,.032,z),teal)
   for(let x of [a,b])quad(pt(x,.032,-.027),pt(x,0,-.027),pt(x,0,.027),pt(x,.032,.027),teal)
  }
  for(let s of side)orb(.19*s-.035,-.425,1.381,.019,.021,.022,white,1)
 })
 // Bold enamel rolling tool cabinet, perforated tool wall, and full-size drive components.
 part('Works • hand tools',[8.215,-4.79,0],()=>{
  edge(0,0,1.971,5.488,.298,3.658,graph,.278)
  edge(0,-.19,2.089,5.296,.106,3.267,red)
  edge(0,-.292,2.315,5.006,.136,2.184,ink)
  edge(0,-.375,2.315,4.866,.054,2.036,steel)
  for(let j=-7;j<=7;j++)for(let i=-18;i<=18;i++)box(i*.124,-.402,2.311+j*.126,.029,.016,.029,ink)
  edge(0,-.154,4.083,4.391,.36,.553,bronze)
  edge(0,-.345,4.083,4.289,.041,.461,graph)
  type('TOOL ROOM',0,-.38,4.083,1.93,.276)
  for(let s of side)stripe(s*1.556,-.376,4.083,.743,.177,4)
  for(let i=-1;i<=1;i++){
   let x=i*1.675
   box(x,-.612,.6,1.604,1.049,1.032,graph)
   for(let j=0;j<4;j++){
    box(x,-1.123,.264+j*.239,1.521,.146,.201,j===3?darkRed:red)
    box(x,-1.205,.282+j*.239,1.376,.049,.104,ink)
    box(x,-1.241,.309+j*.239,1.332,.08,.046,iron)
    for(let s of side)face(x+s*.725,-1.211,.263+j*.239,.027,.038,white,8)
   }
   for(let s of side)box(x+.654*s,-.78,.087,.135,.698,.173,ink)
  }
  box(0,-.717,1.17,5.291,1.289,.127,white)
  box(0,-1.354,1.139,5.34,.102,.113,slate)
  box(0,-.656,3.464,5.294,.952,.129,graph)
  box(0,-.924,3.371,4.976,.221,.069,cream,0,1)
  for(let i=0;i<5;i++){
   const x=1.975-i*.397,r=.187-i*.0137,z=2.89,lo=z-6.41*r
   hoop(x,-.485,z,r*.779,r*.188,iron,0,.69,18)
   face(x,-.422,z+.068,.042,.155,ink,8)
   box(x,-.482,(z+lo)*.5,.617*r,.074,z-lo-1.19*r,iron)
   box(x,-.524,(z+lo)*.5,.327*r,.02,z-lo-2.714*r,steel)
   for(let s of side)beam([x,-.485,lo+.66*r],[x+s*.67*r,-.485,lo+.24*r],r*.236,iron)
   for(let s of side)beam([x+s*.67*r,-.485,lo+.24*r],[x+s*.642*r,-.485,lo-.445*r],r*.23,iron)
  }
  for(let i=-1;i<=1;i++){
   let x=-1.58+i*.46
   for(let [z,r,l,c] of [[2.228,.035,1.04,iron],[2.736,.103,.44,ink],[2.808,.085,.194,red],[2.481,.142,.067,lemon],[1.721,.043,.076,steel]])taper(x,-.58,z,r,l,c,r,0,12)
  }
  box(-1.57,-.542,2.418,1.382,.277,.071,graph)
  badge(-.309,-.51,2.594,.363,orange)
  badge(-.667,-.51,1.969,.247,lemon)
  // A bench vise with machined jaws and a tommy bar.
  taper(.281,-.831,1.281,.327,.11,graph)
  taper(.281,-.831,1.39,.287,.107,red)
  edge(.281,-.831,1.57,.938,.421,.311,darkRed)
  for(let s of side){
   edge(.281+s*.318,-.83,1.726,.243,.477,.379,red,.054)
   box(.281+s*.282,-.831,1.908,.201,.525,.084,iron)
  }
  beam([.766,-.832,1.585],[1.131,-.832,1.585],.052,steel)
  beam([1.09,-.87,1.373],[1.09,-.783,1.789],.024,iron)
  for(let i=0;i<3;i++){
   const x=-1.274-i*.357,z=1.528-i*.067
   taper(x,-.891,z,.141,2*(z-1.231),[red,ice,lemon][i])
   taper(x,-.891,2*z-1.193,.121,.089,ink)
   taper(x,-.891,z,.147,.144,cream)
  }
 },null,pi)
 // Cartons and caged high capacity cells in the stores aisle.
 part('Works • stores',[14.158,-4.871,0],()=>{
  for(let u of side){
   box(u*2.201,-.517,2.287,.161,1.352,4.571,graph)
   box(u*2.201,-1.217,2.287,.124,.078,4.472,gold)
   for(let j=0;j<8;j++)box(u*2.201,-1.273,.585+j*.488,.063,.053,.179,ink)
  }
  for(let j=0;j<4;j++){
   const z=.17+j*1.381
   box(0,-.578,z,4.368,1.383,.161,steel)
   stripe(0,-1.296,z,4.251,.115,21)
   if(j===3)continue
   for(let i=0;i<3;i++){
    const x=(i-1)*1.388
    if(j===1){
     for(let u of side){
      let a=x+u*.324,y=-.672
      for(let [h,r,l,c] of [[.18,.28,.196,ink],[.635,.238,.76,teal],[.285,.263,.084,white],[.968,.267,.096,ice],[1.079,.258,.121,steel],[1.171,.149,.071,graph]])taper(a,y,z+h,r,l,c,r,c===ice?1:0,14)
      for(let n=0;n<6;n++)box(a+.242*cos(n*tau/6),y+.242*sin(n*tau/6),z+.621,.054,.072,.638,graph,n*tau/6)
     }
    }else{
     const c=[red,teal,bronze,steel][(i+j)%4]
     edge(x,-.662,z+.626,1.285,.984,1.03,c)
     edge(x,-1.175,z+.626,1.134,.076,.78,graph)
     edge(x,-1.217,z+.626,.974,.049,.638,c)
     for(let s of side){
      box(x+s*.422,-.679,z+.614,.109,1.223,1.072,ink)
      box(x+s*.422,-1.294,z+.942,.146,.048,.17,iron)
     }
     box(x,-1.256,z+.797,.455,.092,.111,ink)
     box(x,-1.258,z+.53,.393,.07,.2,white)
     for(let h=0;h<10;h++)box(x+(h-4.5)*.031,-1.303,z+.534,h%3?.012:.024,.027,.111,ink)
    }
   }
  }
  edge(0,-.847,4.772,3.152,.299,.596,ink)
  type('PARTS',0,-1.014,4.763,1.389,.31,lemon)
 },null,pi)
 // Vertical coil of pneumatic hose, returned to the tool-room wall.
 part('Works • air line',[4.741,-3.406,0],()=>{
  edge(0,0,2.762,2.224,.89,3.659,steel,.206)
  edge(0,-.467,2.762,2.037,.052,3.377,graph,.175)
  for(let j=0;j<6;j++){
   const z=1.41+j*.096
   box(0,-.535,z,1.543,.128,.044,slate)
  }
  badge(0,-.564,2.99,.379,red)
  for(let i=0;i<5;i++)hoop(0,-.764+i*.01,2.99,.422+i*.079,.039,i<4?orange:lemon,0,.24,28)
  curve([[.737,-.754,2.99],[.874,-.754,2.017],[.847,-.738,1.541],[.721,-.708,1.849],[.724,-.641,2.34]],.031,orange,20)
  for(let s of side)for(let h of [1.242,4.261])rivet(s*.824,-.518,h,.069)
  stripe(0,-.535,4.012,1.428,.162,8)
 },null,pi/2)
 // Opposite-end freight door with lift tracks, ratchet locks and safety fencing.
 part('Works • freight lift',[16.577,.32,0],()=>{
  edge(0,0,2.31,4.564,.356,4.647,graph,.497)
  edge(0,-.206,2.331,4.328,.176,4.438,bronze,.416)
  edge(0,-.317,2.331,4.072,.096,4.273,ink,.368)
  for(let i=0;i<15;i++){
   let z=.326+i*.264
   box(0,-.396,z,i===14||i===0?3.557:3.961,.134,.226,i<2||i>12?darkRed:steel)
   box(0,-.463,z+.095,3.517,.021,.017,slate)
  }
  edge(0,-.509,2.269,2.924,.148,1.117,darkRed)
  type('LIFT 02',0,-.61,2.269,2.158,.492,cream)
  for(let s of side){
   stripe(0,-.607,2.269+s*.706,3.784,.13,17)
   for(let h of [1.04,3.468])box(s*2.104,-.348,h,.086,.126,.814,lemon,0,1)
   for(let i=0;i<4;i++){
    let x=s*(3.072+i*.667)
    box(x,0,2.423,.615,.269,4.771,ink)
    box(x,-.191,2.413,.441,.197,4.368,blue)
    for(let j=0;j<8;j++)box(x,-.347,.734+j*.453,.485,.155,.17,j%4?iron:red)
   }
   for(let i=0;i<3;i++){
    let x=s*(2.049+i*.874)
    taper(x,-1.166,.069,.192,.138,graph)
    taper(x,-1.166,.546,.078,1.001,bronze)
    for(let j=0;j<3;j++)taper(x,-1.166,.388+j*.278,.086,.093,ink)
    taper(x,-1.166,1.085,.099,.137,lemon,.099,1)
    if(i>0)for(let h of [.571,1.02])beam([x,-1.166,h],[x-s*.874,-1.166,h],.035,gold)
   }
  }
 },null,-pi/2)
 return [
  {id:'works-line',name:'Assembly bay',eye:[6.138,-1.744,2.23],aim:[10.25,4.041,2.072],fov:52,portraitEye:[7.014,-2.436,2.746],portraitAim:[10.385,4.153,2.16],portraitFov:74,description:'A pair of articulated arms reaches over a raised service cradle. The center aisle stays clear for deliveries.'},
  {id:'works-pilot',name:'Service cradle',eye:[10.55,-1.284,2.142],aim:[10.55,4.142,2.304],fov:50,portraitEye:[10.41,1.364,1.877],portraitAim:[10.55,4.043,1.721],portraitFov:65,description:'The original P1 pilot stands between alignment marks while the inspection heads flank its casing.'},
  {id:'works-tools',name:'Tool room',eye:[10.734,1.571,1.78],aim:[8.205,-4.48,1.977],fov:47,portraitEye:[8.498,1.285,2.174],portraitAim:[8.308,-4.937,2.164],portraitFov:55,description:'A vise, five combination wrenches and a rack of drivers sit above the red drawer cabinets.'},
  {id:'works-cargo',name:'Parts and freight',eye:[9.061,1.497,1.608],aim:[14.671,-2.37,2.061],fov:53,portraitEye:[10.577,.831,1.596],portraitAim:[14.063,-3.94,2.126],portraitFov:63,description:'Freight lift 02 opens beside tall steel shelves of banded parts cases and caged power cells.'},
 ]
}
