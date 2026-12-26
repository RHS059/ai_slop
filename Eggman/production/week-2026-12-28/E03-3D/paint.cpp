#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>
using namespace std;
struct V {float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float t)const{return {x*t,y*t,z*t};}
};
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline V unit(V p){return p*(1.f/sqrtf(max(1e-12f,dot(p,p))));}
struct Tri{int a,b,c;};
struct VP{V p,n,shadow;float scale;};
inline V mv(const float *m,V p){return {m[0]*p.x+m[1]*p.y+m[2]*p.z,m[4]*p.x+m[5]*p.y+m[6]*p.z,m[8]*p.x+m[9]*p.y+m[10]*p.z};}
extern "C" void normals(int nv,const V* v,int nf,const Tri* f,V* n) {
 for(int i=0;i<nf;i++){
  auto [a,b,c]=f[i];V k=cross(v[b]-v[a],v[c]-v[a]);
  n[a]=n[a]+k;n[b]=n[b]+k;n[c]=n[c]+k;
 }
 for(int i=0;i<nv;i++)n[i]=unit(n[i]);
 // Bilateral normal relaxation on the real mesh edge graph.
 if(nv>500){
  vector<V> sums(nv);
  for(int pass=0;pass<(nv>4200?8:5);pass++){
   for(int j=0;j<nv;j++)sums[j]=n[j]*2.1f;
   for(int j=0;j<nf;j++){
    auto [a,b,c]=f[j];
    float x=max(0.f,dot(n[a],n[b])),y=max(0.f,dot(n[b],n[c])),z=max(0.f,dot(n[c],n[a]));
    sums[a]=sums[a]+n[b]*x+n[c]*z;
    sums[b]=sums[b]+n[c]*y+n[a]*x;
    sums[c]=sums[c]+n[a]*z+n[b]*y;
   }
   for(int j=0;j<nv;j++)n[j]=unit(sums[j]);
  }
 }
}
constexpr float AX=.69f,AY=1.026f;
template<bool shadow> inline void triangle(int w,int h,VP a,VP b,VP c,float* dep,uint32_t* rgb,V *nor,uint32_t color,bool smooth){
 V p=shadow?a.shadow:a.p,q=shadow?b.shadow:b.p,r=shadow?c.shadow:c.p;
 V u=q-p,v=r-p;
 float det=u.x*v.y-u.y*v.x;
 if(fabs(det)<1.e-7f)return;
 int x0=max(0,(int)floorf(min({p.x,q.x,r.x}))),x1=min(w-1,(int)floorf(max({p.x,q.x,r.x})));
 int y0=max(0,(int)floorf(min({p.y,q.y,r.y}))),y1=min(h-1,(int)floorf(max({p.y,q.y,r.y})));
 if(x0>x1||y0>y1)return;
 float ia=v.y/det,ib=-v.x/det,ic=-u.y/det,id=u.x/det;

 for(int y=y0;y<=y1;y++){
  float dy=y+.5f-p.y;
  for(int x=x0;x<=x1;x++){
   float dx=x+.5f-p.x,s=ia*dx+ib*dy,t=ic*dx+id*dy;
   if(s<-.00004f||t<-.00004f||s+t>1.00004f)continue;
   if constexpr(!shadow){
    float den=a.scale*(1-s-t)+s*b.scale+t*c.scale;
    s*=b.scale/den;t*=c.scale/den;
   }
   float z=p.z+s*u.z+t*v.z;
   int k=y*w+x;if(z<=dep[k])continue;
   dep[k]=z;
   if constexpr(!shadow){rgb[k]=color;nor[k]=smooth?unit(a.n+(b.n-a.n)*s+(c.n-a.n)*t):a.n;}
  }
 }
}
extern "C" void draw(int nv,const V *v,const V *n,int nf,const Tri *f,const uint32_t *col,const float* m,const float *normal,int w,int h,float focal,uint32_t *rgb,float *depth,V *nor,float *map,int smooth,int cull) {
 static thread_local vector<VP> pts;
 pts.resize(nv);
 const V shift{m[3],m[7],m[11]};
 float cx=w*.5f,cy=h*.5f;
 for(int i=0;i<nv;i++){
  V t=mv(m,v[i])+shift;
  float a=focal>0?focal/max(8.f,focal-t.z):1.f;
  auto &p=pts[i];p.p={(t.x-cx)*a+cx,(t.y-cy)*a+cy,t.z};p.scale=a;
  p.shadow={t.x+AX*t.z+cx,t.y+AY*t.z+cy,t.z};
  if(smooth)p.n=unit(mv(normal,n[i]));
 }
 for(int i=0;i<nf;i++){
  auto [ia,ib,ic]=f[i];
  VP a=pts[ia],b=pts[ib],c=pts[ic];
  if(!smooth){
   V plane=unit(mv(normal,cross(v[ib]-v[ia],v[ic]-v[ia])));
   a.n=plane;
   if(!cull&&a.n.z<0)a.n=a.n*(-1.f);
  }
  if(map)triangle<true>(w*2,h*2,a,b,c,map,nullptr,nullptr,0,false);
  if(cull&&(b.p.x-a.p.x)*(c.p.y-a.p.y)>(b.p.y-a.p.y)*(c.p.x-a.p.x))continue;
  triangle<false>(w,h,a,b,c,depth,rgb,nor,col[i],smooth);
 }
}
inline float sat(float x){return max(0.f,min(1.f,x));}
inline unsigned chan(float x){return min(255.f,max(0.f,x+.5f));}
extern "C" void resolve(int w,int h,int S,float focal,uint32_t *rgb,const float *depth,const V *nor,const float *map,uint32_t *dst,float exposure){
 const float cx=w*.5f,cy=h*.5f;
 V key=unit({-AX,-AY,1.f});
 V spec=unit(key+V{0,0,1});
 for(int i=0;i<h/S;i++)for(int j=0;j<w/S;j++){
  V acc{0,0,0};
  for(int b=0;b<S;b++)for(int a=0;a<S;a++){
   const int x=j*S+a,y=i*S+b,k=y*w+x;
   const float z=depth[k];
   unsigned col=rgb[k];
   V albedo{float((col>>16)&255),float((col>>8)&255),float(col&255)};
   if(z<-1.e8f){acc=acc+albedo;continue;}
   V n=nor[k];const float d=dot(n,key);
   float occl=0,shadow=0;
   if(map&&d>-.155f){
    float inv=focal>0?1-z/focal:1.f;
    float u=(x+.5f-cx)*inv+2*cx+AX*z, v=(y+.5f-cy)*inv+2*cy+AY*z;
    int ix=int(u),iy=int(v);
    float bias=S*(1.4f+2.f*(1.f-sat(d)));
    if(ix>1&&iy>1&&ix<2*w-2&&iy<2*h-2){
     const float *q=map+iy*w*2+ix;
     for(int t=-1;t<=1;t++)for(int r=-1;r<=1;r++)shadow+=q[2*w*t+r]>(z+bias)?1.f/9:0.f;
    }
   }
   if(x>9*S&&x<w-9*S&&y>9*S&&y<h-9*S){
    constexpr int off[12][2]={{2,1},{-1,2},{-2,-1},{1,-2},{4,-2},{2,4},{-4,2},{-2,-4},{6,6},{-6,6},{6,-6},{-6,-6}};
    for(auto k2:off){
     const int dx=k2[0]*S,dy=k2[1]*S;
     float dz=depth[k+dy*w+dx]-z;
     if(dz<=0||dz>24*S)continue;
     occl+=sat((n.x*dx+n.y*dy+n.z*dz-.45f*S)/(S*4.f))*(1-dz/(24*S));
    }
   }
   float dir=sat((d+.18f)*.86f)*(1-.84f*shadow);
   float glint=sat(dot(n,spec));glint*=glint;glint*=glint;glint*=glint;glint*=glint;
   float edge=sat(dot(n,V{.75f,-.43f,-.45f}));edge*=edge;
   float f=(.595f+.53f*dir+.187f*edge-.026f*occl)*exposure;
   float sp=(.08f*glint*(1.f-shadow)+.115f*edge);
   acc=acc+V{albedo.x*f+sp*134,albedo.y*f+sp*193,albedo.z*(f+.056f-.075f*dir)+sp*233};
  }
  V c=acc*(1.f/(S*S));
  dst[i*w/S+j]=0xff000000u|(chan(c.x)<<16)|(chan(c.y)<<8)|chan(c.z);
 }
}
#include "atmosphere.hpp"
