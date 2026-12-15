import {validate,at} from './timeline.js'
import {encode,findEncoder} from './encode.js'
import {makeRenderer} from './renderer.js'

const $=id=>document.getElementById(id)
const text=(id,str)=>{$(id).textContent=str}
const two=n=>String(n).padStart(2,'0')
const status=s=>text('state',s)
function warn(e){console.error(e);text('notice',e.message);$('notice').hidden=false;status('Check project')}
async function json(file){
  const r=await fetch(file)
  if(!r.ok)throw Error('Could not open the project.')
  return r.json()
}
async function init(){
  const {projects}=await json('./project.json')
  const options=$('project'), requested=new URL(location.href).searchParams.get('project')
  const selected=projects.find(p=>p.id===requested)||projects[0]
  for(const p of projects)options.add(new Option(p.label,p.id,false,p===selected))
  options.disabled=projects.length===1
  options.onchange=()=>{
    const next=new URL(location.href);next.searchParams.set('project',options.value)
    location.assign(next)
  }
  const {manifest:m}=await json(selected.path)
  validate(m)
  await document.fonts.load('900 18px Inter').catch(()=>{})
  const canvas=$('screen')
  const count=new Set(Object.values(m.assets)).size
  if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL 2 is unavailable. Enable graphics acceleration in your browser, then reload.')
  const renderer=makeRenderer(m,canvas,n=>text('loaded',n+' / '+count+' assets loaded'))
  const {fps,frames}=m,last=frames-1,tc=f=>[Math.floor(f/fps/60),Math.floor(f/fps)%60,f%fps].map(two).join(':')
  let frame=0,showCC=!!m.captions?.length,playing=false,session=0,exporting=false,stop=false,shot
  document.title=m.title+' · Shorts Studio'
  text('total',tc(frames));text('count',two(m.shots.length))
  text('fps',fps+' fps');text('audio','Silent')
  $('sound').disabled=true;$('cc').disabled=!showCC
  const media=$('localTrack'), fileInput=$('audioFile'), choose=$('audioPick'), clear=$('audioClear')
  const audioNote='Choose local preview audio. It stays on this device.'
  let audioUrl
  function positionMedia(f){
    if(audioUrl&&Number.isFinite(media.duration))media.currentTime=Math.max(0,Math.min(media.duration,f/fps))
  }
  function setAudio(file){
    pause()
    if(audioUrl)URL.revokeObjectURL(audioUrl)
    audioUrl=file?URL.createObjectURL(file):undefined
    if(audioUrl)media.src=audioUrl
    else media.removeAttribute('src')
    media.load()
    choose.textContent=file?'Audio loaded':'Add audio'
    choose.title=file?file.name+' · Choose a different local file':audioNote
    clear.hidden=!file
    text('audio',file?'Local preview only':'Silent')
  }
  choose.onclick=()=>fileInput.click()
  clear.onclick=()=>{setAudio();choose.focus()}
  fileInput.onchange=()=>{const file=fileInput.files?.[0];fileInput.value='';if(file)setAudio(file)}
  media.onloadedmetadata=()=>{if(!playing)positionMedia(frame)}
  media.onerror=()=>{if(!audioUrl)return;setAudio();status('Could not play that audio file')}
  $('seek').max=last
  const width=Math.min(720,Math.ceil(Math.max(360,Math.min(canvas.clientWidth,canvas.clientHeight*9/16)*(devicePixelRatio||1))/18)*18)
  renderer.size(width)
  function timebar(f){
    frame=f
    $('seek').value=f;text('tc',tc(f));text('fr','Frame '+(f+1)+' / '+frames)
    $('marker').style.left=(100*f/last||0)+'%'
    const current=at(m.shots,f)
    if(current===shot)return
    shot=current
    const index=m.shots.indexOf(shot)
    text('shot',shot.title||'Shot '+(index+1))
    for(const id of ['cuts','bars'])Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-current',i===index?'true':'false'))
    $('cuts').children[index].scrollIntoView({block:'nearest'})
    $('cast').replaceChildren()
    const assets=[shot.stage,...new Set(shot.subjects.map(s=>s.asset))].filter(Boolean)
    for(const name of assets){const row=document.createElement('div');row.textContent=name;$('cast').append(row)}
  }
  async function draw(f){
    const n=Math.min(last,Math.max(0,Math.round(f)))
    if(await renderer.draw(n,showCC))timebar(n)
    else if(exporting)throw Error('The displayed frame changed.')
  }
  function playState(on){
    playing=on
    $('playicon').setAttribute('d',on?'M6 5h4v14H6ZM14 5h4v14h-4Z':'M6 4v16l14-8Z')
    $('play').setAttribute('aria-label',on?'Pause':'Play')
    status(on?'Playing':'Ready')
  }
  function pause(){
    session++;media.pause();positionMedia(frame);playState(false)
  }
  function seek(f){if(exporting)return;pause();positionMedia(Math.max(0,Math.min(last,Math.round(f))));return draw(f).catch(warn)}
  async function play(from=frame){
    if(exporting)return
    if(playing){pause();return}
    const sid=++session
    const start=from===last?0:from
    playState(true)
    let fallbackFrame=start,fallbackStart=performance.now(),usingAudio=Boolean(audioUrl)
    if(usingAudio){
      const loaded=Number.isFinite(media.duration)
      positionMedia(start)
      if(loaded&&start/fps>=media.duration)usingAudio=false
      else try{
        await media.play()
        if(session!==sid)return
        if(!loaded)positionMedia(start)
      }catch(e){
        if(session!==sid)return
        pause();status('Audio playback failed. Replace or remove the local file.');return
      }
    }
    async function tick(){
      if(session!==sid)return
      if(usingAudio&&media.ended){
        fallbackFrame=Math.max(start,media.currentTime*fps)
        fallbackStart=performance.now();usingAudio=false
      }
      const f=Math.floor(usingAudio?media.currentTime*fps+1e-5:fallbackFrame+(performance.now()-fallbackStart)*fps/1000)
      if(frame!==Math.min(f,last))await draw(f)
      if(session!==sid)return
      if(f>=frames){pause();status('Finished')}
      else requestAnimationFrame(()=>tick().catch(e=>{pause();warn(e)}))
    }
    return tick()
  }
  for(const [i,s] of m.shots.entries()){
    const b=document.createElement('button'),num=document.createElement('span'),title=document.createElement('strong'),time=document.createElement('small')
    num.textContent=two(i+1);title.textContent=s.title||'Shot '+(i+1);time.textContent=tc(s.start)
    b.append(num,title,time);b.onclick=()=>seek(s.start);$('cuts').append(b)
    const block=document.createElement('div');block.style.flex=String(s.end-s.start)+' 1 0px'
    const n=document.createElement('b'),caption=document.createElement('span')
    n.textContent=two(i+1);caption.textContent='   '+title.textContent
    block.append(n,caption);$('bars').append(block)
  }
  for(let i=0;i<=8;i++){
    const tick=document.createElement('span');tick.textContent=tc(Math.round(frames*i/8));$('ticks').append(tick)
  }
  function cc(){
    text('subs',showCC?'Burned in':'Off')
    $('cc').setAttribute('aria-pressed',String(showCC))
  }
  cc()
  $('cc').onclick=()=>{if(exporting)return;showCC=!showCC;cc();draw(frame).catch(warn)}
  $('seek').oninput=e=>seek(+e.target.value)
  $('play').onclick=()=>play().catch(warn)
  $('replay').onclick=()=>{pause();play(0).catch(warn)}
  $('prev').onclick=()=>seek(frame-1);$('next').onclick=()=>seek(frame+1)
  document.onkeydown=e=>{
    if($('output').open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input')||exporting)return
    const key={Space:'play',ArrowLeft:'prev',ArrowRight:'next',Home:'replay'}[e.code]
    if(key){e.preventDefault();$(key).click()}
  }
  const btn=$('export'),modal=$('output'),size=$('resolution'),picker=$('sizePicker')
  const configs=new Map()
  let previous
  function modalView({saved,issue}={}){
    const ready=!!saved
    $('heading').textContent=ready?'Video ready':issue?'Export failed':'Export video'
    $('details').textContent=issue|| (ready? saved.width+' × '+saved.height+' · '+saved.frames+' frames · '+(saved.size/1e6).toFixed(2)+' MB':
      'Silent MP4 · '+fps+' fps · '+(frames/fps).toFixed(2)+' s'+(showCC?' · Captions included':'')+(audioUrl?' · Local audio is preview only':''))
    $('size').hidden=ready||!configs.size
    $('go').hidden=ready||!configs.size
    $('fallback').hidden=ready||Boolean(configs.size&&!issue)
    $('save').hidden=!ready
    if(ready){
      if(previous)URL.revokeObjectURL(previous)
      previous=saved.url
      $('save').href=saved.url
      $('save').download=m.title.replace(/[^A-Za-z0-9_-]+/g,'-')+'.mp4'
    }
    picker.value=size.value
    if(!modal.open)modal.showModal()
  }
  async function render({width:out=+size.value,start=0,end=frames,shadows=true}={}){
    if(exporting)throw Error('Already exporting.')
    const config=configs.get(out)
    if(!config)throw Error('Unsupported H.264 size.')
    if(!Number.isInteger(start)||!Number.isInteger(end)||end>frames||start<0||start>=end)throw Error('Invalid export range.')
    pause();exporting=true;stop=false;$('notice').hidden=true
    btn.lastElementChild.textContent='Cancel'
    document.querySelector('main').inert=true;document.querySelector('footer').inert=true
    options.disabled=true;choose.disabled=true;clear.disabled=true
    const restore=frame
    try{
      status('Preparing export')
      renderer.size(out);renderer.shadows(shadows)
      const saved=await encode({config,canvas,start,end,draw,cancelled:()=>stop,progress:(done,total)=>{
        const percent=Math.floor(100*done/total)+'%'
        status(done===total?'Checking MP4':'Exporting '+percent)
        btn.lastElementChild.textContent='Cancel · '+percent
      }})
      status('Video checked')
      modalView({saved})
      return saved.size
    }finally{
      renderer.size(width);renderer.shadows(true);exporting=false
      document.querySelector('main').inert=false;document.querySelector('footer').inert=false
      options.disabled=projects.length===1;choose.disabled=false;clear.disabled=false
      btn.lastElementChild.textContent='Export MP4'
      await draw(restore)
    }
  }
  btn.onclick=()=>{if(exporting){stop=true;return}pause();modalView()}
  $('go').onclick=()=>{
    size.value=picker.value;modal.close()
    render().catch(e=>{if(stop)status('Canceled');else{status('Ready');modalView({issue:e.message})}})
  }
  const requestedFrame=new URL(location.href).searchParams.get('frame')
  const startFrame=requestedFrame!==null&&/^\d+$/.test(requestedFrame)?Number(requestedFrame):0
  await draw(Number.isSafeInteger(startFrame)&&startFrame<frames?startFrame:0)
  choose.disabled=false
  status('Ready')
  await Promise.all(Array.from(size.options,async o=>{
    const config=await findEncoder(+o.value,fps)
    if(config)configs.set(+o.value,config)
    else o.disabled=true
  }))
  picker.replaceChildren(...Array.from(size.options,o=>o.cloneNode(true)))
  if(!configs.has(+size.value))size.value=Array.from(size.options).find(o=>!o.disabled)?.value||''
  size.disabled=!configs.size
  btn.disabled=false
  if(!configs.size)btn.lastElementChild.textContent='Export options'
  window.studio={render,seek,play,pause,stats:renderer.stats,get frame(){return frame},frames,fps}
}
init().catch(warn)

