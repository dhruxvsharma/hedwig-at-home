#ifndef NEAR
#define NEAR 4.
#endif
#ifndef FAR
#define FAR 14.
#endif
vec3 nrm(vec3 p){const vec2 e=vec2(1,-1)*EPS;return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float spot(vec3 d,vec3 c,float a,float b){return smoothstep(a,b,dot(d,normalize(c)));}
vec3 env(vec3 d){
 d.xz=rot(-yaw)*d.xz;d.yz=rot(-pitch)*d.yz;
 vec3 c=mix(vec3(.030,.018,.014),vec3(.085,.075,.09),smoothstep(-.6,1.,d.y));
 c+=vec3(1.,.90,.76)*6.2*spot(d,vec3(-.62,.72,.62),.86,.95);
 c+=vec3(1.,.93,.84)*.20*spot(d,vec3(-.1,.15,1.),.3,.95);
 c+=vec3(1.,.55,.22)*3.6*spot(d,vec3(.95,-.05,.22),.80,.95);
 c+=vec3(.55,.68,1.)*2.6*spot(d,vec3(-.85,.05,-.5),.84,.95);
 c+=vec3(1.,.62,.30)*.55*spot(d,vec3(.1,-1.,.35),.55,.95);
 for(int i=-2;i<=2;i++){float x=float(i);c+=vec3(1.,.72,.38)*26.*spot(d,vec3(x*.62+.2,.72-.05*x*x,.75),.9965,.9985);}
#ifdef ENVK
 c*=ENVK;
#endif
 return c;}
vec3 cosd(vec3 nn){float a=rnd()*2.*PI,z=rnd()*2.-1.,r=sqrt(max(0.,1.-z*z));return normalize(nn+vec3(r*cos(a),r*sin(a),z)*.999);}
bool march(vec3 o,vec3 d,out float t,out float id,float far){t=0.;for(int i=ZERO;i<STEPS;i++){vec2 q=map(o+d*t);if(q.x<EPS*.6){id=q.y;return true;}t+=q.x*STEP;if(t>far)break;}return false;}
vec3 ggx(vec3 nn,float a){float u=rnd(),v=rnd();float ph=2.*PI*u,c=sqrt((1.-v)/(1.+(a*a-1.)*v)),s=sqrt(max(0.,1.-c*c));vec3 t=normalize(cross(nn,abs(nn.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(nn,t);return normalize(t*s*cos(ph)+b*s*sin(ph)+nn*c);}
vec4 trace(vec3 o,vec3 d){
 vec3 T=vec3(1),L=vec3(0);float al=0.;
 for(int b=ZERO;b<4;b++){
  float t,id;
  if(!march(o,d,t,id,b==0?FAR:6.)){if(b>0)L+=T*env(d);
#ifdef SKY
   else{L+=sky(d);al=1.;}
#endif
   break;}
  if(b==0)al=1.;
  vec3 p=o+d*t,nn=nrm(p);
  if(dot(nn,d)>0.)nn=-nn;
  M m=mat(id,p,nn);
#ifdef GLOWS
  {vec3 e=glows(id,p);if(e.x+e.y+e.z>0.){L+=T*(b>0?min(e,vec3(GLOWCAP)):e);break;}}
#endif
  if(m.bump>0.){float k=m.bump;vec3 q=p*24.;vec3 g=vec3(vn(q+vec3(.2,0,0))-vn(q-vec3(.2,0,0)),vn(q+vec3(0,.2,0))-vn(q-vec3(0,.2,0)),vn(q+vec3(0,0,.2))-vn(q-vec3(0,0,.2)));nn=normalize(nn-k*(g-nn*dot(g,nn)));}
  float nv=clamp(-dot(nn,d),0.,1.);
  vec3 f0=mix(vec3(.04),m.a,m.m);
  vec3 F=f0+(max(vec3(1.-m.r),f0)-f0)*pow(1.-nv,5.);
  float ps=clamp(m.m>.5?1.:max(F.x,max(F.y,F.z))*1.6+.06,.08,1.);
  o=p+nn*EPS*3.;
#ifdef LAMPS
  {int k=int(rnd()*float(LAMPS));vec3 lc;vec4 lp=lamp(k,lc);float a=rnd()*2.*PI,z=rnd()*2.-1.,rz=sqrt(max(0.,1.-z*z));vec3 q=lp.xyz+lp.w*vec3(rz*cos(a),rz*sin(a),z)-o;float ld=length(q);q/=ld;float c=dot(q,nn);
   if(c>0.&&lc.x>0.){float st,si;if(!march(o,q,st,si,ld-lp.w*1.5)){vec3 hv=normalize(q-d);float a2=pow(max(m.r,.12),4.),dn=dot(nn,hv);dn=dn*dn*(a2-1.)+1.;vec3 sp=F*a2/(PI*dn*dn)*.25/max(.15,nv);
    L+=T*lc*float(LAMPS)*c/(ld*ld+.02)*(m.a*(1.-m.m)/PI+min(sp,vec3(3.)));}}}
#endif
  if(rnd()<ps){vec3 h=ggx(nn,m.r*m.r);vec3 r=reflect(d,h);if(dot(r,nn)<=0.)r=reflect(d,nn);T*=F/ps;d=r;}
  else{
   T*=m.a*(1.-m.m)*(1.-F)/(1.-ps);
   T+=m.sh*m.a*pow(1.-nv,2.5);
   if(m.tr>0.&&rnd()<m.tr){o=p-nn*.0;vec3 q=cosd(-nn);float w=-1.;o=p-nn*TH;d=q;T*=1.15*mix(vec3(1),m.a*1.7,.5);
     // comes out of the far side, or as near as makes no difference
     vec3 c=env(d);L+=T*min(c,vec3(9.))*.8;break;}
   d=cosd(nn);}
  if(b>1){float k=max(T.x,max(T.y,T.z));if(rnd()>k)break;T/=max(k,.05);}
 }
 return vec4(min(L,vec3(12.)),al);}
#ifdef OWN
vec4 own(vec2 uv);
#endif
void main(){
 S=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(seed)*26699u|1u;for(int i=0;i<4;i++)rnd();
 vec4 sum=vec4(0);
 for(int i=ZERO;i<SPP;i++){
  vec2 uv=(gl_FragCoord.xy-.5+vec2(rnd(),rnd())-.5*res)/res.y*2.*view;uv+=vec2(cx,cy);
#ifdef OWN
  sum+=own(uv);continue;
#endif
  vec3 o=vec3(uv*.0+vec2(0,0),12.),tgt=vec3(uv,0.);o.xy=uv*.12;
#ifdef LENS
  {float a=rnd()*2.*PI,q=sqrt(rnd())*LENS;o.xy+=q*vec2(cos(a),sin(a));float f=FOCUS;tgt=vec3(uv*(12.-f)/12.+uv*.12*f/12.,f);}
#endif
#ifdef SHUTTER
  now=state+(rnd()-.5)*SHUTTER;
#endif
vec3 d=normalize(tgt-o);
  o.yz=rot(pitch)*o.yz;d.yz=rot(pitch)*d.yz;
  o.xz=rot(yaw)*o.xz;d.xz=rot(yaw)*d.xz;
  o+=d*(12.-NEAR);
  vec4 c=trace(o,d);
  sum+=vec4(c.rgb*c.a,c.a);
 }
 O=texelFetch(prev,ivec2(gl_FragCoord.xy),0)+sum;
}
