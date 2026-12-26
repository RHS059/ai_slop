// Each edit session gets an independent draft. Old localStorage projects remain
// readable and the shipped templates are never used as a writable store.
const dbName='shorts-studio-local', storeName='projects', legacyKey='shorts-studio-workbench-v1'
let opening
function database(){
  if (!opening) opening=new Promise((resolve,reject)=>{
    const open=indexedDB.open(dbName,1)
    open.onupgradeneeded=()=>open.result.createObjectStore(storeName,{keyPath:'id'})
    open.onsuccess=()=>{const db=open.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)}
    open.onerror=()=>reject(open.error)
    open.onblocked=()=>reject(Error('Close other Studio tabs and try saving again.'))
  }).catch(e=>{opening=null;throw e})
  return opening
}
async function transaction(write,run){
  const db=await database()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(storeName,write?'readwrite':'readonly')
    const req=run(tx.objectStore(storeName))
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error||Error('Draft save interrupted'))
  })
}
export const draftId=()=>crypto.randomUUID()
export const saveDraft=(id,project)=>transaction(true,s=>s.put({id,project,updated:Date.now()}))
export async function getDraft(id){
  if(id==='legacy')return JSON.parse(localStorage.getItem(legacyKey))
  return (await transaction(false,s=>s.get(id)))?.project
}
export async function drafts(){
  const list=(await transaction(false,s=>s.getAll())).sort((a,b)=>b.updated-a.updated).map(({id,project,updated})=>({id,title:project.title,updated}))
  try{const p=await getDraft('legacy');if(p)list.push({id:'legacy',title:p.title,updated:0})}catch{}
  return list
}
