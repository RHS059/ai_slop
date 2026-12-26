import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(37);models();caption(meta,'week/T37/');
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
const B=S('bakery'),DOR=S('bakery_door');
const small=(x=0,z=0,o={})=>joe(x,z,.052,{scale:.146,face:'gasp',H:[-.27,0,.013],...o});
function bak(look=0,help=false){
 const a=citizen('baker',0,0,0,{H:help?down:[[0,.196,-.416,.039],[.518,.242,.441,-.052],[1,.309,-.273,0]],face:help?'grin':look===1?[[0,'gasp'],[.614,'happy']]:'worry',R:look===1?[[0,-.127,0,-.05],[.311,-2.274,0,.373],[.521,-2.058,0,.298],[1,-.166,0,0]]:raise(.423,-.812),L:help?raise(.627,-1.628):[-.618,0,.051],T:[.009,0,0]});
 socket(a,'apron','torso');
 const high=[0,.364,.219],low=[0,.244,.254];
 socket(a,'glasses','head',look===2?low:high,1,zero,look===1?[[0,high,zero,1],[.293,high,zero,1],[.51,low,zero,1],[1,low,zero,1]]:[]);
 return a
}
function crowd(){
 prop('line1',[-.791,.872,.535]);citizen('student',-.414,-.911,0,{face:'happy',walk:[.17,0,1,1]});citizen('dad',.377,-1.936,.064,{face:'happy',walk:[.24,.2,.967,1]})
}
DOR(.468,'The bakery queue',[.107,1.324,4.661],[-.142,1.014,-.175],51);crowd();joe(0,.21,0,{face:'grin',walk:[.438,.021,.913,1]});
DOR(1,'Shorter by the second',[.054,.744,4.427],[0,.861,.502],49);crowd();
joe(0,.622,0,{face:[[0,'happy'],[.21,'gasp'],[.817,'worry']],H:[[0,.137,0,0],[1,-.437,.173,0]],L:raise(.421,-1.254),R:raise(.571,-1.357),contact(a,k,u){k.scale=1-.359*fade(u,.056,.281)-.284*fade(u,.342,.544)-.211*fade(u,.653,.894)}});
burst([0,.354,.676],8,.486,.483,.973);
DOR(1.474,'Three inches',[.054,.236,.899],[.063,.178,0],48);prop('ruler',[.183,.009,-.047]);small(0,0,{H:gaze(1),L:raise(.354,-2.35)});
DOR(2,'The third mark',[.128,.273,.736],[.104,.228,0],49);prop('ruler',[.183,.009,-.047]);small(0,0,{H:gaze(1),face:'worry',L:raise(.322,-2.068)});
B(2.504,'Only one left',[.278,1.62,3.571],[0,1.107,.469],48);bak();prop('tray',[0,.882,.781]);prop('bun',[0,.918,.781]);
B(3,'The last roll',[-.331,1.595,2.361],[0,1.076,.742],51);bak();prop('tray',[0,.882,.781]);prop('bun',[0,.918,.781]);burst([0,1.364,.839],7,.213,.601,.719);
DOR(3.351,'Under the door',[-.163,.152,1.031],[0,.206,.01],54);prop('sill',[0,0,-.257]);small(0,-.468,{walk:[.738,.041,.944,10],T:[.241,0,0]});
B(3.604,'A giant pair of shoes',[-.344,.161,1.118],[.136,.227,.347],55);bak();small(.145,.403,{H:gaze(-1),R:raise(.523,-2.14)});
B(4,'Searching',[.069,1.446,2.799],[0,1.395,.12],44);bak();
B(4.474,'Climb the seam',[.146,.851,1.805],[-.262,.774,.304],55);bak();
joe(-.251,.369,PI,{scale:.146,ride:[[0,0,.181,0],[1,0,1.066,0]],contact(a,k,u){for(let s of sides){let key=s===1?'L':'R';k.bones['upper_arm.'+key]=[-2.112+.793*s*sin(33*u),0,.079*s];k.bones['thigh.'+key][0]=-.481-.436*s*sin(33*u)}}});
B(4.773,'On his apron',[.068,1.278,1.449],[-.209,1.316,.296],54);bak();small(-.259,.366,{y:1.083,H:[-.377,.32,0],L:raise(.461,-2.634),face:'grin'});
B(5,'Look up',[-.249,1.789,1.655],[0,1.673,.147],45);bak();burst([0,1.801,.197],6,.215,.633,.562);
B(5.417,'There they are',[.346,1.774,2.236],[0,1.654,.111],45);bak(1);
B(6,'Second line',[-.061,1.54,4.836],[.017,1.184,.177],52);bak(2,true);prop('line1',[-.787,.874,.477]);
move('line2',u=>[[.762,.876+.472*sin(PI*ramp(u,.088,.782)),.439],[0,-.123,.077*sin(8*u)],.001+.996*fade(u,.056,.447)]);burst([.721,1.086,.534],6,.312,.516,.682);
B(6.454,'Fresh from the tray',[.276,1.363,2.584],[.046,1.048,.633],46);bak(2,true);prop('tray',[0,.847,.734]);move('bun',u=>[arc([0,.874,.726],[.183,.052,1.184],fade(u,.27,.962),.37),[.138*u,0,.083*sin(PI*u)],1]);
B(6.739,'Roll delivery',[.168,.256,2.207],[0,.198,.192],52);small(-.329,.237,{face:'gasp',L:raise(.45,-1.113)});move('bun',u=>[arc([.16,.114,.121],[.157,.009,.186],fade(u,0,.674),.094),zero,1]);
B(7,'Still little',[-.416,.183,.931],[-.253,.193,.196],51);small(-.329,.237,{H:gaze(1),face:'defeated',R:raise(.281,-.837)});prop('bun',[.157,.009,.186]);
function haul(x,dist,load=false){
 const at=u=>[x+u*dist,.008,.336];
 move('cart',u=>[at(u),zero,1]);
 for(let s of sides)for(let k of sides)move('wheel',u=>[plus(at(u),[s*.293,.103,k*.278]),[0,0,-dist*u/.102],1]);
 move('bun',u=>[load?arc(plus(at(u),[-.618,.02,.021]),plus(at(u),[0,.231,0]),fade(u,.063,.899),.386):plus(at(u),[0,.233,0]),[0,.109,.064*sin(12*u)],1]);
 joe(x+.809,.336,D,{scale:.146,walk:dist?[dist,0,1,Math.ceil(dist/.062)]:undefined,face:load?'focus':'grin',R:[1.063,0,.121],L:[1.098,0,-.037],T:[.16,0,0],H:[0,-.344,0]})
}
B(7.312,'Into the wagon',[.042,.698,3.017],[-.186,.361,.324],58);haul(.034,0,true);
B(7.652,'Two hands',[.417,.262,1.033],[.108,.174,.357],47);haul(-.841,.282);
B(8,'And a wagon',[.471,.447,4.317],[0,.351,.339],57);haul(-.819,.851);
DOR(8.429,'Taking it home',[-.212,.622,3.814],[.007,.349,.334],56);haul(-.972,1.273);
DOR(9,'Your order?',[.588,.294,3.231],[.038,.272,.366],55);haul(-.764,.523);
done();
