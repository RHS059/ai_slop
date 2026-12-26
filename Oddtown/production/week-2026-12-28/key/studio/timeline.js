// The clock is an integer frame. All intervals use [start, end).
export const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):a+(b-a)*t
const vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
const assert=(v,msg)=>{if(!v)throw new Error(msg)}
const validFov=x=>Number.isFinite(x)&&x>0&&x<179
export const speechShapes=Object.freeze(['MBP','FV','TH','L','SZ','SH','R','EE','EH','AA','AW','OH','OO'])
const restSpeech=Object.freeze(speechShapes.map(()=>0))
function checkPose(k){
  for(const [bone,v] of Object.entries(k.bones||{}))assert(vec(v,3),'Invalid rotation for '+bone)
  for(const name of ['position','rotation'])if(k[name]!==undefined)assert(vec(k[name],3),'Bad '+name)
  for(const name of ['look','browLift','browTilt','browArch'])if(k[name]!==undefined)assert(vec(k[name],2),'Bad '+name)
  if(k.yaw!==undefined)assert(Number.isFinite(k.yaw),'Bad yaw')
  if(k.scale!==undefined)assert(Number.isFinite(k.scale)&&k.scale>0,'Bad scale')
  if(k.blink!==undefined)assert(Number.isFinite(k.blink)&&Math.abs(k.blink)<=1,'Invalid blink')
  if(k.mouth!==undefined)assert(Number.isInteger(k.mouth)&&k.mouth>=0&&k.mouth<=5,'Invalid mouth pose')
  if(k.speech!==undefined)assert(vec(k.speech,speechShapes.length)&&k.speech.every(w=>w>=0&&w<=1)&&k.speech.reduce((a,b)=>a+b,0)<=1.001,'Invalid speech shape weights')
}
export function validate(m){
  assert(typeof m.title==='string'&&m.title.trim(),'Missing project title')
  assert(m.assets&&typeof m.assets==='object','Missing assets')
  assert(Number.isInteger(m.fps)&&m.fps>=1&&m.fps<=120,'Invalid project fps')
  assert(Number.isInteger(m.frames)&&m.frames>0,'Invalid frame count')
  assert(m.shots?.length,'No shots')
  let cursor=0
  for(const s of m.shots){
    assert(s.start===cursor&&Number.isInteger(s.end)&&s.end>s.start,'Check cut at frame '+cursor)
    cursor=s.end
    if(m.native){assert(typeof s.native==='string'&&s.native.startsWith('./native-film/'),'Invalid native shot path');assert(Array.isArray(s.subjects),'Missing subjects');continue}
    const c=s.camera
    assert(c&&vec(c.eye,3)&&vec(c.target,3)&&validFov(c.fov),'Invalid camera at '+s.start)
    assert(vec(c.endEye??c.eye,3)&&vec(c.endTarget??c.target,3)&&validFov(c.endFov??c.fov),'Invalid camera endpoint at '+s.start)
    assert(Array.isArray(s.subjects),'Missing subjects at '+s.start)
    if(s.stage)assert(Object.hasOwn(m.assets,s.stage),'Missing stage '+s.stage)
    const ids=new Set()
    for(const a of s.subjects){
      assert(Object.hasOwn(m.assets,a.asset),'Missing asset '+a.asset)
      assert(a.id&&!ids.has(a.id),'Missing or duplicate subject id: '+a.id)
      ids.add(a.id);checkPose(a)
      for(const k of a.keys||[]){
        assert(Number.isInteger(k.frame)&&k.frame>=s.start&&k.frame<s.end,'Out of shot: '+a.id+' key '+k.frame)
        checkPose(k)
      }
    }
  }
  assert(m.frames===cursor,'Timeline ends at '+cursor+'; expected '+m.frames)
  let previousEnd=0
  for(const cue of m.captions||[]){
    assert(Number.isInteger(cue.start)&&Number.isInteger(cue.end)&&cue.start>=previousEnd&&cue.end>cue.start&&cue.end<=m.frames&&typeof cue.text==='string','Invalid caption at '+cue.start)
    previousEnd=cue.end
  }
  return m
}
export function cameraAt(s,f){
  const c=s.camera,t=Math.max(0,Math.min(1,(f-s.start)/Math.max(1,s.end-1-s.start)))
  return {eye:mix(c.eye,c.endEye??c.eye,t),target:mix(c.target,c.endTarget??c.target,t),fov:mix(c.fov,c.endFov??c.fov,t)}
}
export const at=(list,frame)=>list?.find(item=>item.start<=frame&&frame<item.end)
export function tracks(a,start){
  const channels=new Map()
  function add(name,f,v){
    let track=channels.get(name)
    if(!track)channels.set(name,track=[])
    if(track.at(-1)?.frame===f)track.pop()
    track.push({frame:f,value:v})
  }
  const init={position:[0,0,0],yaw:0,scale:1,rotation:[0,0,0],look:[0,0],blink:0,mouth:0,browLift:[0,0],browTilt:[0,0],browArch:[0,0]}
  for(const key in init)add(key,start,a[key]??init[key])
  if(a.speech!==undefined||a.keys?.some(k=>k.speech!==undefined))add('speech',start,a.speech??restSpeech)
  for(const [bone,v] of Object.entries(a.bones||{}))add('@'+bone,start,v)
  for(const k of [...(a.keys||[])].sort((x,y)=>x.frame-y.frame)){
    for(const key in init)if(k[key]!==undefined)add(key,k.frame,k[key])
    if(k.speech!==undefined)add('speech',k.frame,k.speech)
    for(const [bone,v] of Object.entries(k.bones||{})){
      const id='@'+bone
      if(!channels.has(id))add(id,start,[0,0,0])
      add(id,k.frame,v)
    }
  }
  return channels
}
export function sample(channels,f){
  const out={bones:{}}
  for(const [name,keys] of channels){
    let i=0
    while(i+1<keys.length&&keys[i+1].frame<=f)i++
    const a=keys[i],b=keys[i+1]
    const value=(!b||name==='mouth')?a.value:mix(a.value,b.value,Math.max(0,(f-a.frame)/(b.frame-a.frame)))
    if(name.startsWith('@'))out.bones[name.slice(1)]=value
    else out[name]=value
  }
  return out
}
export function cacheByUrl(read){
  const cache=new Map()
  return path=>{
    if(!cache.has(path))cache.set(path,Promise.resolve().then(()=>read(path)).catch(e=>{cache.delete(path);throw e}))
    return cache.get(path)
  }
}
