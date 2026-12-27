import {car} from './motors.mjs'
import {circuit as r,ease} from './ringroad.mjs'
const {sin,cos,PI,atan2,hypot,min,max}=Math
const {pt,wrap,size,width,angle,crest,turn,top,west,coast,beach,arch,gate}=r
export const driveInfo={title:'Road loop',stops:['Station','Shops','Skyway','Inlet','Beach','Quay']}
// A continuous traffic clock keeps headways fixed even while the cars slow for the plaza.
// Per-lane odometers account for grade and the difference in radius on curves.
const steps=3200,dt=size/steps
const clocks=[new Float64Array(steps+1),new Float64Array(steps+1),new Float64Array(steps+1)]
function speed(s){
 return 5.4+2.1*ease((s-30)/24)+6.4*ease((s-86)/66)-3.9*ease((s-254)/68)-2.45*ease((s-478)/34)-3.6*ease((s-505)/18)+1.45*ease((s-537)/8)
}
export const lane=(s,d=1,z=0)=>pt(s,-d*width(s)*.501,z)
function chord(a,b){return hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
for(let i=1;i<=steps;i++){
 const s=i*dt
 clocks[0][i]=clocks[0][i-1]+dt/speed(s-dt*.5)
 for(let d of [1,-1]){
  const a=clocks[d===1?1:2]
  a[i]=a[i-1]+chord(lane(s-dt,d),lane(s,d))
 }
}
export const duration=clocks[0][steps]
function integrate(values,s){
 const j=Math.max(0,Math.min(steps-1,Math.floor(s/dt)))
 return values[j]+(values[j+1]-values[j])*(s/dt-j)
}
export const clock=s=>integrate(clocks[0],wrap(s))+Math.floor(s/size)*duration
export function position(time){
 const n=Math.floor(time/duration),t=time-n*duration
 let l=0,h=steps
 while(h-l>1){const i=(l+h)>>1;if(clocks[0][i]<t)l=i;else h=i}
 return n*size+(l+(t-clocks[0][l])/(clocks[0][h]-clocks[0][l]))*dt
}
export function locate(s,d,L){
 const a=lane(s-d*L*.5,d),b=lane(s+d*L*.5,d)
 const pos=a.map((v,i)=>(v+b[i])*.5)
 const pitch=atan2(b[2]-a[2],hypot(b[1]-a[1],b[0]-a[0]))
 const yaw=atan2(b[1]-a[1],b[0]-a[0])-PI*.5
 const delta=angle(s+d*L*.5)-angle(s-d*L*.5)
 const travel=clocks[d===1?1:2]
 const odo=d*(Math.floor(s/size)*travel[steps]+integrate(travel,wrap(s)))
 return {pos,yaw,pitch,odo,steer:atan2(sin(delta),cos(delta))}
}
function mount(g,s,d){
 const {pos,yaw,pitch,odo,steer}=locate(s,d,g.userData.wheelbase)
 g.position.set(pos[0],pos[1],pos[2]+.011)
 g.rotation.set(pitch,0,yaw,'ZYX')
 g.userData.roll(odo,steer)
}
const frames={
 'drive-start':0, 'drive-rise':39,'drive-ramp':115,'drive-arc':151,'drive-deck':227,'drive-exit':201,'drive-down':281,
 'drive-palms':coast+13,'drive-key':coast+46,'drive-bay':beach+10,'drive-home':arch+23,'drive-gate':525,
 "drive-canyon": 160, "drive-under": 163, "drive-city": 268, "drive-air": 421, "drive-front": 425, "drive-water": 520, 'loop-map':401
}
export const startDistance=id=>id==='loop-map'?0:(frames[id]??({'high-avenue':57,'high-luna':62,'high-arcade':74,'high-garden':192,'high-roofs':143,lookout:coast+50})[id]??0)
export function traffic(k){
 const fleet=[0,2,3,1,1,3,2,1].map((kind,i)=>({g:car(k,'Traffic · '+i,kind),d:i<4?1:-1,phase:[0,.134,.478,.76,.099,.392,.629,.909][i]}))
 const hero=fleet[0].g
 k.traffic=(s,hide=false)=>{
   k.stationing=s
   const t=clock(s)
   for(const {g,d,phase} of fleet)mount(g,position(d*t+phase*duration),d)
   hero.visible=!hide
 }
 k.selectView=id=>{k.stationing=frames[id]??409;k.traffic(k.stationing)}
 k.selectView('overview')
}
function ahead(s,m,tall,yaw=0,pitch=0){
 const lead=m?1.2:-7.11
 let e=lane(s+lead,1,m?1.4:tall?2.671:2.371),a=lane(s+(m?10.4:tall?3.5:4.5),1,m?1.72:1.497)
 const rot=atan2(a[1]-e[1],a[0]-e[0])+yaw
 const tilt=atan2(a[2]-e[2],hypot(a[1]-e[1],a[0]-e[0]))+pitch
 return {eye:e,aim:[e[0]+10*cos(rot),e[1]+10*sin(rot),e[2]+10*Math.tan(tilt)],fov:m?(tall?80:61):tall?77:54}
}
export function driveRoute(T){
 return {size,marks:[0,62,123,268,coast+13,505],duration,clock,position,at:s=>new T.Vector3(...lane(s)),
 pose:(s,tall,yaw,pitch,hood=false)=>ahead(s,hood,tall,yaw,pitch)}
}
export function roadViews(){
 function chase(id,name,description,s=frames[id],y=0,p=0){
   const a=ahead(s,false,false,y,p),b=ahead(s,false,true,y,p)
   return [id,name,a.eye,a.aim,a.fov,description,b.eye,b.aim,b.fov]
 }
 return [
 ['loop-map','Coastal circuit',[-12,36.999,356],[-12,37,0],42,'Start at Bayshore gate. The street climbs into the city, crosses the skyway and follows the sandbar back to the station.',[-12,36.999,354],[-12,37,0],68],
 ['skyline','From the plaza',[-.217,-12.23,1.89],[.52,5.973,7.96],54,'The station roof and the wooded ridge frame the tallest towers.',[-.246,-11.981,1.67],[.22,7,8.7],67],
 chase('drive-start','Bayshore gate','The two lanes cross the plaza edge between the brass columns of the original gate.'),
 chase('drive-rise','The crest','Follow the climb above City Hall as the shop-lined avenue opens up ahead.',39,0,.033),
 chase('drive-ramp','Skyway approach','The expressway rises over the street grid on concrete piers.',115,0,.043),
 chase('drive-arc','Above the avenue','Twin steel girders support the upper road between the office towers.',151,0,.019),
 ["drive-canyon", "Skyway canyon", [31, 97, 31], [3, 97, 17], 59, "The road passes between the high-rise blocks.", [31, 97, 31], [3, 97, 17], 77],
 ["drive-city", "High city", [-126, 6, 79], [-33, 57, 12.413], 51, "The expressway cuts through the upper district.", [-126, 6, 79], [-33, 57, 12.413], 69],
 ['drive-deck','High crossing',[-87.6,82.91,28.12],[-34,98,17.3],58,'Look below the flyover for the ground-level streets and rooftop gardens.',[-87.6,82.91,28.12],[-34,98,17.3],66],
 ["drive-under", "Under the viaduct", [14.46, 89, 8.76], [0, 98, 17], 65, "Look up through the columns at the girders and daylight between the towers.", [14.46, 89, 8.76], [0, 98, 17], 82],
 chase('drive-exit','Western curve','Follow the guardrail over the channel as the towers give way to water.'),
 chase('drive-down','Lagoon descent','The long bend descends from the skyline to the reef.'),
 ["drive-air", "Lagoon panorama", [-104, -79, 24], [-72, -29, 2.2], 54, "The barrier beach lies between the lagoon and the open sea.", [-104, -79, 24], [-72, -29, 2.2], 72],
 chase('drive-palms','Palm Road','Rows of palms cast shadows across the sandbar. Water borders both sides of the road.'),
 chase('drive-key','Rescue bend','The outer beach runs along the sweeping left turn.'),
 ["drive-front", "Roadster", [-59, -62.6, 3.1], [-72, -56.6, 0.95], 42, "Looking back along the beach road.", [-59, -62.6, 3.1], [-72, -56.6, 0.95], 60],
 ['lookout','Lifeguard station',pt(coast+50,2,2.37),pt(coast+55,-10.2,2.56),41,'A view from the road out to the rescue tower and the open sea.',pt(coast+50,2,2.37),pt(coast+55,-10.2,2.56),56],
 chase('drive-bay','Beach straight','The rocky loop marks the inner lagoon. The expressway is behind the car now.'),
 chase('drive-home','Across the inlet','The bridge curves back toward the old waterfront.',arch+23,.03,0),
 ["drive-water", "Quay bridge", [-12, -47, 9.6], [5, -19, 3], 51, "The last span leads to the old town.", [-12, -47, 9.6], [5, -19, 3], 69],
 chase('drive-gate','Station return','A tight right turn at the promenade leads back through Bayshore gate.',525,-.05,.005)
 ]
}
