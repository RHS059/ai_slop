const vertex=`#version 300 es
void main(){gl_Position=vec4(float((gl_VertexID<<1)&2)*2.-1.,float(gl_VertexID&2)*2.-1.,0.,1.);}`;
const trace=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D history;
uniform vec2 size;
uniform int count,mode,palette,bounce;
layout(location=0) out vec4 frag;
uint rng;
float rand(){rng^=rng<<13; rng^=rng>>17; rng^=rng<<5; return float(rng>>8)*(1./16777216.);}
const float PI=3.14159265;
const vec3 SUN=vec3(-.88,.31,.19), SOLAR=vec3(3.8,3.55,3.12), PANEL=vec3(20.,19.3,18.4), SKY=vec3(.27,.33,.46);
bool topOn(){return mode!=2;}
bool windowOn(){return mode!=1;}
bool windowAt(vec3 p){return p.y>.65&&p.y<3.50&&p.z>-1.9&&p.z<2.05;}
bool panelAt(vec3 p){return abs(p.x)<1.05&&abs(p.z-.35)<.56;}
struct Hit {float t; vec3 n; int id;};
void wall(inout Hit h,vec3 o,vec3 d,int a,float x,vec3 n,int id){
 if(abs(d[a])<1e-6)return;
 float t=(x-o[a])/d[a]; vec3 p=o+t*d;
 if(t>0.0002&&t<h.t&&abs(p.x)<4.001&&p.y>-.001&&p.y<4.001&&abs(p.z)<4.001)
   h=Hit(t,n,id==2&&windowAt(p)?8:(id==1&&panelAt(p)&&topOn()?9:id));
}
void ball(inout Hit h,vec3 o,vec3 d,vec3 c,int id){vec3 q=o-c;float b=dot(q,d),e=b*b-dot(q,q)+.4761;if(e<0.)return;float t=-b-sqrt(e);if(t>.0002&&t<h.t)h=Hit(t,normalize(q+t*d),id);}
Hit hit(vec3 o,vec3 d){Hit h=Hit(1e4,vec3(0),8);
 wall(h,o,d,1,0.,vec3(0,1,0),0);wall(h,o,d,1,4.,vec3(0,-1,0),1);
 wall(h,o,d,0,-4.,vec3(1,0,0),2);wall(h,o,d,0,4.,vec3(-1,0,0),3);
 wall(h,o,d,2,-4.,vec3(0,0,1),4);wall(h,o,d,2,4.,vec3(0,0,-1),5);
 ball(h,o,d,vec3(-1.,.69,.06),6);ball(h,o,d,vec3(1.,.69,-.10),7);return h;}
vec3 alb(int id){if(id==0)return vec3(.38);if(id==1)return vec3(.72);if(id==6)return vec3(.39);
 if(palette==1){if(id==2)return vec3(.070,.328,.095);if(id==3)return vec3(.074,.175,.497);if(id==4)return vec3(.578,.065,.054);}return vec3(.64);}
vec3 cosineRay(vec3 n){float r=sqrt(rand());float phi=6.2831853*rand();vec3 tangent=normalize(cross(abs(n.y)>.99?vec3(1,0,0):vec3(0,1,0),n));return normalize(tangent*(r*cos(phi))+cross(n,tangent)*(r*sin(phi))+n*sqrt(max(0.,1.-r*r)));}
vec3 sampleArea(vec3 o,vec3 n,vec3 q,vec3 inward,int source,float area,vec3 emission){
 vec3 v=q-o;float d2=dot(v,v);vec3 l=v*inversesqrt(d2);
 float nl=max(0.,dot(n,l)),el=max(0.,dot(inward,-l));
 return nl>0.&&el>0.&&hit(o,l).id==source?emission*(nl*el*area/(PI*d2)):vec3(0);
}
vec3 samplePath(vec3 o,vec3 d){vec3 sum=vec3(0),weight=vec3(1);bool delta=true;vec3 sun=normalize(SUN);
 for(int i=0;i<7;i++){
  Hit h=hit(o,d);vec3 p=o+h.t*d;
  if(h.id==8){if(delta&&windowOn())sum+=weight*SKY;break;}
  if(h.id==9){if(delta)sum+=weight*PANEL;break;}
  o=p+h.n*.0008;
  if(h.id==7){weight*=vec3(.92,.935,.95);d=reflect(d,h.n);delta=true;continue;}
  weight*=alb(h.id);delta=false;
  if(topOn()){
    vec3 q=vec3((rand()-.5)*2.1,4.,.35+(rand()-.5)*1.12);
    sum+=weight*sampleArea(o,h.n,q,vec3(0,-1,0),9,2.352,PANEL);
  }
  if(windowOn()){
    float nl=max(0.,dot(h.n,sun));if(nl>0.&&hit(o,sun).id==8)sum+=weight*SOLAR*(nl/PI);
    vec3 q=vec3(-4.,.65+rand()*2.85,-1.9+rand()*3.95);
    sum+=weight*sampleArea(o,h.n,q,vec3(1,0,0),8,11.2575,SKY);
  }
  if(bounce==0)break;
  if(max(weight.r,max(weight.g,weight.b))<.006)break;
  d=cosineRay(h.n);
 }
 return sum;
}
void main(){
 ivec2 pixel=ivec2(gl_FragCoord.xy); rng=uint(pixel.x+1)*1973u ^ uint(pixel.y+1)*9277u ^ uint(count+1)*26699u; rng+=1u;
 vec2 uv=(gl_FragCoord.xy+vec2(rand()-.5,rand()-.5)-size*.5)/size.y;
 vec3 o=vec3(.25,2.05,3.84),f=normalize(vec3(-.37,1.55,-.48)-o),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec3 c=samplePath(o,normalize(f+(uv.x*r+uv.y*u)*1.299));
 vec3 previous=texelFetch(history,pixel,0).rgb;
 frag=vec4(count==0?c:(previous+(c-previous)/float(count+1)),1.);
}`;
const display=`#version 300 es
precision highp float;
uniform sampler2D history;
uniform int passSamples;
layout(location=0) out vec4 frag;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 pixel(ivec2 p){return film(texelFetch(history,clamp(p,ivec2(0),textureSize(history,0)-1),0).rgb*.81);}
vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);vec3 center=pixel(p),sum=center*2.;float weights=2.;
  // Range-weighted display filter; accumulated radiance is never filtered.
  float spread=mix(.20,.114,smoothstep(8.,88.,float(passSamples)));
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
    if(x==0&&y==0)continue;
    vec3 c=pixel(p+ivec2(x,y));vec3 delta=c-center;
    float w=exp(-.22*float(x*x+y*y)-dot(delta,delta)/(spread*spread));
    sum+=c*w;weights+=w;
  }
  frag=vec4(srgb(sum/weights),1.);
}`;
export function createTracer(canvas,onProgress=()=>{},options={}){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true});
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('Progressive lighting requires WebGL2 float targets');
 const compile=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const vs=compile(gl.VERTEX_SHADER,vertex);
 const program=text=>{const p=gl.createProgram();const f=compile(gl.FRAGMENT_SHADER,text);gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;};
 const work=program(trace),show=program(display),passSamples=gl.getUniformLocation(show,'passSamples');
 gl.deleteShader(vs);
 const uniform=Object.fromEntries(['size','count','mode','palette','bounce'].map(k=>[k,gl.getUniformLocation(work,k)]));
 let mode=0,palette=1,bounce=1,index=0,samples=0,targets=[],pending=0,disposed=false;
 const limit=options.samples??96,width=options.width??704;
 const visibility=()=>{if(!document.hidden)schedule();};
 function rebuild(){
  const d=Math.min(1,width/Math.max(1,canvas.clientWidth)),w=Math.max(1,Math.round(canvas.clientWidth*d)),h=Math.max(1,Math.round(canvas.clientHeight*d));
  if(!targets.length||canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h; for(const {f,t} of targets){gl.deleteFramebuffer(f);gl.deleteTexture(t);}
   targets=[0,1].map(()=>{const f=gl.createFramebuffer(),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Float target unavailable');return{f,t};});
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);samples=0;index=0;
  }
 }
 function schedule(){if(!disposed&&!pending&&samples<limit&&!document.hidden)pending=requestAnimationFrame(tick);}
 function tick(){pending=0;if(document.hidden||disposed)return;rebuild();const a=targets[index],b=targets[1-index];
  gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(work);gl.uniform2f(uniform.size,canvas.width,canvas.height);gl.uniform1i(uniform.count,samples);gl.uniform1i(uniform.mode,mode);gl.uniform1i(uniform.palette,palette);gl.uniform1i(uniform.bounce,bounce);
  gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(show);gl.uniform1i(passSamples,samples+1);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.drawArrays(gl.TRIANGLES,0,3);index=1-index;samples++;if(samples===1||samples%8===0||samples===limit)onProgress(samples,limit);schedule();
 }
 const watcher=new ResizeObserver(()=>{rebuild();schedule();});watcher.observe(canvas);document.addEventListener('visibilitychange',visibility);rebuild();schedule();
 return {set(m,p='rgb',{bounces=true}={}){if(!['both','top','window'].includes(m)||!['rgb','neutral'].includes(p))throw Error('Unknown lighting setting');const a=['both','top','window'].indexOf(m),b=+(p==='rgb'),g=+bounces;if(mode!==a||palette!==b||bounce!==g){mode=a;palette=b;bounce=g;samples=0;schedule();}},save(callback){canvas.toBlob(callback,'image/png');},dispose(){disposed=true;cancelAnimationFrame(pending);watcher.disconnect();document.removeEventListener('visibilitychange',visibility);for(const {f,t} of targets){gl.deleteFramebuffer(f);gl.deleteTexture(t);}gl.deleteProgram(work);gl.deleteProgram(show);},get samples(){return samples;}};
}
