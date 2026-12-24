#define STEPS 120
#define STEP .8
#define EPS .001
#define TH .06

float forge(vec3 p){return .012*(vn(p*7.)-.5)+.006*(vn(p*19.)-.5);}
M ironM(vec3 p){
 float g=fbm(p*4.+3.),f=fbm(p*16.),q=vn(p*42.);
 float rust=smoothstep(.56,.76,g*.72+f*.34);
 vec3 c=mix(vec3(.27,.235,.205),vec3(.135,.112,.10),smoothstep(.35,.7,f));
 c=mix(c,mix(vec3(.17,.066,.022),vec3(.28,.115,.04),q),rust*.85);
 return M(c,mix(.42,.86,rust)+.10*q,mix(1.,.15,rust),0.,0.,.03);
}

vec2 map(vec3 p){vec3 q=p;q.y-=clamp(q.y,-.058,.058);return vec2(torz(q,.052,.0235)-forge(p*3.)*.4,1.);}
M mat(float id,vec3 p,vec3 nn){return ironM(p*2.+5.);}
