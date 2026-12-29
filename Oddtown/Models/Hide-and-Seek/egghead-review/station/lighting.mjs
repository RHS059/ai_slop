// The distant shoreline and all three districts share one sky and one time of day.
export const settings={top:0x105cc7,horizon:0xd4eeff,mist:0xadcfec,fog:.0057,key:[-.45,-.72,1.12],solar:[-.37,.95,.49],coast:true}
export function lighting(T,k){
 const {uni,p}=k
 const day={key:settings.key,solar:settings.solar,lightColor:0xfff0d9,bounce:0x8d9eb9,mist:0xabcff0}
 const dusk={key:[.101,-1,.355],solar:[.084,-1,.151],lightColor:[1.189,.472,.306],bounce:[.365,.287,.585],mist:[.571,.192,.49]}
 const night={key:[.11,-.8,.61],solar:[.172,-1,.265],lightColor:[.355,.432,.551],bounce:[.185,.214,.274],mist:[.112,.146,.204]}
 const presets={day,dusk,night}
 k.setTime=value=>{
   const mode=value===true||value==='sunset'?'dusk':value===false?'day':value
   if(!Object.hasOwn(presets,mode))throw Error('Unknown lighting mode')
   if(mode===k.timeOfDay)return
   k.timeOfDay=mode
   uni.sundown.value=+(mode!=='day')
   uni.night.value=+(mode==='night')
   for(const [name,v] of Object.entries(presets[mode])){
     const rgb=typeof v==='number'?[(v>>16)/255,((v>>8)&255)/255,(v&255)/255]:v
     uni[name].value.set(...rgb)
   }
   uni.key.value.normalize()
   uni.solar.value.normalize()
   k.toggleFixtures?.(mode==='night')
   uni.hasMap.value=0
 }
 k.setFocus=(eye,aim)=>{
   const e=new T.Vector3(...eye),f=new T.Vector3(...aim),d=e.distanceTo(f)
   const range=d>208?153:d>69?118:d>32?47:d>20?36:26
   const next=range>90?new T.Vector3(-12,27,9):f.lerp(e,.19)
   next.z=Math.max(1.8,Math.min(next.z,36))
   if(!p.focus||next.distanceTo(p.focus)>4.5||p.shadowSize!==range){
     p.focus=next;p.shadowSize=range;uni.hasMap.value=0
   }
   uni.haze.value=.0067/(1+Math.max(0,d-12)*.026)
 }
 k.setTime('day')
}
