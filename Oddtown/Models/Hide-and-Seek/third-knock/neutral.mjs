import {finishEggmobile} from '../hide-and-seek/air/eggmobile.mjs?v=47'
// The neutral turnaround is a distinct model. Preserve the visible upper body in
// R391 Blender scene coordinates, including the jaw, lining and stand collar.
// The E04 shell is reused without the first film's pointing pilot.
import {unpack} from '../egghead-review/mesh.mjs'
export async function neutralPilot(T,k,read){
 const [hull,body]=await Promise.all([read('air/mobile.bin'),read('cast/eggman-r391.bin')])
 const group=(parent,name)=>{
   const g=new T.Group()
   g.name=name
   parent?.add(g)
   return g
 }
 const root=group(null,'Eggmobile / Carrier')
 const craft=group(root,'V / command skiff')
 craft.position.z=-.87
 craft.scale.setScalar(1.038)
 for(const [,mesh] of unpack(T,k,hull))craft.add(mesh)
 finishEggmobile(T,craft)
 const pilot=group(craft,'Eggman R391 / neutral')
 pilot.position.set(0,.018,.008)
 pilot.scale.setScalar(.64)
 const head=group(pilot,'Head')
 const torso=group(pilot,'Torso')
 for(const [[name,bone,finish],mesh] of unpack(T,k,decodeNeutral(body))){
   const part=bone==='Head'?head:bone==='Torso'?torso:pilot
   mesh.name=name+' / '+finish
   part.add(mesh)
 }
 return root
}
// This insert uses the R391 upper body. Decode lossless component deltas
// back into Studio's usual packed mesh layout. Each part has a single pigment.
export function decodeNeutral(data){
 const size=new DataView(data).getUint32(0,true),start=size+4
 const parts=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)))
 const payload=new Uint8Array(data,start)
 const rows=[],buffers=[]
 let offset=0
 for(const [label,count,indices,pos] of parts){
  const bytes=(12*count+4*indices+3)&~3
  const buf=new ArrayBuffer(bytes)
  let at=pos
  function restore(target,signedByte=false){
   const n=target.length/3
   for(let c=0;c<3;c++){
    let sum=0
    for(let j=0;j<n;j++){
     let d=payload[at++]
     if(!signedByte){
      const code=d|(payload[at+3*n-1]<<8)
      d=(code>>>1)^-(code&1)
     }
     sum+=d
     target[j*3+c]=sum
    }
   }
   if(!signedByte)at+=target.length
  }
  restore(new Int16Array(buf,0,3*count))
  restore(new Int8Array(buf,count*6,count*3),true)
  const color=new Uint8Array(buf,count*9,count*3)
  for(let i=0;i<count;i++)color.set(label[3],i*3)
  restore(new Uint32Array(buf,count*12,indices))
  buffers.push(new Uint8Array(buf))
  rows.push([label,count,indices,offset]);offset+=bytes
 }
 const header=new TextEncoder().encode(JSON.stringify(rows))
 const padded=(header.length+3)&~3,output=new Uint8Array(4+padded+offset)
 new DataView(output.buffer).setUint32(0,padded,true)
 output.fill(32,4,4+padded);output.set(header,4)
 for(let i=0;i<buffers.length;i++)output.set(buffers[i],4+padded+rows[i][3])
 return output.buffer
}
