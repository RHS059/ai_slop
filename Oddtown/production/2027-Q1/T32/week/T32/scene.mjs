import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(32);models();caption(meta,'week/T32/');
const {sin,cos,PI,abs,max,min}=Math;
const block=(b,title,eye,p,fov=52,dolly=null)=>shot(b,b>7.5?'yard16':'shelter',title,eye,p,fov,dolly,14);
function seed(x=0){
 let a=joe(x+.23,.021,-.18,{face:[[0,'grin'],[.6,'gasp'],[.8,'grin']],H:[[0,.08,-.27,.13],[.43,.358,-.32,-.054],[.89,-.117,.343,.071]],R:[[0,-.948,0,-.022],[.48,-1.54,0,.115],[1,-1.345,0,-.16]],L:[[0,-.338,0,.11],[.74,-1.637,0,-.508],[1,-.576,0,.169]]});
 const palm=grip(a,-1,[0,-.13,.03]);
 move('seed',u=>[palm(u),zero,.843]);
 move('chair0',u=>[plus(palm(u),[0,.276,0]),[0,1.378*sin(5*u),.094*cos(8*u)],.311+.061*sin(3*u)]);
}
const roots=[[1.24,2.611,0,0],[-1.24,2.611,0,1],[-.836,3.847,-.608,2],[.836,3.847,-.608,0],[0,4.561,0,3]];
function tree(rise=false,pick=false){
 prop('dirt');let s=u=>rise?.02+fade(u,0,.561)*.98:1;
 move('tree',u=>[zero,zero,s(u)]);
 roots.forEach(([x,y,z,i],j)=>{if(pick&&!j)return;
 move('chair'+i,u=>{let g=rise?fade(u,.264+.101*j,.414+.102*j):1;return [mul([x,y,z],s(u)),[0,-.238*x+.16*sin(u*4+j),.03*cos(u*6+j)+.247*sin(g*PI)],.001+g*(.868+.129*sin(g*PI))]})});
}
function kids(start=0){
 for(let [i,c] of ['student','kid'].entries()){
 let a=i*.23+start,p=i?-.293:.237;
 citizen(c,i?-1.17:1.17,.356,p,{face:[[0,'grin'],[a+.163,'gasp'],[a+.405,'worry']],jump:[[a,a+.46,i?.83:.807]],H:[[0,-.335,-p,.057],[a+.164,-.53,.129,.044],[a+.527,-.21,.124,-.072],[1,-.035,-.232,.138]],L:[[0,-.184,0,.149],[a+.143,-2.912,0,-.108],[a+.499,-.251,0,.263]],R:[[0,-.544,0,-.074],[a+.172,-2.873,0,.062],[a+.468,-.459,0,-.12]]})
 }
}
function ladder(pos,x=.275,z=.61){
 for(let i=0;i<8;i++)move('rung',u=>[[x,max(-.43,pos(u)-.119-.35*i),z],zero,max(.001,min(1,(pos(u)-i*.35)*4))]);
 move('platform',u=>[[x,pos(u),z],zero,1]);
}
function ride(pos,pluck=false){
 ladder(pos);let a=joe(.276,.615,.41,{face:[[0,'focus'],[.534,'grin']],contact:(a,k,u)=>k.position[1]+=pos(u),H:[[0,-.33,.233,0],[.47,.04,.452,.075],[1,.114,-.16,-.062]],L:pluck?[[0,-.382,0,.533],[.322,-1.58,0,1.36],[.61,-1.951,0,.781],[1,-1.316,0,.557]]:[-1.083,0,.564],R:[[0,-.724,0,-.325],[.56,-1.594,0,-.522],[1,-.582,0,-.172]]});
 if(pluck){let tip=grip(a,1);move('chair0',u=>[arc(roots[0].slice(0,3),plus(tip(u),[0,-.205,.107]),fade(u,.305,.573),.224),[0,-.31-.87*fade(u,.373,1),-.29*sin(3*u)],.866])}
}
function rock(x,yaw,small=1){
 const ang=u=>.21*sin(2*PI*u-.66);
 prop('bough',[x,0,0],small,[0,yaw,0]);
 move('chair3',u=>[[x,.74*small,0],[ang(u),yaw,0],small]);
 citizen('librarian',x,.037,yaw,{id:'grandma',scale:small,seat:1,y:.996*small,face:[[0,'happy'],[.24,'laugh'],[.58,'grin']],T:[0,0,0],contact:(a,k,u)=>{k.bones.torso[0]+=ang(u);let dz=sin(ang(u))*small*.667;k.position[2]+=dz*cos(yaw);k.position[0]+=dz*sin(yaw)},H:[[0,.08,.32,.127],[.62,-.091,-.164,.024],[1,.117,.116,-.058]],R:[-.89,0,-.074],L:[[0,-.962,0,.16],[.336,-2.381,0,.466],[.587,-2.177,0,-.054],[.793,-2.39,0,.297],[1,-.902,0,.119]]});
}
block(.445,'A surprising crop',[.178,1.656,3.263],[0,1.326,.26],49);seed();
block(1,'Count those legs',[-.54,1.827,2.318],[-.34,1.57,.712],49);seed();
block(1.54,'Grandma’s stool',[.306,1.414,3.917],[0,.986,.091]);
prop('dirt',[0,0,.409]);
citizen('librarian',0,-.391,0,{id:'grandma',H:[[0,.034,.164,.02],[.57,.312,0,.087],[1,.11,-.15,0]],face:'grin',T:[[0,.021,0,0],[.541,.513,0,0],[1,.038,0,0]],L:[[0,-1.386,0,-.071],[.551,-.64,0,-.164],[1,-1.148,0,.259]],R:[[0,-1.386,0,.071],[.551,-.64,0,.164],[1,-1.148,0,-.259]]});
move('stool',u=>[[0,.624-.671*fade(u,.034,.536),.406],[0,.132,.047*sin(u*7)],.921]);
block(2,'Deep roots',[.314,.664,2.721],[0,.4,.043],45);
prop('dirt');move('stool',u=>[[0,-.044-.281*fade(u,.282,.89),0],[0,.132,.052*sin(26*u)],.921]);burst([0,.185,.283],7,.143,.614,1.524);
block(3,'A new kind of tree',[.567,3.717,8.03],[0,2.674,.024],57);tree(true);kids(.207);burst([-.973,2.859,.052],6,.487,.347,1.747);burst([1.19,2.953,.05],6,.311,.32,1.747);
block(3.52,'Jump for the red one',[.514,1.27,4.096],[1.083,1.798,.082],55);tree();kids(.059);
block(4,'The other side',[-.318,1.663,4.251],[-1.072,1.801,.03],56);tree();kids(.031);
block(4.513,'Just out of reach',[.412,2.526,3.1],[1.134,2.287,.05],51);tree();kids(.201);
block(5,'Joe has an idea',[.021,1.504,3.92],[.053,1.298,1.035],49);tree();
joe(0,1.171,.075,{face:[[0,'worry'],[.547,'gasp'],[.73,'grin']],H:[[0,-.375,.477,0],[.41,.334,-.132,.102],[.676,-.113,-.173,-.046],[1,.09,.001,0]],L:[[0,-.41,0,.223],[.423,-1.164,0,-.584],[.674,-2.391,0,.331],[1,-2.422,0,.088]]});
block(5.54,'The little ladder',[.254,1.266,5.331],[.12,1.012,.552]);tree();
joe(-.4,.746,.731,{T:[[0,0,0,0],[.53,.46,0,0],[1,.091,0,0]],H:[.243,.026,0],L:[[0,-1.482,0,-.36],[.537,-.495,0,-.22],[1,-.172,0,.086]],R:[-.5,0,-.134],face:'focus'});
ladder(u=>1.043-.514*fade(u,.039,.568),.53,1.025);
block(6,'In the dirt',[.77,.948,3.243],[.27,.394,.606]);tree();ladder(u=>.529+.07*sin(19*u)*(1-u));burst([.204,.274,.844]);
const grow=u=>.529+.347*(fade(u,.032,.174)+fade(u,.211,.334)+fade(u,.361,.494)+fade(u,.541,.662)+fade(u,.715,.86)+fade(u,.86,.98));
block(7,'Climbing the rungs',[-.062,1.819,5.93],[.216,1.427,.274],55,[[1.27,3.297,5.934],[.365,2.878,.311],52]);tree();ride(grow);
block(7.499,'Pick one',[1.233,3.546,5.443],[.726,3.496,.554],51);tree(false,true);ride(()=>2.611,true);burst([1.25,2.743,.22],6,.386,.394,1.365);
block(8,'Supper is ready',[1.429,3.217,9.489],[0,1.067,0],56);prop('table');
[[-1.889,0,1.376],[-.769,-1.241,.104],[.761,-1.241,-.272],[1.882,0,-1.36]].forEach(([x,z,r],i)=>move('chair'+i,u=>{let a=fade(u,.151*i,.433+.145*i);return [[x,.006+2.083*(1-a)+.126*abs(sin(u*24))*(1-u),z],[0,r,.324*(1-a)],.96]}));
block(8.46,'A branch all her own',[.27,1.524,5.782],[0,1.147,0],49);rock(0,-.66);
block(9,'Rocking with Grandma',[-.83,1.812,3.873],[.016,1.524,.06],48,[[.601,1.374,3.683],[0,1.466,0],48]);rock(0,-.293);
block(9.46,'Another seedling',[.203,1.651,3.621],[0,1.288,.187],46);seed();
block(10,'What would you plant?',[.216,1.753,6.788],[-.094,1.223,.086],52);seed(-.922);rock(.754,-.431,.864);
done();
