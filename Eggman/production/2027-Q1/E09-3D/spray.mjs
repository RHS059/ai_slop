export function spray(k){
 const {part,orb,ring,curve,rand}=k;
 const stream=part('Jet',[.721,-.414,1.33],()=>{
   curve([[0,0,0],[-.06,-.387,-.035],[-.157,-.679,-.27],[-.196,-1.02,-.713],[-.27,-1.336,-1.267]],.014,0x65dfff,25,.028,7);
 });
 const drops=[];
 for(let i=0;i<68;i++){
   const n=rand()*.015+.005;
   const d=part('Drop '+i,[0,0,0],()=>orb(0,0,0,n,n,n*1.77,0xa7efff,1,0,0,0));
   drops.push([d,rand(),rand(),rand()]);
 }
 const pool=part('Puddle',[.45,-1.75,.082],()=>{
   orb(0,0,0,.48,.32,.019,0x128cbf,6,0,.1,3);
   for(let i=0;i<28;i++){
    const a=i*2.3999,r=rand()*.164+.038;
    orb(Math.cos(a)*.42,Math.sin(a)*.27,-.008,r,r*.81,.007,0x148ac5,6,0,.18,1);
   }
 });
 const waves=Array.from({length:4},(_,i)=>part('Splash '+i,[.45,-1.75,.101],()=>ring(0,0,.002,.22,.009,0xbaf9ff,0,1,.12,28)));
 return (t,q)=>{
   let active=q(15.52,15.84)-q(38.34,38.56);stream.visible=!!active;
   const l=q(15.52,15.84),r=q(38.34,38.56);
   stream.position.set(.721-r*.27,-.414-r*1.336,1.33-r**2*1.267);stream.scale.set(active,active,active*(l+r));
   pool.visible=t>15.80;
   let size=(.08+.55*q(15.82,20.84)+.44*q(21,42));
   pool.scale.set(size,size,1);
   for(const [d,u,v,w] of drops){
     const f=(u+t*(1.72+.19*w))%1;
     const a=v*6.28;
     if(w>.52){
       d.visible=f<=l&&f>=r;const noise=(v-.5)*.117*f;
       d.position.set(.721-.27*f+noise,-.414-1.336*f,1.33-f*f*1.258+.095*f*(w-.74));
     }else{
       d.visible=t>=15.84&&t<38.56+f*.31;
       d.position.set(.45+Math.cos(a)*f*.39,-1.75+Math.sin(a)*f*.31,.092+(w+.16)*1.41*f*(1-f));
     }
   }
   for(const [i,o]of waves.entries()){
     const u=(t*1.09+i*.25)%1;o.visible=t>=15.82&&t<38.44+u*.56;
     o.scale.set(u*1.9*size,u*1.29*size,.12);o.position.z=.11-.009*u;
   }
 };
}
