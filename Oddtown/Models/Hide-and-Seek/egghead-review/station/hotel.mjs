import {glazing} from './interiors.mjs'
import {civicSign} from './civic-type.mjs'
import {wordmark} from './signs.mjs'
// Hotel and pool at the west side of Station Square. Heights share the plaza's z=0.
import {nature} from '../zones/nature.mjs'
const {PI,sin,cos,abs}=Math,tau=2*PI,pair=[-1,1]
export function hotel(T,k){
 const {part,box,cyl,orb,face,ring,rod,curve,sign,triangle,quad,pick,rand,tint}=k
 const {palm,tuft}=nature(k)
 const white=0xfff9e5,bone=0xf5e5cc,stone=0xe6c6a5,light=0xffedce,sand=0xf8dbb7,lime=0xffedce,blue=0x245788,navy=0x122b4c,glass=0x286694,sea=0x00aebc,teal=0x137885,gold=0xecaa47,brass=0xc78430,ochre=0xf3bc55,coffee=0x783e29,wood=0xad6742,red=0xe72b34,steel=0xabbdcc,aqua=0x8eebed,ink=0x152a3c
 const towardEast=Math.PI/2
 function batch(name,x,y,b,yaw=0){return part('Hotel · '+name,[x,y,0],b,null,yaw)}
 function metal(a,b,r=.03,c=steel,n=7){rod(a,b,r,c,n,r,0,.51)}
 function pot(x,y,h=.61,r=.45,c=stone){
   cyl(x,y,h*.43,r*.724,.86*h,c,13,r,5)
   cyl(x,y,.13*h,r*.815,h*.116,blue,13)
   cyl(x,y,.904*h,1.04*r,h*.19,white,13)
   cyl(x,y,.93*h,1.071*r,h*.071,blue,13)
   cyl(x,y,.996*h,.977*r,.021,coffee,13)
 }
 function fern(x,y,h=.64,r=.45){
   pot(x,y,h,r)
   for(let a=0;a<11;a++){
    const ang=a*2.4,b=(a%3*.21+.52)*r,t=h+r*(1.91-.262*(a%3))
    const u=cos(ang),v=sin(ang),p=[x+.37*b*u,y+.37*b*v,h],q=[x+b*u,y+b*v,t-.24],m=[x+1.7*b*u,y+1.7*b*v,t]
    for(const s of pair)quad(p,q,m,[q[0]-s*v*r*.481,q[1]+s*u*r*.481,t-.316],pick([0x14714e,0x339651,0x55a631,0x289675]),3)
   }
 }
 function column(x,y,r=.248){
   cyl(x,y,2.062,r,4.124,white,16,r*.893,5)
   for(const [z,s,h,c] of [[.121,1.38,.231,blue],[.301,1.256,.13,gold],[.436,1.097,.124,white],[3.634,1.123,.16,blue],[3.781,1.41,.16,brass],[3.923,1.59,.137,white]])cyl(x,y,z,r*s,h,c,16)
 }
 function shapeMat(node,modifier){
  node.traverse(o=>{
   if(!o.isMesh)return
   const base=o.material,m=base.clone();m.uniforms=base.uniforms
   m.fragmentShader=base.fragmentShader.replace('float fog=',modifier+'\nfloat fog=')
   o.material=m
  })
 }
 const ashlar=`
   if(F.x==5. && abs(n.z)<.65){
    vec2 st=vec2(P.x+P.y,P.z)/vec2(.762,.258);
    st.x+=mod(floor(st.y),2.)*.5;
    vec2 d=min(fract(st),1.-fract(st))*vec2(.762,.258);
    float grout=min(d.x,d.y);
    c*=mix(.7,1.,smoothstep(.0,.017,grout));
    c*=.974+.063*hash(floor(st));
   }`
 function elevation(w,bays,street=false,adjoinsShop=false){
   for(let i=0;i<5;i++){
     let z=4.2+2.9*i
     for(const [a,l,d,c] of [[-.19,.115,.287,blue],[-.052,.169,.422,bone],[.109,.169,.301,white]])box(0,-d*.347,z+a,w+.033,d,l,c)
     if(i===4)break
     box(0,-.096,z+2.547,w,.207,.083,white)
     for(let j=0;j<bays;j++){
      const center=w*((j+.5)/bays-.5)
      let l=w/bays
      if(adjoinsShop&&center>0&&i<2)continue
      const x=center,h=1.554,zw=z+1.398,ww=.856*l
      box(x,-.071,zw,ww,.092,h,bone)
      box(x,-.127,zw,ww-.09,.057,h-.091,navy)
      for(let v=-2;v<=2;v++){
       const cx=x+v*(ww-.172)/5,glassTone=pick([0x28577d,0x26516c,0x2a5069,0x3b6989])
       box(cx,-.179,zw,(ww-.172)*.193,.053,h-.19,glassTone,0,glazing(k,x,zw,ww,h,'SUITE'),.56)
       if(v<2)box(cx+.099*(ww-.172),-.222,zw,.056,.074,h-.101,white)
      }
      for(let u of pair)box(x,-.236,zw+u*.253,ww-.053,.054,.055,white)
      box(x,-.141,zw-.801,ww+.109,.318,.108,white)
      if(street&&j%2===0&&i>0){
       box(x,-.366,z+.472,ww+.192,.718,.128,bone)
       for(let f=-4;f<=4;f++)box(x+.111*ww*f,-.704,z+.86,.036,.044,.668,blue)
       box(x,-.704,z+1.202,ww+.153,.079,.076,blue)
      }
     }
   }
   box(0,-.094,16.128,w,.477,.267,white)
   box(0,-.133,16.241,w,.566,.067,blue)
 }
 // Main street wing and curved pool façade. The ground floor is a walkable lobby.
 const facade=batch('Street wing',-13.08,-4.4,()=>{
   box(0,4.024,9.882,12.38,8.047,11.675,bone,0,5)
   box(.668,8.586,9.882,11.044,1.093,11.672,bone,0,5)
   cyl(-4.865,7.842,9.869,1.305,11.649,bone,24,1.305,5)
   for(let i=0;i<5;i++){
    const z=4.2+2.9*i
    cyl(-4.865,7.842,z-.137,1.469,.117,blue,24)
    cyl(-4.865,7.842,z+.046,1.578,.245,white,24)
   }
   elevation(12.376,4,true)
   for(let s of pair){
    box(s*5.938,-.068,9.97,.358,.267,11.93,light)
    box(s*5.938,-.215,10.03,.141,.048,11.77,blue)
   }
   for(let j=-2;j<=2;j++)box(j*2.36,3.946,15.84,1.882,6.574,.207,stone)
   box(0,4.528,16.179,6.289,3.324,.826,white)
   box(0,4.528,16.625,6.51,3.55,.132,blue)
 },towardEast)
 shapeMat(facade,ashlar)
 const poolface=batch('Balcony windows',-22.218,-3.748,()=>elevation(11,3),-PI/2)
 shapeMat(poolface,ashlar)
 batch('Street wing side windows',-17.007,-10.592,()=>elevation(7.845,2,false,true))
 // The flower shop shares its western wall with the pool terrace.
 const courtyard=batch('Terrace annexe',-18.094,-13.7,()=>{
   box(0,.005,4.345,6.198,.131,8.686,bone,0,5)
   box(0,-.109,.39,6.159,.181,.789,blue)
   for(let s of pair)box(s*2.91,-.14,4.284,.256,.149,8.661,white)
   for(let i=0;i<3;i++){
      let z=1.995+i*2.483
      for(let j=-1;j<=1;j++){
        const X=j*1.81
        box(X,-.129,z,1.528,.129,1.869,white)
        box(X,-.198,z,1.414,.07,1.776,navy)
        box(X,-.245,z,1.318,.054,1.697,glass,0,glazing(k,X,z,1.342,1.71,'SUITE'),.55)
        box(X,-.311,z,.072,.056,1.787,white)
        box(X,-.312,z+.415,1.413,.056,.071,white)
        box(X,-.22,z-.992,1.643,.351,.131,white)
      }
      box(0,-.203,z+1.237,6.201,.215,.186,white)
      box(0,-.184,z+1.131,6.17,.187,.077,blue)
   }
   box(0,-.167,8.561,6.27,.357,.172,white)
 },-PI/2)
 shapeMat(courtyard,ashlar)
 batch('West hotel terraces',-27.075,3,()=>{
   box(0,3.5,7.916,17.85,7.003,15.833,bone,0,5)
   box(0,3.56,15.919,17.75,6.972,.257,white)
   box(0,3.298,16.254,14.65,4.896,.52,stone,0,5)
   box(0,3.298,16.578,14.858,4.995,.165,blue)
   for(let s of pair){
    box(s*8.809,3.47,8.007,.2,7.133,16.109,white)
    box(s*8.835,.079,8.003,.256,.376,16.079,bone)
   }
   elevation(17.821,5)
   for(let j=-2;j<=2;j++){
    let x=j*3.521
    box(x,-.114,1.954,3.132,.256,3.66,light)
    box(x,-.257,1.774,2.926,.109,3.32,blue)
    for(let s of pair){
     box(x+s*.704,-.336,1.616,1.343,.087,2.819,glass,0,glazing(k,x,1.75,2.839,3.24,'SUITE'),.68)
     box(x+s*.704,-.386,3.205,1.343,.041,.346,0x3fa1bf)
     box(x+s*.143,-.417,1.353,.067,.082,.466,brass)
    }
    column(x+1.551,-.699,.173)
   }
   box(0,-.501,3.954,17.86,1.069,.191,white)
   box(0,-.931,3.853,17.86,.357,.143,blue)
   for(let i=0;i<6;i++){
    const x=1.844*i-7.329
    box(x,7.09,5.281,1.357,.143,3.148,navy,0,glazing(k,-x,5.281,1.37,3.15,'SUITE',2))
    box(x,7.18,5.281,.09,.091,3.143,white)
   }
 })
 shapeMat(k.props['Hotel · West hotel terraces'],ashlar)
 batch('Corner join',-20.066,2.403,()=>{
   box(0,0,7.915,4.18,1.245,15.834,stone,0,5)
   box(0,0,15.94,4.363,1.32,.222,white)
   for(let i=0;i<5;i++)box(-2.114,0,4.2+i*2.90,.157,1.329,.139,blue)
 })
 const clear=[]
 function pane(x,y,z,w,h){
   const pane=part('Hotel · glass '+clear.length,[x,y,z],()=>box(0,0,0,w,.022,h,0x73d1ef))
   clear.push(pane)
   pane.children[0].layers.disable(2)
   const m=new T.ShaderMaterial({vertexShader:'varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',fragmentShader:'varying vec3 P;void main(){float v=fract((P.x-P.y)*.32+P.z*.47);gl_FragColor=vec4(.58,.84,.96,.11+.095*smoothstep(.919,.961,v));}',side:T.FrontSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
   pane.children[0].material=m
 }
 function door(name,x,y,yaw,w=3.38){
   batch(name,x,y,()=>{
    box(0,0,3.63,w+.315,.229,.821,blue)
    for(let z of [3.186,3.994])box(0,-.04,z,w+.396,.257,.085,gold)
    for(let s of pair){
     box(s*w*.5,0,1.575,.149,.202,3.15,blue)
     part('Hotel · '+name+' leaf '+s,[s*(w*.5-.095),0,0],()=>{
      let a=w*.311
      box(-s*a*.5,0,.169,a,.084,.238,blue)
      for(let h of [.306,3.022])box(-s*a*.5,0,h,a,.095,.077,gold)
      for(let z of [0,a])box(-s*z,0,1.557,.058,.092,3.057,brass)
      pane(-s*a*.5,0,1.667,a-.108,2.64)
      for(let t of pair){
       metal([-s*(a-.113),t*.095,.963],[-s*(a-.113),t*.095,1.576],.027,brass)
       for(let z of [1.034,1.531])metal([-s*(a-.113),t*.095,z],[-s*(a-.113),0,z],.025,brass)
      }
     },null,-s*1.43)
    }
    box(0,0,.008,w,.291,.017,brass)
   },yaw)
 }
 door('Street doors',-13.121,-4.4,PI/2)
 door('Pool doors',-22.147,-4.4,-PI/2)
 door('Sea doors',-20.326,-10.497,0,3.012)
 batch('Lobby floor',-17.612,-4.393,()=>{
   box(0,0,-.018,9.081,12.414,.045,wood)
   for(let i=-4;i<=4;i++)for(let j=-6;j<=6;j++){
    let x=i*1.01,y=j*.952
    box(x,y,-.005,1.0,.944,.025,tint(bone,.964+rand()*.045),0,0,.43)
    if(abs(i)<4&&abs(j)<6)box(x+.506,y+.477,.011,.181,.181,.01,blue,PI/4)
   }
   box(.021,0,4.109,9.125,12.442,.23,sand)
   for(let s of pair){
    for(let i=0;i<3;i++)box(s*(3.871-i*.214),0,3.808+i*.074,.21,12.32,.189,[brass,blue,white][i])
    for(let x of [-3.63,3.63])column(x,s*2.289,.23)
    for(let y of [-4,4])for(let x of [-2.701,2.701]){
      cyl(x,y,3.921,.261,.141,brass,12)
      cyl(x,y,3.823,.218,.068,0xffeab7,12,.203,1)
    }
    box(0,1.611*s,.014,8.797,.068,.017,brass)
    box(0,1.71*s,.015,8.797,.108,.018,blue)
    box(0,1.864*s,.013,8.797,.076,.018,brass)
    box(3.103*s,0,.024,1.871,2.516,.033,blue)
    for(let t of pair)box(3.103*s,t*1.16,.05,1.782,.05,.017,gold)
   }
   for(let [r,z,c] of [[1.519,.012,navy],[1.482,.018,gold],[1.423,.024,blue],[1.237,.03,white],[.528,.037,blue],[.41,.043,ochre]])cyl(0,0,z,r,.008,c,48)
   for(let j=0;j<16;j++){
     let a=tau*j/16,b=a+PI/16
     let pa=(a,r)=>[r*cos(a),r*sin(a),.041]
     triangle(pa(a,.55),pa(b,1.218),pa(b,.41),j%2?brass:blue)
     triangle(pa(a+.392,.55),pa(b,1.218),pa(b,.41),j%2?blue:teal)
   }
   cyl(0,0,3.86,1.462,.204,blue,32)
   cyl(0,0,3.749,1.241,.121,brass,32)
   cyl(0,0,3.679,1.134,.081,white,32)
   cyl(0,0,3.45,.052,.47,brass,10)
   ring(0,0,3.25,.761,.051,gold,0,0,.54,28)
   for(let i=0;i<8;i++){
    const a=i*PI/4,x=.762*cos(a),y=.762*sin(a)
    metal([0,0,3.457],[x,y,3.25],.028,brass)
    cyl(x,y,3.124,.081,.196,blue,8)
    orb(x,y,2.989,.123,.123,.156,0xffe7ad,1,0,0,1)
   }
 })
 for(let side of pair)batch(side===1?'Arrival arcade':'Garden arcade',-17.612+side*4.457,-4.4,()=>{
   for(let s of pair){
    box(s*3.921,0,.38,4.44,.187,.742,bone,0,5)
    box(s*3.921,.026,3.711,4.487,.246,.634,stone,0,5)
    box(s*3.921,0,.752,4.487,.32,.102,blue)
    for(let i=0;i<5;i++){
     let x=s*(1.768+i*1.092)
     box(x,0,2.125,.103,.113,2.744,blue)
     if(i<4){
      pane(x+s*.546,0,2.075,1.011,2.55)
      box(x+s*.546,0,2.87,1.092,.132,.076,gold)
     }
    }
   }
   for(let i of pair)column(i*5.974,0,.259)
 },towardEast*side)
 batch('Marquee',-13.08,-4.4,()=>{
   box(0,-.629,3.194,4.864,1.561,.151,blue)
   box(0,-1.36,3.24,4.925,.239,.146,brass)
   box(0,-1.399,3.692,4.739,.22,.891,navy)
   for(let z of [3.3,4.081])box(0,-1.528,z,4.769,.091,.072,gold)
   wordmark(k,'Riviera',0,-1.567,3.691,2.907,.841)
   for(let s of pair){
    for(let j=0;j<4;j++)face((1.548+.183*j)*s,-1.562,3.698,.061,.043,0xffd369,9,1)
    column(s*2.204,-1.195,.194)
    fern(s*2.571,-1.346,.469,.36)
    for(let j=0;j<4;j++){
     const x=s*(j*.813+3.156)
     box(x,-.464,3.327,.805,.927,.073,j%2?blue:white,[.297,0,0])
     box(x,-.896,3.093,.805,.092,.252,j%2?blue:white)
    }
    box(s*4.387,-.198,.51,3.423,.447,.287,light)
    for(let j=0;j<9;j++){
     const x=s*(2.9+.373*j)
     orb(x,-.263,.762,.26,.221,.212,0x29834a,3,0,0,0)
     for(let u of pair)orb(x+.062*u,-.346,.93,.079,.068,.072,pick([red,gold,0xff8a75]),0,0,0,0)
    }
   }
   box(0,-.868,.027,3.41,1.621,.036,blue)
   for(let s of pair)box(1.608*s,-.868,.06,.054,1.587,.021,gold)
 },towardEast)
 batch('Reception',-17.577,1.674,()=>{
   box(0,0,2.069,9.013,.203,4.143,stone,0,5)
   box(0,-.119,2,8.721,.176,3.711,wood,0,2)
   box(0,-.288,2.347,4.411,.227,2.574,navy)
   for(let s of pair){
    for(let z of [1.118,3.536])box(0,-.434,z,4.314,.143,.075,gold)
    box(s*2.121,-.434,2.322,.074,.14,2.372,gold)
    let x=s*3.07
    box(x,-.234,2.322,1.363,.196,2.412,coffee,0,2)
    for(let j=-2;j<=2;j++){
     for(let i=-1;i<=1;i++){
      const xx=x+i*.403,zz=2.352+j*.384
      box(xx,-.355,zz,.339,.047,.328,wood)
      box(xx,-.391,zz+.091,.247,.041,.096,bone)
      if(rand()>.28){face(xx,-.419,zz-.027,.043,.06,gold,9);box(xx,-.418,zz-.099,.047,.027,.13,gold)}
     }
    }
    for(let z of [.207,1.044,3.67])box(s*3.157,-.38,z,1.664,.37,.121,gold)
   }
   civicSign(k,'CHECK IN')

   for(let j=-1;j<=1;j++){
    let x=j*1.22
    face(x,-.53,2.7,.431,.2,brass,32);face(x,-.644,2.7,.369,.052,white,32)
    for(let i=0;i<12;i++)face(x+.315*sin(i*PI/6),-.684,2.7+.315*cos(i*PI/6),.022,.032,blue,6)
    metal([x,-.709,2.7],[x+.178*cos(j*1.371),-.709,2.7+.178*sin(j*1.371)],.028,blue)
    metal([x,-.711,2.7],[x-.141,-.711,2.92],.019,navy)
    face(x,-.748,2.7,.039,.021,gold,7)
   }
   box(0,-2.152,.526,5.152,.797,1.041,wood,0,2)
   for(let i=-11;i<=11;i++)box(i*.213,-2.574,.573,.177,.067,.791,i%2?0xa7552c:0x9d4f23,0,2)
   for(let [z,c] of [[1.012,gold],[.112,brass],[.017,navy]])box(0,-2.165,z,5.272,.913,.092,c)
   box(0,-2.169,1.116,5.499,1.037,.15,white)
   for(let s of pair){
    cyl(s*2.532,-2.143,.539,.481,1.051,wood,14)
    cyl(s*2.532,-2.143,.114,.498,.104,gold,14)
    cyl(s*2.532,-2.143,1.108,.523,.173,white,14)
    cyl(s*2.278,-2.079,1.24,.145,.09,brass,14)
    cyl(s*2.278,-2.079,1.524,.036,.651,brass,9)
    cyl(s*2.278,-2.079,1.773,.254,.378,sand,12,.127,1)
    cyl(s*2.278,-2.079,1.585,.26,.036,gold,12)
    fern(s*3.765,-2.043,.745,.443)
   }
   cyl(-.012,-2.327,1.228,.16,.067,navy,16)
   orb(-.012,-2.327,1.257,.131,.131,.117,brass,0,0,.633,2)
   cyl(-.012,-2.327,1.397,.041,.064,gold,9)
   box(-1.3,-2.188,1.21,.82,.397,.081,blue)
   for(let s of pair){
    box(-1.3+s*.188,-2.188,1.257,.36,.371,.041,white,[0,s*.088,0])
    for(let j=-2;j<=2;j++)box(-1.3+s*.188,-2.188+j*.053,1.285,.251,.011,.007,blue,[0,s*.088,0])
   }
   box(1.65,-2.114,1.22,.36,.227,.081,ink)
   box(1.65,-2.114,1.358,.071,.134,.361,ink)
   box(1.65,-2.114,1.519,.78,.118,.473,navy,[.078,0,0])
   box(1.65,-2.187,1.519,.713,.033,.391,glass,[.078,0,0])
   for(let j=0;j<5;j++)box(1.643,-2.213,1.381+.058*j,.41+.147*rand(),.012,.021,0x95fef5,0,1)
 })
 batch('Ocean lounge',-15.873,-10.502,()=>{
   box(0,0,2.051,5.52,.205,4.16,light,0,5)
   box(0,.129,.713,5.55,.123,1.423,wood,0,2)
   box(0,.22,1.495,5.561,.18,.123,gold)
   box(0,.233,2.55,3.871,.162,1.562,blue)
   for(let i=-8;i<=8;i++){
    const x=i*.189
    box(x,.328,2.514,.179,.095,1.334,pick([0x389cab,0x4ab5c8,0x739bbb]))
    const z=.21+.099*cos(i*.7)
    box(x,.413,1.931+z,.18,.107,.347,teal)
    orb(x,.434,2.529+.267*sin(i*.69),.086,.052,.079,white,0,0,0,0)
   }
   for(let s of pair){
    fern(2.186*s,1.145,.511,.337)
    box(1.825*s,1.113,.513,.29,1.101,.751,navy)
    box(1.825*s,1.113,.91,.357,1.18,.094,wood)
   }
   box(0,1.056,.282,3.664,1.15,.403,navy)
   box(0,.596,.936,3.372,.321,1.044,teal,[.111,0,0])
   for(let j=-1;j<=1;j++){
    box(1.07*j,1.211,.565,1.048,.856,.224,0x34b2b2)
    if(j)box(1.204*j,1.008,.983,.594,.229,.596,j===1?sand:gold,[.187,.193*j,0])
   }
   cyl(0,2.472,.059,.374,.098,blue,18)
   cyl(0,2.472,.324,.071,.62,brass,10)
   cyl(0,2.472,.667,.652,.11,wood,24)
   cyl(0,2.472,.746,.159,.101,white,13,.226)
   for(let j=0;j<4;j++)orb(.091*cos(j*3.12),2.472+.09*sin(j*1.84),.849,.101,.094,.104,j%2?gold:red,0,0,0,1)
   box(-6.08,0,1.876,.264,.24,3.762,stone)
   box(-2.811,0,1.907,.292,.241,3.819,stone)
   box(-4.435,0,3.934,3.318,.212,.185,white)
 })
 // Real pool cutout, tiled deck, coping and water. One continuous surface to the west exit.
 const cx=-27.936,cy=-7.769
 function pool(a,b=0,z=.012){
  const bulge=1+.137*cos(3*a-.51)-.059*sin(2*a)+.024*sin(5*a)
  return [(4.37*bulge+b)*cos(a),(4.45*bulge+b)*sin(a),z]
 }
 const deck=batch('Seafront limestone',cx,cy,()=>{
  const n=84,edges=[]
  const rect=[[-36-cx,-17-cy],[-18-cx,-17-cy],[-18-cx,11-cy],[-36-cx,11-cy]]
  for(let i=0;i<4;i++){
   const [x,y]=rect[i],[u,v]=rect[(i+1)%4]
   for(let j=0;j<n/4;j++)edges.push([x+(u-x)*j/(n/4),y+(v-y)*j/(n/4),0])
   quad([x,y,.002],[u,v,.002],[u,v,-1.457],[x,y,-1.457],stone,5)
  }
  for(let i=0;i<n;i++){
    let p=edges[i],q=edges[(i+1)%n],a=Math.atan2(p[1],p[0]),b=Math.atan2(q[1],q[0])
    quad(p,q,pool(b,.264,0),pool(a,.264,0),0xf6d5ae,5)
    quad(pool(a,.264,0),pool(b,.264,0),pool(b,0,.035),pool(a,0,.035),i%2?white:light)
    quad(pool(a,0,.035),pool(b,0,.035),pool(b,0,-.077),pool(a,0,-.077),blue)
    quad(pool(a,0,-.077),pool(b,0,-.077),pool(b,0,-.684),pool(a,0,-.684),teal)
    triangle([0,0,-.181],pool(a,.005,-.181),pool(b,.005,-.181),0x19bcd2,6)
  }
 })
 shapeMat(deck,`
   if(F.x==5. && abs(n.z)>.9){
    vec2 ij=fract(P.xy/.861);
    float gap=min(min(ij.x,ij.y),min(1.-ij.x,1.-ij.y));
    c*=mix(.681,1.,smoothstep(.0,.018,gap))*(.96+.073*hash(floor(P.xy/.861)));
   }
   if(F.x==6.) {
    float f=noise(P.xy*2.4+.42*vec2(fine,coarse));
    c=mix(c,vec3(.08,.77,.87),.33)+.223*vec3(.4,1.,1.)*pow(1.-abs(2.*f-1.),5.);
   }`)
 batch('Coping and steps',cx,cy,()=>{
   for(let a of [-.84,2.3,3.333]){
    let [x,y]=pool(a)
    for(let s of pair){
      const q=(d,h)=>[x+d*cos(a)-s*.31*sin(a),y+d*sin(a)+s*.31*cos(a),h]
      metal(q(-.17,-.619),q(-.17,.47),.043)
      metal(q(.38,.474),q(.38,0),.043)
      curve([q(-.17,.47),q(-.093,.733),q(.181,.752),q(.38,.474)],.043,steel,9)
      cyl(...q(.38,.047),.095,.081,steel,10)
    }
    for(let h of [.002,.239])box(x-.17*cos(a),y-.17*sin(a),h,.108,.711,.059,white,a)
   }
 })
 function chair(x,y,r=0){
  const at=(u,v,z)=>[x+u*cos(r)-v*sin(r),y+v*cos(r)+u*sin(r),z]
  for(let s of pair){
   for(let t of pair)metal(at(s*.254,t*.227,.028),at(s*.177,t*.169,.482),.024,white)
   metal(at(s*.237,.244,.483),at(s*.237,.321,.956),.028,white)
  }
  box(...at(0,0,.48),.574,.569,.094,white,r)
  for(let i=-2;i<=2;i++)box(...at(i*.093,.291,.774),.076,.058,.373,white,[-.143,0,r])
  box(...at(0,.322,.969),.557,.077,.062,white,r)
 }
 function parasol(name,x,y,r=1.24){
   batch(name,x,y,()=>{
    cyl(0,0,.053,.34,.106,white,16)
    cyl(0,0,.511,.073,.941,steel,8)
    cyl(0,0,.932,.657,.077,white,24)
    cyl(0,0,1.739,.037,1.868,bone,9)
    for(let a of [-.55,1.41,PI]){
     const u=1.082*cos(a),v=1.082*sin(a)
     chair(u,v,a-PI/2)
    }
    const p=(a,w)=>[w*r*cos(a),w*r*sin(a),2.787-.442*w*w]
    for(let j=0;j<18;j++){
     const a=j*tau/18,b=(j+1)*tau/18,m=(a+b)/2
     for(let i=0;i<6;i++){
      let d=i/6,e=(i+1)/6
      quad(p(a,d),p(b,d),p(b,e),p(a,e),i%2?white:red)
     }
     const v=(ang,z)=>[r*cos(ang),r*sin(ang),z]
     metal(p(a,.186),p(a,.97),.012,bone,4)
     triangle(p(a,1),p(b,1),v(m,2.166),red)
     triangle(v(a,2.248),v(b,2.248),v(m,2.147),white)
    }
    orb(0,0,2.806,.066,.066,.081,white,0,0,0,0)
   })
 }
 function lounger(name,x,y,r){
  batch(name,x,y,()=>{
    for(let s of pair){
     let q=s*.413
     metal([q,-1,.311],[q,.353,.311],.033,white)
     metal([q,.353,.311],[q,.944,1.053],.035,white)
     for(let j of [-.798,.298]){
      metal([q,j,.307],[q,j+.071,.033],.029,steel)
      metal([q,j+.071,.033],[0,j+.071,.033],.029,steel)
     }
     metal([q,-1,.311],[0,-1,.311],.031,white)
     metal([q,.944,1.053],[0,.944,1.053],.031,white)
    }
    for(let j=-3;j<=3;j++){
     let X=j*.111,c=j%2?white:0x38bed7
     box(X,-.336,.314,.111,1.277,.056,c)
     box(X,.64,.698,.111,.948,.057,c,[.899,0,0])
    }
  },r)
 }
 parasol('West shade',-34.546,-7.716)
 parasol('Courtyard shade',-31.899,-1.396)
 parasol('East shade',-24.907,-1.051)
 parasol('Sunset table',-19.767,-15.421,1.12)
 parasol('Beach table',-33.251,-15.758,1.11)
 lounger('Sunbed A',-28.426,-1.368,-.31)
 lounger('Sunbed B',-29.582,-1.239,-.31)
 lounger('Sunbed C',-34.231,-4.627,1.411)
 lounger('Sunbed D',-34.412,-3.361,1.411)
 lounger('Sunbed E',-19.003,-12.683,2.973)
 batch('Seawall',0,0,()=>{
  for(let z of [.259,.556])box(-27,-16.756,z,18,.403,z<.4?.526:.137,z<.4?stone:white,0,5)
  box(-27,-16.502,.443,18,.092,.072,blue)
  box(-35.812,1.898,.214,.374,18.15,.417,stone,0,5)
  box(-35.812,1.898,.437,.461,18.15,.089,white)
  for(let j=0;j<5;j++){
   let x=[-35.379,-31.385,-29.152,-24.671,-22.526][j],h=[5.91,5.373,3.262,5.575,3.61][j]
   pot(x,-16.109,.449,.49)
   palm(x,-16.109,.413,h,j%2?-.081:.091)
   for(let i=0;i<3;i++)tuft(x+.361*cos(2.1*i),-16.109+.331*sin(2.1*i),.44,.311)
  }
 })
 batch('Pool planting',0,0,()=>{
   for(let [x,y,h] of [[-34.881,.561,4.52],[-23.414,.568,4.448],[-19.244,-11.216,3.281]]){
     pot(x,y,.542,.598);palm(x,y,.478,h,-.115)
     for(let i=0;i<6;i++)tuft(x+.369*cos(1.01*i),y+.351*sin(1.01*i),.522,.447)
   }
   for(let x of [-32.389,-25.132,-28.591])fern(x,1.284,.53,.389)
 })
 return [
  ['ht-front','Hotel entrance',[-6.42,-4.435,1.75],[-13.25,-4.357,2.317],62,'From Shore Road, the open doors lead through the hotel to the pool.',[-5.31,-4.383,1.68],[-13.351,-4.399,2.669],68],
  ['ht-lobby','Hotel lobby',[-15.183,-7.324,2.074],[-18.149,-.893,1.67],55,'The key wall, service bell and desk face a tiled compass rose.',[-17.321,-7.237,1.911],[-17.67,-.319,1.716],60],
  ['ht-exit','Pool entrance',[-14.431,-3.367,1.727],[-21.233,-6.442,1.653],53,'Two sets of open doors frame the terrace and the sea.',[-15.091,-4.334,1.654],[-21.922,-4.457,1.54],54],
  ['ht-pool','Pool court',[-32.104,-13.892,1.706],[-26.039,-3.411,3.435],57,'The open pool is tucked between two wings of the hotel.',[-32.355,-14.401,1.52],[-24.67,-3.491,3.137],67],
  ['ht-sea','Seaside terrace',[-23.312,-2.798,1.728],[-29.058,-13.392,1.834],57,'The palms mark the promenade to the beach.',[-25.997,-2.333,1.65],[-27.86,-14.111,1.371],58]
 ]
}
