#define STEPS 150
#define STEP .7
#define EPS .0014
#define TH .1
#define FAR 18.
#define ENVK .30
#define SKY
#define LAMPS 2
#define LENS .16
#define FOCUS .15
#define SHUTTER .03
#define GLOWS
#define GLOWCAP 4.
//SET
float tilt(){return ss(.06,.27,now)*(1.-ss(.70,.90,now));}
float fill(){return ss(.24,.74,now);}
const vec2 TL=vec2(.90,.36),TT=vec2(.49,.16);
vec3 potp(vec3 p){float k=tilt(),a=-.72*k;vec2 rest=vec2(-.60,-.36),up=TT-rot(-.72)*TL;vec2 P=mix(rest,up,k)+vec2(0,.10*sin(k*PI));p.xy-=P;p.xy=rot(-a)*p.xy;return p;}
float stitch(float a,float s,out vec2 cell){float u=a,v=s;float cu=floor(u),fu=fract(u),m=abs(fu-.5)*2.;float vv=v-m*.62;cell=vec2(cu,floor(vv));float ac=1.-pow(abs(fract(vv)-.5)*2.,2.2),ar=1.-pow(abs(m-.52)/.56,2.4);return max(ac,0.)*max(ar,0.);}
float cupR(float y){float h=clamp((y+.75)/.40,0.,1.);return .15+.20*pow(h,.55);}
vec2 map(vec3 p){
 float gz=abs(fract(p.z*1.9)-.5)/1.9;
 vec2 o=vec2(p.y+.80+.012*ss(.02,.0,.263-gz)+.006*vn(p*vec3(2.,1.,18.)),1.);
 o=U(o,vec2(p.z+2.6,2.));
 {vec3 q=p-vec3(0,.62+.10*cos(p.x*2.1),-2.2);q.x-=.48*clamp(round(q.x/.48),-6.,6.);o=U(o,vec2(length(q)-.045,3.));}
 vec3 q=potp(p);float b=length(q)-1.25;
 if(b<.1){
  vec3 e=vec3(.50,.45,.50);float r=ell(q,e);vec2 cell;
  float a=atan(q.z,q.x)/(2.*PI)+.5;float up=ss(-.36,-.30,q.y);
  float kn=stitch(a*38.,q.y*12.5,cell);
  float co=(r-.028*kn*up-.03*up)*.7;
  o=U(o,vec2(co,q.y<-.31?5.:4.));
  float sp=cap2(q,vec3(.40,-.10,0),vec3(.66,.06,0),.105,.075);sp=smin(sp,cap2(q,vec3(.66,.06,0),vec3(.86,.35,0),.072,.050),.05);
  sp=smax(sp,-(length(q-vec3(.905,.40,0))-.050),.02);o=U(o,vec2(sp*.9,5.));
  vec3 h=q-vec3(-.56,.02,0);float hd=length(vec2(length(h.xy/vec2(.95,1.05))-.235,h.z))-.045;o=U(o,vec2(hd*.9,5.));
  o=U(o,vec2(cyl(q-vec3(0,-.43,0),.24,.03,.02),5.));
  vec3 m=q-vec3(0,.55,0);float pm=length(m)-.135-.035*vn(m*34.);o=U(o,vec2(pm*.6,6.));}
 vec3 c=p-vec3(.62,0,.08);
 float rr=length(c.xz);
 {float sh=max(abs(rr-cupR(c.y))-.016,max(-c.y-.76,c.y+.34));float ro=length(vec2(rr-cupR(-.34),c.y+.34))-.019;float bt=cyl(c-vec3(0,-.752,0),.15,.022,.02);
  float d=min(min(sh*.75,ro),bt);vec3 h=c-vec3(.37,-.52,0);d=min(d,max(length(vec2(length(h.xy/vec2(.85,1.))-.115,h.z))-.024,-(rr-cupR(c.y)))*.8);o=U(o,vec2(d,7.));
  float sd=length(vec2(max(rr-.44,0.),c.y+.775-.05*ss(.18,.44,rr)))-.014;o=U(o,vec2(sd*.8,7.));
  float lv=-.70+.29*fill();o=U(o,vec2(max(abs(c.y-lv)-.006,rr-cupR(c.y)+.008)*.8,8.));
  if(now>.235&&now<.78){float y0=mix(TT.y,lv,ss(.72,.775,now)),y1=mix(TT.y,lv,ss(.235,.275,now));float u=clamp((TT.y-p.y)/(TT.y-lv),0.,1.);vec2 cc=vec2(TT.x+.01+.10*sqrt(u),0.);float s=length(vec2(p.x-cc.x,p.z-.08*u))-(.024-.007*u+.003*sin(p.y*40.-now*90.));s=max(s,max(p.y-y0,y1-p.y));o=U(o,vec2(s*.6,8.));}
 }
 // two biscuits, for the wait
 vec3 k=p-vec3(1.12,-.735,.52);o=U(o,vec2(cyl(k,.17,.022,.02)*.9,9.));k-=vec3(.05,.06,-.05);k.xy=rot(.12)*k.xy;o=U(o,vec2(cyl(k,.17,.022,.02)*.9,9.));
 return o;}
vec3 glows(float id,vec3 p){return id>2.5&&id<3.5?vec3(1.,.56,.20)*9.:vec3(0);}
vec4 lamp(int i,out vec3 c){if(i==0){c=vec3(1.,.70,.42)*13.;return vec4(-1.7,2.0,1.9,.35);}c=vec3(.42,.56,1.)*3.5;return vec4(2.3,1.2,-.9,.3);}
vec3 sky(vec3 d){return vec3(.01);}
M mat(float id,vec3 p,vec3 nn){
 if(id<1.5)return woodM(p,vec3(.30,.145,.065));
 if(id<2.5){float f=fbm(p*3.);return M(vec3(.040,.085,.070)*(.8+.4*f),.8,0.,0.,0.,0.);}
 vec3 q=potp(p);
 if(id<4.5){vec2 cell;float a=atan(q.z,q.x)/(2.*PI)+.5;float kn=stitch(a*38.,q.y*12.5,cell);vec3 c=vec3(.34,.018,.022);float r=cell.y;if(r==1.||r==-3.)c=vec3(.62,.29,.045);if(r==-1.){c=mod(cell.x,2.)<1.?vec3(.76,.64,.47):c;}
  c*=(.45+.75*kn)*(.8+.4*fbm(p*36.));return M(c,.92,0.,.8,0.,.1);}
 if(id<5.5)return M(vec3(.76,.66,.48),.14,0.,0.,0.,.004);
 if(id<6.5)return M(vec3(.74,.62,.45)*(.6+.6*vn(q*40.)),.95,0.,.9,0.,.2);
 if(id<7.5){float y=p.y;vec3 c=vec3(.80,.77,.68);if(y<-.385&&y>-.44)c=vec3(.035,.16,.12);return M(c,.10,0.,0.,0.,0.);}
 if(id<8.5)return M(vec3(.30,.085,.018),.05,0.,0.,0.,0.);
 return M(vec3(.50,.25,.09)*(.7+.5*fbm(p*20.)),.8,0.,0.,0.,.2);}
