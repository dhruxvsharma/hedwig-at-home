#define STEPS 90
#define STEP .9
#define EPS .0012
#define TH .1
vec2 map(vec3 p){float d=length(p-vec3(0,-.02,0))-.17;d=smin(d,cap(p,vec3(0,0,0),vec3(0,.95,0),.035),.05);d=smin(d,length(p-vec3(0,-.2,0))-.05,.05);return vec2(d,1.);}
M mat(float id,vec3 p,vec3 nn){return M(mix(vec3(.80,.50,.20),vec3(.2,.1,.04),smoothstep(.4,.7,fbm(p*6.))*.7),.34,1.,0.,0.,.02);}
