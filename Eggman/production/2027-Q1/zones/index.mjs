import {runway} from "./runway.mjs";
import {art} from './kit.mjs';
import {effects} from './vfx.mjs';
import {nature} from './nature.mjs';
import {station,casino} from './metro.mjs';
import {green,resort,highland,grove} from './islands.mjs';
export const zones={
 'coastal-runway':{name:'Coastal Runway',build:runway,top:0x1d81db,horizon:0xcaf4ff,mist:0x95dfed,eye:[-1.6,-15,4.6],aim:[0,15,1.47],fov:49,solar:[.153,1,.263]},
 'station-square':{name:'Station Square',build:station,top:0x2781cf,horizon:0xffeff0,mist:0xe0e5ff,eye:[.65,-10,2.27],aim:[0,4,2.39],fov:51},
 'green-hill':{name:'Green Hill',build:green,top:0x0875ea,horizon:0xa3f5ff,mist:0x8cdbe7,eye:[.31,-9,2.12],aim:[0,3,1.84],fov:52},
 'ocean-resort':{name:'Ocean Resort',build:resort,top:0x119bec,horizon:0xe2feff,mist:0xc2eff9,eye:[-.48,-9,2.44],aim:[0,3,1.7],fov:49,bounce:0x9ba8af},
 casino:{name:'Casino',build:casino,top:0x120d35,horizon:0x8b247d,mist:0x642561,eye:[-.55,-9.75,2.14],aim:[0,4,2.27],fov:51,night:true,light:0xff9ace,bounce:0x8470b3,sun:0xaf2abb,solar:[-1,-1,.6],fog:.013},
 'hill-top':{name:'Hill Top',build:highland,top:0xa24aa0,horizon:0xffc77c,mist:0xf2a383,eye:[.68,-9.3,2.37],aim:[0,3.5,1.95],fov:52,solar:[-.081,1,.24],light:0xffaa5d,bounce:0xa17fb0,fog:.027},
 'mushroom-hill':{name:'Mushroom Hill',build:grove,top:0x14426c,horizon:0x69ffd1,mist:0x44b8a2,eye:[.39,-9,1.88],aim:[0,3.5,2.09],fov:51,night:true,light:0xffcd83,bounce:0x8381aa,fog:.044,key:[-.65,-.17,.72]}
};
export const zoneIds=Object.freeze(Object.keys(zones));
export function createZone(THREE,id){
 if(!zoneIds.includes(id))throw RangeError('Unknown set '+id);
 const p=zones[id],k=art(THREE,id,p);k.fx=effects(THREE,k.root);
 p.build(k,nature(k));
 function seek(seconds){
   if(!Number.isFinite(seconds))throw RangeError('Expected seconds');
   k.uni.time.value=seconds;for(const fn of k.moves)fn(seconds);k.fx.seek(seconds);
   k.root.updateMatrixWorld(true);
 }
 function frameCamera(cam,t=0,mode='wide'){
   if(!['wide','medium','close'].includes(mode))throw RangeError('Camera preset');
   const [x,y,z]=p.eye,dx=.49*Math.sin(t*.39);
   cam.up.set(0,0,1);cam.near=.038;cam.far=500;
   if(mode==='wide'){cam.position.set(x+dx,y+.38*Math.sin(t*.33),z+.1*Math.sin(t*.65));cam.lookAt(...p.aim);cam.fov=p.fov}
   if(mode==='medium'){cam.position.set(x+dx,-5.3,1.43);cam.lookAt(0,.08,1.16);cam.fov=40}
   if(mode==='close'){cam.position.set(.29+.27*dx,-2.52,1.41);cam.lookAt(0,0,1.46);cam.fov=36}
   cam.updateProjectionMatrix();cam.updateMatrixWorld();
 }
 function setDepth(base,range){
   if(!Number.isFinite(base)||!(Number.isFinite(range)&&range>0))throw Error('Check depth span');
   k.uni.depthBase.value=base;k.uni.depthRange.value=range;
 }
 seek(0);
 return {id,root:k.root,props:k.props,seek,frameCamera,setDepth,impact:k.fx.impact,clearImpacts:k.fx.clear,shadows:k.shadows,dispose:k.dispose};
}
