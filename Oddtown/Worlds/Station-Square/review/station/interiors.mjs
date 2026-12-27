// The marker identifies an aperture in the existing box or circular frame. Coordinates
// are local to the façade. Several sheets of glass can share one physical room.
const records=new WeakMap(),base=1024
export function glazing(k,x,z,w,h,label='',direction=0){
 if(!records.has(k))records.set(k,[])
 return base+records.get(k).push({x,z,w,h,label,direction})-1
}
function style(name,shop,r){
 if(/Downtown · High (Tempo|Coda)/.test(name)&&shop&&shop!=="OFFICE")return 13
 if(name.includes('Downtown · 24 '))return !shop||shop==='OFFICE'?2:11
 if((name.includes('Downtown · 2 ')||name.includes('Shore road -1 · BOOKS'))&&shop)return 13
 if((name.includes('Downtown · 37 ')||name.includes('Downtown · High Pulse'))&&shop&&shop!=='OFFICE')return 15
 if(name.includes('Downtown · 38 ')&&shop&&shop!=='OFFICE')return 10
 if(name.includes('Redbrick Court')||shop==='CIVIC')return 3
 if(shop==='SUITE')return 2
 if(shop==='OFFICE'||name.includes('harbour offices'))return 0
 if(shop==='RAIL')return 4
 if(!shop){
  if(/HOTEL/.test(name))return 2
  return r<.42?0:1
 }
 if(shop==='FILM')return 14
 if(/BOOK|ARCADE/.test(shop))return 6
 if(/FLOWER/.test(shop))return 12
 if(/MARKET|FOOD|BAKE/.test(shop))return 7
 if(/BELLE|SPORT|SHOE/.test(shop))return 8
 if(/TEA|DINER|DELI|CAFE/.test(shop))return 9
 if(/BANK|METRO|POST|PARCEL|TICKET/.test(shop))return 10
 if(/HOTEL/.test(shop))return 11
 return 5
}
export function interiors(T,k){
 const meta=records.get(k)||[],geo=new T.BufferGeometry(),attr={position:[],normal:[],opening:[],extent:[],identity:[]},indices=[]
 const p=new T.Vector3(),n=new T.Vector3(),origin=new T.Vector3()
 const seen=new Map()
 const room=(obj,m)=>{
  if(seen.has(m))return seen.get(m)
  // Rotate the local width coordinate with the window normal.
  const dir=m.direction,ax=dir===2?-1:dir===-1?0:1,ay=dir===-1?-1:0
  origin.set(m.x*ax,m.x*ay,m.z).applyMatrix4(obj.matrixWorld)
  const u=origin.x*8.17+origin.y*21.78+origin.z*36.47
  const seed=(Math.sin(u)*162.71%1+1)%1
  const id=style(obj.name,m.label,seed),retail=id>=4
  const H=retail?m.h*(id===4?1.07:1.02):m.h*(m.h>2?1.116:1.434+.178*seed)
  const W=m.w*(retail?1.03:m.w>m.h*1.54?1.14:1.44+.47*seed)
  const D=H*(retail?.845+.548*seed:.67+.419*seed)
  const info={ax,ay,width:W,height:H,depth:D,id,seed}
  seen.set(m,info)
  return info
 }
 k.root.updateMatrixWorld(true)
 k.root.traverse(obj=>{
  if(!obj.isMesh)return
  const a=obj.geometry.attributes,src=obj.geometry.index?.array
  if(!a.fx||!src||!a.pigment)return
  if(!/^(Skyline|Terminus|Downtown|West gallery|Hotel|Shore road|Platform|Bookends)/.test(obj.name))return
  const bag=[],remap=new Map(),station=obj.parent.name==='Terminus',skyline=obj.parent.name==='Skyline'
  function rail(i){
   // Existing station glass and distant skyline predate the markers. Match their
   // original pigments here so the shared metro kit remains unchanged.
   if(a.normal.getY(i)>-.999)return
   const rgb=a.pigment.array,ix=i*3,col=(Math.round(rgb[ix]*255)<<16)|(Math.round(rgb[ix+1]*255)<<8)|Math.round(rgb[ix+2]*255)
   const u=a.position.getX(i),z=a.position.getZ(i)
   if(station&&col===0x438594)return {x:Math.sign(u)*6.642,z:2.775,w:6.98,h:5.23,label:'RAIL'}
   if(station&&col===0x196478)return {x:0,z:2.11,w:5.92,h:4.1,label:'RAIL'}
   if(skyline&&col===0x236788){
    const b=i-i%4
    return {x:(a.position.getX(b)+a.position.getX(b+3))*.5,z:(a.position.getZ(b)+a.position.getZ(b+3))*.5,w:.56,h:.46,label:'OFFICE'}
   }
  }
  for(let q=0;q<src.length;q+=3){
   const ix=src[q],slot=a.fx.getX(ix)-base
   let m=slot>=0?meta[slot]:undefined
   if(!m&&(station||skyline))m=rail(ix)
   if(m&&((m.direction===-1?-a.normal.getX(ix):m.direction===2?a.normal.getY(ix):-a.normal.getY(ix))>.999)){
    const {ax,ay,width,height,depth,id,seed}=room(obj,m)
    for(let j=q;j<q+3;j++){
     const i=src[j]
     if(!remap.has(i)){
      p.fromBufferAttribute(a.position,i)
      const x=p.x*ax+p.y*ay-m.x,z=p.z-m.z
      p.applyMatrix4(obj.matrixWorld)
      n.fromBufferAttribute(a.normal,i).transformDirection(obj.matrixWorld)
      remap.set(i,attr.position.length/3)
      attr.position.push(p.x,p.y,p.z);attr.normal.push(n.x,n.y,n.z)
      attr.opening.push(x,z);attr.extent.push(width,depth,height);attr.identity.push(id,Math.round(seed*4096)/4096)
     }
     indices.push(remap.get(i))
    }
   }else bag.push(ix,src[q+1],src[q+2])
  }
  if(bag.length<src.length){
    obj.geometry.setIndex(bag)
    for(let i=0;i<a.fx.count;i++)if(a.fx.getX(i)>=base)a.fx.setX(i,0)
  }
 })
 records.delete(k)
 if(!indices.length)return
 for(const [name,data]of Object.entries(attr))geo.setAttribute(name,new T.Float32BufferAttribute(data,['opening','identity'].includes(name)?2:3))
 geo.setIndex(indices);geo.computeBoundingSphere()
 const mat=new T.ShaderMaterial({uniforms:k.uni,vertexShader,fragmentShader})
 const mesh=new T.Mesh(geo,mat)
 mesh.layers.enable(2);mesh.renderOrder=1;mesh.name='Station Square · interior mapped glazing'
 k.root.add(mesh)
}
const vertexShader=`
attribute vec2 opening,identity;
attribute vec3 extent;
varying vec2 uvPane,room;
varying vec3 panel,span,axis;
void main(){
  panel=(modelMatrix*vec4(position,1.)).xyz;
  span=extent;uvPane=opening;room=identity;axis=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(panel,1.);
}
`
const fragmentShader=`
varying vec2 uvPane,room;
varying vec3 panel,span,axis;
uniform vec3 mist,key,solar;
uniform float depthBase,depthRange,haze,sundown;
const vec3 ivory=vec3(.98,.84,.59), walnut=vec3(.41,.217,.161), oak=vec3(.738,.422,.231);
const vec3 dark=vec3(.102,.108,.137), brass=vec3(.95,.642,.247), milk=vec3(1.,.936,.818);
const vec3 lit=vec3(1.45,1.235,.797);
vec3 ro,rd,inv,finish,accent,parchment;
float nearest,r,kind,pixel,hitStyle;
vec3 hitCenter,hitSize,hitFace,hitColor;
float random(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.1027,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float mask(vec2 p,vec2 center,vec2 halfSize){
 vec2 a=abs(p-center)-halfSize;
 return 1.-smoothstep(-pixel,pixel,max(a.x,a.y));
}
float ellipse(vec2 p,vec2 center,vec2 s){
 return 1.-smoothstep(.9,1.04,length((p-center)/s));
}
vec3 swatch(float t){
 if(t<.18)return vec3(.129,.484,.457);
 if(t<.34)return vec3(.85,.323,.167);
 if(t<.49)return vec3(.859,.615,.183);
 if(t<.67)return vec3(.27,.46,.673);
 if(t<.8)return vec3(.71,.33,.403);
 return vec3(.469,.633,.346);
}
// A continuous line of shelving. Goods and joinery use the same grid on all
// visible faces, with denser, individually banded spines at the book shop.
vec3 rack(vec2 q,float count,float rows,float id){
 float books=float(kind==6.||kind==3.||kind==0.);
 float buns=float(kind==7.||kind==9.);
 float footwear=float(kind==8.);
 float clerks=float(kind==10.||kind==11.);
 vec2 t=q*vec2(kind==13.?floor(count*.61):mix(count,count*1.93,books),rows);
 vec2 b=fract(t);vec2 cell=floor(t);
 float v=random(cell+vec2(7.3,id*34.1+r*29.));
 vec3 c=mix(walnut*.53,oak*.92,b.y);
 float itemHeight=.52+.362*v;
 vec3 item=swatch(fract(v*42.6))*.89;
 if(v>.94)item=ivory;
 if(kind==13.){
   vec2 u=vec2(b.x-.5,b.y-.536);
   if(max(abs(u.x),abs(u.y))<.437)c=mix(item,milk,v*.231);
   float disc=length(u);
   if(v<.61){
     if(disc<.374)c=dark;
     if(disc<.141)c=ivory;
     if(disc<.049)c=item;
   }else{
     if(max(abs(u.x),abs(u.y))<.316)c=mix(item,walnut,.39);
     if(abs(u.y-.176)<.046&&abs(u.x)<.226)c=ivory;
     if(length(u+vec2(.0,.124))<.155)c=brass;
   }
 }else if(kind==12.){
   c=mix(c,vec3(.23,.53,.2),ellipse(b,vec2(.47,.546),vec2(.376,.224)));
   c=mix(c,mix(oak,ivory,v*.69),mask(b,vec2(.49,.247),vec2(.302,.153)));
   vec2 fl=b-vec2(.471,.697);
   c=mix(c,mix(vec3(1.,.114,.221),vec3(1.,.817,.276),v),ellipse(fl,vec2(0),vec2(.264,.174)));
   c=mix(c,milk,ellipse(fl,vec2(0),vec2(.083,.059)));
 }else if(books>.5){
   c=mix(c,item,mask(b,vec2(.5,.1+itemHeight*.5),vec2(.455,itemHeight*.5)));
   c=mix(c,ivory*.83,mask(b,vec2(.5,itemHeight-.034),vec2(.35,.049)));
   c=mix(c,brass*.82,mask(b,vec2(.5,.236),vec2(.418,.029)));
 }else if(buns>.5){
   if(mod(cell.y,2.)==1.){
     c=mix(c,mix(vec3(.75,.204,.082),vec3(.993,.704,.183),v),ellipse(b,vec2(.5,.366),vec2(.474,.258)));
     c=mix(c,ivory,ellipse(b,vec2(.437,.451),vec2(.287,.071)));
     c=mix(c,oak,mask(b,vec2(.5,.168),vec2(.476,.095)));
   }else{
     c=mix(c,item,mask(b,vec2(.5,.341),vec2(.354,.226)));
     c=mix(c,mix(item,ivory,.32),mask(b,vec2(.5,.598),vec2(.21,.12)));
     c=mix(c,milk,mask(b,vec2(.5,.36),vec2(.272,.082)));
   }
 }else if(footwear>.5){
   c=mix(c,item,max(ellipse(b,vec2(.48,.368),vec2(.438,.154)),mask(b,vec2(.733,.467),vec2(.133,.206))));
   c=mix(c,milk,mask(b,vec2(.5,.217),vec2(.459,.043)));
 }else if(clerks>.5){
   c=mix(c,mix(walnut,oak,v*.58),mask(b,vec2(.5),vec2(.461,.448)));
   c=mix(c,ivory,mask(b,vec2(.5,.645),vec2(.287,.078)));
   c=mix(c,brass,mask(b,vec2(.5,.378),vec2(.113,.073)));
 }else{
   c=mix(c,item,mask(b,vec2(.5,.39),vec2(.354,.285)));
   c=mix(c,mix(item,ivory,.32),mask(b,vec2(.5,.672),vec2(.291,.132)));
   c=mix(c,milk,mask(b,vec2(.5,.432),vec2(.274,.104)));
 }
 // Wide fascia, wire of gilt, and timber uprights.
 if(b.y<.122)c=mix(oak,ivory,.34);
 if(b.y<.039)c=walnut*.83;
 if(fract(q.x*max(1.,floor(count*.25)))<.038)c=walnut;
 return c*(.75+.268*smoothstep(.0,.38,b.y))*(1.-.339*smoothstep(.73,1.,b.y));
}
vec3 wallpaper(vec2 uv){
 vec2 q=uv;
 vec3 c=parchment*(.79+.18*q.y);
 c*=.942+.058*step(.5,fract(q.x*21.));
 if(q.y<.32){
   c=mix(walnut,accent,.32);
   c*=.83+.17*smoothstep(.01,.055,fract(q.x*12.));
 }
 if(abs(q.y-.32)<.019||abs(q.y-.955)<.035||q.y<.047)c=oak;
 if(abs(q.y-.347)<.007)c=brass;
 return c;
}
// Ray versus a closed rectangular volume. Distances are comparable between
// fixtures and room surfaces, independent of which pane revealed them.
void solid(vec3 center,vec3 size,vec3 color,float style){
 vec3 lo=(center-size*.5-ro)*inv,hi=(center+size*.5-ro)*inv;
 vec3 a=min(lo,hi),b=max(lo,hi);
 float hit=max(a.x,max(a.y,a.z));
 if(hit<=.0||hit>=nearest||hit>min(b.x,min(b.y,b.z)))return;
 nearest=hit;
 hitCenter=center;hitSize=size;hitColor=color;hitStyle=style;hitFace=a;
}
// Evaluate the nearest object's material just once, regardless of shelf count.
void shadeObject(){
 vec3 q=(ro+rd*nearest-hitCenter)/hitSize+.5;
 vec3 c=hitColor,a=hitFace;
 float style=hitStyle;
 bool top=a.z>max(a.x,a.y),side=a.x>a.y;
 if(!top){
   vec2 f=side?q.yz:q.xz;
   if(style==1.||style==2.){
     c=rack(f,side?3.:(style==1.?14.:7.),style==1.?4.:2.,style);
   }else if(style==3.){
     if(f.y>.886)c=ivory;
     else if(f.y<.123)c=walnut*.55;
     else if(min(fract(f.x*6.),1.-fract(f.x*6.))<.044)c*=.69;
     if(abs(f.y-.711)<.031)c=brass;
   }else if(style==4.){
     c=f.y<.073?milk:accent*(.68+.22*f.y);
     if(abs(f.y-.161)<.043)c=brass;
   }else if(style==5.){
     // Raised register face and segmented keys.
     c=mix(vec3(.038,.187,.223),vec3(.062,.281,.311),f.y);
     if(abs(f.y-.63)<.034&&f.x>.107&&f.x<.589)c=vec3(.538,.888,.673);
     if(abs(f.y-.482)<.033&&f.x>.107&&f.x<.468)c=ivory;
     if(f.y<.227&&fract(f.x*8.)>.248)c=accent;
   }else if(style==6.){
     // Jacket and gilt spine on the featured books.
     vec2 d=abs(f-.5);
     c=side?walnut:accent;
     if(max(d.x,d.y)<.436)c=brass;
     if(max(d.x,d.y)<.396)c=accent*.712;
     if(d.x<.212&&abs(f.y-.691)<.041)c=milk;
     if(d.x<.286&&abs(f.y-.572)<.024)c=ivory;
     if(length(f-vec2(.5,.337))<.117)c=brass;
   }
   c*=(side?.672:.916)*(.76+.24*smoothstep(.0,.32,q.z));
 }else c*=1.26;
 finish=c;
}
vec3 landscape(vec2 p,vec3 mount){
 if(min(min(p.x,p.y),1.-max(p.x,p.y))<.051)return walnut;
 if(min(min(p.x,p.y),1.-max(p.x,p.y))<.11)return milk;
 if(r<.23||kind==3.){
   vec2 a=(p-.5)*vec2(1.31,1.);
   vec3 c=kind==3.?vec3(.191,.284,.313):accent;
   if(abs(a.x)<.381&&abs(a.y)<.237)c=ivory;
   if(abs(a.x)<.258&&p.y>.484&&p.y<.688&&fract(p.y*16.)>.62)c=walnut;
   if(length(a-vec2(.205,-.117))<.099)c=brass;
   return c;
 }
 vec3 c=mix(vec3(.234,.533,.624),mount,.35);
 if(r>.636){
   c=mix(c,vec3(.315,.517,.638),p.y);
   if(length((p-vec2(.371,.645))*vec2(1.4,1.))<.121)c=ivory;
   if(p.y<.264+floor(random(vec2(floor(p.x*10.),.7))*4.)*.09)c=mix(walnut,dark,.528);
   if(p.y<.213)c=accent;
   return c;
 }
 if(length((p-vec2(.672,.663))*vec2(1.4,1.))<.133)c=ivory;
 if(p.y<.66-.79*abs(p.x-.25)||p.y<.473-.51*abs(p.x-.693))c=accent*.75;
 if(p.y<.297)c=vec3(.153,.347,.464);
 return c;
}
void main(){
 float dist=distance(cameraPosition,panel);
 vec3 v=normalize(panel-cameraPosition),n=normalize(axis);
 float forward=max(.00001,-dot(v,n));
 vec3 tangent=vec3(-n.y,n.x,0.);
 // Camera ray in unit-room coordinates. Window X and height, room depth along Y.
 kind=floor(room.x+.5);r=floor(room.y*4096.+.5)/4096.;
 float business=float(kind>=4.);
 ro=vec3(uvPane.x/span.x+.5,0.,uvPane.y/span.z+.5);
 ro.z=clamp(ro.z,.003,.997);
 rd=vec3(dot(tangent,v),forward,v.z)/span;
 rd+=mix(vec3(-.000001),vec3(.000001),step(vec3(0.),rd));
 inv=1./rd;
 vec3 limit=(step(vec3(0.),rd)-ro)*inv;
 nearest=min(limit.x,min(limit.y,limit.z));
 vec3 q=ro+rd*nearest;
 pixel=clamp(dist*.00107/span.z,.001,.019);
 accent=swatch(fract(6.371*r));
 if(kind==2.)accent=mix(vec3(.096,.251,.427),vec3(.14,.514,.529),r);
 if(kind==3.)accent=vec3(.251,.368,.352);
 parchment=mix(vec3(.654,.635,.575),vec3(1.,.772,.474),r*.716);
 
 bool end=nearest==limit.y;
 bool roof=nearest==limit.z&&rd.z>.0;
 float emit=0.;
 float lampOn=max(business,step(.32,fract(r*7.381+.408)));
 vec3 lampTint=mix(vec3(1.1,.948,.667),vec3(1.05,.823,.533),r);
 // Recessed bays and beams break up the ceiling in low-angle street views.
 if(nearest==limit.z){
   if(roof){
    vec2 tile=q.xy*vec2(floor(span.x/span.z*(.724+.902*fract(r*6.31)))+1.,business>.5?2.:1.+floor(2.991*fract(8.163*r)));
    vec2 uv=abs(fract(tile)-.5);
    finish=parchment*(.798-.16*max(uv.x,uv.y));
    if(max(uv.x,uv.y)>.452)finish=mix(walnut,parchment,.142+.471*fract(r*10.));
    if(kind==3.||kind==0.)finish*=.833+.221*step(.021,abs(q.x-.573));
    float bulb=kind==0.?max(uv.x*.72,uv.y):length(uv);
    if(bulb<.119)finish=oak;
    if(bulb<.091){finish=mix(walnut,lit,lampOn);emit=.69*lampOn;}
    finish+=vec3(1.,.639,.227)*.18*exp(-6.*bulb)*lampOn;
   }else{
    vec2 p=q.xy*vec2(8.,7.);
    vec2 b=fract(p);
    finish=mix(oak,ivory,.16+.147*mod(floor(p.x)+floor(p.y),2.));
    if(min(b.x,b.y)<.027)finish=walnut;
    if(business<.5||kind==11.){
      vec2 rug=abs(q.xy-vec2(.49,.44))/vec2(.385,.318);
      float v=max(rug.x,rug.y);
      if(v<1.)finish=v<.873||v>.943?accent*.839:ivory;
    }
    finish*=.76+.198*(1.-q.y);
    if(business>.5){
      vec2 d=max(abs(q.xy-vec2(.5,.55))-vec2(.254,.089),vec2(0.));
      finish*=.61+.39*smoothstep(.0,.081,length(d));
    }
   }
 }else{
   vec2 wall=vec2(end?q.x:q.y,q.z);
   finish=wallpaper(wall);
   if(!end){
     if(kind>=5.&&kind!=11.){
       vec2 f=(wall-vec2(.169,.167))/vec2(.79,.674);
       if(min(f.x,f.y)>0.&&max(f.x,f.y)<1.)finish=rack(f,8.,4.,2.);
     }else{
       vec2 f=(wall-vec2(.248,.433))/vec2(.486,.37);
       if(min(f.x,f.y)>0.&&max(f.x,f.y)<1.)finish=landscape(f,accent);
       if(kind==0.||kind==3.){
         vec2 u=(wall-vec2(.211,.126))/vec2(.51,.641);
         if(min(u.x,u.y)>0.&&max(u.x,u.y)<1.&&q.x<.495)finish=rack(u,6.,3.,3.);
       }
     }
   }else{
     vec2 center=vec2(.538,.638);
     if(kind==0.||kind==3.)center.x=.65;
     if(business>.5)center.x=.5;
     vec2 f=(wall-center)/vec2(.458,.311)+.5;
     if((kind<4.||kind==6.||kind==7.||kind==9.)&&min(f.x,f.y)>0.&&max(f.x,f.y)<1.)finish=landscape(f,accent);
     if(kind==4.||kind==10.||kind==11.){
       if(kind==4.){
         vec2 board=abs(wall-vec2(.5,.678));
         if(board.x<.358&&board.y<.219)finish=walnut;
         if(board.x<.341&&board.y<.207)finish=dark;
         if(board.x<.324&&board.y<.17&&fract(wall.y*16.)<.339&&fract(wall.x*28.)<.841)finish=ivory;
       }
       float clock=length((wall-vec2(.5,.715))*vec2(span.x/span.z,.976));
       if(clock<.154)finish=clock>.128?walnut:ivory;
       if(clock<.098&&((wall.y>.7&&abs(wall.x-.5)<.005)||(wall.x>.49&&abs(wall.y-.712)<.009)))finish=dark;
     }
     if(kind!=2.&&kind!=1.&&wall.x>.839&&wall.y<.726){
       finish=wall.x<.858||wall.y>.707?walnut:oak*.782;
       if(length(wall-vec2(.887,.34))<.015)finish=brass;
     }
   }
   finish*=.721+.273*wall.y;
   if(!end)finish*=.776+.107*q.y;
 }
 float wallHit=nearest;
 if(business>.5){
   if(kind==14.||kind==15.){
     // Luminous film posters and ticket window, or coin-op cabinets in the arcade.
     bool screen=kind==14.;
     vec3 velvet=screen?vec3(.52,.035,.082):vec3(.109,.054,.229);
     if(roof){
       finish=velvet*.62+vec3(.052);
       vec2 light=abs(fract(q.xy*vec2(7.,4.))-.5);
       if(length(light)<.095){finish=lit;emit=1.;}
     }else if(nearest==limit.z){
       finish=mix(velvet,dark,.47*smoothstep(.018,.034,abs(fract((q.x+q.y*.17)*19.)-.5)));
     }else{
       vec2 uv=vec2(end?q.x:q.y,q.z);
       finish=velvet*(.67+.32*sin(uv.x*157.));
       if(abs(uv.y-.88)<.017||abs(uv.y-.07)<.012)finish=brass;
       float n=floor(uv.x*3.);
       vec2 pos=vec2(fract(uv.x*3.)-.5,uv.y-.588);
       if(abs(pos.x)<.38&&abs(pos.y)<.258){
         finish=brass;
         if(abs(pos.x)<.34&&abs(pos.y)<.245){
            vec3 sky=swatch(.231+n*.281);
            finish=mix(sky,vec3(.145,.058,.28),.53+pos.y*2.);
            if(length((pos-vec2(.042,.091))*vec2(.609,1.))<.083)finish=lit;
            if(pos.y<-.013-.28*abs(sin(4.*pos.x+n)))finish=dark;
            if(abs(pos.y+.166)<.022&&abs(pos.x)<.274)finish=ivory;
         }
       }
     }
     if(screen){
       solid(vec3(.5,.54,.196),vec3(.422,.248,.39),velvet,3.);
       solid(vec3(.5,.54,.397),vec3(.428,.252,.038),brass,0.);
       solid(vec3(.5,.583,.543),vec3(.116,.128,.233),walnut,0.);
       solid(vec3(.5,.502,.593),vec3(.127,.045,.127),dark,0.);
       solid(vec3(.5,.469,.601),vec3(.107,.019,.099),vec3(.286,.858,.88),0.);
       for(int i=0;i<2;i++){
         float x=.279+.443*float(i);
         solid(vec3(x,.361,.562),vec3(.014,.033,.891),brass,0.);
         solid(vec3(x,.271,.208),vec3(.027,.039,.396),brass,0.);
       }
       solid(vec3(.5,.37,.761),vec3(.471,.129,.168),velvet,0.);
       solid(vec3(.5,.37,.671),vec3(.483,.135,.019),brass,0.);
     }else{
       for(int i=0;i<4;i++){
         float x=.138+float(i)*.239,y=mod(float(i),2.)*.169+.467;
         vec3 paint=swatch(.215*float(i));
         solid(vec3(x,y,.321),vec3(.204,.22,.636),paint,0.);
         solid(vec3(x,y-.119,.454),vec3(.172,.038,.224),dark,0.);
         solid(vec3(x,y-.149,.454),vec3(.142,.028,.176),mix(paint,vec3(.05,.97,.999),.4),0.);
         solid(vec3(x,y-.126,.286),vec3(.217,.197,.07),dark,0.);
         solid(vec3(x,y-.093,.648),vec3(.21,.167,.097),ivory,0.);
       }
     }
   }else if(kind==4.){
     solid(vec3(.5,.895,.261),vec3(.795,.158,.216),accent,3.);
     solid(vec3(.5,.895,.38),vec3(.818,.168,.026),ivory,0.);
     solid(vec3(.179,.886,.47),vec3(.107,.107,.194),walnut,3.);
     solid(vec3(.771,.866,.439),vec3(.142,.127,.113),walnut,3.);
     solid(vec3(.259,.496,.205),vec3(.366,.072,.31),oak,3.);
     solid(vec3(.745,.496,.205),vec3(.366,.072,.31),oak,3.);
   }else{
     // A rear wall of stock, a service desk and independently
     // occluded merchandise near the glass. A clear central aisle divides the bays.
     if(kind!=11.){
       float shelfWidth=kind==10.?.279:.402;
       solid(vec3(.227,.889,.451),vec3(shelfWidth,.164,.683),oak,1.);
       solid(vec3(.776,.889,.451),vec3(shelfWidth,.164,.683),oak,1.);
     }
     float along=r>.48?.572:.422;
     solid(vec3(along,.554,.178),vec3(.513,.178,.355),mix(accent,walnut,.359),3.);
     solid(vec3(along,.554,.368),vec3(.537,.191,.032),ivory,0.);
     solid(vec3(along+.129,.593,.416),vec3(.039,.051,.089),dark,0.);
     solid(vec3(along+.129,.584,.497),vec3(.093,.032,.084),dark,0.);
     solid(vec3(along+.129,.566,.497),vec3(.081,.011,.058),vec3(.39,.829,.857),5.);
     if(kind<10.||kind>=12.){
       solid(vec3(.189,.175,.186),vec3(.296,.178,.369),oak,2.);
       solid(vec3(.797,.219,.213),vec3(.314,.162,.415),oak,2.);
       solid(vec3(.189,.175,.377),vec3(.301,.18,.021),ivory,0.);
       solid(vec3(.797,.219,.427),vec3(.319,.172,.022),ivory,0.);
       // Stacks of wrapped stock at unequal distances from the glass.
       if(kind==6.||kind==5.){
         solid(vec3(.13,.16,.405),vec3(.091,.072,.038),accent,0.);
         solid(vec3(.129,.16,.434),vec3(.094,.08,.029),ivory,0.);
         solid(vec3(.124,.163,.456),vec3(.088,.071,.019),walnut,0.);
         solid(vec3(.24,.17,.463),vec3(.077,.033,.165),accent,6.);
         solid(vec3(.756,.199,.505),vec3(.093,.035,.158),accent,6.);
       }
       if(kind==8.)solid(vec3(.811,.199,.489),vec3(.144,.106,.124),mix(accent,ivory,.4),0.);
     }else{
       solid(vec3(.16,.323,.231),vec3(.187,.233,.463),accent,3.);
       solid(vec3(.816,.323,.231),vec3(.187,.233,.463),accent,3.);
     }
   }
 }else if(kind==0.||kind==3.){
   solid(vec3(.205,.886,.422),vec3(.345,.184,.802),walnut,1.);
   if(kind==3.)solid(vec3(.877,.843,.439),vec3(.21,.138,.843),walnut,1.);
   solid(vec3(.572,.577,.268),vec3(.639,.25,.125),oak,3.);
   solid(vec3(.294,.577,.113),vec3(.072,.227,.236),walnut,0.);
   solid(vec3(.859,.577,.113),vec3(.071,.227,.236),walnut,0.);
   solid(vec3(.54,.613,.394),vec3(.058,.073,.164),dark,0.);
   solid(vec3(.54,.661,.496),vec3(.31,.059,.22),dark,0.);
   solid(vec3(.54,.624,.496),vec3(.269,.021,.182),vec3(.19,.393,.486),0.);
 }else{
   float s=r>.5?1.:-1.;
   if(kind==2.){
     solid(vec3(.5,.92,.284),vec3(.748,.076,.486),accent,0.);
     solid(vec3(.5,.597,.116),vec3(.629,.68,.231),ivory,0.);
     solid(vec3(.5,.446,.161),vec3(.636,.37,.184),accent,0.);
     solid(vec3(.5,.354,.186),vec3(.643,.063,.175),brass,0.);
     solid(vec3(.35,.769,.258),vec3(.255,.159,.094),milk,0.);
     solid(vec3(.65,.769,.258),vec3(.255,.159,.094),milk,0.);
   }else{
     solid(vec3(.5,.798,.272),vec3(.616,.149,.319),accent,0.);
     solid(vec3(.5,.614,.16),vec3(.616,.298,.189),accent*1.14,0.);
     solid(vec3(.222,.648,.202),vec3(.093,.369,.253),accent,0.);
     solid(vec3(.789,.648,.202),vec3(.093,.369,.253),accent,0.);
     solid(vec3(.363,.678,.328),vec3(.149,.092,.159),ivory,0.);
     solid(vec3(.553,.34,.124),vec3(.382,.169,.066),oak,0.);
     solid(vec3(.548,.338,.061),vec3(.177,.116,.12),walnut,0.);
   }
   float side=.5+.377*s;
   solid(vec3(side,.751,.157),vec3(.173,.222,.319),walnut,3.);
   solid(vec3(side,.718,.407),vec3(.026,.032,.199),brass,0.);
   solid(vec3(side,.718,.5),vec3(.123,.116,.129),lit*.827,0.);
 }
 // Hangs from the ceiling at a third depth, in front of shelves and behind curtains.
 float count=business>.5?3.:1.;
 float pendantX=(floor(clamp(ro.x+rd.x*.34*span.y/forward,0.,.999)*count)+.5)/count;
 float finishAt=nearest;
 float radius=business>.5?.037:.079;
 float drop=.719+.151*fract(r*3.2731);
 if(kind!=0.&&(business>.5||fract(r*7.359)<.612)){
   solid(vec3(pendantX,.34,.5+.5*drop),vec3(.006,.006,1.-drop),walnut,0.);
   solid(vec3(pendantX,.34,drop),vec3(radius*2.,.113,.071),brass,0.);
   solid(vec3(pendantX,.34,drop-.046),vec3(radius*1.54,.092,.049),mix(ivory,lit,lampOn),0.);
   }
 if(nearest<wallHit){
   shadeObject();
   emit=finishAt>nearest&&finish.r>1.12?.89:0.;
 }
 if(business<.5&&kind!=3.){
  // Distinct pleated drapery set back from the mullions.
  float curtainDepth=.061;
  vec2 p=ro.xz+rd.xz*curtainDepth/rd.y;
  float edge=abs(p.x-.5);
  float tie=abs(p.y-.42);
  float threshold=.262+.124*fract(r*5.731)-.119*tie;
  if(curtainDepth/rd.y<nearest&&p.y>.06&&p.y<.957&&p.x>.0&&p.x<1.&&edge>threshold){
    finish=mix(ivory,accent,.4+.294*r)*(.76+.24*cos(157.*p.x));
    if(tie<.023)finish=brass;
  }
  float blinds=fract(r*37.41);
  if(blinds<.379&&p.y>.77-.311*blinds&&p.y<1.&&p.x>.0&&p.x<1.&&curtainDepth/rd.y<nearest){
    if(fract(p.y*28.)>.14)finish=mix(oak,ivory,.35+.47*fract(p.y*28.));
  }
 }
 float occupied=lampOn;
 vec3 ambient=mix(vec3(.714,.774,.816),vec3(.676,.78,.92),r);
 if(business>.5)ambient=vec3(.907,.854,.781);
 vec3 bulbs=mix(vec3(.298,.378,.553),mix(vec3(.771,.776,.761),vec3(1.102,.906,.687),min(1.,r*1.584+business)),max(occupied,business));
 finish*=mix(mix(ambient,bulbs,sundown),vec3(1.15,1.04,.913),emit);
 finish+=vec3(.056,.033,.011)*max(business,occupied)*sundown;
 // Contact falloff near edges, plus pools of warm light under lamps.
 vec3 pt=ro+nearest*rd;
 float edge=min(min(pt.x,1.-pt.x),min(pt.z,1.-pt.z));
 if(nearest<wallHit)finish*=.89+.11*smoothstep(0.,.16,edge);
 float pool=length((pt.xy-vec2(pendantX,.34))*vec2(1.4,1.));
 finish+=lampTint*(.047+.091*sundown)*occupied*exp(-pool*4.);
 if(business<.5)finish*=.791+.184*fract(17.821*r);
 // Fresnel sky, reflected roof lines and soft streaks. Dusk uses the same sky
 // direction and haze as the main world pass.
 vec3 ref=reflect(v,n);
 float sun=max(dot(ref,solar),0.);
 float elevation=smoothstep(-.23,.71,ref.z);
 vec3 sky=mix(vec3(.496,.798,.914),vec3(.137,.438,.83),elevation);
 sky=mix(sky,mix(vec3(.973,.587,.398),vec3(.268,.297,.583),elevation),sundown);
 float skyline=.047+.199*random(floor(ref.xy*10.+.34*panel.xy));
 vec3 reflected=mix(vec3(.119,.249,.342),sky,smoothstep(skyline-.022,skyline+.015,ref.z+.031*panel.z));
 float strength=.178+.49*pow(1.-forward,2.);
 if(business<.5)strength+=.176*(1.-sundown);
 vec3 glass=mix(finish,reflected,strength);
 glass+=vec3(.042,.078,.104)*(1.-sundown*.624);
 glass+=vec3(.984,.78,.494)*.651*pow(sun,96.);
 float glint=fract(dot(panel,tangent)*.626+panel.z*.348+dot(ref,tangent)*.815);
 glass+=vec3(.061,.074,.088)*smoothstep(.893,.939,glint)*(1.-smoothstep(.958,.978,glint));
 float fog=1.-exp(-haze*max(0.,dist-10.));
 gl_FragColor=vec4(mix(glass,mist,fog),clamp((dist-depthBase)/depthRange,.018,.992));
}
`
