// City Hall waterworks. All jets, droplets and their impact points use local metre coordinates.
const tau=Math.PI*2,{sin,cos,sqrt}=Math
const vertex=`
  attribute vec4 fluid;
  varying vec3 P,N,U;
  varying vec4 data;
  void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    P=world.xyz; U=position; N=mat3(modelMatrix)*normal; data=fluid;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`
const shader=`
  varying vec3 P,N,U;
  varying vec4 data;
  uniform float sundown,night,haze,depthBase,depthRange;
  uniform vec3 key,mist;
  vec2 hash(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.xx+h.yz)*h.zy);
  }
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i).x,hash(i+vec2(1.,0.)).x,f.x),
               mix(hash(i+vec2(0.,1.)).x,hash(i+1.).x,f.x),f.y);
  }
  vec3 fog(vec3 c){
    c=mix(c,mix(c,vec3(dot(c,vec3(.3,.59,.11))),.62)*vec3(.437,.53,.61)+vec3(.025,.032,.046),night);
    return mix(c,mist,1.-exp(-haze*max(0.,distance(P,cameraPosition)-10.)));
  }
  vec3 sky(vec3 dir){
    float a=smoothstep(-.2,.84,dir.z);
    vec3 day=mix(vec3(.86,.99,1.),vec3(.18,.59,1.),a);
    vec3 dusk=mix(vec3(1.,.55,.26),vec3(.22,.09,.53),a);
    return mix(mix(day,dusk,sundown),mix(vec3(.186,.169,.161),vec3(.024,.057,.118),a),night);
  }`
// Shallow tiled pool. The closest nozzle in each tier drives its own wavetrain.
const pool=shader+`
  float basin(vec2 p,float a,float number,float r){
    float q=6.283185307/number;
    float w=round((atan(p.y,p.x)-a)/q)*q+a;
    return length(p-vec2(cos(w),sin(w))*r);
  }
  float lace(vec2 p){
    vec2 i=floor(p),f=fract(p);
    float d=2.,e=2.;
    for(int k=0;k<9;k++){
      vec2 j=vec2(mod(float(k),3.),floor(float(k)/3.))-1.;
      vec2 q=j+hash(i+j)-f;
      float x=dot(q,q);
      e=min(e,max(d,x)); d=min(d,x);
    }
    return exp(-16.*(e-d));
  }
  void main(){
    vec3 v=normalize(cameraPosition-P);
    vec2 p=U.xy;
    float r=length(p),m=noise(p*15.);
    float a=basin(p,.14,8.,1.55), b=basin(p,.14+.392699,8.,.91);
    float wave=sin(51.*a+1.2*m)*exp(-3.1*a)+.88*sin(63.*b+m)*exp(-3.4*b);
    float glint=wave+.45*m+.32*noise(p.yx*31.+m)+.11*sin(51.*r+3.*m);
    float h=glint*.008;
    vec3 n=normalize(cross(dFdx(vec3(p,h)),dFdy(vec3(p,h))));
    if(n.z<0.) n=-n;
    vec2 uv=p+n.xy*.095;
    float tile=max(abs(fract(uv*8.)-.5).x,abs(fract(uv*8.)-.5).y);
    float cells=lace(uv*5.2+vec2(m,glint)*.38);
    float shade=smoothstep(0.,.35,1.925-r)*smoothstep(.28,.68,r);
    vec3 c=mix(vec3(.006,.29,.44),vec3(.024,.73,.84),.37+.63*shade);
    c+=.07*(smoothstep(.43,.51,tile)+m);
    c+=vec3(.3,.44,.22)*cells*(.5+.5*shade);
    c*=mix(vec3(1.),vec3(.70,.81,.95),sundown);
    float fr=pow(1.-max(dot(n,v),0.),3.);
    vec3 refl=reflect(-v,n);
    c=mix(c,sky(refl),.12+.38*fr);
    c+=vec3(1.,.94,.75)*pow(max(0.,dot(key,refl)),35.);
    float foam=smoothstep(.53,.94,glint)*.58+(1.-smoothstep(.025,.21,min(a,b)))*.74;
    c=mix(c,vec3(.96,1.,1.),min(1.,foam));
    float depth=clamp((distance(P,cameraPosition)-depthBase)/depthRange,.018,.992);
    gl_FragColor=vec4(fog(c),depth);
  }`
const streams=shader+`
  void main(){
    vec3 v=normalize(cameraPosition-P);
    vec3 n=normalize(N);
    float misting=data.z,angle=data.x,along=data.y;
    float thread=noise(vec2(angle*10.+data.w,along*18.));
    float fleck=noise(vec2(angle*6.+data.w,along*49.+.38*thread));
    float bubbles=smoothstep(.53,.78,fleck*.6+thread*.4);
    float rim=pow(1.-abs(dot(v,n)),1.55);
    float light=dot(n,key)*.5+.5;
    vec3 r=reflect(-v,n);
    vec3 c=mix(vec3(.05,.62,.88),vec3(.37,.94,1.),thread*.74+light*.26);
    c=mix(c,sky(r),.11+.16*rim);
    float foam=clamp(misting*(.6+.5*fleck)+.64*bubbles+.6*rim,0.,1.);
    c=mix(c,vec3(.97,1.,1.),foam);
    c+=.73*pow(max(dot(r,key),0.),12.)+.19*smoothstep(.75,.92,thread);
    float opacity=clamp(.41+.22*thread+.46*foam+.12*rim,0.,.98);
    gl_FragColor=vec4(fog(c),opacity);
  }`
export function civicwater(T,k){
 const {part,cyl,ring,quad,box,tint,uni}=k
 let seed=48274
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const stone=0xe6ceb3,cream=0xf6e7c9,bronze=0x99623c,patina=0x22666e,gold=0xe8a445
 const pos=(a,r,z)=>[r*cos(a),r*sin(a),z]
 const vec=([x,y,z])=>new T.Vector3(x,y,z)
 const mat=(fragmentShader,options={})=>new T.ShaderMaterial({vertexShader:vertex,fragmentShader,uniforms:uni,...options})
 return part('Downtown · City Hall fountain',[27,-.359,.078],g=>{
   // Turned base, inset glazed band, brass inlay and individually jointed limestone coping.
   cyl(0,0,.058,2.146,.118,0xb69878,80,2.146,5)
   cyl(0,0,.147,2.154,.067,stone,80,2.088,5)
   cyl(0,0,.264,2.067,.187,patina,80,2.067,0,.18)
   cyl(0,0,.366,2.094,.061,0xa07c5a,80,2.175,5)
   ring(0,0,.183,2.075,.015,gold,0,0,.48,80)
   ring(0,0,.346,2.081,.022,gold,0,0,.47,80)
   for(let i=0;i<80;i++){
     const a=i*tau/80
     box(...pos(a,2.065,.265),.021,.143,.121,i%2?0x387877:0x2d686a,a,0,.31)
     if(!(i%2))box(...pos(a,2.081,.265),.028,.084,.084,gold,[tau/8,0,a],0,.5)
   }
   ring(0,0,.427,2.087,.098,0xbfa485,0,5,.05,96)
   const profile=[[1.923,.364],[1.923,.503],[1.958,.531],[2.173,.531],[2.215,.498],[2.215,.419],[2.181,.385]]
   for(let i=0;i<32;i++){
     let color=tint(cream,.89+.105*rand())
     const a=i*tau/32,b=a+tau/32-.0029
     for(let j=1;j<profile.length;j++){
       let u=profile[j-1],v=profile[j]
       for(let l=0;l<3;l++){
         const e=a+(b-a)*l/3,f=e+(b-a)/3
         quad(pos(e,...u),pos(e,...v),pos(f,...v),pos(f,...u),color,5)
       }
     }
     for(let t of [a,b])quad(pos(t,1.925,.389),pos(t,1.925,.504),pos(t,2.202,.504),pos(t,2.202,.389),0x96785e)
   }
   // Cast bronze nozzle array sits just above the pool, under the spray.
   cyl(0,0,.461,.443,.152,patina,40,.367,0,.47)
   cyl(0,0,.564,.367,.072,bronze,40,.349,0,.42)
   ring(0,0,.531,.373,.025,gold,0,0,.73,40)
   const basin=new T.Mesh(new T.CircleGeometry(1.943,96),mat(pool))
   basin.name='City Hall · pool and caustics'
   basin.position.z=.452
   g.add(basin)
   const vertices=[],normals=[],data=[],indices=[]
   function add(p,n,a,t,foam,phase){
     vertices.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z)
     data.push(a,t,foam,phase)
   }
   const up=new T.Vector3(0,0,1)
   // Transport the cross-section along a ballistic centreline without pole flips.
   function jet(point,radius,foam,count,facets,rough){
     const points=Array.from({length:count+1},(_,j)=>vec(point(j/count)))
     const phase=rand()*329
     let axis=new T.Vector3(1,0,0)
     for(let j=0;j<=count;j++){
       const t=j/count,p=points[j],r=radius(t)
       const d=points[Math.min(count,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize()
       const a=axis.addScaledVector(d,-axis.dot(d)).normalize()
       const b=d.clone().cross(a)
       for(let l=0;l<=facets;l++){
         const q=l/facets,w=q*tau,ix=vertices.length/3
         const n=a.clone().multiplyScalar(cos(w)).addScaledVector(b,sin(w))
         const swell=1+rough*(.54*sin(3*w+phase+2*j)+.39*sin(5*w-phase-3.44*j)+.29*sin(2.51*j))
         add(p.clone().addScaledVector(n,r*swell),n,q,t,foam(t),phase)
         if(j&&l)indices.push(ix-facets-2,ix-facets-1,ix,ix-facets-2,ix,ix-1)
       }
     }
   }
   // Share normals at every vertex on a droplet. One combined mesh for all the spray.
   const form=new T.IcosahedronGeometry(1),corners=form.attributes.position
   const unique=new Map(),shape=[],faces=[]
   for(let i=0;i<corners.count;i++){
     const v=new T.Vector3().fromBufferAttribute(corners,i),name=v.toArray().join(',')
     if(!unique.has(name)){unique.set(name,shape.length);shape.push(v)}
     faces.push(unique.get(name))
   }
   form.dispose()
   function drop(p,r,stretch=1,dir=up,foam=.69){
     const q=new T.Quaternion().setFromUnitVectors(up,dir)
     const origin=vec(p),phase=rand()*500,offset=vertices.length/3
     for(const v of shape){
       const point=v.clone(),n=v.clone()
       point.z*=stretch;n.z/=stretch
       point.applyQuaternion(q);n.applyQuaternion(q).normalize()
       add(point.multiplyScalar(r).add(origin),n,0,0,foam,phase)
     }
     for(const n of faces)indices.push(offset+n)
   }
   const impact=.447
   function splash(a,r,s){
     const [x,y]=pos(a,r,0)
     for(let j=0;j<18;j++){
       const w=rand()*tau,d=rand()*.17*s
       drop([x+d*cos(w),y+d*sin(w),.46+rand()*.059*s],(.026+.057*rand())*s,.43+rand()*.76,up,.93)
     }
     for(let j=0;j<8;j++){
       const w=j*tau/8,d=s*(.041+.14*rand()),h=s*(.04+.13*rand())
       const dir=new T.Vector3(cos(w)*d,sin(w)*d,h).normalize()
       drop([x+d*.54*cos(w),y+d*.54*sin(w),.493+.56*h],.029*s,3,dir,.82)
       drop([x+d*cos(w),y+d*sin(w),.52+h],s*(.009+rand()*.017),1.43,dir,.95)
     }
   }
   function arc(a,r,start,end,h,width,phase){
     const at=t=>pos(a+.009*sin(t*13+phase),r+(end-r)*t,start+(impact-start)*t+4*h*t*(1-t))
     jet(at,t=>width*(1-.61*t+.044*sin(phase+21*t)),t=>.06+.49*t*t,29,7,.14)
     for(let j=0;j<15;j++){
       const t=.4+.6*rand(),p=at(t),spread=.034+.071*t
       const dir=vec(at(t+.001)).sub(vec(p)).normalize()
       for(let i=0;i<3;i++)p[i]+=(rand()-.5)*spread*1.96
       drop(p,(.005+.014*rand())*(width/.05),.86+rand()*1.68,dir)
     }
   }
   for(let j=0;j<16;j++){
     const a=.14+tau*j/16,small=j%2,r=small?.231:.309,end=small?.91:1.55
     const p=pos(a,r,.619)
     cyl(...p,.063,.136,bronze,10,.052,0,.53)
     ring(p[0],p[1],.668,.057,.012,gold,0,0,.41,10)
     arc(a,r,.668,end,(small?.59:1.085)+.085*rand(),small?.044:.059,j*.11)
     splash(a,end,small?.67:1)
   }
   // Turbulent plume, rising flute jets and individual crown droplets.
   jet(t=>[.016*sin(9*t),.012*cos(11*t),.563+2.667*t],
     t=>(.128-.057*t+.092*t*t*t)*(1-.83*t**25),t=>.13+.84*t*t,44,14,.34)
   for(let j=0;j<16;j++){
     let a=j*2.4,h=1.32+rand()*1.23,r=.1+rand()*.23
     const point=t=>pos(a+.12*sin(3*t),.075+r*t*t+.016*sin(t*15+j),.578+h*(1-(1-t*1.22)**2))
     jet(point,t=>(.047+.017*sin(j))*(1-.73*t+.12*sin(13*t+j)),t=>.12+.78*t,16,6,.19)
     for(let i=0;i<11;i++){
       let t=.54+rand()*.77
       const p=point(t),dir=vec(point(t+.001)).sub(vec(p)).normalize()
       for(let k=0;k<3;k++)p[k]+=(rand()-.5)*.144
       drop(p,.006+.021*rand(),1.13+rand()*1.32,dir)
     }
   }
   // The water fans out and breaks up at the top, with finer descending droplets.
   for(let i=0;i<9;i++){
     let a=i*tau/9,h=.09+.16*rand(),r=.137+.151*rand(),base=2.975+rand()*.087
     const at=t=>pos(a,.053+t*r,base+h*4*t*(1-t))
     jet(t=>at(t*.76),t=>.033*(1-.74*t),()=>.85,8,5,.17)
     for(let j=0;j<7;j++){
       const t=.7+rand()*.47,p=at(t),n=vec(at(t+.001)).sub(vec(p)).normalize()
       drop(p,.004+rand()*.013,1.38,n)
     }
   }
   for(let i=0;i<160;i++){
     const h=rand(),r=(.129+.27*rand())*(1.23-h*.57)
     drop(pos(i*2.4,r,.615+h*2.802),.005+.014*rand(),1+rand()*1.85)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   geo.setAttribute('fluid',new T.Float32BufferAttribute(data,4))
   geo.setIndex(indices)
   // Keep the packed camera depth in the render target's alpha channel intact.
   const veil=mat(streams,{transparent:true,depthWrite:false,blending:T.CustomBlending,
     blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
     blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
   const water=new T.Mesh(geo,veil)
   water.name='City Hall · spouts, arcs and spray'
   g.add(water)
 })
}
