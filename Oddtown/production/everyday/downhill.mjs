import fs from 'node:fs';
import {make,zero,bx,cy,bl,disc,sign,navy,cream} from './week/shapes.mjs';
const grade=.335, bottom=-18*grade, tilt=-Math.atan(grade), length=Math.hypot(18,18*grade);
const p=[];
function box(...v){p.push(bx(...v))}
function tree(x,y,z,r=1){
 p.push(cy(x,y+.62*r,z,.143*r,1.35*r,'#865633',zero,.176*r,8));
 for(let i=0;i<3;i++)p.push(cy(x,y+(1.55+.54*i)*r,z,.16*r,1.36*r,['#185b47','#368858','#68a84b'][i],zero,(1.01-i*.14)*r,8))
}
function cottage(x,y,z,paint,roof,hero=false){
 const w=hero?5.7:4.6;
 box(x,y+1.72,z,w,3.44,4.15,paint);
 box(x,y+.17,z,w+.13,.34,4.22,'#e7d29d');
 for(let i=0;i<14;i++){const half=Math.max(.02,w*.5*(1-i/14)-.31);box(x,y+3.31+i*.124,z,half*2,.14,4.11,paint)}
 for(const s of [-1,1]){
   box(x+s*(w*.25+.08),y+4.15,z,Math.hypot(w*.5+.43,1.94),.22,4.73,roof,[0,0,-s*Math.atan(1.74/(w*.5))]);
   box(x+s*(w*.25+.08),y+4.12,z+2.385,Math.hypot(w*.5+.43,1.94),.16,.072,cream,[0,0,-s*Math.atan(1.74/(w*.5))]);
   box(x+s*(w*.5-.066),y+1.84,z+2.09,.14,3.25,.112,cream);
   const a=x+s*w*.307;
   box(a,y+1.68,z+2.10,w*.218,1.64,.16,cream);
   box(a,y+1.68,z+2.21,w*.187,1.44,.101,'#7dc3df');
   box(a,y+1.68,z+2.284,.07,1.44,.061,cream);
   box(a,y+1.68,z+2.284,w*.188,.061,.061,cream);
   box(a,y+.85,z+2.245,w*.247,.115,.38,cream);
   if(hero)for(let i=0;i<3;i++)p.push(bl(a+(i-1)*.45,y+.54,z+2.65,.89,.93,.87,['#42804a','#559f49','#427142'][i]));
 }
 box(x-1.48,y+4.38,z-.9,.68,2.15,.69,'#944c3c');
 box(x-1.48,y+5.45,z-.9,.83,.27,.82,'#d1a479');
 box(x,y+1.26,z+2.17,1.35,2.49,.16,cream);
 box(x,y+1.22,z+2.26,1.146,2.32,.12,hero?'#065476':'#50566c');
 box(x,y+1.76,z+2.335,.815,.72,.084,'#81bedb');
 p.push(disc(x+.407,y+1.16,z+2.36,.079,.094,'#ffb122'));
 box(x,y+.067,z+2.57,1.89,.18,.74,'#b2a085');
 if(hero){
   for(let i=0;i<7;i++)box(x+(i-3)*.31,y+2.57,z+2.51,.316,.15,.91,i%2?cream:'#f58327',[.26,0,0]);
   for(const [g,a,b,c,...rest] of sign('JOE',1.77,.67,navy,cream))p.push([g,x+a,y+3.414+b,z+2.155+c,...rest]);
 }
}
export function buildDescent(){
 p.length=0;
 const road='#535e6c',walk='#d2c2a6',grass='#78ae4d';
 box(0,-.16,3.45,47,.32,6.902,grass);
 box(0,-.061,3.43,4,.126,6.89,road);
 box(0,bottom-.2,-32,66,.4,28.08,grass);
 box(0,bottom-.04,-19.6,60,.093,3.38,road);
 box(0,bottom-.06,-22.36,1.56,.142,3.15,walk);
 const slope=(x,z,w,h,d,c,offset=0)=>box(x,z*grade+offset-h*.529,z,w,h,d,c,[tilt,0,0]);
 slope(0,-9,48,.6,length,grass);
 slope(0,-9,4.01,.122,length,road,.012);
 for(const s of [-1,1]){
   slope(s*2.47,-9,.96,.182,length,walk,.092);
   slope(s*1.769,-9,.067,.018,length,'#fadd8c',.024);
   slope(s*3,-9,.11,.12,length,'#af9f81',.125);
   slope(s*3.02,-9,.11,.134,length,'#9d6741',.98);
   slope(s*3.02,-9,.103,.12,length,'#b18750',.547);
   for(let i=0;i<=9;i++){
     const z=-i*2;
     box(s*3.02,z*grade+.57,z,.156,1.09,.154,'#975535');
     box(s*3.02,z*grade+1.156,z,.182,.155,.182,cream);
     if(i%2===0)tree(s*(4.91+(i%3)*.54),z*grade-.3,z-.88,1.39+.15*i%1);
   }
   for(let j=0;j<7;j++)tree(s*(6.5+(j%2)*1.217),-1.2-j*.85,-1.24-j*2.31,1.5+.11*((j*7)%3));
   for(let j=0;j<5;j++)box(s*1.36,bottom+.011,-18.44-j*.585,.57,.025,.35,cream);
   for(let j=0;j<5;j++)box(s*(1.58+j*.653),bottom+.053,-21.55,.645,.101,.88,walk);
   for(let j=0;j<6;j++)box(s*(1.48+j*.534),bottom+.5,-22.13,.089,.98,.115,cream);
   box(s*2.78,bottom+.68,-22.13,2.88,.10,.11,cream);
   tree(s*4.5,bottom,-24.23,1.76);tree(s*5.25,bottom,-27.7,1.98);
   cottage(s*8.28,bottom,-25.44,s>0?'#f3b551':'#9cc8b8','#34516e');
   for(let k=0;k<7;k++)tree(s*(.99+k*2.2),bottom,-30-(k%3),1.78+.18*(k%4));
 }
 for(let i=0;i<10;i++)slope(0,-.94-1.762*i,.072,.017,.71,cream,.025);
 cottage(0,bottom,-25.27,'#62a3d3','#b34a2e',true);
 for(let i=-9;i<=9;i++){
   const h=4+(i*17+117)%7;
   box(i*3.86,bottom+h*.5,-39-(i%3),3.67,h,4.5,['#9abcc8','#7ca3b7','#b0c5cc'][(i+9)%3]);
   box(i*3.86,bottom+h,-39-(i%3),3.88,.19,4.7,'#f0d8a8');
 }
 make('SET_downhill',p);
 fs.renameSync('key/studio/models/week/SET_downhill.glb','key/studio/models/places/downhill.glb');
}
