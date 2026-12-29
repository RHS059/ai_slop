import {installAtmosphere} from './grade.mjs?v=11'
import {roadViews,traffic} from './drive.mjs'
import {viaduct} from './viaduct.mjs'
import {circuit} from './ringroad.mjs'
import {palmstrip} from './palmstrip.mjs'
import {landmarks,revealCity} from './landmarks.mjs'
import {highcity} from './highcity.mjs'
import {glazing, interiors} from './interiors.mjs'
import {civicSign} from './civic-type.mjs'
import {shop,wordmark} from './signs.mjs'
import {station} from '../zones/metro.mjs'
import {shores} from './coast.mjs'
import {lighting,settings} from './lighting.mjs?v=11'
import {hotel} from './hotel.mjs'
import {beach} from './beach.mjs'
import {downtown} from './downtown.mjs?v=11'
export {settings}
const {sin,cos,PI}=Math, tau=2*PI
export const balances=[['EGGHEAD','0'],['COFFEE','27'],['EGG','72'],['HEAD','127'],['MORNING','271'],['THE','7211']]
export function world(T,k,_loader,rows=balances){
 const {part,box,rod,cyl,orb,face,hoop,ring,arc,curve,sign,tint,pick,rand,quad,triangle}=k
 station(k)
 k.props.Skyline.removeFromParent()
 const ink=0x102e43,teal=0x117475,deep=0x103245,blue=0x207290,coral=0xe04430,tile=0xb6432a,wood=0xac5529,
       bone=0xffe9b9,ivory=0xfff8db,ochre=0xe69a32,gold=0xffbd47,green=0x288444,iron=0x203746,metal=0xb8d1d4,
       mint=0x5cd5c9,warm=0xf7ad71,water=0x2babcb
 const sides=[-1,1]
 function tree(x,y,s=1,lime=false){
  cyl(x,y,.3*s,.37*s,.6*s,tile,12,.49*s,5);ring(x,y,.59*s,.47*s,.058*s,bone,0,0,.1,16)
  cyl(x,y,1.29*s,.1*s,1.56*s,wood,10,.059*s,2)
  for(let j=0;j<12;j++){
    let a=j*2.4,d=(.21+.34*rand())*s
    orb(x+d*cos(a),y+d*sin(a),s*(1.9+.95*rand()),.53*s,.5*s,.68*s,lime?pick([0x277465,0x339a72,0x78b643]):pick([0x46792b,0x3e9127,0x8eb52e]),3)
  }
  if(!lime)for(let j=0;j<17;j++)orb(x+.837*s*cos(j*2.4),y+.837*s*sin(j*2.4),s*(1.8+rand()),.075*s,.075*s,.075*s,0xff8e1a,0,0,0,0)
 }
 function blooms(x,y,z,w,base=teal){
  box(x,y,z,w,.46,.4,base,0,5)
  box(x,y,z+.17,w+.064,.484,.069,bone)
  for(let i=0;i<w*4.3;i++){
   let X=x-w*.5+.14+i*.213,h=.29+rand()*.12
   orb(X,y,z+h,.241,.249,.188,pick([0x396829,0x6b9f2a,0x248152]),3,0,0,0)
   for(let j=0;j<2;j++){
    let Y=y+rand()*.34-.17
    orb(X+.1*j,Y,z+h+.147,.079,.078,.066,pick([gold,0xff7e7d,ivory,0xf94662]),0,0,0,0)
   }
  }
 }
 function lamp(x,y){
  cyl(x,y,1.4,.082,2.8,ink,10,.047)
  for(let z of [.12,.49,2.39])cyl(x,y,z,.126,.075,ochre)
  cyl(x,y,.216,.153,.421,ink,10,.112)
  cyl(x,y,2.52,.093,.246,teal,8,.25);cyl(x,y,2.89,.164,.51,0xffeeb2,8,.228,1)
  for(let j=0;j<4;j++)rod([x+.166*cos(j*1.57),y+.166*sin(j*1.57),2.64],[x+.23*cos(j*1.57),y+.23*sin(j*1.57),3.134],.018,ink)
  cyl(x,y,3.21,.308,.176,ink,8,.065);orb(x,y,3.34,.074,.074,.114,gold)
 }
 function canopy(x,y,z,width,a,b,depth=.93){
  let n=Math.ceil(width/.394);if(n%2===0)n++
  const w=width/n
  for(let i=0;i<n;i++){
    let X=x+(i-(n-1)*.5)*w,c=i%2?b:a
    box(X,y,z,w,.985*depth,.067,c,[.337,0,0])
    box(X,y-depth*.45,z-.226*depth,w,.075,.18*depth,c)
    face(X,y-depth*.45,z-.314*depth,w*.5,.076,c,14)
  }
  for(let m of sides)rod([x+m*width*.48,y+depth*.445,z-.47*depth],[x+m*width*.48,y-depth*.4,z-depth*.193],.027,gold,9)
 }
 function balcony(x,y,z,w){
   box(x,y,z,w,.725,.112,bone,0,5)
   for(let m of sides)rod([x+m*w*.375,y+.267,z-.375],[x+m*w*.375,y-.246,z],.063,ivory)
   for(let j=-1;j<=1;j+=.2)box(x+j*w*.48,y-.33,z+.363,.03,.04,.667,iron)
   for(let dz of [.15,.674])box(x,y-.33,z+dz,w,.066,.056,iron)
   for(let m of sides)box(x+m*w*.475,y,z+.674,.045,.692,.045,iron)
 }
 function facade(addr,at,yaw,w,h,hue,roof,name,awning){
  part(addr,at,()=>{
    box(0,2.49,h/2,w,4.95,h,hue,0,5)
    box(0,-.04,.31,w,.193,.613,bone,0,5)
    for(let z of [3.44,h-.22,h])box(0,0,z,w+.097,.412,.165,bone)
    for(let m of sides){
      box(m*(w*.5-.15),-.09,h*.5,.258,.146,h,ivory)
      box(0,2.5+m*1.27,h+.579,w+.2,2.91,.179,roof,[-m*.46,0,0])
      triangle([m*w*.5,-.05,h],[m*w*.5,5.05,h],[m*w*.5,2.5,h+1.25],hue)
    }
    box(0,2.5,h+1.218,w+.29,.18,.165,tile)
    box(w*.27,2.22,h+.91,.72,.888,1.48,hue)
    box(w*.27,2.22,h+1.695,.864,1.024,.165,bone)
    const n=w>5.9?3:2
    for(let f=0;f<Math.floor((h-3.5)/2.4);f++)
    for(let j=0;j<n;j++){
      let X=(j-(n-1)/2)*w/n*.916,z=4.88+2.47*f
      box(X,-.089,z,1.217,.163,1.773,ivory)
      box(X,-.183,z,1.063,.065,1.597,ink)
      box(X,-.222,z,.946,.036,1.494,pick([0x45a6c1,0x28708c,0x26687f,0x39798f]),0,glazing(k,X,z,.946,1.494),.47)
      box(X,-.251,z,.055,.065,1.558,ivory);box(X,-.248,z+.207,1.025,.063,.051,ivory)
      box(X,-.2,z-.855,1.397,.44,.125,ivory)
      for(let m of sides){
        box(X+m*.759,-.127,z,.276,.083,1.618,roof)
        for(let u=0;u<6;u++)box(X+m*.759,-.18,z+.591-.222*u,.212,.051,.049,teal)
      }
      if(f===0){
        balcony(X,-.391,z-.894,1.581)
        if(j!==1)blooms(X,-.841,z-.437,1.31,roof)
      }
    }
    for(let m of [-1,0,1]){
      const X=m*w*.302
      box(X,-.093,1.36,w*.254,.19,2.665,ink)
      box(X,-.201,1.512,w*.23,.047,2.024,blue,0,glazing(k,0,1.333,w-.43,2.662,name),.42)
      box(X,-.236,2.08,w*.235,.042,.049,ochre)
      box(X,-.233,1.152,.046,.041,1.44,ochre)
      if(!m){box(X,-.25,.367,w*.227,.056,.546,teal);box(X+.16,-.326,1.06,.046,.133,.348,ochre)}
      else {
        box(X,-.298,.584,w*.246,.373,.162,wood)
        for(let j=-2;j<=2;j++){
          const x=X+j*.269,y=-.398,c=pick([wood,bone,coral,gold])
          if(name==='BAKERY'){
            orb(x,y,.775,.125,.097,.116,ochre,0,0,0,1)
            for(let u=-1;u<=1;u++)orb(x+u*.053,y-.033,.863,.015,.054,.017,bone,0,-.34,0,0)
          }else if(addr==='Shore road -1 · BOOKS'){
            box(x,y,.808,.248,.125,.261,c)
            face(x,y-.072,.808,.107,.025,ink,20)
            face(x,y-.091,.808,.039,.024,coral,15)
            rand()
          }else if(name==='BOOKS'){
            let h=.32+.24*rand()
            box(x,y,.667+h*.5,.244,.193,h,c)
            for(let z of [.723,.667+h-.059])box(x,y-.102,z,.243,.022,.022,ivory)
          }else if(name==='FLOWERS'||name==='HOTEL'){
            cyl(x,y,.755,.081,.173,tile,9,.122)
            let z=1.029+rand()*.157
            cyl(x,y,(.83+z)*.5,.014,z-.83,green,7)
            for(let u=0;u<5;u++)orb(x+.053*cos(u*tau/5),y,z+.053*sin(u*tau/5),.049,.037,.048,c,0,0,0,0)
            orb(x,y-.033,z,.044,.045,.044,gold)
            for(let u of sides)orb(x+u*.054,y,.916,.071,.054,.034,green,0,[0,-u*.55,0],0,0)
          }else {
            const h=.224+.193*rand()
            box(x,y,.665+h*.5,.245,.202,h,c);box(x,y,.665+h*.5,.042,.224,h+.013,bone)
            box(x,y,.665+h*.77,.254,.228,.035,tile)
          }
        }
       }
    }
    shop(k,addr==='Shore road -1 · BOOKS'?46:addr==='Shore road 1 · FLOWERS'?45:({BOOKS:41,FLOWERS:42,POST:43,PARCELS:44,TICKETS:47})[name],w,true)
    canopy(0,-.724,2.63,w-.538,awning,ivory,.985)
  },null,yaw)
 }
 // Second set of headlights and windscreens on the tram ends.
 const car=k.props['Harbor tram']
 const cab=part('Tram cabs',[0,0,0],()=>{
  for(let s of sides){
    for(let y of [-.412,.412]){
      rod([s*2.581,y,.919],[s*2.656,y,.919],.131,ink,14)
      rod([s*2.633,y,.919],[s*2.677,y,.919],.089,bone,14,.085,1)
      box(s*2.618,y*.574,1.78,.062,.437,.645,blue,0,0,.55)
    }
    box(s*2.588,0,1.189,.056,1.383,.072,gold)
    box(s*2.668,0,.441,.212,1.431,.176,ink)
    box(s*2.633,0,2.192,.09,.821,.148,ink)
    box(s*2.691,0,2.192,.037,.606,.046,gold)
  }
 })
 car.add(cab)
 // Continuous extension of the original half-offset tiles, all walking surfaces z=0.
 part('Quayside stonework',[0,0,0],()=>{
  for(let i=-26;i<18;i++)for(let j=-19;j<=19;j++){
   if(Math.abs((j+.5*(i%2))*.94)>17.577)continue
   if(i>=-10&&i<14&&Math.abs(j)<=8)continue
   let x=(j+.5*(i%2))*.94,y=i*.628
   box(x,y,-.042,.925,.611,.084,tint(Math.abs(x)<1.6?0xe4b48e:(j+i)%4?0xbf9275:0xc6977c,.926+.127*rand()),0,5)
  }
  for(let m of sides)for(let x of [1.55,1.66])box(m*x,-10.095,.003,.055,13.16,.01,x===1.55?ink:bone)
  for(let z of [-4.2,-12.18])for(let i=-1;i<2;i++)box(0,z+.089*i,.003,28,.04,.011,i?bone:teal)
  for(let m of sides)for(let j=0;j<5;j++)box(m*1.608,-5.19-j*1.585,.012,.211,.211,.014,gold,.785)
  for(let m of sides)for(let j=0;j<4;j++)box(m*5.79+j*1.91,-13.28,.012,.143,.143,.021,teal,.785)
 })
 const shops=[
  ['BOOKS',0xe49659,teal,0xe7543e],['BAKERY',0xf2c670,0xb54636,0x9c3946],
  ['FLOWERS',0xea8978,teal,0x1b9781],['POST',0x9bcabb,0x347b84,coral],['HOTEL',0xecd399,tile,teal]
 ]
 for(let s of sides)for(let j=0;j<4;j++){
   if((s<0&&(j===1||j===2))||(s>0&&j===1))continue
   let [name,c,r,a]=shops[(j+(s<0?2:0))%5]
   facade('Shore road '+s+' · '+name,[s*13.08,-13.7+j*6.2,0],-s*PI/2,6.184,j%2?6.49:8.744,c,r,name,a)
 }
 for(let s of sides)facade('Platform '+s,[s*13.74,8.78,0],0,6.11,6.34,s<0?0xfaac78:0xb6ce88,teal,s<0?'PARCELS':'TICKETS',s<0?coral:teal)
 // Eastbound boarding point and inset enamel display.
 part('East platform',[7.478,3.2,0],()=>{
   for(let side of sides){
    let X=3.24*side
    cyl(X,0,1.987,.111,3.94,teal,12,.079)
    for(let z of [.14,.487,3.707])cyl(X,0,z,.174,.144,ochre)
    for(let s of sides)rod([X,0,3.02],[X,s*1.12,3.928],.059,teal)
    for(let j=0;j<2;j++)rod([X,0,3.04+j*.307],[X-side*.91,0,3.95],.054,teal)
   }
   for(let s of sides){
    box(0,s*.714,4.094,7.51,1.518,.128,0x20847c,[-s*.242,0,0])
    box(0,s*1.43,3.902,7.555,.144,.19,ink)
    box(0,s*1.512,3.904,7.56,.04,.063,ochre)
    for(let j=-9;j<=9;j++)box(j*.397,s*.706,4.171,.056,1.49,.044,0x4ba594,[-s*.242,0,0])
   }
   for(let i=-9;i<=9;i++)face(i*.377,-1.432,3.785,.058,.08,0xffe392,12,1)
   rod([-3.814,0,4.31],[3.814,0,4.31],.07,ochre)
   box(0,-1.529,3.848,2.966,.154,.48,teal)
   civicSign(k,'EAST BAY')
   for(let j=-8;j<=8;j++)box(j*.43,.565,.026,.362,.258,.048,0xf7ba3d)
   for(let x of [-2.771,2.771]){
    cyl(x,0,.424,.266,.861,ink,12)
    for(let z of [.123,.751])ring(x,0,z,.263,.029,ochre)
    cyl(x,0,.891,.288,.134,teal,12,.193)
   }
 })
 part('Words left · frame',[7.478,3.087,0],()=>{
   for(let m of sides){
    box(m*1.571,0,1.963,.143,.193,3.863,ink)
    for(let z of [.187,.53,3.611])box(m*1.57,0,z,.2,.223,.091,ochre)
   }
   box(0,0,2.071,4.197,.265,2.984,ink)
   box(0,-.14,2.071,4.116,.052,2.91,gold)
   box(0,-.184,2.071,3.957,.063,2.76,0x0c1b3c)
   for(let x of [-2.016,2.016])for(let z of [.701,3.43])face(x,-.189,z,.033,.044,ink,8)
   part('Word board · title',[0,-.245,3.159],()=>sign('WORDS LEFT',0,0,0,.049,gold))
   for(let i=0;i<6;i++){
    let [word,num]=rows[i],z=2.76-.356*i
    box(0,-.222,z,3.809,.021,.329,i%2?0x132b50:0x172f55)
    part('Word board · row '+i,[0,-.252,z],()=>{
     sign(word,-1.683+.0954*word.length,0,0,.0318,num==='0'?0x8192ac:ivory)
     for(let j=0;j<num.length;j++){
      const rows=['0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204081010','0e11110e11110e','0e11110f01010e'][Number(num[j])].match(/../g)
      rows.forEach((v,l)=>{for(let m=0;m<5;m++)if(parseInt(v,16)&(16>>m))box(1.673-(num.length-j-1)*.199+(m-4)*.033,0,(3-l)*.033,.0333,.027,.0333,num==='0'?0xff402e:0x6cfcb8,0,1)})
     }
    })
   }
 })
 part('Bookends',[0,0,0],()=>{
    for(let s of sides){
      const X=15.554*s
      for(let j=0;j<3;j++){
        box(X,-16.849,1.626+j*2.464,5.141,.157,2.444,0xe8b384,0,5)
        for(let i=-1;i<=1;i++){
          const x=X+1.456*i,z=1.687+j*2.464
          box(x,-16.984,z,1.141,.139,1.627,bone)
          box(x,-17.068,z,1.019,.079,1.474,ink)
          box(x,-17.122,z,.912,.057,1.387,blue,0,glazing(k,x,z,.926,1.4))
          box(x,-17.162,z,.061,.041,1.428,bone)
          box(x,-17.162,z+.199,.991,.041,.044,ivory)
          box(x,-17.064,z-.85,1.269,.278,.093,bone)
        }
        box(X,-16.925,.482+j*2.464,5.221,.225,.131,bone)
      }
      box(X,-16.864,.212,5.092,.212,.424,teal)
      box(X,-16.864,7.884,5.236,.372,.243,teal)
    }
 })
 // Coffee kiosk opens to the south. Barista enters from the side.
 part('First Cup • kiosk',[-6.54,.83,0],()=>{
   box(0,1.5,1.69,5.13,.22,3.38,0xe98045)
   for(let i=-14;i<=14;i++)box(i*.17,1.367,1.52,.157,.051,3.03,tint(tile,.84+.28*rand()),0,2)
   box(0,.198,3.426,5.46,3.21,.216,teal)
   box(0,.198,3.546,5.59,3.26,.046,gold)
   for(let m of sides){
     box(m*2.47,.13,1.643,.149,2.97,1.084,teal)
     for(let y of [-1.25,1.43]){
      cyl(m*2.437,y,1.724,.077,3.4,teal,12)
      for(let z of [.119,1.087,2.73])cyl(m*2.437,y,z,.105,.111,ochre)
     }
     box(m*2.433,.36,.39,.144,2.451,.803,teal)
   }
   for(let z of [.849,1.463,2.448])box(0,1.195,z,4.857,.469,.084,wood,0,2)
   for(let x of [-1.91,1.91])for(let y of [.939,1.289])for(let i=0;i<3;i++){
    cyl(x+(i-1)*.31,y,1.71,.124,.395,pick([ink,bone,teal]),14)
    cyl(x+(i-1)*.31,y,1.917,.132,.041,ochre)
   }
   for(let i=0;i<13;i++){
    const x=(i-6)*.342
    cyl(x,1.089,2.621,.09,.262,i%3===0?teal:ivory,16,.139)
    ring(x,1.089,2.749,.136,.009,gold,0,0,.2,16)
    hoop(x+.123,1.089,2.61,.065,.019,ivory,0,.2,12)
   }
   box(0,1.081,1.768,2.699,.182,1.117,bone)
   box(0,.984,1.768,2.617,.032,1.029,0x163b39)
   sign('ESPRESSO',0,.951,1.984,.033,ivory);sign('MILK  TEA',0,.951,1.561,.033,ivory)
   box(0,-1.259,.531,4.737,.692,1.032,teal)
   for(let j=-12;j<=12;j++)box(j*.186,-1.607,.541,.164,.05,.847,tint(teal,.89+rand()*.231),0,2)
   for(let z of [.106,.935])box(0,-1.635,z,4.801,.083,.061,ochre)
   box(0,-1.267,1.037,4.914,.883,.12,wood,0,2)
   box(0,-1.267,1.121,4.961,.921,.073,bone,0,5)
   face(0,-1.683,.534,.469,.111,ink)
   hoop(0,-1.754,.534,.413,.021,gold)
   face(0,-1.755,.537,.299,.057,gold)
   box(0,-1.789,.538,.046,.051,.726,ink,[0,.459,0])
   canopy(0,-1.534,3.155,5.456,coral,ivory,1.578)
   box(0,-1.233,3.888,4.479,.222,1.04,ink)
   box(0,-1.356,3.888,4.408,.055,.964,ivory,0,1)
   for(let z of [3.405,4.375])box(0,-1.371,z,4.474,.071,.04,gold)
   wordmark(k,'First Cup',0,-1.392,3.89,3.61,.928)
   for(let m of sides)for(let j=-1;j<=1;j++)face(m*2.018,-1.394,3.881+.177*j,.045,.031,coral,12,1)
   for(let x of [-1.766,0,1.766]){
     cyl(x,-.391,3.079,.023,.524,ink)
     cyl(x,-.391,2.758,.232,.198,ochre,16,.074)
     orb(x,-.391,2.657,.121,.119,.091,0xfffcda,1)
   }
   part('Espresso maker',[-1.524,-1.298,1.158],()=>{
    box(0,0,.07,.981,.664,.135,ink);box(0,.17,.356,.878,.297,.62,coral)
    box(0,0,.597,.975,.586,.336,coral)
    box(0,-.307,.613,.926,.041,.237,ink)
    for(let m of sides){
      face(.351*m,-.339,.614,.064,.089,teal,16)
      cyl(m*.21,-.151,.425,.104,.14,metal,16);cyl(m*.21,-.151,.336,.046,.066,ink)
      rod([m*.197,-.15,.381],[m*.304,-.41,.364],.028,ink)
      cyl(m*.207,-.152,.2,.087,.129,ivory,20,.112)
      for(let z of [.79,1.11])cyl(m*.267,0,z,.139,.049,ink)
      cyl(.267*m,0,.938,.089,.302,0x72341d,12,.118)
    }
    face(0,-.355,.618,.115,.07,ochre);face(0,-.404,.618,.089,.037,ivory)
    rod([0,-.425,.618],[.046,-.425,.671],.01,ink)
    for(let j=0;j<7;j++)box((j-3)*.103,-.14,.144,.053,.32,.014,metal)
   })
   part('Breakfast pastries',[1.481,-1.219,1.155],()=>{
    box(0,0,.056,1.396,.646,.101,wood)
    for(let i=-1;i<2;i++)for(let j=0;j<2;j++){
      let x=.419*i,y=.17-.312*j
      orb(x,y,.201,.178,.14,.104,ochre,0,0,0,1)
      for(let h=-1;h<=1;h++)orb(x+h*.065,y,.275,.027,.09,.031,bone,0,-.34,0,0)
    }
   })
 })
 function bistro(id,x,y,rot){
  part('Terrace '+id,[x,y,0],()=>{
   cyl(0,0,.402,.056,.804,teal);cyl(0,0,.071,.257,.112,ink,16,.131)
   cyl(0,0,.819,.572,.093,wood,24,.572,2)
   ring(0,0,.843,.548,.024,gold)
   for(let s of sides){
    let X=s*.896
    for(let u of sides)for(let v of sides)cyl(X+.163*u,.163*v,.244,.027,.49,ink,8)
    for(let u=-2;u<=2;u++){
      box(X+.09*u,0,.483,.078,.463,.066,wood,0,2)
      box(X+.185*s,.092*u,.891,.072,.081,.392,wood,0,2)
    }
    for(let u of sides)box(X+.197*s,.189*u,.761,.038,.04,.609,ink)
   }
   cyl(0,0,1.674,.037,3.34,wood)
   for(let i=0;i<12;i++){
    const v=j=>[1.299*cos(j*PI/6),1.299*sin(j*PI/6),2.449]
    const a=v(i),b=v(i+1),c=i%2?ivory:teal
    triangle([0,0,3.142],a,b,c)
    quad(a,b,[b[0],b[1],2.326],[a[0],a[1],2.326],c)
    rod(a,[0,0,3.14],.013,bone,6)
   }
   orb(0,0,3.224,.085,.085,.109,gold)
  },null,rot)
 }
 bistro(1,-9.557,-1.271,-.38);bistro(2,-4.113,-4.158,.613)
 part('Counter planters',[0,0,0],()=>{
  blooms(-6.701,-5.432,.197,3.705);tree(-9.986,.684,.932);tree(-3.158,-.784,.862)
  tree(-9.981,-6.34,.863);tree(-10.424,-12.202,1.09,true)
  lamp(-2.458,-5.602);lamp(2.479,-5.602)
 })
 // Coffee emblem and patio paths.
 part('Shore walk', [0,0,0],()=>{
  for(let s of sides){
    for(let i=-3;i<=3;i++){
     box(s*10.852,-14.111+i*.269,.014,.951,.167,.021,ivory,0,5)
     box(s*10.852,-14.111+i*.269,.026,.778,.109,.009,teal)
    }
    blooms(13.06*s,-16.349,.263,3.865)
    for(let x of s<0?[4.727,8.8]:[10.23])blooms(s*x,-16.413,.196,2.034)
    lamp(s===1?8.68:-7.31,-15.918)
    for(let j=-2;j<=2;j++)box(s*6+j*.683,-12.218,.028,.097,.087,.018,ochre,.785)
  }
 })
 // Brass sun fountain, six cast spouts and a sculpted crest.
 part('Tide fountain',[4.28,-5.971,0],()=>{
  for(let [z,r,h,c]of [[.06,2.02,.121,bone],[.171,1.872,.131,teal],[.307,1.778,.196,warm],[.424,1.82,.084,bone],[.484,1.664,.052,water]]){
    cyl(0,0,z,r,h,c,48,r,c===water?6:5,.22)
  }
  for(let [z,r,d,c]of [[.129,1.93,.047,gold],[.342,1.758,.036,teal],[.488,1.732,.084,ivory],[.552,.501,.058,ochre],[1.393,.823,.074,bone]])ring(0,0,z,r,d,c)
  cyl(0,0,.79,.45,.608,teal,16,.247);cyl(0,0,1.218,.263,.354,ochre,24,.863)
  cyl(0,0,1.419,.804,.098,water,32,.804,6)
  cyl(0,0,1.653,.237,.577,teal,12,.122)
  hoop(0,0,2.36,.481,.098,ochre);hoop(0,-.074,2.36,.462,.027,ivory)
  for(let j=0;j<12;j++){
   let a=j*tau/12
   box(.695*cos(a),0,2.36+.695*sin(a),.143,.099,.045,gold,[0,-a,0])
   let c=cos(a),s=sin(a)
   if(j%2===0){
    rod([.301*c,.301*s,1.194],[.781*c,.781*s,1.26],.117,ochre,10,.089)
    rod([.763*c,.763*s,1.257],[.797*c,.797*s,1.261],.106,teal,10,.108)
    curve([[.789*c,.789*s,1.258],[1.184*c,1.184*s,1.317],[1.449*c,1.449*s,.532]],.049,0x82e8fa,12,.034,7)
   }
   orb(c*1.452,s*1.452,.51,.121,.125,.031,0x9cecfc,1,0,0,0)
   orb(c*.196,s*.196,1.49,.163,.162,.069,0xc7fdff,1,0,0,0)
  }
 })
 part('Promenade plantings',[0,0,0],()=>{
   for(let s of sides){
    if(s===1){tree(10.667,1.421,.954);tree(11.436,-13.68,.698,true)}
    blooms(3.19+s*.733,-8.59,.2,1.355)
    if(s<0)tree(1.339,-9.191,.573)
    lamp(s===1?1.516:-3.199,-12.676);if(s>0)lamp(s*11.824,-3.9)
   }
   blooms(7.59,.843,.197,2.66)
 })
 part('Open water',[0,-16.95,0],()=>{
   for(let x=-336;x<336;x+=16)for(let y=-288;y<288;y+=16)quad([x,y,-1.01],[x+16,y,-1.01],[x+16,y+16,-1.01],[x,y+16,-1.01],water,14)
   for(let i=-8;i<=8;i++){
     const x=2.14*i
     if(i===2||i===3)continue
     cyl(x,0,.323,.104,1.041,teal);cyl(x,0,.89,.15,.095,ochre)
     if(i<8&&i!==1)for(let z of [.278,.779])rod([x,0,z],[x+2.14,0,z],.048,teal,10)
     if(i<8&&i!==1)for(let j=1;j<6;j++)cyl(x+j*.355,0,.539,.015,.521,ink,6)
   }
   box(-7.95,0,-.04,20.16,.84,.173,bone);box(13.296,0,-.04,9.478,.84,.173,bone)
   for(let i=0;i<7;i++){
     let x=[-14,-8,-1,14,21,29,39][i],y=-7-i%3*4,s=.619+rand()*.572
     orb(x,y,-.949,s*1.85,s*.583,s*.361,pick([coral,teal,ink]))
     box(x,y,-.709,3.174*s,.728*s,.131,bone)
     cyl(x,y,1.922*s-.732,.035,s*3.851,ink,7)
     triangle([x+.077,y,3.837*s-.767],[x+.078,y,-.467],[x+s*1.421,y,-.47],ivory)
     triangle([x-.076,y,2.565*s-.698],[x-.078,y,-.474],[x-s*1.177,y,-.478],i%2?gold:coral)
   }
 })
 part('Terrace steps',[-6.71,-9.52,0],()=>{
   const w=5.58
   for(let j=0;j<4;j++)box(0,0,.057+j*.123,w-j*.412,3.761-j*.472,.122,j%2?bone:0xe4a072,0,5)
   {
     const W=1.021,Y=1.011
     for(let s of sides){
      let X=s*1.979
      for(let u of sides)box(X+.243*u,Y,.917,.069,.067,.894,teal)
      for(let z of [.757,1.166,1.315])box(X,Y,z,.772,.065,.046,ochre)
      for(let i=0;i<3;i++)box(X,Y-.289+i*.118,.832,W,.114,.081,wood,0,2)
      box(X,Y,1.069,W,.103,.338,wood,0,2)
     }
   }
   for(let i=0;i<2;i++)for(let s of sides){
    const x=2.552*s,y=i*3.26-1.632
    cyl(x,y,.539,.249,.912,teal,12,.325)
    for(let z of [.487,1.017])cyl(x,y,z,.354,.087,ochre)
    orb(x,y,1.253,.378,.369,.394,green,3)
   }
   for(let s of sides){
    const X=1.58*s
    cyl(X,.124,2.019,.134,3.147,teal,14)
    for(let z of [.619,.979,2.989,3.529])cyl(X,.124,z,.193,.091,ochre)
    cylinderTrim(X)
    function cylinderTrim(x){
      cyl(x,.124,3.663,.251,.282,ink,10,.104)
      orb(x,.124,3.849,.084,.084,.096,gold)
    }
   }
   for(let r of [1.474,1.592,1.767])arc([0,.124,2.241],r,0,PI,40,r===1.592?.142:.049,r===1.592?teal:ochre)
   for(let j=1;j<12;j++){
    let a=j*PI/12
    orb(1.587*cos(a),-.029,2.241+1.587*sin(a),.064,.059,.064,bone,1,0,0,0)
   }
   for(let z of [.567,.827])box(0,.793,z,2.535,.161,.12,teal)
   blooms(0,.97,.889,2.681,tile)
 })
 shores(k)
 lighting(T,k)
 const hotelViews=hotel(T,k),beachViews=beach(T,k),cityViews=downtown(T,k)
 viaduct(T,k)
 palmstrip(T,k,circuit)
 landmarks(T,k)
 traffic(k)
 const highViews=highcity(T,k)
 interiors(T,k)
 revealCity(T,k)
 installAtmosphere(T,k)

 const sections=[
 ['Circuit',roadViews()],...(highViews.length?[['HighCity',highViews]]:[]),
 ['Map',[
  ['overview','Station waterfront',[-20,-114,90],[-14,-8,2],41.5,'Walk through the hotel to the beach or follow the curving street uphill into downtown.',[-130,-20,118],[-29,-9,5],58]
 ]],
 ['Plaza',[
  ['plaza','Station plaza',[6.841,-34.14,23.65],[0,-4.852,.843],42,'The railway, café, fountain and waterfront share one continuous plaza.',[11,-32,24],[0,-.75,1.6],57],
  ['clock','Clock plaza',[.223,-5.585,1.59],[0,4.62,2.42],50,'The clock, tram and luggage cart mark the entrance to the station.',[.65,-10,2.27],[0,4,2.39],51],
  ['platform','East platform',[1.192,.832,1.503],[-1.421,5.223,1.383],47,'A cross-platform angle for arrivals and the first silence.',[1.321,.947,1.577],[-.727,4.32,1.97],59],
  ['board','Words left',[6.923,-1.142,1.944],[7.478,3,2.095],50,'Separate 3D rows let the count change between shots.',[7.471,-5.147,2.173],[7.478,3,2.153],55],
  ['coffee','First Cup',[-6.918,-6.954,2.269],[-6.537,.32,2.119],45,'The café has room for a barista to work behind the counter.',[-6.464,-8.34,2.077],[-6.541,.079,2.14],68],
  ['counter','Breakfast counter',[-7.608,-3.381,1.645],[-6.89,-.274,1.64],41,'A close angle for serving coffee, pointing and silent orders.',[-8.672,-3.243,1.711],[-7.888,-.229,1.578],49],
  ['fountain','Sun fountain',[8.441,-7.71,1.533],[4.28,-5.977,1.08],45,'The open steps and jets frame the crowd’s reactions.',[8.441,-7.71,1.533],[4.28,-5.977,1.08],59],
  ['market','Shore Road',[8.68,-13.17,1.834],[10.38,-6.1,2.879],63,'The shops along the east side lead past the downtown turn to the station.',[9.41,-13.6,1.382],[10.17,-5.63,2.32],54],
  ['arch','Garden arch',[-4.557,-14.701,1.78],[-6.594,-9.303,1.816],52,'A sheltered lookout for the promise and its callback.',[-6.877,-15.543,1.501],[-6.73,-9.379,1.896],61],
  ['waterfront','Harbour rail',[-6.362,-13.506,2.211],[.784,-19.841,1.541],46,'Face the sailboats for a quieter conversation.',[-1.386,-12.343,1.854],[0,-17.784,1.31],55]
 ]],
 ['Hotel',hotelViews],['Beach',beachViews],['Downtown',[
   ['gate','Bayshore gate',[7.41,-8.62,1.64],[14.11,-7.48,2.809],57,'The city road starts between the two shops on the east side of the fountain.',[8.031,-7.929,1.47],[14.215,-7.48,2.412],69],
   ...cityViews
 ]]
 ]
 return sections.flatMap(([district,list])=>list.map(([id,name,eye,aim,fov,description,portraitEye,portraitAim,portraitFov])=>({id,name,eye,aim,fov,description,portraitEye,portraitAim,portraitFov,district})))
}
