#ifdef SHUTTER
float now;
#endif
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float R,float h,float r){vec2 q=vec2(length(p.xz)-R,abs(p.y)-h)+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cylz(vec3 p,float R,float h,float r){return cyl(p.xzy,R,h,r);}
float cone(vec3 p,float r0,float r1,float h){float k=clamp(p.y/h,0.,1.);return (max(length(p.xz)-mix(r0,r1,k),max(-p.y,p.y-h)))*.85;}
vec2 view2(vec3 d){d.xz=rot(-yaw)*d.xz;d.yz=rot(-pitch)*d.yz;return d.xy/-d.z*13.6;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec3 at(vec3 p,vec3 o,float a){p-=o;p.xy=rot(-a)*p.xy;return p;}
M snowM(vec3 p){float f=fbm(p*9.);return M(vec3(.82,.85,.92)*(.9+.14*f),.75,0.,.05,0.,.05);}
M woodM(vec3 p,vec3 c){float g=vn(p*vec3(1.6,22.,22.)),f=vn(p*vec3(5.,60.,60.));return M(c*(.55+.6*g+.25*f),.5+.2*f,0.,0.,0.,.05);}
