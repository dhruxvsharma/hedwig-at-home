#version 300 es
precision highp float;uniform sampler2D prev;uniform float n,expo;out vec4 O;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 c=texelFetch(prev,ivec2(gl_FragCoord.xy),0)/n;vec3 q=c.a>0.?c.rgb/c.a:vec3(0);q=aces(q*expo);q=pow(q,vec3(1./2.2));q=mix(vec3(dot(q,vec3(.3,.6,.1))),q,1.08);O=vec4(clamp(q,0.,1.),c.a);}
