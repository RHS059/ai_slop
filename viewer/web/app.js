import {validate,at} from './timeline.js'
import {makeRenderer} from './renderer.js'

const $=id=>document.getElementById(id)
const text=(id,str)=>{$(id).textContent=str}
const two=n=>String(n).padStart(2,'0')
const status=s=>text('state',s)
function warn(e){console.error(e);text('notice',e.message);$('notice').hidden=false;status('Check project')}
async function send(url,body){
  const res=await fetch(url,{method:'POST',headers:{'X-Studio':'1'},body})
  if(!res.ok)throw new Error(await res.text()||'Export failed')
  return res
}
async function init(){
  const {manifest:m,encoderError}=await(await fetch('/project.json')).json()
  validate(m)
  await document.fonts.load('900 18px Inter')
  const canvas=$('screen')
  const count=new Set(Object.values(m.assets)).size
  const renderer=makeRenderer(m,canvas,n=>text('loaded',n+' / '+count+' assets loaded'))
  const {fps,frames}=m,last=frames-1,tc=f=>[Math.floor(f/fps/60),Math.floor(f/fps)%60,f%fps].map(two).join(':')
  let frame=0,showCC=!!m.captions?.length,playing=false,session=0,exporting=false,stop=false,shot
  const audio=m.audio?new Audio(m.audio):null
  document.title=m.title+' · Shorts Studio';text('title',m.title)
  text('total',tc(frames));text('count',two(m.shots.length))
  text('fps',fps+' fps');text('audio',audio?'AAC':'None')
  $('sound').disabled=!audio;$('cc').disabled=!showCC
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
  }
  function playState(on){
    playing=on
    $('playicon').setAttribute('d',on?'M6 5h4v14H6ZM14 5h4v14h-4Z':'M6 4v16l14-8Z')
    $('play').setAttribute('aria-label',on?'Pause':'Play')
    status(on?'Playing':'Ready')
  }
  function pause(){
    session++;audio?.pause();playState(false)
  }
  function seek(f){if(exporting)return;pause();return draw(f).catch(warn)}
  async function play(from=frame){
    if(exporting)return
    if(playing){pause();return}
    const sid=++session
    const start=from===last?0:from
    playState(true)
    if(audio){audio.currentTime=start/fps;try{await audio.play()}catch{pause();warn(new Error('Cannot preview audio. Check the source file.'));return}}
    const begin=performance.now()
    async function tick(){
      if(session!==sid)return
      const f=Math.floor(audio&&!audio.ended?audio.currentTime*fps:start+(performance.now()-begin)*fps/1000)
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
  $('sound').onclick=()=>{audio.muted=!audio.muted;$('sound').setAttribute('aria-pressed',String(!audio.muted))}
  $('seek').oninput=e=>seek(+e.target.value)
  $('play').onclick=()=>play().catch(warn)
  $('replay').onclick=()=>{pause();play(0).catch(warn)}
  $('prev').onclick=()=>seek(frame-1);$('next').onclick=()=>seek(frame+1)
  document.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input')||exporting)return
    const key={Space:'play',ArrowLeft:'prev',ArrowRight:'next',Home:'replay'}[e.code]
    if(key){e.preventDefault();$(key).click()}
  }
  const btn=$('export')
  if(encoderError)btn.title=encoderError
  async function render({width:out=+$('resolution').value,start=0,end=frames,sound=!!audio,shadows=true}={}){
    if(exporting||encoderError)throw Error(encoderError||'Export in progress')
    pause();exporting=true;stop=false;$('notice').hidden=true
    btn.lastElementChild.textContent='Cancel'
    document.querySelector('main').inert=true;document.querySelector('footer').inert=true
    let job
    const restore=frame
    try{
      status('Starting encoder')
      job=await(await send('/encode',JSON.stringify({width:out,start,end,sound}))).text()
      renderer.size(out);renderer.shadows(shadows)
      for(let f=start;f<end;f++){
        if(stop)throw Error('Export canceled')
        await draw(f)
        const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
        const res=await send('/frame/'+job+'/'+f,png)
        const progress=Math.floor(100*(f-start+1)/(end-start))+'%'
        status('Rendering '+progress);btn.lastElementChild.textContent='Cancel · '+progress
        if(f===end-1){
          if(res.headers.get('Content-Type')!=='video/mp4')throw Error('Missing MP4 response')
          const blob=await res.blob()
          job=null;status('Verified MP4')
          const a=document.createElement('a')
          a.href=URL.createObjectURL(blob);a.download=m.title.replace(/[^A-Za-z0-9_-]+/g,'-')+'.mp4';a.click()
          setTimeout(()=>URL.revokeObjectURL(a.href),60000)
          return blob.size
        }
      }
    }finally{
      if(job)await send('/cancel/'+job).catch(()=>{})
      renderer.size(width);renderer.shadows(true);exporting=false
      document.querySelector('main').inert=false;document.querySelector('footer').inert=false
      btn.lastElementChild.textContent='Export MP4'
      await draw(restore)
    }
  }
  btn.onclick=()=>{if(exporting){stop=true;return}render().catch(e=>stop?status('Canceled'):warn(e))}
  await draw(0)
  status(encoderError||'Ready');btn.disabled=!!encoderError
  window.studio={render,seek,play,pause,stats:renderer.stats,get frame(){return frame},frames,fps}
}
init().catch(warn)
