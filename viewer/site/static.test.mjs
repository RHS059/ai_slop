import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {GLTFLoader} from './dist/vendor/loaders/GLTFLoader.js'
import {validate,at,cameraAt,speechShapes} from './dist/timeline.js'
import './dist/renderer.js'
import './dist/encode.js'

const folder=new URL('./dist/',import.meta.url)
const read=path=>readFileSync(new URL(path,folder),'utf8')
const projects=JSON.parse(read('project.json')).projects
const data=p=>JSON.parse(read(p.path)).manifest
test('static UI and local dependencies, no server endpoints or source media',()=>{
  const html=read('index.html')
  assert(!html.includes('importmap'))
  assert(!/https?:\/\//.test(html.replaceAll('https://github.com/RHS059/ai_slop','')))
  const app=read('app.js')
  assert(!/\/(encode|frame|cancel)(?!\.js)|X-Studio|new Audio\(/.test(app))
  assert.match(html, /id="audioFile"[^>]+type="file"/)
  assert.match(app, /URL\.createObjectURL\(file\)/)
  assert.match(app, /URL\.revokeObjectURL\(audioUrl\)/)
  assert(!/XMLHttpRequest|sendBeacon|FormData|new WebSocket|https?:\/\//.test(app))
  assert.deepEqual([...app.matchAll(/\bfetch\(([^)]+)\)/g)].map(m=>m[1]),['file'])
  assert(projects.some(p=>p.id==='demo'))
  const names=new Set(projects.flatMap(p=>Object.values(data(p).assets)).map(x=>x.replace(/^\.\//,'')))
  const inventory=readdirSync(folder,{recursive:true,withFileTypes:true})
  for(const f of inventory){
    if(f.isDirectory())continue
    assert(!f.isSymbolicLink() && /\.(glb|json|js|woff2|css|html|txt|webp)$/.test(f.name),f.name)
    if(f.name.endsWith('.webp'))assert.match(f.parentPath||f.path,/lighting-lab$/)
    if(f.name.endsWith('.glb'))assert(names.has('models/'+(f.name==='base.glb'?'':(f.parentPath||f.path).split(/[\\/]/).at(-1)+'/')+f.name))
  }
  for(const lib of ['three','inter','mp4-muxer'])assert(read('vendor/'+lib+'-license.txt').length>500)
})

for(const p of projects){
  test(p.id+' has complete shot coverage, correct duration and safe assets',()=>{
    const m=validate(data(p))
    assert(!('audio' in m))
    for(const rel of Object.values(m.assets))assert(/^\.\/models\/(?:(?:cast|props|stages)\/)?[a-z0-9_-]+\.glb$/i.test(rel),rel)
    for(let f=0;f<m.frames;f++){
      const camera=cameraAt(at(m.shots,f),f)
      assert([...camera.eye,...camera.target,camera.fov].every(Number.isFinite))
    }
    if(p.id==='benchmark'){
      assert.deepEqual([m.frames,m.fps,m.shots.length],[1831,30,26])
      assert.deepEqual(m.captions,[])
      assert.deepEqual(Object.keys(m).sort(),['assets','captions','fps','frames','shots','title'])
      assert(!/["'](cue|text|transcript|audio|subtitle|voice|dialogue)["']\s*:/.test(read(p.path)))
    }else{
      assert.equal(p.id,'demo')
      assert.deepEqual([m.frames,m.fps,m.shots.length],[96,24,2])
    }
  })
  test(p.id+' parses all models with local Three.js and resolves every keyed bone',async()=>{
    const m=data(p)
    const loader=new GLTFLoader()
    for(const [name,path] of Object.entries(m.assets)){
      const bytes=readFileSync(new URL(path,folder))
      const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
      const controls=new Set(),visemes=new Set()
      let meshes=0
      gltf.scene.traverse(n=>{
        if(!n.isMesh||n.isBone)controls.add(n.userData.control||n.userData.name||n.name)
        if(n.isMesh){meshes++;for(const target of Object.keys(n.morphTargetDictionary??{}))visemes.add(target)}
      })
      assert(meshes>0,name)
      for(const subject of m.shots.flatMap(s=>s.subjects).filter(a=>a.asset===name)){
        if(subject.speech||subject.keys?.some(k=>k.speech)){
          assert(controls.has('speech_rig'),name)
          for(const target of speechShapes)assert(visemes.has('V_'+target),name+' / '+target)
        }
        for(const key of [subject,...(subject.keys||[])]){
          for(const bone of Object.keys(key.bones||{}))assert(controls.has(bone),name+' / '+bone)
        }
      }
    }
  })
}

