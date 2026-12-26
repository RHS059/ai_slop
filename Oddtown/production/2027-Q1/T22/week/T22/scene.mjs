import fs from 'node:fs';
import * as T from '../../key/studio/vendor/three.module.min.js';
import {init,done,cur,cut,joe,hand,prop,socket,at} from '../core.mjs';
import {citizen} from '../citizen.mjs';
import {sample,tracks,validate} from '../../key/studio/timeline.js';
import {buildProps} from './props.mjs';
import {openHill,level,center,tilt,length,lip} from './hill.mjs';
import {caption} from './subtitles.mjs';
const meta=init(22),root='week/T22/';
openHill();buildProps();caption(meta,root);
const {PI,sin,cos,abs,min,max,hypot}=Math,D=PI/2,J=PI,sides=[-1,1],blank=[0,0,0];
const clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
const ramp=(u,a,b)=>clamp((u-a)/(b-a)),ease=t=>t*t*(3-2*t),step=(u,a,b)=>ease(ramp(u,a,b));
const pulse=(u,mid,w)=>Math.exp(-((u-mid)**2)/(w*w)),plus=(a,b)=>a.map((v,i)=>v+b[i]);
const turn=([x,y,z],t)=>[x,y*cos(t)-z*sin(t),y*sin(t)+z*cos(t)];
const plane=(x,y,z)=>plus([0,level(center),center],turn([x,y,z],tilt));
const bend=z=>tilt*step(-z,-.63,.63)*(1-step(-z,17.38,18.62));
const axis=(x,z,h=0)=>[x,level(z)+h,z];
function shot(b,title,eye,target,fov=44,stage='downhill',to=null){
 const camera={eye,target,fov};
 if(to){camera.endEye=to[0];camera.endTarget=to[1];camera.endFov=to[2]||fov}
 const s=cut(b,stage,camera,title,13);if(stage==='downhill')prop('grove');return s;
}
function move(id,fn,stride=3){
 const len=cur().end-cur().start-1,keys=[];
 for(let i=0;i<len;i+=stride){const t=i/len;keys.push([t,...fn(t)])}
 keys.push([1,...fn(1)]);
 return prop(id,keys[0][1],keys[0][3],keys[0][2],keys);
}
function cycle(trike,fn){
 const wheel=trike?'front':'wheel';
 const part=(id,offset,spin=0)=>move(id,u=>{
  const [origin,rot,distance,scale=1]=fn(u),p=plus(origin,turn(offset.map(x=>x*scale),rot));
  return [p,[rot-spin*distance,0,0],scale]
 },2);
 part(trike?'trike':'bike',blank);
 if(trike){
  part('front',[0,.292,-.332],1/.292);
  for(const sign of sides)part('rear',[sign*.325,.169,.308],1/.169);
  part('crank',[0,.292,-.332],1/.292)
 }else{
  for(const s of sides)part(wheel,[0,.345,s*.571],1/.345);
  part('crank',[0,.286,.09],1/.693)
 }
}
function onRoad(x,z,travel){return [axis(x,z,.005),bend(z),travel]}
function mouth(open=()=>0,awake=()=>1,squint=()=>0,look=()=>0){
 prop('pit',plane(0,0,0),1,[tilt,0,0]);
 for(const s of sides){
  move(s>0?'upper':'lower',u=>[plane(0,0,s*length),[tilt-s*open(u)*1.471,0,0],1]);
  move('eye',u=>{
   const rise=awake(u),eye=1-.79*squint(u);
   return [plane(s*.563,-.43+.656*rise-.134*squint(u),1.984),[tilt+.21-.318*look(u),s*.143,0],max(.01,eye*rise)]
  });
  move('brow',u=>{
   const rise=awake(u);
   return [plane(s*.568,-.43+1.057*rise-.492*squint(u),2.028),[tilt,0,s*(.21+.29*look(u))],max(.01,rise)]
  })
 }
}
function bump(path,k=1){
 move('bulge',u=>{const [x,z,h]=path(u);return [[x,level(z)+h-.35*k,z],[bend(z),0,0],k]})
}
function particles(name,n,origin,start,duration,spread=1){
 for(let i=0;i<n;i++){
  const dir=i*2.399963,offset=start+.12*duration*(i%4);
  move(name,u=>{
   const t=ramp(u,offset,offset+duration),size=max(.001,sin(PI*t));
   const [x,y,z]=origin(t,i);
   return [[x+cos(dir)*t*spread,y+t*spread*(.25+i%5*.18)-t*t*.72,z+sin(dir)*t*spread],[i+t*3,dir,t*4],size*(.62+(i%4)*.18)]
  },3)
 }
}
const dad=(...args)=>citizen('dad',...args);
const raised=[-1.31,0,.004];
const low=[-.168,0,.051];
// 01. Show the downhill destination as soon as the bike slips out of Joe's hand.
shot(.39,'The handlebars slip',[2.24,1.73,-2.82],[.336,1.023,.522],48);
joe(.62,.94,J+.135,{face:[[0,'happy'],[.56,'worry'],[.85,'gasp']],L:[[0,-1.261,0,.015],[.42,-1.27,0,.015],[.73,-1.71,0,.09],[1,-1.34,0,.036]],H:[[0,.25,.19,.054],[.45,.193,.24,0],[.9,.307,-.13,-.04]]});
cycle(false,u=>{const d=.664*ramp(u,.36,1)**2;return onRoad(-.204,.916-d,d)});
shot(1,'Crest to the blue house',[.611,2.863,3.381],[-.228,-1.194,-5.283],53);
mouth(u=>.047*pulse(u,.932,.091),u=>step(u,.71,.97));
cycle(false,u=>{const d=3.786*(.49*u+.51*u*u);return onRoad(-.204,.252-d,d+.664)});
// 02. The front tire tips between two hinged sections of roadway.
shot(1.715,'The gulp',[2.78,3.109,-9.751],[0,-1.332,center+.348],52);
const gulp=u=>step(u,.046,.268)*(1-step(u,.618,.77));
mouth(gulp,()=>1,u=>pulse(u,.746,.062),u=>.66-1.5*step(u,.102,.592));
cycle(false,u=>{
 const t=ramp(u,0,.581),drop=ramp(u,.196,.623),z=-3.534-2.043*t;
 return [axis(-.204,z,.009-2.361*drop**2),tilt-.934*step(u,.12,.483),4.44+2.17*t,max(.004,1-step(u,.565,.642))]
});
particles('puff',7,()=>plane(0,.068,0),.746,.183,1.05);
shot(2,'Joe checks the empty slope',[.24,1.642,-1.392],[.571,1.517,.756],35);
joe(.591,.792,J,{face:[[0,'gasp'],[.7,'worry']],H:[[0,.32,.04,0],[.47,.06,.09,-.13],[1,.31,0,.061]],L:[-.984,0,.344],R:[-.841,0,-.37]});
// 03. Bell call and response. The bell stays parented to the hand.
shot(2.513,'Joe rings twice',[.228,1.718,-1.73],[.581,1.353,.629],47);
{
 const a=joe(.21,.81,J-.154,{face:[[0,'focus'],[.83,'neutral']],H:[[0,.126,-.267,.082],[.83,.24,-.08,-.075]],
 R:[[0,-.68,0,-.081],[.22,-1.665,0,-.077],[.43,-1.69,0,-.077],[.497,-1.284,0,-.051],[.56,-1.784,0,-.077],[.691,-1.688,0,-.077],[.761,-1.306,0,-.044],[.834,-1.789,0,-.064],[1,-1.665,0,-.076]]});
 hand(a,'bell',1.04,[0,-.007,.237],[D,0,0]);
 for(const u0 of [.494,.759])move('ping',u=>{const t=ramp(u,u0,u0+.182);return [[.855,1.364,.164],[0,0,0],max(.003,1.55*sin(PI*t))]});
}
shot(3,'Two answers from the asphalt',[.56,1.581,-9.933],[0,-1.322,-5.032],53);
const response=u=>pulse(u,.337,.047)+pulse(u,.692,.047);
mouth(u=>response(u)*.124,()=>1,u=>response(u)*.83,u=>sin(PI*u)*.53);
for(const [j,u0]of [.328,.68].entries()){
 move('ping',u=>{const t=ramp(u,u0,u0+.266);return [plane(j?-.485:.485,.13+1.023*t,-.068),[D+tilt,0,0],max(.003,2.62*sin(PI*t))]});
}
// 04. The buried wheels travel up the road and change lanes.
shot(3.518,'Rattle under the road',[3.335,2.278,-4.988],[.046,-.016,-2.013],49);
mouth(()=>0,u=>1-step(u,0,.24));
for(const s of sides)bump(u=>[s*(.594+.24*sin(u*11)),mix(-4.132,-.172,step(u,s<0?.047:0,s<0?.896:.753)),.346*step(u,.082,.207)*(1-step(u,.689,.991))],s<0?.946:1.083);
joe(.22,.61,J+.13,{face:'worry',H:[[0,.32,-.26,.062],[.48,.554,.36,0],[1,.4,-.21,-.2]]});
shot(4,'It stops under Joe',[2.094,1.27,-2.79],[.038,.866,.388],44);
joe(0,.312,J,{face:[[0,'worry'],[.231,'gasp'],[.72,'focus']],jump:[[.181,.509,.218]],L:[[0,...low],[.259,-.961,0,.386],[.551,...low]],R:[[0,-.266,0,-.071],[.276,-.714,0,-.363],[.6,-.113,0,-.05]],H:[[0,.364,.18,0],[.377,.55,-.157,-.06],[.76,.24,.273,.107],[1,0,.592,0]]});
bump(u=>[.004,-1.574+2.701*step(u,.028,.596),.331*pulse(u,.326,.166)]);
// 05. Dad brings the wrong tool. Joe has a much smaller one.
shot(4.511,'Dad arrives',[.24,1.577,-5.14],[-.064,1.063,.68],48);
{
 const d=dad(-.632,1.546,J-.24,{walk:[.893,.02,.63],face:[[0,'focus'],[.679,'grin'],[.947,'worry']],L:[-.28,0,.036],strength:0,H:[[0,.141,-.19,0],[.507,-.094,0,.071],[1,.041,-.404,.087]]});
 hand(d,'shovel',1,[0,-.042,.111],[.286,0,0],1);
 joe(.753,.609,J+.428,{face:[[0,'sad'],[.386,'worry'],[.795,'happy']],H:[[0,.348,-.54,.023],[.42,-.03,.504,.044],[1,-.143,.324,-.092]],R:[[0,...low],[.876,-1.124,0,-.267]]})
}
shot(5,'The secret ingredient',[.361,1.642,-1.982],[.976,1.39,.617],47);
{
 const a=joe(.66,.709,J-.117,{face:[[0,'neutral'],[.41,'mean'],[.693,'grin']],H:[[0,0,-.021,-.028],[.43,-.054,-.027,-.116],[.71,.167,-.361,.031],[1,-.04,.025,.033]],
 R:[[0,-.077,0,-.063],[.446,-.232,0,-.077],[.618,-1.427,0,-.01],[.734,-1.251,0,-.052],[.842,-1.536,0,-.058],[1,-1.332,0,-.044]]});
 hand(a,'pepper',.961,[.017,-.036,.242],[D-.219,0,0]);
}
// 06. Track the real rolling barrel. The perforated cap faces the camera.
shot(5.337,'Roll past the curb',[-1.603,.833,-1.632],[1.12,.401,.384],38);
{
 const a=joe(.529,.863,J-.41,{face:'focus',T:[[0,.188,0,0],[.302,.46,0,-.267],[.569,.449,.032,-.252],[1,.151,0,-.121]],
 H:[[0,.32,-.27,.027],[1,.326,-.35,0]],R:[[0,-.767,0,-.07],[.245,-.118,0,-.097],[.478,-.354,0,-.039],[.729,-1.174,0,-.19],[1,-1.3,0,-.224]]});
 const motion=tracks(a,cur().start);
 const palm=u=>{
  const pose=sample(motion,cur().start+at(u)),V=(...v)=>new T.Vector3(...v);
  return V(-.177,-.568,.156).applyEuler(new T.Euler(...pose.bones['upper_arm.R']))
    .add(V(-.353,.176,0)).applyEuler(new T.Euler(...pose.bones.torso))
    .add(V(0,1.0586,0)).applyEuler(new T.Euler(0,a.yaw,0))
    .add(V(...pose.position)).toArray();
 };
 const start=palm(.26);
 move('pepper',u=>{
  const t=ramp(u,.26,1),z=mix(start[2],-.506,t),end=axis(.748,-.506,.151);
  const pos=u<.26?palm(u):[mix(start[0],end[0],t),max(level(z)+.153,start[1]-3.22*t*t),z];
  return [pos,[bend(z)-t*.87/.144,0,D],1]
 });
}
shot(5.677,'Pepper in the cracks',[-1.64,1.041,-1.609],[.746,-.151,-.506],41,'downhill',[[-2.263,-.232,-5.499],[.125,-1.321,-4.346]]);
mouth(()=>0,u=>step(u,.62,1),()=>0,u=>step(u,.58,.98));
const shake=u=>{const t=u;return axis(.748-.623*t,-.506-3.84*t,.153)};
move('pepper',u=>[shake(u),[tilt-(4.046*u+.87)/.144,0,D],1]);
for(let i=0;i<13;i++){
 const u0=.07+i*.063,home=shake(u0);
 move('grains',u=>{const f=ramp(u,u0,u0+.183);
  return [plus(home,[-.249-.209*f,.039+.14*sin(PI*f)-.417*f*f,-.398*f]),[f*3+i,u*8,0],max(.002,.761*sin(PI*f))]
 });
}
shot(6,'Both duck',[.058,1.302,-5.607],[.018,.911,.79],45);
for(const s of sides){
 const a=(s<0?dad:joe)(.696*s,.614,J-.089*s,{
 face:[[0,'focus'],[.284,'gasp'],[.6,'smug']],blink:[.43,.58],
 T:[[0,.048,0,0],[.32,-.123,-.057,.057],[.552,.485,0,.203*s],[1,.458,-.172*s,.113*s]],
 H:[[0,.276,.127*s,0],[.51,.651,.132*s,0],[1,.613,.241*s,-.123]],
 L:[[0,...low],[.511,-2.36,0,.035],[1,-2.663,0,.034]],
 R:[[0,-.036,0,-.044],[.492,-2.405,0,-.106],[1,-2.553,0,-.029]],
 seat:[[0,0],[.293,0],[.638,.951],[1,.977]]
 });
}
prop('shovel',[-1.325,.179,.464],1,[1.472,0,.204]);
// 07. Compression, release and the bicycle's ballistic arc.
shot(6.395,'The windup',[.144,1.671,-9.483],[0,-1.048,-4.806],53);
const inhale=u=>step(u,.581,.891);
mouth(u=>.166*step(u,0,.376)+.834*inhale(u),()=>1,u=>step(u,.15,.605)*(1-step(u,.776,.935)),u=>-.79+1.652*inhale(u));
move('pepper',u=>[axis(.078+u*.376,-4.417-u*.571,.174-u*inhale(u)),[tilt-u*7,0,D],1]);
particles('grains',7,t=>plane(.003,.118+t*.43,1.02),.006,.436,.649);
particles('puff',11,t=>plane(0,.36+1.214*t,0),.811,.712,1.581);
shot(7,'The bicycle flies free',[3.916,1.943,-10.007],[0,-.4,-5.423],51,'downhill',[[3.916,.521,-14.29],[0,-1.78,-9.718]]);
mouth(u=>1-step(u,.561,.794),()=>1,u=>pulse(u,.107,.097),u=>sin(u*PI));
const flight=(u,h)=>{const t=ramp(u,0,.762);return h*(4*t*(1-t))+.258*pulse(u,.83,.041)+.063*pulse(u,.954,.024)};
cycle(false,u=>{
 const z=-5.36-4.224*u,h=flight(u,2.909)-1.341*(1-step(u,0,.091));
 return [axis(.179,z,.009+h),tilt-.461*sin(u*PI/.762)*(1-step(u,.632,.791)),5.218+4.43*u]
});
particles('puff',14,t=>plane(0,.348+2.142*t,-.211),0,.417,1.567);
// 08. A second, smaller sneeze. The child-size tricycle follows.
shot(7.574,'Three little wheels',[3.303,.412,-8.165],[0,-.971,-5.46],46,'downhill',[[3.303,-.413,-10.738],[0,-1.65,-7.979]]);
const twitch=u=>step(u,.133,.213)*(1-step(u,.545,.681));
mouth(twitch,()=>1,u=>pulse(u,.163,.081),u=>sin(u*11));
cycle(true,u=>{
 const t=ramp(u,.239,.841),z=-5.379-2.652*ramp(u,.239,1);
 return [axis(-.107,z,.011+5.375*t*(1-t)+.142*pulse(u,.907,.041)-1.398*(1-step(u,.223,.346))),tilt+.292*sin(PI*t*2),3.096*t,max(.004,step(u,.167,.263))]
});
particles('puff',7,t=>plane(.085,.192+t*.954,-.15),.217,.303,1.072);
shot(8,'Dad recognizes it',[-.283,1.71,-1.782],[-.367,1.324,.584],44);
dad(-.371,.621,J+.081,{face:[[0,'gasp'],[.283,'happy'],[.62,'grin'],[.851,'laugh']],H:[[0,.38,-.058,0],[.272,.188,.061,.091],[.51,-.083,-.099,-.12],[.938,-.232,.142,.051]],L:[[0,...low],[.774,-1.45,0,.311]],R:[[0,...low],[.74,-1.393,0,-.328]]});
// 09. The crank and Dad's R6 hip angles share the front wheel phase.
function ride(from,to,prior=0){
 const path=u=>onRoad(-.265,mix(from,to,u),prior+(from-to)*u/Math.cos(tilt));
 cycle(true,path);
 dad(-.265,from,J,{scale:.89,face:'grin',blink:[.61],T:[0,0,0],H:[[0,-.091,0,-.03],[.46,-.131,-.081,.094],[1,-.081,.072,-.043]],
 L:[-1.313,0,.006],R:[-1.313,0,-.006],
 contact(a,k,u){
  const [position,rot,distance]=path(u);
  const angle=-distance/.292;
  k.position=plus(position,turn([0,-.117+.011*cos(2*angle),.229],rot));
  k.rotation=[-rot,0,0];
  k.jointPositions={torso:blank};
  for(const s of sides){
   const name='thigh.'+(s>0?'R':'L'),targetY=.292+.118*s*cos(angle),targetZ=-.332+.118*s*sin(angle);
   const dy=.51-targetY,dz=.229-targetZ,angleLeg=-Math.atan2(dz,dy);
   k.bones[name]=[angleLeg,0,0];
   const gap=hypot(dy,dz)-.617;
   k.jointPositions[name]=[0,-gap*cos(angleLeg)/.89,gap*sin(-angleLeg)/.89]
  }
 }});
}
shot(8.546,'Dad rides again',[2.115,-2.483,-14.418],[-.251,-2.807,-10.773],42,'downhill',[[2.115,-3.724,-18.134],[-.251,-4.048,-14.489]]);
ride(-10.773,-14.489);
shot(9,'Home and one more rumble',[-1.262,-.451,-9.751],[0,-4.711,-17.419],46);
ride(-14.489,-19.862,3.91);
bump(u=>[.558,-17.964+3.46*step(u,.218,.974),.405*step(u,.136,.484)*(1-step(u,.831,1))],1.364);
done();
const file=root+'project.json',movie=JSON.parse(fs.readFileSync(file));
movie.assets.downhill='./'+lip;
for(const [id,path] of Object.entries(movie.assets))if(!fs.existsSync('key/studio/'+path))throw Error('Missing '+id+' at '+path);
fs.writeFileSync(file,JSON.stringify(validate(movie)));
