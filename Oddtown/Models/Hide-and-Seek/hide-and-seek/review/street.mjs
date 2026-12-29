// Volumes of the smoke and sparks at the edges of Upper Avenue.
// Soft depth edges come from the silhouette of each volume in camera space.
export function street(T,k){
 let seed=32
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const geo=new T.SphereGeometry(1,25,18)
 const smoke=new T.ShaderMaterial({uniforms:{time:k.uni.time},depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:`varying vec3 p,axis,l;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;axis=normalMatrix*normal;vec4 V=modelViewMatrix*vec4(position,1.);l=-V.xyz;gl_Position=projectionMatrix*V;}`,
 fragmentShader:`uniform float time;varying vec3 p,axis,l;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float clouds(vec3 q){vec3 i=floor(q),m=fract(q);m=m*m*(3.-2.*m);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),m.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),m.x),m.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),m.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),m.x),m.y),m.z);}
 void main(){
 vec3 q=p-vec3(.24,.048,.83)*time; float f=.52*clouds(q*1.4)+.30*clouds(q*3.6+.32*time)+.18*clouds(q*10.8);
 float depth=max(0.,dot(normalize(axis),normalize(l)));
 float heat=clamp((8.9-p.z)*.34+f*.52-.32,0.,1.);
 vec3 c=mix(vec3(.098,.117,.144)+vec3(.19,.185,.18)*f,vec3(2.84,.54,.076),heat*heat*heat);
 gl_FragColor=vec4(c,.53*smoothstep(.16,.94,depth)*smoothstep(.17,.63,f));
 }`})
 const bank=k.part('Upper Avenue • embers',[0,0,0],g=>{
 for(const [x,y,size] of [[51.34,29,1.04],[42.34,34,.91],[51.15,48.3,1.42],[43.38,52,1.26],[46.5,61,1.61]]){
   for(let i=0;i<22;i++){
    const fog=new T.Mesh(geo,smoke),h=i*.46
    fog.position.set(x+(rand()-.45)*1.41+.217*h,y+(rand()-.5)*2.6,5.7+h)
    fog.scale.setScalar((.96+h*.157+rand()*.47)*size)
    g.add(fog)
   }
   for(let j=0;j<87;j++){
    const h=rand()**1.76*6.9,r=.008+.021*rand()
    k.orb(x+3*(rand()-.5)+.32*h,y+2.1*(rand()-.5),5.25+h,r,r,r*(rand()*2+1.2),j%2?0xff600f:0xffc035,88,[0,.35,.13],0,1)
   }
 }
 })
 bank.visible=false
 return bank
}
