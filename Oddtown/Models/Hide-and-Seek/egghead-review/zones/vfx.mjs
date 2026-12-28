// Adapted for E03 from RHS059/zord_studio/src/battle/effects.js (batch & stamp)
// and contact-fx.mjs (spike & rim). Coords are now Z-up. A timeline of start
// frames replaces the original incremental combat simulation and pooled ticks.
export function effects(T,parent){
 const max=2048,geo=new T.BufferGeometry(),indices=[];
 const attribute=(key,n)=>{
  const a=new T.BufferAttribute(new Float32Array(max*4*n),n).setUsage(T.DynamicDrawUsage);
  geo.setAttribute(key,a);return a;
 };
 const pos=attribute('position',3),color=attribute('tint',4),local=attribute('shape',3),uv=attribute('uv',2);
 for(let j=0;j<max*4;j+=4)indices.push(j,j+1,j+2,j,j+2,j+3);
 geo.setIndex(indices);
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    forceSinglePass:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,toneMapped:false,
    vertexShader:`attribute vec4 tint;attribute vec3 shape;varying vec4 col;varying vec2 u;varying float roundness;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=shape.xy;
       col=tint;u=uv;roundness=shape.z;gl_Position=projectionMatrix*p;
     }`,
    fragmentShader:`varying vec4 col;varying vec2 u;varying float roundness;
     void main(){
      float d=length(u);
      float a=mix(1.,.86,smoothstep(0.,.56,d));
      a=mix(a,.42,smoothstep(.56,.81,d));a*=1.-smoothstep(.81,1.,d);
      gl_FragColor=vec4(col.rgb,col.a*mix(1.,a,roundness));
     }`}));
 mesh.name='Zord / flash, embers and glints';mesh.frustumCulled=false;mesh.renderOrder=7;parent.add(mesh);
 const emitters=[],events=[];let i=0;
 function sprite(p,hue,r,opacity,angle=0,ratio=1,soft=true,offset=0){
   if(i>=4*max||r<=0||opacity<=0)return;
   const s=Math.sin(angle),c=Math.cos(angle),h=r*ratio;
   function corner(x,y,b){
     const w=r*x+offset;
     pos.setXYZ(i,...p);local.setXYZ(i,w*c-h*y*s,w*s+h*y*c,soft?1:0);
     uv.setXY(i,x,y);color.setXYZW(i++,(hue>>16)/255,((hue>>8)&255)/255,(hue&255)/255,opacity*b);
   }
   if(soft){corner(-1,-1,1);corner(1,-1,1);corner(1,1,1);corner(-1,1,1)}
   else{corner(-1,0,.09);corner(.25,-1,1);corner(1,0,1);corner(.25,1,1)}
 }
 function halo(p,hue,r,a=.23,phase=0){emitters.push(t=>sprite(p,hue,r,a*(.89+.11*Math.sin(phase+t*3))))}
 function impact(frame,at,{color=0xffb735,scale=.35}={}){
   if(!Number.isFinite(frame)||at.length!==3||at.some(a=>!Number.isFinite(a)))throw Error('Expected a finite frame and XYZ point');
   events.push({frame,at,color,scale});
 }
 function contact({at:p,frame,scale:s,color:c},tick){
   const age=tick-frame;if(age<0||age>=24)return;
   const k=age/16,f=1-k*k,seed=frame*17%29*.21;
   if(k<1){
     const r=s*(.94+2.08*(2*k-k*k));
     for(let j=0;j<36;j++){
       const a=j*Math.PI/18+seed+.26*k;
       if(j%12===0)continue;
       sprite([p[0]+r*Math.cos(a),p[1],p[2]+r*Math.sin(a)],c,r*.113,f*.71,a+Math.PI*.5,.55*f,false);
     }
     sprite(p,c,s*1.62,.42*f);
   }
   for(let j=0;j<16;j++){
     const a=seed*.26+Math.PI*j/8+.09*Math.sin(j*23);
     const reach=(2.85+.53*Math.sin(seed+j*21))*(j%2?.64:1);
     if(age<9){
       const q=age/9,l=s*reach*(.83+.43*(2*q-q*q)),start=l*q*q;
       for(const [color,w] of [[c,.15],[0xfffbe6,.065]])sprite(p,color,.5*(l-start),1-q*q,a,w,false,.5*(start+l));
     }
     const speed=s*(.75+reach*.51),u=age/24;
     const point=[p[0]+speed*3*u*Math.cos(a),p[1]+.38*Math.cos(7*j)*u,p[2]+speed*3*u*Math.sin(a)-1.6*u*u];
     sprite(point,c,(1-u)*s*.52,.93*(1-u),a,.10,false);
   }
 }
 function seek(t){
   i=0;
   for(const fn of emitters)fn(t,sprite);
   for(const e of events)contact(e,t*60);
   geo.setDrawRange(0,i*1.5);mesh.visible=i>0;
   for(const a of [pos,color,uv,local]){a.clearUpdateRanges();a.addUpdateRange(0,i*a.itemSize);a.needsUpdate=true}
 }
 return {halo,impact,seek,clear:()=>{events.length=0},draw:fn=>emitters.push(fn)};
}
