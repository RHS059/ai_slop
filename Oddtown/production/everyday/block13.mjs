import fs from 'node:fs';
import {make,bx,bl,cy,disc,ring,image,ink,panel,sign,loadImage,gold,navy,blue,cream,white,green,brown,black,red,ice,wood,zero} from './week/shapes.mjs';
const pine='#235764',teal='#2d8a93',sky='#92d3e2',wheat='#f3bd76',coral='#ce5b42',peach='#efe1bd',road='#616876',grass='#80b559',pave='#c9baa7',winter='#e1f1f7';
const pair=f=>[-1,1].flatMap(f), seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
const label=(t,x,y,z,w,h,bg=pine,fg=cream)=>sign(t,w,h,bg,fg).map(([g,a,b,c,...r])=>[g,a+x,b+y,c+z,...r]);
function place(id,a){
 make('SET_'+id,a);
 const f='key/studio/models/week/SET_'+id+'.glb',d='key/studio/models/places/'+id+'.glb';
 if(fs.existsSync(d)&&fs.readFileSync(f).equals(fs.readFileSync(d)))fs.unlinkSync(f);else fs.renameSync(f,d)
}
const ground=(c,h=.003)=>[bx(0,h-.11,0,68,.22,68,c)];
const win=(x,y,z,w=1.2,h=1.4,gl=sky)=>[bx(x,y,z,w+.19,h+.18,.15,cream),bx(x,y,z+.088,w,h,.064,gl),bx(x,y,z+.134,w,.06,.053,white),bx(x,y,z+.134,.062,h,.054,white),bx(x,y-h/2-.113,z+.07,w+.32,.123,.28,cream)];
function house(x,y,z,c,night=false,snow=false){
 return [bx(x,y+1.991,z-2,6.61,4,4,c),bx(x,y+.15,z,6.62,.318,.109,pine),
 bx(x,y+4,z-1.88,6.96,.211,4.69,cream),cy(x,y+4.857,z-1.88,.19,1.52,snow?winter:pine,[0,Math.PI/4,0],4.71,4),
 bx(x+1.8,y+4.88,z-2.1,.569,1.82,.57,brown),
 bx(x,y+1.24,z+.127,1.691,2.52,.249,cream),bx(x,y+1.211,z+.27,1.42,2.433,.107,pine),bx(x,y+1.765,z+.347,1.022,.917,.092,night?gold:sky),
 bx(x,y+.623,z+.338,1.094,.811,.073,teal),disc(x+.533,y+1.093,z+.437,.084,.087,gold),
 ...pair(s=>[...win(x+2.08*s,y+1.389,z+.063,1.38,1.49,night?'#ffe597':sky),...win(x+2.08*s,y+3.234,z+.063,1.38,.87,night?'#ffa659':sky)])]
}
function tree(x,z,k=1,y=0,snow=false,leaf=grass){
 return [cy(x,y+.8*k,z,.112*k,1.6*k,brown,zero,.167*k,7),
 ...seq(3,i=>[cy(x,y+(1.65+i*.535)*k,z,.047*k,1.34*k,i===1?green:leaf,zero,(1.04-i*.154)*k,7),
 ...(snow?[cy(x,y+(1.818+i*.535)*k,z,.044*k,1.13*k,winter,zero,(.94-i*.164)*k,7)]:[])])];
}
function fence(s,x,z,n=12) {
 return [...seq(n,i=>[bx(x+s*i*.372,.491,z,.31,.98,.12,'#cf995d'),cy(x+s*i*.372,1.041,z,.025,.141,wood,[0,.785,0],.199,4)]),bx(x+s*.372*(n-1)/2,.75,z+.088,n*.372,.087,.089,'#99612d'),bx(x+s*.372*(n-1)/2,.23,z+.088,n*.372,.087,.089,'#99612d')]
}
function facade(name,z=-2.2,c=coral,base=0){
 return [bx(0,base+3,z-1,19,6,2,c),bx(0,base+.257,z,19,.526,.137,pine),
 bx(0,base+1.234,z+.091,2.533,2.472,.21,cream),
 ...pair(s=>[bx(s*.54,base+1.137,z+.224,1.04,2.271,.115,pine),bx(s*.546,base+1.492,z+.307,.826,1.213,.074,sky),bx(s*.142,base+1.065,z+.368,.079,.314,.098,gold),
 ...seq(3,i=>[...win(s*(2.716+2*i),base+1.457,z+.125,1.224,1.479),...win(s*(2.716+2*i),base+4.649,z+.125,1.224,1.479)]),
 bx(s*1.534,base+1.578,z+.248,.245,3.17,.49,cream)]),
 bx(0,base+3.461,z+.22,19,.207,.631,peach),...label(name,0,base+2.836,z+.514,2.72,.632,pine,white)]
}
function move(shot,eye,target,fov){
 Object.assign(shot.camera,{endEye:eye,endTarget:target,endFov:fov});shot.dynamicCamera=true
}
export async function block(p,tag){
 if(tag==='T13')street(p);
 if(tag==='T14')trail(p);
 if(tag==='T15')mirror(p);
 if(tag==='T16')compact(p);
 if(tag==='T17')vault(p);
 if(tag==='T18')leaves(p);
 if(tag==='T19')sliding(p);
 if(tag==='T20')pancake(p);
 if(tag==='T21')await light(p);
}
function street(p){
 place('corner13',[...ground(grass),bx(0,-.045,0,5.24,.111,46,road),bx(0,-.04,-2.02,34,.11,3.511,road),
 ...pair(s=>[...seq(13,i=>[bx(2.53*s,.021,i-2,.066,.012,.611,cream)]),...tree(s*2.967,-5.23,1.19)]),
 ...house(-1.996,0,-5.931,'#3c92c6'),...house(5.176,0,-5.97,coral),...tree(-5.667,-4.757,2.1),
 ...seq(8,i=>[bx((i-3.5)*.579,.023,-1.12,.381,.019,1.02,peach)])]);
 place('civic13',[...ground(pave),...facade('TOWN HALL',-2.11),bx(0,-.06,1.89,39,.142,2.97,road)]);
 place('route13',[...ground(grass),
 bx(0,-.043,1.106,4.193,.106,3.992,road),
 bx(0,-.024,1.106,2.014,.099,1.911,pave),
 ...pair(s=>[bx(s*2.094,.044,1.106,.136,.081,4.227,pave),bx(0,.044,1.106+s*1.999,4.227,.081,.14,pave),
 ...seq(6,i=>[bx(s*1.958,.017,(i-2.5)*.584+1.106,.031,.012,.321,cream),bx((i-2.5)*.59,.017,1.106+s*1.889,.321,.012,.031,cream)]),
 ...seq(4,i=>[...tree(2.695*s,-1+i*1.396,.563),...tree((i-1.5)*1.3,1.106+s*2.814,.528)])])]);
 const s=p.shots;s[5].lighting='day';
 [7,8,9,10,11,12,13].forEach(i=>s[i].camera.fov=i===7?51:46);
 make("T13_rule",[bx(0,-1.14,-.041,.067,2.28,.07,navy),...sign("NO LEFT TURNS",1.713,.452,red,white)]);
 move(s[0],[1.422,2.403,6.684],[-.39,1.388,-.43],43);
 move(s[8],[.15,10.07,1.932],[0,.328,1.09],41);
 make('T13_map',[panel(0,0,0,1.218,.867,image(640,485,(g,w,h)=>{
 g.fillStyle=cream;g.fillRect(0,0,w,h);ink(g,'ODDTOWN SHORTCUTS',320,57,568,73,navy);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){g.fillStyle=[green,blue,'#ff963b',navy][(i+5*j)%4];g.fillRect(38+i*205,110+j*127,145,78)}
 g.strokeStyle=red;g.lineWidth=16;g.lineJoin='round';g.beginPath();
 for(const [x,y] of [[212,442],[212,212],[418,212],[418,341],[311,341]])g.lineTo(x,y);
 g.stroke();ink(g,'X',310,335,46,70,red)}))]);
}
function winterLane(){
 return [...ground(winter),...pair(s=>[...house(s*3.81,0,-7.38,s>0?coral:teal,false,true),...tree(s*2.01,-4.773,1.49,0,true), ...tree(s*4.934,-3.47,1.05,0,true),...tree(s*7.01,-2.04,2.11,0,true),
 ...seq(6,i=>[bl((2.223+.78*i)*s,.003,-3.75+.15*Math.cos(i),1.121,.39+.14*Math.sin(i),1.119,winter)])])];
}
function trail(p){
 make('T14_run',[bx(0,.28,0,2.067,.11,4.59,ice,[.125,0,0]),...pair(s=>[bx(s*.99,.34,0,.082,.19,4.51,red,[.125,0,0]),bx(s*.69,.339,0,.075,.015,4.49,'#accfdd',[.125,0,0])])]);
 make('T14_redSled',[...seq(7,i=>[bx((i-3)*.145,.079,0,.14,.073,1.976,'#c88339')]),...pair(s=>[bx(s*.539,.154,-.046,.078,.218,1.926,red),bx(s*.456,.012,0,.057,.052,1.871,navy),bx(s*.456,.079,1.013,.057,.052,.237,navy,[-.644,0,0])]),bx(0,.136,.939,1.163,.226,.096,red),bx(0,.186,1.014,1.234,.061,.082,gold)]);
 p.assets.lane='./models/week/T14_run.glb';p.assets.sled='./models/week/T14_redSled.glb';
 const endRide=p.shots[13];endRide.camera={eye:[1.94,2.083,6.524],target:[0,.959,1.102],fov:43};
 move(endRide,[2.771,2.12,6.621],[.004,.868,2.153],45);
 p.shots[4].camera.fov=47;
 place('road14',[...winterLane(),bx(0,-.049,-.09,36,.117,4.28,'#a7bfc9'),
 ...pair(s=>[...seq(11,i=>[bx((i-5)*1.43,.014,s*1.887,.855,.014,.084,white)])])]);
 const tilt=[.125,0,0];
 place('hill14',[...ground(winter),bx(0,1.016,-6.43,32,.551,10.8,winter,tilt),
 bx(0,1.195,-6.46,2.061,.162,10.47,ice,tilt),...house(0,1.932,-13.22,coral,false,true),
 ...pair(s=>[bx(s*.99,1.324,-6.41,.082,.19,10.52,red,tilt),...seq(4,i=>[...tree(s*(2.88+i%2),-1.89-i*2.68,1.18+.31*(i%2),.57+.366*i,true)]),
 ...seq(7,i=>[cy(s*1.416,.712+.163*i,-1.916-i*1.293,.053,.759,wood),cy(s*1.416,1.09+.163*i,-1.916-i*1.293,.067,.119,red)])])]);
 place('steps14',[...ground(winter),...facade('SHELTER',-2.46,coral,.633),
 bx(0,.321,-1.585,9,.669,1.776,pave),
 ...seq(6,i=>[bx(0,.012+.053*i,1.652-.428*i,1.219,.025+.106*i,.437,'#5e758a')]),
 ...pair(s=>[...tree(s*3.84,-1.175,1.082,.388,true),...seq(6,i=>[bx(s*.735,.068+.053*i,1.652-.428*i,.197,.132+.106*i,.435,teal),bx(s*.735,.147+.106*i,1.652-.428*i,.206,.052,.434,winter)])])]);
 const s=p.shots;
 // One continuous climb, from the first thawing brick to the landing.
 const rise=s[10],low=s[9],begin=low.start;
 for(const a of rise.subjects)for(const k of a.keys||[])k.frame=begin+Math.round((k.frame-rise.start)*(rise.end-begin-1)/(rise.end-rise.start-1));
 rise.start=begin;
 const cam=rise.camera;rise.camera=low.camera;
 move(rise,cam.eye,cam.target,cam.fov);
 s.splice(9,1);
 move(s[2],[.42,1.56,5.729],[.084,.792,1.31],45);
 move(s[6],[.322,3.592,4.177],[0,.673,.746],44);
}
function mirror(p){
 const tiles=(n,m,f)=>seq(n,i=>seq(m,j=>f((i-(n-1)/2)*.375,j*.375,(i+j)%2)));
 place('wash15',[...ground('#427083'),bx(0,2.817,-1.43,12,5.68,.239,'#46747e'),
 ...tiles(27,12,(x,y,q)=>[bx(x,y+.19,-1.3,.368,.368,.118,q?'#a8d4cf':'#beded8')]),
 ...tiles(25,16,(x,z,q)=>[bx(x,-.027,z-1.137,.369,.072,.369,q?'#eddfbe':'#efd2a8')]),
 ...pair(s=>[bx(s*2.013,1.65,-1.138,.986,.041,.209,gray15),bx(s*2.013,1.017,-1.036,.623,1.111,.098,s<0?coral:teal),bx(s*2.013,1.486,-.971,.626,.076,.044,cream),
 ...win(s*3.41,2.37,-1.17,1.069,1.488)]),bx(0,2.796,-1.022,1.356,.189,.344,cream),bx(0,2.785,-1.022,1.417,.066,.387,white)]);
 make('T15_table',[bx(0,.447,0,1.862,.866,.864,teal),bx(0,.883,0,1.994,.072,1.107,cream),
 bx(0,.923,.113,1.224,.031,.568,gray15),bx(0,.94,.113,1.147,.011,.459,sky),
 ...pair(s=>[bx(s*.453,.441,.446,.853,.762,.088,'#67b8ae'),disc(s*.168,.63,.544,.056,.118,gold)])]);
 place('awning15',[...ground('#9baeb4'),...facade('SHELTER',-1.479,coral),
 ...pair(s=>[...tree(s*4.36,-.686,1.131,0,true),
 ...seq(7,i=>[bl(s*(1.86+i*.414),.016,-.586+.11*i,.921,.296,.966,winter)])])]);
 place('snow15',winterLane());
 for(const s of p.shots)if(s.stage==='wash15')s.lighting='indoor';
 const s=p.shots;
 s[6].camera.fov=47;s[7].camera.fov=50;s[9].camera.fov=56;s[10].camera.fov=49;
 move(s[1],[-.326,1.663,5.86],[.062,1.067,.27],45);
 move(s[9],[.735,3.107,5.336],[0,1.869,0],51);
 move(s[12],[.51,1.686,4.773],[.351,1.154,.244],44);
}
const gray15='#78929b';
function vault(p){
 place('vault17',[...ground(pave),bx(0,3,-1.579,21,6,.31,'#bec5c3'),
 ...seq(21,i=>seq(13,j=>[bx((i-10)*1.22+(j%2)*.61,j*.433+.217,-1.438,1.209,.417,.081,'#e3d7b8')])),
 disc(0,1.488,-1.274,1.55,.41,'#22465b'),disc(0,1.488,-1.067,1.468,.132,'#658295'),
 ring(0,1.488,-.963,1.364,.051,'#344556'),ring(0,1.488,-.979,1.171,.034,'#9eb5c1'),
 disc(0,1.488,-.952,.591,.115,'#3c596e'),disc(0,1.488,-.872,.469,.099,'#7892a1'),
 disc(0,1.488,-.766,.136,.164,'#344556'),
 ...seq(18,i=>[disc(1.274*Math.sin(i*Math.PI/9),1.488+1.274*Math.cos(i*Math.PI/9),-.953,.041,.108,'#14374b')]),
 ...pair(s=>[bx(s*1.571,1.491,-1.163,.227,1.969,.481,'#445663'),...pair(t=>[cy(s*1.57,1.49+t*.751,-1.002,.103,.317,'#98a8a9')])])]);
 make('T17_cart',[bx(0,.839,.014,2.174,.097,.897,teal),bx(0,.331,0,2.019,.128,.813,teal),bx(0,.706,.391,.129,.271,.119,navy),
 ...pair(s=>[...pair(t=>[bx(s*.926,.501,t*.339,.095,.624,.086,pine),disc(s*.941,.162,t*.355,.159,.126,black),disc(s*.941,.162,t*.355,.087,.168,cream)])])]);
 p.assets.T17_cart='./models/week/T17_cart.glb';p.assetKinds.T17_cart='prop';
 for(const i of [12,13])for(const a of p.shots[i].subjects)if(a.asset==='T17_table')a.asset='T17_cart';
 for(const i of [8,9,10,12,14,16])p.shots[i].camera.fov=49;
 for(const q of p.shots)if(q.stage==='vault17')q.lighting='indoor';
 const s=p.shots;
 s[0].camera={eye:[.072,1.713,2.216],target:[0,1.527,-.51],fov:39};
 move(s[0],[.029,1.893,5.409],[0,1.637,-.56],43);
 move(s[4],[.849,2.92,4.83],[.21,1.104,.433],46);
 move(s[13],[.209,1.649,5.632],[0,1.105,.326],48);
}
function timber(){
 return [...ground('#a86032',-.016),...seq(32,i=>seq(6,j=>[bx((j-2.5)*2.08+(i%2)*1.04,-.025,(i-16)*.37,2.07,.054,.361,['#dc9761','#d48c54','#dea05a','#d49466'][(i+j*3)%4])]))];
}
function parlour(z,c,hall=false){
 return [...timber(),bx(0,3,z-.13,15,6,.245,c),bx(0,.531,z,15,1.062,.079,peach),
 ...seq(47,i=>[bx((i-23)*.317,.531,z+.053,.278,.936,.043,cream)]),
 bx(0,1.063,z+.117,15,.093,.131,wood),bx(0,.09,z+.128,15,.179,.125,brown),
 ...pair(s=>[...win(s*2.284,2.156,z+.13,1.563,1.924),...(hall?[bx(1.618*s,1.28,-2.246,.274,2.569,4.07,wheat),bx(1.618*s,2.602,-2.259,.327,.149,4.22,cream),bx(s*1.619,1.28,-.222,.314,2.57,.14,brown)]:[])]),
 ...(hall?[bx(0,1.261,z+.163,2.057,2.534,.14,cream),bx(0,1.211,z+.262,1.783,2.422,.119,teal),disc(-.616,1.075,z+.377,.072,.089,gold)]:[])];
}
function crate(x,z,h=.684){return[bx(x,h/2,z,.79,h,.62,'#c3864f'),bx(x,h/2,z,.162,h+.013,.633,'#f1cf9d'),bx(x-.191,h*.672,z+.324,.21,.135,.016,cream)]}
function compact(p){
 make('T16_fort',[bx(0,.845,0,2.327,.065,.951,blue),bx(0,.427,-.473,2.291,.81,.051,blue),
 ...seq(12,i=>[bx(-1.05+.19*i,.432,-.436,.093,.82,.039,'#18c9eb'),bx(-1.05+.19*i,.851,0,.093,.079,.966,'#18c9eb')]),
 ...pair(s=>[bx(s*1.125,.409,.017,.055,.812,.913,blue),...pair(t=>[bx(1.044*s,.399,.391*t,.107,.796,.109,wood)])])]);
 p.assets.T16_fort='./models/week/T16_fort.glb';p.assetKinds.T16_fort='prop';
 for(const i of [15,16])for(const a of p.shots[i].subjects)if(a.asset==='T16_table')a.asset='T16_fort';
 for(const i of [0,6,8,9,12,16])p.shots[i].camera.fov=49;
 place('old16',[...parlour(-2.759,'#6dbba5'),...crate(-1.424,-1.711),...crate(1.44,-1.89,.93),...crate(2.181,-1.361),...win(0,2.163,-2.662,1.831,1.913)]);
 place('new16',[...parlour(-1.897,'#e2b971'),...crate(-1.876,-1.347),...crate(-2.601,-1.029,.85)]);
 place('hallway16',parlour(-4.454,'#7886b6',true));
 place('veranda16',[...timber(),...house(0,0,-1.612,'#d88f48'),...pair(s=>[bx(s*1.53,1.464,-.447,.201,2.951,.201,white),bx(s*1.53,.458,-.447,.327,.934,.37,pine)]),bx(0,2.977,-.63,7.342,.169,2.887,pine)]);
 place('yard16',[...ground('#92bb5d'),...house(-2.857,0,-7.167,'#d88f48'),...tree(1.714,-5.282,1.627),...tree(4.081,-6.542,2.053),
 ...pair(s=>[...fence(s,.183*s,-3.357,22),...tree(s*5.467,-1.608,1.381),
 ...seq(21,i=>[bl((2.12+i*.172)*s,.079,-2.856+.13*Math.sin(i),.36,.477,.331,'#519b4c'),bl((2.12+i*.172)*s,.281,-2.856+.13*Math.sin(i),.128,.114,.12,i%3?gold:white)])])]);
 const s=p.shots;for(const q of s)if(['old16','new16','hallway16'].includes(q.stage))q.lighting='indoor';
 move(s[0],[-.215,1.449,5.397],[0,.64,.264],49);
 move(s[10],[1.766,2.415,7.226],[.234,.891,-.693],49);
 move(s[12],[.882,2.675,7.888],[.127,.86,.76],47);
}
function maple(x,z,k,co){
 return [cy(x,k*1.23,z,k*.13,2.48*k,brown,zero,k*.236,8),
 ...pair(s=>[cy(x+s*.357*k,k*1.596,z,.084*k,1.142*k,brown,[.1,0,-s*.633])]),
 ...seq(6,i=>[bl(x+k*.867*Math.sin(2.4*i),k*(2.133+.293*i),z+k*.33*Math.cos(2.4*i),1.933*k,1.644*k,1.799*k,[co,'#e58429','#d55932'][i%3])])];
}
function leaves(p){
 make("T18_arm",[bx(0,-.308,0,.267,.852,.049,"#253456")]);
 for(const i of [0,1,2,4,6,7,12,13,14,15])p.shots[i].camera.fov=49;
 place('autumn18',[...ground('#c2a15a'),
 bx(0,-.068,0,6.363,.148,14,'#ccb591'),...house(-1.731,0,-7.362,'#985d40'),
 ...pair(s=>[...maple(2.411*s,-1.498,1.031,'#ffc948'),...maple(5.243*s,-4.527,1.469,'#ed7d28'),...fence(s,s*.186,-3.086,27),
 ...seq(34,i=>[cy(s*(1.283+(i*.681)%1.726),.015,-2.354+(i*.367)%6.096,.085,.011,['#ee8d26','#c95322','#ffa92e','#a36636'][i%4],[0,i,0],.085,5)]),
 ...seq(5,i=>[bx(s*3.081,.046,i*1.387,.18,.141,1.363,pave)])]),
 ...seq(12,i=>[cy(-1.192+i*.208,.017,-1.118+.307*Math.cos(7.586*i),.077,.011,['#ee8d26','#c95322','#ffa92e'][i%3],[0,i,0],.077,5)])]);
 const s=p.shots;
 move(s[0],[.451,4.166,5.029],[.076,.624,1.119],47);
 move(s[7],[-1.11,1.693,5.327],[-.166,.896,.264],51);
 move(s[15],[.097,5.452,1.702],[.012,.293,1.381],51);
}
function sliding(p){
 for(let i=1;i<=5;i++){
 const col=[green,'#ed7123','#1ac8df',blue,red][i-1];
 make('T19_house'+i,[bx(0,.586,0,1.587,1.176,1.137,col),...pair(s=>[bx(.415*s,1.364,0,.978,.096,1.292,ice,[0,0,-s*.479])]),
 ...seq(14,j=>[bx(0,1.191+.031*j,0,1.573-j*.119,.034,1.13,col)]),
 bx(-.416,.415,.58,.482,.811,.074,brown),disc(-.264,.402,.627,.037,.043,gold),
 ...win(.346,.667,.568,.517,.524,sky),...label(''+i,-.42,.959,.592,.407,.212,cream,navy)]);
 }
 for(const i of [9,10]){
 const s=p.shots[i],a=s.subjects.find(x=>x.asset==='T19_mat4'),j=s.subjects.find(x=>x.asset==='joe');
 const pos=k=>[k.position[0]-.802,k.position[1]+1.252,k.position[2]-.558];
 delete a.attach;a.position=pos(j);a.rotation=[1.572,-.092,0];a.scale=.799;
 a.keys=j.keys.filter(k=>k.position).map(k=>({frame:k.frame,position:pos(k)}));s.camera.fov=47;
 }
 p.shots[10].camera.eye[0]=-3.157;
 p.shots[0].camera.fov=49;p.shots[11].camera.fov=49;
 place('green19',[...ground(grass),bx(0,-.072,.522,38,.167,6.883,'#9b9389'),
 ...pair(s=>[...seq(13,i=>[bx((i-6)*1.127,.042,.522+s*3.26,1.108,.162,.286,peach)]),
 ...tree(s*2.931,-4.647,1.36),...tree(s*5.401,-5.381,1.81),...tree(s*1.856,-7.18,1.617),
 ...fence(s,s*.181,-4.038,24)]),
 ...seq(12,i=>[bx((i-5.5)*1.551,.019,2.712,.821,.011,.074,cream)]),
 ...house(-.214,0,-11.914,'#f4845b')]);
 place('home19',[...ground(grass),...house(0,0,-1.93,blue),...label('4',0,2.819,-1.683,.712,.372,cream,navy),bx(0,-.047,2.172,2.932,.11,8.114,pave)]);
 place('window19',[...ground('#a69485'),...parlour(-2.394,'#e2a25d'),
 ...pair(s=>[bx(s*2.582,1.517,.198,3.176,3.039,.214,red)]),
 bx(0,.178,.188,2.183,.356,.211,red),bx(0,2.839,.192,2.122,1.226,.222,red),bx(0,.387,.316,2.294,.117,.43,cream)]);
 const s=p.shots;
 move(s[4],[.205,3.396,5.471],[.01,.892,.441],47);
 move(s[7],[-.157,2.591,3.964],[.266,1.926,.281],39);
 move(s[10],[-2.267,2.211,6.886],[0,1.179,.937],47);
}
function pancake(p){
 place('plaza20',[...ground('#d9c8a2'),
 ...seq(13,i=>[bx((i-6)*1.22,.004,0,.021,.002,18,'#b8ac92'),bx(0,.004,(i-6)*1.22,18,.002,.021,'#b8ac92')]),
 ...house(3.524,0,-5.954,'#db8258'),...tree(7.576,-5.293,1.53),...tree(-7.482,-4.521,1.791),
 ...pair(s=>[...fence(s,2.417+1.136*s,-3.226,5),bx(2.417+1.148*s,.78,-3.224,.274,1.56,.327,pine),bl(2.417+1.148*s,1.619,-3.214,.334,.334,.334,gold)]),
 ...label('MAYOR',2.47,1.33,-3.059,1.99,.451,pine,cream),
 bx(-2.984,2.373,-6.301,5.752,4.779,2.971,'#e0c891'),
 bx(-2.31,1.631,-4.787,2.349,2.638,.244,pine),
 ...pair(s=>[bx(-2.31+.534*s,1.554,-4.577,.967,2.479,.212,teal),
 bx(-2.31+.526*s,1.877,-4.448,.823,1.346,.071,sky),
 cy(-2.31+1.493*s,1.717,-4.368,.212,2.628,peach,zero,.263,12),bx(-2.31+1.493*s,3.012,-4.351,.625,.196,.681,cream)]),
 bx(-2.793,3.597,-4.633,5.643,1.013,.889,wheat),
 ...label('BANK',-2.331,3.567,-4.021,2.967,.849,navy,cream),
 ...seq(4,i=>[bx(-2.316,.065*(i+1),-3.041-.386*i,3.77,(i+1)*.132,.408,pave)]),
 ...pair(s=>[...tree(5.873*s,-2.367,1.02),...tree(7.613*s,-1.112,1.421)])]);
 place('weather20',[...ground(pine),bx(0,2.042,-1.12,11,6,.32,'#457c9a'),
 bx(0,1.749,-.219,2.44,2.993,.293,navy),bx(0,1.749,-.056,2.225,2.749,.059,'#5dc4d7'),
 ...label('ODDTOWN  •  WEATHER',0,2.786,.013,2.024,.294,navy,white),
 ...pair(s=>[bx(s*.957,1.71,-.008,.056,2.209,.041,cream),bx(s*.981,.24,-.233,.148,.472,.145,navy)]),
 ...seq(6,i=>[bx((i-2.5)*.28,.483,.009,.204,.033,.052,cream)])]);
 const s=p.shots;
 move(s[4],[1.424,6.351,4.019],[0,.476,.312],49);
 move(s[6],[.322,4.241,6.489],[.113,4.46,.76],50);
 move(s[10],[.522,3.571,9.757],[.011,1.324,.247],48);
 move(s[15],[.731,3.445,6.577],[0,2.577,.536],44);
 for(const i of [0,6,9,10,11,13,14])s[i].camera.fov=51;
 const crowd=p.shots[11];
 for(const a of crowd.subjects)if(['joe','friend','mayor'].includes(a.asset))
 for(const k of [a,...a.keys]) if(k.position)k.position[2]-=1.042;
 crowd.camera={eye:[.434,4.741,9.983],target:[.02,1.278,.632],fov:48};
 p.shots[9].camera.eye=[.32,12.885,6.779];
 for(const i of [1,8,12])p.shots[i].camera.fov=47;
}
async function light(p){
 // Only the friend wears the red scarf seen on the ladder.
 p.assets.winter_extra2=p.assets.winter_joe;
 // Both night locations already have a continuous snow surface.
 for(const s of p.shots)s.subjects=s.subjects.filter(a=>a.asset!=="T21_snow");
 p.shots[9].camera.fov=48;
 place('door21',[...ground(winter),...house(0,0,-.981,'#307db4',true,true),
 bx(0,2.636,-.611,4.082,.165,.937,pine),bx(0,2.751,-.62,4.17,.117,1.04,winter),
 ...pair(s=>[bx(1.943*s,1.33,-.476,.162,2.663,.177,peach),bx(s*1.943,.134,-.467,.314,.269,.318,white),
 ...tree(3.407*s,-.319,1.143,0,true),
 ...seq(6,i=>[bl((1.282+.394*i)*s,.015,-.295+.086*Math.cos(i),.821,.221+.095*Math.sin(i),.665,winter)])])]);
 place('walk21',[...ground('#dce8f0'),...house(0,0,-8.979,'#307db4',true,true),
 ...pair(s=>[...seq(5,i=>[...tree((2.958+(i%2)*.427)*s,2.82-i*2.35,1.116+i*.093,0,true)]),
 ...seq(17,i=>[bl((2.348+.192*Math.sin(i))*s,.081,4.815-.823*i,.948,.348+.081*Math.sin(i),1.197,winter)]),
 ...seq(3,i=>[cy(2.292*s,1.134,2.093-i*4.018,.052,2.308,pine),cy(2.292*s,2.316,2.093-i*4.018,.138,.316,'#ffd784',zero,.106,6),cy(2.292*s,2.542,2.093-i*4.018,.028,.187,pine,zero,.237,6)])])]);
 const portrait=await loadImage('week/press/portrait.jpg');
 const art=image(640,848,(g,w,h)=>{
 g.fillStyle='#fff2d9';g.fillRect(0,0,w,h);
 g.fillStyle=navy;g.fillRect(20,15,600,8);g.fillRect(20,99,600,5);
 ink(g,'THE ODDTOWN DAILY',320,56,568,69);ink(g,'L A S T   W E E K    •    M O R N I N G   E D I T I O N',320,130,526,23);
 g.fillRect(20,153,600,3);ink(g,'FOUND',320,227,586,164,'#04775c');
 g.fillStyle=navy;g.fillRect(27,315,586,371);g.drawImage(portrait,214,472,622,384,34,322,572,357);
 g.save();g.beginPath();g.rect(34,322,572,357);g.clip();
 g.translate(108,334);g.rotate(-.132);
 g.fillStyle='#84451d';
 for(let i=0;i<7;i++)g.fillRect(-38,10+i*54,86,11);
 for(let s of [-1,1])g.fillRect(48*s-9,-19,18,405);
 g.fillStyle='#d30c22';g.fillRect(-68,23,138,42);g.fillRect(-67,49,38,91);g.fillRect(11,49,41,132);
 g.fillStyle='#ffdd99';g.fillRect(-67,117,38,8);g.fillRect(11,153,41,8);
 g.fillStyle='#ff6457';g.fillRect(-67,106,38,5);g.fillRect(11,142,41,5);
 g.restore();
 g.fillStyle='#04775c';g.fillRect(27,695,586,135);ink(g,'8:01 AM',320,754,525,130,white);
 });
 make('T21_paper',[bx(0,0,0,.86,1.14,.014,cream),panel(0,0,.008,.86,1.14,art)]);
 p.assets.found='./models/week/T21_paper.glb';
 const s=p.shots;move(s[0],[.1,2.11,5.27],[0,2.067,-.113],46);
 move(s[10],[-.239,1.372,1.386],[-.25,1.331,.705],39);
 move(s[17],[-1.449,2.12,9.461],[-.071,.839,3.411],48);
 for(const i of [0,2,3,12,15,17])s[i].camera.fov=48;
}
