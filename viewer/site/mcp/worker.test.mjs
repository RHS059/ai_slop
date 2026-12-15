import assert from 'node:assert/strict'
import test from 'node:test'
import {makeWorker} from './worker.mjs'
const map=new Map()
const DB={prepare:sql=>({bind:(user,value)=>({
 first:async()=>map.get(user)??null,
 run:async()=>{
  assert.match(sql,/ON CONFLICT/)
  const row=map.get(user)??{light:'both',palette:'rgb',bounced:1}
  map.set(user,sql.includes('SET palette')?{...row,palette:value}:sql.includes('SET bounced')?{...row,bounced:value}:{...row,light:value})
 }
})})}
const fixture={benchmark:{id:'benchmark',title:'Holiday',frames:10,fps:30,shots:[{index:0,start:0,end:10}]}}
const worker=makeWorker(fixture,{origin:'https://private.example'})
const request=(method,params,who='a')=>worker.fetch(new Request('https://private.example/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),headers:who?{'oai-authenticated-user-id':who}:{}}),{DB}).then(r=>r.json())
const tool=(name,args,who)=>request('tools/call',{name,arguments:args},who).then(r=>r.result)
test('MCP discover and list',async()=>{
 assert.deepEqual((await request('server/discover')).result.supportedVersions,['2026-07-28'])
 assert.equal((await request('tools/list')).result.tools.length,7)
 assert.equal((await tool('list_projects',{})).structuredContent.projects[0].shot_count,1)
})
test('open exact shot and reject out of range / mixed addressing',async()=>{
 assert.equal((await tool('open_shot',{project:'benchmark',frame:9})).structuredContent.url,'https://private.example/?project=benchmark&frame=9')
 assert.equal((await tool('open_shot',{project:'benchmark',frame:10})).isError,true)
 assert.equal((await tool('open_shot',{project:'benchmark',frame:1,shot:0})).isError,true)
})
test('authenticated mutation and read back isolated state without browser',async()=>{
 assert.equal((await tool('set_lighting_test',{light:'top'},null)).isError,true)
 assert.equal((await tool('set_lighting_test',{light:'window'})).structuredContent.url,'https://private.example/lighting-lab/?light=window&palette=rgb&bounce=on')
 assert.equal((await tool('get_lighting_test',{})).structuredContent.light,'window')
 assert.equal((await tool('get_lighting_test',{},'b')).structuredContent.light,'both')
 assert.equal((await tool('set_lighting_test',{light:'external'})).isError,true)
})
test('wall palette updates without resetting the light',async()=>{
 await tool('set_lighting_test',{light:'window'},'color')
 assert.equal((await tool('set_room_palette',{palette:'neutral'},'color')).structuredContent.light,'window')
 const result=(await tool('set_room_palette',{palette:'rgb'},'color')).structuredContent
 assert.equal(result.palette,'rgb')
 assert.equal(result.settings.walls.window,'#4b9b57')
 assert.equal((await tool('set_room_palette',{palette:'anything'},'color')).isError,true)
 assert.equal((await tool('get_lighting_test',{},'unrelated')).structuredContent.palette,'rgb')
})
test('managed assets fallback',async()=>{
 const response=await worker.fetch(new Request('https://private.example/models/cast/red.glb'),{ASSETS:{fetch:r=>new Response(new URL(r.url).pathname)}})
 assert.equal(await response.text(),'/models/cast/red.glb')
})
test('saved setting is read by the room default API',async()=>{
 await tool('set_lighting_test',{light:'top'},'room')
 const res=await worker.fetch(new Request('https://private.example/api/lighting',{headers:{'oai-authenticated-user-id':'room'}}),{DB})
 assert.equal(res.headers.get('cache-control'),'private, no-store')
 assert.equal((await res.json()).light,'top')
 const anon=await worker.fetch(new Request('https://private.example/api/lighting'),{DB})
 assert.equal(anon.status,401)
})

test('bounced-light command keeps light choice and persists strict boolean',async()=>{
 await tool('set_lighting_test',{light:'window'},'gi')
 const a=await tool('set_bounced_light',{enabled:false},'gi')
 assert.equal(a.structuredContent.bounced_light,false)
 assert.equal(a.structuredContent.settings.max_diffuse_bounces,0)
 assert.match(a.structuredContent.url,/light=window.*bounce=off/)
 assert.equal((await tool('set_bounced_light',{enabled:'false'},'gi')).isError,true)
 assert.equal((await tool('get_lighting_test',{},'gi')).structuredContent.light,'window')
})
