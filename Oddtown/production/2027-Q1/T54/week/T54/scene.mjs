import {init,done,cur,joe,character,socket,hand,prop,fade,mix,curve,gaze,nod,raise,recoil,point,surfaceHeight} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {move,shot,arc,plus,mul,rot,zero,sides,D,ramp,burst,grip} from './action.mjs';
import {models} from './props.mjs';
import {caption} from './subtitles.mjs';
const meta=init(54);models();caption(meta,'week/T54/');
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
const H=S('canteen'),C=S('hall'),y=1.569;
function table(cover=false,tilt=0){
 prop('board',[0,0,.973]);
 for(let s of sides)if(cur().title==='Empty plate')move('plate',u=>[[.422*s+.048*sin(5*u),.911,1.015+.063*cos(6*u)],zero,1]);else prop('plate',[.422*s,.911,1.015]);
 if(cover)move('cloth',u=>[[0,.871,1.568],[-(tilt?1.419*fade(u,.063,.945):.188*abs(sin(8.8*u))),0,0],1])
}
function postman(x,z,o={}){
 let a=citizen('driver',x,z,0,{face:'happy',...o});socket(a,'mail','torso',[0,-.051,.228],.891);return a
}
const boot=(show=false)=>move('boot',u=>{const t=show?fade(u,.076,.738):1;return [[-.417,.952+.146*sin(t*PI),.996],[.057,-.339+.084*sin(6*u),0],.001+.754*t]});
H(.361,'Dinner is served',[.26,1.691,4.143],[0,1.227,.688],48);table(true);joe(0,-.041,0,amazed);
H(.681,'Who is coming?',[.126,2.456,2.801],[0,.97,1.036],54);table(true);joe(0,-.041,0,{H:down,L:raise(.417,-1.381)});
move('mail',u=>[[.411,.984+.043*sin(6*u),1.046],[-D,0,.241*sin(5*u)],.912]);
H(1,'Empty plate',[-.403,2.346,1.117],[-.422,.948,1.011],49);table();move('glint',u=>[[-.423+.147*cos(6.28*u),1.044,1+.146*sin(6.28*u)],[-D,0,7*u],1.439]);
H(1.527,'A boot',[-.446,1.764,2.344],[-.441,1.057,1.03],48);table();boot(true);burst([-.447,1.256,1.079],6,.328,.584,.51);
H(2,'For dinner?',[-.515,1.634,2.675],[-.221,1.322,.481],48);table();boot();joe(-.16,-.029,0,amazed);
H(2.549,'Make room',[.145,1.654,5.873],[0,1.293,.359],51);table(true);boot();joe(-.654,-.032,.162,{H:gaze(1),L:raise(.316,-1.315)});
move('chair',u=>[arc([1.814,.031,-.763],[.592,.02,-.038],fade(u,.014,.836),.084),[0,-.181*u,.034*sin(8*u)],1.28]);
H(3,'The biggest chair',[.218,1.128,3.953],[.177,1.516,.066],55);prop('chair',[.551,.022,-.047],1.286);joe(-.613,.175,.261,{H:[[0,.32,.436,0],[.572,-.449,.586,-.047],[1,-.14,.433,0]],face:[[0,'happy'],[.528,'gasp']]});
H(3.46,'Tapping at the hem',[-.277,.471,3.233],[.074,.523,1.566],52);table(true);
H(4,'Did you hear it?',[-.544,1.467,2.492],[-.213,1.376,.214],44);table(true);joe(-.185,.015,0,{H:gaze(-1),face:[[0,'gasp'],[.534,'focus']],R:raise(.449,-2.331)});
H(4.547,'Lift the cloth',[.278,.731,4.812],[0,.686,1.113],51);table(true,1);prop('hatch',[0,.007,.992]);move('boot',u=>[[0,.093*fade(u,.502,.936),1.057],[.074,0,.1*sin(8*u)],1]);
H(5,'A toe',[.344,.326,2.365],[0,.231,1.065],54);table();prop('hatch',[0,.007,.992]);move('boot',u=>[[0,-.208+.173*u,1.041],[-.549,.123*sin(8*u),.26*sin(8*u)],1]);
H(5.549,'Through the floor',[.034,.637,2.567],[0,.261,1.07],48);table();prop('hatch',[0,.007,.997]);move('boot',u=>[[0,.033+.062*sin(12*u),1.036],[-.473,.203*cos(8*u),.213*sin(9*u)],1.192]);
H(6,'Whose foot?',[-.393,1.271,2.624],[-.19,1.334,.119],52);joe(-.167,.12,0,{face:'worry',H:down,R:raise(.351,-1.243)});
C(6.571,'A face below',[.051,4.49,.754],[0,1.474,0],51);prop('floor',[0,y,0]);postman(.037,.032,{y:-.421,H:[-.65,0,.08],face:'gasp',R:raise(.68,-1.819),T:recoil});
C(7,'It is the mail carrier',[.261,1.544,2.76],[0,1.281,.251],48);postman(0,0,{face:[[0,'gasp'],[.419,'grin']],L:raise(.527,-2.64),H:gaze(-1)});
C(7.586,'Slipping',[.418,1.208,5.183],[0,1.058,0],52);postman(-.607,.023,{face:'gasp',H:gaze(1)});move('ladder',u=>[[.669,1.164-.832*fade(u,.172,.843),.43],[1.414*fade(u,.172,.843),.421,.294*sin(6*u)],1]);
C(8,'Down in the cellar',[.044,1.028,3.198],[-.33,1.064,.276],49);postman(-.241,.092,{H:down,face:'defeated',R:raise(.354,-1.383)});prop('ladder',[.671,.241,.423],1,[1.413,.423,0]);
C(8.437,'Pass it down',[.057,3.528,4.296],[.027,1.721,-.032],56);prop('floor',[0,y,0]);joe(-1.099,.021,.481,{y:y-.012,H:down,L:raise(.614,-1.431)});move('ladder',u=>[[.053,2.623-1.421*fade(u,.027,.94),.327],[-.197,0,.073*sin(6*u)],1]);
C(8.699,'Climb',[.5,1.61,4.173],[.069,1.477,.043],51);prop('ladder',[0,1.223,0]);postman(.028,.306,{ride:[[0,0,0,0],[1,0,.967,0]],face:'happy',contact(a,k,u){for(let i of sides){let j=i===1?'L':'R';k.bones['upper_arm.'+j]=[-2.083+.521*i*sin(22*u),0,.166*i];k.bones['thigh.'+j][0]=-.41-.451*i*sin(22*u)}}});
C(9,'Safe',[.044,3.132,4.477],[0,2.561,.232],49);prop('floor',[0,y,0]);joe(-.94,.028,.566,{y:y-.012,H:gaze(1),L:raise(.34,-1.344),face:'grin'});postman(.164,.02,{ride:[[0,0,.931,0],[1,.734,y-.01,0]],R:raise(.348,-1.371),H:gaze(-1),face:'grin'});
H(9.543,'Another plate',[.059,3.243,3.261],[0,1.039,.999],53);prop('board',[0,0,.973]);prop('plate',[-.422,.911,1.015]);boot();move('plate',u=>[arc([.922,1.245,.351],[.422,.911,1.015],fade(u,.042,.827),.132),zero,1]);
H(10,'The rest of him',[.129,1.747,4.091],[0,1.222,.469],53);table(true);boot();joe(-.52,0,.221,{H:gaze(1),face:'laugh'});postman(.534,-.012,{face:'grin',H:gaze(-1)});move('mail',u=>[[.422,.963+.059*sin(PI*u),1.025],[-D,0,.169*sin(7*u)],.932]);
H(11,'A place for a giant',[.17,1.746,5.109],[0,1.416,.236],52);prop('chair',[.614,.012,-.538],1.317);table(true);boot();joe(-.603,0,.163,{H:gaze(1),face:'laugh',L:raise(.428,-1.394)});postman(.571,.113,{H:gaze(-1),face:[[0,'gasp'],[.533,'laugh']],L:raise(.653,-2.383)});
done()
