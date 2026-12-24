#define STEPS 120
#define STEP .8
#define EPS .0012
#define TH .1
vec2 map(vec3 p){
 float r=length(p.xz),a=atan(p.x,p.z);
 vec3 q=p;q.xy=rot(.10)*q.xy;q.yz=rot(-.20)*q.yz;
 float qr=length(q.xz),qa=atan(q.x,q.z);
 // a flat gold belt, sat just proud of the glass
 float R=sqrt(max(1.-q.y*q.y,0.))+.022;
 vec2 w=vec2(abs(qr-R)-.024,abs(q.y)-.105);float d=length(max(w+.012,0.))+min(max(w.x+.012,w.y+.012),0.)-.012;
 d=smin(d,length(vec2(qr-R-.018,abs(q.y)-.098))-.020,.012);
 // rope pattern along the middle
 float n=30.;float c=mod(qa,2.*PI/n)-PI/n;float e=abs(c*1.05+q.y*.55*1.)-.016;d-=.013*smoothstep(.02,-.01,e)*smoothstep(.072,.055,abs(q.y));
 d=max(d,state>.5?q.z:-q.z);
 vec2 res=vec2(d*.8,1.);
 if(state<.5){
 float cp=max(abs(r-.17-.012*pow(abs(cos(a*11.)),.8))-.02,abs(p.y-1.06)-.085)-.012;cp=smin(cp,ell(p-vec3(0,1.14,0),vec3(.19,.045,.19)),.03);
 cp=min(cp,tor(p-vec3(0,.985,0),.195,.024));
 cp=smin(cp,torz(p-vec3(0,1.27,0),.095,.028),.03);
 res=U(res,vec2(cp*.8,1.));}
 return res;}
M mat(float id,vec3 p,vec3 nn){float g=fbm(p*6.),f=fbm(p*19.);
 vec3 q=p;q.xy=rot(.10)*q.xy;q.yz=rot(-.20)*q.yz;float qa=atan(q.x,q.z);float n=30.;float c=mod(qa,2.*PI/n)-PI/n;float e=abs(c*1.05+q.y*.55)-.016;
 float deep=(1.-smoothstep(.0,-.02,e))*smoothstep(.085,.06,abs(q.y))*step(p.y,.6);
 float tar=clamp(deep*.8+smoothstep(.5,.7,g)*.4,0.,1.);
 return M(mix(vec3(.95,.64,.25),vec3(.20,.09,.025),tar),.22+.25*tar+.08*f,1.,0.,0.,.008);}
