import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(50);models();caption(meta,'week/T50/');
const {sin,cos,PI,abs,max,min}=Math;
const down=[[0,.256,-.184,0],[.264,.407,.068,-.059],[.642,.324,.183,.071],[1,.427,-.119,.022]];
const amazed={face:[[0,'happy'],[.224,'gasp'],[.71,'grin']],T:recoil,H:down};
const S=(place,offset=0,dress=()=>{})=>(b,title,e,t,f=47,v=null,h=13)=>{
 const up=p=>plus(p,[0,offset,0]);
 const s=shot(b,place,title,up(e),up(t),f,v?[up(v[0]),up(v[1]),v[2]]:null,h);dress(s);return s
};
function scatter(start,end,p,n=8,col='crumb',amp=.28,scale=.8,ground=.01){
 for(let i=0;i<n;i++)move(col,u=>{const t=ramp(u,start+.076*(i%3),end+.036*(i%2)),v=i*2.4,r=amp*(.47+.1*(i%6));
 return [arc(p,[p[0]+sin(v)*r,ground,p[2]+cos(v)*r],t,r*.39),[i*.6+6*t,6*t,.272*i],.001+scale*sin(PI*t)**.43]})
}
const P=S('park',0,()=>{
 prop('pool',[0,.013,.987]);
 for(let i=0;i<2;i++)move('wave',u=>{const t=.5+.5*sin(6.282*u+PI*i);return [[.026,.058,.968],[0,.22*u,0],.395+1.042*t]});
});
function toss(){
 move('penny',u=>{const t=ramp(u,.011,.68);return [arc([-.323,1.291,.621],[.084,.046,.998],t,.482),[t*10.37,3*t,5*t],1-.999*fade(u,.656,.738)]});
 scatter(.615,.947,[.071,.099,1.045],9,'drop',.532,1.339,.062)
}
function shoe(key,x,z,y=0,appear=true){
 move(key,u=>{const t=appear?fade(u,.106,.772):1;return [arc([.15,.046,1.02],[x,.053,z],t,.546),[1.593*(1-t),y+.193*sin(8*u),0],.001+t]})
}
const look=()=>joe(0,-.105,.033,{...amazed,R:raise(.491,-1.238)});
P(.321,'Puddle on the path',[-.478,1.849,4.369],[0,.915,.466],49);look();
P(.729,'A perfect copy',[.094,1.359,2.421],[0,.297,1.019],48);shoe('left',-.284,1.071,.024,false);shoe('left',.279,1.073,-.084);
P(1,'The price',[.191,.895,1.966],[0,.687,1.084],44);move('penny',u=>[[0,.726+.102*sin(6*u),1.078],[.199,PI*2*u+PI,.076],1.17]);burst([0,.733,1.125],6,.288,.611,.456);
P(1.43,'A clean shoe',[-.253,1.617,2.913],[-.117,1.249,.308],47);let j=joe(0,0,0,{H:down,R:raise(.437,-1.683),face:'worry'});hand(j,'left',.871,[.074,-.139,-.032],[1.632,.043,0]);
P(2,'Left',[.043,.317,1.467],[-.127,.217,.6],52);shoe('left',-.139,.592,.128,false);burst([-.165,.311,.967],7,.216,.598,.346);
P(2.448,'By the water',[-.462,.962,2.692],[-.334,.379,.854],49);look();move('left',u=>[arc([-.419,1.058,.608],[-.719,.026,.942],fade(u,.029,.878),.121),[.107*sin(3*u),.151,0],1]);
P(3,'Pay once',[.221,1.147,3.546],[0,.833,.729],50);shoe('left',-.739,.922,.138,false);look();toss();
P(3.5,'The duplicate',[.037,.783,2.508],[.093,.387,.977],50);shoe('left',.246,.934,-.182);scatter(.1,.799,[0,.114,.989],7,'drop',.409,1.08,.056);
P(4,'Two lefts',[.01,.413,2.981],[0,.24,.992],51);for(let s of sides)shoe('left',s*.289,1.036,s*-.08,false);
function reflection(side){
 const wave=[[0,-.158,0,0],[.208,-2.534,0,.021],[.414,-2.319,0,.401],[.588,-2.689,0,-.023],[.75,-2.353,0,.372],[1,-2.648,0,.024]];
 prop('mirror',[0,1.19,-.16]);
 joe(0,-.148,0,{scale:.998,face:'grin',H:gaze(-1),L:wave});
 if(side)joe(.698,.986,-2.918,{id:'viewer',scale:.916,H:[.094,-.181,0],R:wave.map(([t,x,y,z])=>[t,x,y,-z])})
}
P(4.554,'Right hand',[.342,1.592,4.686],[.184,1.104,.294],48);reflection(1);
P(5,'In the mirror',[-.673,1.944,3.495],[.112,1.331,.134],48);reflection(1);
P(6,'Its left hand',[.164,1.604,2.749],[.087,1.444,-.048],50);reflection(0);
P(7,'A plan',[.129,1.693,1.938],[0,1.449,-.067],49);joe(0,-.067,.156,{...amazed,H:gaze(1)});
function setup(set=false){
 const p=u=>set?arc([.57,1.291,.166],[.582,.668,.361],fade(u,0,.814),.178):[.582,.668,.361];
 move('mirror',u=>[p(u),[0,-.277,0],.551]);move('right',u=>[plus(p(u),[.061,-.522,-.049]),[.038,-.197+.081*cos(u*6),0],1]);
 shoe('left',-.48,.568,.201,false)
}
P(7.581,'Set the mirror down',[.531,1.199,3.886],[.097,.851,.523],54);setup(true);joe(-.363,-.207,.147,{H:down,L:raise(.366,-1.526),face:'happy'});
P(8,'The reversed shoe',[-.294,.726,2.411],[.093,.408,.47],61);setup();
P(8.482,'Pay again',[.042,1.358,3.811],[0,.841,.669],51);setup();toss();joe(-.412,-.109,.286,{H:down,R:raise(.428,-1.358),face:'focus'});
P(9,'A copied reflection',[.355,.728,2.276],[.235,.386,.992],49);setup();shoe('right',.271,1.109,-.04);scatter(.087,.762,[.089,.075,1.059],9,'drop',.398,1.031,.048);
P(9.45,'Right!',[-.015,.389,2.265],[0,.226,1.037],54);shoe('right',.211,1.032,-.119,false);shoe('left',-.211,1.034,.059,false);burst([.211,.368,1.329],5,.187,.672,.374);
P(10,'A pair at last',[.122,.598,1.979],[0,.223,.051],52);let feet=joe(0,0,0,{jump:[[.128,.721,.251]],face:'laugh'});for(let s of sides)socket(feet,s===-1?'right':'left','thigh.'+(s<0?'R':'L'),[-s*.176,-.731,.015],1.008);
function boat(){const p=u=>[-.289+.552*u,.071+.023*sin(9*u),1.061+.094*cos(5*u)],r=u=>[.078*sin(7*u),.957+.257*cos(6*u),.074*cos(7*u)];move('left',u=>[p(u),r(u),1]);move('sail',u=>[plus(p(u),rot([0,.249,-.061],r(u))),[r(u)[0],.166+r(u)[1]*.2,r(u)[2]],1])}
P(10.521,'The spare',[.215,1.47,2.989],[0,.468,1.055],48);boat();look();
P(11,'A very small boat',[-.102,.563,2.483],[0,.423,1.052],50);boat();
P(12,'What would you copy?',[.071,1.619,4.118],[.005,.912,.662],47);boat();joe(0,-.051,.014,{face:[[0,'laugh'],[.56,'grin']],R:raise(.528,-1.083),H:nod});
done()
