#define STEPS 150
#define STEP .6
#define EPS .0014
#define TH .06
float lobe(vec3 p,float s){
 p.x*=s;p.xy=rot(-.16)*p.xy;
 float x=clamp(p.x/.80,0.,1.);
 float h=.075+.26*pow(sin(min(x*1.75,1.57)),1.4)*(1.-.30*smoothstep(.72,1.,x));
 float zc=.10*sin(x*2.6);
 vec3 q=p-vec3(0,0,zc);
 float pl=0.;float v=q.y/h; pl=.026*sin(v*7.5+s)*(1.-x)*smoothstep(0.,.12,x)+.012*sin(v*15.+1.)*(1.-x*.8);
 float th=.045+.12*sin(min(x*2.1,PI))*sqrt(max(0.,1.-v*v));
 vec2 e=vec2(max(abs(q.y)-h,0.),max(abs(q.z)-th-pl,0.));
 float d=length(e)+min(max(abs(q.y)-h,abs(q.z)-th-pl),0.);
 d=smax(d,-(p.x-.0),.02);d=smax(d,p.x-.80+.10*v*v,.10);
 // the loop's open at the end
 float hole=ell(q-vec3(.80,0,.0),vec3(.15,h*.62,.06));
 d=smax(d,-hole,.03);
 return d-.012;
}
float tail(vec3 p,float s){
 p.x*=s; vec3 q=p; float t=clamp(-q.y/1.02,0.,1.);
 float cx=.10+.36*t-.10*sin(t*3.1)*.6; float w=.065+.115*smoothstep(0.,.5,t);
 float z=.045*sin(t*7.+s)+.03*sin((q.x-cx)*20.)*(1.-t);
 float end=1.0-.17*abs((q.x-cx)/w)*-1.-.17;
 float d=max(max(abs(q.x-cx)-w,abs(q.z-z)-.016),max(q.y,-q.y-end));
 return d-.012;
}
vec2 map(vec3 p){
 float d=min(lobe(p,1.),lobe(p,-1.));
 float t=min(tail(p+vec3(0,0,.05),1.),tail(p+vec3(0,0,.05),-1.));
 float k=ell(p-vec3(0,0,.09),vec3(.135,.15,.125));k-=.012*sin(p.x*48.)*smoothstep(-.1,.1,p.z);
 d=min(d,min(t,k));
 return vec2(d,1.);
}
M mat(float id,vec3 p,vec3 nn){
 float f=fbm(p*30.);
 return M(vec3(.30,.007,.014)*(.8+.4*f),1.,0.,.9,0.,.10);
}
