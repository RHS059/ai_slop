const native=require('./bridge.node');
const {createCanvas}=require('@napi-rs/canvas');
const c={};
for(const line of `
0 ZERO ONE
80a9 SAMPLES
8dc5 SAMPLER_CUBE_SHADOW
8dc4 SAMPLER_2D_ARRAY_SHADOW
0 NONE
0 POINTS LINES LINE_LOOP LINE_STRIP TRIANGLES
100 DEPTH_BUFFER_BIT
200 NEVER LESS EQUAL LEQUAL GREATER NOTEQUAL GEQUAL ALWAYS
300 SRC_COLOR ONE_MINUS_SRC_COLOR SRC_ALPHA ONE_MINUS_SRC_ALPHA DST_ALPHA ONE_MINUS_DST_ALPHA DST_COLOR ONE_MINUS_DST_COLOR SRC_ALPHA_SATURATE
400 STENCIL_BUFFER_BIT
404 FRONT BACK
408 FRONT_AND_BACK
900 CW CCW
b44 CULL_FACE
b71 DEPTH_TEST
b90 STENCIL_TEST
ba2 VIEWPORT
be2 BLEND
c10 SCISSOR_BOX SCISSOR_TEST
cf2 UNPACK_ROW_LENGTH UNPACK_SKIP_ROWS UNPACK_SKIP_PIXELS UNPACK_ALIGNMENT
d33 MAX_TEXTURE_SIZE
de1 TEXTURE_2D
1400 BYTE UNSIGNED_BYTE SHORT UNSIGNED_SHORT INT UNSIGNED_INT FLOAT
140b HALF_FLOAT
150a INVERT
1800 COLOR
1902 DEPTH_COMPONENT RED GREEN BLUE ALPHA RGB RGBA
1e00 KEEP
1f02 VERSION
2600 NEAREST LINEAR
2700 NEAREST_MIPMAP_NEAREST LINEAR_MIPMAP_NEAREST NEAREST_MIPMAP_LINEAR LINEAR_MIPMAP_LINEAR
2800 TEXTURE_MAG_FILTER TEXTURE_MIN_FILTER TEXTURE_WRAP_S TEXTURE_WRAP_T
2901 REPEAT
4000 COLOR_BUFFER_BIT
8001 CONSTANT_COLOR ONE_MINUS_CONSTANT_COLOR CONSTANT_ALPHA ONE_MINUS_CONSTANT_ALPHA
8006 FUNC_ADD MIN MAX
800a FUNC_SUBTRACT FUNC_REVERSE_SUBTRACT
8033 UNSIGNED_SHORT_4_4_4_4 UNSIGNED_SHORT_5_5_5_1
8037 POLYGON_OFFSET_FILL
8056 RGBA4 RGB5_A1 RGBA8
806d UNPACK_SKIP_IMAGES UNPACK_IMAGE_HEIGHT TEXTURE_3D
8072 TEXTURE_WRAP_R
809e SAMPLE_ALPHA_TO_COVERAGE
812f CLAMP_TO_EDGE
81a5 DEPTH_COMPONENT16 DEPTH_COMPONENT24
821a DEPTH_STENCIL_ATTACHMENT
8227 RG RG_INTEGER R8
822b RG8
822d R16F R32F RG16F RG32F R8I R8UI R16I R16UI R32I R32UI RG8I RG8UI RG16I RG16UI RG32I RG32UI
8370 MIRRORED_REPEAT
84c0 TEXTURE0
84f9 DEPTH_STENCIL UNSIGNED_INT_24_8
84fe TEXTURE_MAX_ANISOTROPY_EXT MAX_TEXTURE_MAX_ANISOTROPY_EXT
8513 TEXTURE_CUBE_MAP
8515 TEXTURE_CUBE_MAP_POSITIVE_X
851a TEXTURE_CUBE_MAP_NEGATIVE_Z
851c MAX_CUBE_MAP_TEXTURE_SIZE
8869 MAX_VERTEX_ATTRIBS
8872 MAX_TEXTURE_IMAGE_UNITS
8892 ARRAY_BUFFER ELEMENT_ARRAY_BUFFER
88f0 DEPTH24_STENCIL8
8814 RGBA32F
881a RGBA16F
884c TEXTURE_COMPARE_MODE TEXTURE_COMPARE_FUNC COMPARE_REF_TO_TEXTURE
88eb PIXEL_PACK_BUFFER
8a11 UNIFORM_BUFFER
8a2f MAX_UNIFORM_BUFFER_BINDINGS
8b30 FRAGMENT_SHADER VERTEX_SHADER
8b4c MAX_VERTEX_TEXTURE_IMAGE_UNITS MAX_COMBINED_TEXTURE_IMAGE_UNITS
8b62 SAMPLER_2D_SHADOW
8b5a FLOAT_MAT2 FLOAT_MAT3 FLOAT_MAT4
8b81 COMPILE_STATUS LINK_STATUS VALIDATE_STATUS
8b86 ACTIVE_UNIFORMS
8b89 ACTIVE_ATTRIBUTES
8b9a IMPLEMENTATION_COLOR_READ_TYPE IMPLEMENTATION_COLOR_READ_FORMAT
8c1a TEXTURE_2D_ARRAY
8c3a R11F_G11F_B10F UNSIGNED_INT_10F_11F_11F_REV
8c41 SRGB8
8c43 SRGB8_ALPHA8
8cac DEPTH_COMPONENT32F
8cad DEPTH32F_STENCIL8
8ca8 READ_FRAMEBUFFER DRAW_FRAMEBUFFER
8ce0 COLOR_ATTACHMENT0
8d00 DEPTH_ATTACHMENT
8d40 FRAMEBUFFER RENDERBUFFER
8d57 MAX_SAMPLES
8d94 RED_INTEGER
8d98 RGB_INTEGER RGBA_INTEGER
8df1 MEDIUM_FLOAT HIGH_FLOAT
8dfb MAX_VERTEX_UNIFORM_VECTORS MAX_VARYING_VECTORS MAX_FRAGMENT_UNIFORM_VECTORS
9240 UNPACK_FLIP_Y_WEBGL UNPACK_PREMULTIPLY_ALPHA_WEBGL
9243 UNPACK_COLORSPACE_CONVERSION_WEBGL BROWSER_DEFAULT_WEBGL
`.trim().split('\n')){let [hex,...names]=line.split(' ');let v=parseInt(hex,16);for(const k of names)c[k]=v++}
module.exports=function WGL(canvas,w,h){
const g=native;console.log(g.init(w,h));let flip=false;
let gl={...c,...g,canvas,drawingBufferWidth:w,drawingBufferHeight:h,
getContextAttributes:()=>({alpha:false,antialias:false,depth:true,stencil:false}),
isContextLost:()=>false,getShaderPrecisionFormat:()=>({precision:23,rangeMin:127,rangeMax:127}),
getExtension:x=>['EXT_color_buffer_float','EXT_color_buffer_half_float','OES_texture_float_linear'].includes(x)?{}:null,
getParameter:t=>t===c.VERSION?'WebGL 2.0':t===c.SCISSOR_BOX||t===c.VIEWPORT?[0,0,w,h]:t>=0x9240?0:g.getParameter(t),
pixelStorei(t,v){if(t===c.UNPACK_FLIP_Y_WEBGL)flip=!!v;else if(t<0x9240)g.pixelStorei(t,v)},
clearDepth:g.clearDepthf,
drawBuffers:a=>g.drawBuffers(a.length,new Uint32Array(a)),
bufferData(t,x,usage){g.bufferData(t,x.byteLength??x,typeof x==='number'?null:x,usage)},
bufferSubData(t,offset,x,start,len){if(start!=null)x=x.subarray(start,len==null?undefined:start+len);g.bufferSubData(t,offset,x.byteLength,x)},
};
for(const name of ['texImage2D','texSubImage2D']){
 gl[name]=function(...args){
 let img=args.at(-1);if(img&&!ArrayBuffer.isView(img)){
  const x=img.width,y=img.height;
  if(name==='texImage2D'&&args.length===6)args.splice(3,0,x,y,0);
  if(name==='texSubImage2D'&&args.length===7)args.splice(4,0,x,y);
  if(args[6]!==c.RGBA)throw Error('Image format '+args[6]);
  let src=img.getContext?img:null;
  if(!src||flip){src=createCanvas(x,y);let ctx=src.getContext('2d');if(flip){ctx.translate(0,y);ctx.scale(1,-1)}ctx.drawImage(img,0,0)}
  args[8]=src.getContext('2d').getImageData(0,0,x,y).data;
 }
 g[name](...args)
 }
}
for(let i=1;i<=4;i++){
for(const t of ['i','f','ui']){
 const k='uniform'+i+t+'v',A=t==='i'?Int32Array:t==='f'?Float32Array:Uint32Array;
 gl[k]=(l,a)=>g[k](l,a.length/i,a instanceof A?a:new A(a))
}
const k='uniformMatrix'+i+'fv',v='vertexAttrib'+i+'fv';
if(i>1)gl[k]=(l,t,a)=>g[k](l,a.length/(i*i),t,a instanceof Float32Array?a:new Float32Array(a));
gl[v]=(l,a)=>g[v](l,a instanceof Float32Array?a:new Float32Array(a));
}
gl.createFramebuffer=()=>({id:g.createFramebuffer()});gl.bindFramebuffer=(t,a)=>g.bindFramebuffer(t,a?.id||0);gl.deleteFramebuffer=x=>g.deleteFramebuffer(x?.id||0);
const missed=new Set();
return new Proxy(gl,{get(t,k){if(!(k in t)&&!missed.has(k)){console.error('Missing GL constant or method',k);missed.add(k)}
if(process.env.GL_DEBUG&&typeof t[k]==='function'&&k!=='getError'){const fun=t[k];return (...a)=>{let b=fun(...a);let err=g.getError();if(err)console.error('GL ERR',err,k,a.map(x=>typeof x==='object'?x?.length:x));return b}}
return t[k]}})
};
