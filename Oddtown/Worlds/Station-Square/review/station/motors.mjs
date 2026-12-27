import {lettering} from '../carrier/type.mjs'
// Local +Y is the nose. The axle midpoint sets the ground origin.
// Distances are in metres, including the absolute odometer passed to roll().
const {PI,sin,cos,atan2,min,max}=Math, sides=[-1,1],tau=2*PI
const ink=0x111827,carbon=0x212436,rubber=0x171821,alloy=0xdce1e5,steel=0x788490,chrome=0xf4f1de,amber=0xff8d21,tail=0xe70a1c,ice=0xe0fbff,cream=0xffefd5
const enamel=62,glass=63
const cache=new WeakMap()
function paint(k,original){
 if(cache.has(k))return cache.get(k)
 const {T}=k
 // Clearcoat picks up the horizon, the highlight of the key light and a
 // cooler, darker road reflection. Its angle changes around the coachwork.
 const m=new T.ShaderMaterial({
  vertexShader:original.vertexShader,side:T.DoubleSide,uniforms:k.uni,
  fragmentShader:original.fragmentShader.replace('float fog=1.-exp(',`
  if(pattern==62.||pattern==63.){
    vec3 r=reflect(-v,n);
    float h=r.z*.5+.5;
    vec3 sky=mix(vec3(.88,.93,1.),vec3(.086,.42,.82),smoothstep(.50,.93,h));
    sky=mix(sky,mix(vec3(1.,.61,.31),vec3(.20,.12,.44),smoothstep(.50,.84,h)),sundown);
    vec3 env=mix(vec3(.069,.076,.110),sky,smoothstep(.44,.54,h));
    float streak=smoothstep(.54,.56,h)*(1.-smoothstep(.56,.603,h));
    vec3 fleck=pow(gloss,116.)*shade*lightColor;
    if(pattern==62.){
      c=paint*(.67+.22*t+(.385*sun+.039)*shade)*mix(vec3(1.),vec3(1.,.83,.74),sundown)+
        env*(.046+.27*rim)+.093*streak+.67*fleck;
    }else{
      c=mix(paint,env,.28+.39*rim)+.11*streak+.71*fleck+.028*max(0.,r.z);
    }
  }
  float fog=1.-exp(`)
 })
 cache.set(k,m);return m
}
function translucent(k,g,isGlass){
 const {T}=k
 const mesh=g.children[0]
 mesh.material=new T.ShaderMaterial({
   vertexShader:'varying vec3 loc,pt;void main(){loc=position;vec4 p=modelMatrix*vec4(position,1.);pt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:isGlass?
   'varying vec3 loc,pt;void main(){float f=fract(loc.x*.79-loc.z*.66);float gleam=smoothstep(.58,.59,f)*(1.-smoothstep(.663,.669,f));gl_FragColor=vec4(.32+.36*gleam,.78+.17*gleam,.94,.20+.24*gleam);}':
   'varying vec3 loc,pt;void main(){vec2 e=abs(loc.xy)/vec2(.92,2.);float d=length(max(e-vec2(.69,.73),vec2(0.)));float a=1.-smoothstep(.0,.34,d);gl_FragColor=vec4(.014,.012,.049,.66*a);}',
   transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor
 })
 mesh.material.forceSinglePass=true
}
export function car(k,id,kind=0,driver=true){
 const {part,quad,triangle,rod,box,face,orb,ring,tint}=k
 if(!k.type)lettering(k.T,k)
 const open=kind===0,fast=kind===1,taxi=kind===2,van=kind===3
 const paintwork=[0xf81b25,0x1674df,0xffae0b,0x0eb7a6][kind]
 const dark=tint(paintwork,.64),lip=tint(paintwork,.86),highlight=tint(paintwork,1.24)
 const height=[.818,.85,.942,1.001][kind],wb=van?1.32:1.242,wx=.723,tyre=.313
 const hub=[],steering=[]
 const radius=.376,half=.879,fg=0x172b47
 const metal=(x,y,z,w,d,h,c,r=0)=>box(x,y,z,w,d,h,c,r,enamel)
 // A loft along the vehicle's centreline. Profiles are x/z pairs.
 function loft(a,b,colors,fx=0,cap=null){
   for(let j=0;j<a.length;j++){
     const l=(j+1)%a.length
     quad(a[j],b[j],b[l],a[l],colors[j]??colors[0],fx)
   }
   if(cap!=null)for(let j=2;j<a.length;j++){
     triangle(a[0],a[j-1],a[j],cap,fx);triangle(b[0],b[j],b[j-1],cap,fx)
   }
 }
 function bevel(x,y,z,w,d,h,r,c,fx=0){
   r=min(w*.49,h*.49,r)
   function p(v){return [[-w/2+r,-h/2],[w/2-r,-h/2],[w/2,-h/2+r],[w/2,h/2-r],[w/2-r,h/2],[-w/2+r,h/2],[-w/2,h/2-r],[-w/2,-h/2+r]].map(([u,q])=>[x+u,y+v,z+q])}
   loft(p(-d/2),p(d/2),[c],fx,c)
 }
 function wheel(s,u){
  const tag=id+' / '+(u>0?'Front':'Rear')+(s>0?' right':' left')
  const axle=part(tag,[wx*s,wb*u,tyre],()=>{
   // The brake calliper steers with the hub, independently of wheel spin.
   box(.098*s,.149,.031,.018,.048,.114,fast?amber:0xcd3737)
   hub.push(part(tag+' wheel',[0,0,0],()=>{
    const n=24
    const pos=(w,r,t)=>[w*s,r*sin(t),r*cos(t)]
    const rim=(a,b,r,c,segments=n,f=0)=>rod([s*a,0,0],[s*b,0,0],r,c,segments,r,f,.64)
    function band(w1,r1,w2,r2,c){
     for(let j=0;j<n;j++){
      const a=j*tau/n,b=(j+1)*tau/n
      quad(pos(w1,r1,a),pos(w1,r1,b),pos(w2,r2,b),pos(w2,r2,a),c)
     }
    }
    band(-.109,.249,-.102,.295,ink);band(-.102,.295,-.081,tyre,carbon)
    band(-.081,tyre,.081,tyre,rubber);band(.081,tyre,.106,.296,carbon)
    band(.106,.296,.118,.263,rubber);band(.118,.263,.116,.236,0x272939)
    band(.116,.236,.103,.204,rubber);band(.105,.205,.119,.216,steel)
    band(.119,.216,.12,.223,alloy);band(.12,.223,.109,.232,chrome)
    rim(-.109,.087,.246,ink)
    rim(.087,.094,.19,0x475164);rim(.094,.096,.163,0x313647)
    // Recessed turbine spokes.
    const count=van?8:taxi?6:5
    for(let j=0;j<count;j++){
     const a=tau*j/count,w=van?.018:.028
     box(.109*s,.139*sin(a),.139*cos(a),.023,w*2,.17,van?steel:alloy,[-a,0,0],0,.62)
     if(!taxi&&!van)box(.12*s,.146*sin(a+.049),.146*cos(a+.049),.008,.017,.124,steel,[-a,0,0])
    }
    rim(.094,.127,van?.101:.078,alloy,12)
    rim(.127,.131,.047,ink,12);rim(.131,.133,.03,van?steel:amber,10)
   }))
  })
  if(u>0)steering.push(axle)
 }
 function hull(){
   // Matching stations at the wheel openings keep arch trim continuous.
   const nodes=[-1.986,-1.903,-1.773,-.7,.79,1.733,1.893,1.994]
   for(const u of sides)for(let j=0;j<=16;j++)nodes.push(u*wb-radius*cos(j*PI/16))
   nodes.sort((a,b)=>a-b)
   const profile=(s,y)=>{
    const edge=max(0,(Math.abs(y)-1.73)/.264),w=half-.107*edge**1.46
    const nose=max(0,(y-.804)/1.19),stern=max(0,(-y-1.75)/.236)
    const h=height-nose*nose*(van?.041:.206)-.04*stern*stern
    const dist=Math.abs(Math.abs(y)-wb)
    let a=dist<=radius+.000001?tyre+Math.sqrt(max(0,radius*radius-dist*dist)):.145
    const f=max(0,1-dist*1.72)*.046
    let belt=min(h-.089,a<=.4?.419:a+.015)
    const point=(x,z)=>[x*s,y,z]
    return [point(.545,a),point(w-.046+f,a),point(w+.003+f,a+.037),point(w+.02+f,min(h-.089,belt)),point(w+.02+f,max(h-.145,belt)),point(w+.018+f,h-.064),point(w-.035+f,h-.012),point(.671-.088*edge,h),point(.646-.088*edge,h-.041),point(.574,.26),point(.545,.15)]
   }
   for(const s of sides){
    for(let j=0;j<nodes.length-1;j++){
     const y=nodes[j],Y=nodes[j+1],a=profile(s,y),b=profile(s,Y)
     const color=[ink,dark,lip,paintwork,paintwork,highlight,paintwork,lip,ink,ink,ink]
     for(let v=0;v<10;v++)quad(a[v],a[v+1],b[v+1],b[v],color[v],v>=1&&v<=7?enamel:0)
     if(Y<=-.7||y>=.79){
       const ap=a[7],bp=b[7],aq=[0,y,ap[2]+.015],bq=[0,Y,bp[2]+.015]
       quad(ap,bp,bq,aq,paintwork,enamel)
     }
     if(j===0||j===nodes.length-2){
       const p=j===0?a:b
       for(let n=1;n<8;n++)triangle([0,p[0][1],.248],p[n],p[n+1],lip,enamel)
     }
    }
    for(const u of sides){
     const center=u*wb
     const p=(j,r)=>{
      const y=center-r*cos(PI*j/18),f=.046*max(0,1-Math.abs(y-center)*1.72)
      return [s*(.907+f),y,tyre+r*sin(PI*j/18)]
     }
     for(let j=0;j<18;j++){
      quad(p(j,.374),p(j+1,.374),p(j+1,.398),p(j,.398),van?carbon:lip,enamel)
     }
    }
    metal(s*.85,0,.188,.116,1.703,.083,dark)
    box(.909*s,0,.162,.019,1.724,.034,carbon)
    box(.902*s,0,.386,.011,1.533,.021,ink)
    box(s*.907,-.52,height-.152,.019,.208,.04,ink)
    box(s*.919,-.513,height-.141,.012,.157,.018,chrome)
   }
   box(0,0,.195,1.132,3.947,.166,carbon)
   box(0,-1.391,(height+.177)*.5,1.379,1.21,height-.196,paintwork)
   box(0,1.362,.371,1.432,1.24,.39,paintwork)
   bevel(0,1.981,.397,1.582,.047,.364,.047,paintwork,enamel)
   const heightAtNose=height-(van?.041:.206)
   bevel(0,1.986,(heightAtNose+.31)/2,1.52,.024,heightAtNose-.31,.031,paintwork,enamel)
   if(taxi||van){
    bevel(0,2.001,.641,van?1.339:.929,.021,.081,.03,ink)
    for(const dz of [-.017,.017])box(0,2.015,.64+dz,van?1.268:.834,.014,.013,alloy)
   }
   if(van){
    for(let s of sides)for(let y of [.78,.899])box(s*.901,y,.73,.009,.079,.041,amber,0,1)
    bevel(0,2,.866,.467,.022,.105,.012,cream)
    part(id+' / cab badge',[0,2.013,.866],()=>k.type('BAY MAIL',0,0,0,.363,.066,ink,0,0),null,PI)
    for(let j=-2;j<=2;j++)box(j*.211,1.311,1.966,.068,.052,.038,amber,0,1)
   }
   bevel(0,-1.965,.493,1.61,.06,.505,.055,paintwork,enamel)
   for(const s of sides){
    for(const u of sides){
     const y=u*(wb+.475)
     box(s*.901,y,.424,.021,.146,.046,ink)
     box(s*.913,y,.426,.011,.128,.029,u<0?tail:amber,0,1)
    }
    box(.902*s,.68,.581,.011,.011,.32,dark)
    if(taxi)box(.898*s,-.017,.718,.014,.011,.302,dark)
   }
 }
 function rear(){
   const z=height-.166
   bevel(0,-1.984,z,1.619,.061,.215,.034,ink)
   for(const s of sides){
    bevel(.555*s,-2.017,z,.439,.022,.142,.014,0x820922)
    for(let j=0;j<3;j++){
      const center=s*(.414+.141*j)
      box(center,-2.032,z,.122,.011,.113,j===2?amber:tail,0,1)
      box(center,-2.039,z+.024,.106,.005,.017,j===2?cream:0xff9886,0,1)
    }
    box(.349*s,-2.032,z,.033,.013,.11,ice,0,1)
    for(let i=0;i<2;i++){
      if((taxi||van)&&(s===1||i===1))continue
      const x=(.565+i*.105)*s
      face(x,-1.984,.216,.051,.171,steel,12,0,.62)
      face(x,-2.072,.216,.038,.009,ink,12)
    }
   }
   for(let j=-2;j<=2;j++)box(0,-2.044,z+j*.033,1.593,.012,.012,carbon)
   for(let j=-6;j<=6;j++)box(j*.046,-2.02,z,.019,.015,.151,0x2a3440)
   bevel(0,-1.965,.389,1.627,.127,.194,.033,paintwork,enamel)
   bevel(0,-2.028,.381,.47,.021,.18,.015,carbon)
   bevel(0,-2.041,.382,.421,.013,.14,.011,cream,1)
   box(0,-2.05,.434,.405,.006,.019,0x2ca9cf,0,1)
   k.type(['BAY 71','JET 77','CAB 02','SEA 01'][kind],0,-2.053,.371,.301,.078,fg,0,.003)
   for(const s of sides)face(s*.19,-2.051,.38,.009,.007,steel,6)
   box(0,-1.977,.261,.942,.091,.093,ink)
   for(let j=-3;j<=3;j++)box(j*.12,-1.947,.211,.022,.221,.11,carbon)
   if(open||fast){
     // The vent panel stands proud of the rear deck, with individually raised blades.
     bevel(0,-1.241,height+.025,1.07,.773,.059,.022,ink)
     for(let j of sides)box(j*.48,-1.241,height+.057,.013,.745,.012,steel)
     for(let j=-4;j<=4;j++){
      box(0,-1.242+.079*j,height+.062,1.017,.045,.035,0x364153,[.31,0,0])
      box(0,-1.242+.079*j+.012,height+.085,1.005,.012,.005,0x546478)
     }
     for(const s of sides){
       metal(s*.569,-1.24,height+.033,.081,.868,.068,paintwork)
       if(open){
        const p=(y,z,w)=>[[s*.535,y,height+.001],[s*.726,y,height+.001],[s*(.623+w),y,z],[s*(.596-w),y,z]]
        loft(p(-1.85,height+.019,.012),p(-.718,height+.158,.073),[paintwork,lip,highlight,paintwork],enamel,paintwork)
       }
       if(fast)box(s*.578,-1.8,height+.061,.078,.091,.134,ink)
     }
     bevel(0,-1.819,height+(fast?.153:.025),1.534,.152,.054,.025,paintwork,enamel)
     box(0,-1.903,height+(fast?.145:.022),.534,.02,.021,tail,0,1)
   }
 }
 function nose(){
   bevel(0,1.989,.217,1.625,.111,.083,.021,carbon)
   bevel(0,2.012,.348,1.412,.032,.131,.031,ink)
   for(let j=-5;j<=5;j++)box(.069*j,2.032,.344,.011,.011,.1,steel)
   for(const s of sides){
     bevel(s*.567,2.011,.5,.431,.048,.135,.018,ink)
     bevel(s*.51,2.04,.502,.291,.014,.089,.012,ice,1)
     box(s*.718,2.037,.5,.082,.014,.079,amber,0,1)
     box(s*.557,2.034,.344,.243,.018,.049,van?amber:cream,0,1)
     if(open||fast){
       for(let i=0;i<5;i++){
         const y=1.061+i*.043,h=height+.014-.206*((y-.804)/1.19)**2
         box(.579*s,y,h,.209,.022,.016,ink)
       }
       for(let i=0;i<4;i++){
         const a=.811+.262*i,b=a+.262
         const edge=y=>[s*(.397-.084*(y-.81)),y,height+.018-.206*((y-.804)/1.19)**2]
         rod(edge(a),edge(b),.0066,lip,5)
       }
     }
   }
 }
 function cabin(){
   for(const s of sides){
    const mirror=van?1.39:.55
    rod([.771*s,mirror,height-.012],[.874*s,mirror-.014,height+.078],.028,ink)
    orb(.88*s,mirror-.037,height+.081,.08,.071,.044,paintwork,enamel,0,.36)
    orb(.882*s,mirror-.076,height+.084,.063,.033,.032,0x507f9f,0,0,.39)
    if(open||fast){
     const side=(y,z,x=.909)=>[x*s,y,z]
     quad(side(-.77,.311),side(-.769,.619),side(.645,.581),side(.365,.357),ink)
     for(let j=0;j<5;j++){
       const z=.337+j*.054,Y=.335+j*.071
       const a=side(-.75,z,.942),b=side(Y,z+.039,.929),c=side(Y,z+.066,.921),d=side(-.75,z+.021,.943)
       quad(a,b,c,d,paintwork,enamel)
       quad(d,c,side(Y,z+.068,.898),side(-.75,z+.034,.898),highlight,enamel)
     }
    }else if(taxi){
     for(let j=-6;j<=6;j++)for(let i=0;i<=1;i++)box(.917*s,j*.111,.565+i*.094,.012,.111,.094,(j+i)%2?ink:cream)
     box(.902*s,.31,.76,.011,.225,.03,ink)
    }
   }
   if(open){
    box(0,0,.285,1.246,1.591,.128,carbon)
    box(0,-.346,.411,1.246,.989,.327,carbon)
    box(0,-.704,.67,1.375,.112,.38,ink)
    box(0,.698,.688,1.459,.265,.332,fg)
    for(let m of sides){
      const x=.361*m
      bevel(x,-.056,.568,.513,.505,.126,.052,0xc0703f)
      bevel(x,-.356,.823,.454,.196,.534,.071,0xcc723c)
      bevel(x,-.412,.851,.477,.113,.512,.062,0x47252b)
      bevel(x,-.466,.881,.348,.025,.35,.048,0x683631)
      for(let j=-1;j<=1;j++)box(x+j*.084,-.483,.86,.006,.007,.25,0x954e38)
      box(x,-.482,.976,.279,.007,.011,0xc5794c)
      for(let j=0;j<5;j++)box(x,-.248,.687+j*.071,.338,.031,.056,0xf49c55)
      for(let s of sides){
        rod([x+.185*s,-.194,.587],[x+.173*s,-.26,1.033],.064,0xab522d,10,.049)
        rod([x+.095*s,-.369,1.041],[x+.095*s,-.369,1.175],.016,steel)
      }
      bevel(x,-.385,1.125,.305,.161,.203,.056,0xb96133)
      bevel(x,-.462,1.125,.289,.031,.157,.05,0x4b2a2a)
      bevel(x,-.481,1.125,.247,.014,.121,.03,0x865044)
      for(let j of sides)box(x+j*.103,-.487,1.125,.008,.004,.087,0xcb8659)
      rod([x+m*.217,-.216,.79],[x+m*.219,.181,.604],.016,ink)
      rod([.734*m,.816,height],[.649*m,.355,1.252],.041,paintwork,9,.036)
      rod([.721*m,.801,height],[.628*m,.349,1.249],.025,ink)
      box(m*.656,.036,height-.022,.057,1.327,.057,ink)
    }
    box(0,.361,1.254,1.321,.065,.055,paintwork,0,enamel)
    box(0,.362,1.231,1.283,.064,.021,ink)
    rod([0,.357,1.235],[0,.344,1.171],.013,ink)
    bevel(0,.335,1.154,.211,.044,.062,.009,ink)
    bevel(0,.31,1.154,.19,.011,.043,.009,steel)
    transparentScreen()
    box(0,-.073,.673,.145,.917,.13,ink)
    rod([0,.08,.64],[0,.05,.784],.018,alloy)
    orb(0,.05,.792,.034,.035,.038,ink)
    const angle=PI*.335
    rod([-.373,.58,.748],[-.373,.305,.888],.039,ink)
    ring(-.373,.305,.888,.169,.019,ink,[angle,0,0],0,.2,22)
    for(let a of [-1,1])rod([-.373,.305,.888],[-.373+.165*a,.309,.89],.015,ink)
    face(-.373,.292,.89,.046,.031,steel,10)
    for(let j=-1;j<=1;j++)face(-.373+.084*j,.562,.841,.041,.024,0x203f54,9)
    box(.326,.556,.785,.227,.014,.033,alloy)
   }else{
    const z=height+.495+(van?.436:0),fa=van?1.761:1.024,fb=van?1.282:.383,ra=van?-1.975:fast?-1.46:-1.205,rb=van?-1.89:fast?-.485:-.875
    const belt=.782,roof=van?.752:.65
    const row=(y,z,w)=>[[-w,y,z],[w,y,z],[w,y,z+.039],[-w,y,z+.039]]
    loft(row(ra,height-.089,belt),row(fa,height-.089,belt),[paintwork],enamel,paintwork)
    const base=[[-belt,ra,height-.072],[belt,ra,height-.072],[belt,fa,height-.072],[-belt,fa,height-.072]]
    const top=[[-roof,rb,z],[roof,rb,z],[roof,fb,z],[-roof,fb,z]]
    for(let j=0;j<4;j++){
      const b=(j+1)%4
      quad(base[j],base[b],top[b],top[j],fg,glass)
      rod(base[j],top[j],.049,van?cream:paintwork,8,.042)
    }
    for(let s of sides){
      rod([s*roof,rb,z],[s*roof,fb,z],.043,van?cream:paintwork)
      rod([s*belt,ra,height],[s*belt,fa,height],.03,ink,7)
      if(!van)rod([s*belt,-.16,height-.05],[s*roof,-.21,z],.066,ink,6)
    }
    const r=van?cream:paintwork
    bevel(0,(fb+rb)/2,z+.019,roof*2+.056,fb-rb+.025,.117,.053,r,enamel)
    if(fast){
      for(let j=0;j<6;j++){
       const a=(j+1)/8
       box(0,ra+(rb-ra)*a-.038,height-.072+(z-height+.072)*a+.02,1.49-.19*a,.075,.028,ink)
      }
    }else if(taxi){
      bevel(0,-.041,z+.165,.574,.26,.174,.03,ink)
      for(const s of sides){
        box(0,-.041+s*.131,z+.174,.482,.013,.096,0xffdd5e,0,1)
        part(id+' / cab roof '+s,[0,-.041+s*.14,z+.172],()=>k.type('TAXI',0,0,0,.237,.068,ink,0,.002),null,s===-1?0:PI)
      }
    }else if(van){
      bevel(0,-.569,1.43,1.678,2.822,1.031,.095,cream,enamel)
      box(0,.826,1.61,1.529,.057,.498,cream)
      box(0,-1.967,1.786,1.441,.045,.271,cream)
      for(const s of sides){
        box(s*.84,-.556,1.151,.012,2.686,.113,paintwork)
        for(let j of sides)box(.849*s,-.555+j*1.293,1.548,.019,.052,.487,alloy)
        box(s*.84,-.556,1.055,.013,2.684,.052,0xff9122)
        part(id+' / courier '+s,[s*.856,-.584,1.555],()=>{
          k.type('BAY MAIL',.237,0,.028,1.346,.303,0x087978,0,.009)
          k.type('S T A T I O N   S Q U A R E',.236,-.004,-.211,1.282,.072,0x195667,0,0)
          bevel(-.734,0,0,.467,.027,.31,.029,0xf46f27,enamel)
          for(const a of sides){
           rod([-.73,-.016,-.035],[-.739+.208*a,-.016,.128],.014,cream,5)
           rod([-.739+.062*a,-.016,.009],[-.739+.206*a,-.016,-.119],.014,cream,5)
          }
        },null,s*PI/2)
        bevel(s*.393,-1.986,1.53,.66,.041,.491,.049,ink)
        bevel(s*.393,-2.013,1.53,.591,.024,.431,.035,fg,glass)
        box(s*.132,-2.016,1.103,.129,.048,.04,ink)
      }
      box(0,-2.005,1.41,.015,.019,.961,steel)
      for(let x of [-.45,-.22,0,.22,.45])box(x,-.56,z+.089,.04,2.248,.047,cream)
    }
   }
 }
 // A removable, posed passenger-scale figure. The hands meet the rim at
 // ten and two. The belt crosses the shoulder and torso to the inboard hip.
 function driverSeat(){
  part(id+' / Roadster driver',[-.373,0,0],()=>{
   const hide=0xbc693f,amberSkin=0xe39660,hair=0x321d28,mid=0x4d2b27,shine=0x80432a
   const jacket=0x108f98,lapel=0x156173,pants=0x1e3557,accent=0xfdc155
   const oval=(rows,n,colors,fx=0)=>{
    const pts=rows.map(([x,y,z,w,d,tilt=0])=>Array.from({length:n},(_,j)=>{
     const a=tau*j/n
     return [x+sin(a)*w,y+cos(a)*d,z+cos(a)*tilt]
    }))
    for(let i=1;i<pts.length;i++)loft(pts[i-1],pts[i],[colors[i-1]??colors[0]],fx)
    for(let i of [0,pts.length-1])for(let j=2;j<n;j++)triangle(pts[i][0],pts[i][j-1],pts[i][j],i===0?colors[0]:colors.at(-1),fx)
   }
   oval([[0,-.057,.612,.147,.089],[0,-.051,.774,.149,.119],[0,-.074,.947,.186,.14],[0,-.093,1.008,.194,.114],[0,-.094,1.041,.08,.07]],12,[lapel,jacket,jacket,0x3cc2bd])
   oval([[0,-.082,1.013,.074,.069],[0,-.08,1.097,.063,.064]],12,[hide])
   for(const s of sides){
    // The heel and toe meet the underslung footwell.
    rod([s*.078,-.119,.655],[s*.096,.286,.672],.092,pants,10,.07)
    orb(s*.096,.286,.669,.072,.076,.073,pants)
    rod([s*.096,.286,.676],[s*.103,.485,.419],.07,pants,9,.044)
    orb(s*.103,.541,.406,.055,.112,.049,ink,0,[.21,0,0])
    // Short sleeves, cuff, bent forearm, palm, curling fingers and thumb.
    const shoulder=[s*.167,-.065,.975],cuff=[s*.206,.029,.866],elbow=[s*.21,.084,.818],grip=[s*.156,.336,.944]
    orb(...shoulder,.07,.084,.075,jacket)
    rod(shoulder,cuff,.081,jacket,12,.064)
    rod(cuff,[s*.207,.04,.856],.065,cream,11,.064)
    rod(cuff,elbow,.054,amberSkin,10,.046)
    orb(...elbow,.049,.049,.048,amberSkin)
    rod(elbow,grip,.051,amberSkin,12,.029)
    if(s===-1){
     rod([s*.172,.263,.909],[s*.168,.287,.921],.04,lapel,10)
     orb(s*.183,.266,.94,.022,.023,.012,accent,0,[.45,0,0])
    }
    orb(...grip,.043,.046,.047,amberSkin)
    for(let j=0;j<4;j++)orb(s*(.165-.008*j),.365,.921+.015*j,.025,.018,.011,j===0?hide:amberSkin)
    orb(s*.124,.332,.951,.021,.039,.02,amberSkin)
    rod([s*.085,-.139,1.046],[s*.071,.017,.992],.025,lapel,7,.009)
   }
   rod([-.187,-.184,1.027],[-.16,-.02,1.033],.023,carbon,6)
   rod([-.16,-.02,1.033],[-.08,.047,.951],.023,carbon,6)
   rod([-.08,.047,.951],[.142,.06,.688],.023,ink,6)
   rod([.142,.06,.688],[.182,.022,.661],.028,steel,6)
   // Chin, jaw, cheeks, brow and temple planes.
   oval([[0,-.047,1.066,.047,.053],[0,-.063,1.081,.081,.077],[0,-.072,1.151,.106,.106],[0,-.076,1.21,.108,.108],[0,-.082,1.257,.098,.096],[0,-.09,1.279,.056,.063]],16,[hide,amberSkin,amberSkin,amberSkin,hide])
   for(const s of sides){
    orb(.105*s,-.069,1.155,.02,.029,.037,amberSkin)
    orb(.119*s,-.07,1.154,.008,.016,.018,hide)
    // Aviators with sculpted temples and gold frames.
    rod([s*.085,.022,1.182],[s*.115,-.09,1.18],.006,accent,6)
    orb(s*.049,.025,1.174,.054,.016,.041,accent,0,[0,0,-s*.23])
    orb(s*.049,.032,1.173,.05,.014,.036,0x0a2841,glass,[0,0,-s*.23])
    rod([s*.03,.049,1.191],[s*.055,.044,1.193],.003,0xa0dae1,5)
    rod([s*.023,.035,1.207],[s*.077,.012,1.219],.007,mid,7)
    orb(s*.093,-.091,1.221,.026,.059,.04,hair)
   }
   rod([-.021,.037,1.18],[.021,.037,1.18],.005,accent,6)
   orb(0,.034,1.138,.019,.023,.021,amberSkin)
   rod([-.031,.022,1.114],[.02,.025,1.111],.004,mid,6)
   rod([.02,.025,1.111],[.035,.019,1.116],.004,mid,6)
   // Windswept crown with tucked sides and swept back locks.
   oval([[0,-.129,1.089,.062,.055],[0,-.13,1.155,.099,.073],[0,-.104,1.206,.114,.108,.028],[0,-.095,1.244,.123,.128,.013],[0,-.111,1.298,.114,.129,.005],[.014,-.123,1.337,.078,.089]],14,[hair,hair,mid,hair,mid])
   for(let j=-2;j<=2;j++){
    const x=.043*j,z=1.317-.012*Math.abs(j),y=-.022-.013*Math.abs(j)
    const path=[[x+.018,y,z-.082],[x+.029,y+.012,z-.032],[x+.008,y-.043,z+.018],[x-.004,-.158,z+.017],[x-.029,-.23,z-.012],[x-.033,-.26,z-.009]]
    for(let i=1;i<path.length;i++){
     const radius=[.029,.042,.045,.041,.021,.002]
     rod(path[i-1],path[i],radius[i-1],[mid,0x68352a,mid,hair,mid][j+2],9,radius[i])
    }
   }
   for(let s of sides){
    rod([s*.091,-.047,1.24],[s*.104,-.149,1.252],.024,mid,7,.033)
    rod([s*.104,-.149,1.252],[s*.093,-.225,1.206],.033,hair,7,.002)
    rod([s*.106,-.054,1.193],[s*.105,-.045,1.143],.014,hair,6,.009)
    rod([s*.104,-.064,1.251],[s*.123,-.128,1.268],.005,shine,7)
   }
  })
 }
 function transparentScreen(){
  const front=part(id+' / tinted windscreen',[0,0,0],()=>{
   quad([-.732,.812,height],[.732,.812,height],[.645,.355,1.25],[-.645,.355,1.25],ice)
  })
  translucent(k,front,true)
 }
 const group=part(id,[0,0,0],()=>{
   hull();rear();nose();cabin()
   if(open&&driver)driverSeat()
   for(let s of sides)for(let u of sides)wheel(s,u)
   const shadow=part(id+' / road contact',[0,0,.029],()=>{
     quad([-.963,-2.074,0],[.963,-2.074,0],[.963,2.074,0],[-.963,2.074,0],ink)
   })
   translucent(k,shadow,false)
 })
 group.traverse(o=>{
   if(!o.isMesh)return
   o.layers.disable(2)
   if(!o.material.transparent)o.material=paint(k,o.material)
 })
 group.userData.roll=(distanceMeters=0,steerRadians=0)=>{
   for(const w of hub)w.rotation.x=(-distanceMeters/tyre)%tau
   const t=Math.tan(steerRadians)
   for(const g of steering)g.rotation.z=atan2(2*wb*t,2*wb+g.position.x*t)
 }
 group.userData.wheelbase=2*wb
 return group
}
