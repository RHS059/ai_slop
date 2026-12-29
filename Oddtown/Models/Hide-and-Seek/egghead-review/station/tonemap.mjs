import {screen} from '../passes.mjs'
// Keep one pyramid per renderer. All levels use integral sizes, including
// odd-sized portrait canvases. Fall back to normalized color on older GPUs.
export function finish(T,renderer){
 const gl=renderer.getContext()
 const half=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))
 const levels=Array.from({length:5},(_,i)=>new T.WebGLRenderTarget(1,1,{
   type:half?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,
   depthBuffer:i===0,minFilter:T.LinearFilter,magFilter:T.LinearFilter
 }))
 const [hdr,small,medium,large,bloom]=levels
 const w=1,h=1
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),geo=new T.PlaneGeometry(2,2)
 const uniforms={isNight:{value:0},slice:{value:new T.Vector2(0,1)},base:{value:hdr.texture},src:{value:hdr.texture},small:{value:small.texture},medium:{value:medium.texture},large:{value:large.texture},bloom:{value:bloom.texture},stepUV:{value:new T.Vector2(1/w,1/h)},scale:{value:h/720},shift:{value:new T.Vector2()},vp:{value:.5}}
 function stage(f){
   const scene=new T.Scene()
   scene.add(new T.Mesh(geo,new T.ShaderMaterial({vertexShader:screen,fragmentShader:'varying vec2 tex;uniform float isNight;\n'+f,depthTest:false,depthWrite:false,uniforms})))
   return scene
 }
 const sample=stage(`uniform sampler2D src;uniform vec2 shift;
  vec3 highlight(vec2 uv){
    vec3 c=texture2D(src,uv).rgb;float v=max(max(c.r,c.g),c.b);
    return c*smoothstep(.52,1.21,v);
  }
  void main(){
   vec2 d=shift*.5;
   vec3 c=highlight(tex+d)+highlight(tex-d)+highlight(tex+vec2(d.x,-d.y))+highlight(tex+vec2(-d.x,d.y));
   gl_FragColor=vec4(c*.25,1.);
  }`)
 const blur=stage(`uniform sampler2D src;uniform vec2 shift;
  void main(){
    vec3 v=texture2D(src,tex).rgb*4.;
    for(int i=0;i<4;i++){
     vec2 d=shift*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);
     v+=2.*texture2D(src,tex+d).rgb;
     v+=texture2D(src,tex+d*2.06).rgb;
    }
    gl_FragColor=vec4(v/16.,1.);
  }`)
 const final=stage(`
 uniform sampler2D base,small,medium,large,bloom;
 uniform vec2 stepUV,slice; uniform float scale,vp;
 float rand(vec2 p){vec3 a=fract(p.xyx*vec3(.1059,.1131,.1163));a+=dot(a,a.yzx+31.411);return fract((a.x+a.y)*a.z);}
 vec3 knee(vec3 x){
   vec3 d=max(x-.71,vec3(.0));
   return min(x,vec3(.71))+.30*d/(d+.30);
 }
 void main(){
   vec4 o=texture2D(base,tex);
   vec3 c=o.rgb;
   float z=abs(o.a);
   vec2 dx=vec2(stepUV.x,0.),dy=vec2(0.,stepUV.y);
   vec3 box=.25*(texture2D(base,tex+dx).rgb+texture2D(base,tex-dx).rgb+texture2D(base,tex+dy).rgb+texture2D(base,tex-dy).rgb);
   c=mix(c,box,.19+.44*smoothstep(.066,.29,length(c-box)));
   float occ=0.;
   if(z<.977){
    for(int i=0;i<8;i++){
     float a=2.39996*float(i)+1.27,r=2.+.245*float(i*i);
     float dz=z-abs(texture2D(base,tex+vec2(cos(a),sin(a))*stepUV*r*scale).a);
     occ+=smoothstep(.009,.027,dz)*(1.-smoothstep(.031,.154,dz));
    }
    c*=1.-occ*.048;
   }
   vec2 frameUV=vec2(slice.x+tex.x*slice.y,tex.y);
   float grain=rand(floor(gl_FragCoord.xy+vec2(slice.x/slice.y/stepUV.x,0.)));
   if(isNight<.5&&o.a<-.001){
     // Screen-space reflections with vertical scattering on the rough surface.
     float va=max(.006,vp-tex.y),rip=sin(tex.y*340.*scale)+.49*sin(tex.y*823.*scale+frameUV.x*5.);
     vec2 mir=vec2(tex.x+(.006*(grain-.5)+.0032*rip)/slice.y,vp+va*.78);
     float strength=.37+.63*(1.-smoothstep(.095,.303,va));
     vec3 refl=vec3(.0);
     for(int j=0;j<8;j++){
        vec2 s=mir+vec2(.0008*rip/slice.y,(float(j)+fract(grain*14.3)-4.)*(.015+.046*va));
        vec4 r=texture2D(base,s);
        refl+=min(r.rgb,vec3(1.66))*smoothstep(.03,.4,r.a)*.125;
     }
     refl+=texture2D(medium,mir).rgb*.56+texture2D(large,mir).rgb*.29;
     c+=refl*mix(.24,.51,isNight)*strength*(.643+.22*grain+.119*rip);
   }
   vec3 tight=texture2D(small,tex).rgb;
   vec3 soft=texture2D(medium,tex).rgb;
   vec3 mid=texture2D(large,tex).rgb;
   vec3 wide=texture2D(bloom,tex).rgb;
   vec3 glint=vec3(0.);
   for(int i=-3;i<=3;i++)glint+=texture2D(small,tex+dx*(float(i)*6.*scale)).rgb;
   c+=(.08*tight+.216*soft+.29*mid+.381*wide+.017*glint)*mix(.55,.31,isNight);
   float L=dot(c,vec3(.25,.65,.10));
   c=mix(vec3(L),c,mix(1.08,.91,isNight));
   c=max(c,vec3(.0));
   c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.13*(1.-smoothstep(.32,.77,L)));
   c=knee(c);
   c+=mix(vec3(.016,.003,.039),vec3(.006,.009,.014),isNight)*(1.-smoothstep(.015,.28,L));
   vec2 uv=frameUV-.5;
   c*=1.-.20*smoothstep(.055,.51,dot(uv,uv));
   c+=.008*(grain-.5);
   gl_FragColor=vec4(c,1.);
 }`)
 renderer.autoClear=false
 function paint(stage,orig,dest){
   uniforms.src.value=orig.texture;uniforms.shift.value.set(1/orig.width,1/orig.height)
   renderer.setRenderTarget(dest);renderer.clear();renderer.render(stage,flat)
 }
 return function(view,width,height,shadow,output){
   if(hdr.width!==width||hdr.height!==height){
     // Forget stale attachments when changing framing or entering a 4K export.
     renderer.setRenderTarget(null)
     levels.forEach((target,i)=>target.setSize(Math.max(1,Math.round(width/2**i)),Math.max(1,Math.round(height/2**i))))
     renderer.resetState()
   }
   const crop=view.cam.view
   if(crop?.enabled)uniforms.slice.value.set(crop.offsetX/crop.fullWidth,width/crop.fullWidth)
   else uniforms.slice.value.set(0,1)
   uniforms.stepUV.value.set(1/width,1/height)
   uniforms.scale.value=Math.min(width/uniforms.slice.value.y,height)/720
   uniforms.isNight.value=view.k.uni.night.value
   const {k,cam,scene}=view
   if(shadow&&k.uni.hasMap.value===0)k.shadows(renderer,scene,shadow)
   renderer.setRenderTarget(hdr);renderer.clear();renderer.render(scene,cam)
   const f=cam.getWorldDirection(new T.Vector3())
   uniforms.vp.value=T.MathUtils.clamp(.5-.5*f.z/Math.max(.001,Math.hypot(f.x,f.y))/Math.tan(cam.fov*Math.PI/360),0,1)
   paint(sample,hdr,small)
   paint(blur,small,medium);paint(blur,medium,large);paint(blur,large,bloom)
   paint(final,hdr,output)
 }
}
