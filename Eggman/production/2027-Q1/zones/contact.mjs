import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import {zones} from './index.mjs';
const dir=import.meta.dirname;
const require=createRequire(path.resolve(process.env.STUDIO_FILM||path.join(dir,'../studio-film'),'town/Town-Source/package.json'));
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const img=createCanvas(1272,1690),g=img.getContext('2d');
function text(s,x,y,size,color,bold=false){
  g.fillStyle=color;g.font=(bold?'bold ':'')+size+'px "DejaVu Sans"';g.fillText(s,x,y);
}
g.fillStyle='#101521';g.fillRect(0,0,img.width,img.height);
text('SHORTS STUDIO     /     ENVIRONMENT TESTS',36,41,18,'#80e3ca',true);
text('Six locations for the next flight',36,98,49,'#f9f7ee',true);
text('THREE.JS   /   R180',1024,95,17,'#a2acc4',true);
const ids=['station-square','green-hill','ocean-resort','casino','hill-top','mushroom-hill'];
for(let i=0;i<6;i++){
 const id=ids[i],x=36+(i%3)*406,y=132+Math.floor(i/3)*763;
 g.drawImage(await loadImage(path.join(dir,'proof',id+'.png')),x,y,388,690);
 text('0'+(i+1),x,y+728,18,'#80e3ca',true);
 text(zones[id].name,x+40,y+728,26,'#fffbee',true);
}
fs.writeFileSync(path.join(dir,'Zone-Contact-Sheet.jpg'),img.toBuffer('image/jpeg',95));
