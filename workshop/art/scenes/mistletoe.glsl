#define STEPS 120
#define STEP .8
#define EPS .0013
#define TH .04
const int NL=14;
vec4 LF(int i){ // x,y,angle,scale
 if(i==0)return vec4(-.62,-.38,3.35,.92);if(i==1)return vec4(-.62,-.38,4.25,1.02);
 if(i==2)return vec4(.62,-.38,-.21,.92);if(i==3)return vec4(.62,-.38,-1.11,1.02);
 if(i==4)return vec4(-.34,-.86,3.95,1.02);if(i==5)return vec4(-.34,-.86,4.80,1.0);
 if(i==6)return vec4(.34,-.86,-.81,1.02);if(i==7)return vec4(.34,-.86,-1.66,1.0);
 if(i==8)return vec4(-.42,-.14,2.95,.80);if(i==9)return vec4(.42,-.14,.19,.80);
 if(i==10)return vec4(0.,-.62,4.30,.86);if(i==11)return vec4(0.,-.62,-1.16,.86);
 if(i==12)return vec4(-.20,-.36,4.0,.62);return vec4(.20,-.36,-.86,.62);}
float leaf(vec3 p,vec4 l,float k){
 vec3 q=p-vec3(l.xy,.05*sin(k*4.1));q.xy=rot(-l.z)*q.xy;q/=l.w;
 if(length(q-vec3(.33,0,0))>.62)return (length(q-vec3(.33,0,0))-.45)*l.w;
 q.xz=rot(.30*sin(k*2.7))*q.xz;q.yz=rot(.5*sin(k*5.3+1.))*q.yz;
 float x=clamp(q.x/.70,0.,1.);float w=.012+.118*pow(sin(pow(x,1.35)*PI*.975+.045),.85);
 float z=.10*x*x*sin(k*3.)+.05*sin(x*3.1);z+=.16*q.y*q.y/.12*.3;
 float yy=abs(q.y+.05*sin(x*3.)*sin(k));
 float th=.020*(1.-.6*x)+.012*exp(-yy*yy/.0004);
 vec2 e=vec2(yy-w,abs(q.z-z)-th);float d=length(max(e,0.))+min(max(e.x,e.y),0.);
 d=max(d,max(-q.x,q.x-.70));return (d-.010)*l.w*.75;}
vec3 BR(int i){if(i==0)return vec3(-.60,-.44,.13);if(i==1)return vec3(-.47,-.40,.17);if(i==2)return vec3(.60,-.44,.13);if(i==3)return vec3(.47,-.40,.17);if(i==4)return vec3(-.33,-.93,.13);if(i==5)return vec3(-.21,-.86,.17);if(i==6)return vec3(.33,-.93,.13);if(i==7)return vec3(.21,-.86,.17);if(i==8)return vec3(-.075,-.66,.20);if(i==9)return vec3(.08,-.68,.18);return vec3(0.,-.55,.22);}
vec2 map(vec3 p){
 vec2 res=vec2(1e3,0);
 float s=1e3;vec3 a=vec3(abs(p.x),p.yz);
 s=min(s,cap2(a,vec3(0,.10,0),vec3(.22,-.12,0),.030,.026));s=min(s,cap2(a,vec3(.22,-.12,0),vec3(.62,-.38,0),.026,.022));
 s=min(s,cap2(a,vec3(.0,.10,0),vec3(.12,-.42,0),.026,.022));s=min(s,cap2(a,vec3(.12,-.42,0),vec3(.34,-.86,0),.022,.020));
 s=min(s,cap2(p,vec3(0,.10,0),vec3(0,-.62,0),.026,.02));s=min(s,cap2(a,vec3(.22,-.12,0),vec3(.42,-.14,0),.02,.018));
 for(int k=0;k<1;k++){s=smin(s,length(a-vec3(.62,-.38,0))-.036,.03);s=smin(s,length(a-vec3(.34,-.86,0))-.034,.03);s=smin(s,length(a-vec3(.22,-.12,0))-.036,.03);}
 res=U(res,vec2(s,1.));
 for(int i=ZERO;i<NL;i++)res=U(res,vec2(leaf(p,LF(i),float(i)+1.),2.+float(i)*.05));
 for(int i=ZERO;i<11;i++){vec3 b=BR(i);res=U(res,vec2(length(p-b)-(.078+.010*h1(float(i))),4.));}
 return res;}
M mat(float id,vec3 p,vec3 nn){
 float f=fbm(p*9.),g=fbm(p*30.);
 if(id<1.5)return M(vec3(.20,.17,.050)*(.7+.6*g),.6,0.,0.,.1,.04);
 if(id<3.5){float k=id-2.;vec3 c=mix(vec3(.115,.150,.030),vec3(.215,.215,.050),h1(k*31.));c*=.65+.75*f;c=mix(c,vec3(.33,.27,.07),smoothstep(.62,.8,fbm(p*4.+2.))*.5);return M(c,.42,0.,.1,.32,.02);}
 // pearl, with a little dark star where the flower was
 vec3 c=vec3(.84,.80,.66);float best=1e3;for(int i=ZERO;i<11;i++){vec3 b=BR(i);vec3 d=p-b;best=min(best,length(d-vec3(.02*sin(float(i)*3.),-.066,.045)));}c=mix(vec3(.14,.09,.03),c,smoothstep(.012,.022,best));
 return M(c,.20,0.,0.,.42,0.);}
