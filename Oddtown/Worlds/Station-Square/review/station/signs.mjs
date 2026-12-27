// The outlines are independent geometry. No image maps are used on the signs.
import {signs} from './signs-data.mjs'
const {PI,sin,cos}=Math
const ivory=0xfff2cd, night=0x142538, brass=0xe8af52, coal=0x182237
const traceCache=new Map()
function trace(T,name,emblem){
 const key=name+emblem
 if(traceCache.has(key))return traceCache.get(key)
 const a=signs[name],paths=[]
 let left=a.w,right=0,bottom=a.h,top=0
 for(const [id,items] of a.layers){
  for(const loops of items){
   const rings=loops.map(flat=>{
    const points=[]
    for(let i=0;i<flat.length;i+=2)points.push(new T.Vector2(flat[i],flat[i+1]))
    return points
   })
   if(emblem){
    const xx=rings[0].map(p=>p.x),x0=Math.min(...xx),x1=Math.max(...xx)
    const clip=name==='Westsail'?665:name==='ZipPost'?852:a.crop+30;if(x1>clip||x0>clip-6)continue
   }
   const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
   const points=rings.flat()
   for(const p of points){
      left=Math.min(left,p.x);right=Math.max(right,p.x)
      bottom=Math.min(bottom,p.y);top=Math.max(top,p.y)
   }
   paths.push({id,rings,faces,points})
  }
 }
 const result={paths,left,right,top,bottom}
 traceCache.set(key,result)
 return result
}
export function wordmark(k,name,x,y,z,W,H,emblem=false,depth=1){
 const a=signs[name],{paths,left,right,top,bottom}=trace(k.T,name,emblem)
 if(!paths.length)throw Error('Missing traced shape '+name)
 const dx=W/(right-left),dz=H/(top-bottom),cx=(left+right)/2,cz=(top+bottom)/2
 const base=.082*depth,step=.008*depth
 for(let {id,rings,faces,points} of paths){
   const front=y-base-(id?(.031*depth+id*step):0)
   const back=id?y-base+.004*depth:y
   const paint=a.ink[Math.max(0,id-1)]
   const side=k.tint(paint,id?.68:.74)
   const v=(p,b)=>[x+(p.x-cx)*dx,b,z+(p.y-cz)*dz]
   let f=points.map(p=>v(p,front)),b=points.map(p=>v(p,back))
   for(let [i,j,l] of faces){
     k.triangle(f[i],f[j],f[l],paint,1)
     k.triangle(b[l],b[j],b[i],side)
   }
   let offset=0
   for(let ring of rings){
    let neg=k.T.ShapeUtils.isClockWise(ring)===(offset===0)
    for(let i=0;i<ring.length;i++){
      let p=i+offset,q=(i+1)%ring.length+offset
      if(neg)[p,q]=[q,p]
      k.quad(f[p],b[p],b[q],f[q],side)
    }
    offset+=ring.length
   }
 }
}

// The storefront count includes branches at the train platforms. Distances are metres.
export const stores={
 1:'Paper Moon',2:'Coda',3:'Skipper',4:'ZipPost',5:'Vista',10:'Limón',11:'Strider',12:'Tivoli',18:'Belle',19:'Summit',20:'Orion',
 21:'Metroline',22:'Westsail',24:'Mariner',25:'Lucky',26:'Northstar',27:'Mori',28:'Arcadia',37:'Pulse',38:'Bluefin',
 41:'Folio',42:'Poppy',43:'Coast Mail',44:'Sunbird',45:'Rosebud',46:'Tempo',47:'Jubilee'
}
const mounts={
 // Wall enamel, trim metal, proportion of fascia, height, projecting trim, blade
 1:[0x173b33,0xf1b74e,.67,.852,'rails','moon'],
 2:[0x2a2436,0xff705a,.65,.879,'lines','record'],
 3:[0x652c22,0xf0ab52,.79,1.055,'planks'],
 4:[0xffedc8,0x1e4a88,.746,.692,'mail','post'],
 5:[0x123958,0x46e5ee,.724,.913,'lines'],
 10:[0x20482f,0xffbd29,.72,.918,'planks','lemon'],
 11:[0xfff1cd,0x255bc7,.778,.796,'sport'],
 12:[0x4f1029,0xffc449,.791,.733,'marquee','cinema'],
 18:[0x622438,0xe5b395,.711,.883,'rails','flower'],
 19:[0x1f303b,0x7bdbc1,.835,.836,'slate'],
 20:[0x262369,0xe5a052,.74,.877,'sport','star'],
 21:[0xfffadb,0xd82229,.821,.539,'mail'],
 22:[0xe8ddd3,0x913229,.696,.813,'planks','sail'],
 24:[0x142033,brass,.85,.91,'rails'],
 25:[0x752c30,0xf6c08b,.926,1.017,'lines','diner'],
 26:[0x314a3b,0xabecff,.871,.783,'slate'],
 27:[0x2c4b37,0xa87455,.66,.941,'planks'],
 28:[0xffefce,0x983138,.63,1.31,'crown'],
 37:[0x311849,0x16ebfe,.778,.986,'arcade','volt'],
 38:[0xdbeeda,0x1a6078,.805,.766,'lines'],
 41:[0xffedd4,0x14304c,.54,.688,'rails'],
 42:[0x97273d,0xffba57,.598,.759,'lines'],
 43:[0xffedbf,0x275590,.622,.633,'mail'],
 44:[0xffe0b2,0x742068,.602,.738,'sport'],
 45:[0x163d38,brass,.537,.738,'planks'],
 46:[0x152c46,0xffbe29,.563,.785,'slate'],
 47:[0x2a112e,0xff6193,.597,.734,'marquee']
}
export function shop(k,idx,w,plaza=false){
 const {part,box,face,rod,hoop,orb,arc,quad,tint}=k
 const name=stores[idx], [base,metal,ratio,h,style,blade]=mounts[idx]
 const W=w-(plaza?.525:.224),z=plaza?3.086:2.596,L=W*.5
 const y=style==='marquee'&&!plaza?-.822:plaza?-.413:-.398
 part('Shop sign · '+name,[0,0,z],()=>{
   const bH=plaza?.726:.741
   box(0,(y-.093)/2,0,W,-y-.092,bH,base)
   if(style==='planks'&&idx!==22){
    for(let j=0;j<6;j++)box(0,y-.022,(j-2.5)*.116,W-.03,.051,.108,tint(base,j%2?1.18:.897),0,2)
    for(let s of [-1,1])for(let a of [-1,1])face(s*(L-.087),y-.057,.269*a,.031,.05,metal,10)
   }
   if(style==='lines'||style==='arcade'||style==='sport'){
    for(let s of [-1,1])for(let j=-1;j<=1;j++){
     let x=L*.89+.098*Math.abs(j),l=.093*W+.066*(1-Math.abs(j))
     if(style==='sport')box(s*(L-.31)-j*.131,y-.036,0,.092,.084,.566,metal,[0,.368,0],1)
     else box(s*x,y-.035,j*.132,l,.084,.044,j?metal:ivory,0,1)
    }
   }
   if(style==='rails'||style==='crown'||style==='lines'||style==='arcade'){
    for(let s of [-1,1]){
     box(0,y-.017,s*.352,W+.042,.107,.047,metal,0,style==='arcade'?1:0,.49)
     if(style==='rails')for(let t of [-1,1]){
       face(s*L*.866,y-.034,.239*t,.039,.07,metal,12,0,.61)
       box(s*(L-.086),y-.01,0,.045,.046,.621,metal)
     }
    }
   }
   if(style==='mail'){
    for(let j=0;j<Math.floor(W/.276)-1;j++){
     const x=(j-(Math.floor(W/.276)-2)*.5)*.276
     box(x,y-.025,-.299,.181,.04,.062,j%2?0xb31528:0x183e87,[0,.46,0],1)
    }
   }
   if(style==='slate'){
    for(let i=0;i<14;i++)box((i-6.5)*W/14,y-.017,0,W/14-.013,.035,bH-.049,tint(base,i%2?1.244:.957))
    box(0,y-.014,-.344,W,.038,.039,metal,0,1)
   }
   if(style==='marquee'){
    for(let s of [-1,1]){
      box(0,y-.061,.409*s,W+.116,.253,.117,metal,0,0,.4)
      box(0,y-.184,.409*s,W+.104,.036,.098,0x842327)
      for(let i=0;i<27;i++){
       face((i-13)*W/27,y-.218,.408*s,.03,.042,i%2?0xffdb5e:0xfff4ce,9,1)
      }
      for(let i=0;i<4;i++)face((L-.163)*s,y-.048,(i-1.5)*.141,.035,.094,0xffa918,10,1)
    }
   }
   if(style==='crown'){
    box(0,-.326,.012,6.601,.476,1.505,base)
    for(let s of [-1,1]){
     box(0,-.604,s*.744,6.65,.164,.089,metal)
     for(let j=0;j<4;j++)box(s*(3.41+j*.289),-.431,0,.194,.123,1.392-.298*j,metal)
    }
   }
   const lighting=[4,11,21,22,28,38,41,43,44].includes(idx)
   if(lighting)box(0,y-.006,0,W-.052,.015,bH-.036,base,0,1)
   wordmark(k,name,0,style==='crown'?-.571:y-(style==='marquee'?.104:.052),0,ratio*W,h)
   if(idx===1||idx===3||idx===27||idx===45){
    for(let s of [-1,1]){
      let x=s*L*.64
      rod([x,-.05,.515],[x,y-.186,.658],.024,coal,9)
      rod([x,y-.186,.658],[x,y-.341,.57],.024,coal,9)
      k.cyl(x,y-.341,.541,.153,.12,base,18,.071,0,.34)
      k.cyl(x,y-.341,.471,.138,.023,0xffeb90,15,.139,1)
    }
   }
 })
 if(!blade)return
 const q={record:[.369,4.16,.54],moon:[.374,4.08,.582],lemon:[-.367,3.97,.507],post:[-.359,4.14,.469],flower:[.365,4.58,.53],star:[-.345,4.13,.51],sail:[-.362,4.22,.58],diner:[.342,4.41,.48],cinema:[.356,4.79,.56],volt:[-.355,4.266,.592]}[blade]
 const [m,up,r]=q,dy=-r-.459
 part('Projecting sign · '+name,[w*m,0,up],()=>{
   const tall=['volt','cinema','flower'].includes(blade)
   const H=tall?1.76*r:r,body=blade==='cinema'?0x700e30:blade==='sail'||blade==='post'?0xfcede1:base
   for(let s of [-1,1]){
    box(0,-.119,s*H*.824,.156,.31,.323,coal)
    box(0,dy*.598,s*H*.824,.081,-dy*1.163,.078,metal)
   }
   if(tall){
    box(0,dy,0,.186,2*r,H*2,body)
    for(let s of [-1,1])box(0,dy+s*r,0,.209,.071,H*2+.04,metal,0,1)
    for(let s of [-1,1])for(let i=0;i<6;i++)k.rod([-.12,dy+(i-2.5)*r*.314,s*H*.899],[.12,dy+(i-2.5)*r*.314,s*H*.899],.034,brass,9,.034,1)
   }else {
    rod([-.106,dy,0],[.106,dy,0],r,body,40)
   }
   for(let s of [-1,1])part('Badge · '+name+' '+s,[.102*s,dy,0],()=>{
      if(!tall)hoop(0,-.016,0,.944*r,.03,metal,0,.44,40)
      if(blade==='moon'){
        face(-.081,-.027,.1,.259,.057,0xffc14b,40,1)
        face(.026,-.064,.204,.242,.033,base,36,1)
        for(let i of [-1,1]){
          box(.16*i,-.083,-.251,.31,.051,.157,ivory,[0,i*.182,0],1)
          box(.163*i,-.107,-.342,.339,.034,.035,brass,[0,i*.182,0])
        }
      }else if(blade==='record'){
        face(0,-.029,0,r*.87,.038,0x15172b,44)
        for(let j=0;j<4;j++)arc([0,-.062,0],(.52+j*.081)*r,.315,1.793,13,.008,ivory,1)
        face(0,-.071,0,r*.408,.047,0xef5226,32,1)
        face(0,-.097,0,.049,.027,ivory,16,1)
      }else if(blade==='volt'){
        const points=[[.04,.86],[.456,.86],[.028,.185],[.457,.185],[-.398,-.887],[-.127,-.089],[-.467,-.089]]
        const outline=points.map(([x,z])=>new k.T.Vector2(x,z))
        for(let [i,j,l]of k.T.ShapeUtils.triangulateShape(outline,[]))k.triangle(...[i,j,l].map(u=>[points[u][0],-.046,points[u][1]]),0xffef01,1)
        for(let i=0;i<7;i++)k.quad(...[i,(i+1)%7].flatMap((a,b)=>b?[0,-.046].map(y=>[points[a][0],y,points[a][1]]):[-.046,0].map(y=>[points[a][0],y,points[a][1]])),0x18d2da,1)
      }else if(blade==='flower'){
        const pink=0xf6c5b9
        for(let t of [-1,1])orb(.17*t,-.041,.336,.128,.047,.32,pink,1,[0,t*.41,0])
        orb(0,-.059,.381,.142,.046,.305,0xf68286,1)
        for(let t of [-1,1])orb(.168*t,-.043,-.243,.093,.044,.324,pink,1,[0,t*.591,0])
        box(0,-.037,-.234,.044,.037,.931,ivory)
      }else if(blade==='cinema'){
        for(let h of [-1,0,1])for(let i=0;i<5;i++){
          const t=i*PI/4+.493
          rod([0,-.027,h*.532],[.253*cos(t),-.027,h*.532+.253*sin(t)],.032,0xff703c,8,.019,1)
        }
        for(let j=0;j<8;j++)k.rod([.398*cos(j*PI/8),-.067,.437+.398*sin(j*PI/8)],[.398*cos((j+1)*PI/8),-.067,.437+.398*sin((j+1)*PI/8)],.036,ivory,8,.036,1)
      }else if(blade==='lemon'){
        orb(-.022,-.043,-.032,.335,.088,.253,0xffce11,1,[0,-.488,0],0,2)
        orb(.1,-.043,.252,.162,.071,.083,0x8dce34,1,[0,-.542,0])
        arc([-.07,-.138,-.017],.145,1.75,2.92,7,.019,0xfffac2,1)
      }else if(blade==='star'||blade==='diner'){
        if(blade==='star'){
          for(let j=0;j<5;j++){
            let a=PI*.5+2*j*PI/5
            let p=(a,r)=>[cos(a)*r,-.056,sin(a)*r]
            quad(p(a,0),p(a-.628,.19),p(a,.439),p(a+.628,.19),0xffcd48,1)
          }
        }else for(let j=0;j<4;j++)face(.144*cos(j*PI/2),-.045,.144*sin(j*PI/2),.141,.067,ivory,20,1)
      }else wordmark(k,name,0,-.016,0,r*1.416,r*1.291,true,.5)
   },null,s*PI/2)
 })
}
