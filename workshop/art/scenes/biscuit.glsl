#define STEPS 130
#define STEP .7
#define EPS .0013
#define TH .16
float out2(vec2 p){
 p.x=abs(p.x);
 float b=length((p-vec2(0,-.26))/vec2(.70,.72))-1.;b*=.68;
 float h=length((p-vec2(0,.38))/vec2(.66,.46))-1.;h*=.50;
 float d=smin(b,h,.16);
 // ears: tufts, pressed out of the same dough
 vec2 e=p-vec2(.47,.76);e=rot(.52)*e;float ea=length(e/vec2(.17,.34))-1.;ea*=.17;
 d=smin(d,ea,.16);
 vec2 t=p-vec2(.24,-.96);d=smin(d,length(t/vec2(.17,.085))*.1-.1,.06);
 return d;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float arc(vec2 p,vec2 c,float r,float a0,float a1){vec2 q=p-c;float a=atan(q.x,-q.y);a=clamp(a,a0,a1);return length(q-r*vec2(sin(a),-cos(a)));}
float bites(vec2 p){float d=1e3;
 if(state>.5){d=min(d,length(p-vec2(.62,.86))-.30);d=min(d,length(p-vec2(.84,.52))-.25);}
 if(state>1.5){d=min(d,length(p-vec2(.70,.14))-.29);d=min(d,length(p-vec2(.24,.92))-.27);d=min(d,length(p-vec2(.36,.44))-.25);d=min(d,length(p-vec2(.76,-.20))-.24);}
 return d;}
float ice(vec2 p){
 vec2 w=p+.012*vec2(sin(p.y*17.),sin(p.x*19.+1.));vec2 q=vec2(abs(w.x),w.y);float d=1e3;
 d=min(d,abs(length(q-vec2(.275,.34))-.215));
 d=min(d,arc(q,vec2(.02,-.30),.60,.75,2.15));                    // wings
 d=min(d,arc(q,vec2(.10,-.30),.38,.95,1.9));
 for(int j=0;j<3;j++){float y=-.18-.20*float(j);float o=mod(float(j),2.)*.105;float x=mod(w.x+o+.105,.21)-.105;if(abs(w.x)<.27-.03*float(j))d=min(d,arc(vec2(x,w.y),vec2(0,y),.095,-1.5,1.5));}
 d=min(d,seg(q,vec2(.43,.72),vec2(.555,.92)));
 return d-.030;}
vec2 map(vec3 p){
 vec2 q=p.xy;float o=out2(q);float bt=bites(q);
 float edge=.02*(fbm(vec3(q*26.,1.))-.5);
 float o2=o; if(state>.5)o2=max(o,-(bt+edge*2.2));
 float puff=.105+.055*smoothstep(0.,-.35,o)-.02*fbm(vec3(q*5.,3.));
 vec2 w=vec2(o2+.10,abs(p.z)-puff+.10);
 float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.10;
 if(state>.5)d=smax(d,-(bt+edge*2.5),.015);
 // crumb: little pits and bubbles
 d+=.012*(fbm(vec3(p*13.))-.5)+.008*smoothstep(.62,.85,vn(p*23.));
 float hole=length(q-vec2(0,.70))-.052;d=smax(d,-hole,.03);
 vec2 res=vec2(d*.9,1.);
 float zt=puff-.004;
 if(state<.5||bt>.03){
  float ic=ice(q);float d3=length(vec2(max(ic+.030,0.),(p.z-zt)*1.15))-.040;res=U(res,vec2(d3*.8,2.));
  vec3 e=p;e.x=abs(e.x);
  res=U(res,vec2(ell(e-vec3(.275,.335,zt+.01),vec3(.120,.120,.075)),3.));
  float bk=ell(p-vec3(0,.17,zt+.03),vec3(.085,.115,.07));res=U(res,vec2(bk,4.));
  for(int i=-1;i<2;i++){float x=float(i);res=U(res,vec2(length(p-vec3(x*.135,-.79+abs(x)*.018,zt+.02))-.040,5.));}
 }
 return res;
}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5){float o=out2(p.xy);float g=fbm(p*7.),f=fbm(p*31.);
  vec3 c=mix(vec3(.47,.170,.042),vec3(.25,.070,.017),smoothstep(-.20,.02,o)*.85+.25*(g-.5));
  if(state>.5){float bt=bites(p.xy);c=mix(vec3(.58,.27,.085),c,smoothstep(.0,.045,bt));}
  c*=.72+.55*f;c=mix(c,vec3(.16,.05,.012),smoothstep(.66,.78,vn(p*27.))*.55);
  return M(c,.72,0.,.08,.06,.05);}
 if(id<2.5)return M(vec3(.88,.84,.77),.34,0.,0.,.16,.012);
 if(id<3.5)return M(vec3(.055,.018,.010),.16,0.,0.,0.,.0);
 if(id<4.5)return M(vec3(.85,.30,.03),.22,0.,0.,.2,.0);
 return M(vec3(.62,.03,.03),.2,0.,0.,.15,.0);
}
