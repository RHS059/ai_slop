import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import {at, cameraAt, tracks, sample, cacheByUrl, speechShapes} from './timeline.js'

const groundedProps=new Set(['chair','throne','kidchair','footstool','counter','rail','gift','package'])
const mouths=['REST','CLOSED','WIDE','OPEN','ROUND','SMILE']
const speechIndexes=new Map(speechShapes.map((name,i)=>['V_'+name,i]))
function actor(asset,subject,start) {
  const root=new T.Group(), model=clone(asset.scene)
  root.add(model)
  const controls=new Map(), morphs=[], speechMorphs=[], channels=tracks(subject,start)
  model.traverse(node=>{
    const key=node.userData.control||node.userData.name||node.name
    if(!node.isMesh||node.isBone) controls.set(key,{node,rest:node.quaternion.clone()})
    if(node.isMesh){
      node.castShadow=true; node.receiveShadow=true
      if(node.isSkinnedMesh)node.frustumCulled=false
      if(node.morphTargetDictionary){
        for(const [name,index] of Object.entries(node.morphTargetDictionary)){
          if(speechIndexes.has(name))speechMorphs.push([node,index,speechIndexes.get(name)])
        }
        let parent=node,tag=''
        while(parent&&!tag.startsWith('Mouth_')){
          tag=parent.userData.name||parent.name
          parent=parent.parent
        }
        morphs.push([node,mouths.indexOf(tag.split('_')[1]),key.endsWith('R')?1:0])
      }
    }
  })
  const mixer=subject.clip?new T.AnimationMixer(model):null
  if(mixer){
    const clip=T.AnimationClip.findByName(asset.animations,subject.clip)
    if(!clip)throw Error('No clip '+subject.clip+' in '+subject.asset)
    const action=mixer.clipAction(clip)
    if(subject.loop===false){action.setLoop(T.LoopOnce);action.clampWhenFinished=true}
    action.play()
  }
  const q=new T.Quaternion(),r=new T.Euler()
  const ctrl=name=>controls.get(name)?.node
  const speechRig=ctrl('speech_rig')
  const matchedSpeech=new Set(speechMorphs.map(([, ,shape])=>shape))
  const speechReady=matchedSpeech.size===speechShapes.length&&Boolean(speechRig)
  const usesSpeech=channels.has('speech')&&speechReady
  const twoMeshMouth=speechReady&&speechRig.userData.mouth_meshes===2
  const legacySpeech=['','MBP','EE','AA','OO','EE'].map(name=>speechShapes.indexOf(name))
  if(speechRig)speechRig.visible=usesSpeech||twoMeshMouth||speechRig.userData.integrated_face===true
  return {root,update(frame,fps){
    const v=sample(channels,frame)
    root.position.fromArray(v.position)
    root.rotation.set(v.rotation[0],v.rotation[1]+v.yaw,v.rotation[2],'YXZ')
    root.scale.setScalar(v.scale)
    if(mixer){
      const t=((frame-start)/fps)*(subject.speed??1)+(subject.offset??0)
      if(subject.loop===false)mixer.clipAction(T.AnimationClip.findByName(asset.animations,subject.clip)).paused=false
      mixer.setTime(t)
    }
    for(const [name,rotation] of Object.entries(v.bones)){
      const part=controls.get(name)
      if(!part)throw Error('Missing '+subject.asset+' control: '+name)
      part.node.quaternion.copy(part.rest).multiply(q.setFromEuler(r.set(...rotation)))
    }
    for(let i=0;i<6;i++){
      const node=ctrl('mouth_'+i)
      if(node){node.visible=!usesSpeech&&i===v.mouth;node.scale.setScalar(1)}
    }
    for(const [mesh,index,shape] of speechMorphs)mesh.morphTargetInfluences[index]=usesSpeech?v.speech[shape]:+(twoMeshMouth&&shape===legacySpeech[v.mouth])
    for(const side of ['L','R']){
      const eye=ctrl('eye.'+side),pupil=ctrl('look.'+side)
      if(eye)eye.scale.y=Math.max(.015,1-v.blink)
      if(pupil){pupil.position.x=.017*v.look[0];pupil.position.y=.013*v.look[1]}
    }
    for(const [mesh,pose,side] of morphs){
      const weights={Lift:v.browLift[side],Tilt:v.browTilt[side],Arch:v.browArch[side],Show:+(pose===v.mouth),LookX:v.look[0],LookZ:v.look[1],Squint:Math.max(0,1-Math.abs(2*v.blink-1)),Blink:Math.max(0,2*v.blink-1),Joy:Math.max(0,-v.blink)}
      for(const [key,index] of Object.entries(mesh.morphTargetDictionary))if(key in weights)mesh.morphTargetInfluences[index]=weights[key]
    }
  }}
}
// Profiles are in stage space: +Z faces camera, matching the timeline.
const lighting = {
  studio:   {bg:0xf2d6bc, key:[-4,6,3,0xffe3cb,3.3], edge:[3,2,-5,0xffe8d0,.36], sky:0xfff1e6, ground:0xd1a58e, ambient:.8, exposure:1.03, bounds:3.0},
  amber:    {bg:0x31252d, key:[-3.8,4.2,2.9,0xffc590,3.4], edge:[2,2,-4,0xadc9ff,.58], sky:0xffede2, ground:0xb17f65, ambient:.55, exposure:1.06, bounds:4.4, practical:[-1.6,2,-2.2,0xffa645,22]},
  home:     {bg:0x3d3040, key:[-3.6,4.2,2.6,0xffca94,3.4], edge:[-.1,2.2,-3.2,0xb0d4ff,.7], sky:0xfff0de, ground:0xd6a275, ambient:.58, exposure:1.08, bounds:4.1, practical:[-1.55,1.55,-2.05,0xffab51,20]},
  atrium:   {bg:0x283b64, key:[-3.8,5,3,0xffd8af,3.25], edge:[2.5,4,-4,0xaacbff,1.0], sky:0xd6e5ff, ground:0xb19380, ambient:.64, exposure:1.04, bounds:5.2, practical:[1.3,2.35,-1.9,0xffa752,24]},
  doorway:  {bg:0x364b6a, key:[-4.4,5.4,2.7,0xffdfbd,3.15], edge:[2.5,2,-3.4,0xb1d4ff,.88], sky:0xcbdfff, ground:0xb3b8c5, ambient:.83, exposure:1.02, bounds:4.8, practical:[-2.6,2.45,-.02,0xffaa56,15]},
}
function lightProfile(shot) {
  if (!shot.stage) return lighting.studio
  return Object.hasOwn(lighting,shot.stage) ? lighting[shot.stage] : lighting.amber
}

function contact(){
  const c=document.createElement('canvas'); c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'rgba(33,24,39,.43)');g.addColorStop(.48,'rgba(33,24,39,.21)');g.addColorStop(1,'rgba(33,24,39,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const shadow=new T.Mesh(new T.PlaneGeometry(1.1,.64),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2
  return shadow
}
function studio(){
  const points=[]
  for(let i=0;i<=22;i++){
    const theta=Math.PI*.5*i/22
    points.push(new T.Vector2(2*(1-Math.cos(theta)),2*Math.sin(theta)))
  }
  const verts=[]
  points.unshift(new T.Vector2(0,-12));points.push(new T.Vector2(16,2))
  for(const [i,p] of points.entries()){
    const q=points[i+1];if(!q)break
    verts.push(-12,p.x,-p.y,12,p.x,-p.y,12,q.x,-q.y,-12,p.x,-p.y,12,q.x,-q.y,-12,q.x,-q.y)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
  const wall=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe8c3a7,roughness:.96}))
  wall.receiveShadow=true;return wall
}
export function makeRenderer(project,canvas,progress){
  const webgl=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  webgl.shadowMap.type=T.PCFShadowMap
  webgl.toneMapping=T.AgXToneMapping
  webgl.shadowMap.enabled=true
  const ctx=canvas.getContext('2d',{alpha:false})
  const cam=new T.PerspectiveCamera(33,9/16,.025,110)
  const scene=new T.Scene();scene.background=new T.Color()
  const sun=new T.DirectionalLight();sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.radius=2.8
  sun.shadow.normalBias=.055;sun.shadow.bias=-.00055
  const rim=new T.DirectionalLight()
  const fill=new T.HemisphereLight()
  const practical=new T.PointLight(0xffab55,0,6,2)
  scene.add(fill,sun,sun.target,rim,practical)
  function lightShot(shot) {
    const profile=lightProfile(shot)
    const [x,y,z,color,power]=profile.key
    const [rx,ry,rz,rcolor,rpower]=profile.edge
    const [tx,,tz]=shot.camera.target
    // Lock the map to static shot space, not the moving view or actors.
    const box=profile.bounds
    scene.background.setHex(profile.bg)
    webgl.toneMappingExposure=profile.exposure
    sun.target.position.set(tx,.75,tz)
    sun.position.set(tx+x,.75+y,tz+z)
    sun.color.setHex(color)
    sun.intensity=power
    Object.assign(sun.shadow.camera,{left:-box,right:box,top:box,bottom:-box,near:.2,far:22})
    sun.shadow.camera.updateProjectionMatrix()
    rim.position.set(rx,ry,rz)
    rim.color.setHex(rcolor)
    rim.intensity=rpower
    fill.color.setHex(profile.sky)
    fill.groundColor.setHex(profile.ground)
    fill.intensity=profile.ambient
    practical.intensity=0
    if(profile.practical){
      const [px,py,pz,pcolor,ppower]=profile.practical
      practical.position.set(px,py,pz)
      practical.color.setHex(pcolor)
      practical.intensity=ppower
    }
  }
  const loader=new GLTFLoader(),loaded=new Set()
  const load=cacheByUrl(async url=>{
    const gltf=await loader.loadAsync(url)
    loaded.add(url);progress?.(loaded.size)
    return gltf
  })
  const studioSet=studio(),shadow=contact()
  const get=id=>load(project.assets[id])
  const assets=s=>Promise.all([s.stage?get(s.stage):null,...s.subjects.map(x=>get(x.asset))])
  const floorProbe=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.32)
  let floor=[],current,models,group,version=0
  function contactY(x,z) {
    if(!floor.length)return .004
    floorProbe.ray.origin.set(x,.12,z)
    return (floorProbe.intersectObjects(floor,false)[0]?.point.y ?? 0)+.002
  }
  function size(w){
    const h=Math.round(w*16/9)
    canvas.width=w;canvas.height=h
    webgl.setSize(w,h,false)
    cam.aspect=w/h;cam.updateProjectionMatrix()
  }
  function caption(text){
    const w=canvas.width,h=canvas.height
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
    ctx.save();ctx.translate(w/2,0);ctx.scale(.68,1)
    ctx.font='italic 900 '+Math.round(w*.089)+'px Inter, Arial, sans-serif'
    ctx.strokeStyle='#101013';ctx.fillStyle='white';ctx.lineWidth=w*.015
    const args=[text,0,h*(project.captionY??.559),w*.92]
    ctx.strokeText(...args);ctx.fillText(...args);ctx.restore()
  }
  async function draw(f,captions=true){
    const request=++version
    const shot=at(project.shots,f)
    if(!shot)throw Error('Frame outside project: '+f)
    if(current!==shot){
      const [set,...people]=await assets(shot)
      if(request!==version)return false
      lightShot(shot)
      if(group)scene.remove(group)
      group=new T.Group();scene.add(group);floor=[]
      if(set){
        const stage=set.scene.clone()
        stage.traverse(n=>{
          if(!n.isMesh)return
          n.receiveShadow=true
          if(/floor/i.test(n.name))floor.push(n)
          // Casters with a contained silhouette only: the closed rooms have
          // wall/roof groups outside frame, which would black out the key.
          n.castShadow=/Christmas.tree|festive.trim/i.test(n.name)
        })
        group.add(stage);stage.updateMatrixWorld(true)
      }else group.add(studioSet)
      models=people.map((gltf,i)=>{
        const item=shot.subjects[i],m=actor(gltf,item,shot.start)
        group.add(m.root)
        const prop=item.pose==='prop'
        if(item.contact!==false&&(!prop||groundedProps.has(item.asset))){
          m.contact=shadow.clone()
          if(prop){
            // Bound reusable prop footprints in their own unposed asset space.
            const bounds=new T.Box3().setFromObject(m.root)
            const size=bounds.getSize(new T.Vector3())
            m.footprint=[Math.max(.08,size.x*.72),Math.max(.08,size.z*.95)]
          }
          group.add(m.contact)
        }
        return m
      })
      current=shot
      const next=project.shots[project.shots.indexOf(shot)+1]
      if(next)assets(next).catch(()=>{}) // failed requests are evicted and retried on demand
    }
    for(const m of models){
      m.update(f,project.fps)
      if(m.contact){
        const p=m.root.position, scale=m.root.scale.x
        const y=contactY(p.x,p.z)
        m.contact.position.set(p.x,y,p.z)
        m.contact.visible=!m.footprint||Math.abs(p.y-y)<.065
        m.contact.scale.set(scale*(m.footprint?.[0]??1),scale*(m.footprint?.[1]??1),1)
        m.contact.rotation.z=-m.root.rotation.y
      }
    }
    const v=cameraAt(shot,f);cam.fov=v.fov;cam.position.fromArray(v.eye);cam.lookAt(...v.target);cam.updateProjectionMatrix()
    webgl.render(scene,cam)
    ctx.drawImage(webgl.domElement,0,0)
    const cue=at(project.captions,f)
    if(captions&&cue)caption(cue.text)
    return true
  }
  return {draw,size,stats:()=>({...webgl.info.render,loaded:loaded.size}),shadows:enabled=>{webgl.shadowMap.enabled=enabled}}
}
