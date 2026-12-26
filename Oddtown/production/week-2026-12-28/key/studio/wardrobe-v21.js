// Winter garments are ordinary outfit atlases and torso props. Keep existing outfit keyframes intact.
export function outfitFor(wardrobe,actor) {
  return Object.hasOwn(wardrobe,actor.asset) ? wardrobe[actor.asset] : null;
}
export function wearsWinter(wardrobe,actor) {
  const entry=outfitFor(wardrobe,actor);
  return !!entry && actor.outfitTexture===entry.outfitTexture;
}
export function castState(wardrobe,project) {
  let total=0, dressed=0;
  for (const shot of project.shots) for (const actor of shot.subjects) {
    if (!outfitFor(wardrobe,actor)) continue;
    total++;
    if (wearsWinter(wardrobe,actor)) dressed++;
  }
  return {total,dressed};
}
export function isWinterProp(item,owner) {
  return item.attach?.owner===owner.id && item.attach.socket==='torso' && item.asset==='winter_'+owner.asset;
}
export function changeWardrobe(wardrobe,project,enabled,only=null) {
  let count=0;
  for (const shot of project.shots) for (const actor of [...shot.subjects]) {
    if (only && actor!==only) continue;
    const entry=outfitFor(wardrobe,actor);
    if (!entry) continue;
    const wearing=wearsWinter(wardrobe,actor);
    if (!enabled) {
      if (!wearing) continue;
      if (Object.hasOwn(actor,'beforeWinter')) actor.outfitTexture=actor.beforeWinter;
      else delete actor.outfitTexture;
      delete actor.beforeWinter;
      shot.subjects=shot.subjects.filter(x=>!isWinterProp(x,actor));
    } else {
      if (!wearing) {
        if (Object.hasOwn(actor,'outfitTexture')) actor.beforeWinter=actor.outfitTexture;
        actor.outfitTexture=entry.outfitTexture;
      }
      if (entry.accessory && !shot.subjects.some(x=>isWinterProp(x,actor))) {
        const asset='winter_'+actor.asset;
        project.assets[asset]=entry.accessory;
        project.assetKinds??={};
        project.assetKinds[asset]='prop';
        let id='winter_'+actor.id;
        while (shot.subjects.some(x=>x.id===id)) id+='_';
        shot.subjects.push({id,asset,position:[0,0,0],scale:1,rotation:[0,0,0],pose:'prop',contact:false,attach:{owner:actor.id,socket:'torso'}});
      }
    }
    count++;
  }
  return count;
}
