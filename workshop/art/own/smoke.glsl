float dens(vec3 p){
 float A=state/28.*2.*PI;p.xz=rot(A)*p.xz;
 float r=length(p);
 // it goes round and it goes over, so it curls
 float tw=1.6*(1.-r)+p.y*1.1;p.xz=rot(tw)*p.xz;
 vec3 w=vec3(fbm(p*1.7+vec3(3,1,7)),fbm(p*1.7+vec3(9,4,2)),fbm(p*1.7+vec3(1,8,5)))-.5;
 vec3 q=p+w*1.15;
 float f=fbm(q*2.3+11.);
 float rid=1.-abs(f-.5)*10.5;
 return clamp(rid,0.,1.)*smoothstep(1.,.72,r)*(.35+.9*smoothstep(.35,.65,fbm(p*1.4+20.)));}
vec4 own(vec2 uv){
 float r=length(uv);if(r>.97)return vec4(0);
 float z=sqrt(.95-min(r*r,.95));float T=1.;vec3 c=vec3(0);const int N=30;float dt=2.*z/float(N);
 vec3 lk=normalize(vec3(-.6,.7,.45));
 for(int i=0;i<N;i++){vec3 p=vec3(uv,z-dt*(float(i)+rnd()));float d=dens(p);if(d<.01)continue;
  float s=dens(p+lk*.10)+dens(p+lk*.24);
  vec3 li=vec3(1.,.95,.88)*exp(-s*1.5)*1.15+vec3(.40,.22,.13)*.55*smoothstep(-.4,.9,dot(p,vec3(.5,-.7,.3)))+vec3(.10,.10,.13);
  float a=1.-exp(-d*dt*5.2);c+=T*a*li;T*=1.-a;}
 float a=1.-T;return vec4(c,a);}
