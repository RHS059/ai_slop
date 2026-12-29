// Place beside egghead-review/robot/world.mjs and the two .bin.pack files.
// read("robot/<name>.bin") returns the unpacked ArrayBuffer, using Studio's normal reader.
export async function loadPawns(T,k,read,pilot){
  const [world,...packs]=await Promise.all([pilot||import('./world.mjs'),read('robot/classic.bin'),read('robot/cannon.bin')])
  const unpack=(input,variant)=>{
    const bytes=input instanceof ArrayBuffer?input:input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength)
    const len=new DataView(bytes).getUint32(0,true)
    const rows=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,len)))
    const nodes=world.loadPilot(T,k,bytes)
    for(const row of rows){
      const node=nodes[row.name]
      if(row.compat)node.userData.compatibilityOnly=true
      if(!row.vertices)continue
      const mesh=node.children.find(o=>o.isMesh)
      // Keep merged solids first, including the treads used by the leg solver.
      if(node.children[0]!==mesh){node.children.splice(node.children.indexOf(mesh),1);node.children.unshift(mesh)}
      const fx=mesh.geometry.attributes.fx
      for(let i=0;i<row.fx.length;i++){
        const [start,pattern,spec]=row.fx[i],end=row.fx[i+1]?.[0]??row.vertices
        for(let v=start;v<end;v++)fx.setXY(v,pattern,spec)
      }
      mesh.name=variant+' • '+row.name
    }
    nodes.Root.userData.pawn=variant
    nodes.Root.updateMatrixWorld(true)
    return nodes.Root
  }
  return {classic:unpack(packs[0],'classic'),cannon:unpack(packs[1],'cannon')}
}
