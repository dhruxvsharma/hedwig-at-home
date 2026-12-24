#define STEPS 150
#define STEP .55
#define EPS .0014
#define TH .1
// down the leg, round the heel, along the foot. s is how far, in stitches.
vec3 bz(vec2 p){ // returns arc param, signed side, dist to the middle line
 vec2 A=vec2(-.18,.80),B=vec2(-.16,-.16),Cc=vec2(-.13,-.60),D=vec2(.34,-.68),E=vec2(.56,-.74);
 float best=1e3,sb=0.,sd=0.;float run=0.;vec2 prevp=A;
 for(int i=1;i<=14;i++){float t=float(i)/14.;vec2 c;if(t<.5){float k=t*2.;c=mix(A,B,k);}else{float k=(t-.5)*2.;c=mix(mix(B,Cc,k),mix(Cc,E,k),k);}
  vec2 d=c-prevp;float L=length(d);vec2 q=p-prevp;float h=clamp(dot(q,d)/dot(d,d),0.,1.);
  float dd=length(q-d*h);if(dd<best){best=dd;sb=run+L*h;sd=sign(d.x*q.y-d.y*q.x);}
  run+=L;prevp=c;}
 return vec3(sb,sd*best,best);}
float knit(float a,float s,float cols,float rows,out vec2 cell){ // a in 0..1 round it, s along it
 float u=a*cols,v=s*rows;float cu=floor(u);float fu=fract(u);
 float m=abs(fu-.5)*2.;                    // 0 in the valley of the V, 1 at the sides
 float vv=v-m*.62;float cv=floor(vv);float fv=fract(vv);cell=vec2(cu,cv);
 float across=1.-pow(abs(fv-.5)*2.,2.2);
 float arm=1.-pow(abs(m-.52)/.56,2.4);
 return max(across,0.)*max(arm,0.);}
float gR,gS,gA;
vec2 map(vec3 p){
 vec3 b=bz(p.xy);float s=b.x;
 float heel=exp(-pow((s-1.18)/.20,2.));
 float R=.285+.035*smoothstep(.3,0.,s)+.075*heel-.03*smoothstep(1.45,2.,s)+.012*sin(s*9.);
 float side=b.y;
 float zr=.74+.1*heel;
 float rr=length(vec2(b.z,p.z/zr));
 float a=atan(p.z/zr,side)/(2.*PI)+.5;
 vec2 cell;float kn=knit(a,s,22.,13.5,cell);
 float d=(rr-R-.030*kn)*.8;
 // some give in it
 d+=.012*sin(p.y*7.+p.x*4.)*smoothstep(-.2,.3,p.z);
 // the mouth of it
 vec3 m=p-vec3(-.18,.80,0);
 d=smax(d,m.y-.02,.03);
 vec2 res=vec2(d,1.);
 // cuff: ribbed, turned over
 float cr=length(vec2(m.x,m.z/.78));float ca=atan(m.z/.78,m.x);
 float rib=.026*pow(abs(cos(ca*13.)),.7);
 float cy_=m.y+.05;
 vec2 w=vec2(abs(cr-.325)-.045-rib,abs(cy_)-.165);
 float cu=length(max(w+.04,0.))+min(max(w.x+.04,w.y+.04),0.)-.04;
 cu+=.006*sin(m.y*62.);
 res=U(res,vec2(cu*.8,2.));
 // the loop it hangs by
 vec3 l=p-vec3(-.42,1.03,0);l.xy=rot(.18)*l.xy;float lo=length(vec2(length(l.xy/vec2(.62,1.))-.17,l.z))-.030;lo+=.008*sin(atan(l.x,l.y)*22.+l.z*60.);
 res=U(res,vec2(lo*.6,3.));
 return res;
}
M mat(float id,vec3 p,vec3 nn){
 float fz=fbm(p*38.);
 vec3 RED=vec3(.27,.014,.018),GOLD=vec3(.56,.235,.028),CREAM=vec3(.74,.62,.45),GRN=vec3(.022,.095,.055);
 if(id>1.5)return M((id<2.5?CREAM:RED)*(.72+.5*fz)*(id<2.5?mix(.45,1.,smoothstep(.0,.5,pow(abs(cos(atan((p.z)/.78,p.x+.18)*13.)),.7))):1.),.9,0.,.7,.10,.10);
 vec3 b=bz(p.xy);float heel=exp(-pow((b.x-1.18)/.20,2.));float zr=.74+.1*heel;float a=atan(p.z/zr,b.y)/(2.*PI)+.5;vec2 cell;float kn=knit(a,b.x,22.,13.5,cell);
 float row=cell.y,col=cell.x;vec3 c=RED;
 // a band of Fair Isle, in green and cream; you can count the stitches
 if(row>=4.&&row<=10.){float k=row-7.;float z=abs(mod(col,4.)-2.);c=CREAM;if(abs(k)==3.)c=GRN;else if(abs(abs(k)-z)<.5)c=RED;else if(k==0.&&z==2.)c=GRN;}
 if(row==12.||row==14.)c=GOLD;
 float hs=length(p.xy-vec2(-.36,-.50));
 if(hs<.27)c=GOLD;
 if(b.x>1.74)c=GOLD;
 if(row==23.&&b.x<1.74)c=CREAM;
 c*=(.42+.72*kn)*(.75+.5*fz);
 return M(c,.92,0.,.8,.08,.12);
}
