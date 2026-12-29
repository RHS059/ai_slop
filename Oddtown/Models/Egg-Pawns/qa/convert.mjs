// node convert.mjs [/path/to/approved/studio] [output-dir]
// Repack authored GLB meshes for the Oddtown Egg Carrier pilot reader. No retopology or pose edits.
import {readFileSync as read,writeFileSync as save,mkdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const home=dirname(fileURLToPath(import.meta.url))
const studio=resolve(process.argv[2]||join(home,'..','studio')), output=resolve(process.argv[3]||home)
mkdirSync(output,{recursive:true})
const T=await import(pathToFileURL(join(studio,'vendor/three.module.min.js')))
const {forStage}=await import(pathToFileURL(join(studio,'pawns.mjs')))
const point=o=>o.getWorldPosition(new T.Vector3())
const zero=()=>new T.Vector3()
const entries=Object.entries
const pack=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
const enc=s=>Buffer.from(s)
const vec=v=>v.toArray().map(x=>Math.abs(x)<1e-10?0:x)
const byName=(root,name)=>{let found;root.traverse(o=>{if(o.userData.name===name)found=o});assert(found,name);return found}
for(const variant of ['Classic','Cannon']){
  const path=join(studio,'Egg-Pawn-'+variant+'.glb')
  const {actor,controls:L}=await forStage(T,variant,new Uint8Array(read(path)).buffer)
  actor.updateMatrixWorld(true)
  const A=variant==='Classic', parts=new Map(), parentByObject=new Map()
  const add=(name,parent,p,compat=false)=>{
    const row={name,parent,center:p.clone(),pieces:[],compat};assert(!parts.has(name),name);parts.set(name,row)
    return row
  }
  for(const [name,ob] of entries(L)){
    const parent=Object.keys(L).find(key=>L[key]===ob.parent)||null
    const row=add(name,parent,point(ob))
    parentByObject.set(ob,row)
  }
  const hips=point(L['UpperLeg.L']);hips.x=0;add('Hips','Root',hips)
  parts.get('Body').parent='Hips'
  for(const s of ['L','R']){
    parts.get('UpperLeg.'+s).parent='Hips'
    const upper=parts.get('UpperArm.'+s)
    add('Shoulder.'+s,'Body',upper.center)
    upper.parent='Shoulder.'+s
    add('Eye.'+s,A?'Head':'Optics',point(byName(actor,(A?'Eye | lens.':'Optic | warning lens.')+s)))
    if(!A)for(const digit of ['Digit0','Digit1','Digit2','Thumb'])add(digit+'.'+s,'Hand.'+s,point(L['Hand.'+s]),true)
  }
  if(A){
    add('Nose','Head',point(byName(actor,'Beak • golden sensor')))
    const mouth=point(byName(actor,'Smile | gasket'));mouth.x=0;add('Mouth','Head',mouth)
  }
  const triangles=ob=>ob.geometry.index.count/3
  let sourceTris=0
  actor.traverse(ob=>{
    if(!ob.isMesh)return
    sourceTris+=triangles(ob)
    let holder=ob,spec=''
    while(holder&&!parentByObject.has(holder)){
      if(holder.userData.name)spec=holder.userData.name
      holder=holder.parent
    }
    assert(holder,ob.name)
    let name=parentByObject.get(holder).name
    const side=spec.match(/\.([LR])$/)?.[1]
    if(/^(Eye|Optic) \|/.test(spec))name='Eye.'+side
    else if(spec.startsWith('Beak '))name='Nose'
    else if(spec.startsWith('Smile '))name='Mouth'
    else if(/^(Shoulder \| socket|Deltoid \||Arm \| binnacle|Arm \| yoke)/.test(spec))name='Shoulder.'+side
    else if(spec.startsWith('Hip | drive'))name='Hips'
    assert(parts.has(name),name+' '+spec)
    parts.get(name).pieces.push(ob)
  })
  const header=[],blocks=[]
  let offset=0,count=0,lightCount=0,maxError=0,triCount=0
  for(const part of parts.values()){
    const {name,parent,center,pieces,compat}=part
    const pivot=vec(center.clone().sub(parent?parts.get(parent).center:zero()))
    const ent={name,parent,pivot,vertices:0,indices:0,offset,material:'alloy'}
    header.push(ent)
    if(compat)ent.compat=true
    if(!pieces.length)continue
    const V=ent.vertices=pieces.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
    const I=ent.indices=pieces.reduce((n,o)=>n+o.geometry.index.count,0)
    const P=new Int16Array(3*V),N=new Int8Array(3*V),C=new Uint8Array(3*V),F=new (V>65535?Uint32Array:Uint16Array)(I)
    const ranges=ent.fx=[]
    let v=0,j=0
    const pt=zero(),nr=zero(),col=new T.Color()
    for(const ob of pieces){
      const {geometry:g,material:m,matrixWorld:M}=ob
      const {position,normal,color}=g.attributes
      const nmat=new T.Matrix3().getNormalMatrix(M)
      const glow=m.emissive.getHex()!==0
      const spec=glow?.4:/Flex|trap|Soot/.test(m.name)?.026:Math.round(100*(.065+.155*(1-m.roughness)+.1*m.metalness))/100
      const last=ranges.at(-1)
      if(!last||last[1]!==Number(glow)||last[2]!==spec)ranges.push([v,Number(glow),spec])
      if(glow)lightCount+=position.count
      const start=v
      for(let t=0;t<position.count;t++,v++){
        pt.fromBufferAttribute(position,t).applyMatrix4(M).sub(center)
        nr.fromBufferAttribute(normal,t).applyNormalMatrix(nmat)
        col.copy(m.color)
        if(color){col.r*=color.getX(t);col.g*=color.getY(t);col.b*=color.getZ(t)}
        col.convertLinearToSRGB()
        for(let a=0;a<3;a++){
          const c=3*v+a,x=pt.getComponent(a)
          assert(Math.abs(x)<=1,variant+' '+name+' coordinate '+x)
          P[c]=Math.round(x*32767)
          N[c]=Math.round(nr.getComponent(a)*127)
          C[c]=Math.round(255*Math.max(0,Math.min(1,a===0?col.r:a===1?col.g:col.b)))
          maxError=Math.max(maxError,Math.abs(x-P[c]/32767))
        }
      }
      for(const ix of g.index.array)F[j++]=start+ix
    }
    assert(v===V&&j===I)
    if(ranges.every(f=>f[1]===1))ent.material='optics'
    const bytes=Buffer.concat([pack(P),pack(N),pack(C),pack(F)])
    const padding=Buffer.alloc((4-(bytes.length%4))%4)
    blocks.push(bytes,padding)
    offset+=bytes.length+padding.length;count+=V;triCount+=I/3
  }
  assert.equal(sourceTris,triCount)
  const json=enc(JSON.stringify(header)),n=(json.length+3)&~3
  const start=Buffer.alloc(n+4,0x20);start.writeUInt32LE(n);json.copy(start,4)
  const outputBytes=gzipSync(Buffer.concat([start,...blocks]),{level:9})
  save(join(output,variant.toLowerCase()+'.bin.pack'),outputBytes)
  const report={variant,vertices:count,triangles:triCount,lightCount,maxError,bytes:outputBytes.length,
    nodes:header.map(e=>({name:e.name,parent:e.parent,world:vec(parts.get(e.name).center),local:e.pivot,vertices:e.vertices}))}
  save(join(output,variant.toLowerCase()+'.json'),JSON.stringify(report,null,2))
  console.log(variant,count,triCount,'triangles',outputBytes.length,'bytes','maxError',maxError)
}
