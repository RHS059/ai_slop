// The clock is shared with the countdown, including jumps into the middle of a fall.
const {sin,cos,PI,exp}=Math
const smooth=(a,b,x)=>{const q=Math.min(1,Math.max(0,(x-a)/(b-a)));return q*q*(3-2*q)}
const path=[
 // x, touchdown y, touchdown cue, yaw
 [ .119,-15.46,49.19,180],[-2.09,-15.34,49.61,207],[3.55,-14.06,49.89,142],
 [-5.04,-13.41,50.23,202],[6.48,-15.97,50.58,149],[-8.73,-14.01,50.86,209],[9.9,-13.22,51.17,168]]
export function arrival(T,k,set,bot){
 const sky=k.root.getObjectByName('Atmosphere').material
 const src=sky.fragmentShader
 const a=src.indexOf('float warm=pow(max(.0,heights)'),b=src.indexOf('}else{',a)
 if(a<0||b<0)throw Error('Missing evening sky')
 // The short has its own natural dusk. Keep the driving world's preset intact.
 sky.fragmentShader=src.slice(0,a)+`
    float warm=pow(max(.0,heights),2.);
    float duskFade=smoothstep(48.,67.45,time);
    vec3 horizon=mix(vec3(.95,.71,.53),vec3(1.07,.665,.342),warm);
    vec3 high=vec3(.092,.194,.38);
    c=mix(horizon,vec3(.424,.475,.618),smoothstep(.03,.39,h));
    c=mix(c,high,smoothstep(.18,.78,h));
    c+=vec3(.294,.127,.048)*exp(-6.4*a);
    vec3 bank=mix(vec3(.94,.628,.447),vec3(.287,.31,.482),smoothstep(.035,.41,h));
    c=mix(c,bank,.9*cloud);
    c+=vec3(.79,.423,.23)*strand*(.21+.45*warm);
    float disc=1.-smoothstep(.020,.0228,a);
    c+=vec3(.66,.398,.163)*exp(-25.*a)+disc*vec3(2.38,2.31,1.89);
    c=mix(c,vec3(.068,.098,.226)+vec3(.42,.215,.156)*exp(-8.*h)+.09*strand+.07*cloud,duskFade*.87);
    c+=duskFade*star*.44;
  `+src.slice(b)
 const fleet=new T.Group()
 fleet.name='Station Square / landing party'
 k.root.add(fleet)
 const blastMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 at;void main(){
    float h=at.y;
    vec3 c=mix(vec3(.015,.49,2.4),vec3(.79,1.94,2.4),smoothstep(.38,.96,h));
    gl_FragColor=vec4(c,h*h*.83);
   }`})
 const cone=new T.CylinderGeometry(.148,.012,1,16,1,true)
 cone.rotateX(PI/2);cone.translate(0,0,-.5)
 const fogGeo=new T.SphereGeometry(1,10,7)
 const squad=path.map(([x,y,at,yaw],index)=>{
   const g=bot('stand',index?'far':'full',1.033,[1,2,5].includes(index)?'cannon':'classic')
   fleet.add(g)
   const jets=[-1,1].map(sign=>{
     const flame=new T.Mesh(cone,blastMat);flame.position.set(sign*.44,.22,.63)
     g.add(flame);return flame
   })
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{power:{value:0}},
     vertexShader:`varying vec3 axis;void main(){axis=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform float power;varying vec3 axis;void main(){gl_FragColor=vec4(.831,.717,.643,power*pow(max(.0,normalize(axis).z),2.7));}`})
   const puffs=Array.from({length:12},()=>{let p=new T.Mesh(fogGeo,mat);fleet.add(p);return p})
   return {x,y,at,yaw,g,jets,mat,puffs,index}
 })
 const {hull,alarm}=set
 return function frame(time){
   const lit=time>=40&&time<66
   fleet.visible=lit&&time>=46.85&&(time<51.98||time>=53&&time<56||time>=61)
   if(!lit)return
   const shade=smooth(47.6,65.96,time),u=k.uni
   u.solar.value.set(.165,-1,.158).normalize()
   u.lightColor.value.set(1.12-.82*shade,.777-.382*shade,.53+.132*shade)
   u.bounce.value.set(.446-.24*shade,.419-.227*shade,.525-.151*shade)
   u.mist.value.set(.893-.74*shade,.569-.381*shade,.441-.102*shade)
   u.night.value=shade*.48
   alarm.visible=time<41.58
   alarm.rotation.z=.48*sin((time-40)*4.16)
   hull.visible=time>=41.58&&time<55.99
   hull.scale.setScalar(.85)
   hull.position.set(2.3-(time-48.7)*1.77,-28+(time-48.7)*4.12,20.9+(time-48)*.12)
   hull.rotation.z=-2.57+.051*(time-48)
   if(!fleet.visible)return
   for(const {x,y,at,yaw,g,jets,mat,puffs,index:i} of squad){
     const t=time-at
     g.visible=t>=-2.13
     if(!g.visible)continue
     const q=1+Math.min(0,t/2.13)
     const z=19.56*(1-q*q)*(1-.36*smooth(.77,1,q))
     const flare=smooth(-1.62,-.32,t)*(1-smooth(-.12,.13,t))
     g.position.set(x,y-8.16*(1-q),z);g.rotation.z=yaw*PI/180
     for(const flame of jets){
       flame.visible=flare>.01
       flame.scale.set(1,1,(1.64+.46*sin(41*t+i))*flare)
     }
     const puff=smooth(-.08,.15,t)*(1-smooth(.15,1.37,t))
     mat.uniforms.power.value=.73*puff
     puffs.forEach((m,j)=>{
       m.visible=puff>.002
       if(!m.visible)return
       const a=j*2.399+i,r=.44+Math.max(0,t+.08)**.61*(1.54+.29*cos(j*3.2))
       m.position.set(x+cos(a)*r,y+sin(a)*r,.04+.21*t+.083*cos(j*1.4))
       m.scale.set(.58+.5*t,.65+.5*t,.32+.26*t+.109*sin(j*1.15))
     })
     moveBot(T,g,10.25,t,0,time,i)
   }
 }
}
import {moveBot} from '../bots/bots.mjs?v=47'
// Use a short, low tilt off the flashing beacon, then let the audience see
// above the cart while Kit is looking into her hands.
export function outside(t){
 const camera=(eye,aim,fov,bank)=>({eye,aim,fov,roll:bank*PI/180,locked:true})
 if(t<41.58){
   const f=t-40
   return camera([1.23-.26*f,-.956-.39*f,2.20-.24*f],[1.44,.61,2.47+.09*f],53,-6+3*f)
 }
 if(t<44.1){
   const f=t-41.58,u=smooth(41.58,44.85,t)
   return camera([-1.36+.45*f,-3.48-.38*f,1.24+.12*f],[4.16-.44*f,-17.03,5.11+3.7*u],69-6*u,3.3-5*u)
 }
 if(t>=46.85&&t<50.27){
   function jolt(at){
     const d=t-at
     return d>0?sin(35*d)*exp(-11*d):0
   }
   const kick=jolt(49.19)+.61*jolt(49.61)+.46*jolt(49.89)
   const u=smooth(47.06,49.49,t),v=t-47
   return camera([.03-.82*v,-4.33-.56*v,1.55-.22*v],[.48,-16.8,9.63-6.85*u-.32*kick],79-13*u,-3.9+u*4.6+.38*kick)
 }
 if(t>=50.27&&t<51.98){
   const f=t-50.27
   return camera([-1.555-.28*f,-12.26+.37*f,.226],[.05,-15.14+.48*f,1.11+.22*f],76,-4+1.74*f)
 }
 if(t>=63.07&&t<66){
   const a=smooth(63.09,65.98,t)
   const landing=((t-50.26)%.6625),bounce=sin(43*landing)*exp(-landing*12)
   return camera([.061,-2.365,1.179+.008*bounce],[.119,-5.96,1.85-.64*a-.059*bounce],57+22*a,-2.65+3*a+.14*sin(t*5)+.24*bounce)
 }
}
