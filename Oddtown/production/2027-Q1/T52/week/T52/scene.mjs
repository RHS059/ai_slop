import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(52);models();caption(meta,'week/T52/');
const {sin,cos,PI,abs,max,min}=Math;
const b=(n,t,e,p,f=52)=>shot(n,n<2?'civic13':'corner13',t,e,p,f,null,14);
const wave=[[0,-.396,0,.169],[.29,-2.207,0,.469],[.534,-2.56,0,-.087],[.793,-2.204,0,.361],[1,-1.044,0,.243]];
const look=[[0,.173,-.286,.053],[.347,.316,-.312,.115],[.682,-.128,.322,-.129],[1,.121,-.064,.026]];
const point=[[0,-.521,0,.163],[.37,-1.589,0,-.451],[.703,-1.427,0,-.495],[1,-.813,0,.043]];
function truck(track,yaw=-.341,drive=0,occupied=true){
 if(occupied)citizen('driver',0,0,yaw,{scale:.367,id:'inCab',face:'happy',H:look,L:[-1.186,0,.088],R:[-1.361,0,-.148],contact:(a,k,u)=>{const [p,s]=track(u);k.position=plus(p,mul(rot([.225,.713,.561],[0,yaw,0]),s));k.scale=.367*s}});

 move('cab',u=>{let [p,s]=track(u);return [p,[0,yaw,0],s]});
 for(let i of sides)for(let j of sides)move('wheel',u=>{let [p,s]=track(u);return [plus(p,mul(rot([.658*i,.296,.718*j],[0,yaw,0]),s)),[u*drive,yaw,0],s]});
}
function signal(x=.839){
 prop('signal',[x,.012,.086]);move('redlamp',u=>[[x,2.153,.365],zero,1+.153*sin(13*u)])
}
function driver(gesture=wave){
 truck(()=>[[0,.007,0],1],0,0,false);
 citizen('driver',.225,.56,.059,{y:.708,scale:.367,L:gesture,R:[-.987,0,-.051],H:look,face:[[0,'happy'],[.403,'grin'],[.692,'gasp']]})
}
function button(a,c=0){
 socket(a,'button'+c,'torso',[.133,.109,.197],.879)
}
function hold(l=wave,pick=false,grow=false){
 let a=joe(.17,.016,.025,{face:[[0,'focus'],[.428,'gasp'],[.874,'grin']],H:look,R:pick?[[0,-.089,0,.138],[.236,-.621,0,.089],[.612,-1.474,0,.316],[1,-1.467,0,.265]]:[-1.307,0,.186],L:l,T:pick?[[0,.124,0,0],[.213,.593,0,0],[.627,.012,0,0],[1,-.069,0,.028]]:[.02,0,.01]});
 button(a);let r=grip(a);
 truck(u=>{let q=pick?fade(u,.169,.584):1,w=grow?fade(u,.129,.839):0;return [arc(mix([-.273,.011,.767],plus(r(u),[0,.156,.007]),q),[-.161,.016,1.524],w,.341),.281+.766*w]},-.216);
}
b(.534,'Red means small',[.017,1.592,5.869],[.026,1.185,.017],49);signal();truck(u=>[[-.424,.01,-1.146+1.297*u],.846],-.259,7.3);
b(1,'Shrinking traffic',[.28,1.328,5.39],[0,1.191,.215],48);signal();truck(u=>[[-.39,.012,.136],.846-.638*fade(u,.074,.824)],-.259);burst([-.316,.49,.59],6,.281,.519,1.362);
b(1.552,'Tiny roadblock',[.566,.389,2.057],[.015,.248,.09],49);truck(u=>[[.004,.011+.043*abs(sin(u*9)),.079],.327],-.376,1.13);
b(2,'A closer look',[.244,.976,4.321],[0,.817,.306],49);joe(0,-.036,-.022,{H:look,R:[-.512,0,.055],T:[[0,.031,0,0],[.613,.513,0,0],[1,.298,0,0]],face:'gasp'});truck(()=>[[-.16,.018,.823],.322],-.284);
b(3,'A handful of truck',[.087,1.626,4.149],[.024,1.027,.263],49);hold(point,true);
b(4,'Hello down there',[.287,1.399,2.817],[.162,1.221,.662],43);driver();
b(4.437,'Look over here',[.089,1.426,2.372],[.179,1.219,.656],41);driver(point);
b(5,'The red dot',[.17,1.278,2.062],[.199,1.126,.196],43);let a=joe(0,0,.016,{face:'gasp',H:look,L:point});button(a);burst([.129,1.173,.244],5,.289,.418,.595);
b(5.491,'Cover the signal',[.056,1.647,5.118],[.334,1.272,.019],51);signal();hold(wave);move('cover',u=>[[.846,1.341+.816*fade(u,.013,.525),.478],[0,0,.154*(1-u)],1]);
b(6,'Still tiny',[.128,1.588,3.268],[.041,1.376,.238],51);hold([-.246,0,.199]);
b(7,'Cover the button',[.133,1.519,3.461],[.137,1.253,.182],49);hold([[0,-.15,0,.053],[.444,-1.437,0,-.829],[1,-1.35,0,-.85]]);
b(7.627,'Back to full size',[.289,1.752,6.494],[.057,1.164,.967],52);hold([-1.367,0,-.826],false,true);burst([-.093,1.088,1.571],6,.334,.498,2.261);
b(8,'A wall of grille',[.465,.875,4.983],[.048,.75,.444],51);truck(u=>[[0,.006,-.551+.497*u],.996],-.154,1.74);
function trade(change=true){
 let a=joe(-.647,.213,.444,{H:look,L:point,R:[-.418,0,-.171],face:'grin'}),d=citizen('driver',.636,.112,-.471,{R:[[0,-.461,0,.427],[.412,-1.613,0,.051],[.727,-1.466,0,.17],[1,-.652,0,.129]],H:look,face:'happy'});
 let r=grip(d),l=grip(a,1);for(let i=0;i<2;i++)move('button'+i,u=>{let t=change?fade(u,.269,.715):1;return [arc(l(u),r(u),i?1-t:t,i?.316:-.117),[0,.246*sin(6*u),.129],1.247]})
}
b(8.466,'A trade',[.037,1.574,5.596],[0,1.161,.134],48);trade();
b(9,'Two new buttons',[.057,1.532,4.746],[0,1.335,.316],49);trade(false);
b(10,'Green means go',[.158,1.588,3.368],[0,1.346,.224],48);button(joe(0,.026,.12,{L:wave,R:[-1.438,0,.346],H:look,face:[[0,'laugh'],[.522,'grin']]}),1);burst([.17,1.194,.245],7,.284,.471,.861);
done();
