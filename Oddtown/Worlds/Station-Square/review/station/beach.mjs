import {glazing} from './interiors.mjs'
const {sin,cos,PI,sqrt,abs,min,max,pow,atan2}=Math, tau=2*PI
const clamp=t=>min(1,max(0,t))
const ease=t=>clamp(t)*clamp(t)*(3-2*clamp(t))
const shore=x=>-17+.75*sin((x+36)*.41)+3.3*sin((x+36)*-.175)-.035*(x+36)+17*ease((-x-67)/10)
export const pierRoute=[[-63,-15,.08],[-63,-19,.65],[-63,-24,1.44],[-64,-29,1.44],[-68,-33,2.38],[-72,-34,2.72],[-76,-34,2.24],[-79,-36,1.8],[-80,-40,2.2]]
export function beach(T,k){
 const {part,box,orb,cyl,ring,rod,quad,triangle,tint}=k
 let seed=73249
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const choice=a=>a[Math.floor(random()*a.length)]
 const white=0xfff9e5,ivory=0xffe5b7,trim=0x17569a,sky=0x69b9e2,glass=0x276993,shell=0xf1debf,blue=0x1e4fe2,crimson=0xf72932,wood=0xb56d3c,umber=0x58382f
 const h=(x,y)=>{let s=y-shore(x),width=min(3.1,max(1.37,-11.39-shore(x)))
  return -.988*ease((width-s)/(width+.6))-.11*clamp(.9-s)+.042*sin(x*1.12)*sin(y*1.5)*ease(-x-36)*ease((-y-3)/6)-1.4*ease((-x-74)/3)-1.7*ease((y-11)/4)}
 // Sand follows a bent contour with a soft sloped lip. The central route is level.
 for(let b=0;b<4;b++)part('Ivory strand '+b,[0,0,0],()=>{
   const p=(i,j)=>{let x=-36-b*10.25-i*10.25/32,s=shore(x),y=s-2+(17-s)*(.17*Math.min(1,j/33)+.83*Math.max(0,(j-33)/48));return [x,y,h(x,y)]}
   for(let i=0;i<32;i++)for(let j=0;j<81;j++){
    const a=p(i,j),d=p(i+1,j),e=p(i+1,j+1),f=p(i,j+1)
    const color=shell
    quad(a,f,e,d,tint(color,.988+.02*random()),13)
   }
 })
 part('Sand shelf',[0,0,0],()=>{
  const p=(i,j)=>{let x=-36-39*i/180,s=shore(x),y=s+.066*sin(3.5*x)+.022*sin(11*x)
   return [x,y+[.49,.265,.225,.13,-.58,-1.8,-3.55,-6][j]-.23*sin(i*.28)*max(j-2,0),-.957-j*.003]}
  for(let i=0;i<180;i++)for(let j=0;j<6;j++){
    let tone=[0xe1f6df,0xc3f8ea,0x93eee2,0x69e4d1,0x45dacc,0x27cec5,0x12bdc1][j]
    quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tone,j<2?1:6)
  }
 })
 // Five terraces, deep shade beneath every gallery, and a continuous raked fin on each end.
 const levels=[0,4.2,7.1,10,12.9,15.8],front=z=>2.94+z*.47
 for(let span=0;span<3;span++)part('West gallery '+span,[-36-9.8*span,0,0],()=>{
  for(let l=0;l<5;l++){
   const z=levels[l],H=levels[l+1]-z,y=front(z),back=13.5
   box(-4.9,(y+back)/2,z+H/2,9.8,back-y,H,white)
   box(-4.9,y-.055,z+.58*H,9.65,.13,.78*H,0x274867)
   for(let j=0;j<3;j++){
    const x=-(j+.5)*9.8/3
    box(x,y-.15,z+H*.54,3.031,.13,H*.765,trim)
    for(let q=-1;q<=1;q++){
     let X=x+q*.987
     box(X,y-.232,z+H*.535,.941,.083,H*.716,choice([0x4484ad,0x3e779f,0x3c739f,0x4b89aa]),0,glazing(k,x,z+H*.535,3.01,H*.765,'SUITE'),.48)
     if(q!==1)box(X+.494,y-.31,z+H*.54,.049,.043,H*.731,0x8aa9af)
    }
    box(x,y-.314,z+H*.656,3.071,.082,.071,0x95b6cd)
    if(j>0)box(x+1.631,y-.225,z+H*.5,.211,.67,H,white)
    if(!l){
     box(x,y-.4,z+H*.75,2.984,.39,.49,0x376596)
     box(x,y-.63,z+H*.675,2.998,.049,.061,white)
     for(let side of [-1,1])box(x+side*.12,y-.36,1.26,.035,.086,.37,0xb9d2d8)
    }
   }
   if(l){ // cantilevered veranda
     box(-4.9,y-.99,z+.03,9.801,2.25,.28,white)
     box(-4.9,y-2.06,z+.246,9.731,.166,.119,white)
     box(-4.9,y-2.032,z+.663,9.722,.07,.715,0x396699,0,0,.42)
     for(let j=0;j<14;j++){
      let X=-(j+.5)*.7
      box(X,y-2.079,z+.689,.637,.032,.601,0x6c9dc6,0,0,.52)
      box(X-.34,y-2.122,z+.685,.048,.067,.736,white)
     }
     box(-4.9,y-2.084,z+1.054,9.779,.193,.091,white)
     for(let side of [-1,1])box(-4.9+side*4.781,y-.92,z+H/2,.227,1.911,H,white)
   }
   box(-4.9,y-.161,z+H-.13,9.8,.658,.28,white)
   box(-4.9,y-.512,z+H-.266,9.782,.105,.068,trim)
  }
  for(let X of span===2?[0,-9.8]:[span===0?-.22:0]){
   if(span===0&&X<0)X=-.28
   for(let l=0;l<5;l++){
    const a=levels[l],b=levels[l+1]
    box(X,front((b+a)/2)-.33,(a+b)*.5,.41,3.95,b-a,white)
    const fa=front(a)-2.33,fb=front(b)-2.33
    box(X,(fa+fb)/2,(a+b)*.5,.509,.391,Math.hypot(fb-fa,b-a)+.19,white,[-Math.atan(.47),0,0])
    for(let s of [-1,1]){
     let u=X+s*.207
     quad([u,fa,a],[u,fb,b],[u,front(b)+3,b],[u,front(a)+3,a],0xf3f1e4)
    }
   }
  }
  box(-4.9,10.834,15.926,9.79,5.61,.321,white)
  box(-4.9,10.966,16.16,9.43,4.966,.208,0xa5c8d8)
 })
 part('Terrace paving',[-50.7,0,0],()=>{
   for(let i=0;i<24;i++)for(let j=0;j<4;j++)box(-14.1+i*1.2,1.95-j*1.2,.006,1.19,1.19,.065,0xefc698,0,5)
   box(0,-2.277,.02,29.4,.067,.1,white)
 })
 // Mesh leaflets taper, twist down and separate toward the outer end of each spine.
 const palm=(id,x,y,z,H,bend,tilt)=>{
  part('Coconut palm '+id,[x,y,z],()=>{
   const f=t=>[bend*t*(1.4-.4*t),tilt*t*t,H*t]
   const r=H*.028
   for(let i=0;i<16;i++){
    let t=i/16,a=f(t),b=f(t+1/16)
    rod(a,b,r*(1.28-.55*t+.46*Math.exp(-16*t)),tint(0x958273,.92+.21*random()),8,r*(1.17-.55*t),2)
    rod(a,f(t+.014),r*(1.29-.55*t),0x705946,8,r*(1.26-.55*t),2)
   }
   const [X,Y,Z]=f(1)
   for(let j=0;j<6;j++)orb(X+r*cos(j*1.07),Y+r*sin(j*1.07),Z-.061,r*1.21,r*1.22,r*1.6,choice([0xae7129,0x648331,0x7a621c]),3,0,0,0)
   for(let j=0;j<11;j++){
    const a=2.39996*j+.17*random(),dx=cos(a),dy=sin(a),L=(1.9+.31*random())*(H/5.31)**.48
    const shade=j<5?choice([0x187127,0x236d22,0x217d29]):choice([0x4e9d23,0x328719,0x589d18,0x65a625])
    const pitch=-.6+.13*j+.21*random(),dl=1-.24*max(0,pitch),b=(p,s=0,q=0)=>{
      let w=s*(.016+.18*sin(p*PI)**.64)*L,l=L*dl*(p+q)
      return [X+dx*l-dy*w,Y+dy*l+dx*w,Z+L*(pitch*p+.28*sin(p*PI)-.073*abs(s)*sin(PI*p)-.196*p*p)+.027*sin(p*7+a)*s]
    }
    for(let i=0;i<21;i++){
     const t=i/21,u=(i+1)/21
     for(let s of [-1,1]){
      let w=.87+.148*random(),q=.142*sin(PI*t)
      quad(b(t),b(u),b(u,s*w,.14*sin(PI*u)-.014),b(t,s*w,q),tint(shade,(s>0?.8:1.05)*(.85+.28*random())),3)
     }
     quad(b(t,-.049),b(t,.049),b(u,.049),b(u,-.049),0x89af37,3)
    }
   }
  })
 }
 const palms=[[-38.2,-6,5.4,-.43,-.1],[-41.3,-14.05,5.5,.53,.4],[-44.9,-4.5,6.3,.66,-.1],[-49,-6.7,5.77,-.32,.42],[-53,-13.8,4.41,.28,-.39],[-56,-4.81,5.68,.63,.2],[-58.4,-12.68,5.48,-.83,-.64],[-65.5,-14,5.12,.36,-1.16],[-66,-5.33,6.28,-.71,-.73],[-69,-9,5.95,-.82,1.12],[-67.6,-.44,6.84,1.15,-1.27],[-69.21,4.41,5.96,-1.52,-.85],[-72,.834,6.41,.78,-.2],[-66.56,7.3,7.4,.4,-.69]]
 palms.forEach(([x,y,H,b,t],i)=>palm(i,x,y,h(x,y)-.085,H,b,t))
 const chair=(X,Y)=>{
  const x=X,y=Y
  for(let s of [-1,1]){
   let a=x+s*.36
   for(let d of [-.68,.48]){
    rod([a,d+.16+y,.026],[a,d+y,.354],.019,white,6)
    rod([a,d+y,.352],[a,d-.17+y,.026],.019,white,6)
    rod([a,d-.17+y,.026],[a,d+.16+y,.026],.019,white,6)
   }
   rod([a,y-.97,.36],[a,y+.28,.36],.027,sky,7)
   rod([a,y+.28,.36],[a,y+.957,1.01],.027,sky,7)
   rod([a,y+.62,.04],[a,y+.787,.844],.016,white,6)
  }
  for(let j=0;j<10;j++)box(x,y-.919+j*.122,.348,.699,.091,.033,white)
  for(let j=0;j<8;j++)box(x,y+.313+j*.085,.39+j*.082,.699,.089,.03,white,[.764,0,0])
 }
 const parasol=(id,x,y,yaw)=>{
  part('Beach cabana '+id,[x,y,h(x,y)+.012],()=>{
   for(let s of [-1,1])chair(.845*s,-.36)
   cyl(0,0,1.196,.034,2.49,0xf3efdb,12,.026)
   cyl(0,0,.081,.236,.147,white,14,.19)
   cyl(0,0,2.502,.046,.12,white,8,.036)
   let p=(a,r,z)=>[r*cos(a),r*sin(a),z]
   for(let j=0;j<12;j++){
    const a=tau*j/12,b=tau*(j+1)/12,tone=[blue,white,crimson,blue,white,blue,crimson,white,blue,white,crimson,blue][j]
    const edges=[[0,2.491],[.66,2.39],[1.22,2.179],[1.48,1.981]]
    for(let n=0;n<3;n++)quad(p(a,...edges[n]),p(a,...edges[n+1]),p(b,...edges[n+1]),p(b,...edges[n]),tone)
    for(let n=0;n<4;n++){
     let u=a+(b-a)*n/4,v=u+(b-a)/4
     quad(p(u,1.482,1.982),p(v,1.482,1.982),p(v,1.482,1.911-.041*sin(PI*(n+1)/4)),p(u,1.482,1.911-.041*sin(PI*n/4)),tint(tone,.91))
    }
    rod(p(a,.012,2.454),p(a,1.485,1.971),.01,white,5)
    rod(p(a,.012,1.776),p(a,.841,2.184),.012,white,5)
   }
  },null,yaw)
 }
 ;[[-39.9,-8,.05],[-43.8,-7.22,-.071],[-51.99,-6.88,.089],[-56.52,-8,.21],[-60.5,-5.13,-.18],[-65.83,-8.58,.518]].forEach((v,i)=>parasol(i,...v))
 // A small island, with separate wet sand and foam contours.
 const island=(x,y,rad)=>{
  const contour=(a,r,z)=>[x+cos(a)*rad*r*(1+.05*sin(a*4)),y+.84*sin(a)*rad*r*(1+.05*sin(a*4)),z]
  part('Palm key',[0,0,0],()=>{
   const rings=[[0,-.55],[.56,-.616],[.76,-.761],[.98,-.926],[1.024,-.936],[1.083,-.946],[1.36,-.958],[1.7,-.978]]
   for(let i=0;i<80;i++)for(let j=0;j<rings.length-1;j++){
    let a=tau*i/80,b=tau*(i+1)/80
    quad(contour(a,...rings[j]),contour(a,...rings[j+1]),contour(b,...rings[j+1]),contour(b,...rings[j]),[shell,shell,0xead3a6,0xddf4da,0x99f8e4,0x39d6d3,0x199bad][j],j<3?13:j<5?1:6)
   }
   for(let j=0;j<8;j++){
    const r=.23+random()*.39
    orb(x+.58+random(),y+.17+.77*random(),-.7,r,r*.72,r*.77,choice([0x716750,0x958d6e,0xd3bd88]),5,0,0,0)
   }
  })
  palm('key',x-.3,y,-.64,5.03,-.72,.36)
  palm('eastern key',x+1.22,y+.516,-.69,3.47,1.28,-.42)
 }
 island(-46,-24,3.48)
 // Gold ring with a polished edge and a darker inner surface, independent of the palms.
 part('Key ring',[-45.21,-25.24,.303],()=>{
    const point=(a,b)=>{let r=.341+.066*cos(b);return [r*cos(a),-.066*sin(b),r*sin(a)]}
    for(let j=0;j<48;j++)for(let i=0;i<12;i++){
      const a=tau*j/48,b=a+tau/48,c=tau*i/12,d=c+tau/12
      let shine=pow(max(0,cos(a-2.1)),8)+pow(max(0,cos(a+1.31)),18)
      let color=[0xaf6a09,0xf59408,0xffda36,0xffe54d,0xcd8408,0x744205,0x784306,0xc77a0c,0xf8cb48,0xffdb42,0xf59408,0xaf6a09][i]
      quad(point(a,c),point(a,d),point(b,d),point(b,c),tint(color,.83+.45*shine),1)
    }
 },null,.286)
 // Keep the wet sand, shallows and the deeper sea continuous where they meet.
 for(const id of ['Palm key','Sand shelf']){
  const mesh=k.props[id].children[0],m=mesh.material.clone()
  m.uniforms=k.uni
  m.fragmentShader=m.fragmentShader.replace('if(bulkWater) {','if(bulkWater || pattern==6.) {')
   .replace('c*=vec3(.54,.7,.84)',`if(pattern==6.){
     float weight=smoothstep(-.981,-.947,P.z);
     vec3 foam=mix(vec3(.01,.77,.775),vec3(.41,.943,.887),smoothstep(.25,.91,weight));
     c=mix(c,foam+.16*(chop-.51)+.16*smoothstep(.85,.97,chop),weight);
    }
    c*=vec3(.54,.7,.84)`)
  mesh.material=m
 }
 // Boardwalk follows a continuous curve. Each plank spans a pair of sampled normal sections.
 const route=new T.CatmullRomCurve3(pierRoute.map(p=>new T.Vector3(...p)))
 const P=(t,d=0,h=0)=>{const p=route.getPointAt(t),v=route.getTangentAt(t)
   return [p.x-d*v.y,p.y+d*v.x,p.z+h]}
 for(let section=0;section<4;section++)part('Palm pier '+section,[0,0,0],()=>{
  for(let i=section*44;i<(section+1)*44;i++){
   let a=i/176,b=(i+1)/176
   const col=tint(0xc89256,.86+.27*random())
   quad(P(a,-1.8),P(a,1.8),P(b,1.8),P(b,-1.8),col,2)
   quad(P(a,-1.8,.002),P(a,1.8,.002),P(a+.00038,1.8,.002),P(a+.00038,-1.8,.002),0x90623b,2)
   for(let s of [-1,1])quad(P(a,1.8*s),P(b,1.8*s),P(b,1.8*s,-.22),P(a,1.8*s,-.22),col,2)
  }
  for(let i=section*8;i<(section+1)*8;i++){
   let a=i/32,b=(i+1)/32
   for(let s of [-1,1]){
    let p=P(a,s*1.61,.16),q=P(a,s*1.61,-.1),v=P(b,s*1.61,-.1)
    rod([p[0],p[1],-1.78],p,.141,umber,10,.133,2)
    rod(q,v,.165,0x754729,6,.165,2)
    rod(p,[p[0],p[1],p[2]+.08],.151,ivory,8)
    if(i>4){
     let u=P(b,s*1.61,.12)
     rod(q,[u[0],u[1],-1.34],.075,0x77442d,6,.075,2)
    }
    if(i>11){
     let u=P(a,s*1.7,.838),v=P(b,s*1.7,.838)
     rod(q,u,.057,umber,6);rod(u,v,.083,wood,8,.083,2)
     rod(P(a,s*1.69,.429),P(b,s*1.69,.429),.026,ivory,5)
    }
   }
  }
 })
 part('Thatched lookout',[-56,-32,.24],()=>{
  for(let j=0;j<21;j++)box(0,j*.17-1.7,-.075,3.7,.163,.15,tint(0xc89664,.88+.17*random()),0,2)
  for(let s of [-1,1]){
   for(let d of [-1,1]){
    cyl(1.49*s,1.49*d,.516,.119,4.48,umber,10,.116,2)
    for(let z of [.11,2.33,2.442])cyl(1.49*s,1.49*d,z,.142,.068,ivory,10)
    rod([1.49*s,1.49*d,2.523],[0,0,3.87],.105,wood,8)
   }
   box(0,1.49*s,2.504,3.66,.138,.196,wood,0,2)
   box(1.49*s,0,2.504,.138,3.66,.196,wood,0,2)
   box(1.29*s,0,.446,.41,2.91,.123,wood,0,2)
   for(let d of [-1,1])box(1.29*s,d,.236,.21,.108,.433,umber)
  }
  for(let j=0;j<12;j++){
    let t=j/12,r=(1-t)*2.88
    cyl(0,0,2.54+1.62*t,r,.265,tint(0xa77e4a,.74+.25*random()),8,max(.023,r-.404),2,0,[0,0,PI/8])
    for(let i=0;i<100;i++){
     let a=i*tau/100,b=a+.041,p=(u,w,z)=>[cos(u)*w,sin(u)*w,z+2.54+1.62*t]
     let m=r*cos(PI/8)/cos((a+PI/8)%(PI/4)-PI/8)
     triangle(p(a,m,-.1),p(b,m,-.11),p((a+b)/2,m+.055,-.21-random()*.125),choice([0xbd8a4a,0xc99959,0x785030]),2)
    }
  }
  orb(0,0,4.137,.136,.136,.164,0x72522d,2)
 })
  // A short wedge on the sand links the start of the boardwalk to the walkable path.
 part('Pier landing',[0,0,0],()=>{
  for(let i=0;i<4;i++){
   box(-63,-14.905+.19*i,.018-.018*i,3.598,.186,.098,tint(0xc89256,.87+.14*random()),0,2)
  }
  for(let s of [-1,1]){
   const a=P(1,s*1.7,.84)
   rod([a[0],a[1],-1.53],a,.11,umber,8)
   cyl(a[0],a[1],3.054,.132,.065,white,12)
   rod(P(1,s*1.7,.43),P(1,s*1.7,.84),.063,wood,6)
  }
  for(let i=0;i<5;i++)box(-80,-40.12-i*.225,2.137+.022*i,3.644,.217,.163,0xbc7d55,0,2)
 })
 // A broad stone loop with a continuous grassy crown and separate lower shelf.
 part('Lagoon loop',[-74,-44,4.6],()=>{
  // Strata fan out from the cut, with a second irregular silhouette on either side.
  for(let j=0;j<48;j++){
   const a=tau*j/48,d=3.844+random()*.22,r=.153+random()*.16
   for(let side of [-1,1]){
    orb(sin(a)*d,side*1.251,-cos(a)*d,.348,r*.41,r,choice([0x667576,0x6e737a,0x80877b]),5,[0,-a,0],0,0)
   }
  }

  const pt=(a,r,y)=>[sin(a)*r,y,-cos(a)*r]
  const R=a=>4.98+.55*sin(3*a+.3)+.25*cos(7*a+1.1)
  for(let i=0;i<64;i++){
   const a=i*tau/64,b=(i+1)*tau/64,r=R(a),w=R(b),t=3.244,u=3.244
   for(let s of [-1,1]){
    let c=choice([0x7d7f76,0x787c73,0x6a7678,0x738485])
    quad(pt(a,t,s*1.28),pt(b,u,s*1.28),pt(b,w,s*1.28),pt(a,r,s*1.28),c,5)
   }
   quad(pt(a,t,-1.28),pt(a,t,1.28),pt(b,u,1.28),pt(b,u,-1.28),0x516260,5)
   let moss=cos(a)<-.334
   quad(pt(a,r,-1.28),pt(a,r,1.28),pt(b,w,1.28),pt(b,w,-1.28),moss?0x638a2f:0x727b72,moss?3:5)
   if(moss){
    let [x,,z]=pt(a,r,0)
    for(let d of [-1,0,1]){
      orb(x,d*1.05,z,.72,.738,.306,choice([0x418625,0x58972c,0x7ab338]),3,0,0,1)
      for(let j=0;j<14;j++){
       let f=x+random()*.72-.36,g=d*1.08+random()*.726-.363,h=z+.153
       triangle([f-.071,g,h],[f+.071,g+.05,h],[f+.12,g+.01,h+.08+.28*random()],choice([0x458a26,0x63962c,0x7fb536]),3)
      }
    }
   }
  }
  for(let i=0;i<45;i++){
   let x=random()*16-8,r=.71+random()*1.57
   orb(x,random()*3-1.5,-5.46,r,r*.82,r*.88,choice([0x455957,0x5a6566,0x717b75]),5,0,0,0)
  }
  for(let s of [-1,1]){
    orb(s*5.1,0,-4.67,4,2.71,2.08,0x596a69,5)
    orb(s*5.1,0,-3.03,3.74,2.29,.728,0x5b9c34,3)
   for(let i=0;i<28;i++){
     const t=2*PI*i/28,x=s*5.1+2.8*cos(t),y=1.92*sin(t)
     orb(x,y,-3.52,.62,.52,.7,choice([0x4a585d,0x615d5c,0x72685c]),5,[0,.17,t],0,1)
     orb(x,y,-2.939,.64,.59,.31,choice([0x459124,0x47903c,0x619c2b]),3,0,0,0)
   }
  }
 })
 palm('Loop',-68.1,-43.77,2.02,3.68,.78,0)
 palm('Trail',-81.35,-44.64,1.719,3.46,.59,0)
 part('Loop approach',[-80,-43.48,0],()=>{
   for(let i=0;i<19;i++){
    box(0,.16*i-.6,2.298-.002*i,3.614,.153,.121,tint(0xc89256,.87+.17*random()),0,2)
   }
   for(let s of [-1,1])for(let j=0;j<3;j++)cyl(s*1.68,.9*j,2.21,.108,.661,wood,8,.103,2)
 })
 return [
 ['beach','Emerald Coast',[-32.3,-23.81,8.693],[-57.771,-18.117,2.637],63,'The shoreline curves from the hotel to the palm key and pier.',[-47,-43,18],[-50,-11,3.4],55],
 ['waterline','Hotel waterfront',[-57.86,-24.41,.42],[-50.819,-.5,5.8],53,'Stepped terraces face rows of palm trees and parasols.',[-48.5,-20,.61],[-47.53,2,5.1],57],
 ['islet','Palm key',[-43.75,-33.29,1.08],[-46.2,-24,2.09],47,'The small sand island frames a low view back toward the beach.',[-44.957,-30.68,.309],[-46.1,-24,1.76],71],
 ['chairs','Sun loungers',[-46.8,-12.42,1.12],[-43.9,-7.1,1.14],46,'Slatted chairs and stitched canopies line the sand.',[-44.4,-12.8,.72],[-43.73,-7.31,1.52],62],
 ['pier','Palm pier',[-63,-16.27,2.24],[-64.3,-29,2.66],51,'The boardwalk winds over the lagoon toward the rock loop.',[-62.9,-15.82,1.79],[-65.1,-25,2.073],67],
 ['loop','Rock loop',[-73.06,-33,5.91],[-74.44,-44,4.836],64,'A grassy ring of rock rises across the water.',[-74.01,-24.6,7.11],[-74.1,-44,4.872],64]
 ]
}
