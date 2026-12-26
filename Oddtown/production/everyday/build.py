"""Build an independent Oddtown studio from the read-only week-2026-12-28 source."""
from pathlib import Path
import json, struct, shutil, sys, re, hashlib
HERE=Path(__file__).resolve().parent
read=lambda f:json.loads(f.read_text(encoding='utf-8'))
def save(path,value):
    path.write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
def change(path,before,after):
    text=path.read_text()
    assert text.count(before)==1,(path,before)
    path.write_text(text.replace(before,after))

def unpack(path):
    raw=path.read_bytes()
    magic,version,n,jlen,jk=struct.unpack_from('<4sIII4s',raw)
    assert (magic,version,n,jk)==(b'glTF',2,len(raw),b'JSON')
    g=json.loads(raw[20:20+jlen])
    assert len(g['buffers'])==1 and not g.keys() & {'animations','skins','images','extensionsRequired'}
    return g,raw[28+jlen:]

def pack(path,g,body):
    head=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode()
    head+=b' '*(-len(head)%4)
    body+=bytes(-len(body)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(head)+len(body)+28,len(head),b'JSON')+head+struct.pack('<I4s',len(body),b'BIN\0')+body)

def location(source,dest,loc):
    """Prune stage nodes, meshes, accessors and binary blocks, then recenter."""
    g,data=unpack(source)
    assert len(g['scenes'])==1
    omit={'town':r'^(Signs \||DistrictGate|District\.Sign)',
          'shelter':r'^(gate\.|Gate\.|Shelter\.Pillars|Shelter\.Fence)','hall':r'^(Signs \||KeyBox\.|Counter\.)'}[loc['source']]
    if loc.get('omit'):omit+='|'+loc['omit']
    def remap(table,ids):
        keep=sorted(set(ids))
        g[table]=[g[table][i] for i in keep]
        return {old:new for new,old in enumerate(keep)}
    nodes=remap('nodes',[i for i,n in enumerate(g['nodes']) if not re.search(omit,n['name'])])
    roots=[nodes[n] for n in g['scenes'][0]['nodes'] if n in nodes]
    meshes=remap('meshes',[n['mesh'] for n in g['nodes'] if 'mesh' in n])
    for n in g['nodes']:
        if 'mesh' in n:n['mesh']=meshes[n['mesh']]
        if 'children' in n:n['children']=[nodes[c] for c in n['children']]
    attrs=[a for m in g['meshes'] for p in m['primitives'] for a in [p['attributes'],p]]
    refs=[(d,k) for d in attrs for k in d if k=='indices' or k.isupper()]
    acc=remap('accessors',[d[k] for d,k in refs])
    for d,k in refs:d[k]=acc[d[k]]
    views=remap('bufferViews',[a['bufferView'] for a in g['accessors']])
    for a in g['accessors']:
        assert not 'sparse' in a
        a['bufferView']=views[a['bufferView']]
    body=bytearray()
    for view in g['bufferViews']:
        start=view.get('byteOffset',0)
        view['byteOffset']=len(body)
        body+=data[start:start+view['byteLength']]
        body+=bytes(-len(body)%4)
    g['buffers'][0]['byteLength']=len(body)
    if loc.get('terrain') and loc['source']=='town':
        from grade import reshape
        g['scenes'][0]['nodes']=roots
        reshape(g,body,loc['terrain'])
    x,y,z=loc['anchor']
    g['scenes'][0]['nodes']=[len(g['nodes'])]
    g['nodes'].append({'name':'Map origin','translation':[-x,-y,-z],'children':roots})
    pack(dest,g,bytes(body))

def build(source,out):
    assert not out.exists(),'Choose a fresh destination directory'
    assert source.is_dir() and source not in out.parents and out not in source.parents
    assert (source/'week/T21/project.json').is_file()
    for f,h in read(source/'checksums.json').items():
        if hashlib.sha256((source/f).read_bytes()).hexdigest()!=h:raise ValueError('Source version mismatch in '+f)
    root=out/'key/studio';week=out/'week';mod=root/'models'
    shutil.copytree(source/'key',out/'key',ignore=shutil.ignore_patterns('week','node_modules','*.node'))
    shutil.copytree(source/'engine',out/'engine',ignore=shutil.ignore_patterns('*.node'))
    shutil.copytree(source/'week/fonts',week/'fonts')
    for f in ('core.mjs','shapes.mjs','kit.mjs'):shutil.copy2(source/'week'/f,week/f)
    for f in ('package.json','requirements.txt'):shutil.copy2(source/f,out/f)
    (mod/'week').mkdir()
    (mod/'places').mkdir()
    places=read(HERE/'places.json')
    for loc in places.values():
        if loc.get('source')=='town' and loc.get('terrain'):
            t=loc['terrain'];z=loc['anchor'][2]
            t['profile']=[[round(t['north']-z,5),t['rise']],[round(t['south']-z,5),0]]
            loc['ground']=round(.007+t['rise']*min(1,max(0,(t['south']-z)/(t['south']-t['north']))),6)
            loc['actor'][1]=loc['ground']
    base=read(root/'project-base.json')
    base['christmas']=False
    for a in list(base['assets']):
        if a.startswith('winter_') or base['assetKinds'][a]=='stage':
            del base['assets'][a];del base['assetKinds'][a]
    for name,loc in places.items():
        src=loc['source']
        if src in ('town','hall','shelter'):
            target=mod/'places'/(name+'.glb')
            location(mod/(src+'.glb'),target,loc)
            base['assets'][name]='./models/places/'+name+'.glb'
        elif src=='new':
            base['assets'][name]='./models/places/'+name+'.glb'
        else:base['assets'][name]='./models/'+src+'.glb'
        base['assetKinds'][name]='stage'
    (mod/'town.glb').rename(mod/'key_district.glb')
    (mod/'hall.glb').rename(mod/'key_desk.glb')
    save(root/'project-base.json',base)
    save(root/'asset-catalog.json',{'assets':base['assets'],'assetKinds':base['assetKinds'],'places':places})
    save(root/'places.json',places)
    configure(out,places)
    # Only these three have replacement timelines. Do not copy the other cuts.
    for item in ('render/jobs.py','press/portrait.jpg'):
        (week/item).parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(HERE/'week'/item,week/item)
    for tag in ('T01','T02','T03'):
        (week/tag).mkdir()
        for item in ('beats.json','captions.json','captions.ass'):
            shutil.copy2(HERE/'week'/tag/item,week/tag/item)
        folder=out/'raw'/tag
        folder.mkdir(parents=True)
        shutil.copy2(source/'week'/tag/'project.json',folder)
        for f in (source/'key/studio/models/week').glob(tag+'_*.glb'):
            if not re.search('townBadge|hallBadge|_missing[.]|_box[.]|_lane[.]|_found[.]',f.name):
                shutil.copy2(f,mod/'week')
    if (HERE/'scouts').is_dir():shutil.copytree(HERE/'scouts',out/'scouts')
    for name in ('compile.mjs','block.mjs','stage.json','masters.json','release.py','render.py','scout.mjs','build.py','grade.py','places.json'):
        if (HERE/name).is_file():shutil.copy2(HERE/name,out/name)


def configure(out,places):
    root=out/'key/studio'
    for name in ('start.mjs','sets.mjs','downhill.mjs','tour.mjs','verify.mjs','README.md','index.html'):
        if (HERE/name).is_file():shutil.copy2(HERE/name,out/name)
    for file in (HERE/'engine').glob('*.cjs'):shutil.copy2(file,out/'engine'/file.name)
    script=out/'week/core.mjs'
    text=script.read_text()
    text=text.replace("const base=read(", "const places=read(studio+'places.json');\nconst base=read(")
    text=text.replace("export function init(n){tag='T'+('0'+n).slice(-2);", """export function init(n){
 if(!Number.isInteger(n)||n<1||n>99)throw Error('Choose a number from 1 to 99');
 tag='T'+String(n).padStart(2,'0');""")
    text=text.replace('scene=null;ix=0;return meta}',"""project.christmas=meta.christmas===true;
 if(meta.keyStory===true)for(const id of ['key_district','key_desk']){
    project.assets[id]='./models/'+id+'.glb';project.assetKinds[id]='stage';
 }
 scene=null;ix=0;return meta}""")
    text=text.replace("stage='town',camera=cam()", "stage=null,camera=cam()")
    text=text.replace("stage=({bank:'bank_vault',home:'bluehouse'})[stage]||stage;", """if(stage==null || stage==='town') stage=beat.place;
 stage=({bank:'bank_vault',home:'bluehouse'})[stage]||stage;
 if(project.assetKinds[stage]!=='stage')throw Error('Beat '+Math.ceil(b)+' needs a place from key/studio/places.json. Key locations require keyStory in beats.json.');
 if(!title)title=(places[stage]?.label||stage)+' / '+beat.text;""")
    text=text.replace("stage==='hall'?.011:stage==='bank_vault'?0:.007","places[stage]?.ground ?? (stage==='key_desk'?.011:.007)")
    text=text.replace("['hall','bathroom','bank_vault'].includes(stage)", "(places[stage]?.indoor || stage==='key_desk')")
    text=text.replace('const w=style&&wardrobe[skin]', 'const w=meta.winterClothes===true&&style&&wardrobe[skin]')
    text=re.sub(r'if\(tag!=="T01".*?return scene}', 'return scene}',text)
    text=re.sub(r" if\(name==='woman-2'.*?;\n", '',text)
    text=text.replace("stage=null,camera=cam(),title='',hr=12","stage=null,camera=null,title='',hr=null")
    text=text.replace(" if(!title)title=", """ camera??=structuredClone(places[stage]?.camera||cam());
 hr??=places[stage]?.hour??12;
 if(!title)title=""")
    text=text.replace(' span=scene.end-',""" if(camera.endEye||camera.endTarget||camera.endFov)scene.dynamicCamera=true;
 span=scene.end-""")
    text=text.replace("const key=(a,f)=>", """export function surfaceHeight(stage,z=0){
 const place=places[stage],profile=place?.terrain?.profile;
 if(!profile)return ground(stage);
 const height=at=>{
   const [a,b]=profile.slice(1).map((v,i)=>[profile[i],v]).find(([,v])=>at<=v[0])||profile.slice(-2);
   return a[1]+(b[1]-a[1])*clamp((at-a[0])/(b[0]-a[0]));
 };
 return ground(stage)+height(z)-height(0)
}
const key=(a,f)=>""")
    text=text.replace("y=ground(s.stage)+baseHeight","y=surfaceHeight(s.stage,z)+baseHeight")
    text=text.replace("  if(contact)contact(a,k,t,s);","  k.position[1]+=surfaceHeight(s.stage,k.position[2])-surfaceHeight(s.stage,z);\n  if(contact)contact(a,k,t,s);")
    script.write_text(text)
    change(out/'week/shapes.mjs',"Oddtown winter props","Oddtown props")
    for f in ('workbench-v19.js','workbench-v20.js'):
        path=root/f
        text=path.read_text()
        text=re.sub(r'const namedProjectFiles=Object.freeze\(.*?\);', "const namedProjectFiles=Object.freeze({tour:'../../week/T99/project.json'});",text)
        text=text.replace("const kinds={", "const kinds={...base.assetKinds,")
        text=text.replace("stage:'town',camera:defaultCamera()", "stage:'maple_lane',camera:defaultCamera()")
        text=text.replace("title:'Animation Workbench',","title:'Oddtown',christmas:false,")
        text=text.replace("if(['town','bluehouse','mansion'].includes(s.stage))", "if(['bluehouse','mansion'].includes(s.stage))")
        text=text.replace("if(p.christmas)christmasDressing=createChristmasDressing(stageNode,{assetId:s.stage,", "if(p.christmas)christmasDressing=createChristmasDressing(stageNode,{assetId:base.places?.[s.stage]?.source||s.stage,")
        named="{tour:'../../week/T99/project.json',T01:'../../week/T01/project.json',T02:'../../week/T02/project.json',T03:'../../week/T03/project.json'}"
        text=re.sub(r'const namedProjectFiles=.*?;', "const namedProjectFiles=Object.freeze("+named+");",text)
        text=text.replace("if(namedProjectFiles[namedProject]||loadedDraft)","if(namedProjectFiles[namedProject]||loadedDraft||query.has('place'))")
        text=text.replace("const demo=()=>", "const chosen=new URLSearchParams(location.search).get('place');const initial=Object.hasOwn(base.places,chosen)?chosen:'clock_walk';const locationSpec=base.places[initial];\nconst demo=()=>")
        text=text.replace("stage:'maple_lane',camera:defaultCamera()", "stage:initial,camera:copy(locationSpec.camera),dynamicCamera:Boolean(locationSpec.camera.endEye),lighting:locationSpec.indoor?'indoor':locationSpec.hour>18?'night':'day',timeOfDay:locationSpec.hour")
        text=text.replace("id:'actor1',asset:'joe',position:[0,0,0],yaw:0","id:'actor1',asset:'joe',position:copy(locationSpec.actor),yaw:locationSpec.facingDegrees*Math.PI/180")
        text=text.replace("storageKey='shorts-studio-workbench-v1'","storageKey='oddtown-everyday-v1'")
        path.write_text(text)
    htmlfile=root/'workbench.html'
    htmlfile.write_text(re.sub(r'<optgroup label="Stories">.*?</optgroup>', '<optgroup label="Locations"><option value="tour">Location tour</option><option value="T01">T01 · Tomorrow I Go Missing</option><option value="T02">T02 · The Ten-Step Tax</option><option value="T03">T03 · A Chair for One</option></optgroup>',htmlfile.read_text(),flags=re.S))
    change(htmlfile,'<b>Shorts Studio</b>','<a href="../../index.html" style="color:inherit">Scouts</a>')
    change(root/'drafts-v20.js',"'shorts-studio-local'","'oddtown-everyday'")

if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('python3 build.py WEEK_SOURCE NEW_DIRECTORY')
    build(*[Path(a).resolve() for a in sys.argv[1:]])
