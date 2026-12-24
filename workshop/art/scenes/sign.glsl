#define STEPS 150
#define STEP .75
#define EPS .001
#define TH .1
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ink(vec2 p){return texture(art,vec2(p.x/2.16+.5,p.y/1.72+.5)).r;}

float forge(vec3 p){return .012*(vn(p*7.)-.5)+.006*(vn(p*19.)-.5);}
M ironM(vec3 p){
 float g=fbm(p*4.+3.),f=fbm(p*16.),q=vn(p*42.);
 float rust=smoothstep(.56,.76,g*.72+f*.34);
 vec3 c=mix(vec3(.27,.235,.205),vec3(.135,.112,.10),smoothstep(.35,.7,f));
 c=mix(c,mix(vec3(.17,.066,.022),vec3(.28,.115,.04),q),rust*.85);
 return M(c,mix(.42,.86,rust)+.10*q,mix(1.,.15,rust),0.,0.,.03);
}

vec2 map(vec3 p){
 float e=rr(p.xy,vec2(1.03,.81),.15);
 vec2 u=clamp(abs(p.xy)/vec2(1.03,.81),0.,1.);u*=u;u*=u;float dome=.06*(1.-u.x)*(1.-u.y);
 float z=p.z-dome*step(0.,p.z);
 float pl=max(e,abs(z)-.045)-.012;
 if(p.z>0.&&pl<.05)pl-=.016*smoothstep(.15,.85,ink(p.xy));
 // the moulding it sits in
 float rim=length(vec2(e+.004,p.z))-.052; rim=smin(rim,length(vec2(e+.075,p.z-.05))-.016,.02);
 rim-=forge(p)*.5;
 vec2 o=vec2(pl*.8,1.);
 o=U(o,vec2(rim,2.));
 vec3 s=vec3(abs(p.x)-.65,p.y-.955,p.z);
 float eye=torz(s-vec3(0,.02,0),.066,.024);
 eye=smin(eye,ell(s-vec3(0,-.10,0),vec3(.075,.045,.075)),.03);
 vec3 bp=vec3(abs(p.x)-.90,abs(p.y)-.68,p.z-.085);
 float bolt=ell(bp,vec3(.040,.040,.028));
 o=U(o,vec2(min(eye,bolt),3.));
 return o;
}
M mat(float id,vec3 p,vec3 nn){
 if(id>1.5)return ironM(p+id*3.);
 float e=rr(p.xy,vec2(1.03,.81),.15);
 float k=p.z>0.?smoothstep(.35,.6,ink(p.xy)):0.;
 float g=fbm(p*vec3(2.2,2.2,1.)),f=fbm(p*9.);
 vec3 red=mix(vec3(.255,.013,.017),vec3(.135,.006,.011),smoothstep(.3,.7,g));
 vec3 c=mix(red,vec3(.80,.69,.48)*mix(.82,1.,g),k);
 // forty winters: grime in the corners, and where it's had a knock
 c*=mix(.5,1.,smoothstep(.0,-.22,e+.05*f));
 float wet=fbm(vec3(p.x*9.,p.y*1.1,4.));c*=1.-.25*smoothstep(.5,.75,wet);
 float w=fbm(p*vec3(5.,5.,1.)+11.)+.20*smoothstep(-.16,-.02,e)-.09*step(e,-.13);
 float chip=smoothstep(.735,.75,w+.05*(f-.5)),halo=smoothstep(.69,.745,w+.05*(f-.5));
 c=mix(c,vec3(.34,.13,.035),halo*.8);
 M m=M(c,mix(.17+.12*f,.6,halo),0.,0.,0.,.006);
 if(chip>.5){m=ironM(p);m.a*=.45;m.r=.7;}
 return m;
}
