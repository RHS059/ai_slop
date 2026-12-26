import fs from 'node:fs';
import {make,zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './week/shapes.mjs';
const tan='#e6c18d',amber='#c38140',pine='#21615e',ocean='#0b4054',coral='#cc4528',cloud='#f3f4e6',inkblue='#1b3346',sky='#7ec1ce';
const svg=(label,x,y,z,w,h,bg,fg)=>sign(label,w,h,bg,fg).map(([g,a,b,c,...tail])=>[g,a+x,b+y,c+z,...tail]);
const pair=fn=>[-1,1].flatMap(fn);
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).flat();
const road=()=>[bx(0,-.135,0,36,.26,34,'#776d66'),...seq(22,i=>seq(19,j=>[bx((j-9)*1.2+(i%2)*.6,-.018,(i-10)*.7,1.188,.048,.686,['#cabbad','#cdc3b2','#c5bbaa','#c3b7a5'][(i+13*j)%4])]))];
const column=(x,z)=>[bx(x,.146,z,.57,.29,.57,tan),bx(x,.37,z,.47,.17,.47,cream),cy(x,1.82,z,.208,2.77,cream,zero,.225,10),bx(x,3.2,z,.52,.23,.52,tan),bx(x,3.37,z,.63,.17,.63,cream)];
function place(id,parts){
 make('SET_'+id,parts);
 const file='key/studio/models/week/SET_'+id+'.glb',dest='key/studio/models/places/'+id+'.glb';
 if(fs.existsSync(dest)&&fs.readFileSync(file).equals(fs.readFileSync(dest)))fs.unlinkSync(file);else fs.renameSync(file,dest);
}
function bank(){
 place('bank_front',[...road(),bx(0,3.2,-4.5,26,6.4,2.6,'#c0aa85'),
 ...seq(14,i=>[bx(0,.244+i*.46,-3.2,24,.447,.14,i%3===0?'#dfd2b3':'#eddab7')]),
 ...pair(s=>[...column(1.41*s,-2.13),...column(3.92*s,-2.13),...column(6.42*s,-2.13),
 bx(s*2.64,1.75,-3.07,1.54,2.71,.34,navy),bx(s*2.64,1.75,-2.88,1.33,2.5,.08,sky),
 bx(s*2.64,1.75,-2.8,.07,2.5,.07,navy),bx(s*2.64,1.81,-2.8,1.4,.07,.07,navy),bx(s*2.64,.42,-2.79,1.72,.18,.35,tan)]),
 bx(0,1.42,-2.76,2.58,2.84,.88,inkblue),
 ...pair(s=>[bx(s*.586,1.28,-2.29,1.09,2.56,.1,'#267290'),bx(s*.586,.512,-2.21,.86,.77,.08,ocean),
 bx(s*.586,1.659,-2.203,.86,1.244,.08,'#71aac1'),bx(s*.142,1.22,-2.12,.06,.48,.09,gold)]),
 bx(0,3.52,-2.46,15,.21,1.86,cream),bx(0,3.8,-2.65,15,.49,1.49,tan),
 ...svg('BANK',0,2.985,-1.998,2.48,.68,'#132c45','#ffdd80')]);
}
function press(){
 place('press',[...road(),
 bx(0,1.66,-2.87,13.6,3.38,1.52,pine),bx(0,1.42,-2.05,11.8,2.33,.13,ocean),
 ...seq(3,row=>[bx(0,.69+row*.612,-1.9,11.2,.079,.49,tan),
 ...seq(17,i=>{const x=(i-8)*.632,y=1+row*.612,c=[ocean,coral,blue,green,amber][(i+2*row)%5];
 return [bx(x,y,-1.789,.535,.535,.09,cloud),bx(x,y+.171,-1.735,.47,.093,.022,c),bx(x-.114,y-.055,-1.733,.24,.246,.024,i%2?sky:tan),...seq(4,j=>[bx(x+.125,y+.044-j*.068,-1.73,.165,.022,.022,'#615b52')])]})]),
 bx(0,.52,-1.74,12,.94,.55,pine),bx(0,1.001,-1.706,12,.081,.659,amber),
 ...pair(s=>[bx(s*1.41,1.414,-1.87,.145,2.84,.35,'#f5d58b'),bx(s*3.64,1.414,-1.87,.145,2.84,.35,'#f5d58b')]),
 ...seq(29,i=>[bx((i-14)*.443,3.378,-1.82,.445,.088,1.377,i%2?cream:coral,[-.28,0,0]),bx((i-14)*.443,3.089,-1.186,.445,.187,.076,i%2?cream:coral)]),
 ...svg('ODDTOWN DAILY',0,2.793,-1.587,2.73,.492,ocean,cream)]);
}
if(process.argv.includes('T01')){bank();press()}
// This street continues the sled's 1:8 grade behind the edge of the custom ramp.
function tree(x,y,z,r=1){
 return [cy(x,y+.847*r,z,.128*r,1.72*r,brown,zero,.152*r,7),
 ...seq(3,i=>[cy(x,y+(1.56+i*.485)*r,z,.12*r,1.24*r,['#266942','#418752','#76a340'][i],zero,(.978-i*.152)*r,7)])];
}
function villa(x,y,z,color){
 return [bx(x,y+1.7,z,3.48,3.42,3.68,color),bx(x,y+3.48,z,3.79,.19,3.94,cream),cy(x,y+4.21,z,.18,1.38,inkblue,[0,Math.PI/4,0],2.87,4),
 bx(x,y+.947,z+1.87,.9,1.9,.18,pine),bx(x,y+.965,z+1.982,.768,1.74,.072,ocean),disc(x+.266,y+.86,z+2.067,.056,.066,gold),
 ...pair(s=>seq(2,i=>[bx(x+1.095*s,y+1.24+i*1.343,z+1.889,.858,.958,.144,cream),bx(x+1.095*s,y+1.24+i*1.343,z+1.98,.745,.814,.054,sky),bx(x+1.095*s,y+1.24+i*1.343,z+2.011,.054,.814,.038,cream)]))];
}
function hill(){
 const tilt=[.125,0,0],q=z=>.336-z*.12566;
 place('hill',[
 bx(0,-.17,1,55,.342,57,'#488448'),
 bx(0,-.048,0,10,.108,24,'#756e64'),
 bx(0,q(-6.91)-.06,-6.91,3.99,.12,11.4,'#565e64',tilt),
 ...pair(s=>[
 bx(s*7.2,.38,-7,10,.31,18,'#71a449',tilt),
 bx(s*2.265,q(-6.91)-.07,-6.91,.57,.21,11.4,'#e6cda6',tilt),
 bx(s*1.791,q(-6.91)+.003,-6.91,.089,.017,11.4,'#e2c680',tilt),
 ...seq(5,i=>[bx(s*1.521,.01,i*1.27-.879,.106,.011,.647,'#eee0bb')]),
 ...seq(6,i=>[bx(s*2.13,.015,i*1.21-.729,.349,.236,1.18,'#dfc698')]),
 ...seq(5,i=>[bx(s*2.56,q(-2.765-2.072*i)+.375,-2.765-2.072*i,.117,.79,.117,amber),bx(s*2.56,q(-2.765-2.072*i)+.838,-2.765-2.072*i,.157,.156,.157,cream)]),
 bx(s*2.56,q(-6.91)+.678,-6.91,.126,.126,8.53,brown,tilt),
 ...tree(s*3.7,.39,-4.37,1.61),...tree(s*6.2,.17,-2.32,1.33),
 ...villa(s*4.95,1.144,-9.67,s>0?'#f1ab5b':'#9ec4b5'),
 ...villa(s*8.98,.57,-6.65,s>0?'#bd5859':'#ddb168'),
 ...tree(s*2.425,1.589,-11.42,1.21),...tree(s*8.7,1.458,-12.7,1.96)]),
 ...villa(0,1.719,-15.17,'#ee9c72'),
 bx(0,1.824,-14.11,6,.126,3.42,'#d6b792'),bx(0,.868,-14,6,1.745,3.38,'#987653'),
 ...seq(6,i=>[bx((i-2.5)*.302,-.024,-7.063,.123,.019,5.77,cream)])]);
}
if(process.argv.includes('T02'))hill()
const honey='#cc864a',walnut='#87492b',mustard='#e4ad46',aqua='#4f9b98',mint='#96c4ac',greige='#baa89d';
function dining(){
 const floor=[bx(0,-.091,0,18,.17,14,walnut),...seq(35,i=>seq(7,j=>[bx((j-3)*2.8+(i%2)*1.4,-.019,(i-17)*.39,2.79,.044,.38,['#cf925e','#c7834f','#d18c50','#cc8850'][(i+j*3)%4])]))];
 const wall=z=>[bx(0,3.5,z-.15,17,7,.3,'#f3c788'),bx(0,.51,z,17,1.02,.045,pine),...seq(56,i=>[bx((i-28)*.29,.51,z+.03,.267,.96,.038,'#367973')]),bx(0,1.01,z+.036,17,.088,.093,walnut),bx(0,.07,z+.059,17,.137,.08,walnut)];
 const window=(x,z)=>[bx(x,2.193,z,1.72,1.98,.12,walnut),bx(x,2.193,z+.066,1.54,1.823,.05,'#9ad5dc'),bx(x,1.54,z+.099,1.54,.49,.02,'#8bb756'),bx(x,2.193,z+.119,.071,1.861,.066,cream),bx(x,2.193,z+.119,1.56,.067,.066,cream),bx(x,1.186,z+.059,1.87,.133,.326,cream),bx(x,3.22,z+.055,1.87,.17,.244,cream)];
 const stools=(x,z)=>[bx(x,.768,z,2.15,.09,.81,honey),...pair(s=>[bx(x+s*.78,.34,z,.136,.763,.73,walnut),bx(x,.4,z+s*.694,2.01,.114,.33,walnut),...pair(t=>[bx(x+t*.798,.2,z+s*.694,.118,.375,.28,walnut)])])];
 const light=(x,y,z)=>[cy(x,y+1,z,.016,1.87,inkblue),cy(x,y,z,.094,.219,coral,zero,.345,12),bl(x,y-.109,z,.206,.183,.206,'#fff4bc')];
 place('porch',[...floor,...wall(-.994),...pair(s=>[...window(s*2.893,-.971),bx(s*1.352,1.12,-.911,.185,2.24,.141,walnut),bx(s*1.352,1.095,-.828,.122,2.19,.036,honey)]),bx(0,2.203,-.903,2.89,.193,.159,walnut),bx(0,2.305,-.861,3.131,.067,.217,honey),
 bx(0,1.124,-.925,2.574,2.103,.069,'#e8b368'),bx(0,.111,-.891,2.555,.134,.066,walnut),...light(1.936,2.843,-.117),...light(-1.936,2.843,-.117)]);
 place('canteen',[...floor,...wall(-4.6),...seq(7,i=>window((i-3)*2.17,-4.55)),...seq(5,i=>light((i-2)*1.822,2.97,-2.96)),...seq(5,i=>stools((i-2)*2.56,-3.01)),...pair(s=>stools(s*3.38,-.223)),bx(0,3.573,-4.37,17,.249,.49,walnut)]);
}
function cookroom(){
 const tiles=(n,d,h,f)=>seq(n,i=>seq(d,j=>[f(i,j,(i+j)%2)]));
 const pot=(x,z,c)=>[cy(x,1.157,z,.25,.296,c),cy(x,1.317,z,.263,.029,gray),cy(x,1.354,z,.06,.069,inkblue),...pair(s=>[bx(x+s*.27,1.228,z,.177,.045,.094,inkblue)])];
 const pan=(x,h,c)=>[disc(x,h,-2.192,.236,.1,c),disc(x,h,-2.123,.196,.047,'#434d56'),bx(x,h+.345,-2.199,.07,.37,.078,inkblue)];
 const jar=(x,h,c,z=-2.01)=>[cy(x,h+.14,z,.108,.28,c),cy(x,h+.303,z,.119,.046,honey),bx(x,h+.14,z+.109,.125,.116,.016,cream)];
 place('kitchen',[
 bx(0,-.12,0,16,.2,14,greige),...tiles(33,27,0,(i,j,b)=>bx((i-16)*.505,-.018,(j-13)*.505,.495,.044,.495,b?'#69a3a1':'#e2e0c9')),
 bx(0,3.133,-2.55,16,6.27,.337,aqua),...tiles(42,12,0,(i,j,b)=>bx((i-21)*.37,.25+j*.25,-2.395,.365,.244,.099,b?'#b7e3d2':'#cde7d5')),
 bx(0,.47,-1.976,16,.941,.865,pine),bx(0,.964,-1.927,16,.095,1.015,cream),
 ...seq(18,i=>[bx((i-8.5)*.82,.491,-1.517,.796,.819,.077,aqua),bx((i-8.5)*.82,.751,-1.467,.253,.056,.077,gold)]),
 bx(0,.521,-1.854,1.52,.994,.794,gray),bx(0,.448,-1.429,1.267,.542,.069,inkblue),bx(0,.741,-1.37,1.234,.066,.123,gray),...seq(5,i=>[disc((i-2)*.249,.88,-1.436,.058,.104,i?'#293445':coral)]),
 ...pot(.416,-1.775,coral),...pot(-.43,-1.79,gray),bx(0,2.448,-2.192,2.593,.053,.096,inkblue),
 ...pan(-.773,1.86,walnut),...pan(-.095,1.894,gray),...pan(.629,1.919,honey),
 ...pair(s=>[bx(s*2.59,1.719,-2.08,2.48,.111,.569,honey),...seq(6,i=>jar(s*(1.655+i*.339),1.776,[coral,mustard,pine,cream,aqua,inkblue][i])),...seq(3,i=>jar(s*(1.147+i*.302),1.01,[mustard,cream,coral][i],-1.701))]),
 bx(0,2.879,-1.969,2.847,.224,.856,gray),bx(0,3.619,-2.01,1.743,1.454,.671,'#739096')]);
}
if(process.argv.includes('T03')){dining();cookroom()}
