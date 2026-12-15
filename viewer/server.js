import {createServer} from 'node:http'
import {createReadStream,realpathSync} from 'node:fs'
import {readFile,stat,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {execFileSync,spawn} from 'node:child_process'
import {validate} from './web/timeline.js'

const root=fileURLToPath(new URL('.',import.meta.url))
export const demo=path.join(root,'examples/demo/timeline.json')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.glb':'model/gltf-binary','.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg'}
const fail=msg=>{throw Error(msg)}
function capability(audio) {
  try {
    execFileSync('ffprobe',['-version'])
    const encoders=execFileSync('ffmpeg',['-hide_banner','-encoders'],{encoding:'utf8'})
    if(!/\blibx264\b/.test(encoders)||audio&&!/\baac\b/.test(encoders))return 'Install FFmpeg with libx264 and AAC.'
    return null
  } catch {return 'Install ffmpeg and ffprobe, then restart.'}
}
async function serveFile(req,res,file) {
  const size=(await stat(file)).size
  let start=0,end=size-1
  const match=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  if(match){
    start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]))
    if(start>end){res.writeHead(416);res.end();return}
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  }
  res.writeHead(match?206:200,{'Accept-Ranges':'bytes','Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1})
  if(req.method==='HEAD'){res.end();return}
  const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res)
}
async function body(req,limit){
  let total=0;const chunks=[]
  for await(const chunk of req){
    total+=chunk.length;if(total>limit)fail('Request too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
async function encode(project,audio,{width,start,end,sound}){
  if(![144,180,216,288,360,432,540,720,1080].includes(width)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>project.frames||start>=end)fail('Invalid size or frame range')
  const id=randomUUID(),folder=await mkdtemp(path.join(tmpdir(),'shorts-studio-')),file=path.join(folder,'shot.mp4')
  const fps=project.fps,duration=(end-start)/fps,height=width*16/9
  const args=['-hide_banner','-loglevel','error','-nostdin','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0']
  if(audio&&sound)args.push('-ss',String(start/fps),'-protocol_whitelist','file,pipe','-i',audio,'-map','0:v','-map','1:a:0','-af','apad','-c:a','aac','-b:a','192k','-ar','48000')
  args.push('-t',String(duration),'-c:v','libx264','-filter:v','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-crf','17','-preset','veryfast','-movflags','+faststart',file)
  const proc=spawn('ffmpeg',args,{stdio:['pipe','ignore','pipe']})
  let msg='',timer,closed=false,cursor=start,busy=false
  proc.stderr.on('data',chunk=>{msg=(msg+chunk).slice(-1500)})
  proc.stdin.on('error',e=>{msg+=e.message})
  const done=new Promise(resolve=>{proc.once('error',e=>{msg=e.message;resolve(-1)});proc.once('close',code=>{closed=true;resolve(code)})})
  const dispose=async()=>{
    clearTimeout(timer)
    if(!closed){
      // FFmpeg can block waiting for the first image even after SIGTERM.
      proc.stdin.destroy()
      proc.kill('SIGKILL')
    }
    await done
    await rm(folder,{recursive:true,force:true})
  }
  function refresh(){clearTimeout(timer);timer=setTimeout(()=>void dispose(),120000);timer.unref()}
  refresh()
  return {id,dispose,get expired(){return closed},async append(frame,buf){
    if(busy||frame!==cursor||frame>=end)fail('Expected frame '+cursor)
    if(buf.length<24||!buf.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))||buf.readUInt32BE(16)!==width||buf.readUInt32BE(20)!==height)fail('Unexpected PNG frame size')
    busy=true;refresh()
    await new Promise((resolve,reject)=>proc.stdin.write(buf,err=>err?reject(err):resolve()))
    busy=false
    if(++cursor<end)return null
    proc.stdin.end()
    if(await done)fail('Encode failed: '+msg)
    const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file],{encoding:'utf8'}))
    const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio')
    if(v?.codec_name!=='h264'||v.width!==width||v.height!==height||
       v.avg_frame_rate!==fps+'/1'||Number(v.nb_frames)!==end-start||
       !Number.isFinite(+v.duration)||Math.abs(Number(v.duration)-duration)>.001||
       audio&&sound&&(a?.codec_name!=='aac'||Math.abs(Number(a.duration)-duration)>.05))fail('Encoded file failed verification')
    return file
  }}
}
export async function openStudio(projectPath=demo,port=0) {
  const manifest=validate(JSON.parse(await readFile(projectPath,'utf8')))
  const files=new Map(),projectFolder=realpathSync(path.dirname(projectPath))
  const library=path.resolve(root,'../characters')
  const inside=(candidate,folder)=>{
    const relative=path.relative(folder,candidate)
    return relative!==''&&!relative.startsWith('..')&&!path.isAbsolute(relative)
  }
  // Only the command-line manifest determines what data the loopback host may serve.
  const register=(src,isAudio=false)=>{
    const ext=path.extname(src).toLowerCase()
    if(!(isAudio?['.mp3','.m4a','.wav','.ogg']:['.glb']).includes(ext)||/^([a-z]+:|\/|\\)/i.test(src))fail('Use relative GLB and audio paths.')
    const file=realpathSync(path.resolve(path.dirname(projectPath),src))
    if(!inside(file,projectFolder)&&(isAudio||!inside(file,library)))fail('Outside the project library: '+src)
    if(path.extname(file).toLowerCase()!==ext)fail('Media extension mismatch')
    for(const [url,other] of files)if(file===other)return url
    const url='/media/'+files.size+ext;files.set(url,file);return url
  }
  Object.keys(manifest.assets).forEach(id=>{manifest.assets[id]=register(manifest.assets[id])})
  const audio=manifest.audio?path.resolve(path.dirname(projectPath),manifest.audio):null
  if(audio)manifest.audio=register(manifest.audio,true)
  const encoderError=capability(audio)
  const publicFiles=new Map(['/index.html','/app.js','/timeline.js','/renderer.js','/styles.css'].map(p=>[p,path.join(root,'web',p)]))
  publicFiles.set('/inter.woff2',path.join(root,'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'))
  let active=null,starting=false,origin
  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; frame-ancestors 'none'; connect-src 'self' blob: data:")
    try {
      if('http://'+req.headers.host!==origin||req.headers.origin&&req.headers.origin!==origin){res.writeHead(403);res.end();return}
      const url=new URL(req.url,origin),p=url.pathname
      if(['GET','HEAD'].includes(req.method)){
        if(p==='/project.json'){
          res.setHeader('Content-Type','application/json')
          res.end(JSON.stringify({manifest,encoderError}));return
        }
        const file=files.get(p)||publicFiles.get(p==='/'?'/index.html':p)
        if(file)return await serveFile(req,res,file)
        if(/^\/three\/(build|examples\/jsm)\/[\w./-]+\.js$/.test(p)&&!p.includes('..'))return await serveFile(req,res,path.join(root,'node_modules',p))
      }
      if(req.method==='POST'&&req.headers.origin===origin&&req.headers['x-studio']==='1'){
        if(p==='/encode'){
          if(encoderError)fail(encoderError)
          if(starting||active&&!active.expired)fail('Another export is in progress')
          starting=true
          try{
            const config=JSON.parse(await body(req,2048))
            active=await encode(manifest,audio,config)
          }finally{starting=false}
          res.end(active.id);return
        }
        const [,action,job,f]=p.split('/')
        if(active&&job===active.id){
          const session=active
          if(action==='cancel'){await session.dispose();if(session===active)active=null;res.end();return}
          if(action==='frame'){
            try{
              const file=await session.append(Number(f),await body(req,12*1024*1024))
              if(!file){res.writeHead(204);res.end();return}
              res.on('close',()=>void session.dispose())
              if(session===active)active=null
              res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':(await stat(file)).size})
              createReadStream(file).on('error',()=>res.destroy()).pipe(res);return
            }catch(e){await session.dispose();if(session===active)active=null;throw e}
          }
        }
      }
      res.writeHead(404);res.end('Not found')
    } catch(e){
      if(!res.headersSent)res.writeHead(400)
      res.end(e.code==='ENOENT'?'Missing project resource':e.message)
    }
  })
  await new Promise((resolve,reject)=>{server.on('error',reject);server.listen(port,'127.0.0.1',resolve)})
  origin='http://127.0.0.1:'+server.address().port
  return {origin,manifest,async close(){server.close();server.closeAllConnections();await active?.dispose()}}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const app=await openStudio(process.argv[2]||demo,Number(process.env.PORT||4173))
  console.log('Shorts Studio: '+app.origin)
  for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>void app.close())
}
