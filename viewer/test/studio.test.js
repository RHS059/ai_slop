import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {validate,at,cameraAt,tracks,sample,cacheByUrl,speechShapes} from '../web/timeline.js'
import {openStudio,demo} from '../server.js'

const manifest=JSON.parse(await readFile(demo))
test('speech weights interpolate and maintain distinct closures and vowels',()=>{
  const pose=name=>speechShapes.map(s=>+(s===name))
  const ch=tracks({keys:[{frame:2,speech:pose('MBP')},{frame:4,speech:pose('OO')}]},0)
  assert.deepEqual(sample(ch,0).speech,speechShapes.map(()=>0))
  assert.deepEqual(sample(ch,2).speech,pose('MBP'))
  assert.equal(sample(ch,3).speech[speechShapes.indexOf('MBP')],.5)
  assert.equal(sample(ch,3).speech[speechShapes.indexOf('OO')],.5)
  assert.equal(tracks({mouth:2},0).has('speech'),false)
  const x=structuredClone(manifest)
  x.shots[0].subjects[0].speech=speechShapes.map(()=>1)
  assert.throws(()=>validate(x),/Invalid speech/)
})
test('canonical project: exact coverage and end-exclusive cuts',()=>{
  const m=validate(manifest)
  assert.equal(m.frames,96)
  for(let f=0;f<m.frames;f++)assert.equal(at(m.shots,f),m.shots[+(f>=48)])
  assert.equal(at(m.shots,m.frames),undefined)
  assert.equal(at(m.captions,54).text,"Let's roll.")
  assert.equal(at(m.captions,86),undefined)
})
test('guard rails: gaps, broken references, late keys, bad face, bad lens',()=>{
  const change=[
    m=>m.shots[0].end++,
    m=>m.shots[0].subjects[0].asset='x',
    m=>m.shots[0].subjects[0].keys[0].frame=50,
    m=>m.shots[0].subjects[0].keys[0].mouth=6,
    m=>m.shots[0].camera.endFov=-1
  ]
  for(const setter of change){const m=structuredClone(manifest);setter(m);assert.throws(()=>validate(m))}
})
test('camera hits its authored endpoints, including one-frame inserts',()=>{
  const s=manifest.shots[0]
  assert.deepEqual(cameraAt(s,0).eye,s.camera.eye)
  assert.deepEqual(cameraAt(s,47).eye,s.camera.endEye)
  assert.deepEqual(cameraAt({...s,end:1},0).eye,s.camera.eye)
})
test('independent sparse channels, hold mouth, interpolate transforms, absolute seek',()=>{
  const channels=tracks({mouth:1,position:[1,0,0],keys:[
    {frame:12,position:[3,0,2],bones:{head:[0,.4,0]}},
    {frame:10,mouth:0},{frame:11,blink:1},{frame:12,blink:0,mouth:4}
  ]},10)
  const middle=sample(channels,11)
  assert.deepEqual(middle.position,[2,0,1])
  assert.deepEqual(middle.bones.head,[0,.2,0])
  assert.equal(middle.mouth,0);assert.equal(middle.blink,1)
  assert.equal(sample(channels,12).mouth,4)
  assert.deepEqual(sample(channels,11),middle)
})
test('same path shares one in-flight request, failed requests are retryable',async()=>{
  let n=0
  const read=cacheByUrl(async path=>{if(++n===1)throw Error('test');return path})
  await assert.rejects(read('a'))
  assert.deepEqual(await Promise.all([read('a'),read('a')]),['a','a'])
  assert.equal(n,2)
})
test('loopback serves the declared GLB, not arbitrary files or cross-origin requests',async t=>{
  const app=await openStudio()
  t.after(()=>app.close())
  assert.match(app.origin,/^http:\/\/127\.0\.0\.1:/)
  const get=(path,options)=>fetch(app.origin+path,options)
  const {manifest}=await (await get('/project.json')).json()
  assert.equal(manifest.assets.base,'/media/0.glb')
  const res=await get(manifest.assets.base,{headers:{Range:'bytes=0-3'}})
  assert.equal(res.status,206)
  assert.equal(await res.text(),'glTF')
  assert.equal((await get('/server.js')).status,404)
  assert.equal((await get('/project.json',{headers:{Origin:'https://example.com'}})).status,403)
  assert.equal((await get('/encode',{method:'POST'})).status,404)
})
test('cancel before frame zero releases the encoder for another export',{timeout:8000},async t=>{
  const app=await openStudio()
  t.after(()=>app.close())
  const {encoderError}=await (await fetch(app.origin+'/project.json')).json()
  if(encoderError)return t.skip(encoderError)
  const post=(path,body)=>fetch(app.origin+path,{method:'POST',headers:{Origin:app.origin,'X-Studio':'1'},body})
  for(let i=0;i<2;i++){
    const job=await post('/encode',JSON.stringify({start:0,end:4,width:180,sound:false}))
    assert.equal(job.status,200)
    const canceled=await post('/cancel/'+await job.text())
    assert.equal(canceled.status,200)
    await canceled.text()
  }
})
