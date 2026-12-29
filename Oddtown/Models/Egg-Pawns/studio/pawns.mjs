import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
export async function loadPawn(variant='Classic',bytes=null){
  if(!['Classic','Cannon'].includes(variant))throw Error('Use Classic or Cannon')
  const io=new GLTFLoader()
  const {scene}=bytes?await io.parseAsync(bytes,''):await io.loadAsync(new URL('./Egg-Pawn-'+variant+'.glb',import.meta.url).href)
  const root=scene.getObjectByName('Root'), controls={}
  root.removeFromParent()
  // glTF removes periods from node names at import. Return the authored keys as well.
  root.traverse(o=>{
    if(o.isMesh||o.name.includes("|")||o.name.includes("___"))return
    let n=o.userData.name||o.name
    if(!n.includes('.'))n=n.replace(/(Arm|Hand|Leg|Foot|Thumb|Digit\d)(L|R)$/,'$1.$2')
    if(/^(Root|Body|Head|Optics|UpperArm|LowerArm|Hand|Thumb|Digit[0-9]|UpperLeg|LowerLeg|Foot)(\.[LR])?$/.test(n)){o.name=n;controls[n]=o}
  })
  return {root,controls}
}
// Blender / Oddtown stage convention. Preserve glTF local axes for rotations.
export async function forStage(T,variant,bytes){
  const {root,controls}=await loadPawn(variant,bytes)
  const actor=new T.Group()
  actor.name='Egg Pawn / '+variant
  const basis=new T.Group()
  basis.rotation.x=Math.PI/2
  basis.add(root)
  actor.add(basis)
  return {actor,root,controls}
}
