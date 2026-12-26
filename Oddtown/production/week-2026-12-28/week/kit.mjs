import {cut,cam,cur,door,prop,hand,socket,init,done,character,joe,friend,mayor,asset,refer,ref,at,curve,fade,mix,V,Q,E,rig,pi,half,hold,down,low,raise,point,nod,gaze,recoil,react} from './core.mjs';
import {zero,bx,bl,cy,disc,ring,panel,sign,image,ink,loadImage,gold,red,navy,blue,cyan,cream,ice,wood,brown,white,green,orange,black,gray} from './shapes.mjs';
export * from './core.mjs';export * from './shapes.mjs';
export const H='home',B='bank',S='shelter',T='town',M='mansion',A='hall',F='friend',J='joe',Y='mayor',W='woman-2',R='rich',K='extra2';
export const c=cut,C=cam,p=prop,a=asset,j=joe,f=friend,m=mayor,g=gaze,r=raise,o=point,h=hold,z=zero,l=low,D=down,N=nod,q=react;
export const Z=[0,0,0],off=[0,-.19,.055],up=[half,0,0],right=[-.75,0,-.47],left=[-.75,0,.47],look=[[0,-.2,0,.1],[.32,.31,0,.02],[.78,.55,0,-.09],[1,.26,.17,0]],lift=[[-.01,-1.81,0,1.48],[.25,-1.44,0,1.17],[.6,-1.75,0,1.51],[.95,-1.39,0,1.09]];
export function label(n,t,w=1,d=.4,bg=navy,fg=cream){return asset(n,sign(t,w,d,bg,fg))}
export function fly(n,start,end,sz=1,jump=.28,spins=0,beg=0,fin=1,rot=[0,0,0]){
 let frames=[];for(let i=0;i<=12;i++){const u=i/12,pos=mix(start,end,u);pos[1]+=4*jump*u*(1-u);frames.push([beg+(fin-beg)*u,pos,[rot[0],rot[1]+spins*u,rot[2]]])}
 return prop(n,start,sz,rot,frames)}
export function pop(n,pos,sz=1,t=.32,end=1,rot=zero){return prop(n,pos,.0001,rot,[[Math.max(0,t-.023),pos,rot,.0001],[t+.01,pos,rot,sz*1.06],[t+.055,pos,rot,sz],...(end<1?[[end,pos,rot,sz],[end+.005,pos,rot,.0001]]:[])])}
export function swap(n1,n2,pos,sz=1,t=.32,rot=zero){prop(n1,pos,sz,rot,[[t,pos,rot,sz],[t+.01,pos,rot,.00001]]);return pop(n2,pos,sz,t+.008,1,rot)}
export function grip(b,name,scale=1,off1=off,side=-1,rot=up){if(Array.isArray(side))return hand(b,name,scale,off1,side,-1);return hand(b,name,scale,off1,rot,side)}
export const av=(who=J,x=0,yaw=0,face='happy',opts={})=>character(who,x,opts.z||0,yaw,{face,...opts});
export function pair(who=F,fx='worry',fy='happy',first={},second={},d=.79){return[av(J,-d,.61,fx,{H:gaze(1),...first}),av(who,d,-.59,fy,{H:gaze(-1),...second})]}
export function group(people,x=0,z=-.54,excited=false,sc=.74){return people.map((w,i)=>character(w,x+(i-(people.length-1)*.5)*1.47*sc,z,(people.length-1-i*2)*.14,{scale:sc,id:'bg'+i,H:gaze(i%2?1:-1),jump:excited?[[i*.075,i*.075+.28,.19]]:[],R:excited?raise(.29+i*.042,-2.43):point,face:excited?'grin':react('neutral','gasp',.27+i*.078)}))}
export function reveal(t,where,who=J,name=null,expression='worry',to='gasp',opts={},sc=1){
 cut(t,where,cam(-.16,1.39,3.8,-.045,.073));let b=av(who,.145,0,react(expression,to,.44),{R:name?hold:point,T:name?undefined:recoil,L:raise(.55,-1.1),H:name?gaze(-1):nod,...opts});
 if(name)grip(b,name,sc);return b}
export function art(n,parts){return asset(n,parts)}
export const tiny=.0001;
export function sweeps(n=3,sg=-1,base=1.18,amp=.42,roll=.07){return Array.from({length:n*2+1},(_,i)=>[i/n*.5,-base+amp*(i%2?-1:1),0,sg*roll])}
export const balance={seat:1,R:[-1.08,0,-.44],L:[-1.14,0,.44],H:gaze(),face:'grin'};
export const mid=(x=0,y=1.08,d=5.65,az=0,tilt=.107,z=0)=>cam(x,y,d,az,tilt,z);
export function finish(){done()}


export function canteen(){
 asset('chair',[bx(0,.454,0,.72,.112,.72,wood),bx(0,.82,-.322,.72,.728,.1,brown),bx(0,.47,0,.744,.104,.713,red),bx(0,.948,-.25,.68,.42,.112,red),...[-1,1].flatMap(s=>[-1,1].flatMap(q=>[bx(s*.292,.289,q*.29,.058,.286,.058,wood),cy(s*.292,.099,q*.29,.091,.09,navy,[0,0,half]),cy(s*.292,.099,q*.29,.038,.11,gold,[0,0,half])]))]);
 asset('soup',[cy(0,0,0,.21,.17,cream,zero,.112),cy(0,.073,0,.202,.032,orange),ring(0,.082,0,.206,.014,white,[half,0,0]),...[.062,-.075,.022].map((x,i)=>bx(x,.094,.061*(i-1),.038,.014,.048,green)),bx(-.148,.184,0,.027,.269,.027,gray,[0,0,.49])]);
 asset('table',[bx(0,.83,0,2.08,.112,.94,wood),bx(0,.793,0,2.04,.105,.91,brown),...[-1,1].flatMap(s=>[-1,1].map(q=>bx(s*.91,.406,q*.35,.11,.81,.11,brown)))]);
 asset('tin',[cy(0,.27,0,.309,.54,gray),cy(0,.545,0,.319,.039,ice),cy(0,.26,0,.315,.22,blue)]);
 asset('chef',[cy(0,-.016,0,.246,.19,white),...[-1,0,1].map(x=>bl(x*.185,.131,0,.39,.31,.529,white))]);
}
export function cook(x=0,z=0,yaw=0,opts={}){const b=character('woman-2',x,z,yaw,opts);socket(b,'chef','head',[0,.59,-.018]);return b}
export function dinner(x=0,z=0){prop('table',[x,0,z]);for(let s of [-1,0,1])prop('soup',[x+s*.736,.98,z],.84)}


export function borrow(name,episode,original=name){refer(name,'./models/week/T'+String(episode).padStart(2,'0')+'_'+original+'.glb')}
export function snow(){asset('snow',[bl(0,0,0,2.27,.87,1.712,ice),bl(-.545,-.024,.01,1.32,.556,1.53,white),bl(.545,.074,.06,1.463,.828,1.35,white)])}

export function grandma(){
 asset('specs',[...[-1,1].map(s=>ring(.106*s,.021,.003,.095,.011,gold)),bx(0,.043,.001,.043,.016,.019,gold),bl(.061,.521,-.335,.41,.43,.41,'#c9c0ba'),bl(-.196,.334,-.032,.137,.174,.137,gray)]);
}

export function tools(){
 asset('bell',[cy(0,.1,0,.044,.204,brown),cy(0,-.02,0,.086,.126,gold,zero,.152),ring(0,-.077,0,.141,.022,gold,[half,0,0]),bl(0,-.097,0,.092,.093,.093,black)]);
 asset('broom',[cy(0,0,0,.033,1.641,wood),bx(0,-.793,0,.621,.066,.116,red),...Array.from({length:13},(_,i)=>bx(-.299+i*.049,-.884,0,.042,.159,.099,i%2?gold:cream))]);
 asset('dial',[disc(0,0,0,.775,.11,navy),disc(0,0,.061,.687,.032,cream),ring(0,0,.073,.697,.032,gold),disc(0,0,.143,.045,.062,gold),...Array.from({length:12},(_,i)=>{let t=i*pi/6;return bx(.594*Math.sin(t),.594*Math.cos(t),.081,.021,.101,.024,navy,[0,0,-t])})]);
 asset('pointer',[bx(0,.263,0,.035,.542,.026,red)]);
}


export function stars(){
 asset('star',[...Array.from({length:5},(_,i)=>{let t=i*Math.PI*.4;return cy(.086*Math.sin(t),.086*Math.cos(t),0,.004,.194,gold,[0,0,-t],.105,3)}),disc(0,0,0,.099,.055,gold)])
}
export function sweeping(x,z,who='extra2',opts={}){
 let b=character(who,x,z,opts.yaw||0,{R:[-1.108,0,.02],face:'focus',H:[[0,.213,-.345,0],[.33,.34,.153,.055],[.674,.299,-.332,.03],[1,.315,.177,.015]],...opts});
 hand(b,'broom',1,[0,-.13,.064],[1.05,0,-.53],-1,Array.from({length:7},(_,i)=>[i/6,[0,-.13,.064],[1.05,0,i%2?.453:-.578]]));
 return b
}
