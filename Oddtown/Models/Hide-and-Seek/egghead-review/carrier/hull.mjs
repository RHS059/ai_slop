// Port of the E03 flight-deck lofts in still/scripts/scale/carrier.py. Coordinates
// and station profiles remain in sculpt units. The mounting transform is applied
// once at Flight hull, the same offset/scale as the camera marks below.
import {vertex,fragment} from '../zones/look.mjs'
const {sin,cos,PI}=Math, sides=[-1,1],TAU=2*PI
const red=0xee2412,ruby=0x9d1213,steel=0x586376,al=0xc8e0e7,carbon=0x283046,black=0x0a0f1b,
 ochre=0xffa30b,yellow=0xffce16,glass=0x067288,teal=0x35f9ff,lamp=0xffe891,jet=0x80e5ff,beacon=0xff2810
const fx=c=>[teal,lamp,jet,beacon].includes(c)?1:0
const gloss=c=>c===glass?.82:c===steel||c===al?.51:c===red||c===ruby?.34:.18
const center=[0,-7.5,2.91],scale=3.18
const map=p=>p.map((c,i)=>center[i]+scale*c)
const body=[
 [-25,.49,.51,-1],[-24.78,1.53,.99,-.98],[-24.05,2.79,1.62,-.81],[-22.65,3.74,2.32,-.72],[-20.3,4.24,2.77,-.48],[-17,4.25,2.9,-.3],[-9,5.83,4.1,.09],[-4,6.47,4.66,.15],[4,6.7,4.6,.14],[11,6.2,3.81,.13],[15,5.39,3,.15],[19,4.85,2.52,.21],[21,4.12,2.18,.21]
]
const outline=[[0,-20.9],[1.67,-20.56],[3.25,-19.02],[3.86,-16.7],[4.4,-9],[5.67,-7.26],[5.67,11],[3.87,17],[-3.87,17],[-5.67,11],[-5.67,-7.26],[-4.4,-9],[-3.86,-16.7],[-3.25,-19.02],[-1.67,-20.56]]
function hullMaterial(T,k){
 // Keep the depth range shared with the other camera poses. Exterior surfaces
 // have their own light rig and atmospheric attenuation, even in cutaway mode.
 const V=(...a)=>new T.Vector3(...a)
 const uniforms={...k.uni}
 for(const [name,value] of Object.entries({key:V(.52,-.75,.68).normalize(),lightColor:V(1,.83,.58),bounce:V(.535,.62,.819),haze:.00042,mist:V(.711,.747,.91),hasMap:0,castMap:null,coast:0,sundown:0,night:0}))uniforms[name]={value}
 const vs='varying vec3 casing;\n'+vertex.replace('gl_Position=projectionMatrix*viewMatrix*p;',`
   casing=position;
   gl_Position=projectionMatrix*viewMatrix*p;
   // The wing-tip lamps are millimetres above the plating, seen from as far
   // as 300 units. Use a 0.7-unit near plane for this material only.
   gl_Position.z=(1.+.0028)*gl_Position.w-1.4;
 `)
 const fs='varying vec3 casing;\n'+fragment.replace('float fog=',`
   vec3 a=casing; a.x=abs(a.x);
   vec3 refl=reflect(-v,n);
   float mirror=smoothstep(-.52,.53,refl.z);
   vec3 light=mix(vec3(.18,.31,.49),vec3(1.,.83,.65),mirror);
   float horizon=exp(-abs(refl.z-.09)*8.);
   float sunset=max(0.,dot(n,normalize(vec3(-.77,.53,.21))));
   float wave=smoothstep(.28,.66,fbm(refl.xy*vec2(3.1,9.4)));
   // Occlusion around the fan cowls, wing roots and bridge surround.
   float intake=distance(a.xz,vec2(8.41,.79));
   float pylon=abs(a.x-8.41);
   float well=length(a.xy-vec2(0.,.53));
   float ao=1.;
   if(a.z>3.86 && a.z<5.26)ao*=1.-.49*exp(-abs(well-3.70)*2.8);
   if(a.y> -6.95 && a.y<17.2){
     if(a.z<2.43 && (a.x<7. || a.x>10.82))ao*=1.-.56*exp(-abs(pylon-2.36)*1.85);
     if(a.x>5.5&&a.x<7.3)ao*=.75+.25*smoothstep(.9,3.26,abs(a.z));
     if(a.z>3.68&&a.z<4.63)ao*=1.-.45*exp(-abs(a.x-4.36)*2.7)*(1.-smoothstep(3.,6.,abs(a.y-2.)));
   }
   if(pattern!=1.){
     float angular=dot(n,normalize(vec3(.3,-.95,.66)));
     
     // Plate variation is painted at local hull scale. Faded beyond a pixel.
     vec2 panel=abs(n.x)>abs(n.z)&&abs(n.x)>abs(n.y)?a.yz:
                abs(n.y)>abs(n.z)?a.xz:a.xy;
     vec2 q=panel*vec2(.704,.51);
     vec2 ed=.5-abs(fract(q)-.5),px=fwidth(q);
     float gap=min(ed.x,ed.y);
     float groove=1.-smoothstep(.001,.007+dot(px,vec2(.63)),gap);
     float edgeF=(1.-smoothstep(.008,.092,max(px.x,px.y)));
     float fleck=noise(panel*vec2(85.,3.));
     float brushed=hash(floor(q));
     c*=.943+.080*brushed+.063*fleck-.35*groove*edgeF;
     c+=.017*vec3(.85,.89,1.)*smoothstep(.972,.992,sin(panel.y*512.))*edgeF;
     if(a.y< -7.05 && a.x<3.75 && a.z>4.02 && a.z<4.102){
       c*=1.-.31*exp(-abs(a.y+7.24)*1.64);
       c*=1.-.4*exp(-abs(a.x-3.43)*4.)*exp(-abs(fract(a.y/.88)-.69)*7.);
       c*=1.-.4*exp(-abs(a.x-1.06)*5.3)*(.31+.39*coarse);
       c+=vec3(.12,.32,.63)*exp(-abs(a.y+7.24)*3.61);
     }
     if(a.y> -7.05 && a.z<1.24 && a.x>11.)ao*=1.-.51*exp(-abs(a.x-11.)*.51);
     if(a.y< -7.05 && a.z<3.65 && a.x<5.2)ao*=1.-.63*exp(-abs(a.z-2.36)*1.53);
     if(a.y>17. && a.x<5.5){float r=length(vec2(a.x-2.75,abs(a.z+.215)-1.675));c+=vec3(.15,.5,.93)*.73*exp(-abs(r-1.12)*1.77-abs(a.y-23.)*.91);}
     if(a.y>19. && a.x>5.5)c+=vec3(.15,.5,.93)*.73*exp(-abs(intake-1.48)*1.43-abs(a.y-21.)*.93);
     if(a.x>8.7 && abs(a.y)<3.72){
        float end=length(vec2(a.y+.07,a.z-.82));
        ao*=1.-.53*exp(-abs(end-2.31)*3.7-abs(a.x-10.44)*2.);
     }
     c*=ao;
     c+=.16*F.y*light*(.27+mirror*(.89+wave));
     c+=vec3(.81,.27,.14)*max(0.,angular)*.052;
     c+=vec3(.79,.88,1.)*pow(max(0.,dot(normalize(v+vec3(.916,-.13,.37)),n)),24.)*.18;
     c+=vec3(.83,.71,.55)*(.11*pow(gloss,6.)+rim*.15);
     c+=vec3(.11,.21,.36)*max(0.,dot(n,normalize(vec3(-1.,.19,-.71))))*.47;
     c+=vec3(.83,.38,.19)*sunset*(.047+.45*rim);
     c+=vec3(.99,.69,.42)*horizon*(.06+.24*rim)*F.y;
     if(F.y>.77){
       float glassSky=smoothstep(-.2,.5,refl.z);
       vec3 clouds=mix(vec3(.038,.177,.221),vec3(.115,.682,.77),.21*wave+.69*glassSky);
       c=mix(c,clouds+.28*light*horizon,.89);
       c+=.074*exp(-abs(a.z-7.48)*11.)*vec3(.36,.97,.99);
     }
     c*=.925+.061*coarse;
   }else if(C.b>.8&&C.r>.15){
     c=mix(c,vec3(.89,1.,1.),.22);
   }
   float fog=`)
 return new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms,side:T.DoubleSide})
}
export function hull(T,k){
 const {part,quad,triangle}=k
 const mat=hullMaterial(T,k)
 const box=(at,r,c,q=0)=>k.box(...at,2*r[0],2*r[1],2*r[2],c,q,fx(c),gloss(c))
 const beam=(a,b,r,c,n=8,r2=r)=>k.rod(a,b,r,c,n,r2,fx(c),gloss(c))
 const rail=(x,y,z,r,d,c,n=36)=>beam([x,y,z],[x,y+d,z],r,c,n)
 const tor=(x,y,z,r,w,c,n=36)=>k.hoop(x,y,z,r,w,c,fx(c),gloss(c),n)
 function shell(poly,start,end,c,bevel=.032,side=false){
   const path=new T.Shape(poly.map(p=>new T.Vector2(...p)))
   let z=Math.min(start,end),depth=Math.abs(end-start),b=Math.min(depth*.31,bevel)
   if(depth<.061||b<.004)b=0
   const geo=new T.ExtrudeGeometry(path,{depth:depth-2*b,steps:1,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1})
   const attr=geo.attributes.position
   const v=i=>side?[z+b+attr.getZ(i),attr.getX(i),attr.getY(i)]:[attr.getX(i),attr.getY(i),z+b+attr.getZ(i)]
   for(let i=0;i<attr.count;i+=3)triangle(v(i),v(i+1),v(i+2),c,fx(c))
   geo.dispose()
 }
 const loft=(group,name,rows,c,start=-PI,end=PI,res=48)=>{
   const p=[],idx=[],pigment=[],f=[],stride=res+1
   for(let j=0;j<rows.length;j++){
    const [y,w,h,z]=rows[j]
    for(let t=0;t<=res;t++){
     const a=start+(end-start)*t/res
     p.push(w*cos(a),y,y<1?Math.min(z+h*sin(a),3.83):z+h*sin(a))
     pigment.push((c>>16)/255,(c>>8&255)/255,(c&255)/255)
     f.push(0,gloss(c))
     if(j&&t){const i=j*stride+t;idx.push(i-stride-1,i-1,i,i-stride-1,i,i-stride)}
    }
   }
   const geo=new T.BufferGeometry()
   for(const [tag,data,n] of [['position',p,3],['pigment',pigment,3],['fx',f,2]])geo.setAttribute(tag,new T.Float32BufferAttribute(data,n))
   geo.setIndex(idx)
   geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,mat)
   mesh.name=name
   group.add(mesh)
   for(let j of [0,rows.length-1]){
    const [y,w,h,z]=rows[j],head=[0,y,z]
    for(let i=0;i<res;i++){
     let a=3*(j*stride+i)
     triangle(head,p.slice(a,a+3),p.slice(a+3,a+6),c)
    }
   }
 }
 function engineBell(x,y,z,r){
   const arc=(R,q)=>[x+r*R*cos(q),y,z+r*R*sin(q)]
   const slab=(p,h,dep,c,n=40)=>rail(x,y+h*r,z,r*p,r*dep,c,n)
   slab(.943,-.017,.083,carbon)
   slab(.906,.062,.094,steel)
   slab(.874,.123,.049,black)
   slab(.784,.163,.049,steel)
   slab(.73,.20,.044,black)
   slab(.677,.236,.023,jet)
   slab(.568,.25,.034,teal)
   slab(.525,.279,.028,0xefffff)
   slab(.49,.292,.023,jet)
   slab(.37,.31,.018,0xdbfdff)
   slab(.33,.317,.016,jet)
   slab(.19,.33,.015,0xeaffff)
   tor(x,y+.092*r,z,r*.934,r*.019,ochre)
   tor(x,y+.212*r,z,r*.732,r*.026,al)
   tor(x,y+.221*r,z,r*.699,r*.033,teal)
   tor(x,y+.303*r,z,r*.494,r*.013,al)
   for(let j=0;j<24;j++){
     const a=j*TAU/24
     for(const [rho,off,w,h,c]of [[.833,.177,.057,.079,j%3===0?al:carbon],[.81,.235,.036,.017,j%3===0?teal:black]]){
       let p=arc(rho,a);p[1]+=off*r
       box(p,[w*r,.033*r,h*r],c,[0,-a,0])
     }
     if(j%3===0){
       let p=arc(.602,a);p[1]+=.277*r
       box(p,[.071*r,.025*r,.019*r],al,[0,-a,0])
     }
   }
 }
 const root=part('Flight hull',center,()=>{
  part('Hull • split beak',[0,0,0],g=>{
   loft(g,'Vermilion enamel',body,red,0,PI)
   loft(g,'Graphite belly',body,carbon,-PI,0)
   loft(g,'Gold waist',body.map(([y,w,h,z])=>[y,w*1.015,.18,z]),ochre)
   loft(g,'Shadowline',body.slice(2,-1).map(([y,w,h,z])=>[y,w*.986,.18,z-.56]),black)
   for(let j of [2,4,6,7,8,9,10]){
     const [y,w,h,z]=body[j]
     loft(g,'Fuselage hoop '+j,[[y-.075,w+.05,h+.05,z],[y+.04,w+.05,h+.05,z]],ruby)
   }
   for(let d of sides){
      for(let j=0;j<16;j++){
         let y=-21.6+j*.86,i=body.findIndex(a=>a[0]>y),A=body[i-1],B=body[i],t=(y-A[0])/(B[0]-A[0])
         let h=A[2]*(1-t)+B[2]*t,w=A[1]*(1-t)+B[1]*t,z=A[3]*(1-t)+B[3]*t
         let slope=(B[1]-A[1])/(B[0]-A[0]),theta=.20
         let x=w*cos(theta)*d
         let n=[d,-slope,w*sin(theta)/h],point=r=>[x+r*n[0],y+r*n[1],z+h*sin(theta)+r*n[2]]
         beam(point(-.01),point(.049),.177,black,12)
         beam(point(.043),point(.064),.139,steel,12)
         beam(point(.064),point(.083),.109,j%3===1?lamp:teal,12)
      }
    }
   loft(g,'Chin',[[-24.4,.6,.24,-2.02],[-22,2.15,.96,-2.22],[-18,2.45,1.12,-1.97],[-11,3.08,1.14,-1.85]],steel)
  })
  part('Hull • runway',[0,0,0],()=>{
   shell(outline,2.18,3.48,ruby,.05)
   shell(outline,3.48,3.92,steel,.05)
   shell(outline.map(([x,y])=>[x*.97,y*.995]),3.92,4.06,carbon)
   for(let d of sides){
    box([d*2.43,-12.72,4.09],[.13,6.1,.03],yellow)
    for(let j=0;j<31;j++)box([d*2.43,-18.61+j*.392,4.125],[.153,.082,.016],black,d*.49)
    for(let j=0;j<7;j++)box([d*1.55,-17.8+j*1.84,4.118],[.045,.62,.01],al)
    
    for(let j=0;j<3;j++)box([d*(.36+.54*j),-19.02,4.12],[.12,.48,.015],yellow)
    box([d*4.77,3.,4.27],[.9,7.15,.4],red)
    box([d*4.77,2.,4.705],[.52,4.12,.05],steel)
    for(let j=0;j<14;j++)box([d*4.77,-1.82+j*.55,4.817],[.42,.14,.07],black)
   }
   shell([[-3,-6.7],[3,-6.7],[4,9],[-4,9]],4.03,5.15,ruby)
   box([0,-6.76,4.62],[2.59,.11,.52],black)
   for(let j=-6;j<=6;j++){
    const x=j*.374
    for(let i=0;i<4;i++)box([x,-6.906,4.29+.202*i],[.165,.031,.058],i===3&&Math.abs(j)<4?teal:steel)
   }
   for(let d of sides){
     box([d*2.666,-6.819,4.587],[.086,.211,.491],steel)
     box([d*2.666,-7.041,4.587],[.046,.039,.362],teal)
     for(let j=0;j<13;j++){
      const y=-17+j*.88
      box([d*3.46,y,4.093],[.203,.211,.036],black)
      box([d*3.46,y,4.18],[.162,.134,.053],steel)
      box([d*3.46,y,4.228],[.139,.128,.051],lamp)
      if(j<12)box([d*3.46,y+.44,4.078],[.016,.21,.008],al)
     }
     for(let j=0;j<6;j++){
       const y=-16.9+j*1.73
       for(let u of sides){
         box([d*2.948+.151*u,y,4.081],[.139,.018,.011],al)
         box([d*2.94,y+.058*u,4.082],[.027,.061,.012],al)
       }
     }
     for(let j=0;j<5;j++){
       const y=-12.28+j*1.1
       box([d*.281,y,4.093],[.336,.073,.017],yellow,d*-.552)
     }
     for(let j=0;j<4;j++){
      box([d*1.963,-7.72+.17*j,4.084],[.181,.042,.014],yellow)
     }
     for(let j=0;j<8;j++){
       let y=-14.782-.138*j
       box([d*.725,y,4.081],[.254,.033,.012],al,d*-.254)
     }
     box([d*1.81,-10.58,4.079],[.014,3.86,.012],al)
     box([d*2.19,-10.58,4.079],[.012,3.86,.012],al)
     for(let j=0;j<9;j++){
      let y=-8.22-.718*j
      box([d*2.,y,4.081],[.081,.052,.01],steel)
      box([d*2.,y,4.102],[.044,.021,.019],teal)
     }
     for(let j=0;j<4;j++){
       const x=d*(3.89+j*.14),y=-6.30+j*.316
       box([x,y,4.339],[.059,.16,.29],steel)
       box([x,y-.172,4.391],[.028,.023,.18],teal)
     }
   }
   box([0,-6.94,5.15],[2.7,.21,.106],yellow)
   box([0,-7.161,5.15],[2.348,.016,.074],carbon)
   for(let d of sides){
    for(let j=0;j<4;j++)box([d*(2.18-.15*j),-7.193,5.149],[.052,.012,.069],yellow,[0,.46,0])
    for(let j=0;j<5;j++)box([d*(1.431-.083*j),-7.191,5.149],[.017,.014,.063],al)
    for(let j=0;j<4;j++)box([d*2.692,-6.978,4.29+.202*j],[.082,.094,.013],carbon)
   }
   for(let j=-7;j<=7;j++)box([j*.111,-7.182,5.149],[.04,.021,.039],j===0?teal:lamp)
   box([0,-7.132,4.095],[2.265,.154,.027],carbon)
   for(let j=-12;j<=12;j++)box([j*.18,-7.132,4.131],[.048,.141,.013],yellow,.34)
  })
  part('Hull • command cupola',[0,0,0],()=>{
   for(let [z0,z1,r1,r2,c] of [[5.07,5.62,4.1,4.1,carbon],[5.62,5.98,4.06,3.65,red],[5.98,6.12,3.69,3.69,yellow],[6.12,6.48,3.6,3.16,black],[6.48,6.92,3.26,3.51,al],[6.92,7.77,3.53,3.59,glass],[7.77,7.95,3.7,3.7,yellow],[7.95,8.23,3.6,3.25,al],[8.23,8.55,3.25,2.7,red],[8.55,8.66,2.68,2.68,teal],[8.66,8.79,2.6,2.45,steel]]){
    beam([0,.53,z0],[0,.53,z1],r1,c,66,r2)
   }
   for(let j=0;j<22;j++){
    let a=j*PI/11,x=3.54*cos(a),y=.53+3.54*sin(a)
    beam([x,y,6.9],[x,y,7.8],.084,black)
    box([x*1.014,.53+(y-.53)*1.014,7.18],[.024,.412,.069],teal,a)
    box([x*1.015,.53+(y-.53)*1.015,7.72],[.018,.421,.023],al,a)
   }
   for(let d of sides){
    beam([d*1.52,1.58,8.49],[d*1.52,1.58,10.37],.075,steel,6)
    beam([d*1.52,1.58,10.29],[d*1.52,1.58,10.59],.15,beacon,7)
   }
   beam([0,1.38,8.76],[0,1.38,11.6],.14,steel,7)
   box([0,1.37,10.62],[1.32,.12,.25],al)
   box([0,1.2,10.62],[1.25,.06,.19],black)
   for(let i=-7;i<=7;i++)box([i*.151,1.125,10.62],[.03,.034,.131],i%3?steel:teal)
   for(let i=0;i<22;i++){
    let a=(i+.5)*TAU/22
    box([4.1*cos(a),.53+4.1*sin(a),5.32],[.039,.41,.13],steel,a)
    box([4.15*cos(a),.53+4.15*sin(a),5.32],[.017,.36,.081],black,a)
    box([4.17*cos(a),.53+4.17*sin(a),5.32],[.013,.24,.028],i%3===1?teal:al,a)
    for(let q of [-.044,.044])box([3.51*cos(a+q),.53+3.51*sin(a+q),6.92],[.105,.031,.375],steel,a+q)
    const z=8.398
    box([3*cos(a),.53+3*sin(a),z],[.041,.042,.347],ruby,[0,-1.06,a])
   }
   for(let d of sides)for(let i=0;i<8;i++){
      const y=i*1.64-5.95
      box([d*3.035,y,5.242],[.074,.228,.097],al)
      beam([d*3.035,y,5.224],[d*3.035,y,5.573],.037,steel,6)
      beam([d*3.035,y,5.57],[d*3.035,y+1.64,5.57],.037,ochre,7)
   }
  })
  for(let d of sides){
   part('Hull • wing and rudder '+d,[0,0,0],()=>{
    const wing=(p,z0,z1,c)=>shell(p.map(([x,y])=>[d*x,y]),z0,z1,c,.069)
    wing([[5,-3],[10,-1.2],[13,6.8],[25,14.5],[25.2,18.4],[17,16.9],[6,16]],-.81,.28,carbon)
    wing([[5,-3.45],[9.7,-1.5],[12,3.8],[25.18,13.62],[25.3,15.21],[10,6],[5,1.2]],.22,.62,ochre)
    wing([[5,-1.26],[10,1.3],[12,4.9],[25.32,14.24],[25.33,17.99],[19,16.2],[12,13.2],[5,11.1]],.43,.79,red)
    wing([[6,5.36],[12,8.54],[20,14.7],[17,16.24],[6,15.38]],.82,.91,steel)
    wing([[6,6.22],[10.15,8.07],[17,14.93],[16.58,15.76],[6,15.52]],.91,.94,carbon)
    for(let j=0;j<9;j++)box([(10.73+.72*j)*d,10.1+j*.56,1.03],[.28,2.21-.13*j,.085],yellow,.55*d)
    wing([[18,14.19],[25.39,15.86],[25.14,18.79],[18,17.34]],.89,1.19,ruby)
    box([d*25.29,15.9,1.39],[.23,2.41,.26],red,[.23,0,0])
    box([d*25.32,13.44,.94],[.17,.33,.13],beacon)
    const fin=(p,inset,out,c)=>shell(p,d*inset,d*out,c,.066,true)
    fin([[10,2.3],[20.1,1.44],[25,10.85],[21.8,10.46],[18.7,9.3],[13.27,5.52]],3.01,3.84,red)
    fin([[13,3.06],[19.82,2.71],[23.3,9.62],[20.73,8.83],[16.9,5.58]],2.94,3.9,carbon)
    fin([[17.5,6.12],[21.84,5.24],[22.2,6.03],[18.66,7]],2.89,3.94,yellow)
    for(let j=0;j<4;j++)box([d*3.96,16.9+j*.72,4.25],[.15,.2,.86],ruby,[-.56,0,0])
    box([d*4.46,12.,3.76],[1.26,5.55,1.04],ruby)
    box([d*4.53,12.,4.79],[.94,5.11,.14],steel)
    for(let j=0;j<11;j++)box([d*4.51,8.64+j*.69,5.03],[.8,.2,.12],black)
   })
   part('Hull • turbine '+d,[0,0,0],()=>{
    let x=d*8.41
    for(let y of [-4,1.12,6])beam([d*4.4,y,1.51],[x,y+2,-.85],1.2,steel,8,1.45)
    for(let [y0,y1,r0,r1,c] of [[-7.41,-5.4,1.46,2.26,ochre],[-5.4,-4.1,2.26,2.34,yellow],[-4.1,-3.66,2.42,2.42,steel],[-3.66,4.,2.23,2.63,ruby],[4.,6.,2.64,2.71,red],[6.,10.,2.56,2.45,steel],[10.,15.,2.4,2.35,black],[15.,17.25,2.43,2.43,red],[17.25,18.1,2.43,2.03,steel],[18.1,20.52,1.87,2.32,carbon],[20.46,20.86,2.36,2.36,steel],[20.86,21.,2.2,2.2,jet]]){
     beam([x,y0,.79],[x,y1,.79],r0,c,48,r1)
    }
    engineBell(x,21.,.79,2.32)
    for(let z of [-1.89,1.46])engineBell(d*2.75,22.68,z,1.871)
    tor(x,-7.43,.79,1.39,.081,steel)
    tor(x,-7.65,.79,1.226,.048,al)
    tor(x,-7.641,.79,.88,.021,teal)
    for(let j=0;j<18;j++){
     let a=j*TAU/18
     beam([x+1.473*sin(a),-7.348,.79+1.473*cos(a)],[x+2.267*sin(a),-5.42,.79+2.267*cos(a)],.034,j%3===0?carbon:yellow,6)
     for(let [y,r] of [[-7.583,1.311],[-4.111,2.363],[-2.874,2.357],[2.343,2.72],[16.834,2.428]]){
       rail(x+r*sin(a),y-.039,.79+r*cos(a),.052,.12,al,6)
     }
    }
    for(let [y,m] of [[-7.53,black],[-7.6,steel],[-7.64,black]])rail(x,y,.79,m===steel?1.39:1.22,.125,m,44)
    for(let j=0;j<13;j++){
     let a=j*TAU/13
     box([x+.78*sin(a),-7.68,.79+.78*cos(a)],[.085,.095,.39],steel,[0,a,.55])
     rail(x+2.39*sin(a),10,.79+2.39*cos(a),.15,5.35,j%2?al:ochre,6)
    }
    beam([x,-7.73,.79],[x,-8.31,.79],.51,al,24,.076)
    for(let y of [-3.33,-2.86,2.32,4.,5.79,7.59,14.8,16.82,19.8]){
     let r=2<y&&y<10?2.77:y<18?2.48:2.22
     rail(x,y,.79,r,.19,y<5?steel:ochre,48)
    }
    for(let z of [-1.89,1.46]){
     beam([d*2.75,15,z],[d*2.75,22.4,z],1.46,steel,32,1.88)
     rail(d*2.75,22.25,z,1.55,.43,carbon,32)
    }
    for(let [xx,y,z,sc] of [[d*5.68,-11.28,1.13,1.1],[d*13.,6.44,-.7,.79],[d*16.,8.66,-.7,.76]]){
     rail(xx,y-1,z,sc,1+4*sc,red,22)
     for(let a of [-.47,.47]){
       rail(xx+a*sc,y-2.78,z,.34*sc,2.78,ochre,16)
       rail(xx+a*sc,y-3.05,z,.38*sc,.32,steel,16)
       rail(xx+a*sc,y-3.09,z,.24*sc,.04,black,16)
     }
    }
    for(let y of [-10,-11,-12,-13])box([d*5.08,y,.7],[.13,.32,.31],lamp)
   })
   part('Hull • fleet crest '+d,[0,0,0],()=>{
    let y=-.07,z=.82
    beam([10.08*d,y,z],[10.63*d,y,z],1.842,carbon,48)
    for(let [x,w,c] of [[10.75,2.31,steel],[10.86,2.20,black],[10.96,2.02,yellow]])beam([(x-.25)*d,y,z],[x*d,y,z],w,c,54)
    const emblem=(p,m,x)=>shell(p.map(([a,b])=>[y+a,z+b]),(x-.055)*d,x*d,m,.008,true)
    const coin=(u,v,r,c,x)=>beam([(x-.052)*d,y+u,z+v],[x*d,y+u,z+v],r,c,r<.08?10:30)
    coin(0,0,.99,black,11.01)
    emblem([[-1.74,.37],[-1.03,.21],[-.31,.42],[.31,.42],[1.03,.21],[1.74,.37],[1.32,-.02],[1.66,-.14],[1.18,-.3],[1.35,-.51],[.86,-.51],[1,-.76],[.35,-.64],[0,-.44],[-.35,-.64],[-1,-.76],[-.86,-.51],[-1.35,-.51],[-1.18,-.3],[-1.66,-.14],[-1.32,-.02]],black,11.06)
    for(let u of sides){
     emblem([[u*.074,.12],[u*.62,.34],[u*.93,.39],[u*.84,.073],[u*.42,-.04],[u*.16,-.055]],yellow,11.10)
     coin(u*.44,.78,.31,black,11.07)
     coin(u*.44,.78,.18,yellow,11.11)
    }
    coin(0,-.2,.21,yellow,11.13)
    emblem([[-.57,-.55],[.57,-.55],[.26,-.82],[-.26,-.82]],yellow,11.14)
    for(let j=0;j<11;j++)coin(2.11*sin((j-5)*.48),2.11*cos((j-5)*.48),.054,lamp,11.03)
   })
  }
 })
 root.scale.setScalar(scale)
 root.traverse(o=>{if(o.isMesh){o.material=mat;o.layers.disable(2)}})
 function view(id,name,eye,aim,fov,portraitEye,portraitAim,portraitFov,description){
  return {id,name,eye:map(eye),aim:map(aim),fov,portraitEye:map(portraitEye),portraitAim:map(portraitAim),portraitFov,description}
 }
 return [
   view('hull','Egg Carrier',[39,-47,20],[1.3,4.22,.88],31.2,[24,-63,46],[3.36,.44,1.26],63,'The flight deck runs from the split bow to the command cupola. Two engine pods carry the fleet crest.'),
   view('deck','Flight deck',[-1.7,-20.7,5.51],[0,-.8,6.41],33,[-1.2,-20.6,6.79],[.04,.2,5.66],51,'Deck lights flank the approach to the glass cupola. The twin rudders rise beyond it.'),
   view('turbines','Engine nacelles',[22.6,34.1,8.31],[5.26,12.83,2.39],46,[17,33.32,7],[7.1,16.02,3.7],62,'Six engine exhausts sit below the swept tail fins. The outer nacelles sit at the wing roots.')
 ]
}
