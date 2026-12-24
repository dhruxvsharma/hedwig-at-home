#define STEPS 150
#define STEP .75
#define EPS .0014
#define TH .1
#define FAR 22.
#define NEAR 5.
#define ENVK vec3(.15,.20,.34)
#define SKY
#define LAMPS 2
#define LENS .13
#define FOCUS .2
#define SHUTTER .03
#define GLOWS
#define GLOWCAP 3.
//SET
//FIR
// round it goes, and it nearly settles, and then it does
float spin(float u,float turns){float k=clamp(u,0.,1.);float e=1.-pow(1.-min(k/.62,1.),2.6);return 2.*PI*turns*e+.42*exp(-9.*max(k-.55,0.))*sin(max(k-.55,0.)*30.)*step(.55,k)*(1.-ss(.85,1.,k));}
float A1(){return -.30-spin(now,2.);}
float A2(){return PI-.34+spin(now-.05,1.);}
vec3 armp(vec3 p,int i){vec3 q=p-vec3(0,i==0?.50:.06,0);q.xz=rot(i==0?A1():A2())*q.xz;q.xy=rot(i==0?-.035:.05)*q.xy;return q;}
float board(vec3 q,float L){float x=q.x+.20;vec2 k=vec2(x-L*.5,abs(q.y));float tip=dot(k-vec2(L*.5,0.),normalize(vec2(1.,.72)));float e=max(max(-x,k.y-.155-.008*sin(q.x*9.)),tip);return smax(e,abs(q.z)-.032,.02);}
vec2 map(vec3 p){
 float g=-.95+.06*(vn(vec3(p.x*1.4,1.,p.z*1.4))-.5)+.10*ss(.5,0.,length(p.xz));
 {float r=length(p.xz-vec2(0,.05)),a=atan(p.z-.05,p.x);float n=22.;float k=floor(a/(2.*PI)*n);float am=(fract(a/(2.*PI)*n)-.5)*2.*PI/n*r;float ro=r-.86-(mod(k,2.)<.5?.055:-.055);g-=.055*ss(1.,.55,length(vec2(am/.075,ro/.042)));}
 vec2 o=vec2((p.y-g)*.7,1.);
 vec3 q=p;q.x+=.03*sin(p.y*1.7);q.xy=rot(.02)*q.xy;
 o=U(o,vec2(max(length(q.xz)-.062-.006*vn(p*vec3(9.,2.,9.)),q.y-.86),2.));
 o=U(o,vec2(ell(q-vec3(0,.875,0),vec3(.085,.055,.085)),1.));
 for(int i=0;i<2;i++){vec3 a=armp(p,i);float L=i==0?1.10:1.22;float z=a.z+(i==0?-.085:.085);vec3 b=vec3(a.xy,z);
  o=U(o,vec2(board(b,L)*.9,i==0?3.:4.));
  float sn=length(max(vec3(abs(a.x+.20-L*.40)-L*.36,abs(a.y-.168-.012*sin(a.x*9.))-.006,abs(z)-.012),0.))-.024-.012*vn(a*12.);o=U(o,vec2(sn*.8,1.));
  o=U(o,vec2(length(vec2(abs(a.x)-.0,a.y))*1.-.0+max(0.,abs(abs(z)-.036)-.012)-.016,5.));}
 // somebody's put their lantern down
 {vec3 l=p-vec3(.64,-.795,.42);o=U(o,vec2(cyl(l-vec3(0,-.13,0),.095,.022,.01),5.));o=U(o,vec2(cyl(l-vec3(0,.12,0),.085,.016,.01),5.));o=U(o,vec2(cone(l-vec3(0,.13,0),.075,.02,.06),5.));
  vec3 c=l;float a=atan(c.z,c.x);a=mod(a+PI/4.,PI/2.)-PI/4.;float r=length(c.xz);vec2 k=r*vec2(cos(a),sin(a));o=U(o,vec2(max(length(k-vec2(.080,0.))-.008,abs(l.y)-.12),5.));
  o=U(o,vec2(ell(l-vec3(0,-.02,0),vec3(.030,.062,.030)),6.));o=U(o,vec2(length(vec2(length(l.xy-vec2(0,.21))-.055,l.z))-.008,5.));}
 for(int i=0;i<5;i++){float k=float(i);vec3 f=p-vec3(-2.3+k*1.12+.3*sin(k*5.),-1.05,-2.6-1.1*fract(k*.618));o=U(o,vec2(fir(f,1.5+.6*fract(k*.37),.50,k),7.));}
 return o;}
vec3 glows(float id,vec3 p){return id>5.5&&id<6.5?vec3(1.,.55,.18)*14.:vec3(0);}
vec4 lamp(int i,out vec3 c){if(i==0){c=vec3(1.,.52,.18)*1.05;return vec4(.64,-.70,.62,.05);}c=vec3(.66,.78,1.)*9.;return vec4(-1.9,2.4,1.9,.4);}
vec3 sky(vec3 d){vec2 q=view2(d);return mix(vec3(.080,.100,.155),vec3(.018,.026,.055),ss(-.5,1.4,q.y));}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5)return snowM(p);
 if(id<2.5)return woodM(p.yxz,vec3(.20,.12,.07));
 if(id<4.5){int i=int(id-2.5);vec3 a=armp(p,i);float L=i==0?1.10:1.22;
  vec3 c=vec3(.72,.62,.44);M m=woodM(a,c);m.a=mix(m.a,c*.85,.45);
  float z=a.z+(i==0?-.085:.085);if(abs(z)>.022){vec2 uv=vec2((a.x+.20)/L,(a.y)/.31+.5);if(z<0.)uv.x=1.14-uv.x;float k=texture(art,vec2(uv.x,(i==0?.5:0.)+uv.y*.5)).r;m.a=mix(m.a,vec3(.055,.025,.018),ss(.3,.7,k)*.92);}
  return m;}
 if(id<5.5)return M(vec3(.12,.10,.085),.42,1.,0.,0.,.02);
 if(id<6.5)return M(vec3(1),.5,0.,0.,0.,0.);
 float fg=ss(-2.,-4.,p.z);return M(mix(mix(vec3(.02,.055,.034),vec3(.70,.76,.86),ss(.25,.8,nn.y+.6*(vn(p*9.)-.45))),vec3(.10,.13,.20),fg*.6),.9,0.,0.,0.,0.);}
