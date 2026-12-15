import {chromium} from 'playwright-core'
import {openStudio,demo} from '../server.js'
import {access} from 'node:fs/promises'
import {parseArgs} from 'node:util'

const {values:v}=parseArgs({options:{
  project:{type:'string'}, out:{type:'string',default:'short.mp4'},
  width:{type:'string',default:'720'}, start:{type:'string',default:'0'},
  end:{type:'string'}, browser:{type:'string'}, draft:{type:'boolean'}, mute:{type:'boolean'},
  screenshot:{type:'string'}
}})
const browserPath=v.browser||process.env.CHROME_BIN
if(browserPath)await access(browserPath)
const app=await openStudio(v.project||demo)
let browser
try{
  const config={start:Number(v.start),end:Number(v.end??app.manifest.frames),width:Number(v.width),shadows:!v.draft,sound:!v.mute}
  browser=await chromium.launch({executablePath:browserPath,channel:browserPath?undefined:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const p=await browser.newPage({viewport:{width:1360,height:900},acceptDownloads:true})
  p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await p.goto(app.origin)
  await p.waitForFunction(()=>window.studio||!document.querySelector('#notice').hidden)
  const err=await p.locator('#notice').textContent()
  if(err)throw Error(err)
  await p.evaluate(f=>studio.seek(f),config.start)
  if(v.screenshot)await p.screenshot({path:v.screenshot})
  console.log('Encoding',config)
  const download=p.waitForEvent('download',{timeout:0}).catch(()=>null)
  let now=0
  const timer=setInterval(async()=>{try{const frame=await p.evaluate(()=>studio.frame);if(now!==frame){now=frame;console.log('Frame',frame,'of',config.end)}}catch{}},10000)
  try{
    const size=await p.evaluate(options=>studio.render(options),config)
    const mp4=await download
    if(!mp4)throw Error('No MP4 download')
    await mp4.saveAs(v.out)
    console.log('Verified',config.end-config.start,'frames,',size,'bytes:',v.out)
  }finally{clearInterval(timer)}
} finally {await browser?.close();await app.close()}
