import {Muxer, ArrayBufferTarget} from './vendor/mp4-muxer.js'

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const rates={360:2300000,540:4500000,720:7500000,1080:13500000}
export async function findEncoder(width,fps,height=width*16/9){
  if(!globalThis.isSecureContext||!globalThis.VideoEncoder?.isConfigSupported||!globalThis.VideoFrame)return null
  const load=Math.ceil(width/16)*Math.ceil(height/16)*fps
  const level=load<=108000?'1f':load<=216000?'20':load<=245760?'28':load<=522240?'2a':'33'
  const bitrate=Math.round((rates[Math.min(width,height)]??7500000)*Math.max(1,Math.sqrt(fps/30)))
  for(const profile of ['6400','4D00','42E0','4200']){
    const config={codec:'avc1.'+profile+level,width,height,bitrate,framerate:fps,latencyMode:'quality',avc:{format:'avc'}}
    try{if((await VideoEncoder.isConfigSupported(config)).supported)return config}catch{}
  }
  return null
}

// Pre-encoded AAC lets browsers without AudioEncoder preserve the soundtrack.
// The sidecars are stereo AAC-LC, 48 kHz, one block per ADTS packet.
export async function readAudio(source,start,end,fps){
  if(!source)return []
  if(!/^\.\/(?:(?:black-key|infinite-key(?:-christmas|-60fps)?)-audio|infinite-key-christmas-(?:voice-fx|sleigh))\.mp3$/.test(source))
    throw Error('This project has no export audio track. Uncheck Audio to render a silent MP4.')
  const res=await fetch(source.replace(/\.mp3$/,'.aac'))
  if(!res.ok)throw Error('Audio track unavailable. Uncheck Audio to render a silent MP4.')
  const bytes=new Uint8Array(await res.arrayBuffer()),chunks=[]
  const offset=Math.round(start*48000/fps/1024)+1 // Skip the AAC priming packet.
  const samples=Math.round((end-start)*48000/fps)
  for(let i=0,n=0;i<bytes.length;i+=n){
    if(i+7>bytes.length||bytes[i]!==255||(bytes[i+1]&0xf6)!==0xf0||(bytes[i+2]>>2&15)!==3||(bytes[i+3]>>6)!==2)throw Error('Invalid audio export track.')
    n=(bytes[i+3]&3)*2048+bytes[i+4]*8+(bytes[i+5]>>5)
    if(n<8||i+n>bytes.length)throw Error('Incomplete audio packet.')
    chunks.push(bytes.subarray(i+((bytes[i+1]&1)?7:9),i+n))
  }
  return chunks.slice(offset,offset+Math.ceil(samples/1024)).map((data,index)=>{
    const t=Math.round(1e6*index*1024/48000)
    return {data,t,d:Math.round(1e6*Math.min(samples,(index+1)*1024)/48000)-t}
  })
}

let opening
async function cache(slot,entry){
  if(!opening)opening=new Promise((resolve,reject)=>{
    const request=indexedDB.open('shorts-exports',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('shots')
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
    request.onblocked=()=>reject(Error('Storage busy'))
  })
  const db=await opening
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('shots',entry?'readwrite':'readonly'),store=tx.objectStore('shots')
    const req=entry?store.put(entry,slot):store.get(slot)
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
  })
}
async function signature(project,shot,config,cc){
  const cues=cc&&project.captions?.filter(c=>c.start<shot.end&&c.end>shot.start)
  const job=['v20',shot,config,project.assets,project.assetKinds,project.grade,project.christmas,project.captionY,cues]
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(job)))
  return [...new Uint8Array(digest)].join('-')
}
// Check browser playback, not only that the muxer returned bytes.
export async function verifyMP4(url,width,height,duration,fps){
  const video=document.createElement('video')
  video.playsInline=true;video.muted=true;video.preload='auto'
  let timer
  try{
    await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error('Video check timed out.')),15000)
      video.onerror=()=>reject(Error('Cannot decode the saved video.'))
      video.onloadeddata=()=>{
        if(video.videoWidth!==width||video.videoHeight!==height||!Number.isFinite(video.duration)||Math.abs(video.duration-duration)>1/fps) {
          reject(Error('Unexpected MP4 size or duration.'));return
        }
        if(duration<=1/fps){resolve();return}
        video.onseeked=()=>resolve()
        video.currentTime=duration-1/fps
      }
      video.src=url
      video.load()
    })
  }finally{
    clearTimeout(timer);video.onerror=video.onloadeddata=video.onseeked=null
    video.removeAttribute('src');video.load()
  }
}

export async function encode({config,canvas,start,end,draw,cancelled,progress,audioSource,project,cc}){
  const {width,height,framerate:fps}=config
  const audio=await readAudio(audioSource,start,end,fps)
  const target=new ArrayBufferTarget()
  const muxer=new Muxer({target,video:{codec:'avc',width,height,frameRate:fps},...(audio.length?{audio:{codec:'aac',numberOfChannels:2,sampleRate:48000}}:{}),fastStart:'in-memory'})
  const micros=n=>Math.round(1e6*n/fps)
  let count=0,reused=0,canCache=true
  function check(){if(cancelled())throw new DOMException('Canceled','AbortError')}
  for(const shot of project.shots.filter(s=>s.start>=start&&s.end<=end)){
    check()
    const key=await signature(project,shot,config,cc)
    const slot='part-'+project.shots.indexOf(shot)
    let saved=canCache&&await cache(slot).catch(()=>{canCache=false})
    let chunks=[]
    if(saved?.key===key&&saved.chunks.length===shot.end-shot.start&&saved.chunks[0].type==='key'){
      chunks=saved.chunks;reused++
    }else{
      let failure
      const encoder=new VideoEncoder({
        output(chunk,meta){const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);chunks.push({data,type:chunk.type,meta})},
        error(error){failure=error}
      })
      try{
        encoder.configure(config)
        for(let f=shot.start;f<shot.end;f++){
          check()
          const then=performance.now()
          while(encoder.encodeQueueSize>4){
            await wait(10);check()
            if(failure)throw failure
            if(performance.now()-then>30000)throw Error('Video encoder stalled. Restart Render to resume completed shots.')
          }
          if(failure)throw failure
          await draw(f);check()
          const i=f-shot.start,timestamp=micros(i)
          const v=new VideoFrame(canvas,{timestamp,duration:micros(i+1)-timestamp})
          try{encoder.encode(v,{keyFrame:i%(fps*2)===0})}finally{v.close()}
          progress(f-start+1,end-start)
          if(i%3===0)await wait(0)
        }
        let timer
        try{
          await Promise.race([encoder.flush(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Video encoder stalled. Restart Render to resume.')),45000)})])
        }finally{clearTimeout(timer)}
        if(failure)throw failure
        if(chunks.length!==shot.end-shot.start||chunks[0].type!=='key')throw Error('Incomplete shot. Try rendering at a smaller size.')
      }finally{if(encoder.state!=='closed')encoder.close()}
      if(canCache)await cache(slot,{key,chunks}).catch(()=>{canCache=false})
    }
    for(const chunk of chunks){
      const t=micros(count)
      muxer.addVideoChunkRaw(chunk.data,chunk.type,t,micros(count+1)-t,chunk.meta)
      count++
    }
    progress(count,end-start)
  }
  check()
  if(count!==end-start)throw Error('Incomplete timeline. Check the shot boundaries.')
  for(const {data,t,d} of audio)muxer.addAudioChunkRaw(data,'key',t,d)
  muxer.finalize()
  const blob=new Blob([target.buffer],{type:'video/mp4'}),url=URL.createObjectURL(blob)
  try{
    await verifyMP4(url,width,height,(end-start)/fps,fps);check()
    return {url,size:blob.size,width,height,seconds:(end-start)/fps,frames:count,reused,canCache}
  }catch(error){URL.revokeObjectURL(url);throw error}
}
