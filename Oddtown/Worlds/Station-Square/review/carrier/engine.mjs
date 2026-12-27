// Port drive hall. Local +Y points down the thrust axis, -X toward the gallery.
export function engineering(T,k){
 const {part,box,cyl,rod,face,ring,hoop,quad,orb,tint,curve}=k
 const {PI,sin,cos,abs}=Math, tau=PI*2, both=[-1,1], off=2.92
 const black=0x071427,iron=0x152742,navy=0x22365a,steel=0x435c80,slate=0x587696,alloy=0x8aa8bf,silver=0xc5dcea,ivory=0xffe9c8
 const red=0xb71832,ruby=0x740e29,flame=0xfa3b2e,amber=0xff7623,gold=0xffb332,cream=0xfff4be,teal=0x117482,ice=0x38efff,mint=0x64ffcc,cyan=0x0792c6
 const pipe=(a,b,r,c,f=0,n=10)=>rod(a,b,r,c,n,r,f,.45)
 const link=(a,b,r,c)=>pipe(a,b,r,c,0,7)
 const eye=(x,y,z)=>[-4-y,.32+x,z]
 const glow=(x,y,z,c,r,str)=>k.fx.halo(eye(x,y,z),c,r,str)
 const label=k.type
 // Angle zero at the crown. Sweep around the rotor seen from the entry.
 function polar(r,a,y){return [r*sin(a),y,off+r*cos(a)]}
 function plate(r1,r2,a,b,y,d,c,fx=0,sweep=0,n=6){
   for(let i=0;i<n;i++){
     let u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n
     const pos=(r,t,o=0)=>polar(r,t+(r===r2?sweep:0),y+o)
     const A=pos(r1,u),B=pos(r2,u),C=pos(r2,v),D=pos(r1,v),E=pos(r1,u,d),F=pos(r2,u,d),G=pos(r2,v,d),H=pos(r1,v,d)
     quad(A,B,C,D,c,fx);quad(E,F,G,H,c,fx)
     quad(A,D,H,E,c);quad(B,F,G,C,c)
     if(!i)quad(A,B,F,E,c)
     if(i===n-1)quad(D,C,G,H,c)
   }
 }
 function disc(y,z,r,depth,c,fx=0,n=64){face(0,y,z,r,depth,c,n,fx,.58)}
 function bolt(x,y,z,r=.036,c=silver){face(x,y,z,r,.034,c,6,0,.63)}
 function screwset(x,y,z,w,h){for(const s of both)for(const q of both)bolt(x+s*w,y,z+h*q,.024,alloy)}
 function rail(x1,y1,z1,x2,y2,z2,n,side=true){
   for(let j=0;j<=n;j++){
     let a=j/n,x=x1+(x2-x1)*a,y=y1+(y2-y1)*a,z=z1+(z2-z1)*a
     box(x,y,z+.526,.079,.085,1.046,steel)
     box(x,y,z+.11,.132,.158,.21,black);box(x,y,z+.19,.143,.165,.051,gold)
     box(x,y,z+.96,.103,.118,.11,amber)
   }
   for(const h of [.47,1.015])pipe([x1,y1,z1+h],[x2,y2,z2+h],h<.8?.028:.046,h<.8?alloy:gold)
   if(side)pipe([x1,y1,z1+.09],[x2,y2,z2+.09],.052,amber)
 }
 function panel(x,y,z,w,h,c,d=.25,t=.12,fx=0){
   // Folded panel with a closed chamfered perimeter.
   const r=Math.min(t,w*.44,h*.44)
   const v=[[-w/2+r,-h/2],[w/2-r,-h/2],[w/2,-h/2+r],[w/2,h/2-r],[w/2-r,h/2],[-w/2+r,h/2],[-w/2,h/2-r],[-w/2,-h/2+r]]
   const pt=(i,s)=>[x+v[i%8][0],y+s*d/2,z+v[i%8][1]]
   for(let i=0;i<8;i++){
     quad(pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1),c)
     for(const s of both)k.triangle([x,y+s*d/2,z],pt(i,s),pt(i+1,s),c,fx)
   }
 }
 function deck(){
   box(.28,6.5,.004,12.8,13,.008,black)
   for(let i=0;i<12;i++)for(let j=0;j<12;j++){
     const x=-6.12+(i+.5)*12.8/12,y=(j+.5)*13/12
     box(x,y,.006,1.05,1.067,.011,tint(x>3.43?0x407077:steel,.93+.08*((i*7+j*5)%13)/12),0,0,.31)
     for(const m of both)cyl(x+.448*m,y+.447*m,.012,.023,.005,iron,6)
   }
   for(const s of both){
     box(s*1.27,5.24,.009,.33,10.46,.017,black)
     for(const q of both)box(s*1.27+q*.156,5.24,.021,.016,10.45,.021,alloy)
     for(let j=0;j<107;j++)box(s*1.27,j*.097+.067,.019,.246,.051,.014,j%20===0?ice:navy,0,j%20?0:1)
     box(s*.96,5.26,.012,.048,10.45,.015,gold)
     for(let i=0;i<11;i++)box(s*.855,i+.53,.014,.08,.288,.014,ivory)
     for(let j=0;j<4;j++)box(s*.213,1.08+j*.175,.011,.475,.062,.016,gold,-s*.422)
     for(let j=0;j<3;j++)box(s*.213,6.72+j*.175,.011,.475,.062,.016,ivory,-s*.422)
   }
   // Shell and transverse frames. The inboard bulkhead stays open at the E03 sill.
   box(.28,6.5,5.94,12.8,13,.12,navy)
   box(.28,12.91,2.96,12.8,.18,5.92,iron)
   for(const x of [-6.033,6.585])box(x,6.5,2.961,.17,13,5.922,navy)
   for(const [x,w] of [[-3.745,4.75],[4.025,5.31]])box(x,.108,2.94,w,.216,5.88,navy)
   box(0,.108,4.405,2.74,.216,2.95,steel)
   for(const [y,d] of [[1.17,2.34],[9.03,7.94]])box(3.42,y,2.95,.15,d,5.9,iron)
   box(3.42,3.7,4.438,.15,2.72,2.994,navy)
   for(let j=0;j<6;j++){
    const y=.96+j*1.99
    box(-1.22,y,5.779,9.149,.189,.2,iron)
    box(-1.22,y,5.646,8.79,.202,.063,steel)
    for(const s of both){
     box(s*1.29,y,5.538,1.722,.232,.13,navy)
     box(s*1.29,y,5.464,1.616,.164,.046,cream,0,1)
    }
    for(const x of [-5.816,3.192]){
     if(x>0&&(j===1||j===2))continue
     const m=x>0?-1:1
     box(x,y,2.964,.267,.278,5.926,steel)
     box(x+.155*m,y,1.486,.102,.199,2.483,iron)
     box(x+.126*m,y,3.067,.157,.24,.411,red)
     box(x+.166*m,y,4.266,.125,.218,1.656,iron)
     box(x+.234*m,y,4.228,.045,.107,1.259,ice,0,1)
     box(x+.436*m,y,5.27,.252,.296,1.277,alloy,[0,m*.754,0])
     box(x+.517*m,y,5.16,.125,.256,1.202,iron,[0,m*.754,0])
    }
   }
   for(const x of [-4.5,-3.8,-3.32,-.18,.18,2.214,2.555]){
    const r=x<-3.9?.24:abs(x)<.6?.086:.158
    pipe([x,.22,5.41],[x,12.86,5.41],r,x===-4.5?red:x===2.214?amber:steel)
    for(let j=0;j<7;j++)pipe([x,.9+j*1.84,5.41],[x,1.033+j*1.84,5.41],r+.044,iron)
   }
 }
 function portal(caption,outer=false){
   for(const s of both){
     for(let j=0;j<3;j++){
      const w=1.61-j*.098,z=3.168-j*.098,col=[steel,black,outer?gold:mint][j]
      const end=.26
      box(w*s,0,(z-end)*.5+.002,.103,.341,.001+z-end,col,0,j===2?1:0)
      box((w-end*.5)*s,0,z-end*.5,.103,.341,end*1.414,col,[0,-s*PI/4,0],j===2?1:0)
      box((w-end)*s*.5,0,z,w-end,.341,.103,col,0,j===2?1:0)
     }
     panel(1.626*s,-.166,1.053,.423,1.734,outer?red:teal,.16)
     panel(1.626*s,-.266,1.416,.312,.531,black,.085,.073)
     for(let j=0;j<3;j++)box(1.626*s,-.32,1.556-.127*j,.203,.041,.056,j===0?mint:steel,0,1)
     for(let j=0;j<4;j++)box(1.626*s,-.255,.471+j*.134,.296,.03,.068,black)
     for(let j=0;j<3;j++)box(s*1.502,-.193,2.153+j*.149,.247,.068,.061,gold,[0,s*.424,0])
   }
   panel(0,-.035,3.501,2.97,.675,outer?red:teal,.314,.158)
   panel(0,-.211,3.501,2.803,.524,iron,.063,.121)
   label(caption,0,-.251,3.491,2.255,.311,cream)
   for(const s of both)bolt(1.293*s,-.25,3.496,.045,gold)
   box(0,0,.017,2.757,.315,.018,black)
   for(let i=-8;i<=8;i++)box(i*.155,0,.034,.073,.231,.017,gold,.39)
 }
 function turbine(){
   // Depth-staggered swept blades with individually plated trailing edges.
   disc(12.47,off,2.85,.616,black);disc(12.089,off,2.41,.21,iron)
   disc(11.945,off,2.147,.174,cyan,1);disc(11.819,off,1.886,.137,ice,1)
   for(let i=0;i<32;i++){
     const a=i*tau/32,r1=.86,r2=1.931
     
     const path=(t,s,v=0)=>polar(r1+(r2-r1)*t,a+.61*t-.26*t*t+.164*s,11.216+.15*t+.257*s+v)
     for(let j=0;j<6;j++){
       const u=j/6,v=(j+1)/6
       for(const shift of [0,.047])quad(path(u,0,shift),path(v,0,shift),path(v,1,shift),path(u,1,shift),j>4?steel:tint(0x669cc0,.66+.08*j))
       for(const e of [0,1])quad(path(u,e),path(v,e),path(v,e,.047),path(u,e,.047),e?steel:silver)
       if(j>2)quad(path(u,.041,-.005),path(v,.041,-.005),path(v,.099,-.005),path(u,.099,-.005),ice,1)
     }
     for(const e of [0,1])quad(path(e,0),path(e,1),path(e,1,.047),path(e,0,.047),iron)
   }
   // Concentric machined rings and segmented armor.
   for(const [r,y,w,c,f] of [[2.674,11.736,.23,ruby],[2.48,11.38,.127,black],[2.468,11.253,.047,alloy],[2.172,11.28,.119,black],[2.136,11.14,.068,gold],[1.999,11.317,.13,teal],[1.918,11.24,.066,ice,1],[1.797,11.291,.031,cream,1],[1.034,11.161,.089,black],[.971,11.044,.056,ice,1]])hoop(0,y,off,r,w,c,f||0,.5,68)
   for(let i=0;i<16;i++){
     const a=i*tau/16,b=(i+1)*tau/16,m=(a+b)*.5
     plate(2.243,2.667,a+.012,b-.012,11.331,.803,i%4===0?steel:red)
     plate(2.512,2.781,a+.046,b-.046,11.196,.291,i%4===0?alloy:flame)
     plate(2.57,2.663,a+.11,b-.11,11.165,.048,i%2?gold:cream,1)
     plate(2.211,2.381,a+.029,b-.029,11.164,.243,navy)
     for(const t of [a+.065,b-.065])bolt(...polar(2.292,t,11.133),.041)
     for(let j=0;j<5;j++)box(...polar(2.04,a+.041+.078*j,11.123),.052,.102,.146,j===2?cream:alloy,[0,a+.041+.078*j,0],j===2?1:0)
   }
   disc(11.79,off,1.093,1.19,iron)
   for(const [r1,r2,y1,y2,c] of [[1.09,.976,11.44,11.063,steel],[.973,.861,11.06,10.862,red],[.844,.782,10.858,10.731,amber],[.774,.57,10.731,10.556,iron],[.56,.432,10.556,10.462,gold]])rod([0,y1,off],[0,y2,off],r1,c,60,r2,0,.45)
   for(const [r,y,t,c,f] of [[.856,10.864,.048,black],[.687,10.635,.069,amber,1],[.527,10.519,.051,cream,1],[.408,10.445,.04,black],[.32,10.405,.025,cream,1]])hoop(0,y,off,r,t,c,f||0,.47,54)
   for(let i=0;i<18;i++){
      const a=i*tau/18
      box(...polar(.937,a,10.94),.124,.11,.13,i%3?steel:cream,[0,a,0])
      bolt(...polar(.803,a,10.741),.031,ivory)
   }
   disc(10.465,off,.42,.094,amber,1)
   orb(0,10.414,off,.291,.16,.291,cream,1,0,.36,2)
   for(let i=0;i<16;i++){
     const a=i*tau/16
     plate(.553,.612,a+.076,a+.307,10.512,.125,alloy,0,-.062,4)
     plate(.763,.823,a+.088,a+.291,10.683,.087,black,0,0,4)
     bolt(...polar(.79,a+.189,10.661),.021,gold)
     plate(2.373,2.417,a+.094,a+.297,11.187,.124,i%4?alloy:cream,i%4?0:1,0,5)
     for(const t of [a+.084,a+.312])bolt(...polar(2.714,t,11.174),.029,navy)
   }
   glow(0,10.228,off,amber,1.47,.36);glow(0,10.184,off,cream,.676,.29)
   for(let j=0;j<6;j++){
     const a=(j+.5)*tau/6
     glow(...polar(1.876,a,11.071),ice,.827,.16)
   }
   for(const s of both){
     box(s*2.312,11.988,1.221,.606,1.528,2.305,steel,[0,s*.331,0])
     box(s*2.23,11.692,.351,1.307,1.887,.697,navy)
     box(s*2.23,11.567,.561,1.347,1.837,.24,red)
     box(s*2.23,11.341,.151,1.377,1.855,.243,black)
     for(let j=-2;j<=2;j++)box(s*2.229+.235*j,10.416,.16,.106,.042,.193,gold,[0,.458,0])
   }
   for(const x of [-1.447,1.447])rail(x,10.095,0,x,10.635,0,1)
   rail(-1.447,10.095,0,1.447,10.095,0,4)
 }
 function gantry(){
   for(let i=0;i<12;i++){
     const y=1.88+.32*i,z=.09+i*.18
     box(-2.7,y,z,1.3,.318,.18,steel)
     box(-2.7,y-.144,z+.063,1.316,.037,.038,gold)
     for(let m=-1;m<=1;m++)box(-2.7,y+.066*m,z+.09,1.254,.029,.009,black)
   }
   box(-2.7,7.874,1.998,1.365,4.646,.277,black)
   for(const s of both){
     const x=-2.7+.648*s
     rail(x,1.72,0,x,5.56,2.16,4)
     rail(x,5.56,2.16,x,10.16,2.16,4)
     box(x,3.76,1.139,.153,4.008,.244,iron,[.512,0,0])
     box(x,7.872,1.996,.124,4.644,.232,steel)
     box(x+.073*s,7.872,1.994,.046,4.589,.081,gold,0,1)
     for(let j=0;j<11;j++){
       const p=[x+.091*s,2.037+j*.32,.088+j*.18]
       pipe(p,[p[0]-.067*s,p[1],p[2]],.036,alloy,0,6)
     }
     for(let j=0;j<4;j++){
       const y=5.886+1.366*j
       box(x,y,1,.195,.226,2,navy)
       box(x,y,.208,.293,.296,.416,steel)
       box(x,y,.395,.298,.3,.103,red)
       for(let m=0;m<3;m++)box(x+.091*s,y,1.172+m*.107,.046,.256,.056,gold,[.49,0,0])
       for(let q of both)box(x,y+q*.238,1.539,.149,.103,.914,steel,[-q*.63,0,0])
     }
   }
   for(let i=0;i<16;i++){
      box(-2.7,5.701+i*.288,2.126,1.25,.278,.066,slate)
      for(let m=-1;m<=1;m++)box(-2.7,5.701+i*.288+.073*m,2.158,1.034,.048,.009,iron)
   }
   rail(-3.348,10.16,2.16,-2.052,10.16,2.16,1)
   // Vertical delivery pipes and valved branches under the gallery.
   for(let i=0;i<5;i++){
     let y=1.558+i*2.242
     for(let j=0;j<3;j++){
       const x=-5.284+j*.298,R=[.217,.256,.187][j],Y=y+j*.576
       const col=[red,steel,0x1b6883][j]
       cyl(x,Y,2.412,R,4.824,col,16,R,0,.5)
       for(let z of [.438,1.85,3.533,4.346]){
          cyl(x,Y,z,R+.061,.116,black,14)
          cyl(x,Y,z+.071,R+.034,.049,alloy,14)
       }
       curve([[x,Y,4.805],[x+.034,Y,5.01],[x+.186,Y,5.169],[x+.414,Y,5.209],[-3.782,Y,5.209]],R,col,7)
     }
     box(-5.455,y+.554,.152,.968,1.881,.297,iron)
     box(-5.39,y+.554,.311,1.054,1.905,.11,gold)
   }
   for(const z of [.55,1.04])pipe([-4.26,.34,z],[-4.26,12.62,z],.197,ruby)
 }
 function gauge(x,y,z,r,needle){
   face(x,y,z,r,.145,iron,32)
   face(x,y-.069,z,r*.902,.047,ivory,32,1)
   hoop(x,y-.092,z,r*.952,r*.065,alloy,0,.54,32)
   for(let j=0;j<17;j++){
     const a=(-.75+j*1.5/16)*PI
     box(x+.738*r*sin(a),y-.099,z+.738*r*cos(a),.052*r,.017,r*(j%4?.146:.241),j>12?red:navy,[0,a,0])
   }
   box(x+.329*r*sin(needle),y-.112,z+.329*r*cos(needle),.083*r,.017,r*.817,red,[0,needle,0])
   face(x,y-.123,z,.122*r,.045,black,12)
 }
 function valve(x,y,z,r,c){
   pipe([x,y+.377,z],[x,y-.06,z],r*.225,steel)
   face(x,y,z,.248*r,.118,c,10)
   hoop(x,y,z,r,r*.114,c,0,.44,24)
   for(let i=0;i<5;i++){
     const a=i*tau/5
     link([x,y,z],[x+r*sin(a),y,z+r*cos(a)],.06*r,c)
   }
   bolt(x,y-.084,z,.134*r)
 }
 function pump(i){
   const x=0,c=i%2?0x2786ad:teal
   panel(0,.233,2.337,2.379,4.668,navy,.371,.292)
   panel(0,.026,2.362,2.237,4.379,black,.131,.261)
   for(const [r,z,h,col,f] of [[.959,.255,.51,steel],[.935,.53,.097,gold],[.86,.63,.143,iron],[.845,.837,.219,c],[.844,.991,.078,mint,1],[.77,1.105,.154,alloy],[.687,1.246,.15,iron],[.623,2.223,1.874,c],[.641,3.214,.187,iron],[.728,3.356,.144,alloy],[.811,3.507,.128,teal],[.824,3.615,.068,mint,1],[.857,3.837,.359,steel],[.693,4.076,.199,black],[.532,4.711,1.145,alloy],[.641,5.137,.185,red],[.698,5.521,.567,iron]]){
      cyl(x,-.376,z,r,h,col,28,r,f||0,.48)
   }
   for(let j=-4;j<=4;j++){
      let a=j*.346
      const X=x+.624*sin(a),Y=-.376-.624*cos(a)
      box(X,Y,2.206,.138,.049,1.717,mint,a,1)
      box(X,Y,2.236,.06,.057,1.642,cream,a,1)
   }
   for(let j=-2;j<=2;j++){
     const a=j*.678,X=x+.737*sin(a),Y=-.376-.737*cos(a)
     cyl(X,Y,2.246,.045,2.18,steel,9)
     for(const z of [1.349,3.121])cyl(X,Y,z,.072,.176,gold,8)
   }
   for(const s of both){
      cyl(s*.939,-.276,2.292,.114,4.121,teal,14)
      for(const z of [.837,2.441,3.681])cyl(s*.939,-.276,z,.148,.161,alloy,10)
      pipe([s*.939,-.276,4.278],[s*.939,-.276,5.531],.084,amber)
      pipe([s*.939,-.276,1.42],[s*.939,-.779,1.42],.103,alloy)
      valve(s*.939,-.833,1.42,.234,s>0?gold:flame)
      gauge(s*.939,-.417,2.939,.197,s<0?-.623:.624)
   }
   for(let j=-7;j<=7;j++){
      const a=j*.171
      const place=(r,z)=>[r*sin(a),-.376-r*cos(a),z]
      for(const z of [.257,.817])box(...place(z>.4?.85:.956,z),.101,.061,z>.4?.106:.242,black,a)
      pipe(place(.999,.259),place(.958,.259),.027,gold,0,6)
      box(...place(.687,1.267),.101,.091,.124,j%4===0?gold:slate,a)
      box(...place(.654,3.182),.077,.078,.114,j%4===0?gold:slate,a)
    }
    for(let j=-4;j<=4;j++){
      const a=j*.346
      for(let z of [1.847,2.69])box(.679*sin(a),-.376-.679*cos(a),z,.14,.055,.064,teal,a)
    }
    for(const z of [1.53,2.934])ring(0,-.376,z,.689,.022,alloy,0,0,.65,27)
   panel(0,-1.184,.696,.927,.391,iron,.115,.044)
   label('C'+(i+1),0,-1.256,.698,.461,.237,ivory)
   screwset(0,-1.255,.696,.379,.121)
   for(let j=-3;j<=3;j++){
     const a=j*.239
     box(.859*sin(a),-.376-.859*cos(a),3.814,.128,.082,.208,black,a)
   }
 }
 function coolant(){
    for(let j=0;j<5;j++){
      const x=1.61+j*2.414
      box(6.376,x,2.88,.238,2.378,5.72,steel)
      box(4.912,x,5.777,3.142,.147,.152,iron)
      box(4.057,x,5.684,1.185,.177,.098,mint,0,1)
      if(j>3)continue
      part('Coolant cell '+(j+1),[6.056,x,0],()=>pump(j),null,-PI/2)
      glow(4.891,x,2.119,mint,.971,.146)
    }
    for(let j=0;j<2;j++){
      box(4.054+j*.068,6.5,.016,.041,12.93,.024,j?black:mint,0,j?0:1)
    }
    for(const y of [.583,2.282,5.115,7.56,10.92]){
      box(3.651,y,2.935,.473,.23,5.822,steel)
      box(3.914,y,2.849,.065,.261,5.404,teal)
      box(3.974,y,2.82,.055,.103,3.381,mint,0,1)
      box(4.196,y,5.29,.267,.2,1.419,iron,[0,.79,0])
    }
    for(const x of [4.07,4.53])pipe([x,.21,5.203],[x,12.804,5.203],.133,teal)
    for(const y of [1.51,6.21,9.27,11.845]){
      box(3.579,y,1.868,.169,1.741,3.229,teal)
      for(let i=0;i<7;i++)box(3.677,y,.558+i*.094,.067,1.261,.064,black)
      box(3.688,y,2.436,.122,1.412,1.589,navy)
      for(let i=-2;i<=2;i++)box(3.761,y+.227*i,2.436,.122,.14,1.412,steel)
    }
    part('Coolant manifold',[4.997,12.63,0],()=>{
      panel(0,0,2.36,2.838,4.713,teal,.22,.17)
      panel(0,-.158,2.269,2.576,3.941,iron,.151,.15)
      label('COOLANT',0,-.241,3.93,1.76,.29,cream)
      for(const s of both){
        gauge(s*.57,-.241,3.106,.422,s*.332)
        valve(s*.57,-.712,1.466,.466,flame)
        for(const t of both){
          cyl(s*.571+t*.254,-.307,1.552,.098,2.184,alloy,10)
          for(const z of [.97,2.25])cyl(s*.571+t*.254,-.307,z,.13,.126,teal,12)
        }
        panel(s*.57,-.429,1.466,.842,.483,steel,.189,.12)
      }
    })
    for(let j=0;j<4;j++){
      const y=1+j*2.636
      for(let l=-3;l<=3;l++)box(4.203,y+l*.174,.017,.25,.077,.024,gold,-.51)
    }
 }
 function manifold(){
   for(const x of [-1.36,1.36]){
      panel(x,.087,2.282,2.597,4.431,steel,.157,.192)
      panel(x,-.014,2.282,2.435,4.26,iron,.157,.192)
      for(let q=0;q<7;q++)box(x,-.152,.44+q*.129,1.862,.117,.062,slate)
      for(let j=-1;j<=1;j++){
        gauge(x+j*.697,-.12,2.817,.306,-.5+j*.611)
        for(let r=0;r<4;r++)box(x+j*.695,-.159,1.72+r*.158,.488,.124,.076,j+r===1?ice:teal,0,j+r===1?1:0)
        pipe([x+j*.696,-.066,3.642],[x+j*.696,-.326,3.642],.092,alloy)
        face(x+j*.696,-.109,3.642,.182,.12,steel,16)
        valve(x+j*.696,-.483,3.642,.246,flame)
        for(let m=0;m<4;m++)bolt(x+j*.696+(m%2?1:-1)*.277,-.128,2.817+(m>1?1:-1)*.28,.021)
        for(let r=0;r<2;r++)box(x+j*.696,-.112,2.307+r*.066,.303,.05,.028,alloy)
        for(let m=-2;m<=2;m++)face(x+j*.695+m*.097,-.116,3.193,.031,.043,m===j?cream:teal,10,m===j?1:0)
        for(let m=-1;m<=1;m++)box(x+j*.696+.176*m,-.166,4.151,.094,.093,.087,m===j?gold:ruby,0,m===j?1:0)
      }
      panel(x,-.128,1.349,2.136,.273,ruby,.156,.062)
      for(let m=-1;m<=1;m++){
        for(let j=0;j<5;j++)box(x+m*.67,-.233,.51+j*.122,.576,.116,.04,iron,[.26,0,0])
        for(const side of both)bolt(x+m*.67+side*.271,-.168,1.179,.032,gold)
      }
      label(x<0?'OIL PRESSURE':'DRIVE LOAD' ,x,-.214,1.354,1.618,.179,cream)
      glow(2.826,7.93+x,2.679,ice,.735,.131)
   }
 }
 part('Port turbine hall',[-4,.32,0],()=>{
   part('Drive plating',[0,0,0],deck)
   part('Port hangar collar',[0,.393,0],()=>portal('HANGAR',true),null,PI)
   part('Coolant entrance',[3.369,3.7,0],()=>portal('COOLANT'),null,-PI/2)
   part('Port drive assembly',[0,0,0],turbine)
   part('Port service catwalk',[0,0,0],gantry)
   part('Coolant loop',[0,0,0],coolant)
   part('Power board',[3.096,7.991,0],manifold,null,-PI/2)
 },null,PI/2)
 const view=(id,name,p,t,f,description,v,u,h)=>({id:'eng-'+id,name,eye:eye(...p),aim:eye(...t),fov:f,description,portraitEye:eye(...v),portraitAim:eye(...u),portraitFov:h})
 return [
   view('hall','Port engine hall',[-.049,1.664,1.46],[.028,10.463,2.474],51,'The central aisle leads to the turbine guard. The maintenance stairs rise on the left and the coolant room opens on the right.',[-.036,.84,1.406],[0,10.779,2.37],64),
   view('rotor','Turbine inlet',[2.262,7.611,2.228],[-.313,10.742,2.914],66,'Curved blades fan out from the amber hub. Sixteen armor segments surround the illuminated intake.',[1.2,6.674,1.344],[0,11.31,2.81],82),
   view('gantry','Service catwalk',[-2.747,7.884,3.704],[.574,9.926,2.69],75,'The raised gallery gives maintenance crews access to the outer casing above the rail.',[-2.695,5.514,3.834],[-.429,10.26,2.422],78),
   view('coolant','Coolant pumps',[1.886,3.384,1.556],[5.803,4.437,1.923],62,'Four cooling cells line a separate aisle behind the drive controls. Each has its own gauges and paired shutoff valves.',[2.149,3.14,1.333],[5.733,4.327,1.995],75)
 ]
}
