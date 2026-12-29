// City Hall. House the hiding recess on the back of a deep masonry flower box.
export function court(T,k){
 const {part,box,cyl,orb,rod,face,hoop}=k
 const body=0x244351,rim=0x15838a,cream=0xf6dca6,steel=0x143048,brass=0xffb037,stone=0xd1986f
 const planter=part('City Hall • east flower box',[31.31,3.92,.062],()=>{
   box(0,0,.625,3.64,.94,1.25,body)
   for(const [z,width,h,d,col] of [[.095,3.86,.19,1.075,steel],[.204,3.78,.058,1.04,stone],[.259,3.72,.036,1,brass],[1.188,3.756,.055,1.013,brass],[1.306,3.937,.185,1.17,cream],[1.408,3.91,.041,1.13,stone]]){
     box(0,0,z,width,d,h,col,0,5)
   }
   for(const side of [-1,1]){
    for(let j=-1;j<=1;j++){
      const x=j*1.185
      box(x,side*.48,.711,1.117,.066,.772,rim)
      box(x,side*.51,.711,1.056,.037,.715,body)
      for(let n=-4;n<=4;n++)box(x+n*.104,side*.539,.703,.048,.045,.612,rim)
      face(x,side*.572,.72,.238,.065,steel,40)
      hoop(x,side*.613,.72,.198,.014,brass)
      for(let n=0;n<6;n++){
        const a=Math.PI*n/3
        orb(x+Math.sin(a)*.094,side*.619,.72+Math.cos(a)*.094,.031,.014,.068,cream,0,[0,a,0])
      }
      face(x,side*.635,.72,.053,.027,brass,16)
    }
    box(side*1.825,0,.709,.046,.846,.74,rim)
    for(let dx of [-1,1])box(side*1.808,.46*dx,.708,.103,.102,.887,stone)
   }
   box(0,0,1.44,3.604,.851,.083,0x482937)
   for(let j=0;j<21;j++){
     const x=.174*(j-10),y=.228*Math.sin(j*17)
     for(let q=0;q<5;q++){
       const a=j*9.5+q*1.256
       orb(x+.12*Math.sin(a),y+.115*Math.cos(a),1.53+.082*Math.sin(a*4),.058,.215,.065,[0x52be63,0x92d349,0x158768][(q+j)%3],0,[.27,0,-a],0,1)
     }
     const z=1.69+.158*Math.cos(j*16.58)
     rod([x,y,1.45],[x,y,z],.014,0x3e9635,7)
     for(let n=0;n<7;n++){
       const a=Math.PI*2*n/7
       orb(x+.077*Math.sin(a),y+.054*Math.cos(a),z+.067*Math.cos(a),.056,.049,.079,[0xff5170,0xffe9b3,0xff7826][(j*11)%3],0,[.69,a,0],0,1)
     }
     orb(x,y-.036,z+.016,.053,.054,.049,0xffca1c,0,0,0,2)
   }
 })
 planter.visible=false
 return function compose({i,cam,mayor,kit,troop,pupil}){
   const risk=i===35
   const cover=cam([32.306,5.91,1.563],[31.28,4.996,.964],84,-3)
   if(i===4){
     kit('tuck',31.264,5.028,86,{happy:true,pitch:4,roll:3},.063)
     return cover
   }
   mayor('megaphone',21.35,-10.99,138,{serious:risk},.146)
   const horn=cam([24.15,-9.62,1.52],[21.47,-10.74,1.66],55,-1)
   const long=cam([30.77,2.81,4.42],[24.93,-6.53,1.02],49,1)
   if(i===32)return {...long,angle:t=>t<.61?long:horn}
   pupil(3,'tuckMouth',31.264,5.028,87,.063,{pitch:-4})
   const robot=troop('march',31.52,1.93,.079,169)
   robot.userData.chase={start:169,turn:-169,curve:true}
   const turn=cam([33.91,3.88,2.21],[31.55,2.35,1.23],79,-2)
   return {...long,angle:t=>{
     if(t<.45)return cover
     if(t<1.04)return horn
     if(t<1.68)return turn
     const d=(t-1.56)*3.58
     if(t<3.4)return {...cam([31.25,6.52-d*.63,5.75-d*.23],[29.02-.18*d,-1.47-d*.9,.89],68,1),locked:true}
     return {...cam([34.01-(d-6.5)*.63,-2.64-(d-6.5)*.59,3.95],[27.51-(d-6.5)*.96,-6.15-(d-6.5)*.30,.82],55,-1),locked:true}
   }}
 }
}
