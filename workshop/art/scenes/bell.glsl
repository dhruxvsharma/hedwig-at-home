#define STEPS 150
#define STEP .8
#define EPS .0012
#define TH .1
float starr(vec2 p,float r){float a=atan(p.x,p.y),s=2.*PI/5.;a=mod(a+s*.5,s)-s*.5;p=length(p)*vec2(cos(a),abs(sin(a)));p-=vec2(r,0.);vec2 e=vec2(-r*.62,r*.45);return dot(p,normalize(vec2(e.y,-e.x)))*1.;}
float Rr(float y){return .47+.075*(1.-y)*(1.-y)+.185*exp(-y*7.5);}
vec2 map(vec3 p){
 float r=length(p.xz),y=p.y,a=atan(p.x,p.z);
 float body=(r-Rr(max(y,0.)))*.78;
 float dome=ell(p-vec3(0,.80,0),vec3(.476,.47,.476));
 float o=y>.80?dome:body; o=max(o,-y);
 // frieze: raised stars and little beads
 float n=9.;float sa=mod(a,2.*PI/n)-PI/n;vec2 q=vec2(sa*Rr(.52),y-.53);
 float st=starr(q,.082);
 o-=.022*smoothstep(.012,-.014,st);
 float n2=44.;float sb=mod(a,2.*PI/n2)-PI/n2;
 o-=.014*smoothstep(.026,.0,length(vec2(sb*Rr(.3),y-.335)));
 float inn=y>.80?ell(p-vec3(0,.80,0),vec3(.42,.41,.42)):(r-Rr(max(y,0.))+.055)*.78;
 float d=smax(o,-inn,.02);
 d=smin(d,tor(p-vec3(0,.02,0),.735,.040),.03);
 d=smin(d,tor(p-vec3(0,.115,0),.632,.014),.012);
 d=smin(d,tor(p-vec3(0,.27,0),.544,.016),.012);
 d=smin(d,tor(p-vec3(0,.405,0),.508,.012),.012);
 d=smin(d,tor(p-vec3(0,.685,0),.483,.018),.014);
 d=smin(d,tor(p-vec3(0,.735,0),.478,.010),.01);
 d=smin(d,ell(p-vec3(0,1.26,0),vec3(.17,.05,.17)),.05);
 d=smin(d,torz(p-vec3(0,1.40,0),.105,.036),.03);
 return vec2(d,1.);
}
M mat(float id,vec3 p,vec3 nn){
 float a=atan(p.x,p.z),r=length(p.xz),y=p.y;
 float g=fbm(p*5.),f=fbm(p*17.);
 bool in_=y<1.1&&r<Rr(max(y,0.))-.03&&y>.0;
 float deep=0.;
 for(float k=0.;k<5.;k++){float c=k<1.?.075:k<2.?.245:k<3.?.30:k<4.?.43:.66;deep=max(deep,exp(-pow((y-c)/.016,2.)));}
 float n=9.;float sa=mod(a,2.*PI/n)-PI/n;float st=starr(vec2(sa*Rr(.52),y-.53),.082);
 deep=max(deep,smoothstep(.034,.012,st)*smoothstep(.0,.012,st));
 float tar=clamp(smoothstep(.46,.66,g)*.55+deep*.95+smoothstep(.25,.0,y)*.12,0.,1.);
 vec3 c=mix(vec3(.93,.62,.24),vec3(.24,.115,.035),tar);
 if(in_)c*=.42;
 float scr=vn(vec3(a*3.,y*120.,2.));
 return M(c,.27+.30*tar+.10*f+.05*scr,1.,0.,0.,.012);
}
