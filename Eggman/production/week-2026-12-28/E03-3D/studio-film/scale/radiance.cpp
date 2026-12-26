#include <cmath>
#include <cstdlib>
#include <cstdio>
#include <vector>
#include <algorithm>
using namespace std;
struct Point{
float x,y,z;
Point operator +(Point b) const{return {x+b.x,y+b.y,z+b.z};}
Point operator -(Point b) const{return {x-b.x,y-b.y,z-b.z};}
Point operator *(float b) const{return {x*b,y*b,z*b};}
};
float dot(Point a,Point b){return a.x*b.x+a.y*b.y+a.z*b.z;}
Point unit(Point a){return a*(1.f/sqrtf(dot(a,a)));}
Point mix(Point a,Point b,float f){return a+(b-a)*f;}
float sat(float v){return max(0.f,min(1.f,v));}
float sCurve(float f){return f*f*(3-2*f);}
float lattice(int i,int j,int k){
unsigned h=i*3315121u+j*38537u+k*370113761u;h^=h>>16;h*=0xf192cf6bu;h^=h>>13;
return (h&0xffff)*(1.f/65536.f);
}
float noise(Point p){
 int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);
 float a=sCurve(p.x-i),b=sCurve(p.y-j),c=sCurve(p.z-k);
 auto layer=[=](int z){return (1-b)*((1-a)*lattice(i,j,z)+a*lattice(i+1,j,z))+b*((1-a)*lattice(i,j+1,z)+a*lattice(i+1,j+1,z));};
 return (1-c)*layer(k)+c*layer(k+1);
}
float cumulus(Point p,int count=5){
 float base=sat(p.z*1.5f)*sat((4.6f-p.z)*.55f);
 if(base<=0) return 0;
 p=p*0.37f+Point{21,32,73};float w=.58f,d=0;
 for(int i=0;i<count;i++){d+=w*(noise(p)-.5f);w*=.507f;p=p*2.13f;}
 return sat((d-.182f-.21f*(1.f-base))*5.f)*base;
}
Point sky(Point ray){
 const Point sun=unit({-.36f,.84f,.48f});
 float z=max(0.f,ray.z+.018f);
 float g=max(0.f,1-dot(sun,ray));
 Point c=mix({.94f,1.41f,1.65f},{.008f,.455f,1.58f},1-expf(-z*22));
 c=mix(c,{.005f,.05f,.46f},1-expf(-z*z*5.25f));
 if(z<=0)return c*expf(4*ray.z);
 Point wisps=ray*(4/z);wisps.y*=.26f;
 float cirrus=sat(((noise(wisps)+.51f*noise(wisps*2.46f)+.29f*noise(wisps*6.5f))-.94f)*.44f);
 c=mix(c,{1.15f,1.46f,1.72f},cirrus);
 Point glow={1.14f,.73f,.34f};
 c=c+glow*(.36f*expf(-17*g)+2.66f*expf(-92*g)+7.f*expf(-380*g)+85.f*expf(-4543*g));
 if(z<.015f)return c;
 Point light={0,0,0};
 float T=1;
 float dt=.165f;
 for(float t=1.13f/z;t<min(53.f,7.13f/z)&&T>.004f;t+=dt){
  Point p=ray*t-Point{0,0,1.13f};
  float d=cumulus(p);
  if(d<.008f)continue;
  float shadow=.2f*cumulus(p+sun*.28f,4)+.39f*cumulus(p+sun*.62f,4)+.68f*cumulus(p+sun*1.16f,3)+1.32f*cumulus(p+sun*2.18f,3)+2.f*cumulus(p+sun*4.f,2);
  float direct=.34f*expf(-shadow*.96f)+.73f*expf(-shadow*6.75f);
  Point amb=mix({.18f,.34f,.6f},{.81f,1.24f,1.82f},sat(.08f+.13f*p.z-.2f*d));
  Point lit=amb+Point{3.16f,2.53f,1.96f}*(direct*(.78f+2.5f*expf(-20*g)));
  lit=mix(c,lit,expf(-.011f*t));
  float a=1-expf(-d*dt*2.1f);
  light=light+lit*(T*a);T*=1-a;
 }
 return c*T+light;
}
int main(int argc,char** argv){
 if(argc!=2)return 1;
 int h=atoi(argv[1]);
 if(h<1||h>4096)return 1;
 int w=2*h;
 vector<Point> pic(w*h);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<h;j++){
  float latitude=(j+.5f)/h*M_PI-M_PI_2;
  for(int i=0;i<w;i++){
   float az=M_PI-(i+.5f)/w*(2*M_PI);
   Point d={cosf(az)*cosf(latitude),sinf(az)*cosf(latitude),sinf(latitude)};
   pic[j*w+i]=sky(d);
  }
 }
 FILE* f=fopen("cumulus.f32","wb");if(!f)return 2;
 if(fwrite(pic.data(),sizeof(Point),w*h,f)!=size_t(w*h))return 3;
 return fclose(f);
}
