export const walks={
 flight:{title:'Bridge walk',stops:['Hatch','Hangar','Junction','Bridge','Helm']},
 cross:{title:'Wing walk',stops:['Turbine','Coolant','Hangar','Cradle','Workshop']}
}
export function shipPaths(T){
 function path(nodes,marks){
  const curve=new T.CatmullRomCurve3(nodes.map(p=>new T.Vector3(...p)),false,'centripetal')
  curve.arcLengthDivisions=500
  const size=curve.getLength(),at=m=>curve.getPointAt(Math.min(1,Math.max(0,m/size)))
  const stops=marks.map(idx=>curve.getLengths(500)[Math.round(idx*500/(nodes.length-1))])
  function pose(m,tall,yaw,pitch){
    const i0=at(m-.55),i1=at(m+.55),p=at(m)
    const a=Math.atan2(i1.y-i0.y,i1.x-i0.x)+(yaw||0)
    const t=m/size,near=x=>Math.exp(-((t-x)**2)/.008)
    let pan=nodes.length>6?-.59*near(1):1.57*near(stops[3]/size)+1.46*near(stops[1]/size)
    let slope=.052+(pitch||0)
    p.z+=1.635
    return {eye:p.toArray(),aim:[p.x+5*Math.cos(a+pan),p.y+5*Math.sin(a+pan),p.z+5*Math.tan(slope)],fov:tall?78:64}
  }
  return {size,marks:stops,at,pose}
 }
 return {
   flight:path([[0,4.92,0],[0,.32,0],[0,-5,0],[0,-9.5,0],[0,-12.75,0],[-1.49,-14.8,0],[-1.96,-16.86,0],[-1.7,-18.72,0],[-.69,-19.5,0]],[0,1,3,5,8]),
   cross:path([[-12.53,.32,0],[-7.7,.32,0],[0,.32,0],[10.55,.32,0],[14.35,.32,0]],[0,1,2,3,4])
 }
}
