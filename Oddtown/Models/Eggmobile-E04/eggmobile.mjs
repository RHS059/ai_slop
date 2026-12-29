// Call on the detached command skiff after attaching the V / meshes.
// Geometry is in metres in craft space, independent of both pilot rigs.
export function finishEggmobile(T,craft){
  for(const o of craft.children){
    if(!o.isMesh)continue
    if(o.name==='V / Windscreen'){
      o.material=new T.ShaderMaterial({
        transparent:true,depthWrite:false,side:T.FrontSide,
        vertexShader:`varying vec3 norm,eye;
          void main(){vec4 p=modelViewMatrix*vec4(position,1.0);
            norm=normalMatrix*normal; eye=-p.xyz;
            gl_Position=projectionMatrix*p;
          }`,
        fragmentShader:`varying vec3 norm,eye;
          void main(){
            vec3 n=normalize(norm),v=normalize(eye);
            float f=pow(1.-abs(dot(v,n)),2.4);
            float g=pow(max(0.,dot(n,normalize(v+vec3(-.9,.8,-.15)))),60.);
            float sky=smoothstep(-.4,.65,n.y);
            gl_FragColor=vec4(mix(vec3(.09,.39,.63),vec3(.33,.79,.95),sky)+vec3(.47,.32,.21)*g+f*.28,clamp(.25+.19*sky+f*.46+g*.54,0.,.94));
          }`
      })
      o.renderOrder=3
      o.layers.disable(2)
    }
    if(o.name==='V / Ion optics'){
      o.material=new T.ShaderMaterial({
        vertexShader:`attribute vec3 pigment;varying vec3 P; void main(){P=pigment;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec3 P;void main(){gl_FragColor=vec4(P,1.);}`
      })
    }
  }
  return craft
}
