#include <cmath>
#include <algorithm>
#include <cstdint>
#include <vector>
using namespace std;
struct V{float x,y,z;};
struct Q{int a,b,c,d;};
extern "C" void raster(int nv,const V *pts, int nf,const Q *f,const uint32_t *col,const float *m,int w,int h, uint32_t *rgb,float *depth,int twoside) {
 vector<V> P(nv);
 for(int i=0;i<nv;i++) {
   V p=pts[i];P[i]={m[0]*p.x+m[1]*p.y+m[2]*p.z+m[3],m[4]*p.x+m[5]*p.y+m[6]*p.z+m[7],m[8]*p.x+m[9]*p.y+m[10]*p.z+m[11]};
 }
 for(int i=0;i<nf;i++){
  const Q t=f[i];V a=P[t.a],b=P[t.b],d=P[t.d],c=P[t.c];
  V u{b.x-a.x,b.y-a.y,b.z-a.z},v{d.x-a.x,d.y-a.y,d.z-a.z};
  float det=u.x*v.y-v.x*u.y;
  if(twoside?abs(det)<1e-6:det>=-1e-6)continue;
  int l=max(0,(int)floor(min({a.x,b.x,d.x,c.x}))),r=min(w-1,(int)floor(max({a.x,b.x,d.x,c.x})));
  int tt=max(0,(int)floor(min({a.y,b.y,d.y,c.y}))),bb=min(h-1,(int)floor(max({a.y,b.y,d.y,c.y})));
  float ia=v.y/det,ib=-v.x/det,ic=-u.y/det,id=u.x/det;
  for(int y=tt;y<=bb;y++){
   float yy=y+.5f-a.y;
   for(int x=l;x<=r;x++){
    float xx=x+.5f-a.x, s=ia*xx+ib*yy, t=ic*xx+id*yy;
    if(s<-.00001f||t<-.00001f||s>1.00001f||t>1.00001f)continue;
    float z=a.z+s*u.z+t*v.z;
    int k=y*w+x;
    if(z>depth[k]){depth[k]=z;rgb[k]=col[i];}
   }
  }
 }
}
extern "C" void resolve(int w,int h,int S,const uint32_t *buf,uint32_t *dst,uint32_t edge){
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
  uint32_t swatches[16]={};int n[16]={};int count=0,uniq=0,largest=0;uint32_t chosen=0;
  for(int r=0;r<S;r++)for(int c=0;c<S;c++){
   uint32_t v=buf[(y*S+r)*w*S+x*S+c];if(!v) continue;
   count++;int i=0;
   while(i<uniq&&swatches[i]!=v)i++;
   if(i==uniq)swatches[uniq++]=v;
   n[i]++;if(n[i]>largest||(n[i]==largest&&v<chosen)){largest=n[i];chosen=v;}
  }
  dst[y*w+x]=(count*2>=S*S)?chosen:0;
 }
 if(!edge)return;
 vector<uint32_t> src(dst,dst+w*h);
 for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){int k=y*w+x;if(!src[k]&&(src[k-1]||src[k+1]||src[k-w]||src[k+w]))dst[k]=edge;}
}
