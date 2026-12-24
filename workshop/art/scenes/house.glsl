#define STEPS 170
#define STEP .7
#define EPS .0016
#define TH .1
#define FAR 20.
#define NEAR 5.
#define ENVK vec3(.10,.155,.32)
#define SKY
#define LAMPS 5
#define LENS .10
#define FOCUS .5
#define GLOWS
#define GLOWCAP 3.
#define now state
//SET
//FIR
float hill(vec2 p){return -.80+.10*sin(p.x*1.3+.5)*ss(.7,2.,abs(p.x))+.05*(vn(vec3(p*2.2,1.))-.5)-.10*ss(.6,2.,p.y);}
vec3 mid(vec3 p){return at(p,vec3(.08,.12,0),-.055);}
vec3 topp(vec3 p){return at(p,vec3(.03,.40,0),.06);}
float on(int i){return clamp(state-float(i),0.,1.);}
vec2 map(vec3 p){
 vec2 o=vec2((p.y-hill(p.xz))*.75,1.);
 float b=bx(p-vec3(0,-.10,0),vec3(1.1,1.35,1.),.1);
 if(b>.3)o=U(o,vec2(b,2.));else{
 float st=.022*vn(floor(vec3(p.x*7.+floor(p.y*11.)*.5,p.y*11.,p.z*7.))*3.7);
 o=U(o,vec2(bx(p-vec3(0,-.50,0),vec3(.60,.36,.48),.03)-st+.01,2.));
 vec3 m=mid(p);
 o=U(o,vec2(bx(m,vec3(.62,.28,.52),.02),3.));
 {vec3 f=vec3(abs(m.x),m.y,m.z);float t=min(bx(vec3(f.x-.60,m.y,m.z-.50),vec3(.035,.29,.035),.01),bx(vec3(m.x,abs(m.y)-.265,m.z-.51),vec3(.64,.032,.03),.01));t=min(t,bx(vec3(m.x-.02,m.y,m.z-.51),vec3(.028,.28,.025),.01));o=U(o,vec2(t,4.));}
 vec3 q=topp(p);
 {float w=.70,h=.62;vec2 g=vec2(abs(q.x),q.y);vec2 n=normalize(vec2(h,w));float dl=dot(g-vec2(0,h),n);
  float inf=max(max(dl,-q.y-.10),max(abs(q.z)-.48,abs(q.x)-w+.10));o=U(o,vec2(inf,3.));
  float sl=max(max(abs(dl-.02)-.03,g.x-w-.10),abs(q.z)-.60);o=U(o,vec2(sl*.9,4.));
  float lump=.045*vn(vec3(p.x*5.,1.,p.z*5.));float sn=max(max(abs(dl-.10-lump*.5)-.055-lump,g.x-w-.10),abs(q.z)-.61);sn=smax(sn,-(1.),.05);o=U(o,vec2((length(max(vec3(abs(dl-.095)-.03-lump,g.x-w-.07,abs(q.z)-.58),0.))-.035)*.7,1.));}
 // chimney, and it isn't straight either
 {vec3 c=at(p,vec3(.40,.88,-.05),-.05);float br=.012*step(.5,fract(c.y*13.));o=U(o,vec2(bx(c,vec3(.105,.30,.105),.015)-br*.5,5.));o=U(o,vec2(bx(c-vec3(0,.30,0),vec3(.135,.03,.135),.015),5.));o=U(o,vec2(length(max(abs(c-vec3(0,.345,0))-vec3(.11,.012,.11),0.))-.030,1.));}
 // the bit over the door
 {vec3 c=p-vec3(.27,-.30,.56);c.yz=rot(-.45)*c.yz;o=U(o,vec2(bx(c,vec3(.24,.018,.13),.01),4.));o=U(o,vec2(length(max(abs(c-vec3(0,.05,0))-vec3(.20,.012,.09),0.))-.032,1.));}
 o=U(o,vec2(bx(p-vec3(.27,-.60,.475),vec3(.145,.24,.03),.02),6.));
 {vec3 w=p-vec3(.27,-.52,.52);o=U(o,vec2(torz(w,.062,.022)-.012*vn(w*50.),7.));}
 // windows
 o=U(o,vec2(bx(p-vec3(-.27,-.50,.47),vec3(.175,.15,.035),.01),4.));o=U(o,vec2(bx(p-vec3(-.27,-.50,.485),vec3(.145,.12,.030),.004),10.));
 o=U(o,vec2(length(max(abs(p-vec3(-.27,-.655,.52))-vec3(.17,.004,.03),0.))-.02,1.));
 for(int i=0;i<2;i++){float x=i==0?-.30:.30;o=U(o,vec2(bx(m-vec3(x,.02,.50),vec3(.15,.155,.04),.01),4.));o=U(o,vec2(bx(m-vec3(x,.02,.515),vec3(.12,.125,.035),.004),11.+float(i)));o=U(o,vec2(length(max(abs(m-vec3(x,-.14,.55))-vec3(.14,.004,.02),0.))-.018,1.));}
 o=U(o,vec2(cylz(q-vec3(0,.22,.47),.135,.035,.01),4.));o=U(o,vec2(cylz(q-vec3(0,.22,.485),.105,.03,.004),13.));
 // a lantern by the door
 o=U(o,vec2(bx(p-vec3(.50,-.42,.55),vec3(.030,.045,.030),.01),14.));o=U(o,vec2(min(bx(p-vec3(.50,-.365,.55),vec3(.045,.012,.045),.01),cap(p,vec3(.50,-.34,.55),vec3(.50,-.34,.47),.010)),8.));
 }
 // fence
 {vec3 f=p-vec3(-1.12,hill(vec2(-1.1,.75))+.10,.75);float k=clamp(round(f.x/.17),-3.,2.);vec3 g=f-vec3(k*.17,.02*sin(k*7.),0);g.xy=rot(.07*sin(k*5.))*g.xy;float d=bx(g,vec3(.030,.15,.018),.01);d=min(d,bx(f-vec3(-.08,.05,-.02),vec3(.50,.018,.012),.005));o=U(o,vec2(d,4.));o=U(o,vec2(length(max(abs(g-vec3(0,.155,0))-vec3(.016,.004,.008),0.))-.018,1.));}
 o=U(o,vec2(fir(p-vec3(-1.35,-.86,-.75),1.75,.55,1.),9.));o=U(o,vec2(fir(p-vec3(1.40,-.86,-.55),1.35,.48,4.),9.));
 return o;}
vec3 warm(float i){return mix(vec3(1.,.46,.12),vec3(1.,.56,.20),fract(i*.37));}
vec3 glows(float id,vec3 p){
 if(id<9.5)return vec3(0);int i=int(id-9.5);
 if(i==4)return vec3(1.,.55,.18)*5.;
 vec3 q=i==0?p-vec3(-.27,-.50,.5):i==3?topp(p)-vec3(0,.22,.5):mid(p)-vec3(i==1?-.30:.30,.02,.5);
 float bar=min(abs(q.x),abs(q.y+(i==3?0.:.01)));if(bar<.013||q.z<.0)return vec3(0);
 // curtains, and somebody's got a lamp in there
 float cu=i==3?1.:mix(1.,.42+.2*sin(q.x*140.),ss(.070,.085,abs(q.x)));
 return on(i)*warm(float(i))*cu*mix(2.7,1.05,ss(-.03,.14,length(q.xy-vec2(.02,-.04))));}
vec4 lamp(int i,out vec3 c){
 if(i==4){c=vec3(1.,.50,.17)*.16;return vec4(.50,-.45,.70,.03);}
 c=on(i)*vec3(1.,.50,.17)*(i==0?.75:.5);
 return i==0?vec4(-.27,-.52,.95,.1):i==1?vec4(-.28,.02,1.0,.1):i==2?vec4(.40,.02,1.0,.1):vec4(0.,.55,1.0,.1);}
vec3 sky(vec3 d){vec2 q=view2(d);return mix(vec3(.030,.040,.095),vec3(.006,.010,.030),ss(-.4,1.2,q.y));}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5)return snowM(p);
 if(id<2.5){float k=h3(floor(vec3(p.x*7.+floor(p.y*11.)*.5,p.y*11.,p.z*7.)));return M(vec3(.30,.27,.25)*(.55+.7*k),.9,0.,0.,0.,.15);}
 if(id<3.5)return M(vec3(.66,.52,.36)*(.7+.4*fbm(p*7.)),.9,0.,0.,0.,.08);
 if(id<4.5){M w=woodM(p.yxz,vec3(.17,.085,.045));if(nn.y>.75)w=snowM(p);return w;}
 if(id<5.5){vec2 b=vec2(p.x*9.+floor(p.y*13.)*.5,p.y*13.);return M(vec3(.36,.12,.07)*(.6+.7*h2(floor(b))),.9,0.,0.,0.,.1);}
 if(id<6.5){M w=woodM(p.yxz,vec3(.42,.035,.03));return w;}
 if(id<7.5)return M(vec3(.03,.11,.04),.8,0.,0.,0.,.2);
 if(id<8.5)return M(vec3(.05,.045,.04),.5,1.,0.,0.,0.);
 if(id<9.5){float s=ss(.25,.75,nn.y+.7*(vn(p*9.)-.45));return M(mix(vec3(.020,.060,.034),vec3(.78,.83,.92),s),.85,0.,0.,0.,.1);}
 int i=int(id-9.5);vec3 q=i==0?p-vec3(-.27,-.50,.5):i==3?topp(p)-vec3(0,.22,.5):mid(p)-vec3(i==1?-.30:.30,.02,.5);
 if(min(abs(q.x),abs(q.y+.01))<.013)return M(vec3(.22,.12,.06),.7,0.,0.,0.,0.);
 return M(vec3(.015,.02,.035),.08,0.,0.,0.,0.);}
