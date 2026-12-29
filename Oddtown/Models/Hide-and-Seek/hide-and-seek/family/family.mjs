// Oddtown / Station Square. Pose library and performance controls on Studio's original R6 cast.
// All measurements below use the source body rig space (X actor left, Y up, Z out).
const population={
 teacher:  ['driver',.99,0xc78153,0xdb3561,0xffc5af,0x2b3161],
 mayor:    ['conductor',1.035,0xe79f65,0x16244b,0xf5efe1,0x182042],
 student:  ['student',.82,0xa76041,0xffbb29,0x008985,0x2d4c7f],
 conductor:['conductor',1,0xc47c4e,0x182d55,0xe3233f,0x172442],
 barista:  ['barista',1,0xf2ae6c,0x107770,0xffdf9e,0x492936],
 driver:   ['driver',1,0x88442d,0x207997,0xffdf9e,0x182d55],
 parent:   ['barista',1.015,0xed9c61,0xba3827,0xffb035,0x25334e],
 boy:      ['student',.73,0xf7ad72,0x009b9c,0x063f5b,0x172e55]
}
const PI=Math.PI,rad=PI/180
let serial=0
export async function family(T,k,read,R){
 if(!R)R=await import('../../egghead-review/residents/world.mjs')
 const assets=Object.fromEntries(await Promise.all(R.files.map(async f=>[f,await read('residents/'+f)])))
 const {box,orb,rod,ring,curve,cyl}=k
 const V=(...args)=>new T.Vector3(...args)
 const A=p=>p.toArray()
 const U=V(0,-1,0)
 const ink=0x151125,gold=0xffc234,cream=0xfff2cc,navy=0x182442
 function actor(id,pose='look',opt={}){
  const [source,scale,skin,sleeve,trim,trousers]=population[id]
  const unique='Story • '+id+' '+(++serial)+' '
  const art={...k,part(name,...rest){
    const group=k.part(unique+name,...rest)
    delete k.props[unique+name]
    return group
  }}
  const {root,controls:r}=R.resident(T,art,assets,{id:source,name:id,scale})
  const torso=r.torso,head=r.head, rig=torso.parent, base=root.children[0]
  const add=(parent,name,build)=>{
    const assembly=art.part(name,[0,0,0],build);parent.add(assembly);return assembly
  }
  const teacher=id==='teacher',mayor=id==='mayor',civic=teacher||mayor
  const ringing=pose==='bell',calling=pose==='megaphone'
  const other=id==='boy'||id==='parent'||civic
  const dad=id==='conductor', whistling=pose.startsWith('whistle')
  const tucked=pose.startsWith('tuck'), hiding=pose==='hide'||pose==='tuckMouth', counting=pose==='count'||pose==='tuckCount'
  const cover=hiding||counting, duck=pose==='crouch'||pose==='hide'||pose==='peek'||pose==='kneel', sprint=pose==='run'||pose==='whistleRun'
  const point=pose==='point'||pose==='pointR'
  const hand=pose==='pointR'?-1:1
  const hush=pose==='hush', mimic=pose==='mimic'
  const startled=!opt.happy&&((civic&&opt.serious)||tucked||['lookUp','worry','grabbed','hide','reach','shock','wave'].includes(pose))
  root.name='Oddtown / '+id+' / '+pose
  function solid(o,col){
   const a=o.geometry.attributes.pigment
   for(let i=0;i<a.count;i++)a.setXYZ(i,(col>>16)/255,(col>>8&255)/255,(col&255)/255)
   a.needsUpdate=true
  }
  for(const o of [...head.children]){
   if(o.name.includes(' eye.')||o.name.includes(' brow.')||o.name.endsWith(' smile')||other&&o.getObjectByName('Head kit'))head.remove(o)
  }
  if(other){
   torso.traverse(o=>{
    if(!o.isMesh)return
    if(o.name.startsWith('Head_'))solid(o,skin)
    if(o.name.startsWith('Torso_'))solid(o,sleeve)
    if(o.name.includes('Leg_MBlocky'))solid(o,trousers)
    if(o.name.includes('uniform'))o.visible=false
   })
   if(civic){
    const hair=teacher?0x62222b:0xcfd4df,shadow=teacher?0x461625:0x818aa8
    const sky=0x4abcb9
    add(head,teacher?'bun and spectacles':'silver quiff',()=>{
     orb(0,.236,-.078,.24,.178,.178,shadow,0,0,0,4)
     orb(0,.334,-.012,.246,.117,.245,hair,0,0,0,4)
     for(const s of [-1,1]){
      orb(s*.216,.151,.054,.028,.037,.024,skin,0,0,0,2)
      orb(s*.208,.249,.011,.026,.096,.084,hair,0,0,0,2)
      orb(s*.199,.23,.081,.022,.07,.034,shadow,0,[0,0,s*.18],0,2)
     }
     if(teacher){
      orb(0,.438,-.133,.122,.047,.102,sky,0,0,.055,3)
      orb(0,.528,-.163,.153,.132,.145,hair,0,0,0,4)
      for(let i=-2;i<=2;i++)orb(i*.043,.525,-.075-i*i*.011,.066,.125,.064,hair,0,[0,0,.15],0,3)
      for(const s of [-1,1]){
       orb(.19*s,.265,.091,.047,.098,.063,hair,0,[0,.04,-s*.21],0,3)
       orb(.212*s,.115,.071,.024,.025,.023,sky,0,0,.084,3)
       orb(.211*s,.134,.074,.012,.014,.01,gold,0,0,.5,2)
       ring(s*.066,.219,.216,.051,.0075,0x541932,[0,s*.233,0],0,.1)
       rod([s*.116,.22,.205],[s*.223,.225,.011],.0059,0x491827,10)
       orb(s*.116,.225,.207,.008,.008,.008,gold,0,0,.3,2)
      }
      curve([[-.016,.217,.226],[0,.226,.232],[.016,.217,.226]],.0054,0x541932,12)
      orb(-.079,.363,.179,.151,.064,.076,hair,0,[0,.17,.268],0,4)
      orb(.126,.35,.16,.107,.058,.068,hair,0,[0,.54,-.49],0,4)
      for(let i=0;i<2;i++)curve([[-.18,.325+i*.021,.187],[-.113,.346+i*.021,.241],[-.037,.38+i*.021,.247],[.025,.404+i*.012,.21]],.0038,0x873537,24,.0018)
     }else{
      for(let i=-3;i<=3;i++){
       const b=(i+3)/6
       orb(.054*i,.348+.054*b,.169-.008*i*i,.078,.07+.017*b,.104,hair,0,[0,0,-.53],0,3)
      }
      for(const s of [-1,1]){
       orb(.187*s,.315,.111,.043,.068,.068,hair,0,[0,.2*s,s*.17],0,3)
       orb(.203*s,.202,.068,.018,.051,.024,hair,0,[0,.2*s,s*.19],0,2)
       orb(s*.051,.17,.206,.058,.017,.014,0x7885a7,0,[0,s*.22,-s*.18],0,3)
      }
     }
    })
    add(torso,teacher?'cardigan and apple pin':'mayoral chain and sash',()=>{
     const Vneck=(x,y,z,dx,dy,w,c)=>box((x+dx)/2,(y+dy)/2,z,w,Math.hypot(dx-x,dy-y),.013,c,Math.atan2(x-dx,dy-y))
     const shirt=0xfff2da
     k.triangle([-.205,.353,.184],[0,.015,.184],[.205,.353,.184],shirt)
     for(const s of [-1,1]){
      Vneck(0,.015,.19,s*.207,.344,teacher?.041:.066,teacher?trim:0x334073)
      Vneck(s*.054,.238,.204,s*.127,.339,.063,0xffffff)
      if(teacher){
       box(s*.211,-.197,.185,.17,.127,.014,0xc72f58)
       box(s*.211,-.134,.196,.174,.025,.014,trim)
      }
     }
     if(teacher){
      box(0,-.155,.183,.041,.34,.015,trim)
      box(0,-.32,.19,.661,.045,.019,0xad2143)
      for(let i=0;i<3;i++)cyl(0,-.037-i*.105,.2,.019,.014,0xffe2af,20,.018,0,.21)
      for(let s of [-1,1])orb(.226+s*.018,.165,.208,.033,.041,.018,0xffb717,0,[0,0,-s*.15],.21,2)
      rod([.225,.192,.209],[.213,.226,.211],.006,0x6e4026)
      orb(.24,.219,.207,.022,.011,.011,0x1cb79f,0,.44,0,2)
      for(let j=-3;j<=3;j++)orb(.019*j,.258+.002*j*j,.207,.011,.012,.012,sky,0,0,.23,2)
     }else{
      box(0,.162,.205,.053,.208,.016,0xd42341)
      box(0,.251,.215,.067,.067,.021,0xe42d49,.785)
      for(let i=0;i<2;i++)cyl(-.061,-.16-i*.1,.193,.016,.016,gold,16,.016,0,.41)
      Vneck(.274,.318,.218,-.287,-.302,.138,gold)
      Vneck(.274,.318,.228,-.287,-.302,.112,0xbf1940)
      Vneck(.274,.318,.238,-.287,-.302,.015,0xf88870)
      for(const s of [-1,1]){
       const chain=[[s*.248,.345,.18],[s*.217,.187,.246],[s*.113,.038,.25],[0,-.022,.25]]
       curve(chain,.009,0xae6c08,30)
       const links=new T.CatmullRomCurve3(chain.map(p=>V(...p))).getPoints(9)
       for(let j=0;j<links.length-1;j++)ring(...A(links[j]),.018,.0058,gold,[.14,j%2?.88:.16,.2],0,.46,18)
      }
      cyl(0,-.087,.248,.079,.022,0xbe7817,48,.079,0,.25)
      ring(0,-.087,.263,.067,.011,gold,0,0,.37)
      cyl(0,-.087,.263,.056,.014,0x1e3985,36)
      for(let j=0;j<5;j++){
       const vertex=l=>[Math.sin(PI*l/5)*(l%2?.02:.047),-.087+Math.cos(PI*l/5)*(l%2?.02:.047),.278]
       k.triangle([0,-.087,.278],vertex(j*2+1),vertex(j*2),0xffdc36)
       k.triangle([0,-.087,.278],vertex(j*2+2),vertex(j*2+1),0xffdc36)
      }
     }
    })
   }else{
   add(head,'new hairstyle',()=>{
    const hair=id==='boy'?0x5f2e28:0x45212a
    orb(0,.237,-.074,.232,.173,.178,hair,0,0,0,3)
    for(const s of [-1,1]){
     orb(s*.207,.198,.006,.021,.101,.066,hair,0,[0,0,s*.055],0,2)
     orb(s*.216,.156,.066,.024,.039,.022,skin,0,0,0,2)
    }
    if(id==='boy'){
     const cap=0xe73636
     for(let i=-3;i<=3;i++)orb(.058*i,.31,.178-.008*i*i,.052,.05,.054,hair,0,0,0,2)
     orb(0,.326,-.008,.246,.134,.245,cap,0,0,.025,3)
     cyl(0,.314,0,.241,.045,0xb42338,48,.238,0,.03,[PI/2,0,0])
     orb(.025,.32,.201,.225,.018,.159,0xc51e35,0,[.076,0,0],.02,3)
     orb(0,.462,-.008,.024,.009,.024,cream,0,0,0,2)
     for(const s of [-1,1])curve([[0,.46,0],[s*.125,.442,.021],[s*.213,.391,.021],[s*.244,.332,.03]],.0028,0xa02137,14)
     cyl(0,.387,.211,.04,.012,cream,28,.04,0,0,[-.65,0,0])
     orb(.001,.39,.219,.021,.019,.014,0xc91c36,0,0,0,2)
    }else{
     orb(0,.328,-.004,.238,.101,.241,hair,0,0,0,3)
     for(let i=-3;i<=3;i++){
      const x=i*.059
      orb(x,.355+.026*Math.cos(i*.91),.169-.011*i*i,.086,.067,.064,hair,0,[.06,0,-.45],0,2)
     }
     for(const s of [-1,1]){
      orb(s*.188,.284,.092,.031,.061,.02,hair,0,[0,0,.27*s],0,1)
      curve([[s*.188,.277,.127],[s*.212,.259,.084],[s*.219,.206,.052]],.009,0xa17b6e,8,.005)
     }
    }
   })
   add(torso,'streetwear',()=>{
    if(id==='boy'){
     orb(0,.235,-.147,.312,.183,.135,0x006680,0,0,0,2)
     box(0,-.267,.175,.62,.059,.02,trim)
     box(0,-.103,.182,.42,.194,.02,0x007e8c)
     for(const s of [-1,1]){
      rod([s*.22,-.124,.197],[s*.147,-.019,.197],.01,cream)
      rod([s*.073,.321,.195],[s*.09,.126,.193],.008,cream)
      rod([s*.09,.126,.193],[s*.093,.101,.193],.013,0xe83736)
      box(s*.214,.17,.184,.081,.028,.015,cream)
      box(s*.214,.131,.184,.081,.022,.015,0xf9af30)
     }
    }else{
     box(0,0,.18,.182,.698,.013,cream)
     for(const s of [-1,1]){
      box(s*.105,0,.194,.031,.689,.027,navy)
      box(s*.108,.29,.213,.036,.20,.031,navy,[0,0,s*-.68])
      box(s*.23,-.17,.187,.124,.025,.021,cream,[0,0,s*-.69])
     }
     box(0,-.304,.188,.67,.072,.026,navy)
     box(0,-.304,.205,.67,.017,.007,trim)
     cyl(.22,.166,.193,.071,.025,cream,32,.071,0,.015)
     cyl(.22,.166,.208,.053,.011,navy,28,.053,0,.02)
     ring(.22,.166,.216,.029,.008,gold)
    }
   })
  }
  }
  const aimX=opt.gaze??(point?hand*.013:pose==='run'?.012:pose==='grabbed'?-.011:pose==='listen'?-.01:0)
  const yEye=dad?.227:.226
  const depth=x=>Math.sqrt(Math.max(.0001,.21133**2-x*x))
  const expression=add(head,'expression',()=>{
   const closed=pose==='laugh'||counting
   for(const side of [-1,1]){
    const x=(dad?.052:.058)*side
    const lip=(x,y,z=.004)=>[x,y,depth(x)+z]
    if(closed){
     const delta=pose==='laugh'?.011:-.006
     curve([lip(x-.02,yEye),lip(x,yEye+delta),lip(x+.02,yEye)],.005,ink,11,.005,1)
    }else{
     const look=x+aimX, height=yEye+(pose==='lookUp'?.007:0)
     const rot=[0,look*4.8,0]
     if(startled)orb(x,yEye,depth(x)+.001,.023,.027,.0065,0xfff4e6,1,[0,x*4.8,0],0,3)
     orb(look,height,depth(look)+(startled?.008:.003),startled?.013:.011,pose==='whistle'?.014:.017,.0068,ink,1,rot,0,3)
     orb(look-.003,height+.006,depth(look)+(startled?.0145:.009),.0038,.0037,.0028,0xffffff,1,rot,0,2)
    }
    const b=pose==='listen'&&side===-1?.294:pose==='laugh'?.29:whistling?.268:.279
    const angle=startled?.009:whistling?.006:0
    curve([lip(x-side*.024,b+angle),lip(x-side*.009,b+.005+angle*.6),lip(x+side*.006,b+.004-angle*.6),lip(x+side*.025,b-.003-angle)],.0056,ink,11,.0042,1)
    if(id==='boy')for(let t=0;t<3;t++){
     const u=side*(.081+.014*t)
     orb(u,.173+(t%2)*.012,depth(u)+.002,.004,.004,.003,0xaf593b)
    }
   }
   const m=dad?.126:.143
   if(whistling||calling||pose==='mimic'||pose==='worry'||pose==='lookUp'||pose==='listen'){
    orb(0,m,.213,.019,.017,.005,ink,1,0,0,2)
   }else if(['laugh','wave','shock'].includes(pose)){
    orb(0,m,.211,.05,.032,.009,ink,1,0,0,3)
    orb(0,m-.015,.218,.025,.011,.003,0xe96470,1,0,0,2)
    if(pose==='laugh')orb(0,m+.011,.218,.037,.01,.003,cream,1,0,0,2)
   }else{
    const happy=opt.happy||['point','pointR','look','count','hush','smile','laugh','peek','bell'].includes(pose)&&!opt.serious
    const bend=happy?.014:-.013
    const path=[-.042,-.025,0,.025,.042].map(x=>[x,m+bend*(2*(x/.042)**2-1)*.7,depth(x)+.005])
    curve(path,.0059,ink,14,.0059,1)
    for(const p of [path[0],path[4]])orb(...p,.006,.006,.006,ink,1)
   }
  })
  // Segmented features for the performance pass. Leave the still expression
  // intact for shot setup and for the original, approved storyboard.
  const cast=root.castRig={base,rig,torso,head,expression,opt,arms:[],legs:[],eyes:[],mouths:{},
   sprint,tucked,duck,mimic,whistling,hush,cover,hiding,counting,calling,ringing,point,hand,aimX,yEye,startled}
  const face=cast.face=new T.Group()
  face.name='Facial controls';face.visible=false;head.add(face)
  for(const s of [-1,1]){
   const x=s*(dad?.052:.058),name=s>0?'L':'R'
   const orbit=add(face,'sclera '+name,()=>orb(0,0,0,.023,.027,.0065,0xfff4e6,1,0,0,3))
   orbit.position.set(x,yEye,depth(x)+.001);orbit.rotation.y=x*4.8
   const eye=add(face,'eye and catchlight '+name,()=>{
    orb(0,0,0,.011,.017,.0068,ink,1,0,0,3)
    orb(-.003,.006,.0062,.0038,.0037,.0028,0xffffff,1,0,0,2)
   })
   eye.position.set(x,yEye,depth(x)+.003)
   const shut=add(face,'eyelid '+name,()=>curve([[-.021,0,0],[0,-.006,.001],[.021,0,0]],.005,ink,11,.005,1))
   shut.position.set(x,yEye,depth(x)+.005);shut.rotation.y=x*4.8
   const brow=add(face,'brow '+name,()=>curve([[-s*.024,0,0],[-s*.009,.005,.001],[s*.006,.004,.001],[s*.025,-.003,0]],.0056,ink,11,.0042,1))
   brow.position.set(x,.279,depth(x)+.005)
   brow.rotation.set(0,x*4.8,0,'YXZ')
   if(id==='boy')add(face,'freckles '+name,()=>{
    for(let j=0;j<3;j++){
     const u=s*(.081+.014*j)
     orb(u,.173+(j%2)*.012,depth(u)+.002,.004,.004,.003,0xaf593b)
    }
   })
   cast.eyes.push({s,x,eye,orbit,shut,brow})
  }
  cast.lipY=dad?.126:.143
  for(const name of ['smile','frown','round','open','laugh']){
   const lips=cast.mouths[name]=add(face,'mouth '+name,()=>{
    if(name==='smile'||name==='frown'){
     const bend=name==='smile'?.014:-.013
     const path=[-.042,-.025,0,.025,.042].map(x=>[x,bend*(2*(x/.042)**2-1)*.7,depth(x)+.005])
     curve(path,.0059,ink,14,.0059,1)
     for(const p of [path[0],path[4]])orb(...p,.006,.006,.006,ink,1)
    }else if(name==='round')orb(0,0,.213,.019,.017,.005,ink,1,0,0,3)
    else{
     orb(0,0,.211,.05,.032,.009,ink,1,0,0,3)
     orb(0,-.015,.218,.025,.011,.003,0xe96470,1,0,0,2)
     if(name==='laugh')orb(0,.011,.218,.037,.01,.003,cream,1,0,0,2)
    }
   })
   lips.position.y=cast.lipY
  }
  // Keep the shoe geometry intact, and hinge the source lower leg at a true knee.
  const lean=opt.lean??(tucked?-48:sprint?15:pose==='grabbed'?-6:duck?23:pose==='hush'?9:pose==='wave'?-5:point?4:0)
  const yaw=opt.yaw??(calling?19:ringing?6:point?hand*26:sprint?-10:pose==='listen'?-19:pose==='worry'?16:pose==='grabbed'?-27:0)
  const pitch=opt.pitch??(calling?-4:ringing?-5:tucked?6:pose==='lookUp'?-27:pose==='grabbed'?12:pose==='whistle'?-6:pose==='laugh'?-10:pose==='hush'?10:duck?-11:0)
  const roll=opt.roll??(ringing?6:pose==='listen'?-10:pose==='laugh'?7:pose==='worry'?-6:0)
  head.rotation.set((pitch-lean)*rad,yaw*rad,roll*rad,'YXZ')
  torso.rotation.x=lean*rad
  torso.position.z=Math.sin(lean*rad)*.353
  torso.position.y=.706+Math.cos(lean*rad)*.353
  const marks={}
  for(const s of [-1,1]){
   const side=s>0?'L':'R',leg=r['thigh.'+side]
   const hip=V(s*.177,.706,0)
   const a=tucked?122:duck?(pose==='kneel'?s>0?78:5:pose==='peek'?62:66):sprint?s>0?50:-31:pose==='grabbed'?s>0?20:6:0
   const b=tucked?7:duck?(pose==='kneel'?s>0?0:-95:pose==='peek'?-30:-45):sprint?s>0?16:-84:pose==='grabbed'?s>0?2:-44:0
   const knee=hip.clone().add(V(0,-.347*Math.cos(a*rad),.347*Math.sin(a*rad)))
   if(!tucked&&!duck&&!sprint&&pose!=='grabbed'&&pose!=='wave'&&!((calling||ringing)&&opt.serious)){
    rig.add(leg)
    leg.position.set(s*.35285,.706,0)
    continue
   }
   const middle=hip.clone().lerp(knee,.5)
   const thigh=add(rig,'thigh '+side,()=>{
    box(...A(middle),.351,.353,.351,trousers,[-a*rad,0,0])
    rod([knee.x-.174,knee.y,knee.z],[knee.x+.174,knee.y,knee.z],.172,trousers,20)
   })
   rig.add(leg)
   const planted=tucked||(duck&&pose!=='kneel')
   const length=planted?.244:.359
   leg.children[0].scale.y=length/.706
   leg.position.copy(knee);leg.position.x=s*.353
   leg.rotation.x=-b*rad
   if(planted){
    const pivot=V(knee.x,knee.y-.245*Math.cos(b*rad),knee.z+.245*Math.sin(b*rad))
    add(rig,'ankle '+side,()=>rod([pivot.x-.174,pivot.y,pivot.z],[pivot.x+.174,pivot.y,pivot.z],.105,trousers,20))
    for(const shoe of leg.children.slice(1)){
     rig.add(shoe);shoe.position.set(s*.353,pivot.y+.58,pivot.z)
    }
    if(tucked)add(rig,'seat '+side,()=>rod([hip.x-.175,hip.y,hip.z],[hip.x+.175,hip.y,hip.z],.188,trousers,20))
   }else{
    // Keep a real ankle under the shin so heel strike, foot roll and toe-off
    // are independent of the knee angle. All offsets use source rig units.
    const foot=new T.Group();foot.name='foot.'+side
    leg.add(foot);foot.position.y=-.245
    for(const shoe of leg.children.slice(1,-1)){
     foot.add(shoe);shoe.position.y=.347+.245
    }
    const mesh=foot.children[0].children[0]
    mesh.geometry.computeBoundingBox()
    cast.legs.push({s,hip,thigh,leg,foot,a:a*rad,sole:-mesh.geometry.boundingBox.min.y-.592})
   }
  }
  // Whistle and woven cord. Resolve the mouth socket in torso space with the actual head rotation.
  const mouth=V(0,dad?.126:.143,.21).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
  let wh=mouth.clone().add(V(0,-.013,.138))
  if(dad){
   if(!whistling)wh=V(-.034,-.114,.295)
   const plate=0xeeb027,rim=0xffe591
   const whistle=add(torso,'brass signal whistle',()=>{
    box(0,.011,-.085,.068,.038,.11,plate,0,0,.62)
    box(0,.021,-.132,.08,.032,.027,rim,0,0,.42)
    rod([-.047,0,0],[.047,0,0],.061,plate,32,.061,0,.78)
    for(let s of [-1,1]){
     rod([s*.047,0,0],[s*.053,0,0],.05,0xc97617,28,.05,0,.5)
     ring(s*.054,0,0,.046,.0056,rim,[0,PI/2,0],0,.64)
     rod([s*.053,0,0],[s*.056,0,0],.03,plate,24,.03,0,.46)
     rod([s*.056,0,0],[s*.06,0,0],.009,rim,16,.009,0,.25)
    }
    box(0,.053,-.03,.057,.008,.025,ink,[.49,0,0])
    ring(0,-.032,.064,.019,.0054,rim,[0,PI/2,0])
   })
   whistle.position.copy(wh)
   whistle.rotation.x=whistling?.115:PI/2
   const ringpoint=V(0,-.032,.071).applyQuaternion(whistle.quaternion).add(wh)
   const braid=add(torso,'whistle braid',()=>{
    for(let s of [-1,1]){
     const path=[[s*.136,.35,.124],[s*.141,.299,.214],[s*.105,.139,.235],...(whistling?[[s*.029,.046,.315],[s*.012,.208,.429]]:[[s*.042,-.112,.244]]),A(ringpoint)]
     curve(path,.009,0x542335,28,.009)
     curve(path.map(([x,y,z])=>[x+s*.002,y,z+.007]),.004,0xee4545,28,.004)
    }
   })
   Object.assign(cast,{whistle,braid,ringpoint})
   marks.whistle=wh
  }
  // Revolved shells have a rolled rim, a recessed throat and a visible inside.
  function lathe(profile,inner,n=48){
   const at=([r,z],i)=>[Math.cos(i*2*PI/n)*r,Math.sin(i*2*PI/n)*r,z]
   for(let j=0;j<profile.length-1;j++){
    const a=profile[j],b=profile[j+1]
    for(let i=0;i<n;i++)k.quad(at(a,i),at(a,i+1),at(b,i+1),at(b,i),a[2]??inner)
   }
  }
  const bellGrip=V(-.674,.534,.376),hornGrip=mouth.clone().add(V(0,-.182,.168).applyQuaternion(head.quaternion))
  let hold
  if(ringing){
   hold=add(torso,'handbell',()=>{
    const amber=0xe88a0b,shiny=0xffcd38,cedar=0x833026
    cyl(0,0,-.004,.033,.307,cedar,28,.036)
    orb(0,0,-.145,.051,.051,.059,cedar,0,0,.22,3)
    ring(0,0,-.108,.039,.008,gold)
    cyl(0,0,.133,.051,.053,amber,32,.058)
    lathe([[.001,.135,shiny],[.067,.144,gold],[.106,.176,gold],[.127,.217,gold],[.135,.274,gold],[.153,.329,gold],[.193,.374,amber],[.192,.394,shiny],[.164,.391,amber],[.132,.339,0x965219],[.105,.249,0x884511],[.073,.204,0x79360a],[.001,.195]],amber)
    for(const [z,r,t] of [[.156,.077,.009],[.232,.131,.008],[.259,.135,.006],[.381,.192,.013]])ring(0,0,z,r,t,0xffdf6b,0,0,.52)
    rod([0,0,.18],[.071,.01,.398],.013,0x904617,18)
    orb(.071,.01,.398,.051,.051,.055,0xbb690f,0,0,.26,3)
   })
   hold.position.copy(bellGrip);hold.quaternion.setFromUnitVectors(V(0,0,1),V(-.49,-.75,.44).normalize())
   marks.bell=V(0,0,.3).applyQuaternion(hold.quaternion).add(hold.position)
  }else if(calling){
   hold=add(torso,'megaphone',()=>{
    const pop=0xe3273b,ox=0x97132d,snow=0xfff8ed
    box(0,-.162,.167,.086,.257,.086,ink)
    box(0,-.114,.119,.072,.078,.039,pop)
    cyl(0,0,.042,.056,.082,ink,40,.078)
    cyl(0,0,.107,.093,.067,snow,40,.103)
    cyl(0,0,.177,.106,.094,pop,40,.113)
    for(let s of [-1,1]){
     for(let i=0;i<3;i++)box(s*.108,0,.149+i*.022,.008,.056,.011,ox)
     orb(s*.107,.034,.19,.008,.011,.011,cream,0,0,0,2)
    }
    lathe([[.107,.222,snow],[.115,.271,snow],[.154,.372,snow],[.223,.513,0xdbdcec],[.242,.548,pop],[.237,.575,pop],[.209,.568,0xb0b8cc],[.138,.38,0x7b8aa8],[.103,.297,0x5e6579],[.001,.257]],0x5e6579)
    ring(0,0,.224,.113,.012,ox)
    ring(0,0,.517,.223,.018,pop)
    ring(0,0,.559,.24,.021,pop)
    cyl(0,0,.322,.093,.125,ink,40,.061)
    cyl(0,0,.416,.061,.072,pop,40,.042)
    cyl(0,0,.45,.034,.013,ox,32)
   })
   hold.position.copy(mouth);hold.quaternion.copy(head.quaternion)
   marks.horn=V(0,0,.56).applyQuaternion(hold.quaternion).add(hold.position)
  }
  // Shoulder, elbow and wrist form a two-bone chain, preserving the rectangular R6 profile.
  for(const s of [-1,1]){
   const side=s>0?'L':'R',arm=r['upper_arm.'+side]
   const x=Math.abs(arm.position.x)
   const sh=V(s*(x+.174),.1764,0)
   let target=V(s*(x+.21),-.287,.061),pole=V(s*.12,-.9,-.25)
   let reduce=false, digit=false, finger=V(0,1,0)
   const gripping=ringing&&s<0||calling&&s>0
   if(gripping){
    target=(ringing?bellGrip:hornGrip).clone()
    pole=ringing?V(-.77,-.8,.39):V(.59,-1,.2)
    reduce=true
   }else if(ringing){target=V(.526,-.231,.19);pole=V(1,-.33,-.13)}
   else if(calling){target=V(-.698,-.172,.308);pole=V(-1,-.55,-.1)}
   else if(pose==='grabbed'&&id!=='parent'){target=V(s*.165,-.375,-.087);pole=V(.63*s,-.81,.03);reduce=true}
   else if(pose==='grabbed'){target=V(s*.994,.264,.06);pole=V(0,-.45,-.2)}
   else if(point&&s===hand){target=V(s*(x+.596),.207,.265);pole=V(0,-1,0);finger=V(s*.91,.05,.42);digit=true}
   else if(hush&&s===-1){
    target=mouth.clone().add(V(-.057,-.167,.102).applyQuaternion(head.quaternion))
    pole=V(-.47,-1,.65);reduce=true
   }else if(mimic&&s===-1){
    target=mouth.clone().add(V(-.054,-.107,.111).applyQuaternion(head.quaternion))
    pole=V(-.47,-1,.72);reduce=true
   }
   else if(whistling&&s===-1){target=wh.clone().add(V(-.112,-.112,.009));pole=V(-.35,-1,.38);reduce=true}
   else if(cover){
    target=mouth.clone().add(V(s*.096,hiding?-.037:.12,.108).applyQuaternion(head.quaternion))
    pole=tucked?V(-s*.56,-1,.1):V(s*.77,-1,.6);reduce=true
   }else if(tucked){target=V(s*.34,-.402,.425);pole=V(s*.27,-1,-.24);reduce=true}
   else if(duck){target=V(s*(x+.038),-.213,.36);pole=V(s*.47,-1,0)}
   else if(pose==='listen'&&s===-1){target=V(-.38,.555,.098);pole=V(-1,.13,0);reduce=true}
   else if(pose==='wave'){target=V(s*(x+.49),.618,.064);pole=V(s*.9,-.9,.1)}
   else if(pose==='worry'){target=V(s*.176,.124,.331);pole=V(s*.6,-1,.21);reduce=true}
   else if(pose==='reach'){target=V(s*.373,.152,.545);pole=V(s*.49,-1,.1)}
   else if(pose==='laugh'){target=V(s*(x+.372),-.074,.283);pole=V(s*.7,-1,-.45)}
   else if(sprint){target=s===-1?V(-.364,.173,.468):V(.61,-.163,-.344);pole=V(s*.24,-.92,-.55)}
   const axis=target.clone().sub(sh),length=axis.length()
   axis.normalize()
   const half=Math.max(.239,length*.5+.0001),d=Math.sqrt(Math.max(0,half*half-length*length/4))
   const bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   const elbow=sh.clone().lerp(target,.5).addScaledVector(bend,d)
   const upper=elbow.clone().sub(sh).normalize(),fore=target.clone().sub(elbow).normalize()
   const small=s===-1&&(whistling||hush||mimic)
   const width=small?.212:reduce?.228:.331
   const cap=reduce?.134:.168
   arm.visible=false
   const q=v=>new T.Quaternion().setFromUnitVectors(U,v)
   const block=(a,b,size,col,depth=size)=>{
    const direction=b.clone().sub(a)
    const center=a.clone().lerp(b,.5)
    box(...A(center),size,direction.length(),depth,col,q(direction.normalize()))
   }
   const follow=(p,axis,a)=>p.clone().addScaledVector(axis,a)
   const top=add(torso,'upper arm '+side,()=>{
    const us=reduce?.288:.353
    block(follow(sh,upper,-us*.47),follow(elbow,upper,.054),us,sleeve)
    orb(...A(elbow),us*.494,us*.494,us*.494,sleeve,0,0,0,2)
   })
   const low=add(torso,'forearm '+side,()=>{
    block(follow(elbow,fore,-.069),follow(target,fore,-cap*.34),width,sleeve)
    block(follow(target,fore,-cap*.69),follow(target,fore,-cap*.35),width+.012,trim)
    if(pose==='grabbed'){
     // A folded shirt cuff. Two ridges, piping and a brass snap protrude
     // beyond the closing fingers at the end of the uniform sleeve.
     block(follow(target,fore,-.21),follow(target,fore,-.052),width+.028,sleeve)
     for(const h of [-.19,-.089]){
       block(follow(target,fore,h-.016),follow(target,fore,h+.012),width+.036,trim)
     }
     block(follow(target,fore,-.156),follow(target,fore,-.115),width+.045,k.tint(sleeve,.84))
     const stud=follow(target,fore,-.129).add(V(0,0,.191))
     orb(...A(stud),.021,.021,.011,cream,0,0,0,2)
    }
    if(dad||other){
     block(follow(target,fore,-cap*.891),follow(target,fore,-cap*.763),width+.007,trim)
    }
   })
   const palm=add(torso,'hand '+side,()=>{
    if(gripping){
     const q=hold.quaternion,at=(x,y,z)=>A(target.clone().add(V(x,y,z).applyQuaternion(q)))
     box(...at(.032*s,0,0),.13,.147,.144,skin,q)
     for(let j=0;j<3;j++){
      const t=(j-1)*.046
      const u=ringing?at(-.016*s,.038,t):at(-.016*s,t,.036)
      box(...u,.134,ringing?.079:.044,ringing?.044:.079,skin,q)
     }
     orb(...(ringing?at(-.018,-.031,-.031):at(-.04,.044,-.043)),.062,.037,.048,skin,0,q,0,2)
    }else if(cover){
     box(...A(target),.185,.125,.144,skin,head.quaternion)
     for(let i=0;i<3;i++){
      const at=target.clone().add(V(-s*.03,.04-i*.044,.053).applyQuaternion(head.quaternion))
      box(...A(at),.114,.041,.053,skin,head.quaternion)
     }
    }else if(small){
     const w=whistling, q=w?new T.Quaternion():head.quaternion
     const frame=(x,y,z)=>target.clone().add(V(x,y,z).applyQuaternion(q))
     const skin2=k.tint(skin,.88)
     box(...A(target),.157,.14,.139,skin,q)
     if(hush){
      const fingerLow=frame(.052,.04,-.055),fingerHigh=frame(.052,.197,-.055)
      rod(A(fingerLow),A(fingerHigh),.03,skin,14,.029)
      orb(...A(fingerHigh),.029,.029,.029,skin,0,0,0,2)
      for(let i=0;i<3;i++){
       const ctr=frame(.068,.044-i*.046,.032)
       box(...A(ctr),.084,.043,.09,skin,q)
       if(i!==2)box(...A(frame(.069,.022-i*.046,.038)),.074,.005,.085,skin2,q)
      }
      orb(...A(frame(-.051,.071,.031)),.032,.047,.04,skin,0,q,0,2)
     }else{
      const low=frame(.045,.022,-.009),high=frame(.062,w?.098:.12,-.024)
      rod(A(low),A(high),.035,skin,15,.031)
      orb(...A(high),.031,.031,.031,skin,0,0,0,2)
      orb(...A(frame(.052,.012,.048)),.042,.067,.031,skin,0,q,0,2)
      if(w){
       const p=frame(.024,.005,-.046)
       box(...A(p),.14,.099,.095,skin)
       orb(...A(frame(.114,.049,-.052)),.035,.041,.028,skin,0,q,0,2)
      }
     }
    }else{
     block(follow(target,fore,-cap*.36),follow(target,fore,cap*.68),width*.966,skin)
     if(digit){
      const end=target.clone().addScaledVector(finger,.193)
      rod(A(target),A(end),.037,skin,12,.033)
      orb(...A(end),.033,.031,.033,skin,0,0,0,2)
     }
    }
    if(id==='driver'&&s>0){
     block(follow(target,fore,-.15),follow(target,fore,-.097),width+.018,0x252633)
     const p=target.clone().addScaledVector(fore,-.122).add(V(0,0,.18))
     cyl(...A(p),.05,.018,0xbfd6e1,24)
     cyl(...A(p.add(V(0,0,.012))),.039,.008,0xa0fcf4,20)
    }
   })
   // Keep the baked block geometry in bind space. An inverse child transform
   // allows us to stretch only the long axis as each elbow solves.
   for(const [link,origin,axis] of [[top,sh,upper],[low,elbow,fore]]){
    link.position.copy(origin);link.quaternion.copy(q(axis))
    const mesh=link.children[0]
    mesh.quaternion.copy(link.quaternion).invert()
    mesh.position.copy(origin).negate().applyQuaternion(mesh.quaternion)
   }
   cast.arms.push({s,side,sh,target,pole:bend,upper,fore,elbow,top,low,palm,gripping,small,digit})
   marks[side]=target
  }
  Object.assign(cast,{hold,mouth})
  base.position.z=0
  root.updateMatrixWorld(true)
  const soles=new T.Box3()
  for(const control of ['thigh.R','thigh.L'])soles.union(new T.Box3().setFromObject(r[control],true))
  if(tucked||duck)rig.traverseVisible(o=>{if(o.isMesh)soles.union(new T.Box3().setFromObject(o,true))})
  base.position.z-=soles.min.z
  root.updateMatrixWorld(true)
  const calc=(o,v)=>o.localToWorld(v.clone()).toArray()
  root.userData.eyes=calc(head,V(0,yEye,.21))
  root.userData.hands={L:calc(torso,marks.L),R:calc(torso,marks.R)}
  if(marks.bell)root.userData.bell=calc(torso,marks.bell)
  if(marks.horn)root.userData.horn=calc(torso,marks.horn)
  if(marks.whistle)root.userData.whistle=calc(torso,marks.whistle)
  root.userData.mouth=calc(torso,mouth)
  root.userData.id=id;root.userData.pose=pose
  return root
 }
 return actor
}
