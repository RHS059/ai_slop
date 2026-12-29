import * as T from '../vendor/three.module.min.js'
import {loadWorld} from '../egghead-review/core.mjs?v=11'
import {film} from './film.mjs?v=47'
import {chapters,lines,duration} from './script.mjs?v=43'
const el=q=>document.querySelector(q)
const nav=el('nav'),sel=el('select'),play=el('#play'),range=el('input'),status=el('#status')
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
let t=Math.max(0,Math.min(duration,Number(new URL(location.href).searchParams.get('frame'))/24||0))
let playing=false,last=-1,show,stamp=0
chapters.forEach(([s,title],i)=>{
 const b=document.createElement('button'),tag=document.createElement('time')
 tag.textContent=fmt(s)
 b.append(tag,title)
 b.onclick=()=>seek(s)
 nav.append(b)
 sel.add(new Option(fmt(s)+'   '+title,String(i)))
})
sel.onchange=()=>seek(chapters[+sel.value][0])
function draw(){
 show?.(t)
 range.value=String(t)
 el('#counter').textContent=fmt(t)+' / '+fmt(duration)
 const i=chapters.findLastIndex(c=>c[0]<=t)
 if(i!==last){
  if(last!==-1)nav.children[last].removeAttribute('aria-current')
  last=i;sel.value=String(i)
  const b=nav.children[i]
  b.setAttribute('aria-current','true')
  if(b.offsetTop<nav.scrollTop||b.offsetTop+b.offsetHeight>nav.scrollTop+nav.clientHeight)b.scrollIntoView({block:'nearest'})
 }
 const active=lines.filter(c=>t>=c[0]&&t<c[1])
 for(const [q,fx] of [['figcaption',false],['output',true]]){
  const c=active.find(c=>(c[2]==='S')===fx),node=el(q),str=c?c[3].replaceAll('|','\n'):''
  if(str!==node.textContent)node.textContent=str
  node.style.color=fx?'#ffe1a4':c?.[2]==='D'?'#fff0bc':'#fff'
 }
}
function seek(s){t=Math.min(duration,Math.max(0,s));stamp=performance.now();draw()}
function step(now){
 if(!playing)return
 t=Math.min(duration,t+Math.min(.16,Math.max(0,(now-stamp)*.001)))
 stamp=now;draw()
 if(t>=duration)stop()
 else requestAnimationFrame(step)
}
function stop(){playing=false;play.textContent=t>=duration?'Replay':'Play'}
function toggle(){
 if(!show)return
 if(playing){stop();return}
 if(t>=duration)seek(0)
 stamp=performance.now();playing=true;play.textContent='Pause';requestAnimationFrame(step)
}
play.onclick=toggle
range.oninput=()=>seek(+range.value)
el('#prev').onclick=()=>seek(chapters[Math.max(0,last-1)][0])
el('#next').onclick=()=>seek(chapters[Math.min(last+1,chapters.length-1)][0])
addEventListener('keydown',e=>{
 if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();stop();seek(t+(e.code==='ArrowLeft'?-1:1)/24)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
async function read(key){
 const url=new URL((key.startsWith('air/')?'../hide-and-seek/':'../egghead-review/')+key+'.pack'+(key==='air/mobile.bin'?'?v=47':''),import.meta.url)
 const res=await fetch(url)
 if(!res.ok)throw Error('Could not load '+key)
 const stream=res.body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).arrayBuffer()
}
try{
 const renderer=new T.WebGLRenderer({canvas:el('canvas'),antialias:true,alpha:false,preserveDrawingBuffer:true})
 renderer.setSize(540,960,false)
 const world=await loadWorld(T,'station',read)
 status.textContent='Setting up the cast…'
 show=await film(T,world,read,renderer)
 draw();status.hidden=true;play.disabled=false
}catch(e){console.error(e);status.textContent='Preview unavailable. '+e.message}

