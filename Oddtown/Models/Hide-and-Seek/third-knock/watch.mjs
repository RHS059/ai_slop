// Four isolated stills from the hotel, station, quay and City Hall, in reading order.
export async function desk(T,k,sculpt,sheet,bake){
 const {box,rod,face,cyl,ring,orb,quad}=k
 const black=0x080b17,gun=0x212c41,rim=0x546379,steel=0x91a3b0,signal=0xf43726,amber=0xffac29,ice=0x72f4eb
 const feeds=sheet||await new T.TextureLoader().loadAsync(new URL('./feeds.webp?v=46',import.meta.url).href)
 const consoleBody=sculpt(()=>{
  box(0,.63,0,12,.4,8,black)
  for(const s of [-1,1]){
   box(s*.97,.37,0,1.857,.08,6,gun)
   for(const x of [.72,1.09,1.3,1.73]){
    const a=s*x
    box(a,.22,0,.155,.236,6,black)
    rod([a,.12,-3],[a,.12,3],.062,rim,16)
    for(const z of [-1.52,1.41,2.17,2.61])rod([a,.12,z-.048],[a,.12,z+.048],.085,steel,16)
   }
   box(s*.987,.03,1.926,.224,.118,1.08,gun)
   for(let j=0;j<5;j++)box(s*.987,-.039,1.555+.069*j,.14,.029,.024,black)
   box(s*.987,-.033,2.18,.087,.038,.583,ice)
  }
  // Raised fleet insignia. Scalloped jaw, notched goggle housings and swept whiskers.
  const red=0xe93426,carbon=0x080d19
  face(0,.093,1.843,.536,.33,black,96)
  face(0,-.082,1.843,.499,.057,rim,96)
  face(0,-.108,1.843,.473,.045,black,96)
  face(0,-.132,1.843,.449,.028,red,96)
  ring(0,-.111,1.843,.492,.019,steel,[Math.PI/2,0,0],0,.3,96)
  // Profile points in the crest's own X/Z plane.
  const badge=(path,y,c,depth=.016)=>{
   const outline=new T.Shape(path.map(([x,z])=>new T.Vector2(x*.00387,z*.00387)))
   const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSize:.0016,bevelThickness:.0017,bevelSegments:2})
   const v=g.attributes.position
   const at=i=>[v.getX(i),y-v.getZ(i),1.843+v.getY(i)]
   for(let i=0;i<v.count;i+=3)k.triangle(at(i),at(i+1),at(i+2),c)
   g.dispose()
  }
  const half=[[0,56],[13,56],[25,67],[46,57],[44,41],[54,29],[84,47],[75,20],[101,14],[83,1],[98,-18],[65,-14]]
  for(let j=0;j<=18;j++){
    const a=j/18*1.50
    half.push([64*Math.cos(a),-11-60*Math.sin(a)])
  }
  half.push([2,-60],[0,-60])
  badge([...half,...half.slice(1,-1).reverse().map(([x,z])=>[-x,z])],-.147,carbon,.026)
  for(const s of [-1,1]){
   face(.078*s,-.175,1.929,.05,.008,red,64)
   // The smile wraps up around the edge of the moustache.
   const gaps=[[[3,-29],[9,-26],[14,-18],[14,-42],[3,-44]],
    [[21,-10],[34,-11],[34,-34],[28,-38],[21,-40]],
    [[41,-11],[51,-12],[48,-21],[41,-29]]]
   for(const section of gaps)badge(section.map(([x,z])=>[s*x,z]),-.174,red,.0045)
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4
    face(.512*Math.cos(a),-.118,1.843+.512*Math.sin(a),.011,.026,steel,16)
  }
  box(0,0,0,2.78,.23,2.768,gun)
  box(0,-.121,0,2.692,.05,2.675,black)
  for(const s of [-1,1]){
   box(0,-.158,s*1.331,2.7,.069,.045,rim)
   for(let i=0;i<7;i++)box(s*(.53+i*.092),-.188,1.366,.054,.044,.053,i%2?amber:black,[0,.32,0])
   for(const u of [-1,1]){
    const x=s*.646,z=u*.646
    box(x,-.162,z,1.27,.08,1.27,gun)
    box(x,-.206,z,1.233,.026,1.233,s===1&&u===1?signal:rim)
    box(x,-.227,z,1.207,.029,1.207,black)
    for(const a of [-1,1])for(const b of [-1,1])face(x+a*.614,-.239,z+b*.614,.012,.02,steel,12)
   }
  }
  // Raked input deck with keycaps, lever tracks and rotary selectors.
  box(0,-.71,-1.85,4.3,1.712,.719,black)
  box(0,-.71,-1.49,4.31,1.716,.105,rim)
  box(0,-.71,-1.423,3.53,1.61,.07,gun)
  box(0,-.768,-1.38,1.439,.906,.065,black)
  for(let r=0;r<4;r++)for(let j=-5;j<=5;j++){
   const y=-.456-.205*r,x=j*.121
   box(x,y,-1.344,.107,.156,.052,gun)
   box(x,y,-1.304,.096,.129,.042,r===0&&j===3?signal:r===0&&j<0?ice:r===2&&j>2?amber:(j+r)%3?rim:steel)
  }
  for(const s of [-1,1]){
   box(.997*s,-.787,-1.377,.467,1.31,.05,black)
   for(let j=0;j<3;j++){
    const x=s*(.861+j*.131)
    box(x,-.639,-1.345,.037,.694,.01,rim)
    box(x,-.724+Math.sin(2*j+s)*.205,-1.313,.104,.111,.068,j===2?signal:steel)
    for(let i=0;i<8;i++)box(x+.045,-.312-.092*i,-1.344,.031,.013,.009,steel)
   }
   for(const x of [.883,1.097]){
    cyl(s*x,-1.19,-1.285,.088,.149,rim,24)
    cyl(s*x,-1.205,-1.202,.078,.02,black,24)
    box(s*x,-1.243,-1.186,.017,.084,.012,amber)
   }
   for(let j=0;j<3;j++)box(s*(.419+.16*j),-1.418,-1.374,.118,.056,.059,j===1?amber:ice)
  }
 },'Carrier / surveillance desk')
 const metal=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:`attribute vec3 pigment; varying vec3 c,n; void main(){c=pigment; n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 c,n;void main(){
   vec3 p=c*(.54+.39*max(0.,n.z)+.36*max(0.,-n.y)+.14*max(0.,-n.x))*vec3(.79,.94,1.11);
   p+=vec3(.055,.09,.14)*pow(max(0.,dot(n,normalize(vec3(-.56,-.75,.42)))),12.);
   p+=vec3(.011,.017,.025)*max(0.,n.z);
   if(c.r>.87||c.g>.9)p=c;
   gl_FragColor=vec4(p,1.);
  }`})
 const shaded=bake(metal,1.04)
 consoleBody.traverse(o=>{if(o.isMesh)o.material=shaded})
 for(let row=0;row<2;row++)for(let col=0;col<2;col++){
  const tile=new T.PlaneGeometry(1.164,1.164),uv=tile.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,col*.5+.002+uv.getX(i)*.496,(1-row)*.5+.002+uv.getY(i)*.496)
  const surface=new T.Mesh(tile,new T.ShaderMaterial({
    uniforms:{feed:{value:feeds}},
    vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D feed;varying vec2 q;void main(){vec3 c=texture2D(feed,q).rgb;gl_FragColor=vec4(c*1.08+vec3(.004,.011,.02),1.);}'
  }))
  surface.name=['Hotel','Station','Quay','City Hall'][row*2+col]
  surface.rotation.x=Math.PI/2
  surface.position.set(col?.646:-.646,-.244,row?-.646:.646)
  consoleBody.add(surface)
 }
 return consoleBody
}
