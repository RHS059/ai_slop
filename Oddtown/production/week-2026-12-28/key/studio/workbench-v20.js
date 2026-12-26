import {outfitFor,wearsWinter,castState,isWinterProp,changeWardrobe} from './wardrobe-v21.js';
import {drafts,draftId,getDraft,saveDraft} from './drafts-v20.js';
import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {validate,at,cameraAt,tracks,sample,cacheByUrl,speechShapes,mix} from './timeline.js';
import {encode,findEncoder} from './encode-v20.js?v=21';
import {createHeroLighting,resolveHeroActor,DEFAULT_HERO_STRENGTH} from './hero-light-v15.js';
import {createStageLights} from './stage-lights-v15.js';
import {createHouseInteriorLights} from './house-interior-lights-v18.js';
import {createChristmasDressing} from './christmas-dressing-v19.js';
import {applyStageMaterials} from './stage-materials-v15.js';
import {createFoliageDetail} from './foliage-detail-v15.js';
import {createStudioRenderer,installStudioEnvironment} from './studio-render-v13.js';
import {defaultTimeForStyle,formatHour} from './sky-atmosphere-v15.js';
import {createLightingRig,lightProfiles,defaultGrade,gradeFilter} from './lighting-rig-v15.js';
import {R6_ACTIONS,measureR6Rig,insertR6Action} from './r6-actions.js?v=20';

const $=id=>document.getElementById(id),copy=x=>JSON.parse(JSON.stringify(x)),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),deg=x=>x*180/Math.PI,rad=x=>x*Math.PI/180;
const base=await (await fetch('./asset-catalog.json')).json();
const wardrobe=await fetch('./models/cast-winter-r6/wardrobe.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const kinds={bank_vault:'stage',cash_fan:'prop',cash_bundle:'prop',town:'stage',hall:'stage',mansion:'stage',bluehouse:'stage',bathroom:'stage',shelter:'stage'};
const props={};
const hairCatalog=await fetch('./models/accessories/hair-accessories.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const cast=await fetch('./cast-assets.json?v=20').then(r=>r.ok?r.json():null).catch(()=>null);
const townQA=null;
const proceduralTown=null;
const assetMeta={};const catalog={...base.assets};if(townQA){catalog.robloxia='./models/robloxia.glb';kinds.robloxia='stage';assetMeta.robloxia={title:townQA.source.title,author:townQA.source.author,source:townQA.source.source,license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',changes:'Recentered and uniformly scaled; disconnected terrain excluded.'}}if(proceduralTown){catalog.robloxia_procedural='./models/robloxia-procedural.glb';kinds.robloxia_procedural='stage';assetMeta.robloxia_procedural={...assetMeta.robloxia,title:'Robloxia · Procedural Town',changes:'Independently generated modular components on surveyed source coordinates; separate walls, windows, doors, roofs and roads.'}}for(const [id,def] of Object.entries(props)){catalog[id]='./models/'+def.file;kinds[id]='prop'}
for(const a of cast?.actors||[]){if(a.file){catalog[a.id]='./'+a.file.replace(/^\.\//,'');kinds[a.id]='actor'}for(const [preset,path] of Object.entries(a.alternateFiles||{})){const id=a.id+'_'+preset;catalog[id]='./'+path.replace(/^\.\//,'');kinds[id]='actor'}}
const typeOf=(id,p)=>p.assetKinds?.[id]||kinds[id]||(id.startsWith('key_')?'prop':'actor');
const titleCase=id=>id.replace(/[_.-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const defaultCamera=()=>({eye:[2.6,2.0,6.0],target:[0,1.0,0],fov:40});
const demo=()=>({title:'Animation Workbench',fps:60,frames:180,assets:copy(catalog),assetKinds:copy(kinds),assetMeta:copy(assetMeta),shots:[{title:'Shot 1',start:0,end:180,stage:'town',camera:defaultCamera(),subjects:[{id:'actor1',asset:'joe',position:[0,0,0],yaw:0,scale:1,bones:{},keys:[]}]}],captions:[]});
const query=new URLSearchParams(location.search);
const requested=query.get('project');
const namedProject=requested;
const namedProjectFiles=Object.freeze({"T01": "../../week/T01/project.json", "T02": "../../week/T02/project.json", "T03": "../../week/T03/project.json", "T04": "../../week/T04/project.json", "T05": "../../week/T05/project.json", "T06": "../../week/T06/project.json", "T07": "../../week/T07/project.json", "T08": "../../week/T08/project.json", "T09": "../../week/T09/project.json", "T10": "../../week/T10/project.json", "T11": "../../week/T11/project.json", "T12": "../../week/T12/project.json", "T13": "../../week/T13/project.json", "T14": "../../week/T14/project.json", "T15": "../../week/T15/project.json", "T16": "../../week/T16/project.json", "T17": "../../week/T17/project.json", "T18": "../../week/T18/project.json", "T19": "../../week/T19/project.json", "T20": "../../week/T20/project.json", "T21": "../../week/T21/project.json"});
let p,currentId=null,loadedDraft=false,loadStatus='',loadError=false;
try{
 if(namedProject&&Object.hasOwn(namedProjectFiles,namedProject)){
   const res=await fetch(namedProjectFiles[namedProject],{cache:'no-cache'});
   if(!res.ok)throw Error('Project unavailable ('+res.status+')');
   p=validate(await res.json());
 }else{
   let id=query.get('draft');
   if(!id&&!query.has('new'))id=query.has('restoreFrame')?'legacy':(await drafts())[0]?.id;
   if(id){const data=await getDraft(id);if(!data)throw Error('Draft unavailable on this device');
    p=validate(data);loadedDraft=true;currentId=id==='legacy'?null:id;loadStatus='Local draft opened';
   }else p=demo();
 }
}catch(error){loadStatus=error.message+' · Opened a new project';loadError=true;p=demo()}
p.assets={...catalog,...p.assets};if(!loadedDraft)for(const a of cast?.actors||[]){for(const id of [a.id,...Object.keys(a.alternateFiles||{}).map(k=>a.id+'_'+k)])if(catalog[id])p.assets[id]=catalog[id]}if(proceduralTown)p.assets.robloxia_procedural=catalog.robloxia_procedural;p.assetKinds={...kinds,...p.assetKinds};p.assetMeta={...assetMeta,...p.assetMeta};
let frame=0,selected=p.shots[0]?.subjects[0]?.id||'camera',joint='',viewMode='orbit',assetFilter='all',playing=false,playStart=0,playFrame=0,busy=false,cancel=false,dirty=true,revision=0,renderedShot=null,drawSerial=0,drawBusy=false,autosave;
const restore=new URLSearchParams(location.search);if(restore.has('restoreFrame')){frame=clamp(Math.round(Number(restore.get('restoreFrame'))||0),0,p.frames-1);selected=at(p.shots,frame)?.subjects.find(a=>a.id===restore.get('restoreActor'))?.id||at(p.shots,frame)?.subjects[0]?.id||'camera';}
if(namedProjectFiles[namedProject]||loadedDraft)viewMode='camera';
let selectedCameraEndpoint='start',gridOn=true;
let playbackAudio=null;function syncPlaybackAudio(){
if(playbackAudio){playbackAudio.pause();playbackAudio=null}if(p.audioSource&&p.audioSource.startsWith('./')){playbackAudio=new Audio(p.audioSource);playbackAudio.preload='auto';}}syncPlaybackAudio();
const actionUI={id:'idle',seconds:R6_ACTIONS.idle.seconds,speed:1,amplitude:1,travel:false};
const faceModule=await import('./face-material.js').catch(()=>null);
const actorDefinitions=Object.fromEntries((cast?.actors||[]).map(a=>[a.id,a]));
const accessoryOf=a=>a.accessory===undefined?(actorDefinitions[a.asset]?.accessory??actorDefinitions[a.asset.split('_')[0]]?.accessory??null):a.accessory;
const FACE_SLOT_NAMES=['eye.L','eye.R','mouth'];
const eyeFields=['eyeMode','eyeWidth','eyeHeight','eyeSpacing','eyeY','eyeLookX','eyeLookY','blink','browMode','browHeight','browAngle','browLength','browWidth'];
const mouthFields=['mouthMode','mouthWidth','mouthHeight','mouthCurve','mouthY','mouthTilt','talkShape','teeth','tongue'];
const slotFields=slot=>[...(slot==='mouth'?mouthFields:eyeFields),'image'];
const loadTexture=cacheByUrl(async url=>{const image=new Image();image.src=url;await image.decode();return image});
const faceBase=a=>{const d=actorDefinitions[a.asset]?.face||actorDefinitions[a.asset.split('_')[0]]?.face||{};return faceModule?.resolveFace({...d,...(a.asset.endsWith('_shock')?{preset:'shock'}:a.asset.endsWith('_worry')?{preset:'worry'}:{}),...a.face})||{}};
function facePose(a,slot,f,start){const base=faceBase(a),out={};for(const name of slotFields(slot)){let ks=[{frame:start,v:a.faceSlots?.[slot]?.[name]??base[name]},...(a.keys||[]).filter(k=>k.faceSlots?.[slot]?.[name]!==undefined).map(k=>({frame:k.frame,v:k.faceSlots[slot][name]}))].sort((a,b)=>a.frame-b.frame);let i=0;while(i+1<ks.length&&ks[i+1].frame<=f)i++;const x=ks[i],y=ks[i+1];out[name]=y&&typeof x.v==='number'&&typeof y.v==='number'?mix(x.v,y.v,clamp((f-x.frame)/(y.frame-x.frame),0,1)):x.v;}return out}
const loader=new GLTFLoader(),load=cacheByUrl(url=>loader.loadAsync(url));
const canvas=$('stageCanvas'),glCanvas=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas:glCanvas,antialias:true,alpha:false,powerPreference:'high-performance'}),gradedCtx=canvas.getContext('2d',{alpha:false});
function grade(){return {...defaultGrade,ao:.77,exposure:.94,volumetrics:.32,bloom:.33,...p.grade}}
function blitGraded(){if(canvas.width!==glCanvas.width||canvas.height!==glCanvas.height){canvas.width=glCanvas.width;canvas.height=glCanvas.height}const g=grade();gradedCtx.filter=gradeFilter(g);gradedCtx.drawImage(glCanvas,0,0);gradedCtx.filter='none';}
function syncGrade(){$('christmas').checked=!!p.christmas;const g=grade();$('gradeSaturation').value=Math.round(g.saturation*100);$('gradeSatValue').textContent=Math.round(g.saturation*100)+'%';$('gradeShadows').value=Math.round(g.shadows*100);$('gradeShadowValue').textContent=Math.round(g.shadows*100)+'%';$('gradeSky').value=Math.round(g.skyAmbient*100);$('gradeSkyValue').textContent=Math.round(g.skyAmbient*100)+'%';const s=shot();const style=s?.lighting||(['hall','bathroom'].includes(s?.stage)?'indoor':s?.stage==='shelter'?'night':'day');const hour=s?.timeOfDay??defaultTimeForStyle(style);$('timeOfDay').value=hour;$('timeOfDayValue').textContent=formatHour(hour);$('moonPhase').value=Math.round((s?.moonPhase??1)*100);$('moonPhaseValue').textContent=$('moonPhase').value+'%';$('overcast').checked=!!s?.overcast;$('gradeAO').value=Math.round(g.ao*100);$('gradeAOValue').textContent=$('gradeAO').value+'%';$('gradeExposure').value=Math.round(g.exposure*100);$('gradeExposureValue').textContent=$('gradeExposure').value+'%';$('gradeVolume').value=Math.round(g.volumetrics*100);$('gradeVolumeValue').textContent=$('gradeVolume').value+'%';$('gradeBloom').value=Math.round(g.bloom*100);$('gradeBloomValue').textContent=$('gradeBloom').value+'%';}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;
const scene=new T.Scene();scene.background=new T.Color(0x93c6ed);const studioRenderer=createStudioRenderer(renderer);const studioEnvironment=installStudioEnvironment(renderer,scene);
const camera=new T.PerspectiveCamera(40,1,.025,1800),shotCam=new T.PerspectiveCamera(40,9/16,.025,1800);
const lightingRig=createLightingRig(scene);const setSceneLight=(s,cv)=>lightingRig.setSceneLight(s,cv,grade());
const grid=new T.GridHelper(20,40,0x5d85ac,0x8797a2);grid.position.y=.012;scene.add(grid);
const axes=new T.AxesHelper(.6);axes.visible=false;scene.add(axes);
const fallbackGround=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0xa5adb5,roughness:1}));fallbackGround.rotation.x=-Math.PI/2;fallbackGround.receiveShadow=true;scene.add(fallbackGround);
let stageGroup=new T.Group();scene.add(stageGroup);let stageNode=null,practicalLights=null,foliageDetail=null,houseLights=null,christmasDressing=null;let actorMap=new Map();let selectionBox=null;
const orbit={target:new T.Vector3(0,1.05,0),spherical:new T.Spherical(6.1,1.33,.40)};
function status(msg,error=false){$('status').textContent=msg;$('status').style.color=error?'#ff9a96':''}
function shot(){return at(p.shots,frame)||p.shots[0]}
function subject(){return shot().subjects.find(a=>a.id===selected)}
function actorRecord(){return actorMap.get(selected)}
let savedRevision=0;
async function refreshDrafts(){
 const list=await drafts(),holder=$('localProjects');holder.replaceChildren();
 for(const {id,title,updated} of list){
  const label=title+' · '+(updated?new Date(updated).toLocaleString():'Earlier save');
  holder.append(new Option(label,'draft:'+id));
 }
 holder.disabled=!list.length;
}
async function saveCurrent(){
 clearTimeout(autosave);
 const rev=revision,id=currentId??=draftId();
 await saveDraft(id,validate(p));
 if(id!==currentId||rev!==revision)return;
 savedRevision=rev;
 const url=new URL(location.href);url.search='';url.searchParams.set('draft',id);
 history.replaceState({},'',url);
 status('Saved on this device');
 refreshDrafts().catch(()=>{});
}
function saveFailed(e){status('Could not save locally · '+e.message+' · Export JSON to keep edits.',true)}
function setDirty(){dirty=true;revision++;clearTimeout(autosave);autosave=setTimeout(()=>saveCurrent().catch(saveFailed),450)}
refreshDrafts().catch(()=>{});
$('projectPicker').onchange=async e=>{
 const choice=e.target.value;e.target.value='';if(!choice)return;
 pause();try{
  if(revision!==savedRevision)await saveCurrent();
  const u=new URL('./workbench.html',location.href);
  if(choice.startsWith('draft:'))u.searchParams.set('draft',choice.slice(6));
  else u.searchParams.set('project',choice);
  location.href=u.href;
 }catch(error){saveFailed(error)}
};
window.addEventListener('beforeunload',e=>{
 if(revision!==savedRevision){e.preventDefault();e.returnValue=true;}
});
function lockEditor(state){
 for(const item of document.querySelectorAll('header,main,footer>label'))item.inert=state;
 if(state)$('previewCue').hidden=true;
}
function refreshScene(){renderedShot=null;setDirty();scheduleDraw();renderUI()}
function layout(){renderer.setPixelRatio($('draftQuality').checked?.6:Math.min(devicePixelRatio,1.6));let host=$('viewHost'),w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true}
new ResizeObserver(()=>{if(!busy){layout();scheduleDraw()}}).observe($('viewHost'));
function pose(a,s=shot()){return sample(tracks(a,s.start),frame)}
function jointPosition(a,name,f,start){
 const list=[{frame:start,value:a.jointPositions?.[name]||[0,0,0]},...(a.keys||[]).filter(k=>k.jointPositions?.[name]).map(k=>({frame:k.frame,value:k.jointPositions[name]}))].sort((x,y)=>x.frame-y.frame);
 let i=0;while(i+1<list.length&&list[i+1].frame<=f)i++;let x=list[i],y=list[i+1];return y?mix(x.value,y.value,clamp((f-x.frame)/(y.frame-x.frame),0,1)):x.value;
}
const mouths=['REST','CLOSED','WIDE','OPEN','ROUND','SMILE'];
function buildActor(gltf,a){
 const root=new T.Group(),model=clone(gltf.scene),controls=new Map(),morphs=[],outfitMeshes=[];root.add(model);
 model.traverse(n=>{const name=n.userData.control||n.userData.name||n.name;
  if(n.userData.control||n.isBone||(!n.isMesh&&['head','torso','upper_arm.L','upper_arm.R','thigh.L','thigh.R','case.base','case.lid','registry','registry.cover'].includes(name)))controls.set(name,{node:n,rest:n.quaternion.clone(),pos:n.position.clone()});
  if(n.isMesh){n.castShadow=true;n.receiveShadow=true;if(n.isSkinnedMesh)n.frustumCulled=false;if(n.morphTargetDictionary)morphs.push(n);if(/^(Torso|Left Arm|Right Arm|Left Leg|Right Leg)_MBlocky$/.test(n.userData.source_mesh||n.name)&&!Array.isArray(n.material)){n.material=n.material.clone();outfitMeshes.push({node:n,map:n.material.map,color:n.material.color.clone()})}}
 });
 // Future facial bindings are optional; existing morph/eye controls work without them.
 let face=null;try{if(typeOf(a.asset,p)==='actor'&&faceModule)face=faceModule.createR6FaceMaterial(model,faceBase(a))}catch(e){console.warn('Face binding',e)}
 const mixer=a.clip?new T.AnimationMixer(model):null;if(mixer){const clip=T.AnimationClip.findByName(gltf.animations,a.clip);if(clip)mixer.clipAction(clip).play()}
 return {root,model,controls,morphs,mixer,face,outfitMeshes,outfitTexture:null,outfitURL:null};
}
function outfitAt(a,f){let out=a.outfitTexture||null;for(const k of [...(a.keys||[])].sort((x,y)=>x.frame-y.frame)){if(k.frame>f)break;if(Object.hasOwn(k,'outfitTexture'))out=k.outfitTexture}return out}
async function applyOutfitTexture(record,a,f){const url=outfitAt(a,f);if(record.outfitURL===url||!record.outfitMeshes.length)return;let tex=null;if(url){const im=await loadTexture(url);tex=new T.Texture(im);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;}for(const {node,map,color} of record.outfitMeshes){node.material.map=tex||map;node.material.color.copy(tex?new T.Color(0xffffff):color);node.material.needsUpdate=true}record.outfitTexture?.dispose();record.outfitTexture=tex;record.outfitURL=url}
async function applyActor(record,a,s,f){
 const {root,controls,morphs,mixer,face}=record,v=sample(tracks(a,s.start),f);await applyOutfitTexture(record,a,f);
 root.position.fromArray(v.position);root.rotation.set(v.rotation[0],v.rotation[1]+v.yaw,v.rotation[2],'YXZ');root.scale.setScalar(v.scale);
 if(mixer)mixer.setTime((f-s.start)/p.fps*(a.speed??1)+(a.offset??0));
 const q=new T.Quaternion(),r=new T.Euler();
 for(const [name,{node,rest,pos}] of controls){
  if(v.bones[name]||!mixer)node.quaternion.copy(rest).multiply(q.setFromEuler(r.set(...(v.bones[name]||[0,0,0]))));
  if(a.jointPositions?.[name]||a.keys?.some(k=>k.jointPositions?.[name]))node.position.copy(pos).add(new T.Vector3(...jointPosition(a,name,f,s.start)));
 }
 const ctrl=name=>controls.get(name)?.node||record.model.getObjectByName(name),speechRig=ctrl('speech_rig');
 if(speechRig)speechRig.visible=Boolean(v.speech);
 for(let i=0;i<6;i++){const n=ctrl('mouth_'+i);if(n)n.visible=!v.speech&&i===v.mouth}
 for(const side of ['L','R']){const eye=ctrl('eye.'+side),pupil=ctrl('look.'+side);if(eye)eye.scale.y=Math.max(.015,1-v.blink);if(pupil){pupil.position.x=.017*v.look[0];pupil.position.y=.013*v.look[1]}}
 for(const n of morphs){let node=n,tag='';while(node&&!tag.startsWith('Mouth_')){tag=node.userData.name||node.name;node=node.parent}const pose=mouths.indexOf(tag.split('_')[1]),side=n.name.endsWith('R')?1:0;
  const weights={Lift:v.browLift[side],Tilt:v.browTilt[side],Arch:v.browArch[side],Show:+(pose===v.mouth),LookX:v.look[0],LookZ:v.look[1],Squint:Math.max(0,1-Math.abs(2*v.blink-1)),Blink:Math.max(0,2*v.blink-1),Joy:Math.max(0,-v.blink)};
  for(const [name,i] of Object.entries(n.morphTargetDictionary)){if(name in weights)n.morphTargetInfluences[i]=weights[name];else if(name.startsWith('V_'))n.morphTargetInfluences[i]=v.speech?.[speechShapes.indexOf(name.slice(2))]||0}
 }
 if(face){record.faceCache??={};const skin=faceBase(a).skin;if(skin&&record.faceCache.skin!==skin){face.set({skin});record.faceCache.skin=skin;}for(const slot of FACE_SLOT_NAMES){const val=facePose(a,slot,f,s.start),hash=JSON.stringify(val);if(record.faceCache[slot]!==hash){const {image,...params}=val;if(slot==='mouth')face.setMouth(params);else face.setEye(slot.slice(-1),params);if(image)face.swapImage(slot,await loadTexture(image));record.faceCache[slot]=hash}}}
}
function clearScene(){
 christmasDressing?.dispose();christmasDressing=null;houseLights?.dispose();houseLights=null;foliageDetail?.dispose();foliageDetail=null;practicalLights?.dispose();practicalLights=null;
 if(selectionBox){scene.remove(selectionBox);selectionBox.geometry.dispose();selectionBox.material.dispose();selectionBox=null}
 for(const rec of actorMap.values()){rec.heroLight?.dispose();rec.face?.dispose?.();rec.outfitTexture?.dispose();for(const {node} of rec.outfitMeshes||[])node.material.dispose()}scene.remove(stageGroup);stageGroup=new T.Group();scene.add(stageGroup);actorMap=new Map();stageNode=null;
}
async function loadShot(s){
 const token=++drawSerial;const [env,...models]=await Promise.all([s.stage?load(p.assets[s.stage]):null,...s.subjects.map(a=>load(p.assets[a.asset]))]);
 const hairs=await Promise.all(s.subjects.map(a=>{const def=hairCatalog[accessoryOf(a)];return def?.file?load('./'+def.file.replace(/^\.\//,'')):null}));if(token!==drawSerial)return false;
 clearScene();if(env){stageNode=clone(env.scene);stageNode.traverse(o=>{if(o.isMesh){o.receiveShadow=true;const name=o.userData?.name||o.name||'';o.castShadow=!/GroundTile|RoadSurface|RoadStrip|PavementStrip|LakeTile|Grass\.|TerrainBase|Floor|ground|road/i.test(name)}});stageGroup.add(stageNode);if(s.stageHide)stageNode.traverse(o=>{if(s.stageHide.some(n=>o.userData?.name===n||o.name===n.replace(/[^a-zA-Z0-9_-]/g,'')))o.visible=false});await applyStageMaterials(stageNode,{assetId:s.stage});if(['town','bluehouse','mansion'].includes(s.stage)){const dims={town:[12.7,15,0,0],bluehouse:[4.38,6.38,0,2],mansion:[9.48,6.14,-.09,2.14]}[s.stage];const bed=new T.Mesh(new T.PlaneGeometry(dims[0],dims[1]),new T.MeshStandardMaterial({color:0x857766,roughness:.95,metalness:0}));bed.rotation.x=-Math.PI/2;bed.position.set(dims[2],.001,dims[3]);bed.receiveShadow=true;stageNode.add(bed);}practicalLights=createStageLights(stageNode,{scene,maxLights:5});houseLights=createHouseInteriorLights(stageNode,{assetId:s.stage,maxDoorLights:2});const cameraView=cameraAt(s,s.start);foliageDetail=createFoliageDetail(stageNode,{assetId:s.stage,focus:cameraView.target,cameraPosition:cameraView.eye});if(p.christmas)christmasDressing=createChristmasDressing(stageNode,{assetId:s.stage,scene,maxSnow:180})}
 fallbackGround.visible=!env;scene.background.setHex(s.stage==='shelter'?0x34485e:0x93c6ed);
 s.subjects.forEach((a,i)=>{const record=buildActor(models[i],a);if(hairs[i]){const h=clone(hairs[i].scene),head=record.controls.get('head')?.node;if(head){head.add(h);h.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true}})}}if(typeOf(a.asset,p)==='actor')record.heroLight=createHeroLighting(record.root,{preserveMaterials:[record.face?.material,...record.outfitMeshes.map(x=>x.node.material)]});actorMap.set(a.id,record);stageGroup.add(record.root)});
 s.subjects.forEach(a=>{if(a.attach){const owner=actorMap.get(a.attach.owner),socket=owner?.controls.get(a.attach.socket)?.node||owner?.model.getObjectByName(a.attach.socket);if(socket)socket.add(actorMap.get(a.id).root);else status('Missing socket: '+a.attach.socket,true)}});
 renderedShot=s;return true;
}
function updateSelection(){
 if(selectionBox){scene.remove(selectionBox);selectionBox.geometry.dispose();selectionBox.material.dispose();selectionBox=null}
 axes.visible=false;
 const rec=actorRecord();if(!rec||viewMode==='camera')return;
 const obj=joint?rec.controls.get(joint)?.node:rec.root;
 if(!obj)return;
 if(joint){obj.updateWorldMatrix(true,false);obj.getWorldPosition(axes.position);obj.getWorldQuaternion(axes.quaternion);axes.visible=true}
 selectionBox=new T.BoxHelper(obj,0x64b4ff);scene.add(selectionBox);
}
async function drawFrame(f,forceCamera=false){
 const s=at(p.shots,f);if(!s)return;
 if(renderedShot!==s){if(!await loadShot(s))return}
 await Promise.all(s.subjects.map(a=>applyActor(actorMap.get(a.id),a,s,f)));
 if(stageNode&&s.stageMotion){const t=clamp((f-s.start)/Math.max(1,s.end-1-s.start),0,1);for(const x of s.stageMotion){let node=stageNode.getObjectByName(x.name);if(!node)stageNode.traverse(o=>{if(o.userData?.name===x.name||o.name===x.name.replace(/[^a-zA-Z0-9_-]/g,''))node=o});const u=clamp((t-(x.startFraction||0))/Math.max(.001,(x.endFraction||1)-(x.startFraction||0)),0,1);if(node)node.rotation.y=mix(x.from,x.to,u*u*(3-2*u))}}
 let c=shotCam;const useCamera=forceCamera||viewMode==='camera';
 if(useCamera){const v=cameraAt(s,f);shotCam.position.fromArray(v.eye);shotCam.lookAt(...v.target);shotCam.fov=v.fov;shotCam.updateProjectionMatrix();grid.visible=false;axes.visible=false;if(selectionBox)selectionBox.visible=false;
 }else{c=camera;camera.position.copy(new T.Vector3().setFromSpherical(orbit.spherical).add(orbit.target));camera.lookAt(orbit.target);grid.visible=gridOn;updateSelection()}
 const view=useCamera?cameraAt(s,f):{eye:camera.position.toArray(),target:orbit.target.toArray()};setSceneLight(s,view);const effects=lightingRig.effects();const hero=resolveHeroActor(s,a=>typeOf(a.asset,p)==='actor');const heroRec=actorMap.get(hero),leadPosition=heroRec?.root.getWorldPosition(new T.Vector3()),leadDistance=leadPosition?.distanceTo(c.position),strength=s.heroLightStrength??DEFAULT_HERO_STRENGTH,supportRatio=effects.daylight<.5?.94:.72;for(const [id,rec] of actorMap){if(!rec.heroLight)continue;let power=id===hero?strength:0;if(!power&&leadPosition&&s.heroCoverage!=='lead'){const pos=rec.root.getWorldPosition(new T.Vector3());if(pos.distanceTo(leadPosition)<=4&&pos.distanceTo(c.position)<=leadDistance+2.5)power=strength*supportRatio;}rec.heroLight.update(c,power,effects.daylight)}foliageDetail?.update({focus:view.target,cameraPosition:view.eye});practicalLights?.update({hour:effects.hour,daylight:effects.daylight,focus:view.target,cameraPosition:view.eye});houseLights?.update({hour:effects.hour,daylight:effects.daylight,focus:view.target,cameraPosition:view.eye});christmasDressing?.update({hour:effects.hour,daylight:effects.daylight,focus:view.target,cameraPosition:view.eye,frame:f,fps:p.fps,viewportHeight:renderer.domElement.height});
 // In camera preview letterbox exact portrait framing; export canvas is already 9:16.
 scene.environmentIntensity=s.lighting==='night'||s.lighting==='rescue'||((s.timeOfDay??12)>19||(s.timeOfDay??12)<6)?.10:.18;const size=new T.Vector2();renderer.getDrawingBufferSize(size);let w=size.x,h=size.y;if(useCamera&&!forceCamera){w=Math.round(Math.min(size.x,size.y*9/16));h=Math.round(Math.min(size.y,size.x*16/9));}const viewport={x:Math.round((size.x-w)/2),y:Math.round((size.y-h)/2),w,h};const stats=studioRenderer.render(scene,c,w,h,viewport,grade(),{...effects,localLights:practicalLights?.activeEmitters||[],groundHeight:view.target[1]-1.1});blitGraded();if(!forceCamera)previewCaptions(f,useCamera,w,h);$('stats').textContent=stats.draws+' draws · '+stats.triangles.toLocaleString()+' tris · Studio';
}
async function scheduleDraw(){
 if(drawBusy||busy)return;drawBusy=true;try{do{dirty=false;await drawFrame(frame)}while(dirty&&!busy);if(!playing)renderInspector()}catch(e){status(e.message,true)}finally{drawBusy=false}
}
function refreshShots(){
 const options=$('shotPicker');options.replaceChildren();
 p.shots.forEach((s,i)=>options.add(new Option(String(i+1).padStart(2,'0')+' · '+s.title,String(s.start))));
 options.value=String(shot().start);
 $('sound').disabled=!playbackAudio;
 $('cc').disabled=!p.captions?.length;
}
function previewCaptions(f,camera,w,h){
 const cue=camera&&$('cc').checked&&at(p.captions,f),el=$('previewCue');
 el.hidden=!cue;if(!cue)return;
 const ratio=renderer.getPixelRatio(),width=w/ratio;
 el.style.width=width*.85+'px';
 el.style.top='calc(50% + '+((p.captionY??.74)-.5)*h/ratio+'px)';
 el.style.fontSize=Math.min(width*.072,width*1.22/Math.max(1,cue.text.length))+'px';
 el.textContent=cue.text;
}
$('shotPicker').onchange=e=>{pause();setFrame(Number(e.target.value))};
$('lightPanel').onclick=()=>{
 const panel=$('lighting');panel.hidden=!panel.hidden;
 $('lightPanel').setAttribute('aria-expanded',String(!panel.hidden));
 $('lightPanel').classList.toggle('active',!panel.hidden);
};
$('draftQuality').onchange=()=>{layout();scheduleDraw()};
function showWardrobe(){
 const {total,dressed}=castState(wardrobe,p);
 const box=$('winterCast');
 box.disabled=!total;box.indeterminate=!!dressed&&dressed!==total;box.checked=!!total&&dressed===total;
}
function dressCast(enabled,only=null){
 pause();
 changeWardrobe(wardrobe,p,enabled,only);
 if(!['camera','stage'].includes(selected)&&!subject()){selected='camera';joint=''}
 document.activeElement?.blur();refreshScene();
}
$('winterCast').onchange=e=>dressCast(e.target.checked);
$('christmas').onchange=e=>{pause();p.christmas=e.target.checked;refreshScene()};
$('cc').onchange=()=>{dirty=true;scheduleDraw()};
$('mix').onchange=e=>{pause();p.audioSource=e.target.value;syncPlaybackAudio();setDirty()};


$('sound').onchange=()=>{if(playbackAudio)playbackAudio.muted=!$('sound').checked};
$('playRate').onchange=()=>{if(playing){pause();play()}};
$('loopShot').onchange=()=>{if(playing){pause();play()}};
let loopRange=null,playSpeed=1;
function play(){
 if(busy)return;
 loopRange=$('loopShot').checked?shot():null;playSpeed=Number($('playRate').value);
 if(frame===(loopRange?.end??p.frames)-1)setFrame(loopRange?.start??0);
 playing=true;playStart=performance.now();playFrame=frame;
 if(playbackAudio){
  playbackAudio.muted=!$('sound').checked;playbackAudio.playbackRate=playSpeed;
  playbackAudio.currentTime=frame/p.fps;
  playbackAudio.play().catch(e=>{if(playing&&e.name!=='AbortError')status('Audio playback unavailable',true)});
 }
 $('play').textContent='Ⅱ';
}
function tick(now){
 requestAnimationFrame(tick);
 if(playing&&!busy){
  const next=playbackAudio&&!playbackAudio.paused?Math.floor(playbackAudio.currentTime*p.fps):playFrame+Math.floor(Math.max(0,now-playStart)*playSpeed*p.fps/1000);
  if(loopRange&&next>=loopRange.end){const f=loopRange.start;pause();setFrame(f);play()}
  else if(next>=p.frames){pause();setFrame(p.frames-1)}
  else if(next!==frame)setFrame(next,false);
 }
 if(dirty&&!busy)scheduleDraw();
}
requestAnimationFrame(tick);
function setFrame(n,force=true){const old=shot();frame=clamp(Math.round(n),0,p.frames-1);if(old!==shot()){selected=shot().subjects[0]?.id||'camera';joint='';syncGrade();renderUI()}else {if(playing){updatePlayhead()}else{renderTimeline();renderInspector()}$('sceneLabel').textContent=shot().title}dirty=true;if(force)scheduleDraw()}
function pause(){playing=false;playbackAudio?.pause();$('play').textContent='▶';renderInspector()}
function cameraMode(mode){viewMode=mode;$('orbitMode').classList.toggle('active',mode==='orbit');$('cameraMode').classList.toggle('active',mode==='camera');$('viewBadge').textContent=mode==='orbit'?'Perspective · drag to orbit':'Shot camera · 9:16';dirty=true;scheduleDraw()}
let drag=null;canvas.addEventListener('pointerdown',e=>{if(viewMode!=='orbit'||busy)return;drag={x:e.clientX,y:e.clientY,button:e.button,shift:e.shiftKey,travel:0};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.travel+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.button===2||drag.shift){let q=camera.quaternion;orbit.target.add(new T.Vector3(-dx*.004*orbit.spherical.radius,dy*.004*orbit.spherical.radius,0).applyQuaternion(q))}else{orbit.spherical.theta-=dx*.008;orbit.spherical.phi=clamp(orbit.spherical.phi-dy*.008,.12,Math.PI-.12)}dirty=true});
canvas.addEventListener('pointerup',e=>{if(drag&&drag.travel<4){let rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);let roots=[...actorMap.values()].map(x=>x.root);let hit=ray.intersectObjects(roots,true)[0];if(hit){let n=hit.object;while(n&&!roots.includes(n))n=n.parent;for(const [id,rec] of actorMap)if(rec.root===n){select(id);break}}}drag=null});
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(viewMode==='orbit'&&!busy){e.preventDefault();orbit.spherical.radius=clamp(orbit.spherical.radius*Math.exp(e.deltaY*.0015),.5,1200);dirty=true}},{passive:false});
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(txt,fn,cls=''){const n=el('button',cls,txt);n.onclick=fn;return n}
function renderAssets(){
 const q=$('assetSearch').value.toLowerCase(),host=$('assetList');host.replaceChildren();
 for(const id of Object.keys(p.assets).sort()){const kind=typeOf(id,p);if(assetFilter!=='all'&&assetFilter!==kind||!id.toLowerCase().includes(q))continue;const item=button('',()=>addToScene(id),'asset');const meta=p.assetMeta?.[id]||assetMeta[id];item.append(el('span','asset-icon',kind==='actor'?'♟':kind==='prop'?'◇':'▦'),el('b','',meta?.title||titleCase(id)),el('small','',kind==='stage'?'Set':'+'));if(meta)item.title=meta.author+' · '+meta.license;host.append(item)}
}
function addToScene(id){pause();const s=shot(),kind=typeOf(id,p);if(kind==='stage'){s.stage=id;selected='stage';if(id==='robloxia'){orbit.target.set(0,6,0);orbit.spherical.set(420,.85,.70)}}else{let k=id,n=1;while(s.subjects.some(a=>a.id===k))k=id+'_'+(++n);s.subjects.push({id:k,asset:id,position:[0,0,0],yaw:0,scale:1,bones:{},keys:[],...(kind==='prop'?{pose:'prop',contact:false}:{})});selected=k}joint='';refreshScene()}
function select(id){selected=id;joint='';renderObjects();renderInspector();dirty=true}
function renderObjects(){const h=$('sceneObjects');h.replaceChildren();const s=shot();
 for(const [id,name,icon,desc] of [['camera','Camera','◉','9:16'],['stage',s.stage?titleCase(s.stage):'Empty set','▦','Set'],...s.subjects.map(a=>[a.id,titleCase(a.id),typeOf(a.asset,p)==='prop'?'◇':'♟',titleCase(a.asset)])]){
  const b=button('',()=>select(id),'object'+(selected===id?' chosen':''));b.append(el('span','',icon),el('span','',name),el('small','',desc));h.append(b)
 }
}
function section(h,title){const d=el('div','section');d.append(el('h3','',title));h.append(d);return d}
function field(h,name){const row=el('label','field');row.append(el('span','',name));h.append(row);return row}
function number(h,name,value,fn,opts={}){const row=field(h,name),input=el('input');input.type='number';input.step=opts.step??'.01';if(opts.min!==undefined)input.min=opts.min;if(opts.max!==undefined)input.max=opts.max;input.value=Number(value.toFixed?.(3)??value);input.onchange=()=>{const x=Number(input.value);if(Number.isFinite(x))fn(clamp(x,opts.min??-Infinity,opts.max??Infinity))};row.append(input);return input}
function string(h,name,value,fn){const row=field(h,name),input=el('input');input.value=value??'';input.onchange=()=>fn(input.value);row.append(input)}
function selectField(h,name,value,options,fn){const row=field(h,name),select=el('select');for(const [v,label] of options){const opt=el('option','',label);opt.value=v;select.append(opt)}select.value=String(value);select.onchange=()=>fn(select.value);row.append(select)}
function vector(h,name,value,fn,{degrees=false,labels=['X','Y','Z'],min=-Infinity,max=Infinity,step}={}){const row=field(h,name),wrap=el('div','vecinputs');value.forEach((v,i)=>{const l=el('label','',labels[i]),n=el('input');n.type='number';n.step=step??(degrees?'1':'.01');if(Number.isFinite(min))n.min=min;if(Number.isFinite(max))n.max=max;n.value=+(degrees?deg(v):v).toFixed(3);n.onchange=()=>{const x=Number(n.value);if(!Number.isFinite(x))return;const a=[...value];a[i]=degrees?rad(clamp(x,min,max)):clamp(x,min,max);fn(a)};l.append(n);wrap.append(l)});row.append(wrap)}
function keyObject(a){if(frame===shot().start)return a;a.keys??=[];let k=a.keys.find(k=>k.frame===frame);if(!k){k={frame};a.keys.push(k);a.keys.sort((a,b)=>a.frame-b.frame)}return k}
function editPose(name,value){const a=subject();if(!a)return;pause();keyObject(a)[name]=value;setDirty();renderTimeline();scheduleDraw()}
function editJoint(name,v,fieldName='bones'){let a=subject();if(!a)return;pause();let k=keyObject(a);k[fieldName]??={};k[fieldName][name]=v;setDirty();renderTimeline();scheduleDraw()}
async function openTextureEditor(){const a=subject();pause();try{await saveCurrent();const url=new URL('./texture-editor.html',location.href);url.searchParams.set('draft',currentId);if(a&&typeOf(a.asset,p)==='actor'){url.searchParams.set('actor',a.id);url.searchParams.set('shot',shot().start);url.searchParams.set('frame',frame)}location.href=url.href}catch(e){status('Save project before editing textures: '+e.message,true)}}
function insertSelectedAction(options={}){
 const a=subject(),record=actorRecord(),s=shot();if(!a||typeOf(a.asset,p)!=='actor')throw Error('Select a native R6 actor');
 const rig=measureR6Rig(record);if(!rig)throw Error('Actor source rig is not loaded yet');pause();
 const result=insertR6Action(a,s,{...actionUI,...options,start:frame,fps:p.fps,rig});setDirty();renderTimeline();document.activeElement?.blur();renderInspector();scheduleDraw();
 status(result.id+' · '+result.frames+' frames'+(result.travel?' · '+result.travelMeters.toFixed(2)+'m':'')+(result.truncated?' · clipped at shot end':''));return result;
}
function actionInspector(h){
 const d=section(h,'Action library'),def=R6_ACTIONS[actionUI.id];
 selectField(d,'Action',actionUI.id,Object.entries(R6_ACTIONS).map(([k,v])=>[k,v.label]),id=>{actionUI.id=id;actionUI.seconds=R6_ACTIONS[id].seconds/actionUI.speed;actionUI.travel=R6_ACTIONS[id].travel;document.activeElement.blur();renderInspector()});
 number(d,'Duration s',actionUI.seconds,x=>{actionUI.seconds=x},{min:1/p.fps,max:30,step:.05});
 number(d,'Speed ×',actionUI.speed,x=>{actionUI.speed=x;actionUI.seconds=R6_ACTIONS[actionUI.id].seconds/x;document.activeElement.blur();renderInspector()},{min:.15,max:3,step:.05});
 number(d,'Amplitude ×',actionUI.amplitude,x=>{actionUI.amplitude=x},{min:0,max:1.65,step:.05});
 const travelRow=field(d,'Travel'),checkbox=el('input');checkbox.type='checkbox';checkbox.checked=actionUI.travel;checkbox.disabled=!def.travel;checkbox.onchange=()=>actionUI.travel=checkbox.checked;checkbox.style.flex='none';checkbox.style.width='auto';travelRow.append(checkbox);
 d.append(el('div','hint',def.loop?'Loop · '+def.seconds.toFixed(2)+'s cycle':'One-shot · '+def.seconds.toFixed(2)+'s'));
 d.append(button('Insert action at frame '+frame,()=>{try{insertSelectedAction()}catch(e){status(e.message,true)}},'primary'));
}
function renderInspector(){
 if(document.activeElement?.closest('#properties')&&['INPUT','SELECT'].includes(document.activeElement.tagName))return;
 const h=$('properties'),s=shot(),a=subject();h.replaceChildren();$('keyState').textContent=a&&(frame===s.start||a.keys?.some(k=>k.frame===frame))?'◆ Keyframe':'';$('selectionLabel').textContent=a?titleCase(a.id)+(joint?' · '+joint:''):titleCase(selected);$('removeSubject').disabled=!a;
 if(selected==='camera'){
  let d=section(h,'Shot camera');selectField(d,'Endpoint',selectedCameraEndpoint,[['start','Start'],['end','End']],v=>{selectedCameraEndpoint=v;renderInspector()});
  const end=selectedCameraEndpoint==='end',c=s.camera,eye=end?'endEye':'eye',target=end?'endTarget':'target',fov=end?'endFov':'fov';
  const set=(k,v)=>{c[k]=v;setDirty();scheduleDraw()};vector(d,'Position',c[eye]||c.eye,v=>set(eye,v));vector(d,'Target',c[target]||c.target,v=>set(target,v));number(d,'FOV',c[fov]||c.fov,v=>set(fov,v),{min:10,max:120,step:1});d.append(button('Preview camera',()=>cameraMode('camera')));
  d=section(h,'Shot');selectField(d,'Lighting',s.lighting||(['hall','bathroom'].includes(s.stage)?'indoor':s.stage==='shelter'?'night':'day'),Object.keys(lightProfiles).map(x=>[x,titleCase(x)]),v=>{s.lighting=v;delete s.timeOfDay;syncGrade();setDirty();scheduleDraw()});string(d,'Name',s.title,v=>{s.title=v||'Shot';setDirty();renderTimeline()});number(d,'Frames',s.end-s.start,resizeShot,{min:1,max:18000,step:1});return;
 }
 if(selected==='stage'){let d=section(h,'Environment');selectField(d,'Set',s.stage||'', [['','Empty'],...Object.keys(p.assets).filter(id=>typeOf(id,p)==='stage').map(id=>[id,titleCase(id)])],v=>{s.stage=v||undefined;if(v==='robloxia'){orbit.target.set(0,6,0);orbit.spherical.set(420,.85,.70)}refreshScene()});const meta=p.assetMeta?.[s.stage]||assetMeta[s.stage];if(meta){d=section(h,'Attribution');const link=el('a','',meta.title);link.href=meta.source;link.target='_blank';link.rel='noopener';d.append(link,el('div','hint',meta.author+' · '+meta.license),el('div','hint',meta.changes))}return}
 if(!a){h.append(el('p','hint','Select an actor, prop, stage or camera.'));return}
 let v=pose(a),d=section(h,'Transform');vector(d,'Position',v.position,x=>editPose('position',x));vector(d,'Rotation',v.rotation,x=>editPose('rotation',x),{degrees:true});number(d,'Yaw °',deg(v.yaw),x=>editPose('yaw',rad(x)),{step:1});number(d,'Scale',v.scale,x=>editPose('scale',x),{min:.01,max:20});
 if(typeOf(a.asset,p)==='actor')actionInspector(h);
 const rec=actorRecord(),jointNames=[...(rec?.controls.keys()||[])].filter(n=>!n.startsWith('key_socket')&&!n.startsWith('mouth_')&&!n.startsWith('eye.')&&!n.startsWith('look.')&&n!=='speech_rig');
 if(jointNames.length){d=section(h,'Rig');selectField(d,'Joint',joint,[['','Root'],...jointNames.map(x=>[x,x])],x=>{joint=x;document.activeElement.blur();renderInspector();dirty=true});if(joint){vector(d,'Rotation',v.bones[joint]||[0,0,0],x=>editJoint(joint,x),{degrees:true});vector(d,'Offset',jointPosition(a,joint,frame,s.start),x=>editJoint(joint,x,'jointPositions'));d.append(button('Reset joint',()=>{editJoint(joint,[0,0,0]);editJoint(joint,[0,0,0],'jointPositions');document.activeElement.blur();renderInspector()}))}}
 if(typeOf(a.asset,p)==='actor'){d=section(h,'Outfit');
 const winter=wearsWinter(wardrobe,a);
 if(outfitFor(wardrobe,a)){
  d.append(button(winter?'Remove winter outfit':'Wear winter outfit',()=>dressCast(!winter,a)));
  d.append(el('div','hint','This actor in this shot. Texture keys override the base outfit.'));
 }
 d.append(button('Edit texture',openTextureEditor));if(outfitAt(a,frame)&&(!winter||outfitAt(a,frame)!==a.outfitTexture)){d.append(el('div','hint','Custom outfit atlas'),button(winter?'Restore winter texture':'Restore original',()=>{keyObject(a).outfitTexture=winter?a.outfitTexture:null;setDirty();renderTimeline();document.activeElement.blur();renderInspector();scheduleDraw()}))}}
 if(typeOf(a.asset,p)==='actor'&&Object.keys(hairCatalog).length){d=section(h,'Accessories');selectField(d,'Hair',accessoryOf(a)||'',[['','None'],...Object.keys(hairCatalog).filter(x=>!hairCatalog[x].planes||x===accessoryOf(a)).map(x=>[x,hairCatalog[x].label||titleCase(x)])],x=>{a.accessory=x||null;refreshScene()})}
 if(typeOf(a.asset,p)==='actor'&&faceModule){
  d=section(h,'Face');const skinRow=field(d,'Skin tone'),skinInput=el('input');skinInput.type='color';skinInput.value=faceBase(a).skin||'#F1C67B';skinInput.onchange=()=>{a.face??={};a.face.skin=skinInput.value;setDirty();scheduleDraw()};skinRow.append(skinInput);const presets=Object.keys(faceModule.FACE_PRESETS);selectField(d,'Preset','',[['','Choose expression'],...presets.map(x=>[x,titleCase(x)])],x=>{if(!x)return;const profile=faceBase(a);const preset=faceModule.resolveFace({preset:x,...Object.fromEntries(['eyeSpacing','eyeWidth','eyeHeight','eyeY','mouthY'].filter(k=>profile[k]!==undefined).map(k=>[k,profile[k]]))});const k=keyObject(a);k.faceSlots??={};for(const slot of FACE_SLOT_NAMES)k.faceSlots[slot]=Object.fromEntries(slotFields(slot).map(name=>[name,name==='image'?null:preset[name]]));setDirty();renderTimeline();document.activeElement.blur();renderInspector();scheduleDraw()});
  if(!rec?.face)d.append(el('div','hint','This actor has no compatible native face UVs.'));
  for(const slot of FACE_SLOT_NAMES){const v=facePose(a,slot,frame,s.start);d=section(h,slot==='eye.L'?'Left eye + brow':slot==='eye.R'?'Right eye + brow':'Mouth');
   const edit=(k,x)=>{pause();const key=keyObject(a);key.faceSlots??={};key.faceSlots[slot]??={};key.faceSlots[slot][k]=x;setDirty();renderTimeline();scheduleDraw()};
   const textureRow=el('div','field'),textureInput=el('input');textureInput.type='file';textureInput.accept='image/png,image/jpeg,image/webp';textureInput.hidden=true;textureInput.onchange=async()=>{const file=textureInput.files?.[0];if(!file)return;try{const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});await loadTexture(data);edit('image',data);renderInspector()}catch(e){status('Texture could not be decoded',true)}};
   textureRow.append(el('span','',v.image?'Custom texture':'Procedural'),button('Load image',()=>textureInput.click()),button('Clear',()=>{edit('image',null);renderInspector()}),textureInput);d.append(textureRow);
   if(slot==='mouth'){
    selectField(d,'Mode',v.mouthMode,['smile','frown','line','closed','open','round','talking'].map(x=>[x,titleCase(x)]),x=>edit('mouthMode',x));selectField(d,'Talk',v.talkShape,Object.keys(faceModule.TALK_SHAPES).map(x=>[x,titleCase(x)]),x=>edit('talkShape',x));
    for(const [k,l,min,max] of [['mouthWidth','Width',10,42],['mouthHeight','Height',2,26],['mouthCurve','Curve',1,20],['mouthY','Y',63,84],['mouthTilt','Tilt',-5,5]])number(d,l,v[k],x=>edit(k,x),{min,max,step:.25});
    for(const k of ['teeth','tongue'])selectField(d,titleCase(k),v[k]?'true':'false',[['false','Off'],['true','On']],x=>edit(k,x==='true'));
   }else{
    selectField(d,'Mode',v.eyeMode,['dot','normal','wide','squint'].map(x=>[x,titleCase(x)]),x=>edit('eyeMode',x));selectField(d,'Brow',v.browMode,['none','flat','angled','arch'].map(x=>[x,titleCase(x)]),x=>edit('browMode',x));
    for(const [k,l,min,max,step] of [['eyeWidth','Width',4,14,.2],['eyeHeight','Height',4,16,.2],['eyeSpacing','Spacing',14,29,.2],['eyeY','Y',44,56,.2],['eyeLookX','Look X',-1,1,.05],['eyeLookY','Look Y',-1,1,.05],['blink','Blink',0,1,.05],['browHeight','Brow height',5,16,.2],['browAngle','Brow angle',-.65,.65,.025],['browLength','Brow length',7,17,.2],['browWidth','Brow width',1.5,4.5,.1]])number(d,l,v[k],x=>edit(k,x),{min,max,step});
   }
  }
 }
 if(typeOf(a.asset,p)==='prop'){d=section(h,'Attachment');selectField(d,'Owner',a.attach?.owner||'', [['','World'],...s.subjects.filter(x=>x!==a&&typeOf(x.asset,p)==='actor').map(x=>[x.id,titleCase(x.id)])],owner=>{if(!owner)delete a.attach;else {const r=actorMap.get(owner),opts=[...r.controls.keys()].filter(x=>x.includes('socket'));a.attach={owner,socket:opts[0]||'head'}}refreshScene()});
 if(a.attach){const r=actorMap.get(a.attach.owner);selectField(d,'Socket',a.attach.socket,[...r.controls.keys()].map(x=>[x,x]),v=>{a.attach.socket=v;refreshScene()})}}
}
function timecode(f){const sec=Math.floor(f/p.fps);return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60,f%p.fps].map(x=>String(x).padStart(2,'0')).join(':')}
function updatePlayhead(){$('scrub').value=frame;$('frameNumber').value=frame;$('timecode').textContent=timecode(frame);for(const n of $('trackArea').querySelectorAll('.playhead'))n.style.left=100*frame/p.frames+'%'}
function renderTimeline(){refreshShots();
 $('scrub').max=p.frames-1;$('scrub').value=frame;$('frameNumber').max=p.frames-1;$('frameNumber').value=frame;$('fps').value=p.fps;$('timecode').textContent=timecode(frame);$('sceneLabel').textContent=shot().title;
 const h=$('trackArea');h.replaceChildren();const pct=f=>100*f/p.frames+'%',xToFrame=e=>{const r=e.currentTarget.getBoundingClientRect();return Math.floor((e.clientX-r.left)/r.width*p.frames)};
 function lane(name,cls=''){const l=el('div','lane'),lab=el('div','lane-name',name),track=el('div','lane-track '+cls);l.append(lab,track);h.append(l);track.onclick=e=>{pause();setFrame(xToFrame(e))};return track}
 const head=track=>{const x=el('div','playhead');x.style.left=pct(frame);track.append(x)}
 let ruler=lane('Time','ruler'),spacing=Math.max(p.fps,Math.ceil(p.frames/10/p.fps)*p.fps);for(let x=0;x<p.frames;x+=spacing){const t=el('span','tick',(x/p.fps).toFixed(0)+'s');t.style.left=pct(x);ruler.append(t)}head(ruler);
 let clips=lane('Shots');for(const s of p.shots){const b=el('button','shotblock'+(s===shot()?' selected':''),s.title);b.style.left=pct(s.start);b.style.width=pct(s.end-s.start);b.onclick=e=>{e.stopPropagation();pause();setFrame(s.start)};clips.append(b)}head(clips);
 let s=shot(),cam=lane('Camera');for(const f of [s.start,s.end-1]){let k=el('div','diamond');k.style.left=pct(f);cam.append(k)}head(cam);
 for(const a of s.subjects){const t=lane(titleCase(a.id));const bg=el('div','clipbox');bg.style.left=pct(s.start);bg.style.width=pct(s.end-s.start);t.append(bg);for(const f of [s.start,...(a.keys||[]).map(k=>k.frame)]){const k=el('div','diamond');k.style.left=pct(f);k.title='Frame '+f;k.onclick=e=>{e.stopPropagation();pause();select(a.id);setFrame(f)};t.append(k)}head(t);
  if(a.id===selected&&a.actionClips?.length){const actions=lane('  Actions');for(const clip of a.actionClips){const b=el('button','shotblock',R6_ACTIONS[clip.id]?.label||clip.id);b.style.left=pct(clip.start);b.style.width=pct(clip.end-clip.start+1);b.title=clip.id+' · '+clip.start+'–'+clip.end+' · '+clip.speed+'×';b.onclick=e=>{e.stopPropagation();pause();setFrame(clip.start)};actions.append(b)}head(actions)}
  if(a.id===selected&&typeOf(a.asset,p)==='actor'){const ot=lane('  Outfit');for(const f of [...(a.outfitTexture?[s.start]:[]),...(a.keys||[]).filter(k=>Object.hasOwn(k,'outfitTexture')).map(k=>k.frame)]){const k=el('div','diamond');k.style.left=pct(f);k.title='Outfit · '+f;k.onclick=e=>{e.stopPropagation();pause();setFrame(f)};ot.append(k)}head(ot)}
  if(a.id===selected&&typeOf(a.asset,p)==='actor'&&faceModule)for(const slot of FACE_SLOT_NAMES){const laneName=slot==='eye.L'?'  Left eye + brow':slot==='eye.R'?'  Right eye + brow':'  Mouth';const st=lane(laneName);for(const f of [s.start,...(a.keys||[]).filter(k=>k.faceSlots?.[slot]).map(k=>k.frame)]){const k=el('div','diamond');k.style.left=pct(f);k.title=slot+' · '+f;k.onclick=e=>{e.stopPropagation();pause();setFrame(f)};st.append(k)}head(st)}
 }
}
function syncHeroControls(){const s=shot(),hero=resolveHeroActor(s,a=>typeOf(a.asset,p)==='actor'),actors=s.subjects.filter(a=>typeOf(a.asset,p)==='actor'),sel=$('heroActor');sel.replaceChildren();for(const [value,label] of [['auto','Auto'+(hero?' · '+(actors.find(a=>a.id===hero)?.name||titleCase(actors.find(a=>a.id===hero)?.asset||hero)):'')],['none','Off'],...actors.map(a=>[a.id,a.name||titleCase(a.asset)])]){const opt=el('option','',label);opt.value=value;sel.append(opt)}$('heroCoverage').checked=s.heroCoverage!=='lead';sel.value=s.heroActor||'auto';if(!sel.value)sel.value='auto';$('heroLight').value=Math.round((s.heroLightStrength??DEFAULT_HERO_STRENGTH)*100);$('heroLightValue').textContent=$('heroLight').value+'%';}
function renderUI(){if(!p.shots.length)return;showWardrobe();syncHeroControls();$('projectTitle').value=p.title;renderAssets();renderObjects();renderTimeline();renderInspector()}
function fullKey(){const a=subject();if(!a)return status('Select an actor or prop to key',true);const v=pose(a);Object.assign(keyObject(a),copy(v));const js={};for(const j of actorRecord()?.controls.keys()||[])if(a.jointPositions?.[j]||a.keys?.some(k=>k.jointPositions?.[j]))js[j]=jointPosition(a,j,frame,shot().start);if(Object.keys(js).length)keyObject(a).jointPositions=js;if(faceModule&&typeOf(a.asset,p)==='actor'){keyObject(a).faceSlots=Object.fromEntries(FACE_SLOT_NAMES.map(slot=>[slot,facePose(a,slot,frame,shot().start)]))}setDirty();renderTimeline();renderInspector()}
function shiftShot(s,delta){s.start+=delta;s.end+=delta;for(const a of s.subjects){for(const k of a.keys||[])k.frame+=delta;for(const c of a.actionClips||[]){c.start+=delta;c.end+=delta}}}
function resizeShot(n){n=Math.max(1,Math.round(n));let s=shot(),oldEnd=s.end,delta=n-(s.end-s.start);if(!delta)return;pause();s.end=s.start+n;for(const a of s.subjects){a.keys=(a.keys||[]).filter(k=>k.frame<s.end);if(a.actionClips)a.actionClips=a.actionClips.filter(c=>c.start<s.end).map(c=>({...c,end:Math.min(c.end,s.end-1)}))}for(const ss of p.shots)if(ss!==s&&ss.start>=oldEnd)shiftShot(ss,delta);p.frames+=delta;p.captions=(p.captions||[]).flatMap(c=>{if(c.start>=oldEnd)return [{...c,start:c.start+delta,end:c.end+delta}];if(c.start>=s.end&&delta<0)return [];return [{...c,end:Math.min(c.end,s.end)}]});frame=clamp(frame,s.start,s.end-1);refreshScene()}
function appendShot(duplicate){pause();const s=shot(),n=duplicate?copy(s):{title:'Shot '+(p.shots.length+1),start:p.frames,end:p.frames+Math.round(p.fps*2),camera:defaultCamera(),stage:s.stage,subjects:[]};if(duplicate){shiftShot(n,p.frames-s.start);n.title=s.title+' copy'}p.shots.push(n);p.frames=n.end;frame=n.start;selected=n.subjects[0]?.id||'camera';joint='';refreshScene()}
function deleteShot(){if(p.shots.length===1)return status('Keep at least one shot',true);pause();const s=shot(),delta=s.end-s.start;p.shots=p.shots.filter(x=>x!==s);for(const x of p.shots)if(x.start>=s.end)shiftShot(x,-delta);p.captions=(p.captions||[]).filter(c=>c.end<=s.start||c.start>=s.end).map(c=>c.start>=s.end?{...c,start:c.start-delta,end:c.end-delta}:c);p.frames-=delta;frame=Math.min(s.start,p.frames-1);selected=shot().subjects[0]?.id||'camera';joint='';refreshScene()}
function download(blob,name){const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function useProject(q){validate(q);for(const s of q.shots){if(q.native)throw Error('Native film proxy is not an editable Roblox project');for(const a of s.subjects)for(const k of [a,...(a.keys||[])])for(const [id,v] of Object.entries(k.jointPositions||{}))if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw Error('Invalid joint offset: '+id)}pause();currentId=null;loadedDraft=false;p=q;syncPlaybackAudio();frame=0;selected=shot().subjects[0]?.id||'camera';joint='';syncGrade();refreshScene()}
syncGrade();for(const [id,field] of [['gradeSaturation','saturation'],['gradeShadows','shadows'],['gradeSky','skyAmbient'],['gradeAO','ao'],['gradeExposure','exposure'],['gradeVolume','volumetrics'],['gradeBloom','bloom']])$(id).oninput=e=>{p.grade={...grade(),[field]:Number(e.target.value)/100};syncGrade();setDirty();scheduleDraw()};
$('timeOfDay').oninput=e=>{shot().timeOfDay=Number(e.target.value);syncGrade();setDirty();scheduleDraw()};$('moonPhase').oninput=e=>{shot().moonPhase=Number(e.target.value)/100;syncGrade();setDirty();scheduleDraw()};$('overcast').onchange=e=>{shot().overcast=e.target.checked;syncGrade();setDirty();scheduleDraw()};$('heroActor').onchange=e=>{shot().heroActor=e.target.value;syncHeroControls();setDirty();scheduleDraw()};$('heroCoverage').onchange=e=>{shot().heroCoverage=e.target.checked?'cast':'lead';setDirty();scheduleDraw()};$('heroLight').oninput=e=>{shot().heroLightStrength=Number(e.target.value)/100;syncHeroControls();setDirty();scheduleDraw()};$('openTexture').onclick=openTextureEditor;$('lightingAB').onclick=()=>window.open('./lighting-comparison.html','_blank','noopener');$('renderQualityReview').onclick=()=>window.open('./render-quality-review.html','_blank','noopener');$('effectsReview').onclick=()=>window.open('./effects-review.html','_blank','noopener');$('heroReview').onclick=()=>window.open('./flow-match-review.html','_blank','noopener');
$('newProject').onclick=()=>{if(confirm('Start a new workbench project? Export your current JSON first if needed.'))useProject(demo())};
$('loadProject').onclick=()=>$('fileProject').click();$('fileProject').onchange=async e=>{try{useProject(JSON.parse(await e.target.files[0].text()));status('Project imported')}catch(err){status(err.message,true)}e.target.value=''};
$('saveProject').onclick=()=>saveCurrent().catch(saveFailed);
$('exportProject').onclick=()=>{try{download(new Blob([JSON.stringify(validate(p),null,2)],{type:'application/json'}),(p.title||'project').replace(/[^a-z0-9]+/gi,'-')+'.json');status('Project exported')}catch(e){status(e.message,true)}};
$('projectTitle').onchange=e=>{p.title=e.target.value.trim()||'Untitled';setDirty()};$('assetSearch').oninput=renderAssets;$('assetTabs').onclick=e=>{if(e.target.dataset.type){assetFilter=e.target.dataset.type;for(const b of $('assetTabs').children)b.classList.toggle('active',b===e.target);renderAssets()}};
$('addAsset').onclick=async()=>{const url=prompt('GLB path or URL');if(!url)return;const id=prompt('Asset name',url.split('/').at(-1).split('.')[0]);if(!id)return;const kind=prompt('Type: actor, prop, or stage','actor');if(!['actor','prop','stage'].includes(kind))return status('Invalid asset type',true);try{await load(url);p.assets[id]=url;p.assetKinds??={};p.assetKinds[id]=kind;setDirty();renderAssets();status('Asset added')}catch(e){status(e.message,true)}};
$('removeSubject').onclick=()=>{let s=shot();const removed=subject();s.subjects=s.subjects.filter(a=>a.id!==selected&&(!removed||!isWinterProp(a,removed)));for(const a of s.subjects)if(a.attach?.owner===selected)delete a.attach;selected=s.subjects[0]?.id||'camera';joint='';refreshScene()};
$('orbitMode').onclick=()=>cameraMode('orbit');$('cameraMode').onclick=()=>cameraMode('camera');$('resetView').onclick=()=>{if(selected==='stage'&&stageNode){const b=new T.Box3().setFromObject(stageNode),sz=b.getSize(new T.Vector3());orbit.target.copy(b.getCenter(new T.Vector3()));orbit.spherical.set(Math.max(3,sz.length()*.82),1.0,.6)}else{const rec=actorRecord();if(rec){const b=new T.Box3().setFromObject(rec.root);orbit.target.copy(b.getCenter(new T.Vector3()))}else orbit.target.set(0,1.05,0);orbit.spherical.set(6.1,1.33,.40)}cameraMode('orbit')};
$('useView').onclick=()=>{let c=shot().camera,end=selectedCameraEndpoint==='end';c[end?'endEye':'eye']=new T.Vector3().setFromSpherical(orbit.spherical).add(orbit.target).toArray();c[end?'endTarget':'target']=orbit.target.toArray();c[end?'endFov':'fov']=camera.fov;setDirty();select('camera');cameraMode('camera')};
$('gridToggle').onclick=()=>{gridOn=!gridOn;$('gridToggle').classList.toggle('active',gridOn);dirty=true};
$('play').onclick=()=>playing?pause():play();
$('firstFrame').onclick=()=>{pause();setFrame(0)};$('lastFrame').onclick=()=>{pause();setFrame(p.frames-1)};$('prevFrame').onclick=()=>{pause();setFrame(frame-1)};$('nextFrame').onclick=()=>{pause();setFrame(frame+1)};$('scrub').oninput=e=>{pause();setFrame(+e.target.value)};$('frameNumber').onchange=e=>{pause();setFrame(+e.target.value)};$('fps').onchange=e=>{pause();p.fps=clamp(Math.round(+e.target.value)||30,1,120);setDirty();renderTimeline()};
$('addShot').onclick=()=>appendShot(false);$('duplicateShot').onclick=()=>appendShot(true);$('deleteShot').onclick=deleteShot;$('keyFrame').onclick=fullKey;$('deleteKey').onclick=()=>{const a=subject();if(a){a.keys=(a.keys||[]).filter(k=>k.frame!==frame);setDirty();renderTimeline();renderInspector();scheduleDraw()}};
window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA','SUMMARY'].includes(e.target.tagName)||busy)return;if(e.code==='Space'){e.preventDefault();$('play').click()}if(e.key==='ArrowRight')$('nextFrame').click();if(e.key==='ArrowLeft')$('prevFrame').click();if(e.key.toLowerCase()==='k')fullKey()});
$('cancelRender').onclick=()=>{cancel=true;status('Canceling render…')};
async function renderVideo(){
 if(busy)return;pause();try{validate(p)}catch(e){status(e.message,true);return}busy=true;lockEditor(true);cancel=false;$('renderProgress').hidden=false;$('renderMP4').disabled=true;const width=+$('renderSize').value,height=width*16/9;
 try{
  while(drawBusy)await new Promise(r=>setTimeout(r,20));
  const segment=$('scope').value==='shot'?{start:shot().start,end:shot().end}:{start:0,end:p.frames};const config=await findEncoder(width,p.fps);if(!config)throw Error('This browser has no supported H.264 WebCodecs encoder.');
  const output=document.createElement('canvas');output.width=width;output.height=height;const ctx=output.getContext('2d',{alpha:false});
  renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderedShot=null;
  const result=await encode({config,canvas:output,...segment,project:p,cc:$('cc').checked,audioSource:$('sound').checked?p.audioSource:null,draw:async f=>{await drawFrame(f,true);ctx.drawImage(canvas,0,0,width,height);const cue=$('cc').checked&&at(p.captions,f);if(cue){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 '+Math.round(width*.072)+'px Inter, sans-serif';ctx.lineWidth=width*.014;ctx.strokeStyle='#101013';ctx.fillStyle='white';ctx.strokeText(cue.text,width/2,height*(p.captionY??.74),width*.85);ctx.fillText(cue.text,width/2,height*(p.captionY??.74),width*.85)}},cancelled:()=>cancel,progress:(f,n)=>{$('progress').value=f/n;status('Rendering '+f+' / '+n+' frames')}});
  const blob=await (await fetch(result.url)).blob();URL.revokeObjectURL(result.url);download(blob,p.title.replace(/[^a-z0-9]+/gi,'-')+(segment.end-segment.start===p.frames?'':'-shot-'+(p.shots.indexOf(shot())+1))+'.mp4');status('Render complete · '+result.frames+' frames · '+result.seconds.toFixed(2)+'s · '+result.reused+ (result.reused===1?' restored shot':' restored shots'));
 }catch(e){status(e.name==='AbortError'?'Render canceled':e.message,e.name!=='AbortError')}finally{renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));busy=false;lockEditor(false);$('renderProgress').hidden=true;$('renderMP4').disabled=false;layout();renderedShot=null;dirty=true;scheduleDraw()}
}
$('renderQA').onclick=async()=>{
 if(busy)return;pause();busy=true;lockEditor(true);while(drawBusy)await new Promise(r=>setTimeout(r,20));const originalRatio=renderer.getPixelRatio();$('renderQA').disabled=true;$('renderMP4').disabled=true;
 try{const w=270,h=480,lh=30,cols=5,rows=Math.ceil(p.shots.length/cols),board=document.createElement('canvas');board.width=w*cols;board.height=(h+lh)*rows;const ctx=board.getContext('2d');ctx.fillStyle='#111621';ctx.fillRect(0,0,board.width,board.height);ctx.font='13px Arial';ctx.fillStyle='#fff';renderer.setPixelRatio(1);renderer.setSize(w,h,false);let i=0;for(const s of p.shots){const f=s.start+Math.floor((s.end-s.start-1)/2);await drawFrame(f,true);const x=(i%cols)*w,y=Math.floor(i/cols)*(h+lh);ctx.drawImage(canvas,x,y,w,h);ctx.fillText(String(i+1).padStart(2,'0')+'  '+String(s.title).slice(0,30),x+8,y+h+18);status('Checking shot '+(++i)+' / '+p.shots.length);}const blob=await new Promise(r=>board.toBlob(r,'image/jpeg',.92));download(blob,'shot-qa-sheet.jpg');status('QA sheet ready · '+p.shots.length+' shots');}
 catch(e){status(e.message,true)}finally{renderer.setPixelRatio(originalRatio);busy=false;lockEditor(false);$('renderQA').disabled=false;$('renderMP4').disabled=false;layout();renderedShot=null;dirty=true;scheduleDraw();}
};
$('renderMP4').onclick=renderVideo;
// Tiny explicit test surface for browser automation and future agent-authored projects.
window.workbench={get project(){return copy(p)},get frame(){return frame},get controls(){return Object.fromEntries([...actorMap].map(([id,r])=>[id,[...r.controls.keys()]]))},get faceSlots(){return Object.fromEntries([...actorMap].filter(([id,r])=>r.face).map(([id,r])=>[id,Object.fromEntries(Object.entries(r.face.slots).map(([slot,x])=>[slot,x.revision]))]))},get activeOutfits(){return Object.fromEntries([...actorMap].map(([id,r])=>[id,{custom:Boolean(r.outfitURL),meshes:r.outfitMeshes.length}]))},get rendering(){return busy},loadProject:useProject,setFrame,select,addToScene,insertKey:fullKey,insertAction:insertSelectedAction,get actions(){return copy(R6_ACTIONS)},renderVideo,validate:()=>validate(copy(p))};
layout();renderUI();status(loadStatus||'Ready',!!loadError);if(viewMode==='camera')cameraMode('camera');else scheduleDraw();
