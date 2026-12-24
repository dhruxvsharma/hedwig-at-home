vec4 own(vec2 uv){
 float r=length(uv);if(r>1.)return vec4(0);
 vec3 nn=vec3(uv,sqrt(1.-r*r));
 if(state<.5){ // what you see through it: the dark, a bit bent, and warm where the bulbs come through
  float g=smoothstep(1.,-1.,dot(uv,normalize(vec2(-.6,.8))));
  vec3 c=vec3(.016,.010,.010)+vec3(.12,.055,.022)*pow(g,2.2)*(1.-.35*r);
  c+=vec3(.9,.42,.13)*.55*smoothstep(.34,.0,abs(r-.74))*smoothstep(.62,1.,dot(normalize(uv+1e-4),normalize(vec2(.55,-.84))));
  float a=.86;return vec4(c*a,a);}
 vec3 rf=reflect(vec3(0,0,-1),nn);float F=.045+.955*pow(1.-nn.z,4.5);
 vec3 c=env(normalize(rf+.004*cosd(nn)))*F*1.35;
 // and again off the inside of the far wall, upside down and dimmer
 vec3 n2=normalize(vec3(-uv*.80,nn.z+.12));vec3 r2=reflect(vec3(0,0,-1),n2);
 c+=env(normalize(r2+.03*cosd(n2)))*.028*(1.-F)*smoothstep(1.,.86,r);
 float lum=max(c.r,max(c.g,c.b));
 float rim=smoothstep(.80,.985,r)*.42;
 float a=clamp(lum*1.5+rim*(1.-clamp(lum,0.,1.)),0.,1.);
 return vec4(c+vec3(.05,.03,.02)*rim*.4,max(a,.0001));}
