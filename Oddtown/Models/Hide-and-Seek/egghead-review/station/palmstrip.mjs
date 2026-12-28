// Two shores of the low sandbar. For every placement, s runs from the end of
// the bridge approach. The centreline itself lives only in ringroad.mjs.
const {PI,sin,cos,min,max,abs,exp,hypot}=Math,TAU=2*PI
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
export function palmstrip(T,k,route){
 const {part,box,quad,triangle,rod,orb,cyl,tint}=k
 const verge=(s,d,z)=>{const [x,y]=route.pt(route.coast+s,d);return [x,y,z]}
 const yaw=s=>route.angle(route.coast+s)
 let seed=190565
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pick=a=>a[Math.floor(rnd()*a.length)]
 const white=0xfff8e3,shell=0xffe9c6,sea=0x138b9b,teal=0x114758,red=0xf82729,blue=0x154bd2,sun=0xffb121,cedar=0xb86832
 // Deliberately leave a gap of ocean between the inner shore and the rock loop.
 function width(s,m){
  const swell=(a,l)=>exp(-(((s-a)/l)**2))
  const W=m<0 ? 11+4.25*swell(23,16)+6*swell(54,14)+4.7*swell(102,19)
    : 9.7+2.3*swell(15,22)+1.4*swell(127,12)
  const w=W+.59*sin(.23*s+m)+.44*sin(.388*s-.27)+.19*sin(s*.65+2.6)
  const cap=m>0?ease((s-61)/12)*ease((111-s)/14):0
  const open=ease((s+20)/15)*ease((151-s)/12)
  return (5.4+(w-5.4)*open)*(1-cap)+(8.13+.3*cos(s*.73))*cap
 }
 function dry(s,d){
  const n=abs(d)
  const w=width(s,d<0?-1:1),slope=max(1.1,min(3.93,w-6.32))
  const wave=(sin(.68*s+n*.63)*.034+cos(n*1.71-.29*s)*.021)*ease((w-n)/.92)
  const end=ease((s+20)/4)*ease((151-s)/4)
  return -.95+end*(1.221+wave*ease((n-5)/2.2)-1.221*ease((n-w+slope)/slope))
 }
 const ground=(s,d)=>verge(s,d,dry(s,d))
 // Wave crests and shallows blend into the existing ocean using the same depth
 // response as Emerald Coast's sand shelf. No coincident patches on the water.
 const shelf=k.props['Sand shelf']?.children[0]?.material
 const ends=[-20,151],splits=[-20,5,34,62,84,113,134,151]
 function profile(s,m){
   let w=width(s,m),shoulder=max(1.1,min(3.93,w-6.32)),b=w-shoulder
   const d=[0,min(5,b),b,b+shoulder*.23,b+shoulder*.54,b+shoulder*.76,b+shoulder*.9,w-.014]
   const out=d.map(u=>ground(s,u*m)),f=.068*sin(s*2.83)+.041*cos(s*1.44+m)
   for(const [off,z] of [[.094,-.944],[.207,-.948],[.395,-.95],[.91,-.954],[1.71,-.961],[2.93,-.97],[4.4,-.981]]){
    const fade=m>0?1-.68*ease((s-61)/12)*ease((111-s)/14):1
    out.push(verge(s,m*(w+fade*(off+f*(off+.34))),z))
   }
   return out
 }
 const tones=[shell,shell,shell,shell,0xf9e0b8,0xf5d4a5,0xedd497,0xfffdea,0xdffff9,0x9ceae8,0x66e1d9,0x1bcad8,0x09bccf,0x0cbaca]
 function stripe(a,b){
  for(let i=0;i<a.length-1;i++)quad(a[i],b[i],b[i+1],a[i+1],tones[i],i<7?13:i<9?1:6)
 }
 for(let i=1;i<splits.length;i++){
   let a=splits[i-1],b=splits[i],count=(b-a)*3
   const bank=part('Ocean Drive · strand '+i,[0,0,0],()=>{
    for(let m of [-1,1]){
     let prev=profile(a,m)
     for(let j=1;j<=count;j++){
      let next=profile(a+(b-a)*j/count,m)
      stripe(prev,next);prev=next
     }
    }
   })
   if(shelf)bank.children[0].material=shelf
 }
 // Round the foam at the abutments in plan.
 for(let end of ends){
   const outer=end<0?-1:1
   const p=part('Ocean Drive · shoal '+end,[0,0,0],()=>{
    let prev
    for(let i=0;i<=28;i++){
     let a=PI*(i/28-.5)
     const [cx,cy]=verge(end,0,0),v=yaw(end)
     let next=profile(end,sin(a)>0?1:-1).map(([x,y,z])=>{
      let d=hypot(x-cx,y-cy),u=d*.43*cos(a)*outer,h=d*sin(a)
      return [cx+cos(v)*u-sin(v)*h,cy+sin(v)*u+cos(v)*h,z-.095*cos(a)*(1-ease((d-4)/1.35))]
     })
     if(prev)stripe(prev,next)
     prev=next
    }
   })
   if(shelf)p.children[0].material=shelf
 }
 function palm(i,s,d,h,reach,lean){
  const m=Math.sign(d),len=2.52*(h/6)**.44
  const [x,y,z]=ground(s,d)
  part('Ocean Drive · palm '+i,[x,y,z-.105],()=>{
   // Staggered growth rings follow a bowed, tapered trunk.
   const spine=u=>[lean*u*(1.6-.6*u)+.15*sin(u*PI),m*reach*(1.5-.5*u)*u,h*u]
   const r=h*.026
   for(let j=0;j<16;j++){
    const a=j/16,b=(j+1)/16,rad=u=>r*(1.29-.53*u+.56*exp(-20*u))
    rod(spine(a),spine(b),rad(a)*1.05,tint(0xa68861,.95+.18*rnd()),8,rad(b)*.91,2)
    rod(spine(a),spine(a+.011),rad(a)*1.081,0x775036,8,rad(a),2)
   }
   const [X,Y,Z]=spine(1)
   for(let j=0;j<6;j++)orb(X+r*cos(j*1.047),Y+r*sin(j*1.047),Z-.154+rnd()*.15,r*.88,r*.92,r*1.26,pick([0x8e671d,0x597820,0x97821e]),3,0,0,0)
   const phase=rnd()*TAU
   // Each folded frond is built from slit, tapered leaflets on a curved spine.
   for(let n=0;n<13;n++){
    const a=n*2.39996+phase+rnd()*.27,dx=cos(a),dy=sin(a)
    const pitch=-.59+.116*n+.14*rnd()
    const L=min(len*(.89+.19*rnd()),(abs(d)+reach-5.51)/max(.25,-dy*m+.089))
    const col=n<5?pick([0x0e713b,0x128329,0x21812b]):n<10?pick([0x259125,0x4da423,0x28a32a]):pick([0x62be19,0x85bd26,0x5bb523])
    const pt=(u,t=0,tip=0)=>{
      const w=sin(PI*u)**.72
      let v=t*(.007+.174*w)*L+.06*L*sin(u*PI+a)*u
      let l=L*(1-.27*max(0,pitch))*(u+tip)
      return [X+dx*l-dy*v,Y+dy*l+dx*v,Z+L*(pitch*u+.345*sin(u*PI)-.19*u*u-.121*abs(t)*w+.057*t*sin(u*7+a)*w)]
    }
    for(let j=0;j<13;j++){
     let u=j/13,v=(j+1)/13
     for(let side of [-1,1]){
      let w=side*(.9+rnd()*.16),p=.15*sin(PI*u),q=.15*sin(PI*v)
      quad(pt(u),pt(v),pt(v,w,q-.014),pt(u,w,p+.008),tint(col,(side>0?1.05:.77)*(.91+.20*rnd())),3)
     }
     quad(pt(u,-.041),pt(u,.041),pt(v,.041),pt(v,-.041),0x9db732,3)
    }
   }
  },null,yaw(s))
 }
 let seq=0
 for(let m of [-1,1]){
   const positions=m<0?[-9,-1,6.9,15,24,33,42,50.7,59.1,67.7,76.7,85.6,94.1,102.6,111.1,120.3,129.2,138.2]:
      [-8.7,.5,9.4,18.6,27.3,36.7,47.7,57.6,68.8,80.2,95.7,104.6,113.2,121.7,130,138.7]
   for(let t of positions){
    const d=6.35+.4*rnd()
    palm(seq++,t,m*d,5.55+1.97*rnd(),1.08+.76*rnd(),1.47*rnd()-.71)
   }
 }
 for(let [t,d]of [[12,8.78],[24,-9.23],[44,-9.01],[60,-9.7],[101,-10.67],[128,8.24]])
  palm(seq++,t,d,4.69+1.44*rnd(),1.39,1.19)
 function tuft(s,d){
   part('Ocean Drive · dune '+seq++,ground(s,d),()=>{
    for(let i=0;i<6;i++){
     const a=i*2.39996,r=.29+.53*rnd()
     orb(r*cos(a),r*sin(a)*.55,.04,.41,.32,.25*rnd()+.11,pick([0x568d2d,0x8fb832,0x438432,0xc4b56e]),3,0,0,0)
    }
    for(let j=0;j<19;j++){
     const a=j*2.39996,dx=cos(a),dy=sin(a),x=.52*cos(j),h=.38+.54*rnd(),r=.23+.56*rnd()
     const A=[x,-.045,-.066],B=[x+r*.65*dx,r*.65*dy,h*.71]
     const tip=[x+r*dx,r*dy,h*.75]
     for(let m of [-1,1]){
      const edge=[B[0]-.098*m*dy,B[1]+.098*m*dx,h*.57]
      const c=m>0?0x99ba23:0x51952c
      triangle(A,B,edge,c,3);triangle(B,tip,edge,c,3)
     }
    }
   },null,yaw(s))
 }
 for(let [s,d]of [[.3,7.13],[7.6,-7.35],[26,-7.68],[35.4,7.11],[48.3,-7.41],[58.2,-8.2],[68.9,6.85],[85,-7.63],[101.5,-7.12],[120.1,-7.38],[131.2,7.27]])tuft(s,d)
 // Rescue hut. Local +Y faces the road. Stair stringers support the deck on
 // four splayed pilings. The shallow-pitched roof has a cantilevered visor.
 part('Ocean Drive · patrol hut',ground(55,-10.48),()=>{
   for(let m of [-1,1])for(let n of [-1,1]){
    const X=m*1.24,Y=n*.96
    rod([m*1.65,n*1.27,-.51],[X,Y,1.96],.116,white,8,.082,2)
    rod([m*1.51,n*1.20,.19],[-X,Y,1.78],.042,0xc32721,6)
    rod([m*1.55,n*1.21,.22],[X,-Y,1.75],.057,0xd5381a,6)
    box(X,Y,1.72,.24,.23,.51,red)
   }
   for(let i=0;i<18;i++)box(0,(i-8.5)*.173,1.93,3.65,.167,.099,i%2?0xeb9955:0xdb884c,0,2)
   for(let m of [-1,1]){
    box(0,m*1.55,1.897,3.81,.095,.21,white)
    box(m*1.83,0,1.89,.132,3.18,.2,red)
    for(let i=0;i<4;i++)box((i-1.5)*1.171,m*1.48,2.37,.055,.061,.787,white)
    for(let z of [2.23,2.72])box(0,m*1.48,z,3.61,.064,.066,white)
   }
   box(0,.267,2.523,2.665,1.88,1.103,red)
   box(0,.267,3.56,2.649,1.88,.987,0x105876,0,0,.71)
   for(let z of [2.05,3.04,4.03])box(0,.267,z,2.77,1.971,.07,white)
   for(let j=0;j<5;j++)box(0,.267,2.151+.167*j,2.674,1.887,.026,0xc1291e)
   for(let m of [-1,1]){
    for(let j=-2;j<=2;j++)box(j*.66,m*.946+.267,3.511,.054,.05,.924,white)
    for(let j=-1;j<=1;j++)box(m*1.342,.267+.929*j,3.554,.052,.064,.93,white)
    for(let [w,h] of [[.234,.746],[.752,.232]])box(0,m*.965+.267,2.558,w,.034,h,white)
   }
   for(let side of [-1,1]){
    const a=-side*.201
    box(side*.83,.22,4.241,1.741,2.812,.116,red,[0,-a,0])
    for(let j=0;j<7;j++)box(side*.83,.24+(j-3)*.436,4.325,1.742,.031,.043,0xc63226,[0,-a,0])
    for(let n of [-1,1])box(side*.83,.22+1.4*n,4.215,1.74,.102,.165,white,[0,-a,0])
    rod([-4.356,side*.533,-.15],[-1.81,side*.533,1.849],.082,cedar,8)
    rod([-4.288,side*.533,.753],[-1.795,side*.533,2.719],.048,white,8)
    for(let i of [0,4,8])box(-4.28+.31*i,side*.533,.397+.24*i,.054,.064,.859,white)
   }
   for(let j=1;j<=8;j++)box(-4.462+.31*j,0,j*.232,.322,1.151,.106,0xf2c08c,0,2)
   cyl(.842,1.398,4.232,.035,4.483,white,8)
   for(let j=0;j<8;j++){
    let pt=(i,z)=>[.84+i*.175,1.395+.135*sin(i*.881),z-.083*sin(i*.67)]
    quad(pt(j,6.459),pt(j+1,6.459),pt(j+1,5.683),pt(j,5.683),sun)
   }
   for(let i=0;i<24;i++){
    const p=j=>[1+.365*cos(j*TAU/24),1.534,2.477+.365*sin(j*TAU/24)]
    rod(p(i),p(i+1),.078,i%6<2?white:0xff6413,7)
   }
 },null,yaw(55))
 function umbrella(s,d,c,angle=0){
  part('Ocean Drive · sun shade '+seq++,ground(s,d),()=>{
   cyl(0,0,1.138,.035,2.516,white,9,.029)
   cyl(0,0,2.451,.053,.124,c,9,.04)
   const p=(a,r,z)=>[cos(a)*r,sin(a)*r,z]
   for(let n=0;n<12;n++){
    const a=TAU*n/12,b=TAU*(n+1)/12,shade=n%2?white:c
    rod(p(a,.021,1.831),p(a,.907,2.157),.011,white,5)
    rod(p(a,.017,2.374),p(a,1.408,1.925),.013,white,5)
    for(let [u,v,h,g]of [[0,.73,2.39,2.264],[.73,1.165,2.264,2.091],[1.165,1.41,2.091,1.935]])quad(p(a,u,h),p(a,v,g),p(b,v,g),p(b,u,h),shade)
    for(let j=0;j<4;j++){
     const edge=(i,t)=>p(a+(b-a)*i/4,1.412,1.936-t*(.095+.078*sin(i*PI/4)))
     quad(edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),shade)
    }
   }
   for(let m of [-1,1]){
    const x=m*.7
    for(let side of [-1,1]){
     box(x+.415*side,0,.18,.045,1.871,.057,white)
     for(let u of [-1,1])rod([x+.393*side,u*.76,-.132],[x+.393*side,u*.64,.18],.024,white,6)
    }
    box(x,0,.185,.812,1.858,.052,c)
    for(let j of [-1,1])for(let i of [.69,.816])box(x,j*i,.214,.816,.047,.013,white)
    cyl(x,.623,.322,.114,.689,white,10,.112,0,0,[0,PI*.5,0])
   }
  },null,yaw(s)+angle)
 }
 for(let [t,d,c]of [[16,-9.43,blue],[19,-9.66,red],[28,-8.9,sun],[46,-9.7,blue],[63,-8.58,sun],[93,-9.66,red],[97,-9.35,blue],[108,-9.24,sea],[112,-8.93,red]])umbrella(t,d,c,rnd()*.41-.2)
 // Racing dinghies have a ring-lofted hull, a curved mainsail and a smaller jib.
 function sail(id,x,y,a,r,hue){
  const g=part('Ocean Drive · sail '+id,[x,y,-1.014],()=>{
   const hull=(i,s,j)=>{
    const u=i/11
    const w=.884*(.021+sin(PI*u)**.697)*(1.2-.46*u)
    return [s*w*[0,.73,1,.95][j],(u-.5)*4.72,[-.315,.091,.483,.549][j]+.149*u*u]
   }
   for(let i=0;i<11;i++)for(let s of [-1,1]){
    for(let j=0;j<3;j++)quad(hull(i,s,j),hull(i+1,s,j),hull(i+1,s,j+1),hull(i,s,j+1),[teal,hue,white][j])
    quad(hull(i,s,3),hull(i+1,s,3),hull(i+1,0,3),hull(i,0,3),0xffd289)
   }
   box(0,-.31,.561,1.035,1.752,.145,0x10416b)
   for(let j=0;j<2;j++)box(0,-.27-.62*j,.654,1.203,.227,.086,white)
   cyl(0,.368,3.576,.049,6.152,white,7,.028)
   rod([0,-2.3,1.081],[0,.36,1.141],.041,teal,6)
   for(let s of [-1,1]){
    rod([0,s*2.209,.625],[0,.37,6.612],.011,white,5)
    const p=(i,j)=>{
     let t=i/10,u=j/6,r=s>0?1.717:2.581
     return [.338*sin(PI*u)*(1-t),.369+s*(.048+r*u*(1-t)),(s>0?.942:1.169)+t*(s>0?4.619:5.293)]
    }
    for(let i=0;i<10;i++)for(let j=0;j<6;j++){
      const col=s>0?([0,1,6].includes(i)?hue:white):i===3?sun:[0,1,5,6,7,8,9].includes(i)?hue:white
      quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),col)
    }
   }
  },null,a)
  g.scale.setScalar(r)
 }
 sail(1,-126,-26,-.645,1.11,red);sail(2,-119,-50,-.989,.814,blue)
 sail(3,-92,-79,-.928,1.35,sun);sail(4,-63,-81,.92,.856,red)
 sail(5,-39,-72,-.98,.974,blue);sail(6,-86,-10,-.85,.84,sun)
}
