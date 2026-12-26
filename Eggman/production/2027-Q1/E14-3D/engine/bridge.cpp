
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <string>
#include <dlfcn.h>
#include <cstdint>
#include <cmath>
using V=void*;
using E=V;
using U=unsigned;
using I=int;
using Z=intptr_t;
using F=float;
using B=unsigned char;
using S=const char*;
using H=V(*)(E,V);
extern "C"{
int napi_get_cb_info(E,V,size_t*,V*,V*,void**);
int napi_get_value_double(E,V,double*);
int napi_get_value_bool(E,V,bool*);
int napi_get_typedarray_info(E,V,int*,size_t*,V*,V*,size_t*);
int napi_get_value_string_utf8(E,V,char*,size_t,size_t*);
int napi_create_function(E,S,size_t,H,V,V*);
int napi_set_named_property(E,V,S,V);
int napi_create_double(E,double,V*);
int napi_create_string_utf8(E,S,size_t,V*);
int napi_create_object(E,V*);
V eglGetDisplay(V);
I eglInitialize(V,I*,I*);
I eglChooseConfig(V,I*,V*,I,I*);
V eglCreatePbufferSurface(V,V,I*);
V eglCreateContext(V,V,V,I*);
I eglBindAPI(I);I eglMakeCurrent(V,V,V,V);I eglGetError();
V eglGetProcAddress(S);
}
V num(E e,double x){V v;napi_create_double(e,x,&v);return v;}
V str(E e,S x){V v;napi_create_string_utf8(e,x?x:"",-1,&v);return v;}
double val(E e,V v){double x=0;bool b=false;if(v&&napi_get_value_double(e,v,&x)){napi_get_value_bool(e,v,&b);return b;}return x;}
V data(E e,V v){V p=nullptr;if(v)napi_get_typedarray_info(e,v,nullptr,nullptr,&p,nullptr,nullptr);return p;}
std::string txt(E e,V v){size_t n=0;napi_get_value_string_utf8(e,v,nullptr,0,&n);std::string s(n,' ');napi_get_value_string_utf8(e,v,s.data(),n+1,&n);return s;}
#define ARGS V a[20]={};size_t nn=20;napi_get_cb_info(e,i,&nn,a,nullptr,nullptr)
#define N(x) val(e,a[x])
#define PROC(sig,name) ((sig)eglGetProcAddress("gl" #name))
V Init(E e,V i){
 ARGS; setenv("EGL_PLATFORM","surfaceless",1);setenv("LIBGL_ALWAYS_SOFTWARE","1",1);
 V d=eglGetDisplay(nullptr);I v,w;if(!eglInitialize(d,&v,&w))return str(e,"no EGL display");
 eglBindAPI(0x30a0);
 I attrib[]={0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3038};V cfg;I count=0;eglChooseConfig(d,attrib,&cfg,1,&count);if(!count)return str(e,"no EGL config");
 I ctx[]={0x3098,3,0x3038},surf[]={0x3057,I(N(0)),0x3056,I(N(1)),0x3038};
 V context=eglCreateContext(d,cfg,0,ctx),surface=eglCreatePbufferSurface(d,cfg,surf);if(!eglMakeCurrent(d,surface,surface,context))return str(e,"no context");
 return str(e,PROC(S(*)(U),GetString)(0x1f01));
}
V ShaderSource(E e,V i){ARGS;auto s=txt(e,a[1]);S b=s.c_str();PROC(void(*)(U,I,S*,I*),ShaderSource)(N(0),1,&b,nullptr);return nullptr;}
V GetParameter(E e,V i){ARGS;int x[16]={};PROC(void(*)(U,I*),GetIntegerv)(N(0),x);return num(e,x[0]);}
V CreateBuffer(E e,V i){ARGS;U x=0;PROC(void(*)(I,U*),GenBuffers)(1,&x);return num(e,x);}
V DeleteBuffer(E e,V i){ARGS;U x=N(0);PROC(void(*)(I,U*),DeleteBuffers)(1,&x);return nullptr;}
V CreateVertexArray(E e,V i){ARGS;U x=0;PROC(void(*)(I,U*),GenVertexArrays)(1,&x);return num(e,x);}
V DeleteVertexArray(E e,V i){ARGS;U x=N(0);PROC(void(*)(I,U*),DeleteVertexArrays)(1,&x);return nullptr;}
V CreateFramebuffer(E e,V i){ARGS;U x=0;PROC(void(*)(I,U*),GenFramebuffers)(1,&x);return num(e,x);}
V DeleteFramebuffer(E e,V i){ARGS;U x=N(0);PROC(void(*)(I,U*),DeleteFramebuffers)(1,&x);return nullptr;}
V CreateRenderbuffer(E e,V i){ARGS;U x=0;PROC(void(*)(I,U*),GenRenderbuffers)(1,&x);return num(e,x);}
V DeleteRenderbuffer(E e,V i){ARGS;U x=N(0);PROC(void(*)(I,U*),DeleteRenderbuffers)(1,&x);return nullptr;}
V CreateTexture(E e,V i){ARGS;U x=0;PROC(void(*)(I,U*),GenTextures)(1,&x);return num(e,x);}
V DeleteTexture(E e,V i){ARGS;U x=N(0);PROC(void(*)(I,U*),DeleteTextures)(1,&x);return nullptr;}
V GetShaderParameter(E e,V i){ARGS;I x=0;PROC(void(*)(U,U,I*),GetShaderiv)(N(0),N(1),&x);return num(e,x);}
V GetShaderInfoLog(E e,V i){ARGS;char s[50000]={};PROC(void(*)(U,I,I*,char*),GetShaderInfoLog)(N(0),sizeof(s),nullptr,s);return str(e,s);}
V GetProgramParameter(E e,V i){ARGS;I x=0;PROC(void(*)(U,U,I*),GetProgramiv)(N(0),N(1),&x);return num(e,x);}
V GetProgramInfoLog(E e,V i){ARGS;char s[50000]={};PROC(void(*)(U,I,I*,char*),GetProgramInfoLog)(N(0),sizeof(s),nullptr,s);return str(e,s);}
V GetActiveAttrib(E e,V i){ARGS;char s[4096]={};I l=0;U k=0;PROC(void(*)(U,U,I,I*,I*,U*,char*),GetActiveAttrib)(N(0),N(1),sizeof(s),nullptr,&l,&k,s);V ob;napi_create_object(e,&ob);napi_set_named_property(e,ob,"name",str(e,s));napi_set_named_property(e,ob,"size",num(e,l));napi_set_named_property(e,ob,"type",num(e,k));return ob;}
V GetActiveUniform(E e,V i){ARGS;char s[4096]={};I l=0;U k=0;PROC(void(*)(U,U,I,I*,I*,U*,char*),GetActiveUniform)(N(0),N(1),sizeof(s),nullptr,&l,&k,s);V ob;napi_create_object(e,&ob);napi_set_named_property(e,ob,"name",str(e,s));napi_set_named_property(e,ob,"size",num(e,l));napi_set_named_property(e,ob,"type",num(e,k));return ob;}
V CreateProgram(E e,V i){ARGS;return num(e,PROC(U(*)(),CreateProgram)());}
V CreateShader(E e,V i){ARGS;return num(e,PROC(U(*)(U),CreateShader)(N(0)));}
V CompileShader(E e,V i){ARGS;PROC(void(*)(U),CompileShader)(N(0));return nullptr;}
V AttachShader(E e,V i){ARGS;PROC(void(*)(U,U),AttachShader)(N(0),N(1));return nullptr;}
V BindAttribLocation(E e,V i){ARGS;PROC(void(*)(U,U,S),BindAttribLocation)(N(0),N(1),txt(e,a[2]).c_str());return nullptr;}
V LinkProgram(E e,V i){ARGS;PROC(void(*)(U),LinkProgram)(N(0));return nullptr;}
V UseProgram(E e,V i){ARGS;PROC(void(*)(U),UseProgram)(N(0));return nullptr;}
V DeleteProgram(E e,V i){ARGS;PROC(void(*)(U),DeleteProgram)(N(0));return nullptr;}
V DeleteShader(E e,V i){ARGS;PROC(void(*)(U),DeleteShader)(N(0));return nullptr;}
V GetAttribLocation(E e,V i){ARGS;return num(e,PROC(I(*)(U,S),GetAttribLocation)(N(0),txt(e,a[1]).c_str()));}
V GetUniformLocation(E e,V i){ARGS;return num(e,PROC(I(*)(U,S),GetUniformLocation)(N(0),txt(e,a[1]).c_str()));}
V Enable(E e,V i){ARGS;PROC(void(*)(U),Enable)(N(0));return nullptr;}
V Disable(E e,V i){ARGS;PROC(void(*)(U),Disable)(N(0));return nullptr;}
V BlendEquation(E e,V i){ARGS;PROC(void(*)(U),BlendEquation)(N(0));return nullptr;}
V BlendEquationSeparate(E e,V i){ARGS;PROC(void(*)(U,U),BlendEquationSeparate)(N(0),N(1));return nullptr;}
V BlendFunc(E e,V i){ARGS;PROC(void(*)(U,U),BlendFunc)(N(0),N(1));return nullptr;}
V BlendFuncSeparate(E e,V i){ARGS;PROC(void(*)(U,U,U,U),BlendFuncSeparate)(N(0),N(1),N(2),N(3));return nullptr;}
V BlendColor(E e,V i){ARGS;PROC(void(*)(F,F,F,F),BlendColor)(N(0),N(1),N(2),N(3));return nullptr;}
V CullFace(E e,V i){ARGS;PROC(void(*)(U),CullFace)(N(0));return nullptr;}
V FrontFace(E e,V i){ARGS;PROC(void(*)(U),FrontFace)(N(0));return nullptr;}
V Scissor(E e,V i){ARGS;PROC(void(*)(I,I,I,I),Scissor)(N(0),N(1),N(2),N(3));return nullptr;}
V Viewport(E e,V i){ARGS;PROC(void(*)(I,I,I,I),Viewport)(N(0),N(1),N(2),N(3));return nullptr;}
V DepthFunc(E e,V i){ARGS;PROC(void(*)(U),DepthFunc)(N(0));return nullptr;}
V DepthMask(E e,V i){ARGS;PROC(void(*)(B),DepthMask)(N(0));return nullptr;}
V ColorMask(E e,V i){ARGS;PROC(void(*)(B,B,B,B),ColorMask)(N(0),N(1),N(2),N(3));return nullptr;}
V ClearColor(E e,V i){ARGS;PROC(void(*)(F,F,F,F),ClearColor)(N(0),N(1),N(2),N(3));return nullptr;}
V ClearDepthf(E e,V i){ARGS;PROC(void(*)(F),ClearDepthf)(N(0));return nullptr;}
V ClearStencil(E e,V i){ARGS;PROC(void(*)(I),ClearStencil)(N(0));return nullptr;}
V Clear(E e,V i){ARGS;PROC(void(*)(U),Clear)(N(0));return nullptr;}
V StencilFunc(E e,V i){ARGS;PROC(void(*)(U,I,U),StencilFunc)(N(0),N(1),N(2));return nullptr;}
V StencilMask(E e,V i){ARGS;PROC(void(*)(U),StencilMask)(N(0));return nullptr;}
V StencilOp(E e,V i){ARGS;PROC(void(*)(U,U,U),StencilOp)(N(0),N(1),N(2));return nullptr;}
V PolygonOffset(E e,V i){ARGS;PROC(void(*)(F,F),PolygonOffset)(N(0),N(1));return nullptr;}
V LineWidth(E e,V i){ARGS;PROC(void(*)(F),LineWidth)(N(0));return nullptr;}
V BindBuffer(E e,V i){ARGS;PROC(void(*)(U,U),BindBuffer)(N(0),N(1));return nullptr;}
V BufferData(E e,V i){ARGS;PROC(void(*)(U,Z,V,U),BufferData)(N(0),N(1),data(e,a[2]),N(3));return nullptr;}
V BufferSubData(E e,V i){ARGS;PROC(void(*)(U,Z,Z,V),BufferSubData)(N(0),N(1),N(2),data(e,a[3]));return nullptr;}
V BindVertexArray(E e,V i){ARGS;PROC(void(*)(U),BindVertexArray)(N(0));return nullptr;}
V EnableVertexAttribArray(E e,V i){ARGS;PROC(void(*)(U),EnableVertexAttribArray)(N(0));return nullptr;}
V DisableVertexAttribArray(E e,V i){ARGS;PROC(void(*)(U),DisableVertexAttribArray)(N(0));return nullptr;}
V VertexAttribPointer(E e,V i){ARGS;PROC(void(*)(U,I,U,B,I,Z),VertexAttribPointer)(N(0),N(1),N(2),N(3),N(4),N(5));return nullptr;}
V VertexAttribIPointer(E e,V i){ARGS;PROC(void(*)(U,I,U,I,Z),VertexAttribIPointer)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V VertexAttribDivisor(E e,V i){ARGS;PROC(void(*)(U,U),VertexAttribDivisor)(N(0),N(1));return nullptr;}
V DrawArrays(E e,V i){ARGS;PROC(void(*)(U,I,I),DrawArrays)(N(0),N(1),N(2));return nullptr;}
V DrawArraysInstanced(E e,V i){ARGS;PROC(void(*)(U,I,I,I),DrawArraysInstanced)(N(0),N(1),N(2),N(3));return nullptr;}
V DrawElements(E e,V i){ARGS;PROC(void(*)(U,I,U,Z),DrawElements)(N(0),N(1),N(2),N(3));return nullptr;}
V DrawElementsInstanced(E e,V i){ARGS;PROC(void(*)(U,I,U,Z,I),DrawElementsInstanced)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V DrawBuffers(E e,V i){ARGS;PROC(void(*)(I,V),DrawBuffers)(N(0),data(e,a[1]));return nullptr;}
V ReadBuffer(E e,V i){ARGS;PROC(void(*)(U),ReadBuffer)(N(0));return nullptr;}
V BindFramebuffer(E e,V i){ARGS;PROC(void(*)(U,U),BindFramebuffer)(N(0),N(1));return nullptr;}
V BindRenderbuffer(E e,V i){ARGS;PROC(void(*)(U,U),BindRenderbuffer)(N(0),N(1));return nullptr;}
V FramebufferTexture2D(E e,V i){ARGS;PROC(void(*)(U,U,U,U,I),FramebufferTexture2D)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V FramebufferTextureLayer(E e,V i){ARGS;PROC(void(*)(U,U,U,I,I),FramebufferTextureLayer)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V FramebufferRenderbuffer(E e,V i){ARGS;PROC(void(*)(U,U,U,U),FramebufferRenderbuffer)(N(0),N(1),N(2),N(3));return nullptr;}
V RenderbufferStorage(E e,V i){ARGS;PROC(void(*)(U,U,I,I),RenderbufferStorage)(N(0),N(1),N(2),N(3));return nullptr;}
V RenderbufferStorageMultisample(E e,V i){ARGS;PROC(void(*)(U,I,U,I,I),RenderbufferStorageMultisample)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V BlitFramebuffer(E e,V i){ARGS;PROC(void(*)(I,I,I,I,I,I,I,I,U,U),BlitFramebuffer)(N(0),N(1),N(2),N(3),N(4),N(5),N(6),N(7),N(8),N(9));return nullptr;}
V ActiveTexture(E e,V i){ARGS;PROC(void(*)(U),ActiveTexture)(N(0));return nullptr;}
V BindTexture(E e,V i){ARGS;PROC(void(*)(U,U),BindTexture)(N(0),N(1));return nullptr;}
V PixelStorei(E e,V i){ARGS;PROC(void(*)(U,I),PixelStorei)(N(0),N(1));return nullptr;}
V TexParameteri(E e,V i){ARGS;PROC(void(*)(U,U,I),TexParameteri)(N(0),N(1),N(2));return nullptr;}
V TexParameterf(E e,V i){ARGS;PROC(void(*)(U,U,F),TexParameterf)(N(0),N(1),N(2));return nullptr;}
V TexStorage2D(E e,V i){ARGS;PROC(void(*)(U,I,U,I,I),TexStorage2D)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V TexStorage3D(E e,V i){ARGS;PROC(void(*)(U,I,U,I,I,I),TexStorage3D)(N(0),N(1),N(2),N(3),N(4),N(5));return nullptr;}
V TexImage2D(E e,V i){ARGS;PROC(void(*)(U,I,I,I,I,I,U,U,V),TexImage2D)(N(0),N(1),N(2),N(3),N(4),N(5),N(6),N(7),data(e,a[8]));return nullptr;}
V TexImage3D(E e,V i){ARGS;PROC(void(*)(U,I,I,I,I,I,I,U,U,V),TexImage3D)(N(0),N(1),N(2),N(3),N(4),N(5),N(6),N(7),N(8),data(e,a[9]));return nullptr;}
V TexSubImage2D(E e,V i){ARGS;PROC(void(*)(U,I,I,I,I,I,U,U,V),TexSubImage2D)(N(0),N(1),N(2),N(3),N(4),N(5),N(6),N(7),data(e,a[8]));return nullptr;}
V TexSubImage3D(E e,V i){ARGS;PROC(void(*)(U,I,I,I,I,I,I,I,U,U,V),TexSubImage3D)(N(0),N(1),N(2),N(3),N(4),N(5),N(6),N(7),N(8),N(9),data(e,a[10]));return nullptr;}
V GenerateMipmap(E e,V i){ARGS;PROC(void(*)(U),GenerateMipmap)(N(0));return nullptr;}
V ReadPixels(E e,V i){ARGS;PROC(void(*)(I,I,I,I,U,U,V),ReadPixels)(N(0),N(1),N(2),N(3),N(4),N(5),data(e,a[6]));return nullptr;}
V GetError(E e,V i){ARGS;return num(e,PROC(U(*)(),GetError)());}
V Finish(E e,V i){ARGS;PROC(void(*)(),Finish)();return nullptr;}
V CheckFramebufferStatus(E e,V i){ARGS;return num(e,PROC(U(*)(U),CheckFramebufferStatus)(N(0)));}
V Uniform1f(E e,V i){ARGS;PROC(void(*)(I,F),Uniform1f)(N(0),N(1));return nullptr;}
V Uniform1fv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform1fv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform1i(E e,V i){ARGS;PROC(void(*)(I,I),Uniform1i)(N(0),N(1));return nullptr;}
V Uniform1iv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform1iv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform1ui(E e,V i){ARGS;PROC(void(*)(I,I),Uniform1ui)(N(0),N(1));return nullptr;}
V Uniform1uiv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform1uiv)(N(0),N(1),data(e,a[2]));return nullptr;}
V VertexAttrib1fv(E e,V i){ARGS;PROC(void(*)(U,V),VertexAttrib1fv)(N(0),data(e,a[1]));return nullptr;}
V Uniform2f(E e,V i){ARGS;PROC(void(*)(I,F,F),Uniform2f)(N(0),N(1),N(2));return nullptr;}
V Uniform2fv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform2fv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform2i(E e,V i){ARGS;PROC(void(*)(I,I,I),Uniform2i)(N(0),N(1),N(2));return nullptr;}
V Uniform2iv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform2iv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform2ui(E e,V i){ARGS;PROC(void(*)(I,I,I),Uniform2ui)(N(0),N(1),N(2));return nullptr;}
V Uniform2uiv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform2uiv)(N(0),N(1),data(e,a[2]));return nullptr;}
V VertexAttrib2fv(E e,V i){ARGS;PROC(void(*)(U,V),VertexAttrib2fv)(N(0),data(e,a[1]));return nullptr;}
V UniformMatrix2fv(E e,V i){ARGS;PROC(void(*)(I,I,B,V),UniformMatrix2fv)(N(0),N(1),N(2),data(e,a[3]));return nullptr;}
V Uniform3f(E e,V i){ARGS;PROC(void(*)(I,F,F,F),Uniform3f)(N(0),N(1),N(2),N(3));return nullptr;}
V Uniform3fv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform3fv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform3i(E e,V i){ARGS;PROC(void(*)(I,I,I,I),Uniform3i)(N(0),N(1),N(2),N(3));return nullptr;}
V Uniform3iv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform3iv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform3ui(E e,V i){ARGS;PROC(void(*)(I,I,I,I),Uniform3ui)(N(0),N(1),N(2),N(3));return nullptr;}
V Uniform3uiv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform3uiv)(N(0),N(1),data(e,a[2]));return nullptr;}
V VertexAttrib3fv(E e,V i){ARGS;PROC(void(*)(U,V),VertexAttrib3fv)(N(0),data(e,a[1]));return nullptr;}
V UniformMatrix3fv(E e,V i){ARGS;PROC(void(*)(I,I,B,V),UniformMatrix3fv)(N(0),N(1),N(2),data(e,a[3]));return nullptr;}
V Uniform4f(E e,V i){ARGS;PROC(void(*)(I,F,F,F,F),Uniform4f)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V Uniform4fv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform4fv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform4i(E e,V i){ARGS;PROC(void(*)(I,I,I,I,I),Uniform4i)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V Uniform4iv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform4iv)(N(0),N(1),data(e,a[2]));return nullptr;}
V Uniform4ui(E e,V i){ARGS;PROC(void(*)(I,I,I,I,I),Uniform4ui)(N(0),N(1),N(2),N(3),N(4));return nullptr;}
V Uniform4uiv(E e,V i){ARGS;PROC(void(*)(I,I,V),Uniform4uiv)(N(0),N(1),data(e,a[2]));return nullptr;}
V VertexAttrib4fv(E e,V i){ARGS;PROC(void(*)(U,V),VertexAttrib4fv)(N(0),data(e,a[1]));return nullptr;}
V UniformMatrix4fv(E e,V i){ARGS;PROC(void(*)(I,I,B,V),UniformMatrix4fv)(N(0),N(1),N(2),data(e,a[3]));return nullptr;}
extern "C" V napi_register_module_v1(E e,V o){V f;
napi_create_function(e,"init",-1,Init,nullptr,&f);napi_set_named_property(e,o,"init",f);
napi_create_function(e,"shaderSource",-1,ShaderSource,nullptr,&f);napi_set_named_property(e,o,"shaderSource",f);
napi_create_function(e,"getParameter",-1,GetParameter,nullptr,&f);napi_set_named_property(e,o,"getParameter",f);
napi_create_function(e,"createBuffer",-1,CreateBuffer,nullptr,&f);napi_set_named_property(e,o,"createBuffer",f);
napi_create_function(e,"deleteBuffer",-1,DeleteBuffer,nullptr,&f);napi_set_named_property(e,o,"deleteBuffer",f);
napi_create_function(e,"createVertexArray",-1,CreateVertexArray,nullptr,&f);napi_set_named_property(e,o,"createVertexArray",f);
napi_create_function(e,"deleteVertexArray",-1,DeleteVertexArray,nullptr,&f);napi_set_named_property(e,o,"deleteVertexArray",f);
napi_create_function(e,"createFramebuffer",-1,CreateFramebuffer,nullptr,&f);napi_set_named_property(e,o,"createFramebuffer",f);
napi_create_function(e,"deleteFramebuffer",-1,DeleteFramebuffer,nullptr,&f);napi_set_named_property(e,o,"deleteFramebuffer",f);
napi_create_function(e,"createRenderbuffer",-1,CreateRenderbuffer,nullptr,&f);napi_set_named_property(e,o,"createRenderbuffer",f);
napi_create_function(e,"deleteRenderbuffer",-1,DeleteRenderbuffer,nullptr,&f);napi_set_named_property(e,o,"deleteRenderbuffer",f);
napi_create_function(e,"createTexture",-1,CreateTexture,nullptr,&f);napi_set_named_property(e,o,"createTexture",f);
napi_create_function(e,"deleteTexture",-1,DeleteTexture,nullptr,&f);napi_set_named_property(e,o,"deleteTexture",f);
napi_create_function(e,"getShaderParameter",-1,GetShaderParameter,nullptr,&f);napi_set_named_property(e,o,"getShaderParameter",f);
napi_create_function(e,"getShaderInfoLog",-1,GetShaderInfoLog,nullptr,&f);napi_set_named_property(e,o,"getShaderInfoLog",f);
napi_create_function(e,"getProgramParameter",-1,GetProgramParameter,nullptr,&f);napi_set_named_property(e,o,"getProgramParameter",f);
napi_create_function(e,"getProgramInfoLog",-1,GetProgramInfoLog,nullptr,&f);napi_set_named_property(e,o,"getProgramInfoLog",f);
napi_create_function(e,"getActiveAttrib",-1,GetActiveAttrib,nullptr,&f);napi_set_named_property(e,o,"getActiveAttrib",f);
napi_create_function(e,"getActiveUniform",-1,GetActiveUniform,nullptr,&f);napi_set_named_property(e,o,"getActiveUniform",f);
napi_create_function(e,"createProgram",-1,CreateProgram,nullptr,&f);napi_set_named_property(e,o,"createProgram",f);
napi_create_function(e,"createShader",-1,CreateShader,nullptr,&f);napi_set_named_property(e,o,"createShader",f);
napi_create_function(e,"compileShader",-1,CompileShader,nullptr,&f);napi_set_named_property(e,o,"compileShader",f);
napi_create_function(e,"attachShader",-1,AttachShader,nullptr,&f);napi_set_named_property(e,o,"attachShader",f);
napi_create_function(e,"bindAttribLocation",-1,BindAttribLocation,nullptr,&f);napi_set_named_property(e,o,"bindAttribLocation",f);
napi_create_function(e,"linkProgram",-1,LinkProgram,nullptr,&f);napi_set_named_property(e,o,"linkProgram",f);
napi_create_function(e,"useProgram",-1,UseProgram,nullptr,&f);napi_set_named_property(e,o,"useProgram",f);
napi_create_function(e,"deleteProgram",-1,DeleteProgram,nullptr,&f);napi_set_named_property(e,o,"deleteProgram",f);
napi_create_function(e,"deleteShader",-1,DeleteShader,nullptr,&f);napi_set_named_property(e,o,"deleteShader",f);
napi_create_function(e,"getAttribLocation",-1,GetAttribLocation,nullptr,&f);napi_set_named_property(e,o,"getAttribLocation",f);
napi_create_function(e,"getUniformLocation",-1,GetUniformLocation,nullptr,&f);napi_set_named_property(e,o,"getUniformLocation",f);
napi_create_function(e,"enable",-1,Enable,nullptr,&f);napi_set_named_property(e,o,"enable",f);
napi_create_function(e,"disable",-1,Disable,nullptr,&f);napi_set_named_property(e,o,"disable",f);
napi_create_function(e,"blendEquation",-1,BlendEquation,nullptr,&f);napi_set_named_property(e,o,"blendEquation",f);
napi_create_function(e,"blendEquationSeparate",-1,BlendEquationSeparate,nullptr,&f);napi_set_named_property(e,o,"blendEquationSeparate",f);
napi_create_function(e,"blendFunc",-1,BlendFunc,nullptr,&f);napi_set_named_property(e,o,"blendFunc",f);
napi_create_function(e,"blendFuncSeparate",-1,BlendFuncSeparate,nullptr,&f);napi_set_named_property(e,o,"blendFuncSeparate",f);
napi_create_function(e,"blendColor",-1,BlendColor,nullptr,&f);napi_set_named_property(e,o,"blendColor",f);
napi_create_function(e,"cullFace",-1,CullFace,nullptr,&f);napi_set_named_property(e,o,"cullFace",f);
napi_create_function(e,"frontFace",-1,FrontFace,nullptr,&f);napi_set_named_property(e,o,"frontFace",f);
napi_create_function(e,"scissor",-1,Scissor,nullptr,&f);napi_set_named_property(e,o,"scissor",f);
napi_create_function(e,"viewport",-1,Viewport,nullptr,&f);napi_set_named_property(e,o,"viewport",f);
napi_create_function(e,"depthFunc",-1,DepthFunc,nullptr,&f);napi_set_named_property(e,o,"depthFunc",f);
napi_create_function(e,"depthMask",-1,DepthMask,nullptr,&f);napi_set_named_property(e,o,"depthMask",f);
napi_create_function(e,"colorMask",-1,ColorMask,nullptr,&f);napi_set_named_property(e,o,"colorMask",f);
napi_create_function(e,"clearColor",-1,ClearColor,nullptr,&f);napi_set_named_property(e,o,"clearColor",f);
napi_create_function(e,"clearDepthf",-1,ClearDepthf,nullptr,&f);napi_set_named_property(e,o,"clearDepthf",f);
napi_create_function(e,"clearStencil",-1,ClearStencil,nullptr,&f);napi_set_named_property(e,o,"clearStencil",f);
napi_create_function(e,"clear",-1,Clear,nullptr,&f);napi_set_named_property(e,o,"clear",f);
napi_create_function(e,"stencilFunc",-1,StencilFunc,nullptr,&f);napi_set_named_property(e,o,"stencilFunc",f);
napi_create_function(e,"stencilMask",-1,StencilMask,nullptr,&f);napi_set_named_property(e,o,"stencilMask",f);
napi_create_function(e,"stencilOp",-1,StencilOp,nullptr,&f);napi_set_named_property(e,o,"stencilOp",f);
napi_create_function(e,"polygonOffset",-1,PolygonOffset,nullptr,&f);napi_set_named_property(e,o,"polygonOffset",f);
napi_create_function(e,"lineWidth",-1,LineWidth,nullptr,&f);napi_set_named_property(e,o,"lineWidth",f);
napi_create_function(e,"bindBuffer",-1,BindBuffer,nullptr,&f);napi_set_named_property(e,o,"bindBuffer",f);
napi_create_function(e,"bufferData",-1,BufferData,nullptr,&f);napi_set_named_property(e,o,"bufferData",f);
napi_create_function(e,"bufferSubData",-1,BufferSubData,nullptr,&f);napi_set_named_property(e,o,"bufferSubData",f);
napi_create_function(e,"bindVertexArray",-1,BindVertexArray,nullptr,&f);napi_set_named_property(e,o,"bindVertexArray",f);
napi_create_function(e,"enableVertexAttribArray",-1,EnableVertexAttribArray,nullptr,&f);napi_set_named_property(e,o,"enableVertexAttribArray",f);
napi_create_function(e,"disableVertexAttribArray",-1,DisableVertexAttribArray,nullptr,&f);napi_set_named_property(e,o,"disableVertexAttribArray",f);
napi_create_function(e,"vertexAttribPointer",-1,VertexAttribPointer,nullptr,&f);napi_set_named_property(e,o,"vertexAttribPointer",f);
napi_create_function(e,"vertexAttribIPointer",-1,VertexAttribIPointer,nullptr,&f);napi_set_named_property(e,o,"vertexAttribIPointer",f);
napi_create_function(e,"vertexAttribDivisor",-1,VertexAttribDivisor,nullptr,&f);napi_set_named_property(e,o,"vertexAttribDivisor",f);
napi_create_function(e,"drawArrays",-1,DrawArrays,nullptr,&f);napi_set_named_property(e,o,"drawArrays",f);
napi_create_function(e,"drawArraysInstanced",-1,DrawArraysInstanced,nullptr,&f);napi_set_named_property(e,o,"drawArraysInstanced",f);
napi_create_function(e,"drawElements",-1,DrawElements,nullptr,&f);napi_set_named_property(e,o,"drawElements",f);
napi_create_function(e,"drawElementsInstanced",-1,DrawElementsInstanced,nullptr,&f);napi_set_named_property(e,o,"drawElementsInstanced",f);
napi_create_function(e,"drawBuffers",-1,DrawBuffers,nullptr,&f);napi_set_named_property(e,o,"drawBuffers",f);
napi_create_function(e,"readBuffer",-1,ReadBuffer,nullptr,&f);napi_set_named_property(e,o,"readBuffer",f);
napi_create_function(e,"bindFramebuffer",-1,BindFramebuffer,nullptr,&f);napi_set_named_property(e,o,"bindFramebuffer",f);
napi_create_function(e,"bindRenderbuffer",-1,BindRenderbuffer,nullptr,&f);napi_set_named_property(e,o,"bindRenderbuffer",f);
napi_create_function(e,"framebufferTexture2D",-1,FramebufferTexture2D,nullptr,&f);napi_set_named_property(e,o,"framebufferTexture2D",f);
napi_create_function(e,"framebufferTextureLayer",-1,FramebufferTextureLayer,nullptr,&f);napi_set_named_property(e,o,"framebufferTextureLayer",f);
napi_create_function(e,"framebufferRenderbuffer",-1,FramebufferRenderbuffer,nullptr,&f);napi_set_named_property(e,o,"framebufferRenderbuffer",f);
napi_create_function(e,"renderbufferStorage",-1,RenderbufferStorage,nullptr,&f);napi_set_named_property(e,o,"renderbufferStorage",f);
napi_create_function(e,"renderbufferStorageMultisample",-1,RenderbufferStorageMultisample,nullptr,&f);napi_set_named_property(e,o,"renderbufferStorageMultisample",f);
napi_create_function(e,"blitFramebuffer",-1,BlitFramebuffer,nullptr,&f);napi_set_named_property(e,o,"blitFramebuffer",f);
napi_create_function(e,"activeTexture",-1,ActiveTexture,nullptr,&f);napi_set_named_property(e,o,"activeTexture",f);
napi_create_function(e,"bindTexture",-1,BindTexture,nullptr,&f);napi_set_named_property(e,o,"bindTexture",f);
napi_create_function(e,"pixelStorei",-1,PixelStorei,nullptr,&f);napi_set_named_property(e,o,"pixelStorei",f);
napi_create_function(e,"texParameteri",-1,TexParameteri,nullptr,&f);napi_set_named_property(e,o,"texParameteri",f);
napi_create_function(e,"texParameterf",-1,TexParameterf,nullptr,&f);napi_set_named_property(e,o,"texParameterf",f);
napi_create_function(e,"texStorage2D",-1,TexStorage2D,nullptr,&f);napi_set_named_property(e,o,"texStorage2D",f);
napi_create_function(e,"texStorage3D",-1,TexStorage3D,nullptr,&f);napi_set_named_property(e,o,"texStorage3D",f);
napi_create_function(e,"texImage2D",-1,TexImage2D,nullptr,&f);napi_set_named_property(e,o,"texImage2D",f);
napi_create_function(e,"texImage3D",-1,TexImage3D,nullptr,&f);napi_set_named_property(e,o,"texImage3D",f);
napi_create_function(e,"texSubImage2D",-1,TexSubImage2D,nullptr,&f);napi_set_named_property(e,o,"texSubImage2D",f);
napi_create_function(e,"texSubImage3D",-1,TexSubImage3D,nullptr,&f);napi_set_named_property(e,o,"texSubImage3D",f);
napi_create_function(e,"generateMipmap",-1,GenerateMipmap,nullptr,&f);napi_set_named_property(e,o,"generateMipmap",f);
napi_create_function(e,"readPixels",-1,ReadPixels,nullptr,&f);napi_set_named_property(e,o,"readPixels",f);
napi_create_function(e,"getError",-1,GetError,nullptr,&f);napi_set_named_property(e,o,"getError",f);
napi_create_function(e,"finish",-1,Finish,nullptr,&f);napi_set_named_property(e,o,"finish",f);
napi_create_function(e,"checkFramebufferStatus",-1,CheckFramebufferStatus,nullptr,&f);napi_set_named_property(e,o,"checkFramebufferStatus",f);
napi_create_function(e,"uniform1f",-1,Uniform1f,nullptr,&f);napi_set_named_property(e,o,"uniform1f",f);
napi_create_function(e,"uniform1fv",-1,Uniform1fv,nullptr,&f);napi_set_named_property(e,o,"uniform1fv",f);
napi_create_function(e,"uniform1i",-1,Uniform1i,nullptr,&f);napi_set_named_property(e,o,"uniform1i",f);
napi_create_function(e,"uniform1iv",-1,Uniform1iv,nullptr,&f);napi_set_named_property(e,o,"uniform1iv",f);
napi_create_function(e,"uniform1ui",-1,Uniform1ui,nullptr,&f);napi_set_named_property(e,o,"uniform1ui",f);
napi_create_function(e,"uniform1uiv",-1,Uniform1uiv,nullptr,&f);napi_set_named_property(e,o,"uniform1uiv",f);
napi_create_function(e,"vertexAttrib1fv",-1,VertexAttrib1fv,nullptr,&f);napi_set_named_property(e,o,"vertexAttrib1fv",f);
napi_create_function(e,"uniform2f",-1,Uniform2f,nullptr,&f);napi_set_named_property(e,o,"uniform2f",f);
napi_create_function(e,"uniform2fv",-1,Uniform2fv,nullptr,&f);napi_set_named_property(e,o,"uniform2fv",f);
napi_create_function(e,"uniform2i",-1,Uniform2i,nullptr,&f);napi_set_named_property(e,o,"uniform2i",f);
napi_create_function(e,"uniform2iv",-1,Uniform2iv,nullptr,&f);napi_set_named_property(e,o,"uniform2iv",f);
napi_create_function(e,"uniform2ui",-1,Uniform2ui,nullptr,&f);napi_set_named_property(e,o,"uniform2ui",f);
napi_create_function(e,"uniform2uiv",-1,Uniform2uiv,nullptr,&f);napi_set_named_property(e,o,"uniform2uiv",f);
napi_create_function(e,"vertexAttrib2fv",-1,VertexAttrib2fv,nullptr,&f);napi_set_named_property(e,o,"vertexAttrib2fv",f);
napi_create_function(e,"uniformMatrix2fv",-1,UniformMatrix2fv,nullptr,&f);napi_set_named_property(e,o,"uniformMatrix2fv",f);
napi_create_function(e,"uniform3f",-1,Uniform3f,nullptr,&f);napi_set_named_property(e,o,"uniform3f",f);
napi_create_function(e,"uniform3fv",-1,Uniform3fv,nullptr,&f);napi_set_named_property(e,o,"uniform3fv",f);
napi_create_function(e,"uniform3i",-1,Uniform3i,nullptr,&f);napi_set_named_property(e,o,"uniform3i",f);
napi_create_function(e,"uniform3iv",-1,Uniform3iv,nullptr,&f);napi_set_named_property(e,o,"uniform3iv",f);
napi_create_function(e,"uniform3ui",-1,Uniform3ui,nullptr,&f);napi_set_named_property(e,o,"uniform3ui",f);
napi_create_function(e,"uniform3uiv",-1,Uniform3uiv,nullptr,&f);napi_set_named_property(e,o,"uniform3uiv",f);
napi_create_function(e,"vertexAttrib3fv",-1,VertexAttrib3fv,nullptr,&f);napi_set_named_property(e,o,"vertexAttrib3fv",f);
napi_create_function(e,"uniformMatrix3fv",-1,UniformMatrix3fv,nullptr,&f);napi_set_named_property(e,o,"uniformMatrix3fv",f);
napi_create_function(e,"uniform4f",-1,Uniform4f,nullptr,&f);napi_set_named_property(e,o,"uniform4f",f);
napi_create_function(e,"uniform4fv",-1,Uniform4fv,nullptr,&f);napi_set_named_property(e,o,"uniform4fv",f);
napi_create_function(e,"uniform4i",-1,Uniform4i,nullptr,&f);napi_set_named_property(e,o,"uniform4i",f);
napi_create_function(e,"uniform4iv",-1,Uniform4iv,nullptr,&f);napi_set_named_property(e,o,"uniform4iv",f);
napi_create_function(e,"uniform4ui",-1,Uniform4ui,nullptr,&f);napi_set_named_property(e,o,"uniform4ui",f);
napi_create_function(e,"uniform4uiv",-1,Uniform4uiv,nullptr,&f);napi_set_named_property(e,o,"uniform4uiv",f);
napi_create_function(e,"vertexAttrib4fv",-1,VertexAttrib4fv,nullptr,&f);napi_set_named_property(e,o,"vertexAttrib4fv",f);
napi_create_function(e,"uniformMatrix4fv",-1,UniformMatrix4fv,nullptr,&f);napi_set_named_property(e,o,"uniformMatrix4fv",f);
return o;}
