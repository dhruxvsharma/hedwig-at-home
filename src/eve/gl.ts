import { sheet } from "./light";

/* A lamp for the spells. One small shader at a time, painted over the book: whatever it says is light gets added, and its
   alpha is how much of the room it puts out. There's one graphics context between all of them, and they're read in while
   the book's opening, because reading one takes the best part of a second and that's the wrong second. */

const TOP = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform float t;
#define sat(x) clamp(x,0.,1.)
float S(float a,float b,float x){x=sat((x-a)/(b-a));return x*x*(3.-2.*x);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/.9375;}
float rid(vec2 p){float a=.55,s=0.;for(int i=0;i<4;i++){s+=a*pow(1.-abs(2.*vn(p)-1.),3.);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
// Nothing's allowed to stop dead at the edge of the sheet.
float frame(vec2 p){return S(0.,170.,p.y)*S(0.,190.,R.y-p.y)*S(0.,min(170.,R.x*.08),p.x)*S(0.,min(170.,R.x*.08),R.x-p.x);}
`;
type Prog = { p: WebGLProgram; ok: boolean; bad: boolean; at: Map<string, WebGLUniformLocation | null>; pic?: WebGLTexture };
let el: HTMLCanvasElement | null = null;
let g: WebGL2RenderingContext | null = null;
let quick: { COMPLETION_STATUS_KHR: number } | null = null;
const progs = new Map<string, Prog>();

/** Read one in, without holding anybody up. */
export const warm = (frag: string) => {
  if (g?.isContextLost()) {
    g = null;
    progs.clear();
  }
  if (!g) {
    el = sheet(2, 2);
    g = el.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "high-performance" });
    if (!g) return null;
    quick = g.getExtension("KHR_parallel_shader_compile");
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  }
  const old = progs.get(frag);
  if (old) return old;
  const p = g.createProgram()!;
  for (const [kind, src] of [[g.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [g.FRAGMENT_SHADER, TOP + frag]] as const) {
    const s = g.createShader(kind)!;
    g.shaderSource(s, src);
    g.compileShader(s);
    g.attachShader(p, s);
  }
  g.bindAttribLocation(p, 0, "a");
  g.linkProgram(p);
  const q: Prog = { p, ok: false, bad: false, at: new Map() };
  progs.set(frag, q);
  // The first time it's used is slow as well. So it's used once, on two pixels, where nobody can see.
  window.setTimeout(() => {
    if (!g || !el || g.isContextLost() || !ready(q)) return;
    g.viewport(0, 0, el.width, el.height);
    g.useProgram(p);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }, 1400);
  return q;
};
const ready = (q: Prog) => {
  if (q.ok || q.bad || !g) return q.ok;
  if (quick && !g.getProgramParameter(q.p, quick.COMPLETION_STATUS_KHR)) return false;
  if (g.getProgramParameter(q.p, g.LINK_STATUS)) q.ok = true;
  else {
    q.bad = true;
    if (!g.isContextLost()) console.error(g.getProgramInfoLog(q.p), ...(g.getAttachedShaders(q.p) ?? []).map((s) => g!.getShaderInfoLog(s)));
  }
  return q.ok;
};

/** `size` is in the page's pixels, `k` how many of them it gets to do. */
export const lamp = (frag: string, w: number, h: number, k: number, pic?: TexImageSource) => {
  const q = warm(frag);
  if (!q || !g || !el) return null;
  const [W, H] = [Math.round(w * k), Math.round(h * k)];
  if (pic && !q.pic) {
    q.pic = g.createTexture()!;
    g.bindTexture(g.TEXTURE_2D, q.pic);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pic);
    for (const [a, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, a, v);
  }
  return {
    /** Has it been read in yet? A spell waits for this rather than starting without its light. */
    ready: () => q.bad || ready(q),
    draw: (c: CanvasRenderingContext2D, x: number, y: number, w2: number, h2: number, set: Record<string, number | number[]>) => {
      if (!g || !el || !ready(q) || g.isContextLost()) return;
      if (el.width !== W || el.height !== H) [el.width, el.height] = [W, H];
      g.viewport(0, 0, W, H);
      g.useProgram(q.p);
      if (q.pic) g.bindTexture(g.TEXTURE_2D, q.pic);
      for (const [n, v] of Object.entries({ R: [w, h], Q: [W, H], ...set })) {
        if (!q.at.has(n)) q.at.set(n, g.getUniformLocation(q.p, n));
        const l = q.at.get(n)!;
        if (typeof v === "number") g.uniform1f(l, v);
        else if (v.length === 2) g.uniform2f(l, v[0], v[1]);
        else if (v.length === 3) g.uniform3f(l, v[0], v[1], v[2]);
        else g.uniform4f(l, v[0], v[1], v[2], v[3]);
      }
      g.drawArrays(g.TRIANGLES, 0, 3);
      c.drawImage(el, x, y, w2, h2);
    },
    done: () => {
      if (el) [el.width, el.height] = [2, 2];
    },
  };
};
/** Holds a spell's clock until its light's been read in. Nearly always it already has. */
export const once = (l: { ready: () => boolean } | null, act: (t: number, dt: number) => boolean) => {
  let late = 0;
  let on = !l;
  return (t: number, dt: number) => {
    if (!on) {
      late = t;
      if (!(on = l!.ready() || t > 2.5)) return true;
    }
    return act(t - late, dt);
  };
};
export type Lamp = NonNullable<ReturnType<typeof lamp>>;
