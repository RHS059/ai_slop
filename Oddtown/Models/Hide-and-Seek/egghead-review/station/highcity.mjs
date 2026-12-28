// North of the old town the avenue opens into a double row of arcades.
// Base datum = street elevation at the crest. The flying road passes above the tree-lined boulevard.
import {glazing} from './interiors.mjs'
import {wordmark} from './signs.mjs'
import {lettering} from '../carrier/type.mjs'
const {sin,cos,PI,floor,max,min,hypot}=Math
const ground=5.095,step=.162,base=ground+step
const navy=0x102a42,coal=0x243a48,ivory=0xffefc7,brass=0xd29138,gold=0xffc65e,black=0x141d35
const zinc=0x668398,iron=0x2a5360,teal=0x208881,grey=0x8a909c
const pair=[-1,1],quarter=PI*.5
// Each glazed bay has its own UV origin. The reveal from the mullions stays
// on the outside of the window while slats, floors and lamps move in depth.
function officeGlass(mat){
 const anchor='  float fog=1.-exp(-haze*max(0.,dist-10.));'
 if(mat.fragmentShader.includes('/* office panes */'))return
 mat.fragmentShader=mat.fragmentShader.replace(anchor,`
  /* office panes */
  if(pattern>=71.&&pattern<=74.) {
    vec2 pane=vec2(F.y*40.,(F.x-pattern)*100.);
    vec2 dx=max(vec2(.001),fwidth(pane));
    vec2 xy=fract(pane),cell=floor(pane);
    vec2 g=min(xy,1.-xy);
    vec3 along=normalize(cross(vec3(.0,.0,1.),n));
    float forward=max(.13,dot(v,n));
    vec2 sight=vec2(dot(v,along),v.z)/forward;
    vec2 back=xy-.47*sight;
    vec2 corner=max(.0*xy,abs(back-.5)-.5);
    float unit=hash(cell+floor(dot(P,n))*3.1);
    float closed=smoothstep(.34,.38,unit);
    float blind=.82-.64*fract(unit*32.1);
    float sunlit=step(.56,fract(62.1*unit));
    vec3 ref=reflect(-v,n);
    float skyline=.021+.316*hash(floor(29.*ref.xy));
    float sky=smoothstep(skyline-.071,skyline+.024,ref.z+.006*P.z);
    vec3 reflection=mix(vec3(.05,.16,.21),mix(vec3(.37,.68,.93),vec3(1.,.56,.32),sundown),sky);
    vec3 interior=mix(C*.86,C*1.53,unit)*mix(1.,.55,sundown);
    float occ=sundown*sunlit;
    interior=mix(interior,mix(vec3(.94,.50,.21),vec3(.99,.86,.59),unit),occ*.89);
    if(max(corner.x,corner.y)>.0){
      interior*=mix(.52,1.22,step(back.y,.0));
      if(back.y>1.&&abs(xy.x-.5)<.29&&abs(back.y-1.23)<.06)
        interior+=vec3(.38,.31,.21)*(.31+occ);
    }else{
      if(back.y<.33&&abs(back.x-.52)<.38)interior*=.54;
      if(back.x>.91||back.x<.096)interior*=.65;
    }
    if(xy.y-.04*sight.y>blind&&closed>.1){
      interior=mix(interior,mix(vec3(.43,.57,.6),vec3(.94,.71,.42),occ),.53);
      interior*=.93+.07*cos(67.*xy.y);
    }
    vec3 glass=mix(interior,reflection,.23+.29*rim);
    glass+=lightColor*(.19*pow(gloss,24.)+.027)*shade;
    glass+=vec3(.039,.07,.092)*smoothstep(.62,.69,fract(xy.y-.66*xy.x+.63*ref.x));
    vec2 borders=smoothstep(vec2(.018,.092)-.55*dx,vec2(.04,.16)+.55*dx,g);
    vec3 frame=mix(vec3(.05,.104,.143),C*1.35,step(.048,g.y));
    if(g.y<.044&&xy.y<.5)frame=vec3(.079,.142,.174);
    if(pattern>71.){
      vec3 stone=pattern==72.?vec3(.88,.76,.55):pattern==73.?vec3(.72,.36,.24):vec3(.77,.81,.76);
      stone*=mix(bounce*.91,bounce*1.12,t)+lightColor*shade*(.59*sun+.045);
      stone*=.83+.22*coarse+.121*fine;
      stone*=.918+.134*hash(floor(vec2(2.*pane.x,5.*pane.y)));
      vec2 wide=smoothstep(vec2(.087,.121)-.46*dx,vec2(.099,.141)+.46*dx,g);
      vec2 narrow=smoothstep(vec2(.12,.161)-.46*dx,vec2(.128,.172)+.46*dx,g);
      frame=mix(stone,vec3(.056,.091,.103),wide.x*wide.y);
      if(xy.y<.139&&g.y>.082&&g.x>.057&&g.x<.443)frame*=1.38;
      borders=narrow;
      glass*=.82;
    }
    c=mix(frame,glass,borders.x*borders.y);
    c*=.83+.17*shade;
  }
`+anchor)
 mat.needsUpdate=true
}
export function highcity(T,k){
 const {part,quad,box,cyl,rod,orb,face,hoop,triangle,tint}=k
 if(!k.type) lettering(T,k)
 let seed=709135
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const pick=a=>a[floor(rand()*a.length)]
 const at=(name,x,y,z,fn,yaw=0)=>part('High City · '+name,[x,y,z],fn,null,yaw)
 const palette=[
 // masonry, narrow ribs, cornice, spandrel, glazing
 [0xe0c799,0xffe6bd,0xa39276,0x846346,0x214b66],
 [0x9eabb3,0xd8e5db,0x597280,0x18354a,0x175772],
 [0x587984,0xc3ccbe,0x274558,0x102f42,0x12607c],
 [0xb15c36,0xffcf82,0x412e3a,0x4c3940,0x225471],
 [0xd8d0c0,0xf1ebe2,0x87abaf,0x4b7172,0x206679],
 [0xa39a88,0xe0d1ac,0x5c544c,0x482d39,0x273d60],
 [0x48777c,0xe0cd93,0x21354a,0x153247,0x1a5066],
 [0xe5b26b,0xffe8bc,0x8b644c,0x58493d,0x235679]
 ]
 function tree(x,y,z,s=1,slim=false){
   const tone=pick([0x70ad3d,0x39854e,0x189473,0x76aa39,0x167260])
   cyl(x,y,z+s*.74,.103*s,s*1.49,0x865333,6,.069*s,2)
   if(slim){
     for(let i=0;i<6;i++){
       let X=x+.13*s*cos(i*2.4),Y=y+.13*s*sin(i*2.4)
       let w=(.49-.038*i)*s
       orb(X,Y,z+s*(1.17+i*.223),w,w,.594*s,tint(tone,.85+i*.071),3,0,0,1)
     }
   }else{
     for(let i=0;i<4;i++)orb(x+.363*s*cos(i*2.35),y+.361*s*sin(i*2.35),z+(1.48+i*.198)*s,s*.621,s*.69,.76*s,tint(tone,.85+i*.094),3,0,0,0)
   }
 }
 function shell(w,d,r,z,facets=1){
   let a=w*.5,b=d*.5,R=min(r,a*.7,b*.7),pts=[]
   for(let i=0;i<4;i++){
     let x=(a-R)*[-1,1,1,-1][i],y=(b-R)*[-1,-1,1,1][i]
     for(let j=0;j<=facets;j++){
       let angle=(i-2+j/facets)*quarter
       pts.push([x+R*cos(angle),y+R*sin(angle),z])
     }
   }
   return pts
 }
 function tier(w,d,r,z,h,col,taper=0,n=1,lid=true){
   const lo=shell(w,d,r,z,n),hi=shell(w-taper,d-taper,r-taper*.11,z+h,n)
   for(let i=0;i<lo.length;i++){
     let j=(i+1)%lo.length
     quad(lo[i],lo[j],hi[j],hi[i],col)
     if(lid)triangle([0,0,z+h],hi[i],hi[j],col)
   }
 }
 const windows=[]
 function glass(a,b,lo,hi,cols,rows,c,fx=71){
    quad([a[0],a[1],lo],[b[0],b[1],lo],[b[0],b[1],hi],[a[0],a[1],hi],c,fx)
    windows.push([cols,rows])
 }
 // Store bay count in a sub-integer range of the existing effect attribute.
 // This keeps every tower on the same material as the adjacent street.
 function bake(g){
   const a=g.children.find(o=>o.isMesh)?.geometry?.attributes
   if(!a)return
   for(let i=0,q=0;i<a.fx.count;i++){
     const pattern=a.fx.getX(i)
     if(pattern<71||pattern>74)continue
     let [nx,ny]=windows[q++]
     for(let j=0;j<6;j++)a.fx.setXY(i+j,pattern+ny*.01*[0,0,1,0,1,1][j],nx*.025*[0,1,1,0,1,0][j])
     i+=5
   }
   windows.length=0
 }
 let serial=0
 function tower(X,Y,w,d,height,scheme,mode=0,plinth=0,flag='',yaw=0){
  const [wall,col,sill,basecol,cyan]=palette[scheme]
  let id=serial++,corner=mode===2?min(w,d)*.32:mode===1?.36:1.02
  const fluted=mode===0||mode===3
  let g=at((flag?'Landmark '+flag+' '+id:'Office '+id),X,Y,base+plinth,()=>{
    function shaft(W,D,z,H,r,detail=true){
     const round=mode===2?5:1,band=mode===1
     let points=shell(W,D,r,z,round)
     const floors=max(2,Math.round((H-.4)/2.11))
     for(let i=0;i<points.length;i++){
       let a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)
       dx/=l;dy/=l
       const rot=Math.atan2(dy,dx)
       const p=(u,b,Z)=>[a[0]+u*dx+b*dy,a[1]+u*dy-b*dx,Z]
       const rib=(x,y,z,w,d,h,C,f=0)=>box(...p(x,y,z),w,d,h,C,rot,f)
       const bent=i%(round+1)!==round
       const solid=bent&&mode!==2
       const n=solid?0:Math.max(1,Math.round(l/(mode===1?1.59:1.34)))
       if(!solid){
         let margin=mode===2?.016:fluted?.27:.16
         const W=l-2*margin
         const masonry=mode!==2&&(scheme===3||scheme===0||scheme===4||scheme===7)
         const facade=masonry?(scheme===3?73:scheme===4?74:72):71
         glass(p(margin,.037,z),p(l-margin,.037,z),z+.19,z+H-.23,n,floors,tint(cyan,.91+.185*rand()),facade)
         if(!bent){
           for(let j=0;j<=n;j++){
             const edge=j===0||j===n
             if(!edge&&(!fluted||!detail)&&(j%3!==0||mode===2))continue
             const heavy=edge||mode===3&&j%3===0
             let wide=heavy?.37:band?.076:.175
             if(!detail&&!edge)wide=.102
             const cap=fluted&&detail&&heavy?.47:0
             rib(margin+j*W/n,.06,z+H*.5+cap/2,wide,heavy?.29:.156,H+cap,heavy?col:wall)
             if(heavy&&fluted&&detail){
               rib(margin+j*W/n,.219,z+H-.29,.147,.042,1.27,brass)
               rib(margin+j*W/n,.229,z+H+.339,.16,.057,.097,gold,1)
             }
           }
         }
       }else if(detail&&r>.8){
         rib(l*.5,.011,z+H*.5,l*.64,.073,H-.18,basecol)
         for(let m of pair)rib(l*(.5+.257*m),.087,z+H*.5,l*.082,.107,H+.31,brass)
       }
     }
     tier(W,D,r,z,H,mode===2?basecol:wall,0,round)
     for(let [b,dep,t,c] of [[z+H-.17,.24,.26,sill],[z+H+.09,.44,.19,col],[z+.076,.33,.24,sill]]){
       tier(W+dep,D+dep,r+.095,b,t,c,0,round,false)
     }
     if(detail){
       let spacing=mode===1||mode===2?2:mode===3?5:7
       for(let j=spacing;j<floors;j+=spacing){
          let level=z+.19+j*(H-.42)/floors
          tier(W+.28,D+.28,r+.079,level-.095,.19,(j/spacing)%2?col:sill,0,round,false)
       }
     }
    }
    // A columned base and setback towers leave clear silhouettes in both the distant and close views.
    const q=flag==='Meridian'?2:flag==='Atlas'?2:mode===3?1:0
    shaft(w,d,0,height,corner)
    let W=w,D=d,Z=height+.22
    for(let j=0;j<q;j++){
       W*=.744;D*=.739
       const h=flag?(j?5.7:7.13):4.616
       shaft(W,D,Z,h,.65,false);Z+=h+.18
    }
    if(flag==='Meridian'||flag==='Atlas'||mode===3){
      let roofColor=flag==='Meridian'?0x237b75:0x395474
      let r=min(W,D)*.38,h=flag?6.56:3.04
      tier(W*.85,D*.85,.6,Z,.42,brass,.52)
      cyl(0,0,Z+.3+h*.5,r,h,roofColor,8,.24)
      for(let a=0;a<8;a++){
         let th=a*PI*.25
         rod([r*cos(th),r*sin(th),Z+.36],[.226*cos(th),.226*sin(th),Z+h+.27],.049,col,4)
      }
      cyl(0,0,Z+h+1.36,.089,3.5,bronze,7,.043)
      orb(0,0,Z+h+3.08,.114,.114,.152,0xff6a2b,1,0,0,0)
    }else if((id%4===0||flag==='Gardens')&&w>7){
      tier(W-.41,D-.41,corner,Z-.18,.2,0x639537)
      for(let j=0;j<8;j++){
        let a=PI*2*(j+.5)/8
        tree(W*.342*cos(a),D*.334*sin(a),Z,.82+rand()*.44,j%2===0)
      }
      // Glazed lift pavilion with a timber trellis, coping, and a path through the garden.
      const pw=W*.254,pd=D*.218
      box(0,0,Z+1.042,pw,pd,2.052,sill)
      box(0,0,Z+2.086,pw+.173,pd+.16,.191,col)
      for(let m of pair){
        glass([-pw*.439*m,-pd*.509*m],[pw*.439*m,-pd*.509*m],Z+.021,Z+1.91,2,1,0x126471)
        box(0,-pd*.517*m,Z+1.013,.055,.055,1.986,brass)
        box(0,m*D*.273,Z+.036,1.355,D*.332,.064,0xb9a48d,0,5)
        box(m*W*.241,0,Z+.041,W*.237,1.4,.078,0xb9a48d,0,5)
        for(let n of pair){
          box(m*pw*.558,n*pd*.669,Z+1.209,.121,.135,2.408,bronze)
        }
        box(0,m*pd*.67,Z+2.401,pw*1.27,.108,.099,bronze)
      }
      for(let t=-4;t<=4;t++)box(.147*pw*t,0,Z+2.51,.122,pd*1.59,.165,0xb06439)
      const rail=shell(W-.318,D-.318,corner,Z+.14,mode===2?5:1)
      for(let i=0;i<rail.length;i++){
        let a=rail[i],b=rail[(i+1)%rail.length]
        const point=(p,z)=>[p[0],p[1],Z+z]
        const div=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/1.448)
        for(let j=0;j<div;j++){
          let x=a[0]+(b[0]-a[0])*j/div,y=a[1]+(b[1]-a[1])*j/div
          cyl(x,y,Z+.454,.051,.943,iron,5)
        }
        for(let h of [.561,.908])rod(point(a,h),point(b,h),h>.7?.048:.031,h>.7?brass:iron,6)
      }
    }else{
      tier(W*.71,D*.66,.62,Z-.16,.95,sill)
      for(let i=0;i<2;i++){
        let X=W*(i-.5)*.27
        box(X,0,Z+1.2,W*.224,D*.35,.873,grey)
        cyl(X,0,Z+1.63,.761,.159,coal,10)
        for(let j=-2;j<=2;j++)box(X+j*.259,0,Z+1.724,.061,1.21,.05,zinc)
      }
      if(id%2===0){
       cyl(-W*.28,D*.17,Z+2.33,.089,3.61,steel,8,.04)
       orb(-W*.28,D*.17,Z+4.153,.085,.085,.12,0xff4f15,1,0,0,0)
      }
    }
  },yaw)
  bake(g)
 }
 const steel=0x566b7b,bronze=0x734829
 const terrain=at('North embankment',0,0,0,()=>{
   box(10,79.75,ground-3.35,164,116.5,6.7,0x525668,0,5)
   for(let [x,y,L,r] of [[-72,79.75,116.5,-1],[92,79.75,116.5,1]]){
     for(let j=0;j<27;j++){
       const Y=y-L*.5+(j+.5)*L/27
       box(x+r*.19,Y,1.737,.43,L/27-.038,6.57,j%3===1?0x66767e:0x858a86,0,5)
       box(x+r*.377,Y,4.89,.624,L/27,.413,0xc7c6ae)
       box(x+r*.465,Y,1.342,.408,.372,5.8,iron)
       box(x+r*.504,Y,3.8,.605,.693,.299,brass)
       if(x<0&&Y>84&&Y<106)continue
       if(Y>35||x>0){
         orb(x+r*(1.8+rand()),Y,-1.168,4.7,4.26,3.07+rand()*3,0x257672,3)
         orb(x+r*3.9,Y+.919,-1.17,3.39,4.24,1.9,0x826759,5,0,0,0)
       }
     }
   }
   box(10,138.1,2.04,164,.37,6.124,0x73787f,0,12)
   for(let i=0;i<24;i++){
     let x=-69+i*6.85
     orb(x,139.7,-1,10,8,6+rand()*1.7,0x45876d,3)
   }
 })
 officeGlass(terrain.children[0].material)
 function curb(x1,y1,x2,y2){
   const w=x2-x1,d=y2-y1,X=(x1+x2)/2,Y=(y1+y2)/2
   box(X,Y,ground+.066,w,d,.132,0xb0a18e,0,5)
   box(X,Y,ground+.131,w-.29,d-.29,.062,0xc1b8ab,0,5)
   for(let s of pair){
     box(X+s*(w*.5-.52),Y,base+.008,.077,d-.97,.024,0x998370)
     box(X,Y+s*(d*.5-.52),base+.008,w-.97,.077,.024,0x998370)
   }
 }
 // North boulevard runs underneath the viaduct. Blocks are left open at grade.
 at('Boulevards',0,0,0,()=>{
   for(const x of [-53.5,-31,-8,14,26,71]){
      for(let j=0;j<31;j++){
        let y=35+j*3.25
        if((x===14&&y>35&&y<90)||(x===26&&y>65&&y<104))continue
        box(x,y,ground+.009,.107,1.46,.012,0xffd57f)
      }
   }
   for(const y of [52.5,71.5,119.5]){
     for(let j=0;j<48;j++){
       let x=-68+j*3.26
       if(y<110&&x>23&&x<69)continue
       box(x,y,ground+.01,1.43,.113,.014,0xfde2ac)
     }
   }
   // Parallel carriageways on either side of the expressway supports.
   for(let y of [93.02,100.98]){
     for(let j=0;j<28;j++)box(-69+3.24*j,y,ground+.01,1.45,.099,.012,ivory)
     for(let x of [-53.5,-31,-8,14]){
        for(let i=-4;i<=4;i++)box(x+2.26,y+i*.523,ground+.013,.95,.249,.013,ivory)
     }
   }
   for(let m of pair){
     box(-25,97+m*.86,ground+.047,83,.17,.125,0xf1d4a0)
     box(-25,97+m*1.21,ground+.019,83,.12,.018,0xf79333)
   }
   box(-25,97,ground+.026,83,1.55,.091,0x3d8255,0,3)
 })
 // The lower two floors of every avenue shop are modeled separately. The
 // interior pass maps each pane into the same room behind its complete row.
 const shops=[
   ['Coda','BOOKS',0x291f36,0xfe7761,'disc'],
   ['Luna','FILM',0x142843,0xffb839,'moon'],
   ['Sunbird','SHOES',0xffdfaf,0x975786,'stripe'],
   ['Spritz','CAFE',0x261f38,0x97cb34,'slice'],
   ['Folio','BOOKS',0xffdfaf,0xb63632,'stripe'],
   ['Lucky','DINER',0x7d1921,0xffc9a2,'diner'],
   ['Jubilee','FILM',0x401534,0xff87a1,'bulbs'],
   ['Bluefin','SPORT',0xfff5e0,0x179f9d,'fin'],
   ['Poppy','FLOWER',0x4c1539,0xfbae47,'bloom'],
   ['Pulse','ARCADE',0x251539,0x1ad2df,'arcade'],
   ['Tempo','BOOKS',0x132940,0xffc647,'disc'],
   ['Paper Moon','BOOKS',0x153427,0xffda82,'stripe']
 ]
 const row=(y,s,w,idx,color)=>{
   const [name,style,ink,accent,mount]=shops[idx]
   const [wall,col,sill,trim,glassTone]=palette[color]
   const span=w-.48,half=w*.5,depth=10.88
   part('Downtown · High '+name,[47+6.91*s,y,base],()=>{
     box(0,depth*.5,4.08,w-.015,depth,8.22,wall,0,idx%4?5:12)
     for(let q of pair){
       box(q*(half-.118),-.125,2.07,.215,.36,4.144,col)
       box(q*(half-.118),-.153,.49,.246,.444,1.006,sill)
       for(let z of [.919,3.21,3.93])box(q*(half-.118),-.169,z,.24,.441,.072,accent)
     }
     for(let z of [0.16,3.95,7.97]){
       box(0,-.098,z,w,.617,.169,col)
       box(0,-.184,z+.143,w,.482,.125,sill)
     }
     const pane=glazing(k,0,1.46,span,2.73,style)
     box(0,-.06,1.497,span,.157,2.967,navy)
     const opening=1.545
     for(let m of pair){
       let W=(span-opening)*.5
       let x=m*(opening*.5+W*.5)
       box(x,-.128,1.572,W-.074,.083,2.317,glassTone,0,pane)
       box(x,-.181,.344,W+.016,.144,.204,ink)
       box(x,-.269,.421,W+.041,.269,.051,accent)
       box(x,-.189,1.583,.042,.096,2.33,ink)
       box(x,-.199,2.129,W,.059,.066,brass)
       box(m*opening*.25,-.15,1.513,opening*.5-.031,.089,2.483,glassTone,0,pane)
       for(let X of [opening*.5,.034]){
         box(m*X,-.184,1.49,.063,.088,2.567,accent)
       }
       rod([m*.139,-.263,1.105],[m*.139,-.263,1.521],.024,brass,7)
       for(let z of [1.12,1.507])box(m*.139,-.218,z,.035,.088,.038,brass)
       box(m*.385,-.179,.291,.725,.131,.155,ink)
     }
     box(0,-.192,2.622,span,.119,.127,ink)
     const marquee=mount==='bulbs'||mount==='moon'||mount==='diner',projection=marquee?.927:.453
     box(0,-.5*projection-.038,3.278,span,projection,1.15,ink)
     for(let s of pair){
       box(0,-projection-.084,3.247+s*.549,span+.126,.091,.094,accent,0,1)
       if(marquee)for(let j=-13;j<=13;j++){
         face((span-.173)*j/26,-projection-.151,3.247+s*.554,.031,.059,j%2?ivory:gold,7,1)
       }
       if(mount==='arcade'||mount==='fin'||mount==='diner'){
         for(let j=-1;j<=1;j++){
           box(s*(span*.458+.014*j),-projection-.093,3.24+j*.15,span*(j?.076:.092),.051,.051,accent,0,1)
         }
       }
     }
     if(mount==='stripe'||mount==='bloom'||mount==='slice'){
       for(let j=0;j<17;j++){
         let x=(j-8)*span/17,canvas=j%2?accent:ivory
         box(x,-.67,2.53,span/17,1.04,.05,canvas,[.29,0,0])
         box(x,-1.153,2.297,span/17,.069,.161,canvas)
         face(x,-1.151,2.19,span/34,.068,canvas,12)
       }
     }
     wordmark(k,name,0,-projection-.062,3.274,span*.753,/Luna|Pulse|Coda|Poppy/.test(name)?1.185:.988)
     // Office floors, corner surrounds, protruding planters and a terrace cornice.
     const bays=idx%3===1?3:4,space=span/bays
     for(let floor=0;floor<2;floor++){
       const Z=5.16+1.824*floor
       box(0,-.032,Z,span,.131,1.674,trim)
       for(let j=0;j<bays;j++){
         const x=space*(j+.5-bays*.5)
         box(x,-.083,Z,space-.135,.09,1.499,glassTone,0,glazing(k,x,Z,space-.14,1.513,'OFFICE'))
         box(x,-.156,Z+.366,space-.099,.082,.062,sill)
         box(x,-.163,Z,.053,.076,1.491,col)
         box(x-space*.5,-.121,Z,.091,.191,1.598,col)
       }
       box(0,-.177,Z-.809,w,.392,.126,col)
     }
     if(['moon','bulbs','disc','arcade','slice'].includes(mount)){
       part('High City · '+name+' blade',[s*(half-.47),-.858,5.351],()=>{
         for(let m of pair)box(.424*s,0,m*.681,1.016,.16,.102,iron)
         if(mount==='moon'||mount==='disc'||mount==='slice'){
           face(0,0,0,.736,.191,ink,24)
           for(let m of pair){
             hoop(0,.11*m,0,.673,.031,accent,1,.24,24)
             face(0,.123*m,0,.469,.064,mount==='slice'?0xf57e29:mount==='disc'?black:ivory,24,1)
             if(mount==='moon')face(.181,.163*m,.144,.418,.03,ink,24)
             else if(mount==='disc'){
               face(0,.172*m,0,.164,.043,accent,16,1)
               face(0,.201*m,0,.052,.039,ivory,12,1)
             }else{
               for(let q=0;q<4;q++)box(0,.157*m,0,.849,.031,.032,ivory,[0,q*PI/4,0])
             }
           }
         }else{
           box(0,0,0,.843,.258,2.76,ink)
           for(let m of pair){
             box(m*.406,0,0,.047,.288,2.747,accent,0,1)
           }
           let letters=mount==='arcade'?'PLAY':'FILM'
           for(let m of pair)part('High City · '+name+' blade face '+m,[0,-.14*m,0],()=>{
             for(let j=0;j<letters.length;j++)k.type(letters[j],0,0,.871-.578*j,letters[j]==='I'?.139:.396,.44,ivory,1,.035)
           },null,m===1?0:PI)
         }
       },null,s*quarter)
     }
   },null,-s*quarter)
 }
 for(let s of pair){
   for(let i=0;i<3;i++){
     const Y=28.65+14*i
     const x=47+12.28*s
     at('Avenue paving '+s+' '+i,x,Y,0,()=>{
       curb(-7.185,-6.989,7.185,6.989)
       for(let j=0;j<13;j++)box(-6.21*s,-5.99+j,base+.009,1.87,.018,.017,grey)
       if(i===1&&s===1){
         // Coin-op at the arcade door. Joystick, three buttons and a wedge cabinet.
         const xx=-6.03,yy=.844
         part('High City · Sidewalk cabinet',[xx,yy,base],()=>{
           const purple=0x45174e,glow=0x22deef,coral=0xff4569
           box(0,.027,.464,.734,.627,.914,black)
           box(0,.067,1.339,.707,.452,.891,purple)
           box(0,-.089,1.31,.69,.289,.685,black,[-.088,0,0])
           box(0,-.251,1.32,.562,.046,.442,0x192a4e,[-.088,0,0])
           for(let row=0;row<3;row++){
             for(let n=-2;n<=2;n++){
               box(n*.083,-.285,1.477-.063*row,.049,.017,.026,[glow,gold,coral][row],0,1)
             }
           }
           box(.075,-.307,1.146,.162,.013,.022,glow,0,1)
           for(let X of pair){
             box(.382*X,.028,.948,.06,.673,1.826,purple)
             box(.382*X,-.291,.977,.069,.051,1.739,glow,0,1)
           }
           box(0,-.023,1.768,.799,.785,.239,purple)
           for(let X of pair)box(X*.216,-.418,1.751,.301,.027,.054,coral,[0,.165,0],1)
           box(0,-.136,.961,.82,.68,.129,purple)
           box(0,-.471,.967,.803,.026,.057,gold,0,1)
           for(let i=0;i<3;i++)cyl(.102+i*.079,-.359+.031*i,1.041,.03,.029,[gold,coral,glow][i],8)
           cyl(-.219,-.36,1.085,.018,.113,grey,7)
           orb(-.219,-.36,1.169,.056,.056,.056,coral,1)
           box(0,-.297,.577,.261,.048,.236,zinc)
           for(let X of pair)box(X*.053,-.321,.587,.041,.018,.116,coal)
         },null,-quarter+.228)
       }
       if(i!==1){
         for(let yy of [-5.97,6.158]){
           let xx=-6.45*s
           box(xx,yy,base+.27,.721,1.25,.562,0x41526c,0,5)
           box(xx,yy,base+.552,.811,1.359,.072,ivory)
           tree(xx,yy,base+.563,.789,true)
           for(let j=0;j<8;j++){
             let X=xx+.224*cos(j*1.571), Y=yy+.482*sin(j*2.356)
             orb(X,Y,base+.638,.142,.182,.122,0x359642,3,0,0,0)
             orb(X,Y,base+.728,.064,.064,.064,[0xff7659,0xffc666,0xfaefe9][j%3],1,0,0,0)
           }
         }
       }
     })
     const paletteId=[[0,4,6],[3,2,7]][+(s>0)][i]
     const [,col,sill,trim,glassTone]=palette[paletteId]
     const annex=at('Avenue wings '+s+' '+i,x,Y,base,()=>{
       const hi=5.54
       function rear(X,Y,W,yaw){
         const X0=cos(yaw),Y0=sin(yaw)
         const v=(u,b=0)=>[X+X0*u+Y0*b,Y+Y0*u-X0*b]
         glass(v(-W*.46),v(W*.46),.426,3.514,6,1,glassTone)
         glass(v(-W*.46),v(W*.46),4.346,7.779,7,2,glassTone)
         for(let h of [3.82,8.01]){
           box(...v(0,.082),h,W,.327,.233,col,yaw)
           box(...v(0,.132),h-.159,W,.242,.108,sill,yaw)
         }
         for(let j=-3;j<=3;j++){
           let u=j*W*.154
           box(...v(u,.031),3.995,.188,.267,7.961,col,yaw)
           box(...v(u,.056),.462,.315,.343,.916,trim,yaw)
         }
       }
       rear(hi*s,0,13.96,s*quarter)
       if(i===0)rear(s*.113,-7.031,10.86,0)
       if(i===2)rear(s*.113,7.031,10.86,PI)
     })
     bake(annex)
     for(let j=0;j<2;j++)row(Y-3.5+7*j,s,7,6*(s>0)+i*2+j,paletteId)
     tower(x+.56*s,Y,10.23,13.32,[13.24,28.12,17.94,23.46,12.51,28.37][i+3*(s>0)],paletteId,[[0,2,1],[1,0,3]][+(s>0)][i],8.173)
   }
 }
 // Footprints are specified by block, keeping the bends and viaduct clear.
 const blocks=[
   [-69,-57,37,49],[-50,-34,37,49],[-28,-11,37,49],[-5,10,37,49],[15,23,37,49],
   [-69,-57,56,68],[-50,-34,56,68],[-28,-11,56,68],[-5,10,56,68],[15,23,56,68],
   [-69,-57,75,85],[-50,-34,75,89],[-28,-11,75,89],[-5,10,75,89],[17,28,75,85],
   [-69,-57,106,116],[-50,-34,105,116],[-28,-11,105,116],[-5,10,105,116],[17,30,105,116],
   [-69,-57,123,136],[-50,-34,123,136],[-28,-11,123,136],[-5,10,123,136],[17,30,123,136],
   [35,49,106,116],[35,49,123,136],[54,68,105,116],[54,68,123,136],
   [74,89,25,37],[74,89,40,49],[74,89,56,68],[74,89,75,88],[74,89,92,105],[74,89,109,118],[74,89,123,136],
   [57,68,70,83],[51,68,87,101],[22.9,28,23,33]
 ]
 const heights=[21,24,30,15,19,28,19,31,33,18,25,15,49,23,36,30,31,17,52,19,44,29,42,26,33,43,49,27,23,16,31,17,32,26,19,31,30,44,17]
 const landmarks={7:'Atlas',11:'Gardens',18:'Meridian',25:'Gardens',26:'East',29:'Gardens',37:'Skyline'}
 const colors=[1,0,4,7,5,1,2,3,4,7,3,2,0,4,6,5,2,1,7,1,4,0,5,2,3,6,7,4,6,4,1,3,6,5,4,2,0,1,1]
 const modes=[0,1,0,2,0,1,2,0,0,3,1,1,0,2,0,0,2,1,3,1,3,0,0,3,1,2,3,0,1,2,0,2,1,3,1,2,1,0,1]
 for(const [i,[x,x2,y,y2]] of blocks.entries()){
   const X=(x+x2)*.5,Y=(y+y2)*.5,W=x2-x,D=y2-y
   const [,col,,trim,glassTone]=palette[colors[i]]
   let podium=at('Base '+i,X,Y,0,()=>{
     const front=D*.5,side=W*.5
     curb(-side,-front,side,front)
     box(0,0,base+2.22,W-1.74,D-1.74,4.43,trim,0,i%3?12:5)
     box(0,0,base+4.41,W-1.33,D-1.33,.39,col)
     box(0,0,base+4.21,W-1.49,D-1.49,.117,brass)
     for(let j=0;j<4;j++){
       let ax=cos(j*quarter),ay=sin(j*quarter),w=j%2?D:W,offset=(j%2?W:D)*.5-.779
       let n=max(1,floor((w-1.7)/2.055)),span=(w-1.71)/n
       for(let m=0;m<n;m++){
         let u=(m+.5)*span-(w-1.71)*.5
         let x=u*ax+offset*ay,y=u*ay-offset*ax
         const edge=(span-.116)*.5
         glass([x-edge*ax,y-edge*ay],[x+edge*ax,y+edge*ay],base+.292,base+3.952,1,1,glassTone)
         if(m===floor(n*.5)){
           box(x+.041*ay,y-.041*ax,base+1.541,.061,.08,2.71,col,j*quarter)
           for(let sign of pair)box(x+sign*.116*ax+.093*ay,y+sign*.116*ay-.093*ax,base+1.31,.036,.062,.525,brass,j*quarter)
         }
         box(x-span*.46*ax,y-span*.46*ay,base+2.06,.191,.294,4.19,col,j*quarter)
         box(x+.088*ay,y-.088*ax,base+2.869,span-.093,.058,.077,brass,j*quarter)
       }
     }
     const door=(y<97?1:-1)*(front-.438)
     box(0,door,base+3.06,3.74,1.263,.184,trim)
     box(0,door,base+3.173,3.77,1.28,.083,brass)
     for(let sign of pair){
       box(sign*1.7,door,base+2.958,.118,.804,.077,ivory,0,1)
     }
     if(i<25||i>35)for(let j of pair){
       tree((side-.691)*j,(front-.55)*j,base,.741,true)
     }
   })
   bake(podium)
   tower(X,Y,W-(W<8?1.76:2.53),D-2.59,heights[i]-4.4,colors[i],modes[i],4.528,landmarks[i]||'')
 }
 // Planting at the highway entrances and the rail side of the upper boulevard.
 at('Avenue garden',0,0,0,()=>{
   for(let [x,y,w,d] of [[34.2,69,10.5,6.62],[61.3,66.6,11.1,3.5],[24.1,70.9,7.4,5.4],[12.52,70.9,4.68,5.4]]){
     curb(x-w*.5,y-d*.5,x+w*.5,y+d*.5)
     box(x,y,base+.052,w-.79,d-.794,.132,0x60923c,0,3)
     for(let j=0;j<7;j++)tree(x+(rand()-.5)*w*.66,y+(rand()-.5)*d*.69,base+.088,.93+rand()*.678,j%3===0)
   }
   for(let [a,b] of [[-50,-34],[-28,-11],[-5,10]]){
     for(let m of pair){
       let Y=m<0?89.91:104.096
       curb(a,Y-.867,b,Y+.867)
       for(let X of [a+1.008,(a+b)*.5,b-1.008]){
          cyl(X,Y,base+.139,.478,.271,steel,9,.559)
          tree(X,Y,base+.19,.87+rand()*.58,m<0)
       }
       for(let X of [a+3.37,b-3.37]){
          // Indigo poles, brass bands and shaded opal lanterns.
          cyl(X,Y,base+1.64,.091,3.25,iron,7,.058)
          for(let Z of [.28,.624,2.841])cyl(X,Y,base+Z,.142,.088,brass,8)
          cyl(X,Y,base+2.977,.094,.211,coal,7,.201)
          cyl(X,Y,base+3.316,.146,.427,ivory,7,.185,1)
          cyl(X,Y,base+3.567,.252,.153,iron,8,.066)
       }
       for(let X of [a+5.52,b-5.52]){
          for(let t of pair){
            box(X+t*.779,Y,base+.233,.123,.467,.472,iron)
            box(X+t*.779,Y+.218*m,base+.662,.081,.087,.876,iron)
          }
          for(let i=-1;i<=1;i++)box(X,Y+i*.161,base+.482,1.893,.144,.073,0xac6330,0,2)
          for(let i=0;i<3;i++)box(X,Y+.25*m,base+.743+i*.128,1.89,.078,.111,0xba7132,0,2)
       }
     }
   }
   for(let i=0;i<26;i++){
     let y=26.54+i*4.137
     tree(90.55,y,ground,.88+rand()*1.36,i%3===0)
     if(y>35&&(y<83||y>107))tree(-70.5,y,ground,.87+rand()*1.11,i%4===0)
   }
 })
 return [
   ['high-avenue','Meridian Avenue',[46.016,23.73,6.89],[47.368,46.78,11.352],61,'Twelve storefronts line the avenue between the hilltop and the expressway.',[46.1,24.588,6.907],[48.984,43.649,15.88],81],
   ['high-luna','Luna Cinema',[46.279,26.47,6.479],[40.126,32.154,8.278],56,'A crescent moon hangs over the cinema next to the record store.',[46.44,27.991,6.896],[40.173,32.054,8.433],70],
   ['high-arcade','Pulse Arcade',[47.689,39.376,6.504],[54.005,46.711,8.811],55,'A coin-operated cabinet stands outside the arcade opposite the juice bar.',[48.39,41.526,6.58],[54.081,46.20,9.14],79],
   ['high-garden','Sky gardens',[-50.83,72.11,25.436],[-33.817,89.613,23.348],57,'A footpath through the roof garden leads to the pavilion overlooking the expressway.',[-48.884,73.94,24.748],[-40.67,84.61,23.971],76],
   ['high-roofs','Tower district',[35.641,86.19,38.151],[3.217,98.121,27.957],54,'Stone towers and glazed offices flank the westbound curve.',[34.58,87.55,38.776],[6.172,99.81,27.6],70]
 ]
}
