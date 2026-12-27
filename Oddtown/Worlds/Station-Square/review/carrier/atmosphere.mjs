// The carrier skybox has a separate sea of clouds and its own sun. Deck views
// use a dark chart surface behind the real geometry, independent of the city sky.
export function skies(k){
 const sky=k.root.children.find(i=>i.name==='Atmosphere'),u=k.uni
 u.blueprint={value:0}
 sky.material.fragmentShader=sky.material.fragmentShader.split('void main()')[0]+`
 uniform float blueprint;
 float layer(vec2 p){
  float a=noise(p*.54),b=noise(p*1.27+a*.73);
  float c=noise(p*3.+b*1.2);
  return a*.48+b*.32+c*.13+noise(p*7.6+1.4*c)*.05+.02*noise(p*17.);
 }
 void main(){
  vec3 d=normalize(ray);
  if(blueprint>.5){
    vec2 uv=d.xy/min(-.12,d.z)*28.;
    vec2 grid=abs(fract(uv)-.5);
    vec2 w=vec2(1.)-smoothstep(vec2(.0),1.35*fwidth(uv),grid);
    float value=max(w.x,w.y);
    vec3 b=mix(vec3(.027,.051,.104),vec3(.109,.201,.305),smoothstep(.12,1.,-d.z));
    gl_FragColor=vec4(b+value*vec3(.009,.023,.038),1.);return;
  }
  float a=max(d.z,0.),s=distance(d,solar);
  float sun=exp(-s*4.);
  vec3 horizonLight=mix(vec3(.995,.67,.48),vec3(1.,.9,.686),sun);
  vec3 rgb=mix(horizonLight,vec3(.22,.43,.777),smoothstep(-.083,.37,a));
  rgb=mix(rgb,vec3(.046,.13,.424),smoothstep(.258,1.,a));
  if(d.z>0.){
   vec2 w=d.xy/(d.z+.03);
   float alto=layer(w*vec2(.248,.401)+.15);
   float curl=fbm(w*vec2(1.,4.)*.67+alto);
   float cloud=smoothstep(.43,.727,alto+.11*(curl-.44));
   rgb=mix(rgb,mix(vec3(.692,.52,.63),vec3(1.,.837,.688),smoothstep(.36,.53,alto)+.13*curl),cloud*smoothstep(.0,.12,d.z));
   rgb+=.087*smoothstep(.46,.67,curl+alto*.063)*exp(-a*2.53);
  }else{
   float z=-d.z;
   vec2 p=d.xy/(z+.008);
   float f=layer(p*1.44+83.),l=layer((p+solar.xy*.075)*1.44+83.);
   float g=layer(p*3.3-29.);
   float vol=smoothstep(.351,.676,f+g*.126);
   float edge=smoothstep(-.035,.082,f-l);
   vec3 shadow=mix(vec3(.114,.248,.53),vec3(.526,.577,.81),g);
   vec3 pearl=mix(vec3(.653,.655,.862),vec3(1.,.944,.88),.49*edge+.66*vol);
   rgb=mix(horizonLight,mix(shadow,pearl,vol),smoothstep(.0,.181,z));
   rgb+=vec3(1.,.62,.32)*smoothstep(-.01,.104,f-l)*.165;
  }
  rgb+=vec3(1.,.67,.37)*(.65*sun+.75*exp(-s*19.));
  rgb=mix(rgb,vec3(1.,1.,.934),1.-smoothstep(.062,.065,s));
  gl_FragColor=vec4(rgb,1.);
 }`
}
export function paintDeck(T,k,material){
 const dz=k.root.position.z,U=k.uni
 U.deck={value:dz}
 k.p.focus=new T.Vector3(0,-7,dz+1.9);k.p.shadowSize=22
 // All position-based deck light fields are evaluated in local space. Normals,
 // projection, shadow map and depth values keep their true scene coordinates.
 material.fragmentShader='uniform float deck; uniform float blueprint;\n'+material.fragmentShader
    .replace('float plan=smoothstep(8.1,10.,cameraPosition.z);',`
   vec3 localPoint=P-vec3(0.,0.,deck);
   #define P localPoint
   float plan=blueprint;`)
    .replace('if(P.y>7.48 && abs(P.x)>4.08)discard;',`if(P.y>7.48 && abs(P.x)>4.08)discard;`)
    .replace('if(P.y>-6. && P.y<7.9)', 'if(P.y>-6. && P.y<7.9 && abs(P.x)<4.16)')
    .replace('if(P.y> -6.)soft+=','if(P.y> -6. && abs(P.x)<4.25)soft+=')
    .replace('float fog=',`
   float lambert=.25+.75*max(0.,n.z);
   float floorLight=pow(max(0.,n.z),5.)*exp(-abs(P.z)*2.);
   vec3 accent=vec3(0.);
   float yWing=smoothstep(-6.3,-5.75,P.y);
   vec3 dir=reflect(-v,n);
   if(P.x< -4.&&P.y>-6.){
     vec3 e=P-vec3(-15.42,.32,2.92);
     float ring=exp(-1.18*abs(length(e.yz)-1.99));
     accent+=vec3(.028,.68,1.)*(.158+.92*ring)*exp(-abs(e.x)*.49);
     accent+=vec3(.076,.69,.79)*exp(-abs(P.y-5.36)*1.12)*.42;
     accent+=vec3(.94,.4,.083)*exp(-.3*dot(e,e));
   }else if(P.x>4.&&P.y>-6.){
     vec3 b=P-vec3(10.55,4.15,1.46);
     accent+=vec3(.98,.514,.066)*exp(-dot(b,b)*.22)*.43;
     accent+=vec3(.04,.83,1.)*exp(-abs(length(b.xy)-1.86)*2.)*.54;
     accent+=vec3(.93,.09,.056)*exp(-abs(P.y+4.1)*.82)*.32;
   }else if(P.y< -12.98){
     accent+=vec3(.09,.48,.93)*exp(-abs(length(P.xy-vec2(0.,-16.55))-1.4)*1.32)*.43;
     accent+=vec3(1.,.45,.14)*max(0.,-dir.y)*floorLight*.33;
   }
   if(P.y< -6.&&P.y> -13.&&P.x< -2.){
     accent+=vec3(1.,.074,.26)*exp(-abs(length(P.xy-vec2(-6.,-10.55))-1.18)*1.6)*.58;
   }
   c+=accent*(.19+.48*paint)*(1.-.35*plan);
   // Broad specular reflections in varnished deck plates and brushed metal.
   if(pattern!=1.){
    vec2 anchor=(abs(n.z)>.51)?P.xy:vec2((abs(n.y)>.42)?P.x:P.y,P.z);
    float brushed=noise(anchor*vec2(4.6,313.));
    c*=.971+.05*brushed+.013*fine;
    float line=pow(abs(cos((dir.x+.23*dir.y)*5.8)),52.);
    c+=vec3(.199,.30,.39)*(.5+.5*brushed)*(.29+max(F.y,0.))*line*pow(abs(dir.z),.69)*(.36+floorLight);
    c+=vec3(.174,.209,.27)*pow(max(0.,dot(dir,normalize(vec3(.24,-.17,1.)))),18.)*(.67*max(F.y,.0)+.26*floorLight);
    c*=1.-.23*exp(-abs(P.z)*3.)*(1.-abs(n.z));
    c*=.89+.17*max(.0,n.z)+.115*max(0.,dot(n,vec3(.51,-.44,.66)));
    if(P.y> -6.&&abs(P.x)<4.05&&P.z<.12){
      c+=vec3(1.,.56,.14)*exp(-abs(length(P.xy-vec2(0.,.15))-2.39)*6.)*.14;
    }
   }
   if(plan>.1){
     c=mix(c,c*vec3(1.01,1.,.951)+.043*max(n.z,0.),plan);
   }
   #undef P
   float fog=`)
}
