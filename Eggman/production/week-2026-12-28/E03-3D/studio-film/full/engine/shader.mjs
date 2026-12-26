export const vs=`
attribute vec3 tint; varying vec3 objectP;
varying vec3 posW, normW, pigment;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 objectP=position; posW=p.xyz; normW=transpose(mat3(viewMatrix))*normalMatrix*normal;
 pigment=tint; gl_Position=projectionMatrix*viewMatrix*p;
}`;
export const depth=`
void main(){float z=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);}
`;
export const light=`
// Linear specular energy only. Diffuse, emission and exposure retain their original levels.
const float specularScale = 0.60;
varying vec3 posW,normW,pigment;
uniform vec3 low,high;
uniform float metal,rough,emission,tag,layer;
uniform sampler2D shadow;
uniform mat4 lightView;
uniform vec3 key,edge;
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float paper(vec3 p){
 vec3 i=floor(p),u=fract(p);
 u=u*u*(3.-2.*u);
 vec3 q=vec3(1.,0.,0.);
 vec4 a=vec4(hash(i),hash(i+q.yxy),hash(i+q.yyx),hash(i+q.yxy+q.yyx));
 i.x+=1.;
 vec4 b=vec4(hash(i),hash(i+q.yxy),hash(i+q.yyx),hash(i+q.yxy+q.yyx));
 vec4 c=mix(a,b,u.x);
 return mix(mix(c.x,c.y,u.y),mix(c.z,c.w,u.y),u.z);
}
float visible(vec3 p,vec3 n){
 vec3 q=(lightView*vec4(p+.002*n,1.)).xyz*.5+.5;
 if(min(q.x,q.y)<.002||max(q.x,q.y)>.998||q.z>1.)return 1.;
 float s=0.;
 for(int i=0;i<9;i++){
  float a=float(i)*2.3999;
  vec2 uv=q.xy+vec2(cos(a),sin(a))*sqrt(float(i))*.00135;
  float z=dot(texture2D(shadow,uv).rg,vec2(1.,1./255.));
  s+=smoothstep(-.003,.001,z-q.z+.002);
 }
 return .22+.78*s/9.;
}
vec3 lamp(vec3 L,vec3 V,vec3 N,vec3 base,vec3 power,float r){
 float t=clamp(dot(N,L),0.,1.);
 float b=mix(115.,8.,r);
 float h=specularScale*pow(max(dot(normalize(L+V),N),0.),b);
 return power*(base*t+mix(vec3(1.),base,metal)*h*(.055+.31*metal+pow(1.-r,4.)*.7)*smoothstep(-.05,.21,t));
}
vec3 mapColor(vec3 c){
 c=max(c,vec3(.0));
 c=(c*(1.69*c+.16))/(c*(1.7*c+.59)+.16);
 float lum=dot(c,vec3(.2126,.7152,.0722));
 return pow(clamp(mix(vec3(lum),c,1.09),0.,1.),vec3(.455));
}
void main(){
 vec3 P=posW,N=normalize(normW),V=normalize(cameraPosition-P);
 if(dot(N,V)<-.01)N=-N;
 float dist=length(cameraPosition-P);
 float nv=clamp(dot(N,V),0.,1.);
 float edgeF=pow(1.-nv,2.);
 vec3 albedo=low*pigment;
 if (length(high-low)>.01) {
    float f=paper(P*4.)*.48+.31*paper(P*13.)+.21*paper(P*36.);
    albedo=mix(low,high,smoothstep(.23,.72,f));
 }
 vec3 sky=vec3(.25,.29,.34)*(.66+.34*N.z);
 vec3 ground=vec3(.29,.175,.095)*(.49-.46*N.z);
 vec3 sun=normalize(vec3(-.63,.31,.68));
 float vis=layer>.5?visible(P,N):1.;
 vec3 c=albedo*(sky+ground+.74*emission);
 c+=lamp(normalize(key-P),V,N,albedo,vec3(1.13,.89,.75),rough)*vis;
 c+=lamp(sun,V,N,albedo,vec3(1.73,1.34,.71),rough);
 c+=lamp(normalize(edge-P),V,N,albedo,vec3(.15,.52,.88),rough);
 c+=lamp(normalize(vec3(-1.8,.95,3.1)-P),V,N,albedo,vec3(.84,.35,.10),rough);
 vec3 R=reflect(-V,N);
 if(layer>.5){
    vec3 bounce=vec3(-.12,-.53,1.14)-P;
    float e=clamp(.035/(dot(bounce,bounce)+.021),0.,1.1);
    c+=vec3(.015,1.,.39)*e*(.25+.85*albedo)*max(.2,dot(normalize(bounce),N));
    c+=specularScale*edgeF*vec3(.10,.17,.25)*(.6+.4*R.z);
    c*=.55+.45*vis;
    if(tag==1.){
       float upper=smoothstep(1.66,2.03,P.z);
       c*=mix(vec3(.75,.66,.61),vec3(1.3,1.26,1.21),upper);
       float torso=1.-smoothstep(1.28,1.55,P.z);
       c*=1.-.66*torso*(1.-smoothstep(.16,.385,abs(P.x)));
       c+=specularScale*vec3(1.05,.75,.57)*pow(max(dot(R,normalize(vec3(-.76,.33,.52))),.0),20.);
       c+=specularScale*vec3(.09,.31,.61)*pow(max(dot(R,normalize(vec3(.92,.05,.29))),.0),19.);
       c+=vec3(.35,.075,.065)*smoothstep(1.83,2.09,P.z); 
       c+=specularScale*vec3(1.3,.83,.54)*pow(max(dot(normalize(vec3(-.86,-.21,.45)),R),0.),10.)*.52;
    }
    if(tag==2.){
       c=albedo*(1.09+.65*vis)+vec3(.014);
    }
    if(tag==3.){
       c*=vec3(.25,.66,.42);
       float under=smoothstep(.671,1.17,P.z);
       c*=mix(vec3(.06,.082,.053),vec3(.64,1.13,.8),under);
       c+=vec3(.08,.12,.029)*(1.-under)*pow(max(0.,-N.x),2.);
       c+=vec3(.035,1.71,.42)*exp(-length(P-vec3(0.,-.28,.634))*20.);
       float planar=.43+.57*clamp(.4+.46*sin(N.x*8.1+N.y*14.6+N.z*4.8),0.,1.);
       c*=planar;
       float bevel=smoothstep(.892,.998,dot(normalize(vec3(N.x,N.y,.25)),normalize(vec3(-.546,-.82,.31))));
       c+=specularScale*vec3(.21,.84,.46)*bevel*smoothstep(.07,.50,N.z);
       c+=vec3(.022,.178,.096)*under;
       vec3 pL=P-vec3(0.,-.28,.626);
       c+=vec3(.18,4.51,.87)*exp(-18.*max(0.,pL.z));
       c+=specularScale*vec3(.36,.95,.58)*smoothstep(.1,.27,abs(N.x))*pow(max(0.,R.z),24.);
       c+=vec3(.28,.24,.029)*max(.0,-N.x)*max(.0,-N.z);
       c+=specularScale*vec3(.32,.74,.58)*pow(max(dot(R,normalize(vec3(-.06,-.17,.99))),.0),24.);
       c+=specularScale*vec3(.24,.69,.39)*(edgeF+.04)*(.33+.59*max(R.z,0.));
       c+=specularScale*vec3(.84,.98,.92)*pow(max(dot(R,normalize(vec3(-.86,-.19,.68))),.0),33.)*2.;
       c+=specularScale*vec3(.2,.74,.47)*smoothstep(.74,.91,R.z)*.42;
    }
    if(tag==4.) c*=.47;
    if(tag==0. && metal<.16 && rough>.54){
        float bounce=smoothstep(1.22,1.57,P.z);
        c*=mix(vec3(.82,.84,.85),vec3(1.41,1.32,1.27),bounce);
    }
    if(layer<1.5){
      float d=length(P.xy-vec2(0.,-.28));
      c*=.49+.41*smoothstep(.04,.49,d);
      c+=vec3(.43,2.24,.71)*exp(-d*d*60.)*1.13;
    }
 }else{
    float haze=1.-exp(-.018*max(0.,dist-4.));
    float back=smoothstep(4.,7.,dist);
    c*=mix(vec3(.77,.70,.56),vec3(.29,.47,.43),back);
    c=mix(c,vec3(.074,.33,.46),haze);
    if(emission>.5)c+=vec3(.18,.53,.53);
    c*=.69+.45*smoothstep(.31,.64,paper(P*.32));
    c*=mix(vec3(1.04,.72,.59),vec3(.76,.94,1.04),back);
    c*=.43+.66*smoothstep(.15,.65,paper(P*1.33));
 }
 if(tag==0. && layer>1.5 && metal<.1)c+=vec3(.02,.184,.096)*(1.-smoothstep(-.33,.14,P.y));
 gl_FragColor=vec4(mapColor(.85*c),layer>.5?clamp((dist-2.1)/2.5,.012,.986):1.);
}`;
