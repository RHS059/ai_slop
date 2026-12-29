// One ray-traced occlusion tile per locked camera. The largest tile is the desk insert.
// Only fixed scenery receives this light map. Cast, glass and video surfaces bypass it.
export async function lightmap(T,atlas){
 const value=atlas||await new T.TextureLoader().loadAsync(new URL('./occlusion.webp',import.meta.url).href)
 value.flipY=false
 value.generateMipmaps=false
 value.minFilter=T.LinearFilter
 value.needsUpdate=true
 const tile={value:new T.Vector4()}
 const bake=(m,amount=1)=>{
   const mat=m.clone()
   mat.userData.stationBake=true
   mat.uniforms={...m.uniforms,shade:{value},tile}
   mat.vertexShader='varying vec3 ndc;\n'+m.vertexShader.replace(/}\s*$/, 'ndc=gl_Position.xyw;}')
   mat.fragmentShader=`uniform vec4 tile;
    uniform sampler2D shade;
    varying vec3 ndc;
    float occlusion(){
     vec2 p=clamp(.5+vec2(.5,-.5)*ndc.xy/ndc.z,.0,1.);
     return texture2D(shade,tile.xy+clamp(p*tile.zw,vec2(.51/1944.,.51/3840.),tile.zw-vec2(.51/1944.,.51/3840.))).r;
    }\n`+m.fragmentShader.replace(/}\s*$/,`
      float ao=occlusion();
      gl_FragColor.rgb*=1.-vec3(.94,.91,.82)*ao*${amount.toFixed(3)};
    }`)
   return mat
 }
 function select(i){
   const desk=i===53
   tile.value.set(((desk?0:i%9)*216)/1944,((desk?7:Math.floor(i/9))*384)/3840,
     (desk?648:216)/1944,(desk?1152:384)/3840)
 }
 return {bake,select}
}
