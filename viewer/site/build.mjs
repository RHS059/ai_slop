// Build a static copy of the viewer. No reference media, transcript, server or secrets.
import {readFileSync,writeFileSync,existsSync,mkdirSync,mkdtempSync,renameSync,readdirSync,statSync,realpathSync} from 'node:fs'
import {join,dirname,resolve,relative,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
const here=dirname(fileURLToPath(import.meta.url))
const read=f=>readFileSync(f,'utf8')
const viewer=resolve(process.env.VIEWER_ROOT || [join(here,'..'), join(here,'../viewer'),join(here,'../shorts-viewer-v1')].find(p=>existsSync(join(p,'web/renderer.js'))) || '..')
const {validate}=await import(pathToFileURL(join(viewer,'web/timeline.js')))
const privateProject=process.env.SILENT_PROJECT
const dist=join(here,'dist')
const out=mkdtempSync(join(here,'.build-'))
const write=(name,contents)=>{
  const p=join(out,name);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,contents)
}
const fromWeb=file=>read(join(viewer,'web',file))
const local=(name,source)=>write(name,readFileSync(source))
function checkedGLB(file){
  const raw=readFileSync(file)
  assert(raw.toString('ascii',0,4)==='glTF' && raw.readUInt32LE(4)===2 && raw.readUInt32LE(8)===raw.length,'Expected GLB 2.0')
  const g=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)))
  assert(!g.images?.length && g.buffers?.length===1 && !g.buffers[0].uri,'Expected standalone geometry with no images')
  return raw
}
const demoFile=join(viewer,'examples/demo/timeline.json')
const demo=validate(JSON.parse(read(demoFile)))
assert.deepEqual(Object.keys(demo.assets),['base'])
assert(!demo.audio)
write('models/base.glb',checkedGLB(resolve(dirname(demoFile),demo.assets.base)))
demo.assets={base:'./models/base.glb'}
write('demo.json',JSON.stringify({manifest:demo}))
const projects=[{id:'demo',label:demo.title,path:'./demo.json'}]

if(privateProject){
  // Explicit opt-in. Rebuild the allowlisted animation data, never copy the source JSON.
  const scene=JSON.parse(read(privateProject))
  const root=realpathSync(dirname(privateProject))
  const labels=['First wish','Two chairs','Counteroffer','Bicycle','The line','Letter','Quick look','Truck','Reaction','Turn','Close-up','Doorway','At the counter','Another request','Measurement','The options','Parcel','Insert','At home','Unboxing','Seat test','Two seats','Back at the lodge','Point of view','A question','Reveal']
  assert(scene.fps===30 && scene.frames===1831 && scene.shots.length===labels.length,'Unexpected benchmark')
  const assets={}
  for(const [id,path] of Object.entries(scene.assets)){
    assert(/^[a-z0-9_-]+$/i.test(id) && /^(cast|stages|props)\/[a-z0-9_-]+\.glb$/i.test(path),'Unexpected asset path')
    const source=realpathSync(join(root,path))
    assert(!relative(root,source).startsWith('..'+sep))
    write('models/'+path,checkedGLB(source))
    assets[id]='./models/'+path
  }
  const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>obj[k]!==undefined).map(k=>[k,obj[k]]))
  const keys=['frame','bones','look','position','rotation','yaw','scale','mouth','speech','blink','browTilt','browLift','browArch']
  const numeric=value=>{
    if(typeof value==='object' && value!==null) Object.entries(value).forEach(([k,v])=>{assert(/^[a-z0-9_.-]+$/i.test(k));numeric(v)})
    else assert(Number.isFinite(value),'Non-numeric animation data')
    return value
  }
  const shots=scene.shots.map((s,i)=>({
    title:labels[i], start:s.start,end:s.end,stage:s.stage,
    camera:numeric(pick(s.camera,['eye','target','fov','endEye','endTarget','endFov'])),
    subjects:s.subjects.map((a,j)=>({
      id:'item-'+j,asset:a.asset,...(a.pose==='prop'?{pose:'prop'}:{}),
      ...numeric(pick(a,keys)),keys:a.keys.map(k=>numeric(pick(k,keys)))
    }))
  }))
  const manifest=validate({title:'Holiday benchmark',assets,fps:scene.fps,frames:scene.frames,shots,captions:[]})
  projects.unshift({id:'benchmark',label:manifest.title,path:'./benchmark.json'})
  write('benchmark.json',JSON.stringify({manifest}))
}
write('project.json',JSON.stringify({projects}))
for(const file of ['app.js','encode.js'])local(file,join(here,file))
for(const file of ['index.html','room.js','tracer.js','both.webp','direct.webp','top.webp','window.webp'])local('lighting-lab/'+file,join(here,'lighting-lab',file))
write('timeline.js',fromWeb('timeline.js'))
const three=join(viewer,'node_modules/three')
const font=join(viewer,'node_modules/@fontsource-variable/inter')
const mux=join(here,'node_modules/mp4-muxer')
for (const name of ['three.core.min.js','three.module.min.js'])local('vendor/'+name,join(three,'build',name))
for(const addon of ['loaders/GLTFLoader.js','utils/BufferGeometryUtils.js','utils/SkeletonUtils.js']){
  write('vendor/'+addon,read(join(three,'examples/jsm',addon)).replaceAll("from 'three'","from '../three.module.min.js'"))
}
write('renderer.js',fromWeb('renderer.js').replaceAll("from 'three'","from './vendor/three.module.min.js'").replaceAll("from 'three/addons/","from './vendor/"))
local('vendor/mp4-muxer.js',join(mux,'build/mp4-muxer.mjs'))
local('inter.woff2',join(font,'files/inter-latin-wght-normal.woff2'))
for(const [name,path] of Object.entries({three,inter:font,'mp4-muxer':mux}))local('vendor/'+name+'-license.txt',join(path,'LICENSE'))
const html=fromWeb('index.html')
  .replace(/\s*<script type="importmap">.*?<\/script>/,'')
  .replace('href="/styles.css"','href="./styles.css"').replace('src="/app.js"','src="./app.js"')
  .replace('<div id="title"></div>','<div id="title"><select id="project" aria-label="Project"></select><span class="local-audio"><button type="button" id="audioPick" disabled title="Choose local preview audio. It stays on this device.">Add audio</button><button type="button" id="audioClear" aria-label="Remove local audio" hidden>×</button><input id="audioFile" aria-label="Local preview audio" type="file" accept="audio/*,video/mp4,.m4a" hidden><audio id="localTrack" preload="metadata" hidden></audio></span><a class="lab-link" href="./lighting-lab/">Lighting lab</a></div>')
  .replace('<div id="notice" role="alert" hidden></div>',read(join(here,'panel.html')))
assert(html.includes('id="project"')&&html.includes('id="notice"')&&!html.includes('importmap'),'Viewer markup changed')
write('index.html',html)
write('styles.css',fromWeb('styles.css').replace("url('/inter.woff2')","url('./inter.woff2')")+'\n'+read(join(here,'site.css')))
if(existsSync(dist))renameSync(dist,join(here,'.prior-'+Date.now()))
renameSync(out,dist)
const files=readdirSync(dist,{recursive:true,withFileTypes:true}).filter(d=>d.isFile())
console.log('Built',dist,files.length,'files;',files.reduce((sum,d)=>sum+statSync(join(d.parentPath||d.path,d.name)).size,0),'bytes;',projects.map(p=>p.id).join(', '))

