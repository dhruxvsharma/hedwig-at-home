#define STEPS 220
#define STEP .7
#define EPS .001
#define TH .1

float forge(vec3 p){return .012*(vn(p*7.)-.5)+.006*(vn(p*19.)-.5);}
M ironM(vec3 p){
 float g=fbm(p*4.+3.),f=fbm(p*16.),q=vn(p*42.);
 float rust=smoothstep(.56,.76,g*.72+f*.34);
 vec3 c=mix(vec3(.27,.235,.205),vec3(.135,.112,.10),smoothstep(.35,.7,f));
 c=mix(c,mix(vec3(.17,.066,.022),vec3(.28,.115,.04),q),rust*.85);
 return M(c,mix(.42,.86,rust)+.10*q,mix(1.,.15,rust),0.,0.,.03);
}

// part of a ring, in the plane: middle, radius, and which way it's open
float arc(vec3 p,vec2 c,float R,float a0,float a1,float r){vec2 q=p.xy-c;float m=.5*(a0+a1),h=.5*(a1-a0);float a=atan(q.y,q.x)-m;a=mod(a+PI,2.*PI)-PI;
 if(abs(a)<h)return length(vec2(length(q)-R,p.z))-r;
 float e=m+sign(a)*h;return length(vec3(q-R*vec2(cos(e),sin(e)),p.z))-r;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float curl(vec3 p,vec2 at,float R,float dir,float r){ // half turns, each on the end of the last
 vec2 c=at+vec2(0,-dir*R);float d=1e3;float s=1.;
 for(int i=0;i<4;i++){d=min(d,s>0.?arc(p,c,R,-PI*.5,PI*.5,r):arc(p,c,R,PI*.5,PI*1.5,r));float N=R*.70;c.y+=(s*dir>0.?-1.:1.)*(R-N);R=N;s=-s;r*=.93;}
 return min(d,length(vec3(p.xy-c,p.z))-r*1.45);}
vec2 map(vec3 p){
 vec3 q=p;float tw=clamp((p.x+1.86)/1.12,0.,1.);
 q.yz=rot(tw*PI*5.)*q.yz;
 float d=box(q-vec3(-1.32,0,0),vec3(1.32,.058,.058),.016);
 // beaten thin, and turned over at the end
 d=smin(d,arc(p,vec2(-2.62,.155),.155,PI*.5,PI*1.5,.050),.02);
 d=smin(d,arc(p,vec2(-2.62,.205),.105,-PI*.5,PI*.5,.044),.01);
 d=smin(d,arc(p,vec2(-2.62,.165),.065,PI*.5,PI*1.5,.040),.01);
 d=smin(d,length(p-vec3(-2.60,.125,0))-.052,.02);
 // the stay
 d=smin(d,arc(p,vec2(-1.75,2.24),2.19,-PI*.5,-.722,.044),.03);
 d=min(d,length(p-vec3(-1.77,.062,0))-.062);
 // the bit that's only there to look nice
 float c=arc(p,vec2(-.38,.265),.17,-PI*.95,PI*.6,.034);
 c=min(c,arc(p,vec2(-.405,.31),.118,PI*.6,PI*1.62,.031));
 c=min(c,arc(p,vec2(-.39,.268),.075,-PI*.38,PI*.6,.029));
 c=min(c,length(p-vec3(-.40,.30,0))-.046);
 d=smin(d,c,.02);
 d=smin(d,length((p-vec3(-.545,.10,0))*vec3(1,1.,.8))-.062,.03);
 // collars, each with an eye under it
 for(int i=0;i<2;i++){vec3 s=p-vec3(i==0?-1.95:-.65,0,0);
  d=min(d,box(s,vec3(.050,.088,.088),.02)); d=min(d,torz(s-vec3(0,-.150,0),.062,.023));}
 // and the plate it's bolted to
 float y=p.y-.30;float wd=.098*(1.-.55*smoothstep(.50,.72,abs(y)))+.03*smoothstep(.60,.66,abs(y))*smoothstep(.76,.66,abs(y));
 float pl=box(p-vec3(0,.30,-.03),vec3(max(wd,.01),.74,.045),.02)*.8;
 d=smin(d,pl,.03);
 d-=forge(p);
 for(int i=0;i<2;i++){vec3 b=p-vec3(0,i==0?.66:-.20,.035);float a=atan(b.y,b.x);float hx=length(b.xy)*cos(mod(a+PI/6.,PI/3.)-PI/6.)-.050;d=min(d,max(hx,abs(b.z)-.03)-.008);}
 return vec2(d,1.);
}
M mat(float id,vec3 p,vec3 nn){return ironM(p);}
