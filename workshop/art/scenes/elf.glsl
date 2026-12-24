#define STEPS 130
#define STEP .75
#define EPS .0012
#define TH .1
vec2 map(vec3 p){
 vec2 res=vec2(1e3,0);
 vec3 s=vec3(abs(p.x),p.yz);
 if(state>3.5){ // just the fingers
  float d=1e3;for(int i=0;i<4;i++){float k=float(i);vec3 a=vec3(.24+k*.088,.02-.018*(k-1.5)*(k-1.5),.0);float h=cap2(s,a+vec3(0,.05,-.10),a+vec3(0,.06,.03),.044,.044);h=smin(h,cap2(s,a+vec3(0,.06,.03),a+vec3(.004*(k-1.),-.13,.07),.044,.036),.03);h=smin(h,length(s-a-vec3(0,.02,.075))-.040,.02);d=min(d,h);}
  return vec2(d,1.);}
 float h=ell(p-vec3(0,.06,0),vec3(.43,.40,.40));
 h=smin(h,ell(p-vec3(0,-.25,.08),vec3(.21,.19,.21)),.22);
 h=smin(h,ell(s-vec3(.20,-.10,.24),vec3(.15,.11,.12)),.10);
 h=smin(h,cap(s,vec3(.07,.355,.335),vec3(.27,.285,.29),.030),.06);
 // creases in the forehead: it's had a long life
 h-=.007*sin(p.y*70.-s.x*s.x*30.)*smoothstep(.30,.36,p.y)*smoothstep(.36,.1,s.x)*step(0.,p.z);
 h=smin(h,cap2(p,vec3(0,.02,.34),vec3(0,-.125,.80),.055,.046),.09);
 h=smin(h,cap(p,vec3(0,-.52,-.02),vec3(0,-.2,0),.13),.1);
 h=smax(h,-(length(vec2(length(vec2(p.x,p.y+.03))-.245,p.z-.36))-.022+step(-.16,p.y)*1.),.02);
 vec3 e=s-vec3(.36,.10,-.06);e.xy=rot(-.16)*e.xy;
 float u=clamp(e.x/.88,0.,1.);float w=.215*pow(sin(min(1.,u*1.02+.10)*PI),.72)*(1.-.35*u)+.008;
 float bend=.16*u*u-.05;float shell=max(abs(e.z-bend+.35*e.y*e.y)-.020,length(vec2(max(-e.x,0.)+max(e.x-.88,0.),max(abs(e.y+.02*u)-w,0.))));
 float rimm=length(vec2(abs(e.y+.02*u)-w,e.z-bend+.35*w*w-.02))-.026;rimm=max(rimm,max(-e.x+.02,e.x-.86));
 float ear=smin(shell-.012,rimm,.03);
 h=smin(h,ear,.07);
 res=U(res,vec2(h*.85,1.));
 vec3 ec=s-vec3(.195,.105,.255);
 float ey=length(ec)-.182;res=U(res,vec2(ey,2.));
 float lid=abs(length(ec)-.190)-.012;float open=state>2.5?-.4:(state>.5?.045:.055);
 lid=max(lid,-(ec.y-(state>2.5?-.11:.135)+1.6*ec.x*ec.x));float lo=max(abs(length(ec)-.190)-.012,ec.y+.128-1.2*ec.x*ec.x);
 res=U(res,vec2(min(lid,lo),1.));
 return res;}
M mat(float id,vec3 p,vec3 nn){
 float f=fbm(p*14.);vec3 s=vec3(abs(p.x),p.yz);
 if(id<1.5){vec3 c=vec3(.47,.27,.165)*(.78+.42*f);vec3 e=s-vec3(.36,.10,-.06);e.xy=rot(-.16)*e.xy;
  float inn=smoothstep(.10,.3,e.x)*smoothstep(.16,.02,abs(e.y))*step(0.,nn.z);c=mix(c,vec3(.50,.17,.12),inn*.65);
  c=mix(c,vec3(.52,.18,.12),smoothstep(.16,.02,length(p-vec3(0,-.12,.82)))*.5);
  c=mix(c,vec3(.50,.19,.12),smoothstep(.16,.04,length(s-vec3(.23,-.12,.33)))*.35);
  return M(c,.55,0.,.12,.10,.03);}
 vec3 c0=vec3(.195,.105,.255)*vec3(sign(p.x),1.,1.);vec3 d=normalize(p-c0);
 vec2 lk=state<.5?vec2(0.,.02):state<1.5?vec2(-.42,.10):state<2.5?vec2(.42,.10):vec2(0);
 vec3 g=normalize(vec3(lk,1.));float a=acos(clamp(dot(d,g),-1.,1.));
 vec3 c=vec3(.86,.80,.68);c=mix(vec3(.10,.30,.07),c,smoothstep(.66,.70,a));if(a<.68)c*=mix(1.6,.45,smoothstep(.3,.68,a))*(.7+.6*vn(vec3(atan(d.y-g.y,d.x-g.x)*7.,1.,2.)));c=mix(vec3(.004),c,smoothstep(.36,.39,a));
 return M(c,.07,0.,0.,0.,0.);}
