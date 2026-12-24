#define STEPS 150
#define STEP .7
#define EPS .0013
#define TH .1
#define FAR 18.
#define ENVK .42
#define SKY
#define LAMPS 2
#define LENS .15
#define FOCUS .15
#define GLOWS
#define GLOWCAP 4.
#define now state
//SET
float buzz(){return state<.5?0.:sin((state-1.)/7.*2.*PI*2.);}
float hop(){return state<.5?0.:abs(sin((state-1.)/7.*PI*3.));}
vec3 ph(vec3 p){p-=vec3(-.10,-.80+.012*hop(),0);p.xy=rot(-.022*buzz())*p.xy;return p;}
vec3 rc(vec3 q){q-=vec3(-.255,.80+.085*hop(),.0);q.xy=rot(.10+.16*buzz())*q.xy;return q;}
float rev(float r,float y,vec2 a,vec2 b,float t){vec2 p=vec2(r,y),q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-t;}
vec2 map(vec3 p){
 float gz=abs(fract(p.z*1.3+.2)-.5)/1.3;
 vec2 o=vec2(p.y+.80+.01*ss(.02,.0,.385-gz),1.);
 // a runner down the middle of the table
 {vec3 r=p-vec3(-.1,-.795,.1);float w=bx(r,vec3(.95,.012,.62),.01)-.004*vn(p*60.);o=U(o,vec2(w,2.));}
 o=U(o,vec2(p.z+1.7,3.));o=U(o,vec2(max(p.z+1.64,abs(p.y+.12)-.025)-.01,1.));
 vec3 q=ph(p);
 float r=length(q.xz);
 // base, and the bell inside it's what's making it walk
 {float b=cyl(q-vec3(0,.055,0),.37,.05,.03);b=smin(b,ell(q-vec3(0,.10,0),vec3(.31,.11,.31)),.04);o=U(o,vec2(b,4.));o=U(o,vec2(length(vec2(r-.372,q.y-.028))-.018,5.));}
 {float s=cyl(q-vec3(0,.55,0),.050+.016*sin(q.y*0.),.40,.01);s=smin(s,rev(r,q.y,vec2(.05,.24),vec2(.13,.17),.012),.05);o=U(o,vec2(s,4.));o=U(o,vec2(min(length(vec2(r-.050,q.y-.32))-.026,length(vec2(r-.050,q.y-.90))-.028),5.));}
 // the bit you talk into
 {vec3 m=q-vec3(.02,1.06,.06);m.xz=rot(.45)*m.xz;m.yz=rot(-.28)*m.yz;float b=cylz(m,.135,.085,.04);o=U(o,vec2(b,4.));
  float z=m.z-.09;float rr=length(m.xy);float c=max(abs(rr-mix(.06,.165,pow(clamp(z/.20,0.,1.),1.6)))-.010,max(-z,z-.20));o=U(o,vec2(c*.7,5.));o=U(o,vec2(length(vec2(rr-.165,z-.20))-.014,5.));o=U(o,vec2(cylz(m-vec3(0,0,.12),.06,.01,.005),4.));}
 // the dial
 {vec3 d=q-vec3(0,.165,.235);d.yz=rot(-.72)*d.yz;o=U(o,vec2(cylz(d,.150,.018,.012),5.));float a=atan(d.y,d.x);float an=mod(a,2.*PI/12.)-PI/12.;float rr=length(d.xy);vec2 h=rr*vec2(cos(an),sin(an))-vec2(.108,0.);float k=cylz(d-vec3(0,0,.025),.140,.010,.006);k=max(k,-(length(h)-.022));o=U(o,vec2(k,4.));o=U(o,vec2(cylz(d-vec3(0,0,.035),.052,.008,.006),6.));}
 // the hook, and what's on it
 o=U(o,vec2(min(cap(q,vec3(-.03,.84,0),vec3(-.20,.86,0),.020),cap(vec3(q.x,q.y,abs(q.z)),vec3(-.20,.86,.0),vec3(-.27,.885,.075),.017)),5.));
 {vec3 e=rc(q);float y=e.y;float rr=length(e.xz);float s=cap2(e,vec3(0,.14,0),vec3(0,-.34,0),.044,.050);
  s=smin(s,max(abs(rr-mix(.050,.125,pow(clamp((y-.10)/.16,0.,1.),1.4)))-.014,max(.10-y,y-.26))*.75,.02);s=min(s,cyl(e-vec3(0,.185,0),.082,.012,.005));o=U(o,vec2(s,4.));o=U(o,vec2(min(length(vec2(rr-.125,y-.262))-.013,length(vec2(rr-.052,y+.30))-.014),5.));
  // the cord
  float best=1e3;vec3 A=vec3(-.255,.46+.085*hop(),0.),B=vec3(-.62,.02,.18),C=vec3(-.52,-.02,.42),D=vec3(-.30,.05,.16);vec3 pv=A;for(int i=1;i<=12;i++){float t=float(i)/12.;float u=1.-t;vec3 c=u*u*u*A+3.*u*u*t*B+3.*u*t*t*C+t*t*t*D;best=min(best,cap(q,pv,c,.020));pv=c;}
  o=U(o,vec2(best-.004*sin(q.y*120.+q.x*90.),7.));}
 // a lamp at the back; a picture; and a plate that had a mince pie on it
 {vec3 l=p-vec3(1.08,-.80,-.75);float lr=length(l.xz);o=U(o,vec2(min(cyl(l-vec3(0,.03,0),.20,.02,.02),cyl(l-vec3(0,.42,0),.026,.42,.01)),5.));float R=mix(.44,.20,clamp((l.y-.74)/.46,0.,1.));float s=max(abs(lr-R)-.010,max(.74-l.y,l.y-1.20));o=U(o,vec2(s*.8,8.));o=U(o,vec2(length(l-vec3(0,.92,0))-.09,9.));}
 {vec3 f=p-vec3(-.98,.66,-1.66);o=U(o,vec2(max(bx(f,vec3(.33,.40,.035),.01),-bx(f-vec3(0,0,.03),vec3(.26,.33,.03),.0)),5.));o=U(o,vec2(bx(f,vec3(.27,.34,.012),.0),10.));}
 {vec3 c=p-vec3(.66,-.80,.38);float rr=length(c.xz);o=U(o,vec2((length(vec2(max(rr-.27,0.),c.y-.03-.035*ss(.12,.27,rr)))-.012)*.85,11.));vec3 m=c-vec3(-.02,.10,0);float a=atan(m.z,m.x);float pr=length(m.xz)-.150-.18*(m.y)-.008*cos(a*18.);o=U(o,vec2(smax(pr,abs(m.y)-.058,.02)*.8,12.));o=U(o,vec2(ell(m-vec3(0,.058,0),vec3(.135,.030,.135)),13.));}
 return o;}
vec3 glows(float id,vec3 p){if(id>7.5&&id<8.5)return vec3(1.,.48,.16)*mix(1.5,.62,ss(-.05,.40,p.y));if(id>8.5&&id<9.5)return vec3(1.,.65,.3)*8.;return vec3(0);}
vec4 lamp(int i,out vec3 c){if(i==0){c=vec3(1.,.74,.50)*13.;return vec4(-1.5,2.0,2.2,.40);}c=vec3(1.,.55,.24)*4.2;return vec4(1.05,.10,-.25,.16);}
vec3 sky(vec3 d){return vec3(.01);}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5)return woodM(p,vec3(.24,.10,.045));
 if(id<2.5){vec3 r=p-vec3(-.1,0,.1);vec2 g=r.xz*vec2(7.,7.);float e=max(abs(r.x)/.95,abs(r.z)/.62);vec3 c=vec3(.30,.025,.030);if(e>.86&&e<.93)c=vec3(.62,.42,.14);return M(c*(.7+.5*vn(p*50.)),.95,0.,.5,0.,.2);}
 if(id<3.5){float s=fract(p.x*2.2);vec3 c=mix(vec3(.055,.115,.095),vec3(.080,.155,.125),step(.5,s));vec2 k=vec2((fract(p.x*4.4)-.5)*1.,fract(p.y*2.4+floor(p.x*4.4)*.5)-.5);float a=atan(k.y,k.x);float fl=ss(.03,.0,length(k)-.13-.05*cos(a*4.));c=mix(c,vec3(.40,.33,.16),fl*.55);if(p.y<-.14)c=vec3(.10,.050,.025);return M(c,.8,0.,0.,0.,0.);}
 if(id<4.5)return M(vec3(.012,.011,.012),.09,0.,0.,0.,0.);
 if(id<5.5)return M(vec3(.86,.58,.24)*(.85+.2*fbm(p*6.)),.20,1.,0.,0.,.004);
 if(id<6.5)return M(vec3(.80,.74,.60),.3,0.,0.,0.,0.);
 if(id<7.5)return M(vec3(.26,.09,.035),.9,0.,.4,0.,.2);
 if(id<10.5){vec2 q=(p.xy-vec2(-.98,.66))/vec2(.27,.34);vec3 c=mix(vec3(.20,.17,.12),vec3(.42,.36,.24),ss(-1.,1.,q.y));float hill=ss(.02,-.02,q.y+.35-.18*sin(q.x*3.+1.));c=mix(c,vec3(.08,.10,.05),hill);c=mix(c,vec3(.75,.70,.55),ss(.02,-.02,length((q-vec2(.3,.35))*vec2(.8,1.))-.17));return M(c,.5,0.,0.,0.,0.);}
 if(id<11.5)return M(vec3(.78,.75,.68),.12,0.,0.,0.,0.);
 if(id<12.5)return M(vec3(.52,.27,.10)*(.75+.4*fbm(p*16.)),.7,0.,0.,0.,.1);
 {vec2 q=p.xz-vec2(.64,.38);float a=atan(q.y,q.x);float st=length(q)-.075*(1.+.35*cos(a*5.));return M(mix(vec3(.60,.33,.13),vec3(.86,.82,.76),ss(.045,.0,abs(st)*.3+.6*vn(p*40.)*.05)),.75,0.,0.,0.,.1);}}
