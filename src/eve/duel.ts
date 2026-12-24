import { hash, sat } from "./eve";
import { lamp, once, warm } from "./gl";
import { glow, mix, type Act, type Stage } from "./light";
import { hush, ping } from "./store";

/* The three you'd want in a corridor at night. A green one, a red one, and something to stand behind. */

const BOLT = `
uniform vec2 A,B,Q;uniform vec3 deep,hot;uniform float hit,wild,page,coil;
float out3(float x){x=1.-sat(x);return 1.-x*x*x;}
// How far off a crooked line you are. It's only crooked in the middle: it knows where it's come from and where it's going.
float line(vec2 p,vec2 a,vec2 b,float seed,float amp,float head,float tail,out float s){
  vec2 d=b-a;float L=length(d);d/=L;vec2 q=p-a;s=dot(q,d)/L;float n=dot(q,vec2(-d.y,d.x));
  float e=sin(3.1416*sat(s));float w=(fbm(vec2(s*L/90.+seed,t*2.6+seed))-.5)*2.+(fbm(vec2(s*L/26.+seed*3.,t*7.+seed))-.5)*.7;
  n-=w*amp*e;float end=max(max(-s,s-head),tail-s)*L;return length(vec2(n,max(0.,end)));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y)/Q*R;p.y=R.y-p.y;
  float go=sat(t/hit);go=go*go*(3.-2.*go);float after=max(0.,t-hit);float s;vec3 c=vec3(0);
  float live=S(0.,.05,t)*(1.-S(.28,.62,after));float flick=.82+.18*sin(t*71.)*sin(t*43.);
  float tail=S(.18,.6,after);
  float d=line(p,A,B,1.7,46.*wild,go,tail,s);
  float beam=live*flick;
  c+=hot*(2.4*exp(-d*d/7.)+.9*exp(-d/7.))*beam+deep*(1.1*exp(-d/22.)+.34*exp(-d/75.))*beam;
  c+=vec3(1)*exp(-d*d/3.)*2.*beam;
  for(int i=0;i<3;i++){float f=float(i);float e=line(p,A,B,9.+f*5.3,(78.+f*24.)*wild,go,tail,s);c+=mix(deep,hot,.6)*(.95*exp(-e*e/2.2)+.24*exp(-e/6.))*beam*(.55+.45*sin(t*(37.+f*9.)+f*2.))*(1.-coil);}
  // The red one's tidier. Two threads going round it, like a corkscrew.
  if(coil>0.){vec2 d2=normalize(B-A);vec2 q2=p-A;float al=dot(q2,d2),n2=dot(q2,vec2(-d2.y,d2.x)),L2=length(B-A);float in_=S(0.,30.,al)*S(go*L2+2.,go*L2-26.,al)*S(tail*L2-30.,tail*L2+20.,al);
    for(int i=0;i<2;i++){float ph=al/15.-t*34.+float(i)*3.14159;float wd=(5.+8.*S(0.,120.,al))*(1.+after*1.6);float e=abs(n2-sin(ph)*wd)/sqrt(1.+pow(cos(ph)*wd/15.,2.));float fr=.45+.55*cos(ph);c+=mix(deep,hot,.8)*(1.5*exp(-e*e/1.5)+.35*exp(-e/4.))*in_*fr*live*coil;}}
  // Bits that come off it on the way.
  vec2 D=B-A;float L=length(D);D/=L;vec2 N=vec2(-D.y,D.x);
  for(int i=0;i<7;i++){float f=float(i);float at=.14+f*.115;float on=step(at,go)*step(tail,at)*step(.38+coil,h1(floor(t*19.)+f*7.7));if(on<.5)continue;
    vec2 a=A+D*L*at;float g=h1(f+floor(t*19.))-.5;vec2 b=a+D*L*.10+N*(sign(g)*(46.+abs(g)*190.))*wild;float e=line(p,a,b,f*3.1+floor(t*19.),20.,1.,0.,s);c+=mix(deep,hot,.7)*(1.2*exp(-e*e/1.6)+.3*exp(-e/5.))*live;}
  // And then it gets there.
  vec2 q=p-B;float r=length(q),an=atan(q.y,q.x);float k=exp(-after*3.1)*step(hit,t);
  c+=(vec3(1)*exp(-r/(26.+after*110.))*2.6+hot*exp(-r/(90.+after*160.))*1.3+deep*exp(-r/190.)*1.35)*k;
  vec2 ad=vec2(cos(an),sin(an));float ray=pow(sat(fbm(ad*5.5+after*.5)*1.9-.42),3.)*1.3*exp(-r/(120.+after*340.));c+=hot*ray*2.2*k;
  float R1=out3(after/.75)*330.;c+=mix(deep,hot,.5)*exp(-pow((r-R1)/(7.+after*34.),2.))*1.1*k;
  // It goes looking about on the paper for somewhere to earth.
  float far=out3(after/.4)*(210.+fbm(ad*1.6+3.)*150.);float vein=pow(rid(q/74.+vec2(t*.5,-t*.35)),5.5);
  float crawl=vein*S(far,far*.35,r)*exp(-after*1.7)*step(hit,t)*(.6+.4*sin(t*53.+r*.05))*wild;c+=mix(deep,hot,.65)*crawl*3.4;
  // Smoke, with the last of it inside.
  float sm=fbm(vec2(q.x/46.,q.y/46.+t*1.5)+fbm(q/70.+t*.4)*1.6);float m=S(.35,.8,sm)*exp(-pow(length(q*vec2(1.,.62)+vec2(0,after*46.))/(46.+after*70.),2.))*S(.1,.5,after)*S(1.9,.7,after);
  c+=deep*m*.7*(1.-coil*.8);
  float dark=page*S(0.,.12,t)*S(2.1,1.05,t)*exp(-pow(length((p-R*vec2(.5,.45))/R)/.40,3.))*frame(p);
  c=(1.-exp(-c*1.25))*frame(p);
  O=vec4(c,max(dark,m*.35));}
`;

type Kind = { deep: number[]; hot: number[]; rgb: string; wild: number; dark: number; late: number; coil: number };
/** The green one comes over your shoulder and it's for the words. The red one comes out of the words, and it's for the quill. */
const jet =
  ({ deep, hot, rgb, wild, dark, late, coil }: Kind) =>
  ({ c, w, h, page, book, ink, burn }: Stage): Act => {
    const l = lamp(BOLT, w, h, 0.8);
    const word = ink[Math.floor(ink.length / 2)];
    let [to, from] = [word, { x: Math.min(w - 20, page.x + page.w * 1.28), y: Math.min(h - 20, book.y + book.h + 210) }];
    const quill = burn.closest(".eve-diary")!.querySelector<HTMLElement>(".is-pen > button");
    if (coil && quill && innerWidth >= 640) {
      // Where it is on the sheet, whatever's been done to it.
      const [q, s] = [quill.getBoundingClientRect(), c.canvas.getBoundingClientRect()];
      [to, from] = [{ x: ((q.x + q.width * 0.44 - s.x) / s.width) * w, y: ((q.y + q.height * 0.5 - s.y) / s.height) * h }, word];
    }
    const HIT = 0.17;
    let thrown = false;
    const back = Math.atan2(from.y - to.y, from.x - to.x);
    const bits = Array.from({ length: 70 }, (_, i) => ({ a: (coil ? back + Math.PI : -Math.PI / 2) + (hash(i, 1) - 0.5) * (coil ? 3.4 : 4.6), v: 120 + hash(i, 2) ** 2 * 560, s: 0.7 + hash(i, 3) * 1.5, long: 0.5 + hash(i, 4) * 1.1 }));
    hush(1900, 0.13, 0.32, late);
    window.setTimeout(() => (ping(wild > 1 ? 74 : 150, 0.07, 1.1, "triangle"), hush(420, 0.1, 0.5)), (late + HIT) * 1000);
    return once(l, (t0) => {
      const t = t0 - late;
      if (t < 0) return true;
      l?.draw(c, 0, 0, w, h, { t, A: [from.x, from.y], B: [to.x, to.y], deep, hot, hit: HIT, wild, page: dark, coil });
      const hit = t - HIT;
      if (hit > 0 && coil && quill && !thrown) {
        thrown = true;
        quill.dispatchEvent(new Event("quill:toss"));
      }
      if (hit > 0) {
        c.globalCompositeOperation = "lighter";
        c.lineCap = "round";
        for (const b of bits) {
          const u = hit / b.long;
          if (u >= 1) continue;
          const go = (s: number) => [to.x + Math.cos(b.a) * b.v * (1 - Math.exp(-s * 2.6)) * 0.5, to.y + Math.sin(b.a) * b.v * (1 - Math.exp(-s * 2.6)) * 0.5 + s * s * 260];
          const [p, q] = [go(hit), go(Math.max(0, hit - 0.035))];
          c.strokeStyle = `rgb(${u < 0.35 ? "255 250 240" : rgb} / ${(1 - u) ** 1.4})`;
          c.lineWidth = b.s * (1 - u * 0.6);
          c.beginPath();
          c.moveTo(q[0], q[1]);
          c.lineTo(p[0], p[1]);
          c.stroke();
        }
      }
      if (t < 2.2) return true;
      l?.done();
      return false;
    });
  };
export const avada = jet({ deep: [0.03, 0.8, 0.22], hot: [0.42, 1, 0.55], rgb: "90 255 130", wild: 1.35, dark: 0.9, late: 0.45, coil: 0 });
export const expelliarmus = jet({ deep: [1, 0.1, 0.04], hot: [1, 0.5, 0.26], rgb: "255 96 54", wild: 0.12, dark: 0.66, late: 0.1, coil: 1 });

const DOME = `
uniform vec2 Q,C;uniform float X,Y,Z;uniform vec4 h0,h1_,h2_;uniform vec3 c0,c1,c2;uniform float gone;
const float E=.92; // how far over it you are
vec3 skin(vec3 P,vec3 V,float side,out float a){
  float pol=acos(sat(P.y)),az=atan(P.z,P.x);              // from the top, and round
  float front=S(0.,1.,sat((t-.42)/.78))*1.75;               // it pours
  float on=S(front,front-.10,pol);float lip=exp(-pow((pol-front+.035)/.05,2.))*step(front,1.72);
  float edge=fbm(vec2(az*3.,pol*4.)+t*.2);float left=S(gone-.12,gone+.12,1.-pol/1.571+edge*.5-.25);on*=left;
  float ash=exp(-pow((1.-pol/1.571+edge*.5-.25-gone)/.06,2.))*step(-.2,gone);
  float ny=sat(dot(P,V)*side);float rim=pow(1.-ny,2.6);
  // Threads of it, running down from the top like water down a window.
  float th=az*9.+fbm(vec2(az*2.2,pol*2.-t*.35))*3.;float run=pow(1.-abs(2.*vn(vec2(th*2.2,pol*1.7-t*.9))-1.),7.)*(.35+.65*vn(vec2(th*.6,pol*5.-t*2.2)));
  float web=pow(rid(vec2(az*2.4,pol*2.6-t*.16)+fbm(vec2(az,pol)*2.+t*.12)),3.2);
  vec3 ice=mix(vec3(.20,.42,1.),vec3(.74,.88,1.),sat(rim*1.2));ice=mix(ice,vec3(.70,.62,1.),.35*sat(sin(az*2.+pol*5.-t*.7)*.5+.5));
  float calmer=mix(1.,.34,S(1.1,2.1,t));                      // the pouring stops, and then it's mostly glass
  vec3 c=ice*(rim*1.25+(run*.62*(.25+.75*S(.0,.75,rim+pol*.35))+web*.22)*calmer+.03)*on;
  // What's in the room, bent round it: a window, up on the left, and its other end down on the right.
  vec2 w1=(vec2(az,pol)-vec2(2.62,.86))*vec2(1.,1.25);float pane=S(.30,.27,abs(w1.x))*S(.27,.24,abs(w1.y))*S(.0,.022,abs(w1.x))*S(.0,.022,abs(w1.y+.02));
  c+=vec3(.80,.90,1.)*pane*.20*on*step(0.,side)*(.55+.45*S(-.3,.3,w1.x));
  c+=vec3(.7,.82,1.)*exp(-pow((pol-1.18)/.05,2.))*exp(-pow((az-.55)/.42,2.))*.32*on*step(0.,side);c+=vec3(.86,.94,1.)*lip*1.7*left;c+=vec3(.75,.88,1.)*ash*1.2*S(1.75,1.6,pol);
  a=(rim*.34+.02)*on;
  for(int i=0;i<3;i++){vec4 H=i==0?h0:i==1?h1_:h2_;vec3 K=i==0?c0:i==1?c1:c2;float u=t-H.w;if(u<0.||u>1.3)continue;float d=acos(clamp(dot(P,normalize(H.xyz)),-1.,1.));
    float f=exp(-u*3.4);float w=sin(d*34.-u*25.)*exp(-pow((d-u*1.15)/.17,2.));
    float cr=pow(rid(vec2(atan(P.y-H.y,P.x-H.x)*1.5,d*5.)+u),6.)*S(u*1.7+.12,u*.6,d);
    c+=on*(mix(K,vec3(1),.35)*(max(0.,w)*1.1*f+cr*2.6*exp(-u*2.6))+(K*1.4+.5)*exp(-d*d/(.012+u*.05))*2.2*exp(-u*6.));}
  return c;}
void main(){
  vec2 p=gl_FragCoord.xy/Q*R;p.y=R.y-p.y;vec2 i=(p-C)*vec2(1,-1);
  vec3 V=vec3(0,sin(E),cos(E)),up=vec3(0,cos(E),-sin(E));vec3 o=vec3(i.x,0,0)+up*i.y+V*900.,d=-V;
  vec3 r=vec3(X,Y,Z);vec3 a=o/r,b=d/r;float A=dot(b,b),B=dot(a,b),D=B*B-A*(dot(a,a)-1.);vec3 c=vec3(0);float al=0.,x;
  float room=S(0.,.4,t)*S(4.6,3.9,t);float far=length(i/vec2(X*1.75,X*1.35));float dark=.58*room*exp(-pow(far,3.))*frame(p);
  // Where it meets the table, and what it does to the table.
  float gt=o.y/V.y;vec3 G=o+d*gt;float q=length(G.xz/r.xz);float ring=S(1.02,1.16,t);
  c+=vec3(.55,.75,1.)*(exp(-pow((q-1.)/.012,2.))*1.0+exp(-abs(q-1.)/.05)*.40)*ring*(.7+.3*vn(vec2(atan(G.z,G.x)*14.,t*2.)))*S(-.05,.05,1.-gone*1.2);
  float wv=q-1.;c+=vec3(.3,.5,1.)*exp(-pow((q-1.-(t-1.12)*.55)/.05,2.))*.5*exp(-(t-1.12)*3.)*step(1.12,t);
  c+=vec3(.16,.30,.75)*S(1.,.2,q)*.20*ring*(1.-gone);
  if(D>0.){D=sqrt(D);for(int k=0;k<2;k++){float s=(-B+(k==0?D:-D))/A;vec3 P=(o+d*s)/r;if(P.y<0.)continue;vec3 n=normalize(P/r);float e;vec3 sk=skin(normalize(P),V,k==0?-1.:1.,e);
      // the far side's quieter, being further away
      c=c*(1.-e*.4)+sk*(k==0?.42:1.);al=max(al,e);}}
  // What it's made out of comes up off the page first.
  vec2 w0=C+vec2(0,-Y*cos(E));vec2 W=vec2(h0.x*0.,0.);
  float g=S(0.,.42,t);vec2 st=mix(C+vec2(h1_.x*0.,20.),w0,g);float l=length((p-st)*vec2(1.,.8));c+=vec3(.8,.92,1.)*(exp(-l/7.)*2.4+exp(-l/46.)*.55)*S(0.,.1,t)*S(.75,.45,t);
  float ty=sat((p.y-st.y)/max(1.,C.y+20.-st.y));c+=vec3(.5,.72,1.)*exp(-abs(p.x-st.x-sin(p.y*.05+t*9.)*3.)/2.6)*step(st.y,p.y)*step(p.y,C.y+20.)*(1.-ty)*S(.75,.4,t)*1.3;
  c=(1.-exp(-c*1.3))*frame(p);O=vec4(c,max(dark,al*.4));}
`;
/** Protego: it goes up from the page, comes down round it like a bell jar made of water, and three people try it. */
export const shield = ({ c, w, h, book }: Stage): Act => {
  const l = lamp(DOME, w, h, 0.8);
  const E = 0.92;
  // Big enough for the corners.
  const [X, Z, Y] = [Math.min(book.w * 0.72, Math.max(w / 2 - 22, book.w * 0.56)), (book.h * 0.74) / Math.sin(E), book.w * 0.44];
  const C = [book.x + book.w / 2, book.y + book.h * 0.52];
  const see = (v: number[]) => [C[0] + v[0] * X, C[1] - (v[1] * Y * Math.cos(E) - v[2] * Z * Math.sin(E))];
  const unit = (v: number[]) => v.map((q) => q / Math.hypot(...v));
  const HITS = [
    { v: unit([0.62, 0.62, 0.42]), at: 1.55, tint: [1, 0.22, 0.14], rgb: "255 80 50", from: [0.9, 0.55] },
    { v: unit([-0.7, 0.5, 0.5]), at: 2.2, tint: [0.25, 1, 0.42], rgb: "90 255 130", from: [-0.95, 0.4] },
    { v: unit([0.12, 0.86, 0.46]), at: 2.85, tint: [0.72, 0.4, 1], rgb: "190 130 255", from: [0.3, -1.05] },
  ];
  const bits = HITS.map((_, n) => Array.from({ length: 26 }, (_, i) => ({ a: hash(i, n) - 0.5, v: 90 + hash(i, n + 9) ** 2 * 420, long: 0.35 + hash(n, i) * 0.6, s: 0.6 + hash(i, n + 3) * 1.2 })));
  let n = 0;
  [523, 659, 784, 1047].forEach((f, i) => window.setTimeout(() => ping(f, 0.02, 1.4), 260 + i * 150));
  return once(l, (t) => {
    const gone = t < 3.75 ? -1 : -0.35 + ((t - 3.75) / 0.95) * 1.75;
    l?.draw(c, 0, 0, w, h, { t, C, X, Y, Z, h0: [...HITS[0].v, HITS[0].at], h1_: [...HITS[1].v, HITS[1].at], h2_: [...HITS[2].v, HITS[2].at], c0: HITS[0].tint, c1: HITS[1].tint, c2: HITS[2].tint, gone });
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    HITS.forEach((q, i) => {
      const u = t - q.at;
      const [x, y] = see(q.v);
      const len = Math.hypot(q.from[0], q.from[1]);
      const [dx, dy] = [q.from[0] / len, q.from[1] / len];
      if (u > -0.26 && u < 0.12) {
        // Somebody's idea of a joke.
        const [a, b] = [mix(620, 0, sat((u + 0.26) / 0.26)), mix(620, 0, sat((u + 0.12) / 0.26))];
        for (const [wide, tint, al] of [[13, q.rgb, 0.16], [5, q.rgb, 0.7], [1.8, "255 255 255", 1]] as const) {
          const g = c.createLinearGradient(x + dx * a, y + dy * a, x + dx * b, y + dy * b);
          g.addColorStop(0, `rgb(${tint} / ${al})`);
          g.addColorStop(1, `rgb(${tint} / 0)`);
          c.strokeStyle = g;
          c.lineWidth = wide;
          c.beginPath();
          c.moveTo(x + dx * a, y + dy * a);
          c.lineTo(x + dx * b, y + dy * b);
          c.stroke();
        }
      }
      if (u < 0) return;
      if (i >= n) {
        n = i + 1;
        ping(330 + i * 90, 0.05, 1.1);
        hush(1600, 0.07, 0.2);
      }
      glow(c, x, y, 120, q.rgb, 0.8 * Math.exp(-u * 6), 0.2);
      for (const b of bits[i]) {
        const s = u / b.long;
        if (s >= 1) continue;
        const a = Math.atan2(dy, dx) + b.a * 2.7;
        const go = (e: number) => [x + Math.cos(a) * b.v * (1 - Math.exp(-e * 3)) * 0.45, y + Math.sin(a) * b.v * (1 - Math.exp(-e * 3)) * 0.45 + e * e * 210];
        const [p, r] = [go(u), go(Math.max(0, u - 0.03))];
        c.strokeStyle = `rgb(${s < 0.3 ? "255 255 255" : q.rgb} / ${1 - s})`;
        c.lineWidth = b.s;
        c.beginPath();
        c.moveTo(r[0], r[1]);
        c.lineTo(p[0], p[1]);
        c.stroke();
      }
    });
    if (t < 4.9) return true;
    l?.done();
    return false;
  });
};



/** Read in ahead of time. See gl.ts. */
export const warmBolt = () => void warm(BOLT);
export const warmDome = () => void warm(DOME);
