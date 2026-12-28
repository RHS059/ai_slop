// Hand-drawn reliefs. Each outline is in cap-height units of 100, drawn from
// the baseline up. A slash starts a counter. C and Q mark cubic and quadratic
// segments. The mesh builder scales the faces, cuts the bevels, then extrudes.
const rail = {
 A:'0 0 34 100 55 100 89 0 68 0 61 22 28 22 21 0 / 33 39 56 39 44.5 76',
 B:'0 0 0 100 41 100 C61 100 72 89 72 74 Q72 59 59 53 C80 48 82 20 67 8 Q58 0 41 0 / 20 16 40 16 C61 16 61 43 40 43 20 43 / 20 59 38 59 C57 59 57 84 38 84 20 84',
 E:'0 0 0 100 64 100 64 82 20 82 20 60 59 60 59 42 20 42 20 18 65 18 65 0',
 I:'0 0 0 100 20 100 20 0',
 N:'0 0 0 100 19 100 60 36 60 100 79 100 79 0 60 0 19 64 19 0',
 O:'0 50 C0 81 19 102 47 102 C75 102 94 81 94 50 C94 19 75 -2 47 -2 C19 -2 0 19 0 50 / 20 50 C20 28 31 16 47 16 C63 16 74 28 74 50 C74 72 63 84 47 84 C31 84 20 72 20 50',
 S:'0 15 12 30 Q24 16 41 16 C58 16 65 32 46 38 24 45 C-10 56 -1 102 38 102 Q60 102 73 88 62 74 Q51 85 38 85 C21 85 17 69 33 64 54 57 C92 44 81 -2 41 -2 Q16 -2 0 15',
 T:'0 82 0 100 76 100 76 82 48 82 48 0 28 0 28 82',
 Y:'0 100 23 100 44 60 65 100 88 100 54 40 54 0 34 0 34 40'
}
const boulevard = {
 D:'0 0 0 100 35 100 Q73 100 73 63 73 37 Q73 0 35 0 / 20 17 34 17 Q53 17 53 37 53 63 Q53 83 34 83 20 83',
 O:'0 32 0 68 C0 90 15 102 38 102 C61 102 76 90 76 68 76 32 C76 10 61 -2 38 -2 C15 -2 0 10 0 32 / 20 32 C20 9 56 9 56 32 56 68 C56 91 20 91 20 68',
 W:'0 100 21 100 34 36 49 100 65 100 80 36 93 100 114 100 90 0 71 0 57 61 43 0 24 0',
 T:rail.T,N:rail.N
}
const civic = {
 C:'77 70 Q69 93 47 93 C10 93 10 7 47 7 Q70 7 78 33 83 32 80 7 Q66 -2 46 -2 C-16 -2 -16 102 46 102 Q64 102 80 94 82 71',
 I:'0 0 0 5 8 7 Q11 8 11 13 11 87 Q11 92 8 93 0 95 0 100 41 100 41 95 33 93 Q30 92 30 87 30 13 Q30 8 33 7 41 5 41 0',
 T:'0 75 2 100 84 100 86 75 81 75 74 89 52 90 52 13 Q52 7 58 7 66 5 66 0 20 0 20 5 28 7 Q34 7 34 13 34 90 12 89 5 75',
 Y:'0 100 41 100 41 95 31 92 54 53 75 92 65 95 65 100 97 100 97 95 88 92 58 42 58 13 Q58 7 64 7 72 5 72 0 25 0 25 5 34 7 Q39 7 39 13 39 41 9 92 0 95',
 H:'0 0 0 5 10 8 10 92 0 95 0 100 40 100 40 95 29 92 29 57 70 57 70 92 59 95 59 100 99 100 99 95 89 92 89 8 99 5 99 0 59 0 59 5 70 8 70 46 29 46 29 8 40 5 40 0',
 A:'0 0 0 5 9 8 45 101 54 101 91 8 100 5 100 0 59 0 59 5 70 8 62 29 29 29 21 8 32 5 32 0 / 33 39 58 39 45.5 72',
 L:'0 0 0 5 10 8 10 92 0 95 0 100 42 100 42 95 29 92 29 10 59 11 68 30 73 30 70 0'
}
const resort = {
 C:'82 76 C63 101 18 92 18 50 C18 8 63 -1 82 24 90 15 C54 -22 0 1 0 50 C0 99 54 122 90 85',
 H:'0 0 0 100 17 100 17 47 64 47 64 100 81 100 81 0 64 0 64 36 17 36 17 0',
 E:'0 0 0 100 68 100 68 89 17 89 17 47 57 47 57 36 17 36 17 11 69 11 69 0',
 K:'0 0 0 100 17 100 17 46 66 100 82 100 45 58 85 0 63 0 33 46 17 29 17 0',
 I:'0 0 0 100 17 100 17 0',
 N:'0 0 0 100 16 100 72 28 72 100 84 100 84 0 71 0 12 76 12 0'
}
const side=[-1,1]
const {cos,sin,PI,min}=Math
function outline(T,s){
 const contours=s.split('/').map((item,i)=>{
   let pts=[], tokens=item.trim().match(/[CQ]|-?[.\d]+/g),j=0
   const point=()=>new T.Vector2(+tokens[j++],+tokens[j++])
   while(j<tokens.length){
     if(tokens[j]==='Q'||tokens[j]==='C'){
       let cubic=tokens[j++]==='C',a=pts.at(-1),b=point(),c=point()
       let arc=cubic?new T.CubicBezierCurve(a,b,c,point()):new T.QuadraticBezierCurve(a,b,c)
       pts.push(...arc.getPoints(cubic?11:6).slice(1))
     }else pts.push(point())
   }
   if(pts[0].equals(pts.at(-1)))pts.pop()
   if(T.ShapeUtils.isClockWise(pts)!==(i!==0))pts.reverse()
   return pts
 })
 const bounds=new T.Box2().setFromPoints(contours.flat())
 return {contours,left:bounds.min.x,width:bounds.max.x-bounds.min.x}
}
// Inward mitres keep the height of a letter independent of its bevel radius.
function inset(loop,r){
 const n=loop.length
 return loop.map((p,i)=>{
   const a=p.clone().sub(loop[(i+n-1)%n]).normalize(), b=loop[(i+1)%n].clone().sub(p).normalize()
   const d=min(r*2.25,r/(1+a.dot(b)))
   return p.clone().addScaledVector(a.add(b).rotateAround({x:0,y:0},PI*.5),d)
 })
}
function relief(k,loops,y,depth,bevel,face,metal=25){
 const {T,triangle,quad}=k
 const top=loops.map(p=>inset(p,bevel))
 const points=top.flat(), base=loops.flat()
 const at=(p,d)=>[p.x,y-d,p.y]
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(top[0],top.slice(1))){
   triangle(at(points[a],depth),at(points[b],depth),at(points[c],depth),face,metal)
 }
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))){
   triangle(at(base[c],0),at(base[b],0),at(base[a],0),0x5d3822)
 }
 loops.forEach((loop,j)=>{
   const inner=top[j]
   loop.forEach((a,i)=>{
     const ii=(i+1)%loop.length,b=loop[ii],dt=depth-bevel
     const u=at(a,dt),v=at(b,dt)
     quad(at(a,0),at(b,0),v,u,metal===26?0xa46323:0x9c5820,27)
     quad(u,v,at(inner[ii],depth),at(inner[i],depth),metal===26?0xffdc88:0xf4b650,28)
   })
 })
}
function lettering(k,text,family,x,y,z,w,h,tracking,depth,bevel,kerning={}){
 const glyphs=[...text].map(ch=>ch===' '?null:outline(k.T,family[ch]))
 let cursor=0
 glyphs.forEach((g,i)=>{
   if(!g){cursor+=36;return}
   if(i)cursor+=tracking+(kerning[text.slice(i-1,i+1)]||0)
   g.x=cursor;cursor+=g.width
 })
 for(const g of glyphs)if(g){
   const path=g.contours.map(loop=>loop.map(p=>new k.T.Vector2(x+w*((p.x-g.left+g.x)/cursor-.5),z+h*(p.y/100-.5))))
   const milk=family===rail||family===boulevard
   relief(k,path,y,depth,h*bevel,milk?0xfff2cd:0xffc666,milk?26:25)
 }
}
// Brass responds to the sky reflected in the bevels. Ivory enamel stays legible in shade.
function finish(o,k,z,h){
 const mesh=o.children[0],m=mesh.material.clone()
 m.uniforms={...k.uni,letterZ:{value:z},letterH:{value:h}}
 m.fragmentShader='uniform float letterZ,letterH;\n'+m.fragmentShader.replace('float fog=1.-exp(-haze',`
   if(pattern>=25. && pattern<=28.){
     vec3 r=reflect(-v,n);
     float rise=(P.z-letterZ)/letterH+.5;
     float gleam=rise+.065*sin(P.x*4.)+.09*r.x;
     float streak=pow(max(0.,1.-abs(fract(.52+P.x*.69+.21*r.x+.17*rise)-.5)*2.),8.);
     float hot=smoothstep(.24,.47,gleam)-smoothstep(.47,.53,gleam);
     vec3 brass=mix(vec3(.95,.495,.126),vec3(1.,.876,.54),smoothstep(.51,.95,gleam)+.75*hot);
     brass=mix(brass,vec3(1.,.748,.365),1.-smoothstep(.0,.24,gleam));
     if(pattern==25.) c=brass+vec3(.12,.17,.29)*streak+.02*fine;
     if(pattern==26.) c=mix(vec3(.988,.85,.608),vec3(1.,.995,.897),.36+.61*rise)+.05*streak;
     if(pattern==27.) c=paint*(.66+.42*r.z+.29*sun)+vec3(.24,.16,.04)*pow(max(0.,r.x),6.);
     if(pattern==28.) c=paint*(.78+.34*r.z+.24*r.x)+vec3(.34,.26,.12)*smoothstep(.46,.72,r.z);
     c*=mix(vec3(.966,.986,1.),vec3(1.,.917,.81),sundown);
   }
   float fog=1.-exp(-haze`)
 mesh.material=m
}
export function civicSign(k,title){
 const {part,face,hoop,box,T}=k
 const gold=0xf5b959, navy=0x0d3045
 const mount=(z,h,build)=>finish(part('Civic relief · '+title,[0,0,z],build),k,z,h)
 function pin(x,y,z,r){
   face(x,y,z,r,.033,0x793a16,12)
   face(x,y-r*.21,z,.82*r,.034,gold,12,28,.5)
 }
 function panel(y,w,h,c,x=0,z=0,d=.015){
   box(x,y,z,w,d,h,c)
 }
 function band(x,y,z,w,h,d=.021){
   box(x,y,z,w,d,h,gold,0,28,.6)
 }
 function border(y,w,h,r,d=.02){
   for(const s of side){
     band(0,y,s*(h-r)*.5,w,r,d)
     box(s*(w-r)*.5,y,0,r,d,h-2*r,gold,0,28,.6)
   }
 }
 function motif(x,y,z,sx,sz,outline,color=gold,pattern=25,d=.024,b=.002){
   const pts=outline.map(([a,b])=>new T.Vector2(x+sx*a,z+sz*b))
   if(T.ShapeUtils.isClockWise(pts))pts.reverse()
   relief(k,[pts],y,d,b,color,pattern)
 }
 function gem(x,y,z,r){
   motif(x,y,z,r,r,[[0,1],[.61,0],[0,-1],[-.61,0]],gold,25,.031,r*.101)
 }
 if(title==='CITY HALL')mount(3.378,.299,()=>{
   panel(-.493,2.594,.554,0x362426,0,0,.021)
   border(-.513,2.575,.54,.019,.028)
   border(-.509,2.483,.457,.008,.018)
   for(const s of side){
     for(const t of side)pin(s*1.243,-.529,t*.231,.016)
     gem(s*1.177,-.501,0,.067)
   }
   lettering(k,title,civic,0,-.498,0,2.182,.299,10,.049,.012,{CI:-1,TY:-1,HA:1,AL:1,LL:2})
 })
 if(title==='STATION')mount(3.85,.678,()=>{
   panel(-.864,4.99,.947,0x13374b,0,0,.022)
   border(-.881,4.853,.851,.014)
   for(const s of side){
     for(const t of side)pin(s*2.343,-.891,t*.344,.024)
     for(let j=-1;j<=1;j++)band(s*2.16,-.889,.083*j,.405-.049*Math.abs(j),.025,.043)
     face(s*2.157,-.917,0,.138,.072,navy,24)
     hoop(s*2.157,-.942,0,.127,.018,gold,28,.5,24)
     gem(s*2.157,-.949,0,.084)
   }
   lettering(k,title,rail,0,-.874,0,3.685,.678,16,.079,.022,{TA:-19,AT:-19,TI:1,IO:2,ST:-2})
 })
 if(title==='DOWNTOWN')mount(4.697,.555,()=>{
   for(const s of side){
     for(const t of side)pin(s*2.337,.087,t*.301,.018)
     motif(2.274*s,.097,0,s,1,[[.03,.223],[.164,.169],[.009,0],[.164,-.169],[.03,-.223],[-.157,0]],gold,25,.042,.008)
   }
   lettering(k,title,boulevard,0,.098,0,4.019,.555,13,.072,.02,{OW:-5,WN:-3,TO:-6})
 })
 if(title==='EAST BAY')mount(3.848,.295,()=>{
   panel(-1.61,2.874,.462,0x125766,0,0,.019)
   border(-1.624,2.826,.422,.013)
   for(const s of side)pin(s*1.339,-1.641,0,.019)
   face(1.094,-1.639,0,.159,.049,0xffbf3a,36,25)
   motif(1.094,-1.662,0,.109,.102,[[-1,.249],[.04,.249],[-.321,.679],[0,1],[1,0],[0,-1],[-.321,-.679],[.04,-.249],[-1,-.249]],navy,0,.011,.001)
   lettering(k,title,rail,-.165,-1.614,0,2.024,.295,16,.038,.02,{EA:-2,ST:-2,BA:-1,AY:-17})
 })
 if(title==='CHECK IN')mount(1.92,.406,()=>{
   lettering(k,title,resort,0,-.4,0,2.757,.406,17,.06,.014,{HE:2,EC:-3,CK:-1,IN:2})
   for(const s of side){
     let x=s*1.731
     for(let j=-2;j<=2;j++){
       const a=PI*j*.167, b=.186-.018*Math.abs(j)
       const p=(a,r)=>[r*sin(a),r*cos(a)]
       motif(x,-.4,-.075,1,1,[p(a-.187,.046),p(a-.18,b),p(a,b+.012),p(a+.18,b),p(a+.187,.046)],gold,25,.039,.002)
     }
     gem(x,-.401,-.081,.06)
     band(s*.719,-.41,-.349,1.241,.016,.023)
   }
   gem(0,-.4,-.349,.056)
 })
}
