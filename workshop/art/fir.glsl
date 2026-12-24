float fir(vec3 p,float h,float w,float sd){ // tiers of it, drooping
 if(length(p.xz)>w+.5)return length(p.xz)-w-.2;
 float a=atan(p.z,p.x);float d=1e3;
 for(int i=0;i<5;i++){float k=float(i)/5.;vec3 q=p-vec3(0,h*(.10+k*.78),0);float R=w*(1.-k*.80);float hh=h*.30*(1.-k*.35);
  float r=length(q.xz)+.05*R*sin(a*9.+k*17.+sd)+.035*R*sin(a*23.+k*5.);float t=clamp(q.y/hh,0.,1.);
  float c=max(r-R*pow(1.-t,.85),max(-q.y-.10*R*ss(.4*R,R,r),q.y-hh))*.6;d=min(d,c);}
 d-=.045*(vn(p*26.+sd)-.5)+.03*(vn(p*vec3(60,40,60))-.5);
 return min(d*.7,max(length(p.xz)-.05*h*.6,abs(p.y)-h*.16));}
