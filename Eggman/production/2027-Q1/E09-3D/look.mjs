// E03 display RGB. Reduced specular contribution shared by the surfaces.
export const vertex=`
attribute vec3 pigment;
attribute vec2 fx;
varying vec3 P,N,C;
varying vec2 F;
uniform float time;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 P=p.xyz;N=transpose(mat3(viewMatrix))*normalMatrix*normal; C=pigment;F=fx;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
export const skyVert=`varying vec3 ray; void main(){ray=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`;
export const skyFrag=`
varying vec3 ray;
uniform float time;
void main(){
 vec3 d=normalize(ray);
 float depth=smoothstep(-.48,1.,d.z+.095*sin(d.y*3.5));
 vec3 c=mix(vec3(.018,.091,.241),vec3(.14,.855,.88),depth);
 float g=d.x-.35*d.z;
 c+=vec3(.043,.161,.165)*(.5+.5*cos(24.*g+2.*sin(6.*g+time*.44)+time*.32))*smoothstep(-.47,.58,d.z);
 c+=vec3(.04,.12,.15)*pow(max(0.,cos(86.*g+3.*cos(g*9.-time*.47)+time*.24)),4.)*smoothstep(-.36,.6,d.z);
 gl_FragColor=vec4(c,1.);
}`;
export const fragment=`
uniform vec3 key,bounce,lightColor,mist;
uniform float depthBase,depthRange,time,haze;
varying vec3 P,N,C;
varying vec2 F;
const float specularScale=.60;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 float dist=length(cameraPosition-P);
 float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
 vec3 paint=C;
 float sun=max(0.,dot(n,key));
 vec3 c=paint*(bounce*(.83+.24*n.z)+lightColor*(.50*sun+.055));
 float gloss=max(0.,dot(normalize(v+key),n));
 c+=specularScale*(lightColor*(.059*pow(gloss,18.)+F.y*pow(gloss,56.))+vec3(.09,.18,.23)*rim);
 if(P.y>.02){
  vec2 q=P.xz+P.y*vec2(.4,-.68);
  float caustic=abs(cos(q.x*5.+sin(q.y*4.+time)+time*.88)+sin(q.y*8.+q.x*1.7+time*.68)+.63*cos(q.x*8.+time*.45));
  c*=vec3(.9,1.,1.1);c+=vec3(.012,.075,.091)*(1.-smoothstep(.04,.18,caustic))*(.6+.4*n.z);
  c+=vec3(.015,.085,.13)*rim;
 }
 float type=F.x;
 if(type==1.)c=paint*1.03;
 if(type==2.)c*=.97+.07*sin(P.z*420.+sin(P.x*5.)*2.);
 if(type==5.)c*=.72+.175*sin(17.*P.x+14.*P.z)+.11*cos(22.*P.y);
 if(type==6.)c=vec3(.015,.42,.63)+vec3(.067,.184,.255)*smoothstep(-1.,1.,sin(16.*P.y-2.18*time+P.x*7.5))*smoothstep(.1,.86,abs(n.z));
 if(type==7.)c=mix(paint,vec3(.92,1.,1.),.18+.35*rim+.15*sin(48.*P.y+time*94.));
 if(type==8.)c=paint*(.81+.19*cos(P.x*6.+time*3.));
 if(type==9.)c=paint*(.49+.54*smoothstep(-3.,-.2,P.y))+.11*rim;
 if(type==11.)c=paint*(.65+.35*cos(P.x*4.+time));
 float fog=1.-exp(-haze*max(0.,dist-4.4));
 c=mix(c,mist,fog);
 gl_FragColor=vec4(c,clamp((dist-depthBase)/depthRange,.018,.992));
}`;
