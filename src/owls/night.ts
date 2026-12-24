/**
 * What moves in front of the painting: snow, one Snitch, and, if you know the words, a Patronus.
 * One clear canvas, fixed to the window. The painting itself is pictures, and just sits there being painted.
 */

const FLAKES = 520;
const SPARKS = 7000;

const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
`;
const HEAD = `#version 300 es
precision highp float;
`;

const SNOW_V = `${HEAD}
in vec4 s; uniform vec2 res; uniform float dpr,t,scroll,calm,column,wind; uniform vec4 lamp;
out vec4 tone; out float soft;
void main(){
  float w=res.x/dpr,h=res.y/dpr, near=s.z*s.z;
  float fall=mix(16.,54.,near)*(.8+.4*s.w);
  float y=mod(s.y*(h+60.)+t*fall-scroll*(.12+.5*near),h+60.)-30.;
  float x=s.x*(w+80.)+sin(t*(.25+.4*s.w)+s.w*40.)*(9.+20.*s.w)+t*(3.+9.*near)+wind*(.3+near);
  x=mod(x,w+80.)-40.;
  float big=mix(1.5,6.,near*near); if(s.w>.985) big*=1.9;
  vec2 g=(vec2(x,y)-lamp.xy)/lamp.w; float warm=min(1.,lamp.z*1.5/(1.+dot(g,g)*2.));
  // Behind words, it minds its manners.
  float quiet=mix(1.,mix(1.,.35,smoothstep(column+60.,column-40.,abs(x-w*.5))),calm);
  float a=mix(.55,.95,near)*quiet; if(s.w>.985) a*=.5;
  tone=vec4(mix(vec3(.90,.95,1.),vec3(1.,.80,.48),warm),a); soft=mix(.55,.28,near);
  gl_Position=vec4(x/w*2.-1.,1.-y/h*2.,0,1); gl_PointSize=(big+1.)*dpr;
}`;
const SNOW_F = `${HEAD}
in vec4 tone; in float soft; out vec4 o;
void main(){ float a=tone.a*smoothstep(1.,1.-soft-.1,length(gl_PointCoord*2.-1.)); o=vec4(tone.rgb*a,a); }`;

// Everyone's is a different animal. Ours was never going to be a stag.
const PATRONUS_V = `${HEAD}${NOISE}
in vec4 s; uniform vec2 res; uniform float dpr,age,size; uniform vec4 way; out vec4 tone;
vec2 path(float k){ float x=mix(way.x,way.z,k); return vec2(x,mix(way.y,way.w,1.-pow(1.-k,2.6))+sin(k*6.)*size*.16); }
void main(){
  float lag=pow(fract(s.w*7.31),14.)*.7, k=(age-.35-lag)/6.4, beat=(age-lag)*6.2;
  float glide=smoothstep(.45,.6,k)*smoothstep(.85,.7,k), flap=mix(sin(beat),.35,glide);
  vec2 p; float glow=1.;
  if(s.x<.27){ float a=s.y*6.283,r=pow(s.z,.38); p=vec2(cos(a)*r*.52,sin(a)*r*.185); p.y+=.10*p.x*p.x; p.y-=.05*p.x; glow=.75+.9*smoothstep(.86,1.,r); }
  else if(s.x<.34){ float a=s.y*6.283,r=pow(s.z,.3)*.135; p=vec2(.56+cos(a)*r,-.10+sin(a)*r); glow=.8+.8*smoothstep(.115,.135,r); }
  else if(s.x<.352){ p=vec2(.69+.10*s.y,-.09+.035*(s.z-.5)*(1.-s.y)); glow=1.4; }
  else if(s.x<.45){ float a=(s.y-.5)*.62; float r=.30+.42*s.z; p=vec2(-.22-cos(a)*r,sin(a)*r*.8+.03); glow=.6+.6*smoothstep(.85,1.,abs(cos(s.y*22.))); }
  else { // two wings: along, then back into the feathers
    float far=step(.82,s.x), u=pow(s.y,.75), fingers=.82+.18*abs(sin(u*24.)); float chord=.42*(1.-u*u*.62)*s.z*fingers;
    float lift=flap*1.05-far*.18; float bend=lift+flap*.35*u; p=vec2(.16-chord-.34*u*u,-.08)+vec2(.10*far-.1*u,-sin(bend)*1.18*u); p.x+=(1.-abs(cos(bend)))*-.10*u; p.y+=chord*.22*cos(bend);
    glow=(.28+1.1*smoothstep(.86,1.,s.z)+.9*smoothstep(.10,.0,s.z)+.5*smoothstep(.93,1.,sin(u*48.)))*(1.-.45*far)*mix(.22,1.,min(1.,abs(sin(bend))*1.5));
  }
  vec2 at=path(max(k,0.)), next=path(max(k,0.)+.02); vec2 f=normalize(next-at); f=normalize(mix(vec2(sign(way.z-way.x),0.),f,.55)); float side=sign(way.z-way.x);
  vec2 q=mat2(f.x,f.y,-f.y*side,f.x*side)*vec2(p.x,p.y); 
  vec2 drift=vec2(noise(s.yz*40.+age),noise(s.zy*40.-age))-.5; float old=lag/.7;
  vec2 g=at+q*size+drift*size*(.018+1.1*old);
  float bloom=smoothstep(0.,.10,k); g=mix(way.xy+(fract(s.zy*13.7)-.5)*size*.5,g,bloom);
  float show=smoothstep(-.02,.05,k)*smoothstep(1.,.86,k)*(1.-.8*old);
  float fine=step(.55,fract(s.w*3.7)); tone=vec4(mix(vec3(.55,.78,1.),vec3(.93,.98,1.),glow*.55),show*glow*mix(.05,.46,fine));
  g*=dpr/res; gl_Position=vec4(g.x*2.-1.,1.-g.y*2.,0,1); gl_PointSize=mix(size*.075,1.6+size*.011,fine)*dpr*(show>0.?1.:0.);
  if(s.w>.997){ gl_PointSize=size*1.1*dpr; tone.a=show*.05; }
}`;
const PATRONUS_F = `${HEAD}
in vec4 tone; out vec4 o;
void main(){ float r=length(gl_PointCoord*2.-1.); float a=tone.a*pow(max(0.,1.-r),1.3); o=vec4(tone.rgb*a,a*.35); }`;

// It's an inch across, it's fast, and it doesn't want to be looked at.
const SNITCH_V = `${HEAD}
in vec2 q; uniform vec4 at; uniform vec2 res; uniform float dpr; out vec2 p;
void main(){ p=q*vec2(5.2,3.); vec2 g=(at.xy+p*at.z)*dpr/res; gl_Position=vec4(g.x*2.-1.,1.-g.y*2.,0,1); }`;
const SNITCH_F = `${HEAD}${NOISE}
in vec2 p; out vec4 o; uniform float t; uniform vec4 at;
void main(){
  float r=length(p); vec3 col=vec3(0); float al=0.;
  float beat=sin(t*34.)*.75;
  vec2 w=vec2(abs(p.x)-.8,p.y+.25); float a=-.42+beat*.42; w=mat2(cos(a),-sin(a),sin(a),cos(a))*w;
  float along=w.x/3.6; if(along>0.&&along<1.){
    float up=.62*sqrt(along)*(1.-along*.55)*(1.-pow(along,6.)), lo=-.16*(1.-along);
    float m=smoothstep(up,up-.14,-w.y)*smoothstep(lo-.1,lo+.05,-w.y);
    float v=.72+.28*sin((along*9.-w.y*5.));
    col=vec3(1.,.90,.68)*v*.62; al=m*.55; col*=al/.55*.7;
  }
  float ball=smoothstep(1.,.86,r); if(ball>0.){
    vec3 n=vec3(p,sqrt(max(0.,1.-r*r))); float d=max(0.,dot(n,normalize(vec3(-.45,-.6,.65)))), s=pow(max(0.,dot(reflect(vec3(0,0,-1),n),normalize(vec3(-.5,-.65,.6)))),14.);
    float line=smoothstep(.10,.02,abs(p.y+.22*sin(p.x*3.)))*.35;
    vec3 g=mix(vec3(.22,.11,.02),vec3(.98,.68,.20),d)+vec3(1.,.93,.7)*s; g*=1.-line; g+=vec3(.5,.24,.06)*pow(1.-n.z,3.);
    col=mix(col,g,ball); al=max(al,ball);
  }
  col+=vec3(1.,.66,.25)*.13*exp(-r*.9)*smoothstep(3.,1.6,r);
  o=vec4(col,al)*at.w;
}`;

export type Night = {
  /** A draught, from something large going past. */
  gust: (power: number) => void;
  /** Whether the lantern's lit, for the snow that falls near it. */
  lamp: (lit: boolean) => void;
  expecto: () => void;
  stop: () => void;
};

type Parts = { hero: HTMLElement; lantern: HTMLElement; layers: HTMLElement[]; caught: (x: number, y: number) => void };

export function fallNight(canvas: HTMLCanvasElement, { hero, lantern, layers, caught }: Parts): Night | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const make = (vs: string, fs: string, name: string) => {
    const p = gl.createProgram()!;
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, name);
    gl.linkProgram(p);
    const at: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
  };
  const held = (size: number, data: Float32Array) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    return vao;
  };
  const flat = held(2, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const fell = held(
    4,
    Float32Array.from({ length: Math.max(FLAKES, SPARKS) * 4 }, () => Math.random()),
  );
  const snow = make(SNOW_V, SNOW_F, "s");
  const snitch = make(SNITCH_V, SNITCH_F, "q");
  let silver: ReturnType<typeof make> | null = null;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let t = 40;
  let last = performance.now();
  let raf = 0;
  let wind = 0;
  let lit = 1;
  let want = 1;
  let cast = 0;
  // It turns up when you've stopped expecting it.
  const gold = { next: 16000, since: -1, x: 0, y: 0, gone: 0 };

  const draw = (now: number) => {
    raf = 0;
    const dt = Math.min(120, now - last);
    last = now;
    // If the page is busy, the snow hangs for a moment. It never skips.
    if (!still) t += Math.min(34, dt) / 1000;
    const w = innerWidth;
    const h = innerHeight;
    const dpr = Math.min(w < 700 ? 2 : 1.5, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const box = hero.getBoundingClientRect();
    const seen = box.bottom > 0;
    lit += (want - lit) * (still ? 1 : 1 - Math.exp(-dt / 220));
    wind *= Math.exp(-dt / 900);

    // The further off it's painted, the less it moves.
    if (seen && !still) {
      for (const el of layers) {
        const far = Number(el.dataset.far);
        el.style.transform = `translate3d(0, ${(-box.top * far).toFixed(2)}px, 0)`;
      }
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const common = (p: typeof snow) => {
      gl.useProgram(p.p);
      gl.uniform2f(p.u("res"), canvas.width, canvas.height);
      gl.uniform1f(p.u("dpr"), dpr);
      gl.uniform1f(p.u("t"), t);
    };
    const lamp = lantern.getBoundingClientRect();
    common(snow);
    gl.uniform1f(snow.u("scroll"), scrollY);
    gl.uniform1f(snow.u("calm"), Math.max(0, Math.min(1, 1 - (box.bottom - h * 0.35) / (h * 0.45))));
    gl.uniform1f(snow.u("column"), Math.min(384, w / 2));
    gl.uniform1f(snow.u("wind"), wind);
    gl.uniform4f(snow.u("lamp"), lamp.left + lamp.width / 2, lamp.top + lamp.height * 0.6, lit, lamp.width);
    gl.bindVertexArray(fell);
    gl.drawArrays(gl.POINTS, 0, w < 700 ? 170 : FLAKES);
    if (still) return;

    if (cast) {
      const age = (now - cast) / 1000;
      if (age > 7.6) cast = 0;
      else {
        silver ??= make(PATRONUS_V, PATRONUS_F, "s");
        common(silver);
        gl.uniform1f(silver.u("age"), age);
        gl.uniform1f(silver.u("size"), Math.min(215, w * 0.3));
        gl.uniform4f(silver.u("way"), w * 0.86, h * 0.62, w * -0.12, h * 0.27);
        gl.bindVertexArray(fell);
        gl.drawArrays(gl.POINTS, 0, SPARKS);
      }
    }

    gold.next -= dt;
    if (gold.since < 0 && gold.next < 0 && box.bottom > h * 0.7) gold.since = now;
    if (gold.since > 0) {
      const s = (now - gold.since) / 1000;
      const span = 8.5;
      if (gold.gone) gold.gone += dt;
      const off = gold.gone ? (gold.gone / 260) ** 2 * 90 : 0;
      const u = s / span;
      gold.x = (0.1 + 0.8 * u) * w + Math.sin(s * 2.3) * w * 0.09 + Math.sin(s * 5.9) * 16;
      gold.y = h * (0.34 + 0.17 * Math.sin(s * 1.55 + 1) + 0.05 * Math.sin(s * 4.4)) - off;
      const shown = Math.min(1, s / 0.5, (span - s) / 0.5);
      if (s > span || gold.y < -60) Object.assign(gold, { since: -1, gone: 0, next: 38000 + Math.random() * 30000 });
      else {
        common(snitch);
        gl.uniform4f(snitch.u("at"), gold.x, gold.y, w < 700 ? 6 : 6.5, Math.max(0, shown));
        gl.bindVertexArray(flat);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    raf = requestAnimationFrame(draw);
  };
  const again = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const golden = (e: PointerEvent) => gold.since > 0 && !gold.gone && Math.hypot(e.clientX - gold.x, e.clientY - gold.y) < 38;
  const move = (e: PointerEvent) => {
    document.documentElement.toggleAttribute("data-touchable", golden(e));
  };
  const press = (e: PointerEvent) => {
    if (!golden(e)) return;
    gold.gone = 1;
    caught(e.clientX, e.clientY);
  };
  const slept = () => {
    last = performance.now();
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", press);
  addEventListener("resize", again);
  document.addEventListener("visibilitychange", slept);
  if (still) addEventListener("scroll", again, { passive: true });
  again();

  return {
    gust: (power) => void (wind += still ? 0 : power),
    lamp: (on) => {
      want = on ? 1 : 0;
      again();
    },
    expecto: () => {
      if (!still && !cast) cast = performance.now();
    },
    stop: () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", press);
      removeEventListener("resize", again);
      document.removeEventListener("visibilitychange", slept);
      removeEventListener("scroll", again);
      document.documentElement.removeAttribute("data-touchable");
    },
  };
}
