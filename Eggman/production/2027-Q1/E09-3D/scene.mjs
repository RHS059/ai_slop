import {art} from './kit.mjs';
import {loadCast} from './cast.mjs';
import {cabin,port,tube} from './cabin.mjs';
import {cargo} from './cargo.mjs';
import {ocean} from './water.mjs';
import {spray} from './spray.mjs';
const {sin,cos,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
export const cuts=[
 [0,'At the helm'],[1.35,'Triple knock'],[2.83,'Bathyscaphe'],[5.57,'Depth gauge'],
 [7.79,'Through the bubbles'],[11.63,'Postage due'],[13.51,'Refusal'],[15.26,'The breach'],
 [16.47,'Sea pressure'],[18.45,'Good carpet'],[20.02,'Paid off'],[21.87,'Last coin'],
 [23.47,'Sample tube'],[25.27,'A fair trade'],[27.73,'Incoming'],[29.56,'Unboxing'],
 [32.13,'The empty groove'],[34.05,'Buyer remorse'],[36.69,'Seat the seal'],
 [38.84,'Dry at last'],[41.22,'The bill'],[43.75,'Keep the change']
];
export function shoot(T,scene){
 const k=art(T,'Bathyscaphe',{top:0x00b9d3,horizon:0x116999,mist:0x09648c,light:0xffebcc,bounce:0x93a0c5,key:[-.55,-.47,.89],fog:.105});
 const room=cabin(k);
 const {parcel,coin,seal,lids}=cargo(k);
 const seawater=ocean(k,T),jets=spray(k);
 const base=room.room.children[0].material;
 const egg=loadCast(T,base,'model'),knux=loadCast(T,base,'knuckles');
 const V=(...a)=>new T.Vector3(...a);
 scene.add(k.root,egg.root,knux.root);
 const sleeve=k.part('Insert sleeve',[0,0,0],()=>{
   const p=[0,0,0],r=[.45,-.699,-.327];
   k.rod(p,r,.091,0xc9252c,20,.109);k.rod(p,[.073,-.118,-.052],.11,0xffb925,20,.117);
   k.rod(p,[.041,-.064,-.029],.114,0x1b2034,20,.12);
   k.rod(p,[.016,-.022,-.012],.12,0xeed8b0,20,.125);
 });
 const pulse=k.part('Contact sparks',[0,0,0],()=>{
   for(let i=0;i<9;i++){
     const a=i*PI*2/9+.37;
     k.triangle([.161*cos(a-.062),0,.161*sin(a-.062)],[.161*cos(a+.062),0,.161*sin(a+.062)],[.291*cos(a),0,.291*sin(a)],0xffe791,1);
   }
 });
 const telltale=k.part('Tube ready',[1.454,-.566,2.121],()=>k.face(0,0,0,.058,.017,0x32ffd5,18,1));
 const eg=egg.bones,kn=knux.bones;
 function frame(cam,f){
   const t=f/60,q=(a,b)=>ease(t,a,b),shot=cuts.findLastIndex(([at])=>t>=at);
   const a=cuts[shot][0],b=cuts[shot+1]?.[0]||45,u=q(a,b);
   const wide=shot===2;
   k.uni.time.value=t;k.uni.haze.value=wide?.034:.105;
   seawater(t,wide);jets(t,q);
   for(const p of Object.values(room))p.visible=!wide;
   const knocks=[1.44,1.97,2.55].reduce((v,s)=>v+q(s-.127,s)-q(s+.008,s+.166),0);
   const outside=[1,4,5,13,21].includes(shot);
   pulse.visible=false;
   telltale.visible=(t>=25.03&&t<25.26)||(t>28.36&&t<29.5&&sin(t*13)>0);
   for(let hit of [1.44,1.97,2.55,25.06,38.36]){
    const x=(t-hit)/.223;
    if(x>=0&&x<=1&&shot!==13){
      pulse.visible=true;
      pulse.position.set(...(hit<3?[.216,-.021,1.695]:hit<26?[1.454,-.58,1.598]:[.721,-.489,1.198]));
      pulse.scale.setScalar((hit<3?.69:1.424)*(.87+.41*x));pulse.rotation.y=x*.36;
    }
   }
   knux.root.visible=outside;
   const hover=.048*sin(t*2.7);
   const approach=q(7.79,9.28);
   const boatY=.649+(shot===4?.66*(1-approach):0);
   const px=shot===13?1.44:0;
   const pz=shot===13?1.62:1.38+.04*sin(t*3.58)-.39*(1-q(8.79,10.18));
   const py=boatY-.411;
   knux.root.scale.setScalar(.00845);
   knux.root.position.set(px,boatY,(shot===13?.462:.394)+hover);
   kn.Head.rotation.set(-.073+.069*sin(3*t),-.05-.16*q(10,11.45)+.16*q(12.4,13.3),-.09*sin(t*2.8));
   kn.Body.rotation.x=.025*sin(3.26*t);
   for(let s of [-1,1]){
     const side=s===1?'L':'R';
     kn['UpperLeg.'+side].rotation.x=.48+.29*sin(5*t+s*1.56);
     kn['LowerLeg.'+side].rotation.x=.56+.23*sin(5*t+s*1.56);
     kn['Foot.'+side].rotation.x=.18+.15*cos(t*3.31);
     for(let i=0;i<4;i++)kn['Lock'+i+'.'+side].rotation.y=-s*.16*(1+sin(t*3.65+i*.65));
     const knock=shot===1&&s===1;
     const goal=knock?V(.303-.107*knocks,.622-.32*knocks,1.553+.116*knocks):V(px+.36*s,py+.118,pz+.075);
     if(shot===13&&s>0)goal.lerp(V(1.788,.369,1.89),q(26.01,26.86));
     if(shot===21&&s<0)goal.set(-.424,.44,1.88+.066*sin(t*12));
     knux.chain('Arm',side,goal,V(s*.96,1,-1.1));
     knux.angle(kn['Hand.'+side],knock?-1.51:shot===13&&s>0?-2.291:shot===21&&s<0?-2.62:-.59,s*.05,0);
   }
   const blink=1-.96*([2.32,9.72,11.36,13.15,26.53,44.31].reduce((v,r)=>v+q(r-.071,r)-q(r,r+.086),0));
   for(let s of ['L','R'])kn['Eye.'+s].scale.z=blink;
   const bit=shot===11,transfer=shot===13;
   const paid=q(24.64,25.11),surrender=q(26.76,27.64),inward=q(27.8,29.29);
   const unbox=q(29.73,30.38),lift=q(30.24,31.55);
   const insert=q(36.95,38.35);
   const show=[0,6,8,10,11,15,17,19,20].includes(shot);
   egg.root.visible=show;
   egg.root.scale.setScalar(.00838);
   const profile=shot===8,admire=shot===17||shot===15;
   const x=profile?-.128:shot===20?-.29:0,y=profile?-1.69:-1.446;
   egg.root.position.set(x,y,.015);
   egg.root.rotation.z=profile?PI-.27:shot===20?2.93:.02;
   const shake=(q(13.72,14)-q(14.81,15.19))*.62*sin((t-13.78)*11.75);
   const lean=profile?.24*q(16.52,17.76):admire?.11:shot===20?.21:0;
   eg.Head.rotation.set(.021+.054*sin(3*t)-lean,.105*sin(t*3.72)+.042*shake,.13*sin(2.9*t)+shake);
   eg.Body.rotation.x=.036*sin(t*3.66)-lean*.52;
   eg.Moustache.rotation.y=.057*sin(12*t)+.065*shake;
   for(let s of [-1,1]){
     const side=s===1?'L':'R';
     const hold=admire||bit;
     let wrist=V(x+s*.47,(profile||shot===20)?y+.25:y-.27,1.45+.052*sin(t*3+s));
     if(hold)wrist.set(x+s*.38,y-.489,1.807+.04*sin(t*3+s));
     if(shot===15&&s>0)wrist.set(.214+.068*lift,-1.93,1.621+.245*lift);
     if(shot===17&&s<0)wrist.set(-.368,-1.93,1.432+.026*sin(4*t));
     if(shot===19)wrist.set(x+s*.367,y-.29,1.824+.11*sin(4.72*t+s));
     egg.chain('Arm',side,wrist,V(s*.97,.59,-.8));
     egg.angle(eg['Hand.'+side],hold?-1.636:shot===19?-2.76:-.676,0,egg.root.rotation.z);
   }
   const glove=(s)=>eg['Hand.'+(s===1?'L':'R')].localToWorld(V(0,0,-20));
   const palm=glove(1),other=glove(-1);
   parcel.visible=[4,5,13,14,15,17].includes(shot);
   parcel.scale.setScalar(1);
   parcel.position.set(px,py,pz);
   parcel.rotation.set(-.057,.043*sin(3.17*t),.029*sin(t*3.57));
   if(transfer){
     parcel.position.y-=surrender*.548;parcel.position.z-=surrender*.121;
   }
   if(shot===14)parcel.position.set(tube[0],-.463-inward*.91,1.586+.097*sin(inward*PI)-.163*inward);
   if(admire)parcel.position.set(-.04,-2.082,1.59+.024*sin(2.96*t));
   if(shot===17){parcel.position.z=1.328;parcel.position.x=-.096}
   for(let i=0;i<2;i++)lids[i].rotation.y=(i?1:-1)*unbox*2.131;
   coin.visible=bit||shot===12||shot===13||shot===21;
   coin.position.copy(palm);coin.position.z+=.148;
   if(shot===12)coin.position.set(tube[0],-1.134+.813*paid,1.613+.153*sin(paid*PI));
   if(shot===13)coin.position.set(1.594+.186*q(25.4,26.8),-.39+.503*q(25.4,26.8),1.442+.712*q(25.4,26.8));
   if(shot===21){coin.position.copy(kn['Hand.L'].localToWorld(V(0,0,-20)));coin.position.z+=.191}
   coin.rotation.set(.036*sin(t*6),.1*cos(t*7),shot===12?6.28*paid:shot===13?12.56*q(25.66,26.8):.52*sin(t*4));
   seal.visible=shot===15||shot===17||shot>=18;
   seal.position.set(.045+.101*lift,-2.053,1.591+.355*lift);
   seal.rotation.set(-1.53*(1-lift),0,.15*sin(3*t));
   seal.scale.setScalar(.53+.317*lift);
   if(shot===17)seal.position.copy(palm).add(V(-.116,-.041,.131));
   if(shot>=18){
     seal.position.set(.721+.095*(1-insert),-.414-.63*(1-insert),1.2+.116*(1-insert));
     seal.rotation.set(0,0,.245*(1-insert));seal.scale.setScalar(1+.075*sin(insert*PI));
   }
   // Detached close-up views use the same gloved hand and cuff as the full rig.
   const close=[12,18].includes(shot);
   if(!eg.Cuff) {
    const hand=eg['Hand.L'].clone();eg.Cuff=hand;scene.add(hand);
   }
   eg.Cuff.visible=close;sleeve.visible=close;
   if(close){
     eg.Cuff.scale.setScalar(.00838);
     const offset=shot===12?q(24.58,25.16):q(38.34,38.78);
     eg.Cuff.position.copy(shot===12?coin.position:seal.position).add(V(.129+offset*.29,-.138-offset*.485,-.152-offset*.13));
     eg.Cuff.rotation.set(2.43,.73,0);sleeve.position.copy(eg.Cuff.position);
   }
   cam.up.set(0,0,1);
   const target=V();
   function look(eye,point,lens){
     cam.position.set(...eye);target.set(...point);cam.lookAt(target);cam.fov=lens;
     const dist=cam.position.distanceTo(target);
     k.uni.depthBase.value=dist*.41;k.uni.depthRange.value=Math.max(.75,dist*1.72);
   }
   switch(shot){
    case 0:look([-.459+.68*u,-3.547+.424*u,1.843+.296*u],[0,y-.043,1.938],47);break;
    case 1:look([.018+.161*u,-1.79+.185*u,1.64],[.106,.157,1.71],49-2.66*knocks);break;
    case 2:look([-4.42+3.68*u,-8.643+.423*u,3.6-2.38*u],[0,0,1.64],54);break;
    case 3:look([-.88-.43*u,-1.78+.581*u,1.29],[-1.33,-.18,1.22-.135*u],47);break;
    case 4:look([-.31+.36*u,-3.318+1.406*u,1.472+.174*u],[0,.218,1.588],51);break;
    case 5:look([.031-u*.024,-1.36+.302*u,1.478],[0,.125,pz+.048],48);break;
    case 6:look([.327-.55*u,-3.397+.43*u,2.074],[0,y-.068,2.026],44);break;
    case 7:look([.32-u*.44,-1.42-.789*u,1.39],[.721-.12*u,-.425-u*.31,1.219],46);break;
    case 8:look([3.28-.25*u,-1.92+.392*u,1.29+.247*u],[.4,-1.226,1.145-.049*u],70);break;
    case 9:look([1.27-.71*u,-2.91,.963+.798*u],[.45,-1.74,.09],63);break;
    case 10:look([-.614+.497*u,-3.381+.242*u,1.495],[0,y-.048,1.984-.124*u],43);break;
    case 11:look([.638-.343*u,-3.458+.299*u,2.152],[.212,-1.83,1.966],48);break;
    case 12:look([.891+.546*u,-2.31+.17*u,1.765],[tube[0],-.532,1.514],55);break;
    case 13:room.room.visible=false;room.pipe.visible=false;look([1.82-.535*u,-2.133+.2*u,1.907],[1.48,.15,1.846],50);break;
    case 14:look([1.764-.525*u,-2.883-.48*u,1.93],[1.45,-.544-inward*.6,1.587],52);break;
    case 15:look([-.122+.254*u,-3.441+.045*u,2.654-.524*u],[.01,-1.958,1.714+.187*u],51);break;
    case 16:look([.183-.583*u,-1.38-.446*u,1.34],[.671,-.447,1.204],51);break;
    case 17:look([.516-.36*u,-3.366+.24*u,2.042],[.143,-1.809,1.883],56);break;
    case 18:look([.116+.444*u,-2.528+.648*u,1.547],[.827-.123*u,-.889+.442*u,1.238],47);break;
    case 19:look([.559-.603*u,-3.427+.108*u,1.862],[0,y-.08,1.943],49);break;
    case 20:look([1.496-.596*u,-.793,1.138+1.714*u],[.354,-1.758,.154+.093*u],66);break;
    case 21:look([-.213+.369*u,-2.36+.685*u,1.63],[0,.26,1.666],53);break;
   }
   if(profile)room.pipe.visible=false;
   if(shot===20)room.pipe.visible=false;
   cam.updateProjectionMatrix();cam.updateMatrixWorld();
   scene.updateMatrixWorld(true);
   return shot;
 }
 return {frame};
}
