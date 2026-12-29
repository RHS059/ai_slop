// Set layout for this cut only. The same transform is applied to every shot.
export const span=2
export const centers={
 station:[0,-1.77],quay:[21.3,-8.52],court:[31.31,3.92],lobby:[-17.612,-4.393]
}
export function expand(k){
 // Single props and buildings keep their real dimensions. Surfaces and the
 // continuous road/viaduct network get the full footprint of the expanded map.
 const ground=/^(Piazza$|Quayside stonework|Bookends|Open water|Shore walk|Harbour · quay|North headland|Lagoon reef|Outer coast|Hotel · (Lobby floor|Seafront limestone|Coping and steps|Seawall)|Downtown · (bayshore drive|sea wall|courthouse apron|crest foundation|south boundary)|Ring · (road |barrier |crosswalks)|Ivory strand|Sand shelf|Terrace paving|Palm pier|Station · ridge walk)/
 for(let g of k.root.children){
   if(g.name==='Atmosphere')continue
   const p=g.position
   // These props are mounted inside the standing sets, in local metres.
   if(g.name.startsWith('Riviera •'))continue
   if(g.name==='Second hand'){p.y+=8.6;continue}
   p.x*=span;p.y*=span
   if(ground.test(g.name)){g.scale.x*=span;g.scale.y*=span}
   else if(p.x===0&&p.y===0&&g.name!=='Atmosphere'){
    // Multi-object scenic batches with positions authored in world space.
    g.scale.x*=span;g.scale.y*=span
   }
 }
}
// Reset exactly the objects hidden by the prior cut, retaining any deliberate
// visibility decisions from the world loader.
export function cutaways(){
 const restore=new Map()
 function hide(...objects){
   for(const o of objects)if(o){
     if(!restore.has(o))restore.set(o,o.visible)
     o.visible=false
   }
 }
 function reset(){
   for(const [o,visible] of restore)o.visible=visible
   restore.clear()
 }
 return {hide,reset}
}
