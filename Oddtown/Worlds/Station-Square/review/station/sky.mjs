// Apparent solar direction is fixed in world space. The road turns toward it at the lagoon.
export const sky=`
  vec3 d=normalize(ray);
  float altitude=d.z;
  float h=max(0.,altitude);
  float a=length(d-solar);
  vec2 uv=d.xy/(h+.14);
  float t=clamp(altitude,0.,1.);
  float billow=fbm(uv*1.61+vec2(5.3,1.1));
  float curl=fbm(uv*vec2(1.53,2.1)+.9*billow+vec2(1.1,7.8));
  float cloud=smoothstep(.57,.79,billow*.68+curl*.32)*smoothstep(.008,.152,h);
  float strand=smoothstep(.56,.83,fbm(uv*vec2(1.7,6.)+vec2(billow*1.5,2.1)))*smoothstep(.006,.136,h);
  float nearHorizon=exp(-7.9*h);
  vec3 c;
  float heights=dot(d.xy,solar.xy);
  vec2 st=vec2(atan(d.y,d.x),asin(clamp(d.z,-1.,1.)));
  vec2 grid=st*vec2(174.,158.);
  float seed=hash(floor(grid));
  float star=step(.984,seed)*(1.-smoothstep(.045,.28,length(fract(grid)-.5)))*smoothstep(.02,.27,h);
  if(night<.5){
    float warm=pow(max(.0,heights),2.);
    c=mix(vec3(1.04,.36,.371),vec3(1.05,.50,.192),warm);
    c=mix(c,vec3(.902,.147,.502),smoothstep(-.03,.185,h));
    c=mix(c,vec3(.333,.102,.561),smoothstep(.07,.365,h));
    c=mix(c,vec3(.071,.053,.271),smoothstep(.27,.66,h));
    c=mix(c,vec3(.033,.041,.153),smoothstep(.66,.92,h));
    c+=star*vec3(.95,.65,.63)*smoothstep(.19,.39,h)*.76;
    c+=vec3(.63,.265,.103)*exp(-a*2.81);
    c+=vec3(.22,.138,.031)*exp(-abs(h-.086)*18.)*warm;
    vec3 vapour=mix(vec3(.654,.15,.382),vec3(.18,.085,.427),smoothstep(.09,.41,h));
    c=mix(c,vapour,cloud*.84);
    c+=vec3(.996,.43,.22)*strand*(.33+.36*warm);
    c+=vec3(.46,.15,.02)*exp(-abs(a-.155)*14.);
    c+=vec3(.25,.13,.063)*exp(-a*7.);
    float r=.161;
    float z=(altitude-solar.z)/r;
    float inside=1.-smoothstep(r-.00135,r+.00135,a);
    // Cuts widen toward the lower edge. All bands remain horizontal as the car turns.
    float cycle=(.19-z)*7.8;
    float gap=clamp(.1+(.2-z)*.706,.031,.899);
    float stroke=mix(1.,smoothstep(gap*.5-.051,gap*.5+.051,abs(fract(cycle)-.5)),step(0.,cycle));
    vec3 disc=mix(vec3(1.32,.036,.398),vec3(1.68,.45,.095),smoothstep(-.83,.3,z));
    disc=mix(disc,vec3(1.81,1.47,.395),smoothstep(-.18,.81,z));
    disc+=vec3(.16,.18,.21)*smoothstep(.50,1.,z);
    c=mix(c,disc,inside*stroke);
  }else{
    c=mix(vec3(.021,.026,.139),vec3(.014,.009,.055),smoothstep(.116,.682,h));
    c+=vec3(.02,.32,.52)*nearHorizon*(.666+.334*sin(5.1*st.x));
    c+=vec3(.393,.014,.273)*pow(max(0.,cos(st.x*3.-.9)),4.)*exp(-6.2*h);
    c+=vec3(.57,.82,1.13)*star*(.42+.88*fract(seed*561.));
    c+=vec3(.045,.273,.406)*exp(-5.9*a);
    c+=vec3(.05,.27,.306)*exp(-22.*a);
    float lunar=1.-smoothstep(.054,.0559,a);
    vec3 m=normalize(solar+vec3(-.021,.011,.016));
    float bright=smoothstep(.049,.052,length(d-m));
    c=mix(c,mix(vec3(.115,.296,.426),vec3(1.3,1.82,2.),bright),lunar);
    c=mix(c,vec3(.083,.042,.197)+vec3(.147,.018,.28)*nearHorizon,cloud*.83);
    c+=vec3(.102,.032,.19)*strand*.84;
  }
  gl_FragColor=vec4(c,1.);
}`
