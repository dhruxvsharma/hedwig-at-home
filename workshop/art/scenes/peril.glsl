#define STEPS 150
#define STEP .72
#define EPS .0014
#define TH .1
#define FAR 18.
#define ENVK .30
#define SKY
#define LAMPS 3
#define LENS .13
#define FOCUS .25
#define SHUTTER .03
#define GLOWS
#define GLOWCAP 3.
//SET
//FIR
const vec3 TP=vec3(-.62,-.86,-.25);
float ph(){return now*2.*PI;}
float lean(){return .05+.115*sin(ph());}
vec3 ladp(vec3 p){vec2 F=vec2(lean()>.05?.30:1.02,-.90);p.xy-=F;p.xy=rot(-(lean()-.05))*p.xy;p.xy+=F;return p-vec3(.66,-.90,.30);}
vec3 manp(vec3 p){vec3 q=ladp(p)-vec3(0,1.02,0);q.xy=rot((lean()-.05)*1.7-.06)*q.xy;return q;}
float star(vec3 p,float R){float a=atan(p.x,p.y);float k=2.*PI/5.;a=abs(mod(a+k*.5,k)-k*.5);float r=length(p.xy);vec2 q=r*vec2(sin(a),cos(a));float d=dot(q-vec2(0,R),normalize(vec2(.937,.35)));return max(d+.9*abs(p.z),-1.);}
vec3 hand(int s){float w=ph();return s==0?vec3(-.40,.76+.03*sin(w*2.),.02):vec3(.36,.56+.13*sin(w*2.+1.),.05);}
float treeR(float y){return .60*(1.-y/1.72);}
vec2 map(vec3 p){
 float gx=abs(fract(p.x*2.6)-.5)/2.6;
 vec2 o=vec2(p.y+.90+.010*ss(.015,.0,.192-gx),1.);
 o=U(o,vec2(p.z+1.9,2.));o=U(o,vec2(max(p.z+1.84,p.y+.72)-.01,3.));
 {vec3 r=p-vec3(-.45,-.895,.1);o=U(o,vec2(max(length(r.xz)-1.05,abs(r.y)-.012)-.004*vn(p*50.),4.));}
 vec3 t=p-TP;o=U(o,vec2(fir(t,1.72,.62,3.),5.));
 o=U(o,vec2(cyl(t-vec3(0,.02,0),.17,.10,.02),3.));
 // lights and baubles, in rings
 for(int i=0;i<5;i++){float k=float(i);float y=.26+k*.29;float R=treeR(y)*.93+.02;float n=9.-k*1.4;n=floor(n);float a=atan(t.z,t.x)+k*1.3;float s=2.*PI/n;float id=floor(a/s);a=mod(a,s)-s*.5;float r=length(t.xz);vec3 q=vec3(r*cos(a)-R,t.y-y+.05*sin(id*3.),r*sin(a));o=U(o,vec2(length(q)-.026,6.));
  float a2=atan(t.z,t.x)+k*2.1+.4;id=floor(a2/s);a2=mod(a2,s)-s*.5;vec3 b=vec3(r*cos(a2)-R-.01,t.y-y+.13,r*sin(a2));o=U(o,vec2(length(b)-.052,mod(id+k,3.)<1.?7.:mod(id+k,3.)<2.?8.:9.));}
 // presents
 {vec3 g=p-vec3(-1.18,-.74,.50);g.xz=rot(.4)*g.xz;o=U(o,vec2(bx(g,vec3(.19,.15,.16),.01),10.));o=U(o,vec2(min(bx(g,vec3(.030,.156,.166),.005),bx(g,vec3(.196,.156,.028),.005)),9.));vec3 b=vec3(abs(g.x)-.06,g.y-.19,g.z);o=U(o,vec2(length(vec2(length(b.xy/vec2(1.3,1.))-.042,b.z))-.016,9.));
  g=p-vec3(-.42,-.80,.62);g.xz=rot(-.3)*g.xz;o=U(o,vec2(bx(g,vec3(.17,.09,.12),.01),11.));o=U(o,vec2(min(bx(g,vec3(.022,.096,.126),.005),bx(g,vec3(.176,.096,.022),.005)),7.));}
 // it's a ladder
 vec3 l=ladp(p);float lb=bx(l-vec3(0,.95,0),vec3(.75,1.25,.6),.1);if(lb>.25)return U(o,vec2(lb,12.));
 {float y=clamp(l.y/1.0,0.,1.);float w=mix(.27,.13,y);vec3 a=vec3(abs(l.x)-w,l.y-.5,l.z-mix(.20,.03,y));vec3 b=vec3(abs(l.x)-w,l.y-.5,l.z+mix(.32,.05,y));
  float d=min(bx(a,vec3(.024,.50,.040),.008),bx(b,vec3(.020,.50,.030),.008))*.85;
  float k=clamp(round(l.y/.20),1.,4.);float yy=k*.20;d=min(d,bx(l-vec3(0,yy,mix(.20,.03,yy)),vec3(mix(.27,.13,yy),.014,.050),.006));
  d=min(d,bx(l-vec3(0,1.0,-.01),vec3(.20,.020,.11),.01));o=U(o,vec2(d,12.));}
 // and that's whoever it is
 {vec3 m=manp(p);float w=ph();
  float leg=min(cap2(m,vec3(-.055,.28,0),vec3(-.075,.06,.01),.058,.048),cap2(m,vec3(.055,.28,0),vec3(.17+.05*sin(w*2.),.12+.05*cos(w*2.),.05),.058,.046));o=U(o,vec2(leg,13.));
  vec3 f2=vec3(.17+.05*sin(w*2.),.12+.05*cos(w*2.),.05);
  float bt=min(ell(m-vec3(-.095,.035,.03),vec3(.075,.040,.050)),ell(m-f2-vec3(.02,-.045,.01),vec3(.075,.042,.050)));o=U(o,vec2(bt,14.));
  float to=ell(m-vec3(0,.43,0),vec3(.130,.185,.115));to=max(to,-m.y+.27);to=smin(to,cap2(m,vec3(-.07,.53,0),vec3(-.24,.66,.03),.056,.046),.05);to=smin(to,cap2(m,vec3(-.24,.66,.03),hand(0),.046,.040),.02);to=smin(to,cap2(m,vec3(.07,.53,0),vec3(.24,.52,.05),.056,.046),.05);to=smin(to,cap2(m,vec3(.24,.52,.05),hand(1),.046,.040),.02);
  to-=.006*sin(m.y*95.)*sin(atan(m.z,m.x)*22.);o=U(o,vec2(to*.8,15.));
  o=U(o,vec2(min(length(m-hand(0)-vec3(-.02,.03,0))-.036,length(m-hand(1)-vec3(.02,.01,0))-.036),16.));
  vec3 h=m-vec3(-.02,.715,.01);h.xy=rot(-.18)*h.xy;o=U(o,vec2(length(h)-.105,16.));o=U(o,vec2(ell(h-vec3(-.085,-.012,.065),vec3(.026,.022,.026)),16.));
  float hat=max(length(h-vec3(0,.012,0))-.122,-h.y+.035);hat=smin(hat,length(vec2(length(h.xz)-.108,h.y-.035))-.026,.01);hat-=.005*sin(atan(h.z,h.x)*24.);o=U(o,vec2(hat*.8,9.));o=U(o,vec2((length(h-vec3(.01,.155,0))-.042-.014*vn(h*50.))*.7,17.));
  float sc=length(vec2(length((m-vec3(-.01,.605,0)).xz)-.085,m.y-.605))-.034;o=U(o,vec2(sc,8.));
  vec3 s=m-hand(0)-vec3(-.065,.125,.03);s.xy=rot(-.25)*s.xy;o=U(o,vec2(star(s,.165)*.8,18.));}
 return o;}
vec3 glows(float id,vec3 p){if(id>5.5&&id<6.5)return vec3(1.,.48,.13)*3.2;return vec3(0);}
vec4 lamp(int i,out vec3 c){if(i==0){c=vec3(1.,.74,.48)*13.;return vec4(1.5,2.1,2.3,.35);}if(i==1){c=vec3(1.,.50,.18)*1.5;return vec4(-.45,-.15,.72,.2);}c=vec3(.42,.55,1.)*3.4;return vec4(2.3,1.0,-.8,.3);}
vec3 sky(vec3 d){return vec3(.01);}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5)return woodM(p.zyx,vec3(.27,.13,.06));
 if(id<2.5){float s=ss(.46,.5,abs(fract(p.x*1.8)-.5));return M(mix(vec3(.17,.060,.050),vec3(.21,.080,.062),s)*(.9+.2*fbm(p*3.)),.85,0.,0.,0.,0.);}
 if(id<3.5)return woodM(p,vec3(.14,.065,.035));
 if(id<4.5){float r=length(p.xz-vec2(-.45,.1));vec3 c=vec3(.07,.12,.09);if(r>.90&&r<.97)c=vec3(.62,.50,.28);return M(c*(.7+.6*vn(p*40.)),.95,0.,.4,0.,.2);}
 if(id<5.5)return M(vec3(.020,.075,.036)*(.6+.8*vn(p*16.)),.8,0.,.3,0.,.2);
 if(id<7.5)return M(vec3(.90,.60,.22),.16,1.,0.,0.,0.);
 if(id<8.5)return M(vec3(.62,.36,.07),.35,0.,.3,0.,.05);
 if(id<9.5)return M(vec3(.42,.020,.024),.35,0.,.3,0.,.05);
 if(id<10.5)return M(vec3(.10,.17,.13),.5,0.,0.,0.,.02);
 if(id<11.5)return M(vec3(.34,.10,.07),.5,0.,0.,0.,.02);
 if(id<12.5)return woodM(p.yxz,vec3(.56,.36,.18));
 if(id<13.5)return M(vec3(.045,.055,.10),.9,0.,.4,0.,.1);
 if(id<14.5)return M(vec3(.09,.045,.025),.4,0.,0.,0.,.02);
 if(id<15.5){vec3 m=manp(p);float s=step(.5,fract(m.y*8.));bool body=abs(m.x)<.15;vec3 c=vec3(.10,.105,.30);if(body&&m.y>.37&&m.y<.42)c=vec3(.72,.58,.36);return M(c*(.75+.45*vn(m*45.)),.95,0.,.8,0.,.15);}
 if(id<16.5)return M(vec3(.78,.50,.36),.6,0.,.1,0.,.0);
 if(id<17.5)return M(vec3(.78,.68,.52),.95,0.,.8,0.,.2);
 return M(vec3(.95,.52,.07),.25,.0,0.,0.,0.);}
