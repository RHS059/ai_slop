import {createZone,zones} from '../index.mjs';
import {art} from '../kit.mjs';
import {loadCast} from './cast.mjs';
import {airframe,logbook} from './airframe.mjs';
const {sin,cos,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const ramp=(u,a,b)=>{const q=Math.max(0,Math.min(1,(u-a)/(b-a)));return q*q*(3-2*q)};
export const cuts=[
 [0,'Eggman on approach'],[1.48,'Slow down'],[4.52,'Sea skim'],[7.40,'Under the wing'],
 [10.34,'Bare axle'],[12.54,'Holding the wing'],[15.31,'Shoe contact'],[17.01,'End of the strip'],
 [19.98,'Throttle'],[23.23,'Match speed'],[25.37,'Axle cradle'],[27.65,'Release'],
 [29.38,'Touchdown'],[32.04,'Flight log'],[35.83,'Pilot'],[37.40,'Assignment'],[39.67,'Sign here']
];
export function shoot(T,scene){
 const stage=createZone(T,'coastal-runway');
 const k=art(T,'airframe',zones['coastal-runway']);
 const material=stage.props['Coastal shelf'].children[0].material;
 const endLine={value:-200};
 for(const [name,group] of Object.entries(stage.props)){
   if(!['Coastal shelf','Touchdown lane'].includes(name))continue;
   const ground=material.clone();ground.uniforms={...material.uniforms,endLine};
   ground.fragmentShader='uniform float endLine;\n'+material.fragmentShader.replace('vec3 n=normalize(N),v=', 'if(P.y<endLine&&P.z>-.75)discard;vec3 n=normalize(N),v=');
   group.children[0].material=ground;
 }
 const sonic=loadCast(T,material,'sonic'),tails=loadCast(T,material,'tails'),egg=loadCast(T,material,'eggman');
 const plane=airframe(k),book=logbook(k),V=(...a)=>new T.Vector3(...a);
 const {part,cyl,box,rod,orb,sign}=k;
 const saddle=part('Cradle',[0,0,0],()=>{
   box(0,0,0,.414,.341,.087,0x3c4251);
   for(const s of [-1,1]){
      box(0,s*.129,.093,.38,.061,.131,0xffaf21,[s*-.318,0,0]);
      rod([s*.15,0,-.017],[s*.152,.405,-.208],.042,0x627c8a,8);
   }
 });
 const threshold=part('Threshold',[0,0,0],()=>{
   for(let i=0;i<12;i++)box((i-5.5)*.956,0,.013,.535,4.62,.019,0xfff4db);
   for(let i=0;i<18;i++){
     const x=i*.742-6.34;
     box(x,-2.76,.022,.742,.324,.026,i%2?0xed3834:0xffebcf);
     orb(x,-2.88,.083,.092,.086,.063,0xf93c20,1);
   }
 });
 const plumes=part('Twin jets',[0,0,0],()=>{
   for(const s of [-1,1]){cyl(.631*s,.086,-.139,.059,.349,0x3cdfed,12,.148,1);orb(.631*s,.086,-.052,.114,.113,.167,0xc8faff,1)}
 });
 const spray=part('Sea spray',[0,0,0],()=>{
   for(let i=0;i<77;i++){
     const u=k.rand(),s=i%2?1:-1;
     orb(s*(.25+u*.95),u*2.42-.18,.023+.42*sin(PI*u)*k.rand(),.019+u*.048,.094,.061,0xcffcff,7);
   }
 });
 const sea=part('Ocean approach',[0,0,0],()=>box(0,0,-.061,270,270,.1,0x14abca,0,6));
 k.root.remove(k.root.children[0]);k.root.traverse(o=>{if(o.isMesh)o.material=material});
 scene.add(stage.root,k.root,egg.root,sonic.root,tails.root);
 stage.impact(1629,[1.71,-.711,1.06],{color:0xffbb42,scale:.083});
 stage.impact(1773,[-1.601,-.684,.05],{color:0xc2e9ff,scale:.135});
 function frame(cam,f){
   const t=f/60,q=(a,b)=>ramp(t,a,b);
   const shot=cuts.findLastIndex(([at])=>t>=at),a=Math.round(60*cuts[shot][0])/60,b=cuts[shot+1]?.[0]||42;
   const u=ramp(t,a,b),bookScene=shot>=13;
   const skim=shot===2;
   stage.seek(t);
   const distance=t<29.55?t*7.75:29.55*7.75+7.75*(Math.min(2.49,t-29.55)-Math.min(2.49,t-29.55)**2/4.98);
   stage.props['Touchdown lane'].position.y=distance%27;
   threshold.position.y=shot===7?-32+(t-17.01)*7.75:distance-246.2;
   endLine.value=threshold.position.y-3.29;
   const showFlight=shot<13&&shot!==0&&shot!==2;
   plane.visible=showFlight;
   const end=q(27.45,29.56),settle=q(29.57,29.74)-q(29.75,30.14);
   plane.position.z=-.007+.035*sin(8*t)*(1-q(22,26))-.401*end-.004*settle;
   plane.rotation.y=.011*sin(8*t)*(1-q(22,26))-.031*end;
   plane.rotation.x=-.007*sin(5*t)*(1-end);
   k.props.Propeller.rotation.y=62*t-1.95*Math.max(0,t-29)**2;
   k.props['Right wheel'].rotation.x=distance/.395;
   const release=q(27.67,28.36),sx=2.926+1.26*q(28.29,30.01),sy=-.511-5.2*q(28.72,30.36);
   sonic.root.visible=[1,3,4,5,6,7,9,10,11,12].includes(shot);
   if(sonic.root.visible)sonic.runner(t,release,1.916+plane.position.z-plane.rotation.y*sx,sx,sy,distance);
   const ex=bookScene?.499:shot===0?-.23:skim?0:mix(3.77,1.715,q(22.48,25.74));
   const ey=bookScene?.263:shot===0?0:skim?0:mix(-4.76,.233,q(22.31,26.72));
   const ez=bookScene?.038:skim?.156+.613*(1-q(4.52,5.82))+.71*q(6.04,7.38):shot===0?.195+.06*sin(4*t):.284-.173*q(23,25.4)+.176*q(25.57,27.11)-.217*end;
   const mobile=egg.root;
   mobile.visible=[0,2,8,9,10,11,12,13,14,15,16].includes(shot);mobile.scale.setScalar(bookScene?.73:.566);
   mobile.position.set(ex,ey,ez);
   mobile.rotation.set(skim?-.22+.44*u:.031*sin(t*3)*(1-q(22.3,24)),skim?-.32+.53*u:.042*sin(3.42*t)*(1-q(22.3,24)),bookScene?-.164:skim?.21:0);
   egg.pilot(t);
   saddle.visible=mobile.visible&&!bookScene&&!skim&&shot>=8;
   saddle.position.set(ex,ey-.907,ez+.555-.13*end);
   const captured=q(26.83,27.15);
   if(captured>0){
     const center=plane.localToWorld(V(1.711,-.674,1.121));
     center.z-=.143;
     saddle.position.lerp(center,captured);
   }
   plumes.visible=mobile.visible&&!bookScene&&t<29.56;plumes.position.copy(mobile.position);plumes.scale.z=.746+.193*sin(t*34);
   spray.visible=skim;spray.position.set(0,.19,0);spray.scale.setScalar(.53+.37*q(4.78,5.76)-.47*q(6.31,7.3)+.15*sin(29*t));
   sea.visible=skim||shot===7;sea.position.z=skim?0:-.672;
   for(const [name,obj] of Object.entries(stage.props)){
     obj.visible=!skim;const travel=distance-((a+b)*.5*7.75);
     if(!['Coastal shelf','Touchdown lane'].includes(name)){
       if(!obj.userData.reset)obj.userData.reset=obj.position.clone();
       obj.position.y=obj.userData.reset.y+(bookScene?0:travel-12);if(shot===7)obj.visible=false;
     }
   }
   threshold.visible=!skim;
   const pilot=tails.root;pilot.visible=(bookScene&&shot!==14)||[4,5,7,9,11,12].includes(shot);
   pilot.scale.setScalar(bookScene?.0098:.0081);
   pilot.position.set(bookScene?-.572:0,bookScene?-.262:.543,bookScene?0:2.161+plane.position.z);
   pilot.rotation.z=bookScene?.471:.248*sin(t*1.7);
   const tb=tails.bones;
   tb.Head.rotation.set(.072+.084*sin(5*t),.066*cos(4*t),bookScene?.146*sin(t*2.44):.18);
   const handover=q(32.07,33.81);
   book.visible=bookScene&&shot!==14;
   book.position.set(mix(-.53,.09,handover),-.972-.154*handover,.59+handover*.277+.035*sin(t*3));
   book.rotation.set(-.186+.066*sin(t*2.3),.091*cos(t*2.16),.105*(1-handover));
   book.scale.setScalar(.563);
   k.props['Assignment stamp'].visible=t>=37.39;
   for(const s of [-1,1]){
      const d=s===1?'L':'R';
      tb['Tail.'+d].rotation.set(.11*sin(t*5),s*.22,s*.38+.13*sin(t*4));
      tb['UpperLeg.'+d].visible=bookScene;tb['Tail.'+d].visible=bookScene;
      const dest=bookScene?V(-.49+s*.279+.12*handover,-.799,.886+handover*.103):V(s*.172,.201,2.92+plane.position.z);
      tails.chain('Arm',d,dest,V(s*.59,.62,-1));tails.angle(tb['Hand.'+d],-1.3,0,.12*s);
   }
   cam.up.set(0,0,1);cam.near=.032;cam.far=500;
   function look(eye,target,lens){
     cam.position.set(...eye);cam.lookAt(...target);cam.fov=lens;
     const dist=cam.position.distanceTo(V(...target));
     stage.setDepth(dist*.42,Math.max(dist*1.68,3.36));
   }
   switch(shot){
     case 0:look([ex-.74+.54*u,-2.25+.51*u,1.64],[ex,0,ez+1.035],43);break;
     case 1:look([sx+.21-u*.453,-3.17+u*.417,1.156],[sx,sy-.026,1.235],47);break;
     case 2:look([2.77-2.04*u,-4.96+1.15*u,1.81-.84*u],[0,0,.897],47);break;
     case 3:look([sx+.59-u*.38,-3.65,.904+.26*u],[sx-.293*u,sy,1.299],47);break;
     case 4:look([3.41+.595*u,-2.32+.887*u,.854],[1.641,-.716,1.133],41);break;
     case 5:look([6.46-1.56*u,-11.45+u*2.65,2.266+.991*u],[1.697,-.269,1.944],49);break;
     case 6:look([sx+1.79,sy-1.231+.759*u,.299],[sx,sy,.464],58);break;
     case 7:look([2.71-u*.71,8.91+u,7.995+1.73*u],[1.288,-4.83,1.351],56);break;
     case 8:look([ex-.646+.76*u,ey-1.58,ez+1.479],[ex,ey-.11,ez+1.04],39);break;
     case 9:look([5.49-.783*u,-5.79,.867+.388*u],[2.07+.25*(1-u),mix(-1.94,-.582,u),1.171],53);break;
     case 10:look([3.164-.401*u,-2.771+.64*u,.973+.151*u],[1.695,-.713,.987],45);break;
     case 11:look([sx+.18,-3.33,.89],[sx-.142,sy,1.019],48);break;
     case 12:look([9.38-6.98*u,-14.23-8.31*u,3.437+u*3.27],[.61,-.41,1.691],47);break;
     case 13:look([-.77+u*.92,-4.612+.52*u,1.457],[.016,-.349,1.091],49);break;
     case 14:look([-.051+.432*u,-1.324,1.63],[ex,ey,1.461],31);break;
     case 15:look([.03,-3.729+.313*u,1.435],[book.position.x,book.position.y,book.position.z],52);break;
     case 16:look([.591-.348*u,-4.367-.42*u,1.25],[.074,-.339,1.036],51);break;
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld();
   scene.updateMatrixWorld(true);
   return shot;
 }
 return {stage,frame,plane,sonic,tails,saddle,mobile:egg.root};
}
