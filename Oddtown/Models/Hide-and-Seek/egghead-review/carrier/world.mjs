import {engineering} from './engine.mjs'
import {workshop} from './workshop.mjs'
import {lettering} from './type.mjs'
import {skies,paintDeck} from './atmosphere.mjs'
import {hull} from './hull.mjs'
import {detail} from './fittings.mjs'
// The four extensions to the carrier use the existing E03 ship datum and materials.
// +Y = aft, +Z = up. All surfaces, including the illuminated lettering, are three-dimensional.
export const files=['hangar.bin','cradle.bin']
export const settings={top:0x2689e1,horizon:0xffdeb4,mist:0x96c8de,fog:.007,bounce:0xacbcd9,light:0xffebd1,key:[.21,-.48,.85],solar:[.31,-1,.134]}
const ink=0x0b172d,blue=0x263c61,steel=0x506888,pewter=0x93a6b5,cream=0xffead6,red=0xc01731,scarlet=0xff3441,bronze=0xee9a30,gold=0xffbd45,ice=0x43dfff,mint=0x73ffe2,teal=0x107393,rose=0xff4970
const {cos,sin,PI}=Math,tau=PI*2,pair=[-1,1]
function hangar(T,k,buf){
 const dec=new TextDecoder()
 let i=0
 function take(Type,n){
   let bytes=Type.BYTES_PER_ELEMENT*n,out=new Type(buf.slice(i,i+bytes));i+=bytes;return out
 }
 while(i<buf.byteLength){
   const [len,n,nf]=take(Uint32Array,3),name=dec.decode(take(Uint8Array,len))
   const p=take(Int16Array,n*3),norm=take(Int8Array,n*3),c=take(Uint8Array,n*4),index=take(Uint32Array,nf)
   const rgb=new Uint8Array(n*3),fx=new Float32Array(n*2)
   for(let j=0;j<n;j++){
     for(let u=0;u<3;u++)rgb[j*3+u]=c[j*4+u]
     fx[j*2]=c[j*4+3]===255?1:0;fx[j*2+1]=c[j*4+3]/255
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,v=>v/2620),3))
   geo.setAttribute('normal',new T.BufferAttribute(norm,3,true))
   geo.setAttribute('pigment',new T.BufferAttribute(rgb,3,true))
   geo.setAttribute('fx',new T.BufferAttribute(fx,2));// Clear the original struts across the two access portals, below gallery level.
   let idx=index
   if(name.startsWith('Hull')){
     let dest=0
     for(let t=0;t<nf;t+=3){
       let x=0,y=0,z=1e6
       for(let u=0;u<3;u++){let j=index[t+u]*3;x+=p[j];y+=p[j+1];z=Math.min(z,p[j+2])}
       if(Math.abs(x/7860)>2.74&&Math.abs(y/7860-.32)<1.13&&z/2620<2.73)continue
       for(let u=0;u<3;u++)index[dest++]=index[t+u]
     }
     idx=index.subarray(0,dest)
   }
   geo.setIndex(new T.BufferAttribute(idx,1))
   const mesh=new T.Mesh(geo,k.props['Service trunk'].children[0].material)
   mesh.name='E03 / '+name;mesh.layers.enable(2)
   k.root.add(mesh);k.props[mesh.name]=mesh
 }
}
export function world(T,k,assets){
 lettering(T,k)
 const {part,box,rod,face,ring,hoop,cyl,quad,orb,curve,sign,tint,pick,rand}=k
 
 function stripe(x,y,z,w,h,c,rot=0){box(x,y,z,w,.033,h,c,rot,1)}
 const cut=(x,y,z,w,d,h,c,r=.085)=>{
   const q=Math.min(r,w*.45,h*.45)
   box(x,y,z,w-q*2,d,h,c)
   for(let s of pair){
    box(x+s*(w*.5-q*.5),y,z,q,d,h-2*q,c)
    for(let t of pair)face(x+s*(w*.5-q),y,z+t*(h*.5-q),q,d,c,10)
   }
 }
 function pipe(a,b,r,c,fx=0){rod(a,b,r,c,14,r,fx,.48)}
 function border(x,y,z,w,h,c){
  for(let s of pair){
   box(x+s*w/2,y,z,.037,.04,h,c);box(x,y,z+s*h/2,w+.04,.04,.037,c)
   for(let t of pair)face(x+s*(w*.5-.042),y-.03,z+t*(h*.5-.042),.021,.024,pewter,8)
  }
 }
 // Interior fill is local to the modeled luminous fixtures. The top of the hull is cut away for the deck plan.
 part('Service trunk',[0,0,0],()=>box(0,-6.21,4.37,2,.19,.33,steel))
 const mat=k.props['Service trunk'].children[0].material
 mat.fragmentShader=mat.fragmentShader.replace('float fog=',''+`
   float plan=smoothstep(8.1,10.,cameraPosition.z);
   if(plan>0. && (P.z>mix(9.,2.24,plan) || P.z<-.28))discard;
   if(P.y>7.48 && abs(P.x)>4.08)discard;
   vec3 gleam=vec3(0.);
   float tube=exp(-abs(abs(P.x)-3.94)*1.44)*max(0.,1.-abs(P.z-2.3)*.38);
   if(P.y>-6. && P.y<7.9){
     gleam+=vec3(.08,.64,.88)*tube;
     gleam+=vec3(.6,.24,.05)*exp(-abs(length(P.xy-vec2(0.,.15))-2.39)*5.)*exp(-abs(P.z)*3.);
     gleam+=vec3(.76,.26,.05)*exp(-abs(length(P.xz-vec2(0.,2.56))-2.39)*2.3-abs(P.y-6.55)*1.6);
   }
   if(P.y< -6. && P.y > -13.){
     if(abs(P.x)<2.21)gleam+=vec3(.06,.45,.79)*exp(-abs(abs(P.x)-1.34)*2.)*exp(-abs(P.z)*1.1);
     else if(P.x>0.)gleam+=vec3(.03,.87,.89)*exp(-abs(length(P.xy-vec2(7.,-9.5))-1.26)*1.42);
     else gleam+=vec3(.89,.11,.28)*exp(-abs(P.y+7.03)*.84);
   }
   if(P.y< -13.)gleam+=vec3(.99,.54,.18)*exp(-abs(P.y+21.5)*.43);
   c*=1.04;
   // Static contact occlusion under fixed equipment.
   if(P.z<.06){
     float soft=0.;
     if(P.y< -16.)for(int i=-2;i<=2;i++){
       float a=float(i)*.547;
       vec2 pc=P.xy-vec2(sin(a)*4.27,-18.28-cos(a)*2.99);
       soft+=.39*exp(-dot(pc,pc)*1.1);
     }
     if(P.y> -6.)soft+=.33*exp(-abs(abs(P.x)-3.88)*2.)+.37*exp(-abs(P.y-6.64)*1.73);
     soft+=.48*exp(-abs(length(P.xy-vec2(7.,-9.5))-1.68)*3.8);
     soft+=.38*exp(-abs(length(P.xy-vec2(-6.,-10.55))-1.35)*4.9);
     soft+=.48*exp(-abs(length(P.xy-vec2(0.,-16.55))-1.37)*5.);
     if(P.y< -6. && P.y> -13.){
       soft+=.21*exp(-abs(abs(P.y+9.5)-3.273)*3.);
       soft+=.42*exp(-abs(abs(P.x+6.)-2.69)*2.4-abs(P.y+9.55)*2.2);
     }
     c*=max(.42,1.-soft);
   }
   if(pattern!=1.)c+=vec3(.029,.041,.048)*pow(gloss,9.);
   c+=gleam*(.13+.56*paint);
   c+=.023*vec3(.11,.42,.95)*pow(1.-t,2.);
   if(P.z<.21)c*=.94+.05*coarse;
   float fog=`)
 paintDeck(T,k,mat)
 hangar(T,k,assets['hangar.bin'])
 // Inset transit lights and louvers replace the hangar’s luminous side panels.
 for(let s of pair){
  part('Observation ports '+s,[4.00*s,.0,0],()=>{
    for(let j=0;j<5;j++){
     const y=5.24-j*2.46
     if(j===2){box(0,y,3.59,.23,2.51,.91,blue);continue}
     box(0,y,.64,.26,2.51,1.3,steel)
     box(0,y,3.57,.23,2.51,.82,blue)
     for(let z of [1.13,3.12]){
      box(-.13*s,y,z,.13,2.47,.14,bronze)
      box(-.19*s,y,z-.073,.06,2.42,.035,ice,0,1)
     }
     for(let u of pair){
      box(-.1*s,y+u*1.12,2.14,.18,.12,2,cream)
      box(-.149*s,y+u*.46,2.14,.07,.057,2,ink)
      for(let z of [.29,.47,.65,.83])box(-.135*s,y+.52*u,z,.042,.83,.059,ink)
     }
     box(.09*s,y,2.155,.021,2.36,1.85,0x73ddff,0,1)
     box(.072*s,y,2.64,.031,2.36,.84,0x44abdd,0,1)
     for(let z of [2.07,2.29])box(-.035*s,y,z,.061,2.4,.033,cream)
     for(let u of [-.75,.75])k.fx.halo([-.14*s+4*s,y+u,2.37],ice,1,.23)
    }
    box(0,7.022,2.129,.232,1.133,4.271,steel)
    box(-.126*s,6.878,2.033,.09,.691,3.884,blue)
    box(-.186*s,6.716,2.13,.041,.084,3.917,gold,0,1)
    for(let z of [.087,.15,3.93])for(let [y0,y1]of(z>1?[[-5.82,7.1]]:[[-5.82,-.88],[1.52,7.1]]))pipe([-.18*s,y0,z],[-.18*s,y1,z],.036,gold)
   })
 }
 // The restored rear section opens into the cross passage.
 function door(name,x,y,yaw,span,high,label,col=gold){
   part(name,[x,y,0],()=>{
    const w=span/2
    for(let s of pair){
     for(let i=0;i<3;i++){
      let xx=w-.086*i-.053,q=[steel,ink,col][i],dep=.32-i*.063
      box(s*xx,0,(high-.43)*.5,.09,dep,high-.43,q,0,i===2?1:0)
      box(s*(xx-.218),0,high-.219-.084*i,.091,dep-.025,.649,q,[0,-s*PI/4,0],i===2?1:0)
      box(s*(xx-.45)*.5,0,high-.093*i,xx-.45,dep-.053,.094,q,0,i===2?1:0)
     }
     for(let z of [.29,2.21])for(let l=0;l<3;l++)box(s*(w-.073),-.166,z+.124*l,.161,.045,.063,bronze,[0,s*.47,0])
     box(s*(w-.019),0,1.36,.31,.44,.65,blue)
     for(let d of pair){
      box(s*(w-.019),d*.232,1.414,.251,.041,.389,ink)
      for(let h=0;h<3;h++)box(s*(w-.019),d*.264,1.322+h*.093,.161,.026,.036,h===2?mint:cream,0,1)
     }
    }
    cut(0,0,high+.246,2.314,.31,.434,red)
    cut(0,-.161,high+.246,2.194,.05,.36,ink)
    k.type(label,0,-.211,high+.246,Math.min(1.43,label.length*.211),.232,cream)
    for(let s of pair)face(s*1,-.217,high+.246,.069,.041,col,12,1)
    box(0,0,.005,span,.31,.02,ink)
    for(let j=-8;j<=8;j++)box(j*span/18,0,.022,span/31,.131,.016,bronze,.35)
   },null,yaw)
 }
 function plating(x,y,w,d,n,m,c=blue){
  box(x,y,-.147,w,d,.229,ink)
  const a=w/n,b=d/m
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const cx=x+(i-(n-1)*.5)*a,cy=y+(j-(m-1)*.5)*b
   box(cx,cy,-.04,a-.021,b-.021,.074,tint(c,.97+.09*rand()),0,0,.35)
   for(let s of pair)for(let u of pair)cyl(cx+s*(a/2-.088),cy+u*(b/2-.088),-.004,.024,.012,ink,7)
  }
 }
 part('Hangar forward bulkhead',[0,-6.05,0],()=>{
   for(let s of pair){
    box(s*2.996,0,3.5,2.108,.3,7,blue)
    for(let h of [.6,2.36,3.54]){
     cut(s*2.95,.19,h,1.62,.34,.71,steel)
     for(let i=0;i<7;i++)box(s*2.95,.378,h-.237+.077*i,1.31,.07,.041,ink)
    }
   }
   box(0,0,5.34,4.09,.34,4.48,blue)
 })
 door('Entrance to spine',0,-6.218,0,3.87,3.17,'HANGAR')
 door('Entrance to command deck',0,-12.834,PI,3.86,3.16,'BRIDGE')
 part('Crew passage',[0,-9.5,0],()=>{
   plating(0,0,4.08,7.1,4,8,steel)
   box(0,0,4,4.33,6.79,.2,blue)
   for(let s of pair){
    box(s*1.34,0,.003,.081,6.94,.014,ice,0,1)
    box(s*1.47,0,.004,.042,6.94,.014,cream)
    box(s*.89,0,3.737,.56,6.96,.24,steel)
    for(let q of pair)box(s*.89+.19*q,0,3.534,.068,6.94,.38,ink)
    box(s*.89,0,3.546,.33,6.95,.147,pewter,0,1)
    box(s*.89,0,3.424,.251,6.94,.099,cream,0,1)
    pipe([s*1.47,3.41,3.61],[s*1.47,-3.4,3.61],.116,bronze)
    for(let h of pair){
     box(s*2.06,h*2.66,1.95,.25,1.64,3.9,blue)
     for(let z of [.45,2.15,3.02]){
      box(s*1.91,h*2.66,z,.11,1.446,.79,z===2.15?red:steel)
      box(s*1.84,h*2.66,z,.043,1.269,.614,ink)
      for(let i=0;i<5;i++)box(s*1.78,h*2.66,z-.23+i*.112,.09,1.26,.041,z===2.15&&i===2?ice:steel,0,i===2?1:0)
     }
     for(let z of [1.13,1.37])pipe([s*1.86,h*1.88,z],[s*1.86,h*3.49,z],.07,bronze)
    }
    box(s*2.08,0,3.55,.24,4.18,.88,blue)
   }
   for(let y of [-2.92,-1.81,0,1.81,2.92]){
    box(0,y,3.737,4.10,.16,.297,ink)
    for(let s of pair){
     if(Math.abs(y)>2.4)box(s*1.73,y,3.34,.211,.23,.887,red,[0,-s*.8,0])
     if(y)box(s*1.83,y,1.61,.175,.143,3.21,pewter)
     box(s*.143,y,.005,.337,.085,.016,gold,s*.44)
    }
   }
 })
 door('Laboratory entrance',2,-9.5,-PI/2,3.714,3.13,'LAB')
 door('Radio room entrance',-2,-9.5,PI/2,3.714,3.13,'RELAY')
 function scope(x,y,z,r,c){
   face(x,y,z,r,.12,ink,42)
   hoop(x,y-.065,z,r,.034,pewter)
   for(let i=1;i<4;i++)hoop(x,y-.072,z,r*i/4,r*.012,c,1,.2,36)
   for(let i=0;i<8;i++){
    let a=i*PI/4
    const spoke=[x+cos(a)*r*.91,y-.08,z+sin(a)*r*.91]
    pipe([x,y-.08,z],spoke,.007,c,1)
    if(i%2)face(x+cos(a)*r*(.3+.45*rand()),y-.089,z+sin(a)*r*.53,.023,.02,gold,8,1)
   }
   pipe([x,y-.083,z],[x+.82*r,y-.083,z+.419*r],.014,cream,1)
 }
 function meter(x,y,z,w,h,c){
   cut(x,y,z,w,.115,h,ink)
   border(x,y-.056,z,w*.955,h*.91,steel)
   for(let j=0;j<10;j++){
    const height=h*(.081+.57*rand())
    box(x+w*(j-4.5)*.08,y-.097,z-.312*h+height/2,.049*w,.024,height,c,0,1)
   }
   stripe(x,y-.112,z+.33*h,.8*w,.023,cream)
 }
 function panel(x,y,z,c){
   cut(x,y,z,1.39,.25,.65,blue)
   border(x,y-.14,z,1.25,.54,pewter)
   for(let j=0;j<4;j++)for(let i=0;i<3;i++)stripe(x-.512+j*.136,y-.161,z-.117+i*.117,.083,.062,i===1?cream:c)
   for(let j=0;j<3;j++){
     face(x+.116+j*.18,y-.173,z+.027,.076,.09,ink,15)
     face(x+.116+j*.18,y-.233,z+.027,.047,.065,j===0?scarlet:pewter,15,1)
   }
 }
 for(let s of pair){
   const color=s>0?mint:rose,accent=s>0?teal:red,body=s>0?pewter:steel
   part(s>0?'Research bay':'Transmission deck',[6.0*s,-9.5,0],()=>{
    plating(0,0,8,7,8,7,s>0?0x6b8997:0x42516a)
    box(0,0,5.1,8.17,7.26,.21,blue)
    box(s*4,0,2.5,.26,7.1,5,blue)
    for(let d of pair){
     box(0,d*3.46,2.51,8.11,.211,5.02,blue)
     for(let z of [.235,.524,4.13,4.48])pipe([-4,d*3.259,z],[3.93,d*3.259,z],.104,z===.524?bronze:ink)
     box(0,d*3.297,3.77,7.95,.139,.088,color,0,1)
     for(let i=-3;i<=3;i++){
      box(i,d*3.288,2.142,.94,.117,2.78,body)
      box(i,d*3.188,3.093,.75,.094,.471,accent)
      for(let z of [1,1.242,1.455])box(i,d*3.197,z,.61,.106,.105,ink)
      box(i,d*3.197,2.01,.69,.08,.079,color,0,1)
     }
     box(d*2.68,0,4.77,.39,6.98,.261,ink)
     box(d*2.68,0,4.608,.259,6.94,.083,color,0,1)
     for(let u of pair){
      box(d*3.55,u*3.085,2.5,.414,.451,5,ink)
      box(d*3.55,u*2.81,2.51,.283,.143,4.87,accent)
      box(d*3.55,u*2.724,2.69,.116,.068,3.297,color,0,1)
     }
     if(d===1)for(let y of [-2.45,-1.23,0,1.23,2.45]){
      box(s*3.825,y,2.036,.224,1.187,3.664,body)
      box(s*3.674,y,2.036,.123,.97,3.32,ink)
      for(let n=0;n<14;n++)box(s*3.606,y,.631+n*.216,.115,.791,.093,n%5?accent:color,0,n%5?0:1)
     }
    }
    for(let j=-2;j<=2;j++){
     box(0,j*1.324,4.886,7.96,.176,.174,pewter)
     for(let d of pair)box(3.65*d,j*1.324,4.413,.24,.24,1.6,accent,[0,d*.75,0])
    }
   })
 }
 part('Language condenser',[7,-9.5,0],()=>{
    for(let s of [0,1]){
     for(const [r,z,h,c] of [[1.78,.075,.149,ink],[1.691,.201,.144,pewter],[1.59,.311,.086,teal],[1.51,.381,.069,mint],[1.45,.533,.249,blue],[1.237,.693,.105,bronze],[1.162,.824,.168,ink],[.848,.926,.057,mint]]){
      cyl(0,0,s?5-z:z,r,h,c,40,r,c===mint?1:0,.47)
     }
     for(let j=0;j<28;j++){
      let a=j*tau/28
      box(1.471*cos(a),1.471*sin(a),s?4.49:.51,.124,.155,.155,j%4?steel:cream,a)
     }
    }
    for(let j=0;j<8;j++){
     const a=j*tau/8+PI/8,x=1.34*cos(a),y=1.34*sin(a)
     cyl(x,y,2.5,.078,4.25,bronze,14)
     for(let z of [.938,1.183,3.817,4.062])cyl(x,y,z,.115,.12,ink,14)
     rod([x,y,1.237],[x,y,3.763],.048,mint,12,.048,1)
    }
    for(let i=0;i<5;i++)ring(0,0,1.01+i*.74,.951,.025,ice,0,1)
    for(let i=0;i<3;i++)ring(0,0,2.49,.876,.058,[bronze,cream,ice][i],[PI/2,.33*i,PI/3*i],i===2?1:0)
    orb(0,0,2.49,.518,.518,.64,mint,1,0,0,2)
    for(let j=0;j<11;j++){let a=j*.522;orb(.676*cos(a),.676*sin(a),1.361+j*.219,.036,.036,.052,cream,1)}
    for(let s of pair){
      for(let j=0;j<3;j++){
       let y=2.41*s,z=1.62+.321*j
       curve([[.73,y*.57,.544],[.74,y*.816,.745],[.728,y*.909,z-.392],[.691,y,z],[.53,s*3.23,z+.14]],.078,j===1?teal:bronze,17)
      }
    }
    k.fx.halo([6.73,-9.5,2.5],mint,2.75,.38)
    for(let d of pair)ring(0,0,.008,2.203+d*.058,.023,cream)
 })
 part('Diagnostic console',[4.68,-7.1,0],()=>{
   cut(0,0,.631,2.846,.81,1.211,teal)
   box(0,-.003,1.284,3,.962,.146,ink)
   cut(0,.183,2.183,2.878,.277,1.774,blue)
   scope(-.582,-.051,2.206,.643,mint)
   meter(.696,-.062,2.414,1.098,.874,ice)
   panel(.65,-.057,1.789,mint)
   for(let s of pair){
    for(let i=0;i<7;i++)box(s*.693,-.42,.311+i*.101,1.017,.044,.051,ink)
    for(let z of [.13,1.102])stripe(.657*s,-.42,z,.844,.068,mint)
   }
   cut(0,-.042,3.418,2.424,.131,.433,teal)
   cut(0,-.124,3.418,2.232,.061,.373,ink)
   k.type('SIGNAL LAB',0,-.179,3.421,1.71,.218,cream)
   for(let s of pair)box(s*.817,-.041,3.066,.143,.139,.52,ink)
 })
 part('Relay array',[-6,-7.411,0],()=>{
   cut(0,.35,2.132,5.37,.83,3.736,red)
   cut(0,-.146,2.132,5.11,.281,3.457,ink)
   border(0,-.336,2.132,4.85,3.144,bronze)
   k.type('TRANSMIT',0,-.373,3.308,2.126,.336,gold)
   for(let j=-20;j<=20;j++){
     let a=j*.11,z=Math.cos(j*.45)*.239,h=.077+.283*(1+Math.cos(j*.886))*(1+Math.cos(j*.381))
     box(a,-.385,2.287+z,.079,.079,h,j%5?rose:gold,0,1)
     box(a,-.363,1.355,.033,.099,j%4?.078:.19,steel)
   }
   for(let s of pair){
    for(let n=0;n<6;n++)face(s*(.22+n*.361),-.37,.924,.106,.06,n<3?scarlet:cream,12,1)
    for(let a of [-.077,.093])pipe([s*2.621+a,-.093,.11],[s*2.621+a,-.093,4.733],.073,a<0?gold:steel)
   }
 })
 for(let s of pair)part('Horn tower '+s,[-6+s*2.68,-9.555,0],()=>{
  cut(0,0,1.743,1.458,1.024,3.411,ink)
  for(let z of [.9,2.383]){
    for(let [r,y,c] of [[.695,-.521,bronze],[.636,-.577,red],[.537,-.618,blue],[.438,-.645,ink],[.311,-.684,steel],[.231,-.729,ink],[.088,-.76,rose]])face(0,y,z,r,.078,c,34,c===rose?1:0,.3)
    for(let n=0;n<8;n++){let a=n*tau/8;face(.591*cos(a),-.639,z+.591*sin(a),.037,.052,pewter,7)}
   }
   for(let z of [.174,3.165])stripe(0,-.55,z,1.019,.059,rose)
   for(let t of pair)pipe([t*.501,.081,3.417],[t*.501,.081,4.84],.062,steel)
 },null,-s*.495)
 part('Broadcast apron',[-6,-10.55,0],()=>{
    for(let z of [.012,.085,.134])cyl(0,0,z,1.38-z,.061,z===.085?bronze:ink,36)
    ring(0,0,.173,1.147,.023,rose,0,1)
    for(let t of pair)for(let i=0;i<7;i++)box(1.642*t,.24*i-.72,.009,.321,.102,.024,i%2?red:gold,.19*t)
    for(let a of [-1,1])k.fx.halo([-6+a,-7.86,2.31],rose,1.236,.192)
 })
 part('Bridge shell',[0,-16.4,0],()=>{
   plating(0,.28,11,6.34,11,7,steel)
   for(let s of pair){
    box(s*3.72,3.439,2.51,3.51,.254,5.1,blue)
    for(let j=0;j<3;j++){
     let x=(2.79+j*1.07)*s
     box(x,3.244,2.316,.921,.224,4.38,ink)
     for(let z of [.63,1.362,2.08,2.82,3.55])box(x,3.09,z,.832,.161,.671,red)
     for(let z of [1.14,2.57,3.4])for(let i=0;i<4;i++)box(x,2.991,z+.063*i,.541,.054,.037,bronze)
    }
    box(s*5.45,.43,.473,.194,6.05,.963,blue)
    for(let y of [-2.43,-.43,1.47,2.92])box(s*5.365,y,2.5,.28,.261,5,blue)
    box(s*5.45,.43,4.394,.194,6.05,1.23,blue)
    for(let z of [1,3.8])pipe([s*5.39,-2.56,z],[s*5.39,3.57,z],.056,gold)
   }
   box(0,3.44,4.121,3.95,.314,1.866,blue)
   box(0,.29,5.041,11.04,6.39,.21,blue)
   for(let r of [1.641,2.59,2.81]){
     ring(0,-.51,4.83,r,.105,ink);ring(0,-.51,4.726,r,.034,r===2.59?bronze:ice,0,1)
   }
   for(let i=-3;i<=3;i++)box(i*1.586,.13,4.997,.256,6.37,.16,ink)
   for(let j=0;j<8;j++){
    let a=j*PI/8,b=a+PI/8
    const v=(ang,z,r=5.47)=>[r*cos(ang),-2.79-r*sin(ang)*.703,z]
    quad(v(a,-.042),v(b,-.042),[0,-2.79,-.042],[0,-2.79,-.041],ink)
    quad(v(a,0),v(b,0),[0,-2.79,0],[0,-2.79,.0001],steel)
    quad(v(a,5),v(b,5),[0,-2.79,5],[0,-2.79,5.001],blue)
    for(let [lo,hi,c] of [[0,.841,blue],[.841,.943,red],[.943,1,bronze],[3.982,4.22,red],[4.22,5,blue]])quad(v(a,lo),v(b,lo),v(b,hi),v(a,hi),c)
    for(let z of [.911,1.021,3.955,4.31])pipe(v(a,z),v(b,z),.078,z===.911||z>4?ink:bronze)
    const m=(a+b)/2
    for(let z of [.29,4.511])rod(v(a+.031,z,5.373),v(b-.031,z,5.373),.049,ice,10,.049,1)
    if(j%2===0)for(let z of [.121,4.771])rod(v(a,z,5.26),v(a,z+.131,5.26),.18,red,10)
    for(let u of (j===7?[a,b]:[a])){
     pipe(v(u,0),v(u,5),.125,ink)
     rod(v(u,0,5.356),v(u,5,5.356),.06,pewter,9)
     rod(v(u,3.199,5.354),v(u,4.923,4.46),.118,blue,9)
     rod(v(u,3.337,5.204),v(u,4.788,4.491),.054,bronze,9)
    }
   }
   for(let y of [-.97,-1.521])ring(0,-.15,.003,-y,.022,bronze)
   cyl(0,-.15,.036,1.439,.071,ink,48)
   cyl(0,-.15,.093,1.359,.061,red,48)
   cyl(0,-.15,.143,1.301,.054,blue,48)
   for(let i=0;i<32;i++){let a=i*tau/32;box(1.157*cos(a),-.15+1.157*sin(a),.173,.153,.051,.012,i%4===0?cream:bronze,a)}
   for(let s of pair){
    for(let i=0;i<4;i++){
     const x=s*(2.4+.555*i)
     for(let y of [-2.11,1.84])box(x,y,.008,.317,.106,.021,cream,s*.64)
    }
   }
 })
 function consoleUnit(name,x,y,ang,n,clr){
  part(name,[x,y,0],()=>{
    for(let t of pair){
     box(t*.723,0,.678,.176,.697,1.214,ink,[.116,0,0])
     box(t*.723,.033,.657,.204,.738,.403,red,[.116,0,0])
     box(t*.723,0,.087,.481,.969,.151,ink)
     box(t*.91,-.177,1.22,.16,1.022,.235,red,[.141,0,0])
     for(let z of [.61,.752])stripe(t*.722,-.367,z,.134,.057,bronze)
    }
    box(0,-.17,1.187,1.817,1.004,.159,blue,[.167,0,0])
    box(0,-.227,1.261,1.676,.822,.065,ink,[.167,0,0])
    for(let j=0;j<4;j++)for(let i=0;i<9;i++)box((i-4)*.117,-.51+j*.112,1.283+j*.019,.093,.087,.061,j===0?pewter:(i===n?gold:clr),[.167,0,0],i===n?1:0)
    for(let s of pair){
      cyl(.691*s,-.391,1.391,.08,.209,pewter,16)
      orb(.691*s,-.391,1.536,.102,.102,.101,scarlet,0,0,.81,2)
    }
    cut(0,.252,1.761,1.777,.267,1.069,steel)
    if(n%2===0){scope(-.36,.074,1.76,.407,clr);meter(.424,.069,1.76,.639,.812,gold)}
    else {meter(0,.069,1.76,1.631,.872,clr)}
   },null,ang)
 }
 part('Helm harness',[0,-18.28,0],()=>{
    for(let i=-2;i<=2;i++){
      const a=i*.547,x=Math.sin(a)*4.27,y=-Math.cos(a)*2.99
      const v=(u,d,z)=>[x+u*cos(a)-d*sin(a),y+u*sin(a)+d*cos(a),z]
      for(let j=0;j<3;j++){
       const knot=[v(-.393+.132*j,-.06,1.04),v(-.166+.132*j,-.019,.606),v(.143+.133*j,-.022,.437),v(.486+.112*j,-.069,.077)]
       curve(knot,.043,[ink,bronze,red][j])
      }
      for(let m of pair){
       const pt=v(m*.66,.071,.033)
       cyl(...pt,.362,.07,blue,12)
       ring(pt[0],pt[1],.064,.318,.023,bronze,0,0,.49,12)
      }
    }
 })
 for(let i=-2;i<=2;i++)consoleUnit('Helm station '+(i+3),Math.sin(i*.547)*4.27,-18.28-Math.cos(i*.547)*2.99,PI+i*.547,i+3,i===0?gold:ice)
 const extra=detail(T,k)
 const eng=engineering(T,k),works=workshop(T,k,assets)
 const outside=hull(T,k)
 const shell=k.props['Flight hull']
 const deck=k.root.children.filter(c=>c!==shell&&c.name!=='Atmosphere')
 skies(k)
 let wasOutside=null
 k.selectView=id=>{
   const ex=outside.some(v=>v.id===id)
   if(ex!==wasOutside){
     for(const obj of deck)obj.visible=!ex
     shell.visible=ex
     wasOutside=ex;k.uni.hasMap.value=0
   }
 }
 k.setFocus=(eye,aim)=>{
   const plan=wasOutside?0:Math.max(0,Math.min((eye[2]-7.88)/1.74,1))
   k.uni.blueprint.value=plan
   k.uni.haze.value=.006*(1-plan)
   k.root.children[1].visible=!wasOutside&&plan<.1
 }
 k.selectView('overview')
 const original= [
  {id:'overview',name:'Deck plan',eye:[23,-14,30],aim:[0,-7.5,0],fov:34,portraitEye:[0,-27,37],portraitAim:[0,-8,0],portraitFov:56,description:'Follow the central passage from the hangar to the bridge. The relay and laboratory face each other across it.'},
  {id:'bay',name:'Hangar',eye:[-.41,-5.646,3.53],aim:[0,2.9,2.46],fov:64,portraitEye:[0,-5.485,2.48],portraitAim:[0,3.234,2.95],portraitFov:66,description:'The original ship’s twin galleries overlook the landing circle and the sealed cargo hatch.'},
  {id:'hatch',name:'Pressure hatch',eye:[1.95,-.29,1.285],aim:[.31,6.411,3.198],fov:65,portraitEye:[1.137,-.17,1.669],portraitAim:[0,6.17,3.518],portraitFov:71,description:'A low view of the radial lock, with the amber insignia above the door.'},
  {id:'spine',name:'Crew passage',eye:[.176,-5.454,1.73],aim:[0,-10.88,1.756],fov:61,portraitEye:[.121,-6.527,1.72],portraitFov:71,description:'A clear path through the ship. The blue deck strips lead to the forward helm.'},
  {id:'lab',name:'Signal lab',eye:[1.477, -9.838, 2.185],aim:[6.377, -9.227, 2.329],fov:69,portraitEye:[2.24, -10.464, 1.65],portraitAim:[6.821, -9.499, 2.33],portraitFov:67,description:'The suspended signal core sits between two banks of contacts. A diagnostic station monitors its output.'},
  {id:'relay',name:'Relay room',eye:[-6, -12.097, 2.227],aim:[-6, -8.313, 1.78],fov:81,portraitEye:[-6, -12.083, 1.17],portraitAim:[-6, -8.85, 1.828],portraitFov:77,description:'Two speaker stacks flank the broadcast platform and a wall of illuminated level meters.'},
  {id:'bridge',name:'Bridge',eye:[0.011, -12.96, 2.911],aim:[0, -18.198, 1.03],fov:67,portraitEye:[0.064, -12.566, 2.743],portraitAim:[0, -17.787, 1.64],portraitFov:69,description:'Five control stations wrap around a raised command dais above the clouds.'}
 ]

 function sec(district,items){return items.map(v=>({...v,district}))}
 const originalByID=Object.fromEntries(original.map(v=>[v.id,v]))
 const mark=(id,name,eye,aim,fov,port,portAim,portraitFov,description)=>({id,name,eye,aim,fov,portraitEye:port,portraitAim:portAim,portraitFov,description})
 const main=mark('overview','Full deck',[-20,-63,45],[0,-4.82,0],21.9,[0,-42,66],[0,-6.1,0],45.3,'The landing circle connects the two wings. The main passage runs between the lab and relay room to the curved bridge.')
 const top=mark('plan','Overhead plan',[0,-7.551,88],[0,-7.55,0],21.9,[0,-7.551,84],[0,-7.55,0],42.3,'The bow is at the bottom. Engineering is on the left and the workshop is on the right. Both routes meet in the hangar.')
 return [...sec('Layout',[main,top]),...sec('Exterior',outside),
  ...sec('Hangar',[originalByID.bay,originalByID.hatch,...extra.hangar]),
  ...sec('Engineering',eng),...sec('Workshop',works),
  ...sec('Passage',[originalByID.spine,...extra.spine]),
  ...sec('Research',[originalByID.lab,...extra.lab]),
  ...sec('Radio',[originalByID.relay,...extra.relay]),
  ...sec('Bridge',[originalByID.bridge,...extra.bridge])]
}
