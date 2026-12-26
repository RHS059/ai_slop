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
