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
   const m=mayor('megaphone',22.312,3.23,74,{serious:risk},.065)
   if(i===32)return cam([24.621,1.69,1.496],[22.527,3.214,1.695],55,-1)
   const cover=cam([32.306,5.91,1.563],[31.28,4.996,.964],84,-3)
   if(!risk){
     kit('tuck',31.264,5.028,86,{happy:true,pitch:4,roll:3},.063)
     return cover
   }
   pupil(3,'tuckMouth',31.264,5.028,87,.063,{pitch:-4})
   const robot=troop('march',30.78,1.549,.079,-102)
   const smooth=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
   robot.revise=(g,key,t)=>{
     const swivel=smooth(.412,1.06,t),pivot=smooth(.656,1.21,t)
     g.rotation.z=(165+93*pivot)*Math.PI/180
     g.getObjectByName('Body').rotation.z=(-5+98*swivel-93*pivot)*Math.PI/180
   }
   const view=cam([21.2,2.96,1.95],[25.42,2.25,1.12],68,1)
   const over=cam([31.97,2.77,1.76],[26.61,2.36,1.32],84,1)
   return {...view,angle:t=>t<.463?cover:t<1.21?view:{...over,locked:true}}
 }
}
