#define STEPS 150
#define STEP .75
#define EPS .0014
#define TH .1
#define FAR 24.
#define NEAR 5.
#define ENVK vec3(.22,.29,.50)
#define SKY
#define LAMPS 2
#define LENS .13
#define FOCUS .1
#define SHUTTER .035
#define GLOWS
#define GLOWCAP 3.
//SET
//FIR
vec3 carp(vec3 p){float a=now*2.*PI;p.y-=.10+.07*sin(a);p.xy=rot(-(.09+.055*cos(a+.5)))*p.xy;p.yz=rot(.05*sin(a+1.))*p.yz;return p;}
float bodyw(float x){return .335-.05*ss(.45,.85,abs(x));}
vec2 map(vec3 p){
 vec2 o=vec2(1e3,0);
 // clouds, going by
 {float P=2.7,X=p.x+now*P;float d=1e3;for(int r=0;r<4;r++){float fr=float(r),z=.75-fr*1.0;for(int i=0;i<4;i++){float k=float(i),s=h1(k*3.1+fr*7.7),s2=h1(k*5.3+fr*2.9);float x=X-(k+.5*s)*.675-fr*.45;x-=P*round(x/P);vec3 q=vec3(x,p.y+1.16-.07*fr-.17*s,p.z-z-.2*s2);float R=.24+.17*s;d=smin(d,length(q)-R,.10);d=smin(d,length(q-vec3(.27,-.10,.12))-R*.72,.10);d=smin(d,length(q-vec3(-.25,-.13,.05))-R*.66,.10);}}
  if(d<.3){vec3 q=vec3(mod(X,P),p.yz);d-=.10*(vn(vec3(q.x*2.9629630,q.yz*3.))-.5)*ss(0.,.3,min(q.x,P-q.x))+.035*(vn(vec3(X,p.yz)*9.)-.5)*ss(0.,.3,min(q.x,P-q.x));}
  o=vec2(d*.8,1.);}
 vec3 q=carp(p);float b=bx(q-vec3(0,.2,0),vec3(1.25,.75,.65),.1);if(b>.25)return U(o,vec2(b,3.));
 float w=bodyw(q.x);
 float d=bx(q-vec3(0,-.03,0),vec3(.84,.15,w),.10);
 d=smin(d,bx(q-vec3(-.10,.12,0),vec3(.66,.07,w-.03),.06),.06);
 float ca=bx(vec3(q.x+.13+.20*(q.y-.28)*sign(q.x+.13),q.y-.28,q.z),vec3(.42-.10*ss(.1,.5,q.y),.20,.285-.12*(q.y-.12)),.10);
 d=smin(d,ca,.05);
 vec3 s=vec3(q.x,q.y,abs(q.z));
 d=smin(d,ell(s-vec3(.53,-.02,.27),vec3(.27,.17,.115)),.05);d=smin(d,ell(s-vec3(-.53,-.02,.27),vec3(.27,.17,.115)),.05);
 for(int i=0;i<2;i++){float x=i==0?.53:-.53;d=smax(d,-cylz(s-vec3(x,-.16,.36),.185,.12,.02),.02);vec3 k=s-vec3(x,-.17,.31);o=U(o,vec2(cylz(k,.155,.05,.03),4.));o=U(o,vec2(min(torz(k-vec3(0,0,.045),.085,.012),ell(k-vec3(0,0,.045),vec3(.055,.055,.03))),5.));}
 // the crease along the side, and the doors
 d=smax(d,-(abs(q.y-.075)-.006-step(.40,abs(q.x+.1))*0.+step(.32,-abs(q.z)+.0)*9.+step(abs(q.z),.2)*9.),.012);
 {float ds=min(abs(q.x-.27),abs(q.x+.16));if(abs(q.z)>.24&&q.y<.42)d+=.010*ss(.012,.0,ds);}
 o=U(o,vec2(d*.8,3.));
 vec3 l=s-vec3(.815,.035,.225);o=U(o,vec2(ell(l,vec3(.045,.075,.075)),6.));vec3 lr=l;lr.xz=lr.zx;o=U(o,vec2(torz(lr-vec3(0,0,0),.076,.014),5.));
 {vec3 g=q-vec3(.845,-.01,0);float gr=bx(g,vec3(.012,.075,.125),.01);gr=max(gr,-(abs(fract(g.z*22.)-.5)/22.-.010));o=U(o,vec2(gr,5.));}
 o=U(o,vec2(min(cap(s,vec3(.90,-.13,0),vec3(.88,-.13,.31),.024),cap(s,vec3(-.89,-.13,0),vec3(-.87,-.13,.31),.024)),5.));
 o=U(o,vec2(bx(vec3(q.x-.10,q.y-.015,abs(q.z)-.355),vec3(.045,.008,.012),.006),5.));
 // the tree's on the roof
 o=U(o,vec2(min(cap(s,vec3(.12,.50,.20),vec3(.12,.50,0.),.012),cap(s,vec3(-.38,.50,.20),vec3(-.38,.50,0.),.012)),5.));
 {vec3 t=vec3(q.y-.615,-(q.x-.66),q.z);float f=fir(t,1.55,.17,2.);float tr=cap(q,vec3(.60,.61,0),vec3(.80,.61,0),.052);o=U(o,vec2(f,7.));o=U(o,vec2(tr,8.));
  for(int i=0;i<2;i++){vec3 r=q-vec3(i==0?.12:-.38,.61,0);o=U(o,vec2(length(vec2(length(r.yz)-(i==0?.150:.120),r.x))-.012,9.));}}
 return o;}
bool glass(vec3 q){if(q.y<.17||q.y>.385)return false;float x=q.x+.13+.20*(q.y-.28)*sign(q.x+.13);
 if(abs(q.z)>.20){float e=min(.355-abs(x),min(q.y-.17,.385-q.y));return e>.01&&abs(q.x+.16)>.022&&abs(q.x-.10)>1e-4;}
 return abs(q.z)<.20&&abs(x)>.30;}
vec3 glows(float id,vec3 p){
 if(id>1.5&&id<2.5){return vec3(0);}
 if(id>5.5&&id<6.5){vec3 q=carp(p);return q.x>.82?vec3(1.,.72,.34)*7.:vec3(0);}
 if(id>2.5&&id<3.5){vec3 q=carp(p);if(glass(q)&&abs(q.z)>.2)return vec3(1.,.52,.18)*mix(.05,.15,ss(.40,.18,q.y));}
 return vec3(0);}
vec4 lamp(int i,out vec3 c){if(i==0){c=vec3(.80,.86,1.)*15.;return vec4(1.6,3.4,1.6,.4);}
 vec3 q=vec3(1.15,-.05,.25);float a=now*2.*PI;c=vec3(1.,.62,.26)*.55;return vec4(q.x,q.y+.16+.07*sin(a),q.z,.05);}
vec3 sky(vec3 d){vec2 q=view2(d);vec2 m=(q-vec2(-1.02,.70))/.31;float r=length(m);vec3 c=mix(vec3(.045,.060,.135),vec3(.008,.013,.040),ss(-.9,1.2,q.y));c+=vec3(.30,.34,.46)*.30*exp(-max(r-1.,0.)*1.7);return mix(vec3(1.,.90,.70)*(1.05-.75*ss(.42,.72,fbm(vec3(m*1.5+4.,2.)))),c,ss(.97,1.03,r));}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5)return M(vec3(.80,.84,.95),.95,0.,0.,0.,0.);
 vec3 q=carp(p);
 if(id<3.5){if(glass(q))return M(vec3(.010,.014,.02),.05,0.,0.,0.,0.);
  vec3 c=vec3(.115,.36,.42);if(q.y>.455)c=vec3(.70,.68,.60);return M(c,.14,0.,0.,0.,.004);}
 if(id<4.5)return M(vec3(.020),.7,0.,0.,0.,.05);
 if(id<6.5)return M(vec3(.78,.76,.72),.16,1.,0.,0.,0.);
 if(id<7.5)return M(mix(vec3(.022,.075,.034),vec3(.78,.83,.92),ss(.45,.95,nn.y+.7*(vn(q*10.)-.45))),.85,0.,0.,0.,.1);
 if(id<8.5)return M(vec3(.22,.11,.05),.8,0.,0.,0.,.2);
 return M(vec3(.62,.42,.20),.9,0.,.4,0.,.2);}
