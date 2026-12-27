import {circuit as r,ease} from './ringroad.mjs'
import {lettering} from '../carrier/type.mjs'
const {PI,sin,cos,min,max}=Math
const {pt,angle,width,crest,ramp,turn,top,west,coast,drop,arch,harbor,gate,size}=r
const ink=0x183244,blue=0x24617a,fade=0x8ea3a8,stone=0xb1b1a6,white=0xfff0d4,
 gold=0xfbc151,paint=0xffeec3,teal=0x007069,signal=0xf84124,silver=0xd3d7c9,iron=0x425362
const sides=[-1,1]
function place(k,s,name,fn,side=0,rev=0){
 return k.part('Ring · '+name,pt(s,side),fn,null,angle(s)-PI/2+rev)
}
export function viaduct(T,k){
 lettering(T,k)
 const {box,part,quad,rod,cyl,ring,orb,face,triangle,tint}=k
 const street=s=>s<ramp&&s>=crest,fast=s=>s>=ramp&&s<coast-16,shore=s=>s>=coast-16&&s<arch+16,port=s=>s>=arch+16&&s<gate-1.73
 function section(a,b){
   const s=.5*(a+b),A=width(a),B=width(b),high=fast(s),water=port(s),town=street(s),seaside=shore(s),surf=seaside?0x796f68:high?0x686873:0x575668
   const outer=w=>town?5.11:high?w+.524:seaside?5.1:water?w+.595:w+.196
   const da=outer(A),db=outer(B)
   function span(x1,x2,z,X1=x1,X2=x2,h=z,c=stone,f=5){quad(pt(a,x1,z),pt(b,X1,z),pt(b,X2,h),pt(a,x2,h),c,f)}
   function wall(x,y,z,u,c,f=5){span(x,x,z,y,y,u,c,f)}
   const deep=high?-.57:water?-.349:-.154
   span(-A,A,0,-B,B,0,surf,5)
   span(-da,da,deep,-db,db,deep,iron)
   for(let m of sides){
     let l=m*A,g=m*B,v=m*da,w=m*db
     // Flush zebra crossings through the old and new sidewalks.
     const shallow=town&&[crest+11,crest+28,crest+43].some(n=>Math.abs(n-s)<1.13)
     const h=high||water?.34:shallow?.018:town?.135:seaside?.124:.079
     wall(l,g,-.05,h,stone)
     wall(v,w,deep,h,high?0x8d989e:0x867e72)
     span(l,v,h,g,w,h,high?0xabb6ba:seaside?0xd5b995:0xbeab99)
     span(l,l+.115*m,h+.005,g,g+.115*m,h+.005,white)
     span(l-.246*m,l-.145*m,.013,g-.246*m,g-.145*m,.013,paint)
     if(high||water){
       wall(v+.011*m,w+.011*m,deep+.08,-.114,blue)
       wall(v+.012*m,w+.012*m,-.112,-.055,gold)
       wall(l+.061*m,g+.061*m,h,h+.422,silver)
       span(l+.061*m,l+.236*m,h+.423,g+.061*m,g+.236*m,h+.423,0xc0ccc9)
       wall(l+.236*m,g+.236*m,h,h+.423,iron)
       wall(l+.052*m,g+.052*m,.561,.603,high?iron:teal)
       if(high){
         const x=m*2.61
         for(let d of [-1,1])wall(x+d*.222,x+d*.222,-1.312,-.52,blue)
         span(x-.271,x+.271,-1.313,x-.271,x+.271,-1.313,ink)
       }
     }
     if(seaside)span(l+m*.32,l+m*.392,.131,g+m*.32,g+m*.392,.131,0xe68e4f)
   }
 }
 const begin=crest
 for(let [j,[start,end,step]] of [[crest,ramp,.9],[ramp,top,.72],[top,west,1.24],[west,drop,.85],[drop,coast-16,.73],[coast-16,arch+16,.86],[arch+16,gate-1.73,.52],[gate-1.73,size-5,.27],[size-5,size,.8]].entries()){
   part('Ring · road '+j,[0,0,0],()=>{
     const n=Math.ceil((end-start)/step)
     for(let i=0;i<n;i++)section(start+(end-start)*i/n,start+(end-start)*(i+1)/n)
     let gap=j===7?1.87:j<1||j===8?2.81:4.07
     const spacing=(end-start)/Math.max(1,Math.round((end-start)/gap))
     for(let a=start;a<end-.25;a+=spacing){
       if(j===0&&[crest+11,crest+28,crest+43].some(d=>Math.abs(d-a-.66)<2.1))continue
       if(j===8&&a<start+1)continue
       for(let i=0;i<4;i++){
         const d=a+i*.12*spacing,e=d+.12*spacing
         quad(pt(d,-.073,.019),pt(e,-.073,.019),pt(e,.073,.019),pt(d,.073,.019),gold,1)
       }
     }
   })
 }
 part('Ring · crosswalks',[0,0,0],()=>{
   for(let s of [crest+11,crest+28,crest+43,size-4.25]){
    let n=width(s)>3?6:4
    for(let j=-n;j<=n;j++){
     let x=j*.526
     quad(pt(s-.71,x-.138,.026),pt(s+.71,x-.138,.026),pt(s+.71,x+.138,.026),pt(s-.71,x+.138,.026),white)
    }
   }
   for(let m of sides)for(let i=0;i<61;i++){
     const s=crest+i*.79
     quad(pt(s,m*(width(s)+.12),.142),pt(s+.016,m*(width(s+.016)+.12),.142),pt(s+.016,m*5.09,.142),pt(s,m*5.09,.142),0x78665a)
   }
 })
 // Concrete hammerhead piers, bearings, stringers, closed cross beams and reflectors.
 for(let [j,s]of [105,115,126,138,149,163,178,193,208,222,235,248,261,274,287,299,309,arch+18,arch+28,arch+39,arch+49,arch+56].entries()){
   const H=pt(s)[2],atSea=s>235,shallow=s>arch
   place(k,s,'pier '+j,()=>{
     const level=atSea?-1.45:5.07,d=H-level,h=shallow?.344:1.25
     if(d<h)return
     if(shallow){
       for(let m of sides){
         cyl(m*2.39,0,-(d+h)/2,.331,d-h,0x5d786e,9,.401)
         cyl(m*2.39,0,-h-.357,.435,.174,stone,10)
       }
       box(0,0,-h-.189,6.78,.92,.418,stone)
       return
     }
     box(0,0,-d+.156,3.733,2.71,.52,iron)
     box(0,0,-(d+h)*.5,1.82,1.4,d-h,stone,0,5)
     for(let m of sides){
       box(0,m*.71,-(d+h)*.5,1.274,.076,d-h,0x889da6)
       box(m*1.48,0,-h-1.071,1.01,1.22,2.708,stone,[0,m*.997,0],5)
       box(m*2.62,0,-1.47,.8,1.15,.298,ink)
     }
     box(0,0,-1.764,7.179,1.571,.496,0xb8b7ac)
     box(0,0,-1.856,7.23,1.584,.123,iron)
   })
 }
 for(let [j,[a,b]] of [[ramp,coast-16],[arch+16,gate-1.74]].entries()){
   const n=Math.ceil((b-a)/2.65)
   for(let m of sides)part('Ring · barrier '+j+' '+m,[0,0,0],()=>{
      const p=(s,z,o=.172)=>pt(s,m*(width(s)+o),z)
      for(let i=0;i<n;i++){
       const d=a+(b-a)*i/n,e=d+(b-a)/n
       rod(p(d,.678),p(d,1.039),.046,ink,6)
       rod(p(d,1.012),p(e,1.012),.052,ink,6)
       if(i%2===0)rod(p(d,.57,.013),p(d+.213,.57,.013),.042,m===1?gold:0xffefbe,6,.042,1)
       if(i%5===0){
        for(let z of [.32,.726])rod(p(d,z,.028),p(d,z-.003,.499),.02,iron,5)
        rod(p(d,.34,.043),p(d,.729,.043),.014,iron,6)
       }
      }
    })
 }
 for(let s of [100,114,128,142,157,172,187,202,217,232,247,262,277,292,307,490,506,521]){
   for(let m of sides)place(k,s,'swan light '+s+' '+m,()=>{
    const c=0x294250, v=(x,z)=>[x*m,0,z]
    const H=s<400?6.54:4.856
    cyl(0,0,1.026,.142,.954,c,8,.109)
    const a=[[0,.86],[0,H-.89],[-.08,H-.43],[-.26,H-.18],[-.61,H],[-1.38,H+.143]]
    for(let j=1;j<a.length;j++)rod(v(...a[j-1]),v(...a[j]),j===1?.079:.056,c,7,.06)
    for(let z of [1.248,1.39])cyl(0,0,z,.122,.079,gold,8)
    box(-1.49*m,0,H+.09,.827,.329,.173,ink,[0,m*.108,0])
    box(-1.5*m,0,H-.007,.715,.298,.07,0xffefbd,[0,m*.108,0],1)
   },m*(width(s)+.342))
 }
 function arrows(s){
  place(k,s,'direction '+s,()=>{
   const slope=Math.atan2(pt(s+1)[2]-pt(s-1)[2],2)
   for(let m of sides){
    const x=m*width(s)*.5
    const p=(a,b)=>[x+m*a,b*m,.034+b*m*Math.tan(slope)]
    for(let t of [-1,1])quad(p(t*.54,.173),p(0,.79),p(0,1.23),p(t*.54,.581),white)
    quad(p(-.087,-1.22),p(.087,-1.22),p(.087,.856),p(-.087,.856),white)
   }
  })
 }
 for(let s of [69,98,159,198,324,354,435,462])arrows(s)
 function gantry(s,label,sub,num,rev=false){
   const W=width(s)+.386
   place(k,s,'sign '+label,()=>{
     for(let m of sides){
       cyl(m*W,0,2.88,.11,5.76,iron,9)
       cyl(m*W,0,.775,.193,1.47,ink,8,.154)
       for(let z of [1.14,1.358])cyl(m*W,0,z,.181,.086,gold,8)
       rod([m*W,0,3.977],[m*(W-1.51),0,5.422],.072,iron)
     }
     for(let h of [4.648,5.842])box(0,0,h,W*2+.22,.188,.181,iron)
     for(let m of sides){
       box(0,m*.159,5.234,6.174,.139,1.598,white)
       box(0,m*.233,5.234,6.069,.036,1.519,teal)
     }
     for(let m of [-1,1])part('Ring · legend '+s+' '+m,[0,0,0],()=>{
       k.type(m===1?label:s>450?'PALM BEACH':s>120?'MERIDIAN AVE':'STATION SQUARE',.163,-.269,5.449,3.469,.535,white,1,.018)
       k.type(m===1?sub:s>450?'COAST ROAD':s>120?'EASTBOUND':'VIA CITY HALL',.14,-.268,4.871,2.999,.305,0xb6ffd8,1,.02)
       box(-2.247,-.268,5.244,.929,.108,1.011,ink)
       box(-2.247,-.327,5.669,.904,.035,.161,signal)
       k.type(num,-2.237,-.342,5.151,.577,.571,white)
       box(2.425,-.284,5.204,.1,.067,.746,white,0,1)
       for(let v of sides)box(2.425+.119*v,-.285,5.434,.083,.066,.419,white,[0,-v*.785,0],1)
     },null,m<0?PI:0)
   },0,rev?PI:0)
 }
 gantry(88,'SKYWAY','WESTBOUND','01')
 gantry(208,'PALM BEACH','COAST ROAD','01')
 gantry(479,'STATION SQUARE','BAYSHORE','01')
}
