import {avenue} from './downtown.mjs'
import {pierRoute} from './beach.mjs'
export const walks={
 resort:{title:'Beach walk',stops:['Plaza','Lobby','Pool','Beach','Pier']},
 city:{title:'City walk',stops:['Plaza','Gate','City Hall','Hilltop','Cinema','Arcade']}
}
// All coordinates describe the floor. Eye height stays relative to the walkway.
export function makePaths(T){
 const vec=(p)=>new T.Vector3(p[0],p[1],p[2]||0),vpath=(list)=>new T.CatmullRomCurve3(list.map(vec))
 function ease(list){
  let result=[vec(list[0])]
  for(let j=1;j<list.length-1;j++){
    const a=vec(list[j-1]),b=vec(list[j]),c=vec(list[j+1])
    const w=Math.min(1.15,b.distanceTo(a)*.43,b.distanceTo(c)*.43)
    result.push(...new T.QuadraticBezierCurve3(b.clone().lerp(a,w/b.distanceTo(a)),b,b.clone().lerp(c,w/b.distanceTo(c))).getPoints(12))
  }
  return result.concat(vec(list.at(-1)))
 }
 function rail(part,stops,look){
  const length=part.map((u,j)=>j?u.distanceTo(part[j-1]):0)
  for(let i=1;i<length.length;i++)length[i]+=length[i-1]
  const size=length.at(-1)
  function at(u){
   u=Math.max(0,Math.min(size,u))
   let i=1;while(i<length.length-1&&length[i]<u)i++
   return part[i-1].clone().lerp(part[i],(u-length[i-1])/(length[i]-length[i-1]))
  }
  const marks=stops.map(s=>{
   const p=vec(s)
   let idx=0;for(let j=1;j<part.length;j++)if(part[j].distanceToSquared(p)<part[idx].distanceToSquared(p))idx=j
   return length[idx]
  })
  function pose(m,portrait,yaw=0,pitch=0){
    const p=at(m),delta=at(m+1.65).sub(at(m-.78)),a=Math.atan2(delta.y,delta.x)+yaw
    const tilt=Math.atan2(delta.z,Math.hypot(delta.x,delta.y))+.053+pitch
    const bell=(center,w)=>Math.exp(-(((m-center)/w)**2))
    const pan=look==='resort'?-.62*bell(17.6,1.85)-.61*bell(34.2,4.12)+.34*bell(53,6)+.87*bell(112,4.8):1.27*bell(29.5,4.11)+1.24*bell(86.25,2.18)-1.05*bell(97.17,3.8)
    const heading=a+pan
    p.z+=1.635
    const aim=p.clone().add(new T.Vector3(7*Math.cos(heading),7*Math.sin(heading),7*Math.tan(tilt)))
    return {eye:p.toArray(),aim:aim.toArray(),fov:portrait?79:63}
  }
  return {size,marks,at,pose}
 }
 const start=[0,-2.58],plaza=[start,[-2.21,-2.44],[-5.41,-2.43],[-7.42,-3.33],[-8.85,-4.4],[-13.08,-4.4],[-17.4,-4.4],[-20.5,-4.4],[-20.5,-11.46],[-21.44,-13.85],[-33.81,-13.85],[-34.45,-11],[-36,-11],[-42.5,-10.21],[-48,-10.15],[-59.66,-11],[-63,-11],pierRoute[0]]
 const west=ease(plaza).concat(vpath(pierRoute).getSpacedPoints(145).slice(1))
 const east=ease([start,[2.74,-2.67],[7.85,-2.73],[9.46,-6.78],[10.55,-7.5],[13.08,-7.5],avenue(-16)])
 for(let d=-15.75;d<30.42;d+=.25)east.push(vec(avenue(d)))
 // Cross at the first dropped kerb and continue on the west sidewalk.
 east.push(...ease([[47,15.5,5.126],[47,26.5,5.126],[43.45,26.5,5.16],[42.51,26.5,5.201],[42.51,29.3,5.26],[42.51,30.4,5.26],[42.51,40.9,5.26],[42.51,55,5.26]]))
 return {resort:rail(west,[start,[-14,-4.4],[-22,-13.85],[-36,-11],pierRoute[0]],"resort"),
         city:rail(east,[start,[10.55,-7.5],avenue(-7),avenue(28),[42.51,30,5.26],[42.51,40.8,5.26]],"city")}
}
