const V='2026-07-28'
const projectEnum=['benchmark','demo']
const lightEnum=['top','window','both']
const paletteEnum=['neutral','rgb']
const schema=(properties={},required=[])=>({type:'object',properties,required,additionalProperties:false})
const type=(name,description,inputSchema,write=false)=>({name,description,inputSchema,annotations:{readOnlyHint:!write,destructiveHint:false,idempotentHint:true,openWorldHint:false}})
const p={project:{type:'string',enum:projectEnum}}
const light={light:{type:'string',enum:lightEnum}}
const tools=[
 type('list_projects','List animation projects, with numeric shot counts and timeline length.',schema()),
 type('inspect_project','Inspect an exact project and its shot boundaries. Does not include scripts, audio or captions.',schema(p,['project'])),
 type('open_shot','Resolve a frame-addressed Shorts Studio link. Shot and frame numbers are zero-based.',schema({...p,shot:{type:'integer',minimum:0},frame:{type:'integer',minimum:0}},['project'])),
 type('get_lighting_test','Get current private calibration setting and the room link.',schema()),
 type('set_lighting_test','Set and save the private calibration light. Returns the exact room view URL.',schema(light,['light']),true),
 type('set_bounced_light','Turn indirect diffuse light on or off without changing the light sources, palette or camera.',schema({enabled:{type:'boolean'}},['enabled']),true),
 type('set_room_palette','Set the room walls to neutral or to red back, green window, and blue right. Keeps the selected lights.',schema({palette:{type:'string',enum:paletteEnum}},['palette']),true)
]
const json=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'private, no-store'}})
const ok=(id,result)=>json({jsonrpc:'2.0',id,result})
const err=(id,code,message)=>json({jsonrpc:'2.0',id,error:{code,message}})
const msg=(data,isError=false)=>({content:[{type:'text',text:typeof data==='string'?data:JSON.stringify(data)}],...(typeof data==='object'?{structuredContent:data}:{}),...(isError?{isError:true}:{})})
function check(x,s) {
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Arguments must be an object.')
 for(const key of s.required)if(!Object.hasOwn(x,key))throw Error('Missing '+key+'.')
 for(const [key,v] of Object.entries(x)){
  if(!Object.hasOwn(s.properties,key))throw Error('Unknown argument: '+key+'.')
  const r=s.properties[key]
  if(r.enum&&!r.enum.includes(v))throw Error('Invalid '+key+'.')
  if(r.type==='boolean'&&typeof v!=='boolean')throw Error(key+' must be boolean.')
  if(r.type==='integer'&&(!Number.isSafeInteger(v)||v<r.minimum))throw Error(key+' must be a non-negative integer.')
 }
}
export function makeWorker(projects,{origin}={}){
 const base=new URL(origin)
 const href=(path,query)=>{const u=new URL(path,base);for(const [k,v] of Object.entries(query))u.searchParams.set(k,String(v));return u.href}
 const lab=(light,palette='rgb',bounced=true)=>({
  light,palette,bounced_light:bounced,url:href('/lighting-lab/',{light,palette,bounce:bounced?'on':'off'}),light_modes:lightEnum,
  test:'Diffuse sphere and chrome sphere in a four-wall room',
  settings:{
   overhead:{enabled:light!=='window',type:'sampled rectangular emitter',size_m:[2.1,1.12],radiance_linear_rgb:[20,19.3,18.4]},
   window:{enabled:light!=='top',type:'directional sunlight clipped by the window opening',direction_to_source:[-.88,.31,.19],sun_linear_rgb:[3.8,3.55,3.12],sky_linear_rgb:[.27,.33,.46],opening_m:[3.95,2.85]},
   ambient_lamp:false,external_hdri:false,transport:'progressive path tracing',max_diffuse_bounces:bounced?6:0,
   walls:palette==='rgb'?{back:'#c84842',window:'#4b9b57',right:'#4d74bb',fourth:'#bababa'}:{all:'#bababa'},
   matte:{metalness:0,roughness:1},chrome:{metalness:1,roughness:0,reflection:'traced reflection rays'}
  }
 })
 const user=request=>{
  const key=request.headers.get('oai-authenticated-user-id')
  return key&&key.length<=180?key:null
 }
 const lighting=async(account,env)=>{
  if(!env.DB)return {...lab('both'),persisted:false}
  const saved=await env.DB.prepare('SELECT light, palette, bounced FROM calibration_settings WHERE user_id = ?').bind(account).first()
  return {...lab(lightEnum.includes(saved?.light)?saved.light:'both',paletteEnum.includes(saved?.palette)?saved.palette:'rgb',saved?.bounced!==0),persisted:Boolean(saved)}
 }
 const mcp=async(request,env)=>{
  if(request.method==='GET')return new Response('Streamable HTTP POST only.',{status:405,headers:{Allow:'POST'}})
  if(request.method!=='POST')return new Response('Method not allowed.',{status:405,headers:{Allow:'POST'}})
  const account=user(request)
  const bodyText=await request.text()
  if(bodyText.length>32_768)return err(null,-32600,'Request too large.')
  let requestBody
  try{requestBody=JSON.parse(bodyText)}catch{return err(null,-32700,'Invalid JSON.')}
  if(!requestBody||Array.isArray(requestBody)||requestBody.jsonrpc!=='2.0'||typeof requestBody.method!=='string')return err(null,-32600,'Invalid JSON-RPC request.')
  const {id,method,params={}}=requestBody
  if(method.startsWith('notifications/'))return new Response(null,{status:202})
  if(method==='ping')return ok(id,{})
  if(method==='server/discover')return ok(id,{supportedVersions:[V],capabilities:{tools:{}},serverInfo:{name:'shorts-studio',version:'1.0.0'}})
  if(method==='initialize')return ok(id,{protocolVersion:params.protocolVersion||'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'shorts-studio',version:'1.0.0'}})
  if(method==='tools/list')return ok(id,{tools})
  if(method!=='tools/call')return err(id,-32601,'Unknown method.')
  const tool=tools.find(t=>t.name===params?.name)
  if(!tool)return err(id,-32602,'Unknown tool.')
  if(!account)return ok(id,msg('Sign in to Shorts Studio before running tools.',true))
  try{
   const args=params.arguments??{}
   check(args,tool.inputSchema)
   let response
   if(tool.name==='list_projects')response={projects:Object.values(projects).map(({shots,...rest})=>({...rest,shot_count:shots.length}))}
   if(tool.name==='inspect_project'){
    const {shots,...rest}=projects[args.project]
    response={...rest,shots}
   }
   if(tool.name==='open_shot'){
    const project=projects[args.project]
    if(args.frame!==undefined&&args.shot!==undefined)throw Error('Supply a frame or a shot, not both.')
    if(args.shot!==undefined&&args.shot>=project.shots.length)throw Error('Shot is out of range.')
    const frame=args.frame??project.shots[args.shot??0].start
    if(frame>=project.frames)throw Error('Frame is out of range.')
    const shot=project.shots.find(x=>x.start<=frame&&frame<x.end)
    response={project:project.id,frame,time_seconds:frame/project.fps,shot,url:href('/',{project:project.id,frame})}
   }
   if(tool.name==='get_lighting_test'){
    try{response=await lighting(account,env)}
    catch{return ok(id,msg('Calibration storage is unavailable.',true))}
   }
   if(tool.name==='set_lighting_test'){
    if(!env.DB)return ok(id,msg('Calibration storage is unavailable.',true))
    {
     try{await env.DB.prepare('INSERT INTO calibration_settings (user_id, light) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET light = excluded.light').bind(account,args.light).run()}
     catch{return ok(id,msg('The calibration setting could not be saved.',true))}
    }
    response=await lighting(account,env)
   }
   if(tool.name==='set_bounced_light'){
    if(!env.DB)return ok(id,msg('Calibration storage is unavailable.',true))
    await env.DB.prepare("INSERT INTO calibration_settings (user_id, light, bounced) VALUES (?, 'both', ?) ON CONFLICT(user_id) DO UPDATE SET bounced = excluded.bounced").bind(account,+args.enabled).run()
    response=await lighting(account,env)
   }
   if(tool.name==='set_room_palette'){
    if(!env.DB)return ok(id,msg('Calibration storage is unavailable.',true))
    await env.DB.prepare("INSERT INTO calibration_settings (user_id, light, palette) VALUES (?, 'both', ?) ON CONFLICT(user_id) DO UPDATE SET palette = excluded.palette").bind(account,args.palette).run()
    response=await lighting(account,env)
   }
   return ok(id,msg(response))
  }catch(e){return ok(id,msg(typeof e?.message==='string'?e.message:'Command failed.',true))}
 }
 return {async fetch(request,env={}){
  const path=new URL(request.url).pathname
  if(path==='/mcp')return mcp(request,env)
  if(path==='/api/lighting'){
   if(request.method!=='GET')return new Response('Method not allowed.',{status:405,headers:{Allow:'GET'}})
   const account=user(request)
   if(!account)return json({message:'Sign in to Shorts Studio.'},401)
   try{return json(await lighting(account,env))}
   catch{return json({message:'Calibration storage is unavailable.'},503)}
  }
  if(env.ASSETS?.fetch)return env.ASSETS.fetch(request)
  return new Response('Not found',{status:404})
 }}
}
