#include <algorithm>
#include <vector>
#include <cmath>
#include <cstdio>
#include <cstdlib>
using namespace std;
extern "C" {
 void* oidnNewDevice(int);
 void oidnSetDevice1i(void*,const char*,int);
 void oidnCommitDevice(void*);
 int oidnGetDeviceError(void*,const char**);
 void* oidnNewFilter(void*,const char*);
 void oidnSetSharedFilterImage(void*,const char*,void*,int,size_t,size_t,size_t,size_t,size_t);
 void oidnSetFilter1b(void*,const char*,bool);
 void oidnCommitFilter(void*);
 void oidnExecuteFilter(void*);
 void oidnReleaseFilter(void*);
 void oidnReleaseDevice(void*);
}
int main(int argc,char** argv){
 if(argc!=5)return 1;
 const int w=atoi(argv[1]),h=atoi(argv[2]);
 if(w<=0||h<=0||w>8192||h>8192)return 1;
 const int n=w*h*3;
 const bool hangar=atoi(argv[4])==5;
 const float retain=atof(argv[3]);
 vector<float> rgb(n),out(n);
 vector<unsigned char> bytes(n);
 if(fread(bytes.data(),1,n,stdin)!=n)return 2;
 for(int i=0;i<n;i++)rgb[i]=hangar ? bytes[i]*(1.0f/255) : bytes[i]/255.f;
 void* device=oidnNewDevice(0);
 oidnSetDevice1i(device,"numThreads",3);
 oidnCommitDevice(device);
 void* filter=oidnNewFilter(device,"RT");
 oidnSetSharedFilterImage(filter,"color",rgb.data(),3,w,h,0,0,0);
 oidnSetSharedFilterImage(filter,"output",out.data(),3,w,h,0,0,0);
 oidnSetFilter1b(filter,"srgb",true);
 oidnCommitFilter(filter);
 oidnExecuteFilter(filter);
 const char* message;
 if(oidnGetDeviceError(device,&message)){fprintf(stderr,"%s\n",message);return 1;}
 oidnReleaseFilter(filter);oidnReleaseDevice(device);
 for(int i=0;i<n;i++){
  float c=hangar ? out[i]*(1-retain)+rgb[i]*retain : out[i]+retain*(rgb[i]-out[i]);
  bytes[i]=clamp(int(c*255+.5f),0,255);
 }
 fwrite(bytes.data(),1,n,stdout);
}
