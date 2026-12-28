import {TAU} from './kit.mjs';
const {sin,cos}=Math;
export function nature(k){
 const {box,orb,cyl,rod,quad,triangle,rand,pick,tint,curve,fx}=k;
 function frond(x,y,z,angle,size,col,tilt=0){
   const u=cos(angle),v=sin(angle);
   function at(t,w=0,h=0){
     const l=t*size,offset=size*w;
     return [x+u*l-v*offset,y+v*l+u*offset,z+size*(sin(t*3.31)*.26+t*tilt-.13*t+h)];
   }
   for(let i=0;i<9;i++){
     const t=i/9,b=(i+1)/9,w=.155*sin(.3+2.78*t);
     for(const s of [-1,1])quad(at(t),at(b),at(b+.03,w*.62*s,-.082),at(t+.024,w*s,-.044),tint(col,.84+.24*rand()),4);
     rod(at(t),at(b),size*.011,0x91b63c,5,size*.009,4);
   }
 }
 function palm(x,y,z,h,d=.18){
   const at=t=>[x+d*h*t*t,y+.31*sin(t*2.),z+h*t];
   for(let i=0;i<14;i++){
     rod(at(i/14),at((i+1)/14),h*(.052-.0014*i),i%2?0x985030:0xb76b39,9,h*(.044-.0014*i),2);
     rod(at(i/14),at((i+.17)/14),h*(.053-.0014*i),0xe19953,9,h*(.052-.0014*i),2);
   }
   const tip=at(1);
   for(let i=0;i<13;i++)frond(...tip,TAU*i/13,h*(.37+.17*rand()),pick([0x62c333,0x188f4e,0x8bda35,0x35a345]),i%2?.32:-.24);
   for(let i=0;i<4;i++)orb(tip[0]+.17*cos(2*i),tip[1]+.2*sin(2*i),tip[2]-.18,.18,.17,.225,0x7b4028);
 }
 function tuft(x,y,z,s,col=0x58ad31,n=9){
   for(let i=0;i<n;i++){
    const a=TAU*i/n,l=s*(.35+.7*rand()),w=s*.14;
    const p=[x+cos(a)*l*.3,y+sin(a)*l*.3,z],q=[x+cos(a)*l,y+sin(a)*l,z+l*.66],m=[x+cos(a)*l*.44,y+sin(a)*l*.44,z+l*.5];
    for(const d of [-1,1])triangle(m,[p[0]-sin(a)*w*d,p[1]+cos(a)*w*d,z-.03],q,tint(col,.72+rand()*.5),4);
   }
 }
 function flower(x,y,z,h,col=0xffbc24){
   const r=h*.23;
   curve([[x,y,z],[x-.05,y,z+h*.58],[x,y,z+h]],h*.024,0x35852d,6,h*.016);
   orb(x+h*.109,y,z+h*.475,h*.172,h*.06,h*.046,0x79c634,4,[0,-.43,0]);
   orb(x-h*.146,y,z+h*.313,h*.15,h*.066,h*.044,0x438f2f,4,[0,.4,0]);
   for(let i=0;i<11;i++){
     const a=TAU*i/11;
     orb(x+r*.79*cos(a),y,z+h+r*.79*sin(a),r*.57,r*.22,r*.27,i%3?col:tint(col,.89),4,[0,-a,0],0,0);
   }
   orb(x,y-.048,z+h,r*.633,r*.31,r*.633,0x7a3b17,5);
   for(let i=0;i<7;i++)orb(x+r*.364*cos(i*.92),y-.048-.25*r,z+h+r*.364*sin(i*.92),r*.072,r*.063,r*.074,0xee8d19,0,0,0,0);
 }
 function conifer(x,y,z,h,b=0x22695b){
   cyl(x,y,z+.3*h,.054*h,.6*h,0x652e22,7,.028*h,2);
   for(let i=0;i<5;i++){
    const w=h*(.259-.029*i);
    cyl(x,y,z+(.36+.122*i)*h,w,h*.36,tint(b,.73+i*.12),9,.01,3);
    cyl(x,y,z+(.263+.122*i)*h,w*.61,.063*h,tint(b,1.28),9,w*.55,3);
   }
 }
 function spire(x,y,z,h,r,c=0x35797b,grass=0x63b932,n=11){
   for(let j=0;j<n;j++){
     const a=TAU*j/n,b=r*(.63+.28*rand()),width=r*(.22+.26*rand()),h2=h-(rand()*.7+.05)*r;
     cyl(x+b*cos(a),y+b*sin(a),z+h2*.5,width,h2,tint(c,.73+.48*rand()),7,width*.85,5);
     if(grass)orb(x+b*cos(a),y+b*sin(a),z+h2,width,width,.49*width,tint(grass,.75+rand()*.43),3,0,0,0);
   }
   cyl(x,y,z+h*.5,r*.974,h,c,10,.85*r,5);
   if(grass)orb(x,y,z+h-.087*r,r,r,.22*r,grass,3);
 }
 function falls(x,y,z,w,h,lava=false){
   for(let i=0;i<13;i++){
     const a=x+w*(i/13-.5),b=y+rand()*.086,c=lava?0xf54914:pick([0x18bdb7,0x34aaaf,0x5eddd6]);
     box(a,b,z+h*.5,w/11,.28,h,c,0,lava?10:7);
     orb(a,b+.18,z+h-.09,w*.078,.35,.146,c,lava?10:7);
   }
   if(!lava)for(let i=0;i<18;i++)orb(x+w*(rand()-.5),y-.33*rand(),z+.072,w*(.06+.13*rand()),.342,.32*rand(),0xb1fafa,7);
   const spray=Array.from({length:56},()=>[rand(),rand(),rand()]);
   fx.draw((t,sprite)=>spray.forEach(([a,b,d])=>{
     const u=(t*(lava?.51:1.06)+a)%1;
     sprite([x+w*(b-.5)*(1+u*.8),y-.33-u*d,z+.042+u*(lava?2.5:1.61)*(1.24-u)*(.66+d)],lava?0xff7624:0xc6ffff,(.032+d*.096)*(1-u),.72,2.2,lava?.38:1,!lava);
   }));
 }
 function shoreline(y,z=-.75){
   box(0,y+100,z-.08,405,220,.16,0x18cdda,0,6);
   for(let i=0;i<12;i++)spire(-47+i*8+rand()*4,52+8*rand(),z,3+rand()*9,3+rand()*5,0x29677f,0x299b69,6);
 }
 return {frond,palm,tuft,flower,conifer,spire,falls,shoreline};
}
