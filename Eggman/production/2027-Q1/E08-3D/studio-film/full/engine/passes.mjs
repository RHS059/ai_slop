export const soften=`varying vec2 tex;uniform sampler2D base,Z;uniform vec2 offset;void main(){vec2 o=offset*(.55+2.8*tex.y)*(1./540.)/offset.x;vec3 b=texture2D(base,tex).rgb;for(int i=0;i<12;i++){float a=float(i)*2.39996;b+=texture2D(base,tex+vec2(cos(a),sin(a))*o*sqrt(float(i)*.18)).rgb;}gl_FragDepth=texture2D(Z,tex).x;gl_FragColor=vec4(b/13.,1.);}`;
export const finish=`varying vec2 tex;uniform sampler2D base;uniform vec2 stepUV;uniform float scale;
 void main(){
   vec4 here=texture2D(base,tex);
   vec3 c=here.rgb;
   float occlusion=0.;
   if(here.a<.995){
     float phi=1.27;
     for(int i=0;i<16;i++){
       float a=2.39996*float(i)+phi,r=2.+.086*float(i*i);
       vec2 dir=vec2(cos(a),sin(a));
       float dz=here.a-texture2D(base,tex+dir*stepUV*r*scale).a;
       occlusion+=smoothstep(.009,.027,dz)*(1.-smoothstep(.031,.154,dz));
     }
     occlusion*=.036;
   }
   vec3 box=(texture2D(base,tex+vec2(stepUV.x,0.)).rgb+texture2D(base,tex-vec2(stepUV.x,0.)).rgb+texture2D(base,tex+vec2(0.,stepUV.y)).rgb+texture2D(base,tex-vec2(0.,stepUV.y)).rgb)*.25;
   c=mix(c,box,.23+.42*smoothstep(.07,.24,length(c-box)));
   c*=1.-occlusion;
   c+=vec3(.038,.021,.005)*smoothstep(.77,.97,dot(c,vec3(.3,.5,.2)));
   gl_FragColor=vec4(c,1.);
 }`;
export const screen='varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}';
export const skyVert=`
 uniform mat4 rays,invProj;varying vec3 ray;
 void main(){
   vec4 p=invProj*vec4(position.xy,1.,1.);
   ray=mat3(rays)*p.xyz;
   gl_Position=vec4(position.xy,1.,1.);
 }`;
export const skyFrag=`
 uniform sampler2D sky;varying vec3 ray;
 void main(){
   vec3 n=normalize(ray);
   vec2 uv=vec2(.5-.159154943*atan(n.y,n.x),.5+.318309886*asin(n.z));
   vec3 s=texture2D(sky,uv).rgb;
   s=mix(s,vec3(.84,.94,1.),.095); s=mix(vec3(.78,.884,.943),s,smoothstep(.001,.069,n.z));
   gl_FragColor=vec4(s,1.);
 }`;
export function surface(env,close,layer,name,light,shadows){
 let source=light.replace('uniform vec3 key,edge;','uniform vec3 key,edge,gem; uniform float span,origin,clock;');
 if(!shadows)source=source.replace(/float visible[\s\S]*?vec3 lamp/, 'float visible(vec3 p,vec3 n){return 1.;} vec3 lamp');
 if(env==='shrine')source=source.replace('if(tag==0. && layer>1.5 && metal<.1)','if(tag==0. && layer>1.5 && metal<.1 && gem.x<99.)');
 if(['Ink black','Enamel crimson','Type white','Citation stock','Ticket border'].includes(name)){
   source=source.replace('gl_FragColor=vec4(mapColor(.85*c)', 'c=mix(low*.82,c,.21); gl_FragColor=vec4(mapColor(1.08*c)');
 }
 const base=source.slice(0,source.indexOf('void main'));
 if(env==='hangar')return base+party;
 if(!close&&env==='shrine'&&layer==='land')return base+broad;
 if(env==='flight')source=source.replace('mapColor(.85*c)','mapColor(.74*c*mix(vec3(.52,.63,.77),vec3(1.027),smoothstep(.0,1.28,P.z)))')
  .replace('if(tag==1.){','if(layer>2.5){c=mix(c,vec3(dot(c,vec3(.27,.58,.15))),.068)*(.36+.4*vis+.21*max(.0,N.z));} if(tag==1.){');
 if(layer==='cloud')return cloud; if(layer==='sea')return base+(env==='flight'?sea.replace('P.xy*.012','P.xy*.089'):sea); if(env==='island')return base+(name.startsWith('Glacier')?'#define WATERFALL\n':name.startsWith('Canopy')?'#define FOLIAGE\n':'')+isle;
 return source
  .replace('vec3(-.12,-.53,1.14)-P','gem+vec3(-.12,-.25,.514)-P')
  .replace('if(tag==3.){','if(tag==3.){vec3 P=posW-gem+vec3(0.,-.28,.626);')
  .replace('float d=length(P.xy-vec2(0.,-.28));','float d=length(P.xy-gem.xy)+abs(gem.z-.626)*.53;')
  .replace('(dist-2.1)/2.5','(dist-origin)/span')
  .replace('if(tag==4.) c*=.47;', 'if(tag==4.) c*=.16; if(tag==5.)c+=vec3(.015,.14,.37)+albedo*.65;');
}
const cloud=`
 varying vec3 posW,normW;
 void main(){
   vec3 n=normalize(normW);
   float d=clamp(dot(normalize(cameraPosition-posW),n),0.,1.);
   float l=.47+.41*n.z+.22*dot(n,normalize(vec3(-.63,.3,.7)));
   vec3 c=mix(vec3(.57,.72,.875),vec3(1.,.985,.947),clamp(l,0.,1.));
   gl_FragColor=vec4(c,.6*(1.-exp(-3.*d*d*d)));
 }`;
const sea=`
 void main(){
   vec3 P=posW,V=normalize(cameraPosition-P);
   vec3 w=vec3(P.xy*.012,clock*.12);
   float a=paper(w),b=paper(w*vec3(4.67,47.,2.18)),c=paper(w*vec3(7.,133.1,4.33));
   float near=smoothstep(.015,.45,V.z);
   vec3 ocean=mix(vec3(.012,.094,.195),vec3(.043,.525,.713),smoothstep(.16,.84,a));
   vec3 N=normalize(vec3((b-.5)*.18,(c-.5)*.4,1.));
   vec3 R=reflect(-V,N);
   float sun=specularScale*pow(max(0.,dot(R,normalize(vec3(-.31,.84,.43)))),45.);
   ocean=mapColor(.71*ocean+vec3(1.42,1.061,.84)*sun);
   ocean+=(b+c-1.)*.095;
   gl_FragColor=vec4(mix(vec3(.78,.884,.943),ocean,.805*near),1.);
 }`;
const isle=`
 varying vec3 objectP;
 void main(){
   vec3 P=posW,V=normalize(cameraPosition-P),N=normalize(normW);
   if(dot(N,V)<-.01)N=-N;
   vec3 R=reflect(-V,N);
   vec3 albedo=low*pigment;
   vec3 sun=normalize(vec3(-.54,.48,.76));
   float direct=max(0.,dot(N,sun));
   float fill=clamp(dot(N,normalize(vec3(.51,-.73,.37))),0.,1.);
   vec3 c;
   if(layer<.5){
     float a=paper(objectP*vec3(.54,.76,.231)),b=paper(objectP*.83);
     float f=.61*a+.31*b+.08*paper(objectP*3.1);
     if(length(high-low)>.02)albedo=mix(low,high,smoothstep(.21,.83,f)*.79);
     float shade=.137+direct*.83+fill*.44+.155*N.z;
     c=albedo*mix(vec3(.128,.142,.18),vec3(1.6,1.36,1.14),max(.02,shade));
     c*=.51+.73*f;
     c+=vec3(.009,.015,.029)*max(0.,-N.z);
     c*=.24+.78*smoothstep(-65.,8.,P.z);
     float focal=1.-smoothstep(21.,66.,length(cameraPosition-P));
     if(focal>.0){
        float detail=.61*paper(objectP*vec3(8.,14.,5.))+.29*paper(objectP*29.)+.1*paper(objectP*73.);
        c*=mix(1.,.56+1.14*detail,focal);
        c+=vec3(.064,.037,.018)*focal*smoothstep(.625,.90,detail);
     }
     #ifdef WATERFALL
       float foam=paper(vec3(P.x*.82,P.y*.82,P.z*.162+clock*3.7));
       c=albedo*(.415+.9*foam)+vec3(.19,.43,.65)*smoothstep(.54,.82,foam);
     #endif
     #ifdef FOLIAGE
       c*=1.31+.71*direct;
       c+=vec3(.015,.04,.015)*smoothstep(.08,.76,N.z);
     #endif
     c=mapColor(c);
     float mist=1.-exp(-.000465*length(cameraPosition-P));
     c=mix(c,vec3(.63,.78,.89),mist);
   }else{
     float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
     c=albedo*(.24+1.62*direct+fill*.72+.20*N.z+emission);
     c+=lamp(normalize(vec3(-.69,-.74,.45)),V,N,albedo,vec3(.82,.58,.47),rough);
     c+=lamp(normalize(vec3(.74,.25,.48)),V,N,albedo,vec3(.19,.51,1.),rough);
     c+=specularScale*mix(vec3(.11,.32,.48),vec3(1.,.64,.24),max(-N.x,0.))*rim*.44;
     c+=specularScale*vec3(.84,.94,1.)*pow(max(0.,R.z),26.)*.22*metal;
     c=mapColor(c*.83);
   }
   gl_FragColor=vec4(c,clamp(length(cameraPosition-P)/410.,.015,.98));
 }`;
const party=`
 void main(){
   vec3 P=posW,N=normalize(normW),V=normalize(cameraPosition-P);
   if(dot(N,V)<-.01)N=-N;
   float dist=length(cameraPosition-P),nv=clamp(dot(N,V),0.,1.);
   vec3 R=reflect(-V,N),albedo=low*pigment;
   float vis=visible(P,N);
   vec3 c=albedo*(vec3(.192,.218,.312)+.096*N.z+emission);
   c+=lamp(normalize(key-P),V,N,albedo,vec3(1.84,1.21,.74),rough)*vis;
   c+=lamp(normalize(vec3(1.3,-4.2,3.)-P),V,N,albedo,vec3(.84,.72,.64),rough);
   c+=lamp(normalize(edge-P),V,N,albedo,vec3(.19,1.31,1.97),rough);
   c+=lamp(normalize(vec3(-3.,2.,2.4)-P),V,N,albedo,vec3(.23,1.17,1.95),rough);
   c+=lamp(normalize(vec3(0.,2.6,4.55)-P),V,N,albedo,vec3(1.55,.59,.16),rough);
   c+=specularScale*vec3(.18,.43,.63)*pow(1.-nv,2.)*.53;
   if(layer>.5){
     c+=specularScale*vec3(.09,.41,.82)*pow(max(0.,dot(R,normalize(vec3(.89,.28,.44)))),23.);
     c+=specularScale*vec3(.97,.55,.32)*pow(max(0.,dot(R,normalize(vec3(-.7,-.15,.81)))),14.);
     c*=.46+.49*vis;
     c+=vec3(.124,.053,.012)*exp(-5.*length(P-vec3(0.,-1.08,1.19)));
     if(emission<.1)c*=.72;
   }else{
     c*=.103+.233*vis+.065*smoothstep(2.,6.,P.z);
     if(albedo.r>.29 && albedo.g<.08)c*=vec3(1.35,.66,.41);
     c+=vec3(.019,.15,.23)*smoothstep(.7,1.,abs(N.x))*.42;
     if(P.z<.01)c*=.19+.64*vis;
     c+=specularScale*vec3(.072,.215,.42)*pow(max(0.,dot(R,normalize(vec3(.69,.63,.64)))),31.);
     if(emission>.3)c+=emission*albedo*.6;
   }
   gl_FragColor=vec4(pow(mapColor(.73*c),vec3(1.11)),clamp((dist-origin)/span,.012,.982));
 }`;
const broad=`
 varying vec3 objectP;
 void main(){
   vec3 P=posW,N=normalize(normW),V=normalize(cameraPosition-P);
   if(dot(N,V)<-.01)N=-N;
   float dist=length(cameraPosition-P),nv=clamp(dot(N,V),0.,1.);
   vec3 R=reflect(-V,N),albedo=low*pigment;
   float f=.44*paper(objectP*3.)+.32*paper(objectP*11.)+.24*paper(objectP*29.);
   albedo=mix(low,high,smoothstep(.24,.77,f))*pigment;
   vec3 sun=normalize(vec3(-.69,.42,.71));
   float vis=visible(P,N);
   vec3 c=albedo*(vec3(.18,.23,.32)+.13*N.z+emission);
   c+=lamp(normalize(vec3(-10.,-6.,6.)-P),V,N,albedo,vec3(.78,.53,.31),rough)*vis;
   c+=lamp(sun,V,N,albedo,vec3(1.74,1.39,.8),rough);
   c+=lamp(normalize(vec3(6.,-7.,-6.5)-P),V,N,albedo,vec3(.13,.45,.61),rough);
   c*=.46+.54*smoothstep(.22,.76,paper(objectP*.69));
   c*=mix(vec3(.48,.68,.77),vec3(1.29,1.113,.951),smoothstep(-2.,1.,objectP.z));
   c*=mix(vec3(1.),vec3(.48,.66,.65),smoothstep(7.,30.,P.y));
   float haze=1.-exp(-max(0.,dist-21.)*.027);
   c=mix(c,vec3(.13,.44,.54),haze);
   gl_FragColor=vec4(mapColor(c),clamp((dist-origin)/span,.012,.98));
 }`;
