export function unpack(T,k,data){
 const n=new DataView(data).getUint32(0,true)
 const h=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)))
 const mat=Object.values(k.props).find(g=>g.children.some(o=>o.isMesh)).children.find(o=>o.isMesh).material.clone()
 mat.uniforms=k.uni
 mat.fragmentShader=mat.fragmentShader.replace('float fog=', 'c=mix(c,paint,.21)+paint*.046;float fog=')
 let parts=[]
 for(const [node,V,F,at] of h){
   let q=4+n+at
   const geo=new T.BufferGeometry()
   const pos=Float32Array.from(new Int16Array(data,q,3*V),x=>x/6500);q+=V*6
   geo.setAttribute('position',new T.BufferAttribute(pos,3))
   geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(data,q,V*3),3,true));q+=V*3
   geo.setAttribute('pigment',new T.BufferAttribute(new Uint8Array(data,q,V*3),3,true));q+=V*3
   geo.setAttribute('fx',new T.BufferAttribute(new Uint8Array(V*2),2))
   geo.setIndex(new T.BufferAttribute(new Uint32Array(data,q,F),1))
   const mesh=new T.Mesh(geo,mat);mesh.layers.enable(2);mesh.name=node[0]
   parts.push([node,mesh])
 }
 return parts
}
