// Optical thickness follows the integrated length through each ellipsoid.
inline V mix(V x,V y,float t){return x+(y-x)*sat(t);}
inline float random01(int x,int y,int z){
 uint32_t h=uint32_t(x)*0x4a5933abU+uint32_t(y)*0x589965cdU+uint32_t(z)*0x91763939U;
 h^=h>>16;h*=0x7feb352dU;h^=h>>15;h*=0x846ca68bU;h^=h>>16;
 return (h&0xffff)*(.000015259f);
}
inline float fnoise(V p){
 int i=int(floorf(p.x)),j=int(floorf(p.y)),k=int(floorf(p.z));
 float x=p.x-i,y=p.y-j,z=p.z-k;
 x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 auto layer=[&](int b){
   return (1-y)*((1-x)*random01(i,j,b)+x*random01(i+1,j,b))+
               y*((1-x)*random01(i,j+1,b)+x*random01(i+1,j+1,b));};
 return layer(k)*(1-z)+layer(k+1)*z-.5f;
}
inline unsigned pack(V c){return 0xff000000u|(chan(c.x)<<16)|(chan(c.y)<<8)|chan(c.z);}
inline V unpack(unsigned c){return {float(c>>16&255),float(c>>8&255),float(c&255)};}
inline V mul(V a,V b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
struct Puff{V center,rad;float density,haze;};
extern "C" void sky(int w,int h,float f,uint32_t* rgb,const float* z,const V* cam,int count,const Puff* clouds){
 const V eye=cam[0],right=cam[1],down=cam[2],forward=cam[3]*(-1),sun=unit(cam[4]),haze=cam[5];
 const float cx=w*.5f,cy=h*.5f;
 static thread_local vector<V> rays;
 rays.resize(w*h);
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
    int k=j*w+i;
    if(z[k]>-1.e8f)continue;
    V q=unit(right*(i+.5f-cx)+down*(j+.5f-cy)+forward*f);
    rays[k]=q;
    float t=max(0.f,q.z),glow=max(0.f,1.f-dot(q,sun));
    V color=mix(haze,{72.f,184.f,246.f},1-expf(-t*9.f));
    color=mix(color,{22.f,91.f,201.f},1-expf(-t*t*4.5f));
    float solar=.24f*expf(-13.f*glow)+.33f*expf(-170.f*glow)+.47f*expf(-4300.f*glow);
    rgb[k]=pack(mix(color,{255,251,222},solar));
 }
 for(int n=0;n<count;n++){
    const auto& cloud=clouds[n];
    V p=cloud.center-eye, r=cloud.rad;
    float depth=dot(p,forward),bound=max({r.x,r.y,r.z})*1.11f;
    if(depth<=bound)continue;
    float px=dot(p,right)*f/depth,py=dot(p,down)*f/depth;
    float span=(f+max(fabsf(px),fabsf(py)))*bound/(depth-bound);
    int x0=max(0,int(cx+px-span)),x1=min(w,int(cx+px+span+1));
    int y0=max(0,int(cy+py-span)),y1=min(h,int(cy+py+span+1));
    if(x0>=x1||y0>=y1)continue;
    V inv{1/r.x,1/r.y,1/r.z},op=mul(p,inv);
    float soft=cloud.haze;
    for(int j=y0;j<y1;j++)for(int i=x0;i<x1;i++){
      int k=j*w+i;
      if(z[k]>-1.e8f)continue;
      V ray=rays[k];if(ray.z<0)continue;
      V d=mul(ray,inv);
      float q2=dot(d,d), along=dot(op,d)/q2;
      V line=d*along-op;
      float radial=1-dot(line,line);
      if(radial<-.17f)continue;
      V sample=(ray*along+eye)*(.056f);
      float noise=.36f*fnoise(sample)+.14f*fnoise(sample*2.45f)+.07f*fnoise(sample*5.31f);
      radial+=noise*.66f;
      if(radial<=0)continue;
      float alpha=1-expf(-cloud.density*radial*sqrtf(radial));
      V outer=line-d*sqrtf(radial/q2);
      V normal=unit(mul(outer,inv));
      float light=sat(.51f+.25f*dot(normal,sun)+.50f*outer.z+noise*.40f);
      V lobe=mix({151,186,222},{255,255,248},light);
      lobe=mix({218,235,246},lobe,soft);
      rgb[k]=pack(mix(unpack(rgb[k]),lobe,alpha*soft));
    }
 }
}
extern "C" void mist(int w,int h,int S,float f,const float* z,uint32_t* rgb,float meters){
 const V horizon={209,233,245};
 for(int j=0;j<h/S;j++)for(int i=0;i<w/S;i++){
    float depth=z[(j*S)*w+i*S];
    float d=(f-depth)*meters;
    if(depth<-1.e8f||d<13)continue;
    float a=(i*S-w*.5f)/f,b=(j*S-h*.5f)/f;
    d=d*sqrtf(1+a*a+b*b)-13;
    float fade=1-expf(-.017f*d);
    int k=j*(w/S)+i;
    rgb[k]=pack(mix(unpack(rgb[k]),horizon,fade));
 }
}
