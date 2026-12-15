import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import {at, cameraAt, tracks, sample, cacheByUrl} from './timeline.js'

const mouths=['REST','CLOSED','WIDE','OPEN','ROUND','SMILE']
function actor(asset,subject,start) {
  const root=new T.Group(), model=clone(asset.scene)
  root.add(model)
  const controls=new Map(), morphs=[], channels=tracks(subject,start)
  model.traverse(node=>{
    const key=node.userData.control||node.userData.name||node.name
    if(!node.isMesh||node.isBone) controls.set(key,{node,rest:node.quaternion.clone()})
    if(node.isMesh){
      node.castShadow=true; node.receiveShadow=true
      if(node.isSkinnedMesh)node.frustumCulled=false
      if(node.morphTargetDictionary){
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
      if(node){node.visible=i===v.mouth;node.scale.setScalar(1)}
    }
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
function contact(){
  const c=document.createElement('canvas'); c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'rgba(32,18,28,.54)');g.addColorStop(.6,'rgba(32,18,28,.18)');g.addColorStop(1,'rgba(32,18,28,0)')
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
  const wall=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x9acbc2,roughness:.96}))
  wall.receiveShadow=true;return wall
}
export function makeRenderer(project,canvas,progress){
  const webgl=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  webgl.shadowMap.type=T.PCFSoftShadowMap
  webgl.toneMapping=T.AgXToneMapping
  webgl.toneMappingExposure=1.22
  webgl.shadowMap.enabled=true
  const ctx=canvas.getContext('2d',{alpha:false})
  const cam=new T.PerspectiveCamera(33,9/16,.025,110)
  const scene=new T.Scene();scene.background=new T.Color('#b9dcd3')
  const sun=new T.DirectionalLight(0xffdfb5,2.5)
  sun.position.set(-3,5,4);sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:14})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.012;sun.shadow.bias=-.0002
  const rim=new T.DirectionalLight(0xffdfbb,2.0);rim.position.set(1.7,3,-4)
  scene.add(new T.HemisphereLight(0xfff8ec,0xd5bdd2,1.03),sun,rim)
  const loader=new GLTFLoader(),loaded=new Set()
  const load=cacheByUrl(async url=>{
    const gltf=await loader.loadAsync(url)
    loaded.add(url);progress?.(loaded.size)
    return gltf
  })
  const studioSet=studio(),shadow=contact()
  const get=id=>load(project.assets[id])
  const assets=s=>Promise.all([s.stage?get(s.stage):null,...s.subjects.map(x=>get(x.asset))])
  let current,models,group,version=0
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
      if(group)scene.remove(group)
      group=new T.Group();scene.add(group)
      if(set){
        const stage=set.scene.clone()
        stage.traverse(n=>{if(n.isMesh)n.receiveShadow=true})
        group.add(stage)
      }else group.add(studioSet)
      models=people.map((gltf,i)=>{
        const item=shot.subjects[i],m=actor(gltf,item,shot.start)
        group.add(m.root)
        if(item.pose!=='prop'&&item.contact!==false){m.contact=shadow.clone();group.add(m.contact)}
        return m
      })
      current=shot
      const next=project.shots[project.shots.indexOf(shot)+1]
      if(next)assets(next).catch(()=>{}) // failed requests are evicted and retried on demand
    }
    for(const m of models){
      m.update(f,project.fps)
      if(m.contact){const p=m.root.position;m.contact.position.set(p.x,.008,p.z);m.contact.scale.copy(m.root.scale)}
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
