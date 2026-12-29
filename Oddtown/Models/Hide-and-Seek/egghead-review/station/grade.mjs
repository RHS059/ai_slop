import {lights} from './lights.mjs?v=11'
import {sky} from './sky.mjs?v=11'
const luma=`
  bool wet=false;
  if(night>.5){
    // Moonlight and warm pools from the lamps. Keep tarmac fully diffuse.
    vec2 span=vec2(10.47,12.0);
    vec2 grid=mod(P.xy-vec2(32.47,-10.93)+span*.5,span)-span*.5;
    float street=exp(-.107*dot(grid,grid))*(1.-smoothstep(2.7,6.3,P.z));
    float lobby=(1.-smoothstep(4.,5.1,abs(P.x+17.7)))*(1.-smoothstep(4.3,5.9,abs(P.y+4.65)));
    float shop=exp(-.194*pow(abs(P.y+11.88),2.))*(1.-smoothstep(2.4,4.6,P.z));
    float lamp=.44*street+.24*shop+.45*lobby;
    vec3 amber=vec3(1.,.803,.556);
    vec3 moon=vec3(.152,.194,.269)+vec3(.281,.327,.422)*shade*(.73*sun+.096);
    vec3 diffuse=moon*(.85+.22*t)+amber*(lamp*(.84+.16*n.z));
    bool asphalt=pattern==5.&&n.z>.9&&(length(C-vec3(.341,.337,.408))<.015||length(C-vec3(.408,.408,.451))<.016||length(C-vec3(.475,.435,.408))<.017);
    if(asphalt){
      c=paint*(vec3(.306,.341,.385)+vec3(.071,.078,.092)*shade+lamp*amber*.69)*(.74+.358*fine+.141*coarse);
    }else if(pattern==6.||pattern==7.){
      float chop=noise(P.xy*vec2(1.8,8.9)+2.14*coarse);
      c=mix(vec3(.028,.081,.119),vec3(.099,.212,.275),.64*chop+.32*rim);
      c+=vec3(.52,.614,.75)*smoothstep(.779,.99,chop)*(.32+.62*rim);
      if(!bulkWater)c+=vec3(.047,.093,.101);
      if(pattern==7.)c+=vec3(.28,.34,.41);
    }else if(pattern==88.||pattern==85.){
      c=vec3(1.,.86,.643)*(pattern==88.?1.35:.62);
    }else if(pattern==1.||pattern==8.||pattern==11.){
      float l=dot(paint,vec3(.29,.59,.12));
      c=mix(paint,vec3(l),.125)*(.62+.47*l)*vec3(1.,.965,.917);
      if(pattern==8.)c*=.95+.19*sin(4.*time+P.x*4.+P.z*6.);
    }else if(pattern>=71.&&pattern<=74.){
      c*=vec3(.903,.93,.956);
    }else if(pattern==62.||pattern==63.){
      c=paint*(diffuse+.102)+vec3(.105,.127,.174)*rim;
      if(pattern==63.)c=mix(c,vec3(.081,.125,.166),.36);
    }else{
      vec3 ground=paint*diffuse*(.916+.089*coarse+.062*fine);
      vec3 edge=rim*vec3(.061,.092,.13)*(.43+.57*t);
      c=mix(ground,c,.16)+edge;
      if(pattern==5.&&n.z>.91)c=ground;
      if(pattern==10.)c+=vec3(.58,.18,.036);
    }
  }else if(sundown>.5){
    vec3 blue=vec3(.025,.795,1.37),pink=vec3(1.42,.049,.473),hot=vec3(1.24,.428,.116);
    vec3 L=solar;
    vec2 waveRay=normalize(-v.xy+.00001);
    float stripe=abs(waveRay.x*L.y-waveRay.y*L.x);
    float bearing=pow(max(0.,dot(waveRay,normalize(L.xy))),5.);
    float duskRim=bearing*(1.-night);

    if(pattern==85.||pattern==88.){
      c=paint*(pattern==88.?2.86:1.27);
    }else if(pattern==86.||pattern==87.){
      float x=max(.0,P.z-.21);
      if(pattern==86.)c=paint*(.27+2.1*exp(-x*.96)+.12*rim)+vec3(.032,.029,.066);
      else c=paint*(.23+.72*max(-n.z,.0)+.12*coarse)+vec3(.027,.028,.041);
    }else if(pattern==6.){
      float chop2=noise(vec2(dot(P.xy,L.xy)*11.,P.x*1.5)+coarse*3.8);
      float crest=sin(dot(P.xy,L.xy)*14.32+coarse*16.8+fine*.9)*.5+.5;
      float across=exp(-8.45*max(.0,stripe-.027-.127*chop2))*bearing;
      vec3 openSea=mix(vec3(.045,.078,.375),vec3(.013,.053,.184),night);
      c=mix(openSea,mix(vec3(.175,.216,.717),vec3(.027,.39,.617),night),(.11+.42*coarse+.24*rim)*(.38+.53*chop2));
      c+=mix(vec3(1.62,.443,.14),vec3(.24,.747,1.11),night)*across*(.23+1.23*smoothstep(.57,.857,crest*.68+chop2*.32));
      c+=mix(pink,blue,night)*smoothstep(.8,.963,crest*chop2)*.33;
      if(!bulkWater&&P.z>-.963)c+=vec3(.11,.247,.315);
    }else if(pattern==5.&&n.z>.90&&(length(C-vec3(.341,.337,.408))<.015||length(C-vec3(.408,.408,.451))<.016||length(C-vec3(.475,.435,.408))<.017)){
      wet=true;
      float tex=.7+fine*.214+.167*coarse;
      float screenH=pow(max(.0,1.-v.z),2.);
      vec2 dt=P.xy-hero.xy;
      vec2 local=vec2(dot(dt,hero.zw),dot(dt,vec2(-hero.w,hero.z)));
      float path=abs(local.y);
      float ss=stationing+local.x;
      float zone=smoothstep(69.,106.,ss)*(1.-smoothstep(306.,335.,ss));

      float townLamp=.23+.77*pow(max(.0,cos(.515*P.y+.1*P.x)),2.);
      c=mix(vec3(.099,.115,.257),vec3(.042,.067,.137),night)*tex;
      c+=mix(vec3(.141,.079,.26),vec3(.037,.064,.152),night)*rim;
      c+=vec3(.87,.29,.101)*duskRim*exp(-4.1*stripe)*screenH*(.34+.82*shade)*tex;
      float head=smoothstep(1.7,3.4,local.x)*(1.-smoothstep(5.,14.,local.x))*(1.-smoothstep(.56,1.75+.113*local.x,path));
      float brake=exp(-abs(local.x+2.38)*1.75)*exp(-abs(path-.53)*4.15)*(.68+.39*fine);
      float under=exp(-abs(local.x)*.934)*exp(-abs(path-.87)*5.);
      c+=mix(vec3(.19,.31,.395),vec3(.204,.326,.415),night)*head*tex*(.24+night*.76);
      c+=vec3(1.03,.014,.045)*brake*(.37+night*.63);
      c+=vec3(.012,.58,.97)*night*under;
      c+=mix(vec3(.125,.068,.081),vec3(.077,.199,.334),night)*zone*pow(abs(cos((ss-98.)*.20944)),4.)*tex;
      float radius=exp(-.28*abs(local.y-1.86));
      float ridge=ss-15.*floor((ss-92.)/15.)-99.5;
      c+=night*zone*mix(pink,blue,smoothstep(-1.,4.,local.y))*(.096+.18*exp(-abs(ridge)*.41))*(1.-radius)*(.6+fine*.4);
      c+=mix(vec3(.19,.052,.131),vec3(.18,.022,.161),night)*.29*townLamp;
    }else if(pattern>=71.&&pattern<=74.){
      // Office panes carry the reflected sky and the individual room lights.
      c*=mix(vec3(.95,.68,.88),vec3(.897,1.04,1.169),night);
      c+=.102*duskRim*hot*rim;
    }else if(pattern==1.||pattern==8.||pattern==11.){
      float Y=dot(paint,vec3(.28,.61,.11));
      c=mix(c,paint*(.73+1.09*Y),.79);
      if(night>.5){
        vec3 neonCol=paint;
        if(paint.r>.62&&paint.b<.62)neonCol=mix(vec3(1.84,.025,.324),vec3(1.52,.25,.42),paint.g);
        if(paint.g>.55&&paint.r<.63)neonCol=vec3(.035,.87,1.41);
        if(paint.b>.68&&paint.r>.7)neonCol=vec3(.575,.958,1.46);
        if(paint.b>.61&&paint.r<.33)neonCol=vec3(.053,.507,1.4);
        if(paint.r<.12&&paint.g<.4)neonCol*=.4;
        c=neonCol*(.55+.88*Y);
        if(n.z>.95&&Y>.68)c*=.776;
      }
    }else if(pattern==62.||pattern==63.){
      vec3 tone=mix(vec3(1.12,.375,.412),vec3(.762,.038,.434),night);
      vec3 ref=reflect(-v,n);
      vec3 sheen=mix(tone,mix(vec3(.177,.06,.413),vec3(.029,.216,.549),night),smoothstep(-.04,.57,ref.z));
      float reflection=.112+.453*rim;
      float streak=smoothstep(.586,.764,sin(ref.x*9.+ref.y*5.+P.y*.3))*.79+.25;
      if(pattern==62.) {
        c=paint*mix(vec3(.895,.514,.72),vec3(.692,.299,.547),night)*(.56+.53*t+.173*shade*sun);
        c+=sheen*reflection*streak+vec3(.37,.077,.087)*duskRim*shade*pow(max(0.,n.z),4.);
        c+=night*mix(blue,pink,smoothstep(-.31,.35,ref.x))*streak*(.088+.41*rim);
      }else c=paint*.4+sheen*(.17+.673*rim);
    }else if(pattern==7.){
      c*=mix(vec3(.88,.68,.95),vec3(.19,.81,1.22),night);
    }else{
      float edge=pow(clamp(rim*3.6,.0,1.),1.41);
      c+=edge*(.069+.21*duskRim)*mix(vec3(1.,.266,.356),vec3(.048,.347,.598),night);
      c+=vec3(.123,.043,.088)*shade*sun*(1.-night);
      if(pattern==3.){
        c*=mix(vec3(.76,.635,1.),vec3(.37,.59,.93),night);
      }
      if(pattern==13.)c*=mix(vec3(.88,.78,.891),vec3(.4,.54,.81),night);
      if(night>.5){
        float lower=1.-smoothstep(2.,10.,P.z);
        c+=paint*mix(pink,blue,.5+.5*sin(P.x*.27-P.y*.4))*(lower*.219+.052);
      }
    }
  }
`
const skyglass=`
    float style=hash(floor(P.xy*.036)+vec2(.51,2.52));
    float light=step(mix(.676,.523,night),hash(cell+floor(dot(P,n))*5.6+vec2(style*28.,.84)));
    vec3 pinkLight=vec3(1.17,.1,.536),cyanLight=vec3(.026,.875,1.15);
    vec3 lit=mix(vec3(.898,.38,1.03),cyanLight,step(.27,style));
    if(style>.54)lit=mix(pinkLight,vec3(1.05,.524,.231),step(.93,style));
    if(night>.5){
      lit=mix(vec3(.864,.56,.282),vec3(.928,.821,.691),style)*.85;
      light=step(.683,hash(cell+floor(dot(P,n))*5.6+vec2(style*28.,.84)));
    }
    vec3 indoor=mix(vec3(.045,.095,.23),vec3(.019,.041,.093),night)+light*mix(vec3(1.335,.657,.241),lit,night)*(.42+.67*unit);
    vec3 skylineHue=mix(vec3(.963,.264,.347),vec3(.286,.083,.571),smoothstep(.04,.661,ref.z));
    skylineHue=mix(skylineHue,mix(vec3(.112,.163,.219),vec3(.022,.042,.087),smoothstep(.0,.345,ref.z)),night);
    reflection=mix(vec3(.029,.046,.108),skylineHue,sky);
    interior=indoor;
    occ=light;
`
// All three looks share the same compiled world materials. The daylight
// branch uses the original shader and daylight postprocess, including 4K.
export function installAtmosphere(T,k){
 const u=k.uni,hero=k.props['Traffic · 0']
 u.hero={value:new T.Vector4()}
 u.stationing={value:0}
 const fixtures=lights(T,k)
 fixtures(false)
 k.toggleFixtures=fixtures
 const mats=new Set()
 k.root.traverse(o=>{
   if(!o.isMesh||mats.has(o.material))return
   const mat=o.material
   let src=mat.fragmentShader
   if(!src)return
   mats.add(mat)
   if(o.name==='Atmosphere'){
     // Both functions are in the fragment shader so changing the light
     // never triggers a shader rebuild or a reload of the paired scene.
     src=src.replace('void main(){','void daylight(){')+
      '\nvoid main(){if(sundown<.5){daylight();return;}'+sky
   }else if(src.includes('float shadow(vec3 p')){
     Object.assign(mat.uniforms,{hero:u.hero,stationing:u.stationing})
     src='uniform vec4 hero;uniform float stationing;uniform vec3 solar;\n'+src
     src=src.replace('float sun=clamp','shade=mix(shade,.53,.43*night);float sun=clamp')
     if(src.includes('/* office panes */')){
       src=src.replace('if(max(corner.x,corner.y)', 'if(sundown>.5){'+skyglass+'}\n    if(max(corner.x,corner.y)')
       src=src.replace('vec3(.05,.104,.143),C*1.35','mix(vec3(.05,.104,.143),vec3(.03,.056,.104),sundown),C*mix(1.35,.72,sundown)')
     }
     src=src.replace('float fog=1.-exp(',luma+'\n  float fog=1.-exp(')
        .replace('gl_FragColor=vec4(c,clamp((dist-depthBase)/depthRange,.018,.992))','gl_FragColor=vec4(c,(wet?-1.:1.)*clamp((dist-depthBase)/depthRange,.018,.992))')
   }else if(src.includes('vec3 glass=mix(finish,')){
     src='uniform float night;\n'+src.replace('float fog=1.-exp(',`
       if(sundown>.5){
         vec3 light=mix(vec3(.74,.82,.93),vec3(1.11,.862,.577),smoothstep(.31,.75,r));
         glass=mix(glass*vec3(1.064,.775,.803),glass*(.132+.795*max(business,occupied))*(light*.81+vec3(.158,.157,.14))+.044*light,night);
       }
       float fog=1.-exp(`)
   }
   mat.fragmentShader=src
 })
 k.prepareLight=cam=>{
   if(!u.sundown.value)return
   k.localCam=cam
   if(u.night.value)k.fx.seek(u.time.value)
   const p=hero.position,a=hero.rotation.z
   u.hero.value.set(p.x,p.y,-Math.sin(a),Math.cos(a))
   u.stationing.value=k.stationing
 }
}
