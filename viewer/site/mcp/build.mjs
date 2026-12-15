import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const [dist,origin]=process.argv.slice(2)
if(!dist||!origin||!/^https:\/\/[^/]+$/.test(origin))throw Error('Usage: node build.mjs /absolute/path/to/dist https://your-site-host')
const client=existsSync(join(dist,'client','project.json'))?join(dist,'client'):dist
const p=JSON.parse(readFileSync(join(client,'project.json'))).projects
const projects=Object.fromEntries(p.map(({id,path})=>{
 const {manifest:m}=JSON.parse(readFileSync(join(client,path)))
 return [id,{id,title:m.title,frames:m.frames,fps:m.fps,shots:m.shots.map((s,index)=>({index,title:s.title,start:s.start,end:s.end}))}]
}))
const source=readFileSync(new URL('./worker.mjs',import.meta.url),'utf8')
const target=join(dist,'server')
mkdirSync(target,{recursive:true})
writeFileSync(join(target,'index.js'),source+'\nexport default makeWorker('+JSON.stringify(projects)+','+JSON.stringify({origin})+');\n')
