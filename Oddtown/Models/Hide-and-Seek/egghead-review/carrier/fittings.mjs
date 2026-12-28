// Instruments and furniture on the original E03 deck. Local +Y runs aft.
export function detail(T,k){
 const {part,box,cyl,rod,ring,hoop,orb,quad,face,curve,arc,type,tint}=k
 const {sin,cos,PI}=Math,tau=2*PI,pair=[-1,1]
 const iron=0x17253e,ink=0x091122,rubber=0x18162b,blue=0x244678,metal=0x546781,steel=0x98b8cf,silver=0xd6e6ef,cream=0xffefd7
 const red=0xc31831,vinyl=0x960e25,ruby=0x5a1026,bright=0xf63834,peach=0xff8774,gold=0xffba36,brass=0xd77c23,mid=0x96fdf4,ice=0x46e7ff,cyan=0x099fb9,leaf=0x49ff9c,pink=0xff397b
 const pipe=(p,q,r,c,f=0,n=10)=>rod(p,q,r,c,n,r,f,.49)
 const post=(x,y,z,r,h,c,R=r,f=0,n=32)=>cyl(x,y,z,r,h,c,n,R,f,.58)
 const bezel=(x,y,z,w,h,c,d=.031)=>{for(let s of pair){
   box(x+s*w/2,y,z,d,.061,h+d,c)
   box(x,y,z+s*h/2,w,.061,d,c)
 }}
 const stud=(x,y,z,r=.028)=>{face(x,y,z,r,.037,ink,8);face(x,y-.017,z,r*.67,.029,steel,6,0,.6)}
 const mark=(id,name,eye,aim,fov,port,pa,pf,description)=>({id,name,eye,aim,fov,portraitEye:port,portraitAim:pa,portraitFov:pf,description})
 // Pressure seal with inset locking pins, enamel hub, hydraulic couplings and an ID plate.
 part('Aft hatch • bolt circle',[0,6.19,2.564],()=>{
   for(const [y,r,d,c] of [[.085,.773,.093,ink],[.038,.727,.091,brass],[-.03,.605,.136,iron],[-.103,.531,.078,vinyl],[-.141,.483,.047,red]]){
      face(0,y,0,r,d,c,60,0,.51)
   }
   for(let [y,r,d,c] of [[0,.717,.025,gold],[-.079,.553,.033,metal],[-.163,.414,.021,cream]])hoop(0,y,0,r,d,c,0,.52,48)
   for(let i=0;i<8;i++){
     const a=i*PI/4,p=(r,y)=>[sin(a)*r,y,cos(a)*r]
     for(let [u,v,r,c] of [[.655,.88,.135,ink],[.85,1.055,.147,brass],[1.02,1.31,.095,silver],[1.26,1.538,.155,iron],[1.42,1.50,.165,steel]]){
       pipe(p(u,.102),p(v,.102),r,c,0,12)
     }
     box(...p(1.634,.156),.354,.291,.315,blue,[0,a,0]);box(...p(1.623,-.009),.258,.05,.226,iron,[0,a,0])
     for(let j of [-1,0,1])box(sin(a)*1.626+.071*j*cos(a),-.039,cos(a)*1.626-.071*j*sin(a),.034,.018,.161,gold,[0,a,0],1)
     stud(...p(.645,-.027),.042)
     for(let h=0;h<4;h++){
       const b=a+.172*h+.09
       box(1.898*sin(b),.131,1.898*cos(b),.098,.064,.064,steel,[0,b,0])
     }
   }
   type('03',0,-.184,.04,.438,.358,cream)
   type('BAY',0,-.19,-.206,.239,.065,gold)
 })
 for(let s of pair){
   part('Dock bumper '+s,[2.949*s,5.586,0],()=>{
    for(const [z,r,h,c] of [[.058,.358,.11,iron],[.139,.292,.091,metal],[.504,.164,.72,gold],[.888,.185,.064,steel],[.99,.148,.139,ice],[1.064,.151,.026,ink]])post(0,0,z,r,h,c,r,+(c===ice),14)
    for(let i=0;i<3;i++)post(0,0,.263+.22*i,.168,.105,ink,.168,0,14)
    for(let a of pair)for(let b of pair)post(a*.19,b*.19,.12,.033,.052,silver,.033,0,6)
   })
   part('Wing direction '+s,[3.611*s,.32,0],()=>{
    box(0,0,2.579,2.264,.121,.368,iron)
    box(0,-.064,2.58,2.187,.021,.321,ink)
    for(let u of pair){
      box(0,-.074,2.58+u*.17,2.205,.02,.033,s===1?gold:ice,0,1)
      for(let j of [0,1,2])box(u*(.813+.083*j),-.094,2.577,.045,.039,.164,s===1?gold:ice,[0,.36,0],1)
      box(u*1.105,.053,1.248,.073,.144,2.482,ink)
      box(u*1.068,-.031,1.604,.033,.031,1.216,s===1?gold:ice,0,1)
    }
    type(s>0?'WORKSHOP':'ENGINEERING',0,-.094,2.573,1.41,.181,cream)
   },null,-s*PI/2)
   part('Luggage pallet '+s,[s*2.904,4.005,0],()=>{
    box(0,0,.061,1.151,1.749,.122,ink)
    for(let j of [-1,1])for(let u of [-1,1]){
      const x=0,y=j*.418,z=u===1?.489:1.172
      if(u===-1&&j===-1)continue
      const body=u===1?blue:red
      box(x,y,z,.994,.776,.613,body)
      for(let a of pair){
        box(x,y,z+a*.274,1.036,.822,.089,iron)
        box(x,y,z+a*.202,.99,.791,.015,steel)
        for(let b of pair)box(x+.448*a,y+.363*b,z,.107,.108,.668,metal)
        box(x+.517*a,y,z,.044,.359,.213,ink)
        for(let m of [-1,0,1])box(x+.549*a,y+.092*m,z,.026,.048,.162,gold,[-.32,0,0])
      }
      box(0,y-.404,z,.46,.034,.216,ink)
      type(u>0?'EC-04':'EC-07',0,y-.425,z,.36,.113,cream,0)
    }
   },null,-s*.117)
 }
 // Finned condensers and vacuum tubes at the far side of the lab.
 part('Signal lab • sample bench',[6.447,-12.326,0],()=>{
    box(0,0,.653,6.407,.701,1.306,iron)
    box(0,0,1.316,6.544,.846,.129,silver)
    for(let j=-2;j<=2;j++){
      let x=j*1.25
      box(x,-.356,.682,1.193,.078,.936,metal)
      for(let l=0;l<4;l++){
        box(x,-.411,.355+.214*l,1.099,.064,.183,blue)
        box(x,-.458,.386+.214*l,.572,.056,.044,silver)
      }
      box(x,.321,2.48,1.214,.131,2.133,ink)
      for(let s of pair)box(x+s*.541,.204,2.48,.021,.071,1.975,cyan,0,1)
      const col=[leaf,ice,gold,pink,mid][j+2]
      for(let i=0;i<6;i++)box(x,.216,1.766+i*.249,.932,.033,.023,metal)
      for(let z of [1.402,1.535,2.917,3.057]){
        post(x,0,z,.347,.114,iron);post(x,0,z+.043,.356,.025,col,.356,1)
      }
      for(let r of [-1,1])post(x+r*.293,0,2.21,.033,1.434,steel)
      for(let i=0;i<5;i++){
        const a=i*.74+j*.42
        ring(x,0,1.787+.211*i,.154+.044*sin(a),.02,col,[.48,.24,a],1,0,20)
        orb(x+.108*cos(a),.11*sin(a),1.749+.229*i,.053,.053,.053,silver,1)
      }
      type('0'+(j+3),x,.203,3.302,.304,.17,col)
      box(x,-.346,1.59,.486,.115,.193,ink,[.19,0,0])
      for(let n=0;n<4;n++)box(x+.11*n-.17,-.404,1.589,.063,.037,.075,n===j+2?col:silver,0,1)
    }
    type('FREQUENCY BANK',0,.064,3.887,2.887,.238,cream)
 },null,PI)
 part('Diagnostic keys',[4.68,-7.349,1.365],()=>{
  for(let j=-4;j<=4;j++)for(let i=0;i<3;i++)box(-.564+j*.117,-.043+i*.117,.054,.096,.079,.055,j===-4?red:i===0?steel:mid,0,i===0?0:1)
  for(let j=0;j<5;j++){
   let x=.251+j*.202
   post(x,0,.056,.079,.122,ink,.079,0,14);post(x,0,.126,.059,.057,j===4?red:silver,.059,0,14)
   box(x,0,.159,.013,.067,.009,cyan,-.22*j)
   box(x,.158,.032,.121,.041,.023,j%2?mid:ice,0,1)
  }
 })
 // Broadcast stand. The grille and yoke are modeled around the capsule.
 part('Broadcast microphone',[-6,-10.032,.173],()=>{
  for(let [z,r,h,c,R] of [[.038,.292,.073,ink,.263],[.086,.253,.023,brass,.244],[.119,.135,.052,iron,.091],[.668,.034,1.071,silver,.034],[1.27,.028,.31,brass,.028],[1.172,.036,.098,ink,.043]])post(0,0,z,r,h,c,R)
  curve([[.033,.041,.081],[.23,.32,.034],[.514,.118,.025],[.633,-.313,.025],[.987,-.74,.021],[1.109,-.994,-.08],[1.414,-1.327,-.147],[2.13,-1.344,-.15]],.017,ink,23)
  box(0,0,1.429,.396,.052,.044,brass)
  for(let s of pair){
   box(s*.194,0,1.568,.034,.052,.309,gold)
   pipe([.115*s,0,1.699],[.225*s,0,1.699],.048,metal)
   pipe([.223*s,0,1.699],[.237*s,0,1.699],.029,cream)
  }
  box(0,0,1.716,.254,.199,.312,ink)
  for(const s of pair){
   orb(0,0,1.716+s*.148,.134,.102,.079,ink,0,0,.5,2)
   box(.122*s,0,1.716,.025,.198,.341,silver)
   for(let i=0;i<10;i++){
     const t=(i-4.5)/4.5
     box(0,.106*s,1.716+t*.162,.259-.037*t*t,.029,.019,silver)
   }
   box(0,.116*s,1.712,.027,.019,.358,brass)
   box(0,0,1.716+s*.18,.214,.139,.043,silver)
  }
 })
 for(let s of pair)part('Horn driver rims '+s,[-6+s*2.68,-9.555,0],()=>{
    for(let z of [.9,2.383]){
      for(let [r,b,y,c] of [[.586,.018,-.632,gold],[.473,.043,-.662,rubber],[.237,.023,-.72,steel],[.128,.009,-.768,pink]])hoop(0,y,z,r,b,c,c===pink?1:0,.32,36)
      orb(0,-.796,z,.097,.042,.097,pink,1)
      for(let i=0;i<24;i++){
        let a=i*tau/24
        box(.392*sin(a),-.694,z+.392*cos(a),.009,.018,.115,metal,[0,a,0])
      }
    }
 },null,-s*.495)
 part('Relay routing panel',[-5.952,-12.585,0],()=>{
  box(0,0,2.086,4.65,.317,3.873,iron)
  box(0,-.14,2.306,4.497,.106,3.114,ink)
  bezel(0,-.221,2.287,4.31,3.015,red,.071)
  type('PATCH BAY',0,-.241,3.504,1.932,.251,gold)
  for(let j=0;j<3;j++){
   const x=(j-1)*1.354
   box(x,-.221,2.108,1.213,.091,2.108,metal)
   for(let l=0;l<5;l++)for(let b=0;b<3;b++){
    let z=1.319+.377*l,X=x+(b-1)*.344
    face(X,-.281,z,.129,.067,iron,16)
    face(X,-.324,z,.091,.039,brass,16)
    face(X,-.353,z,.065,.042,ink,12)
    box(X,-.282,z+.15,.139,.033,.025,(b+j+l)%3?steel:ice,0,1)
   }
   for(let i=0;i<3;i++){
    let a=x+.344*(i-1),b=x-.344*(i-1),t=2.828-.377*(i%2),u=1.319+.377*(i===0?2:i===2?0:1),c=[pink,gold,ice][(j+i)%3]
    for(let [xx,zz] of [[a,t],[b,u]])face(xx,-.42,zz,.067,.239,ink,10)
    curve([[a,-.52,t],[a,-.624-i*.12,t-.242],[b-.183,-.726-i*.08,u-.314],[b,-.51,u]],.039,c,18)
   }
  }
 },null,PI)
 k.props['Relay routing panel'].scale.set(.855,.318,1)
 // Eggman's wraparound captain's chair on the previous open command dais.
 part('Bridge • command chair',[0,-16.55,.174],()=>{
   for(const [z,r,h,c,R] of [[.05,.695,.104,ink,.67],[.129,.64,.055,metal,.599],[.173,.574,.035,ice,.574],[.223,.538,.054,red,.538],[.348,.376,.197,ink,.34],[.486,.428,.129,steel,.474],[.557,.554,.084,iron,.616]])post(0,0,z,r,h,c,R,+(c===ice))
   post(0,-.018,.639,.664,.178,ruby,.75)
   orb(0,-.036,.777,.736,.649,.159,vinyl,0,0,.42,3)
   // Closed, tapered shell following the reclining back.
   function upholstery(r0,r1,theta,z,w,c,fl=0,gradient=false){
    const point=(i,b,t)=>{
      const a=(i/26-.5)*theta,r=(b?r1:r0)*(1-.088*t)
      return [r*sin(a),r*cos(a)+t*.181,z+t*(w-(gradient?.254*(1-cos(a)):0))]
    }
    for(let i=0;i<26;i++){
      for(let b of [0,1])quad(point(i,b,0),point(i+1,b,0),point(i+1,b,1),point(i,b,1),c,fl)
      for(let t of [0,1])quad(point(i,0,t),point(i+1,0,t),point(i+1,1,t),point(i,1,t),c,fl)
    }
    for(let i of [0,26])quad(point(i,0,0),point(i,0,1),point(i,1,1),point(i,1,0),c,fl)
   }
   upholstery(.65,.811,2.446,.611,1.442,red,0,true)
   upholstery(.586,.682,2.338,.77,1.202,ruby,0,true)
   upholstery(.814,.847,2.442,.676,1.223,iron,0,true)
   for(let j=0;j<26;j++){
      let v=(i,d,t)=>{
        let a=(i/26-.5)*2.446
        return [(d?.802:.602)*sin(a),.18+(d?.802:.602)*cos(a),2.053-.254*(1-cos(a))-.09*(1-t)]
      }
      for(let n of [0,1]){
        quad(v(j,n,0),v(j,n,1),v(j+1,n,1),v(j+1,n,0),gold)
        quad(v(j,0,n),v(j,1,n),v(j+1,1,n),v(j+1,0,n),gold)
      }
      if(!j||j===25){
       let m=j===25?26:0
       quad(v(m,0,0),v(m,1,0),v(m,1,1),v(m,0,1),gold)
      }
   }
   for(let i=0;i<7;i++){
      const a=(i-3)*.268
      orb(.508*sin(a),.556*cos(a)+.099,1.361,.128,.128,.61-.08*(1-cos(a)),vinyl,0,[-.135,0,-a],.274,2)
   }
   orb(0,.597,1.879,.473,.146,.177,red,0,0,.426,2)
   // Relief crest cut from the ship source, also visible from the entrance.
   face(0,.986,1.343,.454,.094,iron,48)
   hoop(0,1.042,1.343,.431,.027,gold,1)
   for(let s of pair){
     const eye=0xe5a128
     face(.089*s,1.048,1.517,.071,.022,gold,24,1)
     face(.089*s,1.069,1.517,.044,.023,iron,24)
     for(let j=0;j<3;j++){
       const u=.342-.027*j,z=1.412-.091*j
       quad([.011*s,1.06,1.345],[.166*s,1.06,z+.008],[u*s,1.06,z+.036],[.169*s,1.06,1.26-.024*j],eye,1)
     }
     box(.091*s,1.073,1.412,.113,.033,.039,ice,[0,.3*s,0],1)
     box(.672*s,-.06,.879,.23,1.146,.214,iron)
     box(.737*s,-.129,1.028,.252,1.176,.233,red,[.148,0,0])
     box(.74*s,-.165,1.122,.229,1.022,.109,ink,[.148,0,0])
     for(let j=0;j<5;j++){
       const y=-.54+j*.111
       box(.74*s,y,1.186+.148*(y+.165),.159,.073,.035,[cream,ice,gold,red,metal][j],[.148,0,0],1)
     }
     pipe([s*.743,-.608,1.107],[s*.743,-.732,1.392],.038,silver)
     orb(s*.743,-.732,1.392,.088,.088,.079,bright,0,0,.68,2)
     for(let j=0;j<4;j++)box(.737*s,-.718,.824+.045*j,.167,.038,.026,gold,0,j===3?1:0)
     for(let y of [-.122,.206])pipe([s*.387,y,.386],[s*.672,y,.84],.062,metal)
   }
   face(0,1.072,1.336,.051,.033,red,20)
   box(0,1.067,1.182,.261,.045,.068,gold,0,1)
   for(let j=-2;j<=2;j++)box(j*.043,1.101,1.185,.009,.013,.069,iron)
 })
 for(let j=-2;j<=2;j++){
  const a=j*.547,x=sin(a)*4.27,y=-18.28-cos(a)*2.99
  part('Helm • instruments '+j,[x,y,0],()=>{
    box(0,.24,2.332,1.544,.173,.179,ink)
    type(['RADAR','COURSE','HELM','VECTOR','RADIO'][j+2],0,.147,2.333,.544,.096,j?mid:gold)
    for(let u of pair){
     for(let v of pair)stud(u*.821,.083,1.765+v*.459,.023)
     for(let b=0;b<4;b++)box(u*(.493+b*.059),.143,2.33,.032,.022,.078,b===0?gold:j?cyan:cream,0,1)
     for(let b=0;b<3;b++)box(.829*u,-.052,.52+b*.12,.047,.463,.081,b===2?gold:metal)
     for(let b=0;b<7;b++)box(.891*u,.251,1.52+b*.076,.031,.166,.046,iron)
     for(let b=0;b<4;b++)post(.68*u,-.167+b*.104,1.336+b*.016,.043,.071,b===1?red:steel,.043,0,12)
    }
    if(j===0){
      // Standalone moving-map bezel replaces the middle bar display.
      box(0,-.058,1.777,1.573,.096,.842,ink)
      for(let i=-3;i<=3;i++){
        box(i*.208,-.112,1.777,.008,.009,.756,0x1d5d74,0,1)
        box(0,-.112,1.777+i*.113,1.458,.009,.007,0x1d5d74,0,1)
      }
      for(let i=0;i<3;i++)hoop(0,-.123,1.751,.11+.105*i,.008,i<2?cyan:ice,1,.2,36)
      for(let j=0;j<2;j++)pipe([0,-.131,1.87],[.085*(j?1:-1),-.131,1.664],.013,gold,1)
      for(let j of pair)for(let i=0;i<8;i++)box(j*(.441+i*.034),-.122,1.74,.02,.034,.061+.33*Math.abs(sin(.84*i)),j===1?mid:gold,0,1)
      for(let i=0;i<4;i++)box(-.567+i*.38,-.117,2.137,.302,.02,.024,i===1?cream:ice,0,1)
    }
  },null,PI+a)
 }
 // Extra room-specific angles for the approval board.
 return {
  hangar:[
   mark('port','Engineering door',[2.738,.46,1.706],[-5.807,.31,1.822],43,[2.453,.373,1.769],[-4.166,.319,1.723],61,'The wing doors sit beneath the catwalks. You can see straight from the landing circle to the turbine.'),
   mark('gallery','Upper gallery',[2.65,5.4,4.644],[-.854,-.386,.52],63,[2.66,4.932,4.864],[-.232,-.23,.71],66,'Look down across the landing circle toward the access doors and the passage to the bridge.'),
   mark('lock','Radial lock',[-2.38,3.856,1.72],[-.21,6.31,2.556],42,[-1.01,3.221,1.77],[0,6.18,2.567],56,'Eight hydraulic bolts surround the bay number. The pressure seal stays closed.')
  ],
  spine:[mark('junction','Lab junction',[-.985,-11.765,1.64],[3.01,-9.077,2.112],69,[-.88,-10.85,1.184],[2.04,-9.51,1.812],76,'The side door opens directly onto the condenser. The relay is across the passage.')],
  lab:[
   mark('core','Condenser rings',[3.638,-9.555,1.918],[7.034,-9.56,2.533],54,[4.321,-9.751,1.647],[7,-9.5,2.535],72,'The brass cage holds three tilted rings around a luminous core. The feed lines run back to the bulkhead.'),
   mark('bank','Frequency bank',[3.228,-9.863,2.159],[5.567,-12.371,2.236],64,[3.756,-8.323,1.641],[5.327,-12.315,2.223],70,'Five individually numbered sample bays share a bank of controls and drawers.'),
   mark('diagnostics','Diagnostics',[3.327,-9.807,1.969],[4.696,-7.198,2.308],55,[4.884,-10.946,1.783],[4.67,-7.11,2.334],73,'The operator gets a circular scope, a bank of level meters and a separate row of tuning knobs.')
  ],
  relay:[
   mark('booth','Broadcast floor',[-2.468,-11.802,1.645],[-6.343,-9.348,1.689],66,[-2.734,-11.75,1.68],[-5.67,-9.873,1.534],69,'An angle from the edge of the booth shows the full depth of the speaking platform.'),
   mark('mic','Microphone',[-5.448,-10.97,1.852],[-6.057,-10.021,1.874],39,[-5.663,-10.998,1.612],[-6.009,-10.064,1.846],49,'A ribbed metal microphone sits in a pivoting yoke. Its cable trails across the edge of the platform.'),
   mark('patch','Patch bay',[-7.693,-9.387,1.761],[-5.751,-12.112,2.28],56,[-7.516,-9.692,1.531],[-6.021,-12.01,2.311],71,'The three patch panels feed the broadcast towers. Color-coded cables loop between individual sockets.')
  ],
  bridge:[
   mark('panorama','Bridge panorama',[4.96,-14.49,2.385],[-.133,-17.81,1.81],67,[4.917,-14.531,2.79],[.42,-16.918,1.523],65,'Five workstations follow the arc of the windows, leaving an open path around the raised chair.'),
   mark('command','Command chair',[1.334,-19.191,1.432],[-.026,-16.513,1.363],57,[.6,-19.36,1.385],[0,-16.557,1.289],62,'The chair faces the bow. Both armrests have independent controls and a hand lever.'),
   mark('pilot','Pilot’s view',[.113,-17.629,2.42],[0,-21.84,2.197],54,[.341,-17.63,2.16],[0,-21.21,2.254],62,'The forward glass looks onto the carrier’s cloud layer. Course and vector instruments sit on either side of the helm.'),
   mark('helm','Helm controls',[-.791,-19.419,1.88],[.039,-21.212,1.786],51,[-.35,-18.775,1.826],[.02,-21.2,1.742],69,'A raised heading marker sits over the flight display. Two stick controls flank the keys.')
  ]
 }
}
