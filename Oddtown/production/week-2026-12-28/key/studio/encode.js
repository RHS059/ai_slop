import {Muxer, ArrayBufferTarget} from './vendor/mp4-muxer.js'

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const specs={360:[1_900_000,'1f'],540:[3_400_000,'1f'],720:[6_000_000,'1f'],1080:[11_000_000,'28']}
export async function findEncoder(width,fps,height){
  if(!window.isSecureContext||!window.VideoEncoder?.isConfigSupported||!window.VideoFrame||!specs[height??width])return null
  const scaleKey=height&&height<360?360:height??width;const spec=specs[scaleKey]??specs[width];if(!spec)return null;const [bitrate,level]=spec
  for(const profile of ['4200','42E0','4D00','6400']){
    const config={codec:'avc1.'+profile+level,width,height:height??width*16/9,bitrate,framerate:fps,latencyMode:'quality',avc:{format:'avc'}}
    try{if((await VideoEncoder.isConfigSupported(config)).supported)return config}catch{}
  }
  return null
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

export async function encode({config,canvas,start,end,draw,cancelled,progress,step=1,shouldDraw}){
  const {width,height,framerate:fps}=config
  const target=new ArrayBufferTarget()
  const muxer=new Muxer({target,video:{codec:'avc',width,height,frameRate:fps},fastStart:{expectedVideoChunks:end-start}})
  let failure,count=0
  const encoder=new VideoEncoder({
    output(chunk,meta){
      try{muxer.addVideoChunk(chunk,meta);count++}catch(error){failure=error}
    },
    error(error){failure=error}
  })
  function check(){
    if(cancelled())throw new DOMException('Canceled','AbortError')
    if(failure)throw failure
  }
  const micros=n=>Math.round(1e6*n/fps)
  try{
    encoder.configure(config)
    for(let f=start;f<end;f++){
      check()
      while(encoder.encodeQueueSize>4){await wait(8);check()}
      if(f===start||(shouldDraw?shouldDraw(f):(f-start)%step===0))await draw(f);check()
      const index=f-start,timestamp=micros(index)
      const frame=new VideoFrame(canvas,{timestamp,duration:micros(index+1)-timestamp})
      try{encoder.encode(frame,{keyFrame:index%(fps*2)===0})}finally{frame.close()}
      progress(index+1,end-start)
      if(index%3===0)await wait(0)
    }
    await encoder.flush()
    check()
    if(count!==end-start)throw Error('Encoder dropped frames. Try a smaller size.')
    muxer.finalize()
    const blob=new Blob([target.buffer],{type:'video/mp4'})
    const url=URL.createObjectURL(blob)
    try{
      await verifyMP4(url,width,height,(end-start)/fps,fps)
      check()
      return {url,size:blob.size,width,height,seconds:(end-start)/fps,frames:count}
    }catch(error){URL.revokeObjectURL(url);throw error}
  }finally{
    if(encoder.state!=='closed')encoder.close()
  }
}

