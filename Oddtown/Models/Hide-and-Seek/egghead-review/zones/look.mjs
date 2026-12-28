// Display-referred color matches E03's surface and finish passes.
// The shaders draw directly into either the E03 capture target or the preview canvas.
export const vertex = `
attribute vec3 pigment;
attribute vec2 fx;
varying vec3 P,N,C;
varying vec2 F;
uniform float time;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  if(fx.x==4.) p.x+=.059*sin(p.x*1.3+p.y+p.z*1.4+time*1.93);
  P=p.xyz; N=transpose(mat3(viewMatrix))*normalMatrix*normal;
  C=pigment;F=fx;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const grain=`
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1027,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p){return .56*noise(p)+.26*noise(p*2.4+14.)+.13*noise(p*5.1)+.05*noise(p*11.1);}
`;
export const skyVert=`
varying vec3 ray;
void main(){
  ray=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
}`;
export const skyFrag=grain+`
varying vec3 ray;
uniform vec3 zenith,horizon,sunColor,solar;
uniform float time,night,sundown,coast;
void main(){
  vec3 d=normalize(ray);
  float v=max(d.z,0.),s=length(d-solar);
  vec3 rgb=mix(horizon,zenith,pow(smoothstep(-.08,.53,d.z),.6));
  float bloom=exp(-s*9.);
  rgb+=sunColor*(.26*bloom+.25*exp(-s*17.));
  rgb=mix(rgb,sunColor,1.-smoothstep(.067,.071,s));
  vec2 w=d.xy/max(.018,v+.065);
  if(night<.5){
    vec2 p=w*1.38+vec2(.035*time,13.);
    float f=fbm(p)+.18*noise(p*.33);
    float a=smoothstep(.635,.765,f)*(1.-smoothstep(8.,18.,length(w)));
    vec3 cloud=mix(horizon*.78,mix(horizon,vec3(.99,.96,.92),.61),smoothstep(.56,.85,f));
    cloud+=.022*sunColor*bloom;cloud+=.055*(fbm(p*7.21)-.5);
    float visibility=mix(1.,smoothstep(.0,.068,d.z),coast);
    rgb=mix(rgb,cloud,a*.98*visibility);
    rgb+=.025*visibility*noise(p*vec2(.95,5.));
    if(coast>.5){
      float ph=fbm(w*1.35+vec2(7.2,3.1))+.27*fbm(w*3.3+vec2(14.1,6.3));
      float high=smoothstep(.635,.82,ph)*smoothstep(.003,.18,d.z);
      rgb=mix(rgb,vec3(.96,.985,1.),high*.75);
      if(sundown>.01){
        float w1=fbm(w*vec2(1.,2.7)+.8*ph);
        float w2=fbm(w*vec2(2.8,6.5)+2.2*w1);
        vec3 dusk=mix(vec3(1.,.532,.319),vec3(.134,.235,.442),smoothstep(-.04,.48,d.z));
        dusk=mix(dusk,vec3(.253,.067,.41),smoothstep(.36,.71,d.z));
        float ribbon=smoothstep(.375,.702,w1*.69+w2*.31)*smoothstep(.009,.138,d.z);
        vec3 pink=mix(vec3(1.,.50,.286),vec3(.519,.37,.577),smoothstep(.15,.44,d.z));
        dusk=mix(dusk,pink,ribbon);
        dusk+=exp(-s*5.)*vec3(.79,.35,.045);
        dusk=mix(dusk,vec3(1.,.93,.616),1.-smoothstep(.060,.068,s));
        rgb=mix(rgb,dusk,sundown);
      }
    }
  }else{
    vec2 grid=d.xz*141.;
    float star=hash(floor(grid));
    rgb+=vec3(.97,.85,1.)*step(.986,star)*(1.-smoothstep(.04,.32,length(fract(grid)-.5)))*(.7+.3*sin(time*2.+star*284.));
  }
  gl_FragColor=vec4(rgb,1.);
}`;
export const fragment = grain+`
varying vec3 P,N,C;
varying vec2 F;
uniform vec3 mist,lightColor,bounce,key;
uniform float time,haze,night,depthBase,depthRange,sundown,coast;
uniform sampler2D castMap;
uniform mat4 castMatrix;
uniform float hasMap;
float shadow(vec3 p,vec3 n){
  if(hasMap<.5) return 1.;
  vec3 q=(castMatrix*vec4(p+n*.023,1.)).xyz*.5+.5;
  if(min(min(q.x,q.y),1.-max(q.x,q.y))<.003||q.z>1.)return 1.;
  float v=0.;
  for(int i=0;i<9;i++){
    float x=float(i),a=x*2.39996;
    vec4 z=texture2D(castMap,q.xy+vec2(cos(a),sin(a))*.0005*sqrt(x));
    v+=smoothstep(-.00033,.00023,dot(z.rg,vec2(1.,1./255.))-q.z+.00029+.0011*coast*smoothstep(25.,62.,depthBase));
  }
  float edge=min(min(q.x,q.y),1.-max(q.x,q.y));
  return mix(v/9.,1.,coast*(1.-smoothstep(.003,.082,edge)));
}
void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  if(dot(v,n)<0.)n=-n;
  vec2 uv=vec2(P.x+.037*P.y,P.y+.143*P.x)+P.z*vec2(.29,1.3);
  float dist=distance(P,cameraPosition);
  float coarse=fbm(uv*1.8),fine=noise(uv*41.),shade=shadow(P,n);
  float sun=clamp(dot(n,key),0.,1.);
  float rim=pow(1.-max(dot(v,n),0.),3.);
  float gloss=max(0.,dot(normalize(v+key),n));
  float pattern=floor(F.x+.5);bool bulkWater=pattern==14.;if(bulkWater)pattern=6.;
  vec3 paint=C;
  if(pattern==2.){ // horizontal wood fibre
    float wood=noise(uv*vec2(2.9,43.)+.86*coarse);
    paint*=.85+.24*wood+.071*fine;
  }else if(pattern==3.){ // grass and moss
    paint*=mix(vec3(.69,.82,.79),vec3(1.27,1.21,.85),coarse);
    paint*=.84+fine*.24+.078*noise(uv*12.);
  }else if(pattern==5.){ // rough-cut stone
    paint*=.71+coarse*.46+fine*.13;
    paint+=.028*step(.83,fine);
  }
  if(pattern==12.){
    vec2 tile=vec2(((abs(n.x)>abs(n.y))?P.y:P.x)+P.z*.001,P.z)*vec2(2.72,6.15);
    if(abs(n.z)>.74)tile=P.xy*vec2(2.72,6.15);
    vec2 wid=fwidth(tile);tile.x+=mod(floor(tile.y),2.)*.5;
    vec2 e=.5-abs(fract(tile)-.5);
    float grout=1.-min(smoothstep(.003,.035+min(wid.x,.07),e.x),smoothstep(.021,.077+min(wid.y,.061),e.y));
    float fade=1.-smoothstep(.28,.91,wid.y);
    paint*=.84+.21*hash(floor(tile))+.083*coarse+.079*fine;
    paint=mix(paint,paint*.71+vec3(.316,.249,.201),grout*.76*fade);
  }else if(pattern==13.){
    paint*=.935+.075*coarse+.081*fine;
    paint+=.02*vec3(1.,.78,.55)*sin(35.*P.y+.66*P.x+7.*coarse);
    paint*=1.-.195*smoothstep(.51,1.,-P.z+.03*fine);
  }
  float t=clamp(.55+n.z*.45,0.,1.);
  vec3 env=mix(bounce*.74,bounce*1.14,t);
  vec3 c=paint*(env+lightColor*shade*(.59*sun+.045));
  c*=.93+.094*coarse+.052*fine;
  c+=lightColor*shade*(.04*pow(gloss,18.)+.6*max(F.y,0.)*pow(gloss,64.));
  c+=rim*vec3(.068,.092,.11)*(.45+.55*t);
  if(pattern==1.) c=mix(c,paint, .9)+.09*pow(paint,vec3(1.5));
  if(pattern==11.){ c=paint*(.87+.13*sin(time+P.z)); }if(pattern==6. || pattern==7. || pattern==10.){ // ocean, vertical streams, lava
    vec2 q=pattern==6.?P.xy*vec2(.95,6.4):vec2(P.x*6.5,P.z*.66);
    vec2 drift=pattern==6.?vec2(time*.2,time*.48):vec2(0.,time*2.2);
    float a=noise(q+drift),b=noise(q*2.63+drift*2.4),f=a*.66+b*.34;
    if(pattern==6.){
      float wave=fbm(P.xy*.7+time*.15);
      c=mix(paint*.66,paint*1.23+vec3(.12,.02,0.),wave);
      c=mix(c,vec3(.56,.94,.99),.36*rim+.14*f);
      c+=.46*smoothstep(.73,.85,f);
      c+=vec3(.33,.28,.22)*smoothstep(.65,.81,f)*max(0.,v.x+.21);
    }else if(pattern==7.){
      c=mix(paint,vec3(.91,1.,1.),smoothstep(.16,.84,f));
      c+=.2*rim;
    }else{
      c=mix(vec3(.96,.17,.045),vec3(1.,.95,.32),smoothstep(.13,.87,f));
    }
  }
  if(coast>.5 && pattern==6.){
    float glint=fbm(P.xy*.43+time*.1), chop=noise(P.xy*vec2(1.33,8.8)+2.24*glint);
    float big=fbm(P.xy*.081);
    if(bulkWater) {
      float shelf=smoothstep(20.,50.,-P.y+big*11.-5.+max(0.,-85.-P.x));
      vec3 warm=mix(vec3(.017,.565,.782),vec3(.009,.811,.802),smoothstep(5.,36.,-P.x));
      c=mix(warm,vec3(.021,.263,.659),shelf);
      c*=.875+.143*glint+.15*big+.067*chop;
      c=mix(c,vec3(.588,.884,1.),.33*rim);
      c+=smoothstep(.76,.94,chop)*(.25+.28*glint)*(1.-.69*smoothstep(18.,91.,dist));
      c+=.25*vec3(.79,1.,1.)*pow(abs(sin(12.*glint+5.8*chop+8.*big)),37.)*(1.-shelf)*.46;
    }
    c=mix(c,vec3(.233,.608,.799),smoothstep(145.,266.,dist)*.63);
    c*=vec3(.54,.7,.84)+vec3(.46,.30,.16)*shade;
    if(sundown>.01)c=mix(c,c*vec3(.44,.43,.64)+vec3(.7,.29,.23)*pow(gloss,4.)*(chop+.23),sundown);
  }
  if(coast>.5 && sundown>.01){
    c+=vec3(.23,.096,.057)*rim*sundown;
    if(pattern==1.)c+=paint*vec3(.099,.048,0.)*sundown;
  }
  if(pattern==8.){ // lit chase bulbs
    c=paint*(.79+.42*sin(4.*time+P.x*4.+P.z*6.));
  }
  if(pattern==9.){ // casino's polished, inlaid floor
    float a=pow(max(0.,cos(P.x*2.8+.1*coarse)),6.);
    float b=pow(max(0.,sin(P.x*3.+.19*fine)),4.);
    c+=.53*rim*vec3(.86*a,.62*b,.85*(a+b));
    c+=.088*vec3(.92,.16,.44)*smoothstep(-2.,3.,P.y);
    c+=vec3(.14,.064,.014)*exp(-.37*abs(P.x))*rim;
  }
  if(night>.5){
    c+=vec3(.062,.011,.095)*rim;
    c+=vec3(.032,.003,.018)*abs(n.x);
  }
  float fog=1.-exp(-haze*max(0.,dist-10.));
  c=mix(c,mist,fog);
  gl_FragColor=vec4(c,clamp((dist-depthBase)/depthRange,.018,.992));
}`;
