import {civicSign} from './civic-type.mjs'
// A single sea and a continuous headland keep the districts in the same space.
export function shores(k) {
 const {part,box,cyl,quad,triangle,orb,tint,rod,ring,face,sign,hoop}=k
 const pi=Math.PI, {sin,cos}=Math
 let seed=72731
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const ink=0x163447,sea=0x197c83,orange=0xfd9c3a, gold=0xf3b24d,cream=0xffedcc
 part('Harbour · quay wall',[0,0,0],()=>{
   for(let i=-9;i<9;i++){
    if(i===1||i===2||i===3)continue
    box(i*2+1,-17.079,-.62,1.983,.3,1.13,0xb49272,0,5)
    box(i*2+1,-17.121,-.922,1.989,.3,.227,0x477883,0,5)
    if(i%2===0){
     box(i*2,-17.223,-.629,.26,.311,1.23,0x625a4e,0,2)
     box(i*2,-17.244,-.282,.294,.326,.107,ink)
     face(i*2,-17.426,-.293,.057,.06,orange,8)
    }
   }
   for(let [x,y]of [[-10,-17.211],[2,-17.211],[12,-17.211]]){
     box(x,y+.12,.466,.13,.132,1,ink)
     for(let i=0;i<16;i++){
       let a=i*pi/8,b=a+pi/8
       const point=v=>[x+.285*cos(v),y+.336,.661+.285*sin(v)]
       rod(point(a),point(b),.081,i%4===0?0xfff9d9:0xf55f28,10)
     }
   }
 })
 // Arcade on the east side. No lintels, curbs, or bollards intrude into the street.
 part('Bayshore · west gate',[13.21,-7.5,0],()=>{
    for(let m of [-1,1]){
      const x=3.054*m
      box(x,2.399,3.339,.17,4.986,6.67,0xad553a,0,12)
      for(let t of [0,.88,2.6,5.3,6.44])box(x,2.414,t+.11,.271,5.066,.19,cream)
      for(let n of [0,1,2]){
        const y=.74+n*1.635
        box(x*.959,y,3.96,.139,1.245,1.94,cream)
        box(x*.929,y,3.96,.061,1.105,1.8,ink)
        box(x*.917,y,3.96,.048,1.018,1.749,0x3b8393)
        box(x*.904,y,3.96,.059,.051,1.77,cream)
        box(x*.904,y,4.367,.059,1.058,.051,cream)
      }
      for(let y of [.3,4.5]){
        cyl(m*2.787,y,2.14,.121,4.3,ink,10)
        cyl(m*2.787,y,.42,.243,.86,sea,12,.18)
        for(let z of [.22,.77,3.74,4.11])cyl(m*2.787,y,z,.193,.123,gold,12)
        rod([m*2.79,y,3.03],[m*1.479,y,4.19],.06,ink)
        rod([m*2.79,y,3.4],[m*2.08,y,4.19],.041,gold)
      }
    }
    for(let y of [.3,4.5])box(0,y,4.24,5.9,.245,.176,sea)
    for(let x of [-2.789,-.42,.42,2.789])box(x,2.41,4.27,.087,4.33,.116,ink)
    box(0,.257,4.697,4.99,.255,.921,sea)
    box(0,.119,4.697,4.827,.046,.752,ink)
    for(let z of [4.292,5.097])box(0,.084,z,4.97,.047,.056,gold)
    civicSign(k,'DOWNTOWN')
    for(let j=-4;j<=4;j++)box(2.563,j*.362+2.438,.042,.498,.282,.065,0xffcf57)
    for(let s of [-1,1])box(s*2.465,2.39,.033,.07,4.883,.055,cream)
 },null,-pi/2)
 part('North headland',[0,0,0],()=>{
    box(-27,17.55,-.927,90,8.22,1.67,0x659151,0,3)
    box(-11,14,-1.182,51,6,1.91,0x70a755,0,3)
    for(let i=0;i<52;i++){
      const x=-70.6+i*1.68
      orb(x,20,-1.44,2.76,3.2,6.36+rnd()*2.27,i%2?0x44894f:0x4f9448,3)
    }
    for(let j=0;j<204;j++){
     let x=rnd()*89-71.6,y=rnd()*12+17.1,r=.61+rnd()*.96
     let h=y<20?4.3+rnd()*1.75:6.21+rnd()*3.1
     if(x>16&&y>21)continue
     const col=[0x24805b,0x1d7d5a,0x489845,0x188268,0x56a33e][Math.floor(rnd()*5)]
     cyl(x,y,h*.5,.15,h,0x3e7c4f,6,.12)
     for(let i=0;i<3;i++)cyl(x,y,h-.35*r+i*.676*r,r*(1-i*.184),1.41*r,tint(col,.93+i*.073),7,.037,3)
    }
    for(let i=0;i<31;i++){
      let x=-132+10*i,y=168+rnd()*26,h=12+rnd()*27
      orb(x,y,-8,24,20,h,0x2f7784,3)
      orb(x+4,y+7,-6,24,21,h+12,0x396986,5)
      orb(x+6,y-12,-3,21,16,9+rnd()*9,0x2b8167,3)
    }
 })
 part('Lagoon reef',[0,0,0],()=>{
   for(let j=0;j<24;j++){
     const y=-56+j*4.5, x=-148+8.1*cos(y*.047),h=2+rnd()*4
     orb(x,y,-3,8.7,7.8,h+3,0x287b58,3)
     orb(x-15,y,-5,18,12,7+h,0x14606e,5)
     orb(x+4,y,-.67,5.06,5.7,.989,0xfcebbf,5)
     for(let i=-2;i<2;i++){
       let u=x+6+rnd(),v=y+i*1.72
       orb(u,v,.15,1.71,1.26,.6+rnd()*1.6,0x45953a,3,0,0,0)
     }
   }
 })
 // A chain of outlying volcanic islands, with a distinct horizon behind the pier.
 part('Outer coast',[0,0,0],()=>{
   for(let i=0;i<8;i++){
     const a=pi*(.18+i*.199),x=-16+cos(a)*145,y=sin(a)*121
     if(y>50||x< -80&&y> -79)continue
     for(let j=-2;j<=2;j++){
       const u=x+j*11,v=y+cos(j+i)*4,h=4+rnd()*7
       orb(u,v,-3,18,12,h,0x238681,3)
       orb(u+6,v-8,-4,15,15,h+5,0x206593,5)
     }
   }
   for(let j=-4;j<=3;j++){
      orb(j*11,-95+rnd()*6,-1,11,12,3+rnd()*4,0x257e83,3)
      orb(j*11,-105+rnd()*4,-1,12,16,9+rnd()*6,0x396988,5)
   }
 })
}
