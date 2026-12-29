import {glazing} from './interiors.mjs'
import {civicSign} from './civic-type.mjs'
import {shop,wordmark} from './signs.mjs'
import {civicwater} from './civicwater.mjs?v=11'
// Downtown extends the tram plaza to the east. Z-up. Street elevations are given by avenue().
const {PI,cos,sin,abs}=Math,tau=2*PI,half=PI/2,R=13,L=R*half
export function avenue(d,offset=0,z=0){
 if(d<0)return [34+d,-7.5+offset,z]
 if(d>L)return [47-offset,5.5+d-L,z+3.4+(d-L)*.172]
 const a=d/R,r=R-offset
 return [34+r*sin(a),5.5-r*cos(a),z+3.4*(d/L-.066*sin(2*a))]
}
export function downtown(T,k) {
 const {part,box,face,hoop,ring,rod,cyl,orb,quad,triangle,tint,curve,arc,sign}=k
 let seed=294
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296,choose=a=>a[Math.floor(rng()*a.length)]
 const ink=0x162239,iron=0x273b49,steel=0x5c6e7c,white=0xfdf5e3,bone=0xe9d4ae,sand=0xcdab83,
    red=0xa34530,terra=0x85382c,ochre=0xe79532,copper=0xac622e,green=0x24807a,gold=0xfbb947,
    glass=0x2e5169,aqua=0x81bdd0,slate=0x45516b,stone=0xbfafa3,road=0x575668
 const sides=[-1,1]
 function strip(d,e,a,b,h,c,fx=0){
    quad(avenue(d,a,h),avenue(e,a,h),avenue(e,b,h),avenue(d,b,h),c,fx)
 }
 function fascia(d,e,a,z1,z2,c,fx=0){
    quad(avenue(d,a,z1),avenue(e,a,z1),avenue(e,a,z2),avenue(d,a,z2),c,fx)
 }
 function grade(d,e){
   strip(d,e,-2.98,2.98,.006,road,5)
   for(let m of sides){
    strip(d,e,2.92*m,4.79*m,.141,stone,5)
    strip(d,e,2.92*m,3.08*m,.151,white,5)
    strip(d,e,2.651*m,2.713*m,.021,0xffedcc)
    fascia(d,e,2.92*m,.151,-.07,stone,5)
    fascia(d,e,4.79*m,.139,-.07,stone,12)
    strip(d,e,3.197*m,3.264*m,.144,sand)
    if(d>=0){
     strip(d,e,m*4.78,m*7.11,.12,stone,5)
     fascia(d,e,7.11*m,.12,-5.5,terra,12)
    }
   }
   strip(d,e,-2.936,2.936,-.039,iron)
 }
 part('Downtown · sea wall',[0,0,0],()=>{
    box(36.5,-.5,-1.02,37,33,1.911,0x8a7568,0,5)
    box(36.5,-17,-.58,37,.31,1.116,0x746e70,0,12)
    for(let i=0;i<16;i++){
      let x=19.121+i*2.321
      box(x,-17.186,-.539,.192,.228,1.071,stone,0,5)
      box(x,-17.22,-.107,.29,.277,.199,bone)
    }
    box(36.5,-17,-.064,37,.494,.146,stone,0,5)
    for(let j=0;j<2;j++){
      for(let i=0;i<10;i++)box(19.853+i*3.699,-16.674,j*.412+.416,3.704,.055,.072,iron)
      for(let i=0;i<30;i++)box(18.45+i*1.24,-16.674,.43,.072,.08,.86,iron)
    }
    for(let [x,y,w,h]of [[26,-.5,16,33],[44.5,-.5,21,33]])box(x,y,-.074,w,h,.148,0x928578,0,5)
 })
 part('Downtown · bayshore drive',[0,0,0],()=>{
   for(let d=-16;d<0;d++)grade(d,d+1)
   for(let i=0;i<48;i++)grade(i*L/48,(i+1)*L/48)
   for(let i=0;i<10;i++)grade(L+i,L+i+1)
   for(let d=-15;d<30;d+=2.035)for(let j=0;j<4;j++)strip(d+j*.27,d+(j+1)*.27,-.062,.062,.026,0xf9cb5e)
   for(let x of [-12.92,-2.12,10.49,L+3.7])for(let i=-5;i<6;i++)strip(x,x+.91,i*.482-.133,i*.482+.133,.034,white)
   for(let m of sides)for(let d=-14;d<30;d+=1.088)strip(d,d+.012,3.12*m,4.47*m,.151,steel)
 })
 const brick=(x,y,z,w,d,h,c=red)=>box(x,y,z,w,d,h,c,0,12)
 const limestone=(x,y,z,w,d,h,c=bone)=>box(x,y,z,w,d,h,c,0,5)
 function panes(x,y,z,w,h,cols=2,c=white,col=glass){
   box(x,y,z,w+.109,.086,h+.125,c)
   box(x,y-.052,z,w,.056,h,ink)
   box(x,y-.089,z,w-.053,.033,h-.067,col,0,glazing(k,x,z,w,h),.33)
   if(cols>1)for(let j=1;j<cols;j++)box(x+(j/cols-.5)*w,y-.117,z,.044,.029,h,c)
 }
 function oculus(x,y,z,r){
   face(x,y,z,r+.117,.157,0x744437,24)
   face(x,y-.082,z,r,.044,glass,24,glazing(k,x,z,r*2,r*2,'CIVIC'))
   hoop(x,y-.132,z,r,.063,white,1,.02,24)
   box(x,y-.146,z,r*1.951,.074,.061,white,0,1)
   box(x,y-.146,z,.062,.074,r*1.951,white,0,1)
 }
 function hip(x,y,z,w,d,h,c=slate,t=.29){
   const W=w*t,D=d*t
   for(let s of sides){
     quad([x-w/2,y+s*d/2,z],[x+w/2,y+s*d/2,z],[x+W/2,y+s*D/2,z+h],[x-W/2,y+s*D/2,z+h],c,5)
     quad([x+s*w/2,y-d/2,z],[x+s*w/2,y+d/2,z],[x+s*W/2,y+D/2,z+h],[x+s*W/2,y-D/2,z+h],c,5)
     for(let q of sides)rod([x+s*w/2,y+q*d/2,z],[x+s*W/2,y+q*D/2,z+h],.043,steel,6)
     for(let j=1;j<9;j++){
      const r=j/9,dx=(w*(1-r)+W*r)*.5,dy=(d*(1-r)+D*r)*.5
      box(x,y+s*dy,z+r*h,2*dx,.049,.033,tint(c,.811))
      box(x+s*dx,y,z+r*h,.049,2*dy,.033,tint(c,.811))
     }
   }
   box(x,y,z+h,W,D,.078,steel)
 }
 function pillar(x,y,z,height,w=.766){
   limestone(x,y,z+height*.5,w,w,height,0xbea789)
   for(let s of sides)for(let q of sides){
     brick(x+s*(w*.5-.052),y+q*(w*.5-.052),z+height*.5,.127,.127,height,0x894336)
     for(let j=0;j<12;j++)brick(x+s*(w*.5-.076),y+q*(w*.5-.076),z+height*(j+.5)/12,.218,.218,.119,0x8c4131)
   }
   for(let a of [.11,height-.11])box(x,y,z+a,w+.191,w+.191,.221,iron)
   for(let a of [.265,height-.265])box(x,y,z+a,w+.119,w+.119,.087,steel)
 }
 part('Downtown · Redbrick Court',[26.63,7.64,0],()=>{
   brick(0,3.329,4.779,15.28,6.54,9.555,0x963b2c)
   brick(0,2.578,11.056,4.272,4.465,4.754,terra)
   hip(0,2.572,13.482,4.669,4.754,2.947,slate,.12)
   for(let z of [11.816,12.344,13.311]){
    box(0,2.575,z,4.543,4.604,.147,bone)
    box(0,2.575,z-.147,4.408,4.596,.114,ink)
   }
   for(let m of [-1,0,1])panes(m*1.193,.321,12.845,.591,.726,2,bone,0x365677)
   for(let s of sides){
    brick(4.929*s,1.471,2.065,5.476,4.298,4.127,0x9f4031)
    for(let j=0;j<3;j++){
     let z=.876+j*1.19
     panes(5.552*s,-.699,z,2.658,.703,5,white,0x347187)
     panes(3.399*s,-.699,z,.535,.681,2,bone,0x3b7584)
     for(let i=0;i<3;i++)panes((3.93+1.386*i)*s,.018,4.774+j*1.167,.604,.475,2,white,0x3a7685)
    }
    for(let z of [.127,4.135,7.75]){
      box(4.923*s,1.466,z,5.718,z>5?3.214:4.529,.161,z>5?bone:iron)
      box(4.923*s,1.466,z+.118,5.557,z>5?3.177:4.467,.076,steel)
    }
    brick(s*5.035,2.374,8.768,5.236,5.047,1.879,terra)
    for(let x of [3.877,6.214])oculus(s*x,-.178,8.789,.472)
    hip(s*5.034,2.377,9.675,5.404,5.282,1.554,0x4a6670,.338)
    // The upper central bay projects past both side wings.
    pillar(s*1.557,-.893,4.347,4.047,1.254)
    for(let y of [-.862,-3.087])pillar(s*1.853,y,0,4.089,.714)
    brick(s*2.388,.126,2.164,.921,1.576,4.306,terra)
    box(s*2.386,.115,2.784,1.044,1.628,.196,ink)
    box(s*2.386,.115,1.47,1.044,1.628,.196,ink)
   }
   brick(0,.36,9.339,5.248,4.276,1.981,0x9f4734)
   for(let x of [-1.18,1.18])oculus(x,-1.798,9.357,.488)
   hip(0,.373,10.32,5.486,4.553,2.18,0x56717d,.303)
   box(0,.33,8.265,5.786,4.767,.188,iron)
   box(0,.33,8.418,5.893,4.877,.141,bone)
   for(let j=0;j<3;j++)panes(0,-.039,4.899+j*1.091,1.53,.688,4,bone)
   for(let j=0;j<3;j++)box(0,-1.534,4.044+.115*j,5.049-.122*j,4.877-.111*j,.137,[bone,iron,steel][j])
   box(0,-1.83,4.457,4.459,3.633,.133,0x4d6665)
   for(let j=-9;j<=9;j++)box(j*.226,-1.867,4.534,.033,3.617,.058,steel)
   for(let j=0;j<3;j++)box(0,-.603,.103+j*.139,3.293-.043*j,2.391-j*.379,.132,stone,0,5)
   box(0,-.088,1.731,3.156,.339,2.978,ink)
   for(let s of sides){
    brick(s*.696,-.287,1.647,1.338,.239,2.365,0x8c3b28)
    box(s*.711,-.419,1.646,1.109,.075,2.17,0x6e3528)
    for(let z of [1.163,2.153])brick(s*.712,-.47,z,.959,.043,.832,0x93432d)
    box(s*.148,-.49,1.61,.066,.107,.424,gold)
   }
   box(0,-.283,3.382,2.892,.275,.755,iron)
   box(0,-.439,3.378,2.579,.092,.55,0x655042)
   civicSign(k,'CITY HALL')
 })
 part('Downtown · courthouse apron',[27,-.359,0],()=>{
   for(let j=-5;j<=8;j++)for(let i=-8;i<8;i++){
      const x=i+.5+.5*(j%2),y=j*.82
      if(x*x+y*y<7.681)continue
      box(x,y,.029,.986,.806,.059,tint(0xd1bda6,.893+rng()*.138),0,5)
   }
   for(let i=0;i<44;i++){
     let a=i*tau/44,b=(i+.986)*tau/44,p=(a,r)=>[r*cos(a),r*sin(a),.072]
     quad(p(a,1.963),p(b,1.963),p(b,3.376),p(a,3.376),i%2?0xe2c4a0:0xcba889,5)
   }
   ring(0,0,.076,3.357,.045,0x976455,0,0,.026,52)
   ring(0,0,.079,3.187,.044,0xecd6b4,0,0,.03,52)
   for(let j=0;j<32;j++)box(3.076*cos(tau*j/32),3.076*sin(tau*j/32),.086,.11,.112,.021,0x79493d,tau*j/32+PI/4)
 })
 civicwater(T,k)
 const schemes=[
   [0x98513a,0x603528,0xe4cfab,0x286482],[0x79626b,0x453b48,0xbdabaa,0x2c6176],
   [0xb39c74,0x724f3d,0xeacfa8,0x224b6f],[0x8c4632,0x6e2821,0xe7be88,0x315873],
   [0x6e7164,0x484840,0xc9b694,0x336e82],[0x9e6850,0x5f3f36,0xe8cdb0,0x27546e],
   [0x77483e,0x493b3f,0xd1c7a7,0x2b4b6b],[0x2c5c5d,0x184347,0xa98458,0x254368]
 ]
 function store(idx,X,Y,z,yaw,w,d,n,scheme,label,mode=0){
  const [wall,trim,lintel,blue]=schemes[scheme],h=3.02+n*1.587
  part('Downtown · '+idx+' '+label,[X,Y,z],()=>{
   brick(0,d*.5,(h-z-1.422)*.5,w,d,h+z+1.422,wall)
   for(let m of sides){
    if(mode!==2){
     box(m*(w*.5-.139),-.053,h*.5,.197,.188,h,trim)
     for(let j=0;j<2;j++)box(m*(w*.5-.139),-.129,.273+j*2.224,.273,.17,.246,lintel)
    }
   }
   for(let [Z,m,r,c] of [[h+.131,.282,.172,trim],[h-.116,.221,.176,lintel],[2.978,.254,.093,trim],[2.827,.185,.089,lintel]]){
      box(0,(idx>=3&&idx<=5?d*.452:d*.48),Z,w+.071,d+m*1.71,r,c)
   }
   if(n>=5){
    box(0,d*.546,h+.5,w*.68,d*.614,.815,wall,0,12)
    box(0,d*.546,h+.955,w*.735,d*.663,.141,lintel)
    box(w*.227,d*.612,h+1.271,w*.145,d*.289,.652,steel)
    if(idx%2)cyl(0,d*.557,h+1.811,.042,1.696,ink,7,.016)
   }
   let bays=Math.max(2,Math.floor(w/1.412)),span=(w-.478)/bays
   for(let f=0;f<n;f++){
    let Z=3.763+f*1.587
    if(mode===2){
     box(0,-.112,Z,w-.048,.15,1.192,trim)
     for(let j=0;j<bays;j++){
      let x=(j+.5-bays/2)*span
      box(x,-.205,Z,span-.088,.087,1.057,blue,0,glazing(k,x,Z,span,1.07,'OFFICE'),.419)
      box(x,-.257,Z,span*.024,.026,1.086,steel)
     }
     box(0,-.111,Z+.699,w+.029,.168,.054,lintel)
    }else{
     for(let i=0;i<bays;i++){
      const x=(i+.5-bays/2)*span,width=span*(mode===0?.584:.763)
      panes(x,-.062,Z,width,.966,2,lintel,blue)
      if(mode===1||mode===3){
       box(x,-.121,Z-.575,width+.193,.318,.108,lintel)
       box(x,-.123,Z+.613,width+.194,.236,.129,trim)
       box(x,-.176,Z+.675,width*.733,.212,.072,lintel)
       box(x,-.223,Z+.586,.158,.131,.23,ochre)
      }
      if(mode===3){
       triangle([x-width*.64,-.251,Z+.518],[x+width*.64,-.251,Z+.518],[x,-.251,Z+.882],lintel,5)
       for(let s of sides)rod([x,-.276,Z+.883],[x+s*width*.635,-.276,Z+.514],.054,trim,6)
      }
     }
     if(!mode||mode===3)box(0,-.048,Z-.707,w,.113,.093,trim)
    }
   }
   // Street-level display bays with inset twin doors and pull handles.
   box(0,-.072,1.243,w-.371,.091,2.614,trim)
   const bays0=Math.max(3,Math.floor(w/1.067)),col=(w-.536)/bays0
   for(let i=0;i<bays0;i++){
    const x=(i+.5-bays0/2)*col
    box(x,-.136,1.002,col-.075,.045,3.169,i%2?blue:tint(blue,1.079),0,glazing(k,0,1.013,w-.419,2.62,label),.384)
    box(x-col*.5,-.139,1.028,.062,.064,3.201,lintel)
    if(Math.abs(i+.5-bays0/2)<.891){
     box(x+.228,-.238,1.059,.044,.087,.399,ochre)
     for(let z of [.829,1.264])box(x+.228,-.191,z,.052,.143,.066,gold)
    }
   }
   box(0,-.169,2.057,w-.351,.047,.041,lintel)
   shop(k,idx,w)
  },null,yaw)
 }
 // West edge faces the central fountain. Keep the station's access street clear.
 store(1,20.185,-1.13,.123,half,5.846,1.974,5,1,'BOOKS',3)
 store(2,20.185,4.642,.123,half,5.683,1.974,6,2,'STORES',0)
 // Storefront row between the main road and the seawall.
 for(let i=0;i<3;i++)store(3+i,20.711+5.314*i,-12.181,.138,PI,5.316,4.263,[3,4,5][i],[3,2,5][i],['FOOD','POST','HOTEL'][i],[1,3,0][i])
 for(let s of sides){
   const n=s>0?3:5,theta=half/n,r=R-s*4.919,w=2*r*sin(.5*theta)
   for(let i=0;i<n;i++){
     let a=theta*(i+.5),d=a*R,[x,y,z]=avenue(d,s*4.919)
     let idx=(s>0?10:18)+i
     let label=s>0?['MARKET','SHOES','FILM'][i]:['BELLE','BANK','TICKETS','METRO','WEST'][i]
     const h=s>0?[4,6,5][i]:[5,4,6,5,4][i]
     const c=s>0?[2,4,3][i]:[1,7,2,7,6][i]
     store(idx,x,y,z+.157,a+(s<0?PI:0),w+.089,s>0?3.866:3.16,h,c,label,s>0?[1,0,1][i]:[0,2,1,2,0][i])
     if(s<0)part('Downtown · outer corners '+idx,[0,0,0],()=>{
       // A radial wedge infills the flared outside edge of the curved row.
       const a=i*theta,b=(i+1)*theta,W=22.028
       const v=(s,r,h)=>[34+sin(s)*r,5.5-cos(s)*r,h]
       const t=3.02+h*1.587+z
       quad(v(a,W,-1.479),v(b,W,-1.479),v(b,W,t),v(a,W,t),schemes[c][0],12)
       for(let m of [a,b])quad(v(m,W,-1.497),v(m,18.179,-1.497),v(m,18.179,t),v(m,W,t),schemes[c][0],12)
       quad(v(a,W,t),v(b,W,t),v(b,18.161,t),v(a,18.161,t),steel,5)
       for(let j=0;j<h;j++)quad(v(a,W+.082,t-1.221-j*1.587),v(b,W+.082,t-1.221-j*1.587),v(b,W+.082,t-.531-j*1.587),v(a,W+.082,t-.531-j*1.587),glass)
     })
   }
   for(let i=0;i<2;i++){
     let d=L+2.366+4.742*i
     let [x,y,z]=avenue(d,s*4.84)
     store(24+i+(s>0?2:0),x,y,z+.142,s*half,4.744,s>0?6.32:3.119,(s>0?4:5)+i,s>0?[2,1][i]:[7,0][i],s>0?['SPORT','TEA'][i]:['BANK','DINER'][i],s>0?1:2)
   }
 }
 store(28,41.744,18.297,5.266,half,6.054,5.99,6,3,'GRAND HOTEL',3)
 part('Downtown · crest foundation',[47,15.5,0],()=>{
    box(0,3,2.514,12.932,6.051,5.168,stone,0,12)
    box(7.263,2.871,8.531,4.02,6,17.32,red,0,12)
    for(let j=0;j<6;j++){for(let l of [-1,0,1])box(5.206,3+1.67*l,6.426+j*1.784,.17,1.159,1.147,glass,0,5,.43);box(5.12,3,7.059+j*1.784,.233,6,.095,bone)}
 })
 // Long-distance silhouettes stay behind the traversable streets.
 part('Downtown · taller blocks',[0,0,0],()=>{
    for(let i=0;i<4;i++){
     let X=20.485+i*4.472,H=9.378+rng()*10.78
     box(X,18.587,H*.5-.197,4.54,5.213,H+2.173,choose([0x694742,0x8c8c85,0x847e77,0x7d6554]),0,12)
     box(X,18.399,H+1.512,3.889,4.27,1.318,steel)
     box(X,18.341,H+2.462,2.479,3.554,.762,0x767886)
     box(X,18.278,H+3.662,.081,.092,2.445,iron)
     for(let j=0;j<H-2;j++){
       box(X,15.915,1.861+j,4.268,.161,.529,0x284357,0,glazing(k,X,1.861+j,4.31,.61,'OFFICE'))
     }
     for(let j=-2;j<=2;j++)box(X+j*.784,15.816,1.121+H*.48,.169,.114,H-.829,0x976f5a)
    }
    for(let i=0;i<6;i++){
     let Y=-12.186+i*5.128,H=(i===0?16.214:9.469+13*rng())
     box(57.82,Y,H*.5-.31,5.779,5.219,H+2.019,choose([0x9d674e,0x82716c,0xcdb78c]),0,12)
     box(57.857,Y,H+.86,5.992,5.441,.472,stone)
     box(57.713,Y,H+1.75,4.378,4.581,1.047,steel)
     for(let j=0;j<H-2;j++)box(54.914,Y,2.13+j,.118,4.816,.533,0x2e4a56,0,glazing(k,-Y,2.13+j,4.82,.61,'OFFICE',-1))
     for(let j=-2;j<=2;j++)box(54.816,Y+j*.98,1.229+H*.48,.116,.122,H-.778,0x926857)
    }
 })
 // A convex wall turns the corner between the uphill street and the fountain.
 part('Downtown · rotunda',[35.93,-.36,0],()=>{
   const r=3.004,h=10.781
   cyl(0,0,h*.5,r,h,0x75554c,40,r,12)
   cyl(0,0,h+1.248,r+.013,2.497,0xb48258,40,r+.013,12)
   for(let j=0;j<6;j++){
    let z=1.611*j+2.526
    cyl(0,0,z,r+.079,.09,0xbc9b7b,40,r+.079,5)
    cyl(0,0,z+.096,r+.067,.068,0x463a42,40)
   }
   for(let z of [10.621,10.878,12.981,13.266])cyl(0,0,z,r+.107,.176,0x4d5059,40)
   for(let j=0;j<6;j++){
    const a=-2.689+j*.506,x=3.006*sin(a),y=-3.006*cos(a)
    part('Downtown · rotunda bay '+j,[x,y,0],()=>{
      for(let i=0;i<5;i++){
       let z=3.398+i*1.611
       panes(0,.002,z,.826,.971,2,white,0x286579)
       box(0,-.095,z-.565,1.088,.237,.086,0xb69975)
      }
      panes(0,.013,1.229,1.294,2.095,2,bone,glass)
      box(0,-.119,2.308,1.507,.141,.451,0x134644)
      for(let d of [-1,1])box(0,-.202,2.308+.207*d,1.502,.061,.047,0xe2b157)
      for(let n=-1;n<=1;n++){
       box(n*.469,-.205,2.299,.163,.047,.163,0xdea949,[0,.7854,0])
       box(n*.469,-.239,2.299,.086,.027,.086,0x143c3b,[0,.7854,0])
      }
    },null,a)
   }
 })
 // Northern inner faces fill out the back of the arcade.
 for(let n=0;n<2;n++)store(37+n,35.79,5.385+5.29*n,0,-half,5.312,3.126,5+n,[0,4][n],['ARCADE','BAY'][n],n?2:1)
 part('Downtown · marquee',[35.796,4.901,11.271],()=>{
   for(let s of sides)box(.084,s*1.731,.624,.146,.213,2.036,ink)
   box(0,0,1.782,4.821,.277,2.489,iron)
   for(let z of [.673,2.873])box(0,-.17,z,4.628,.086,.103,gold)
   box(0,-.157,1.774,4.651,.103,2.052,0xffe7a3,0,1)
   wordmark(k,'Spritz',0,-.217,1.783,4.26,1.582)
   for(let i=0;i<15;i++)for(let z of [.663,2.885])face(-2.165+i*.309,-.232,z,.041,.071,0xffec99,10,1)
 },null,-1.059)
 function streetscape(i,d,s){
   const a=Math.max(0,Math.min(half,d/R))
   part('Downtown · fixture '+i,avenue(d,3.429*s,.147),()=>{
    cyl(0,0,.304,.138,.594,iron,8,.113)
    cyl(0,0,1.832,.075,2.737,steel,10,.056)
    for(let z of [.141,.469,2.647,3.101])cyl(0,0,z,.099,.084,copper)
    box(0,-s*.389,3.126,.094,.927,.112,iron)
    box(0,-s*.668,3.052,.286,.693,.108,iron)
    box(0,-s*.699,2.979,.237,.563,.055,0xffefbf,0,1)
    rod([0,0,2.617],[0,-s*.693,3.074],.04,steel,7)
    if(i%2) {
      box(0,0,1.934,.224,.52,.623,iron)
      for(let j=0;j<3;j++){
       let z=1.768+j*.164
       rod([-.103,0,z],[-.179,0,z],.069,j===2?0xff5548:0x361924,12,.069,1)
      }
    }
   },null,a)
 }
 for(let [i,[d,m]]of [[-14.186,1],[-10.666,-1],[-1.53,-1],[6.63,-1],[5.291,1],[11.618,-1],[13.473,1],[19.333,-1],[25.741,1],[27.839,-1]].entries())streetscape(i,d,m)
 // Rugged masonry builds out the back of the waterfront shop row.
 part('Downtown · quay warehouses',[0,0,0],()=>{
   for(let i=0;i<3;i++){
    let x=20.711+5.314*i
    for(let j=0;j<3+i;j++){
     const z=1.104+j*1.565
     for(let q of [-1,0,1])panes(x+q*1.461,-16.464,z,.869,1.038,2,bone,0x2f6074)
     box(x,-16.507,z+.686,5.301,.167,.099,0xba9775)
    }
    box(x,-16.48,6.087+i*1.547,4.817,.136,.991,[0x893a26,0xffefcd,0x0d2542][i])
    wordmark(k,['Skipper','ZipPost','Vista'][i],x,-16.565,6.084+i*1.547,3.65,.889)
   }
 })
 // Bay-facing return elevations. Each façade turns with the road rather than floating over it.
 for(let i=0;i<4;i++){
   const a=PI*(i+.5)/10,r=21.84,angle=a,h=[5,4,6,5][i],X=34+r*sin(a),Y=5.5-r*cos(a)
   const [wall,trim,lintel,col]=schemes[[1,7,2,7][i]]
   part('Downtown · ocean elevation '+i,[X,Y,0],()=>{
     let w=6.801,b=avenue(a*R)[2],H=b+3.156+h*1.587
     brick(0,.208,H*.5-.48,w,.568,H+1.25,wall)
     for(let s of sides){
       box(3.07*s,-.124,H/2,.312,.182,H,trim)
       for(let j=0;j<7;j++)box(3.071*s,-.176,1.024+j*1.429,.334,.22,.075,lintel)
     }
     for(let j=0;j<h+1;j++){
       let Z=H-1.104-j*1.587
       for(let n=0;n<4;n++){
         let x=1.403*(n-1.5)
         panes(x,-.111,Z,.979,.949,2,lintel,col)
         box(x,-.224,Z-.559,1.188,.198,.094,lintel)
       }
       box(0,-.123,Z+.691,w,.166,.092,trim)
     }
     box(0,-.113,.397,w,.221,.876,stone,0,5)
     box(0,-.113,H+.023,w+.099,.309,.163,lintel)
     box(0,-.096,H-.197,w+.043,.283,.108,trim)
     if(i===0){
        let y=.558
        for(let x of [-2.63,2.63])box(x,y,H+.886,.133,.176,1.861,iron)
        box(0,y-.186,H+1.073,5.623,.251,1.198,ink)
        box(0,y-.342,H+1.073,5.369,.077,.992,0xfeebc9,0,1)
        wordmark(k,'Citrus',0,y-.4,H+1.085,4.3,.944)
     }
   },null,angle)
 }
 part('Downtown · harbour offices',[0,0,0],()=>{
   // Enclose the triangular land left where the boulevard bends away from the quay.
   for(let n=0;n<3;n++){
     let w=[3.857,4.273,4.345][n],d=[1.481,5.481,6.333][n],x=[44.185,48.278,52.591][n],z=[7.442,9.214,12.156][n],y=-16.226
     brick(x,y+d*.5,z*.5,w,d,z,[0x934638,0xb48e68,0x845c44][n])
     for(let Z of [.386,2.193,z-.316,z+.037])box(x,y+d*.5,Z,w+.137,d+.283,.161,Z<1?stone:bone)
     for(let i=0;i<Math.floor(z/1.516);i++){
       for(let j=-1;j<=1;j++)panes(x+j*1.191,y-.053,1.253+i*1.516,.872,.871,2,bone,glass)
       if(i>1)for(let m of sides)box(x+m*w*.421,y-.107,.779+i*1.516,.119,.226,.742,copper)
     }
     box(x,y+d*.517,z+.497,w*.654,d*.579,.879,steel)
     box(x,y+d*.517,z+.955,w*.738,d*.633,.099,ink)
     if(n!==0){
       for(let j=0;j<5;j++){
         box(x-w*.5-.058,y+d*.5,z-.981-j*1.428,.155,d*.866,.771,glass,0,glazing(k,-y-d*.5,z-.981-j*1.428,d*.9,.784,'OFFICE',-1))
         box(x-w*.5-.058,y+d*.5,z-1.497-j*1.428,.183,d*.917,.091,bone)
       }
       box(x-.885,y+d*.5,z+1.716,.083,.104,2.411,iron)
     }
   }
 })
 // Back-office windows and parcel doors on the last pair of exposed block returns.
 for(let i=0;i<2;i++)part('Downtown · rear store '+i,[18.201,-1.13+5.772*i,0],()=>{
   for(let n=0;n<6+i;n++){
    for(let j=-1;j<=1;j++){
     const x=1.641*j
     panes(x,-.04,1.643+n*1.565,.901,1.053,2,bone,glass)
     box(x,-.067,1.024+n*1.565,1.148,.143,.089,steel)
    }
   }
 },null,-half)
 part('Downtown · south boundary',[0,0,0],()=>{
   for(let j=0;j<10;j++){
     box(57.807,-14.862,1.058+j*1.492,5.625,.291,.172,bone)
     for(let q=-1;q<=1;q++)panes(57.793+q*1.641,-14.929,1.745+j*1.492,1.027,.973,2,steel,glass)
   }
   box(57.926,.102,-.826,5.932,30.21,1.617,stone,0,12)
 })
 return [
  ['d-overview','Downtown',[33.862,-17.571,37.878],[35.613,-.325,1.921],53,'The road curves uphill from the waterfront past the fountain court.',[32.364,-17.169,39.993],[34.392,-1.15,.432],78],
  ['d-court','City Hall',[31.214,-8.843,1.55],[25.178,3.022,5.008],56,'The civic entrance, stepped roof and fountain from the avenue.',[33.346,-7.957,1.585],[26.12,3.244,4.155],72],
  ['d-fountain','Civic fountain',[20.743,-3.228,1.448],[28.931,2.289,3.65],58,'A reverse view past the fountain across the shops.',[21.483,-3.996,1.523],[28.551,.702,2.58],68],
  ['d-rise','Market bend',[33.225,-7.231,1.732],[41.798,-6.238,3.461],58,'The flat crossing gives way to the uphill shopfronts.',[30.486,-7.891,1.594],[41.721,-5.673,3.071],69],
  ['d-avenue','Hotel hill',[44.654,-2.361,2.947],[47.207,8.73,6.973],61,'Climb past the cinema and the Arcadia to reach the new avenue.',[45.752,-1.226,3.232],[47.324,9.375,6.527],67],
  ['d-canopy','City Hall entrance',[25.553,2.675,1.613],[26.682,6.332,2.268],63,'A sheltered close shot under the projecting stone canopy.',[25.859,2.184,1.48],[26.738,5.946,2.055],67],
  ['jets','Fountain jets',[29.6,-7.341,1.417],[26.033,-.68,1.909],45,'Sixteen streams arc around the central spray and land in the outer pool.',[29.83,-5.094,1.45],[27,-.359,1.75],81],
  ['paper','Paper Moon',[25.13,-2.58,1.62],[20.18,-1.04,1.825],43,'Orbit across the front window. The bookshelves shift behind the brass handles.',[27.1,-2.57,1.63],[20.18,-1.06,2.19],64],
  ['quay','Quay shops',[23.72,-5.51,1.548],[23.42,-12.181,1.932],53,'Skipper and ZipPost face the avenue along the seawall.',[22.34,-5.46,1.48],[20.60,-12.181,2.17],64],
  ['cinema','Tivoli',[46.59,1.461,4.129],[41.964,3.351,5.322],55,'The cinema marquee projects above the pavement near the bend.',[47.93,2.24,4.23],[41.965,3.426,5.517],79]
 ]
}
