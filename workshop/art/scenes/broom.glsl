#define STEPS 170
#define STEP .55
#define EPS .0014
#define TH .06
// along x: handle to the left, tail to the right. It's been polished by somebody's hands for years.
float ay(float x){float t=(x+2.05)/2.67;return .34*pow(1.-t,2.2)-.13*sin(t*PI)*1.1+.02*sin(x*5.3);}
vec2 map(vec3 p){
 float ax=clamp(p.x,-2.02,.62);
 float sl=(ay(ax+.02)-ay(ax-.02))/.04;
 vec3 q=vec3(p.x-ax,(p.y-ay(ax))/sqrt(1.+sl*sl),p.z);
 float hr=.050+.022*smoothstep(-.2,.6,ax)+.024*smoothstep(-1.55,-2.02,ax)+.012*exp(-pow((ax+.95)/.07,2.))+.009*exp(-pow((ax+.12)/.05,2.));
 vec2 res=vec2(length(q)-hr,1.);
 vec3 b=p-vec3(.55,ay(.62),0.);
 b.y-=.16*b.x*b.x-.02*b.x;
 float x=b.x,u=clamp(x/1.55,0.,1.);
 float a=atan(b.y,b.z),r=length(b.yz);
 float R=.080+.265*pow(sin(min(u*2.25,1.72)),1.25)*(1.-.80*smoothstep(.40,1.05,u));
 float N=26.;float tw=a+.9*u+.12*sin(u*6.+a*2.);
 float c=floor(tw/(2.*PI)*N);float f=fract(tw/(2.*PI)*N)-.5;
 float hh=h1(c+3.);
 float ln=1.16+.42*hh;
 float ridge=.034*(1.-4.*f*f)*smoothstep(.0,.2,u)+.045*(hh-.5)*smoothstep(.25,.9,u);
 float N2=78.;float f2=fract(tw/(2.*PI)*N2+hh)-.5;ridge+=.009*(1.-4.*f2*f2);
 float tip=.03*smoothstep(ln-.35,ln,x)*2.;
 float td=max(r-R-ridge+tip,max(x-ln,-x));
 res=U(res,vec2(td*.75,2.+hh));
 // three turns of brass wire, twice, and a cap
 float bd=1e3;
 for(int i=0;i<3;i++){float k=float(i);bd=min(bd,length(vec2(length(b.yz)-.112-.006*k,x-.035-.036*k))-.019);bd=min(bd,length(vec2(length(b.yz)-.262-.012*k,x-.30-.034*k))-.018);}
 bd=min(bd,max(abs(length(b.yz)-.088)-.02,abs(x+.075)-.055)-.012);
 res=U(res,vec2(bd,4.));
 vec3 g=p-vec3(.30,ay(.30),0.);g.z=abs(g.z);
 float ft=min(cap(g,vec3(0,0,.05),vec3(.06,-.16,.14),.017),cap(g,vec3(.06,-.16,.14),vec3(.27,-.15,.15),.020));
 res=U(res,vec2(ft,4.));
 return res;
}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5){float g=fbm(vec3(p.x*2.2,p.yz*24.));float k=smoothstep(.40,.62,vn(vec3(p.x*1.6,p.yz*30.)));vec3 c=mix(vec3(.30,.085,.026),vec3(.085,.020,.008),k*.85)*(.7+.7*g);
  // initials, or a scratch
  return M(c,.24+.12*g,0.,0.,0.,.008);}
 if(id<3.5){float hh=id-2.;float x=p.x-.55;float s=fbm(vec3(p.x*3.,p.yz*40.));vec3 c=mix(vec3(.20,.075,.020),vec3(.55,.28,.09),hh);c=mix(c,vec3(.78,.46,.17),smoothstep(.7,1.5,x)*.45);c*=.5+.9*s;return M(c,.55,0.,.12,.10,.02);}
 float g=fbm(p*9.);return M(mix(vec3(.95,.62,.23),vec3(.35,.17,.05),smoothstep(.45,.7,g)*.6),.22+.2*g,1.,0.,0.,.012);
}
