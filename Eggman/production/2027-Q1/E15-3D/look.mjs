// E15 display RGB. Reduced specular contribution shared by the surfaces.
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
 float blue=smoothstep(-.11,.73,d.z);
 vec3 c=mix(vec3(.87,.951,.955),vec3(.122,.577,.936),blue);
 c+=vec3(.93,.723,.312)*pow(max(dot(d,normalize(vec3(-.38,.91,.466))),0.),68.);
 vec2 sky=(d.xy/(max(d.z,.01)+.11))*2.;
 float f=sin(sky.x+time*.029)+.64*sin(sky.y*.601)+.35*cos(sky.y*1.73-.14*sky.x);
 c=mix(c,vec3(.98,.985,1.),.93*smoothstep(1.32,1.35,f)*smoothstep(0.,.28,d.z));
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
 c+=paint*vec3(.05,.065,.12)*max(.0,n.z);
 c+=rim*vec3(.154,.096,.034);
 float type=F.x;
 if(type==1.)c=paint*1.03;
 if(type==2.)c*=.97+.07*sin(P.z*420.+sin(P.x*5.)*2.);
 if(type==3.)c=paint*(.90+.12*cos(3.*time+P.x*3.1))+vec3(.034,.05,.075);
 if(type==4.)c=paint*(.81+.235*sin(4.*time+12.*P.z+P.x));
 if(type==5.)c=paint*(.83+.22*cos(33.*P.x+3.7*time));
 float fog=1.-exp(-haze*max(0.,dist-4.4));
 c=mix(c,mist,fog);
 gl_FragColor=vec4(c,clamp((dist-depthBase)/depthRange,.018,.992));
}`;
