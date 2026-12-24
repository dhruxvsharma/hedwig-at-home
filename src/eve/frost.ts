import art from "./orn/frost.webp";
import { fbm, hash, sat } from "./eve";
import { lamp, warm, type Lamp } from "./gl";
import { ease, glow, mix, sheet, TAU, type Act, type Spot, type Stage } from "./light";
import { square } from "./scrawl";
import { hush, ping } from "./store";

/* Glacius. It comes in from the edges in needles, banks up along the top the way it does on a car, and hangs off the bottom.
   How thick, how snowy, and which bit gets there when were all worked out beforehand: that's the three pictures. Then
   somebody inside the book would like to be let out. Knock back and it goes sooner. */

const ICE = `
uniform sampler2D P;uniform vec2 Q,B,at;uniform vec3 m0,m1,m2;uniform float F,melt,sway,cut;
vec3 pick(vec2 b,vec3 on){vec2 q=vec2(b.x*620./B.x,b.y);vec2 z=vec2(708.,530.),o=vec2(44.,46.);
  float v=clamp((q.y+o.y)/z.y,.002,.998);
  #define T(XX,NN) texture(P,vec2(clamp((XX+o.x)/z.x,.001,.999),(v+NN)/3.)).r
  if(cut<.5)return vec3(on.x>0.?T(q.x,0.):0.,T(q.x,1.),on.z>0.?T(q.x,2.):0.);
  // A narrower book keeps both its ends and loses some of the middle.
  float lf=b.x,rt=620.-(B.x-b.x),k=S(-26.,26.,b.x-B.x*.5);
  return mix(vec3(T(lf,0.),T(lf,1.),T(lf,2.)),vec3(T(rt,0.),T(rt,1.),T(rt,2.)),k);}
float tall(vec2 b){float h=pick(b,vec3(0,1,0)).y;return h*h;}
void main(){vec2 p=vec2(gl_FragCoord.x,Q.y-gl_FragCoord.y)/Q*R+at;vec3 v=vec3(p,1);float z=dot(m2,v);vec2 b=vec2(dot(m0,v),dot(m1,v))/z*B;
  vec3 g=pick(b,vec3(1));float when=(g.x-.08)*1.25;float h0=g.y*g.y,snow=g.z;float age=F-when;
  float up=S(0.,.42,age);float h=h0*(.25+.75*up);float m=S(0.,.022,age)*S(.002,.012,h0);
  // Melting: the thin goes first, in patches, and what's left goes clear.
  float pt=fbm(b/34.)*.62+vn(b/9.)*.2;float left=h0*1.15+.34*snow+pt*.55-melt*1.5+.12;float keep=melt>0.?S(0.,.05,left):1.;float brim=melt>0.?S(.10,.02,left)*keep:0.;m*=keep;snow*=1.-.75*S(0.,.55,melt);
  float l=tall(b-vec2(.8,0)),r=tall(b+vec2(.8,0)),o=tall(b-vec2(0,.8)),u=tall(b+vec2(0,.8));
  vec2 e=vec2(l-r,o-u)*(.4+.6*up);
  // Snow's got a grain to it, finer than the picture.
  float gr=vn(b*1.9)+.6*vn(b*3.7+4.);e+=(vec2(vn(b*1.9-vec2(.4,0))+.6*vn(b*3.7+4.-vec2(.8,0)),vn(b*1.9-vec2(0,.4))+.6*vn(b*3.7+4.-vec2(0,.8)))-gr)*.026*(snow+.2);
  vec3 n=normalize(vec3(e*3.2,.34));vec3 L=normalize(vec3(-.48+sway*.12,-.66,.56));float d=dot(n,L);float lit=sat(d*.72+.30);
  vec3 H=normalize(L+vec3(0,0,1));float nh=sat(dot(n,H));float sp=pow(nh,46.);
  float bank=max(0.,tall(b+vec2(-5.,-7.))-h0);                  // the bank up at the top's in the way of the light
  float bottom=S(0.,2.,b.y-B.y-2.)*S(.5,.1,snow);                 // the ones hanging down are clear
  float cloud=fbm(b/52.+3.);
  vec3 film=mix(vec3(.64,.81,.98),vec3(.80,.91,1.),cloud*.5+sat(h*2.6))*(.86+.26*lit);float fa=.27+.40*S(.32,.72,cloud)+S(.02,.26,h)*.50;
  vec3 white=mix(vec3(.36,.52,.80),vec3(.985,.99,1.),S(.12,.86,lit));white=mix(white,vec3(.80,.89,1.),.12);
  float s=S(.18,.62,snow);vec3 c=mix(film,white,s);float a=mix(fa,.985,s);
  // Glass: dark in the middle, bright down both sides, and one hard line of window in it.
  float side=1.-n.z;vec3 glass=mix(vec3(.34,.48,.66),vec3(.86,.94,1.),S(.10,.62,side))+vec3(.9,.96,1.)*S(.86,.97,d)*.9;c=mix(c,glass,bottom);a=mix(a,.70+.28*S(.2,.6,side),bottom);
  c*=1.-.36*sat(bank*1.5)*(1.-s);
  c+=vec3(.95,.98,1.)*sp*(.16+.5*(1.-snow))*(1.-bottom*.4);
  c=mix(c,vec3(.93,.98,1.),brim*.75);a=mix(a,.8,brim);
  a*=m;c*=a;
  // It twinkles, but not all at once.
  vec2 q=floor(b/2.1);float tw=h2(q);float k=step(.985,tw)*pow(.5+.5*sin(t*(1.6+tw*2.)+h2(q+7.)*40.+sway*7.),18.);c+=vec3(1.)*k*m*exp(-pow(length(fract(b/2.1)-.5)*3.,2.))*1.5*S(.04,.2,h);
  // The very front of it's wet, and catches the light.
  float tip=exp(-pow((age-.012)/.016,2.))*step(0.,age)*step(.001,h0);c+=vec3(.82,.94,1.)*tip*(.30+h*1.4);a=max(a,tip*.5);
  // And it's thick, so there's a shadow under it.
  float sh=S(.01,.16,tall(b+vec2(-3.5,-7.)))*S(.05,.4,F-(pick(b+vec2(-3.5,-7.),vec3(1,0,0)).x-.08)*1.25)*(1.-a)*.46*(1.-S(0.,.8,melt));a=a+sh;
  O=vec4(min(c,vec3(1.)),min(1.,a));}
`;
let picture: Promise<ImageBitmap> | null = null;
export const fetchFrost = () => (picture ??= fetch(art).then(async (r) => createImageBitmap(await r.blob())));

/* ------------------------------------------------------------------------- bits of it */

type V3 = [number, number, number];
const RISE = 0.8;
const THICK = 5.5;
/** One bit of ice. It's a real plate: it's got a weight, and corners, and it lands on them. */
type Plate = { p: number[][]; skin: number[][]; lag: number; open: boolean[]; mid: Spot; rad: number; at: V3; v: V3; w: V3; r: number[]; wait: number; flat: number; stays: boolean };
const turn = (r: number[], w: V3, dt: number) => {
  const a = Math.hypot(...w) * dt;
  if (a < 1e-6) return r;
  const [x, y, z] = w.map((q) => (q * dt) / a);
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const t = 1 - c;
  const m = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  const o = new Array<number>(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = m[i * 3] * r[j] + m[i * 3 + 1] * r[3 + j] + m[i * 3 + 2] * r[6 + j];
  return o;
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const fly = (b: Plate, dt: number) => {
  if (b.flat > 0) return void (b.flat += dt);
  const I = b.rad * b.rad * 0.34;
  b.v[2] -= 1500 * dt;
  for (let i = 0; i < 3; i++) {
    b.at[i] += b.v[i] * dt;
    b.w[i] *= Math.exp(-dt * 0.5);
  }
  b.r = turn(b.r, b.w, dt);
  let low = 0;
  let hits = 0;
  for (const q of b.p) {
    const r: V3 = [b.r[0] * q[0] + b.r[1] * q[1], b.r[3] * q[0] + b.r[4] * q[1], b.r[6] * q[0] + b.r[7] * q[1]];
    const z = b.at[2] + r[2];
    if (z >= 0) continue;
    low = Math.min(low, z);
    const s = cross(b.w, r);
    const vp = [b.v[0] + s[0], b.v[1] + s[1], b.v[2] + s[2]];
    if (vp[2] >= 0) continue;
    hits++;
    const n = cross(r, [0, 0, 1]);
    const j = (-(1 + (vp[2] < -90 ? 0.3 : 0)) * vp[2]) / (1 + (n[0] ** 2 + n[1] ** 2 + n[2] ** 2) / I);
    // It's ice. It slides.
    const along = Math.hypot(vp[0], vp[1]) || 1;
    const f = Math.min(j * 0.2, along * 0.3);
    const J: V3 = [(-vp[0] / along) * f, (-vp[1] / along) * f, j];
    const k = cross(r, J);
    for (let i = 0; i < 3; i++) {
      b.v[i] += J[i];
      b.w[i] += k[i] / I;
    }
  }
  b.at[2] -= low;
  if (!hits) return;
  for (let i = 0; i < 3; i++) b.w[i] *= Math.exp(-dt * 7);
  b.v[0] *= Math.exp(-dt * 3.4);
  b.v[1] *= Math.exp(-dt * 3.4);
  if (Math.abs(b.r[8]) > 0.985 && Math.hypot(...b.v) < 46 && Math.hypot(...b.w) < 1.4) b.flat = 0.001;
};
/** Everything on one side of a line. */
const trim = (p: Spot[], a: number, b: number, c: number) => {
  const o: Spot[] = [];
  p.forEach((q, i) => {
    const n = p[(i + 1) % p.length];
    const [d, e] = [a * q.x + b * q.y - c, a * n.x + b * n.y - c];
    if (d >= 0) o.push(q);
    if (d * e < 0) o.push({ x: mix(q.x, n.x, d / (d - e)), y: mix(q.y, n.y, d / (d - e)) });
  });
  return o;
};

export const frost = ({ c, h, book, burn }: Stage): Act => {
  const whole = burn.closest<HTMLElement>(".is-book")!;
  const zero = c.canvas.getBoundingClientRect();
  const corner = (on: string) => [...whole.querySelectorAll(`${on} > .is-corner`)].map((el) => { const b = el.getBoundingClientRect(); return { x: b.x - zero.x, y: b.y - zero.y }; });
  const [L, Rt] = [corner(".is-in"), corner(".is-block")];
  // On a phone the left page is off the side, so it's only the one.
  const small = innerWidth < 640;
  const quad = small ? Rt : [L[0], Rt[1], Rt[2], L[3]];
  const M = square(quad);
  const B = [small ? burn.offsetWidth : burn.offsetWidth * 2, 392];
  // The bit of the sheet it's on, with room round it for what sticks out.
  const pad = [62, 62, 62, 108];
  const x0 = Math.max(0, Math.min(...quad.map((q) => q.x)) - pad[0]);
  const y0 = Math.min(...quad.map((q) => q.y)) - pad[1];
  const [rw, rh] = [Math.min(c.canvas.offsetWidth, Math.max(...quad.map((q) => q.x)) + pad[2]) - x0, Math.max(...quad.map((q) => q.y)) + pad[3] - y0];
  const K = Math.min(1.6, devicePixelRatio || 1);
  const ice = sheet(rw * K, rh * K);
  const g = ice.getContext("2d")!;
  const [bright, dull] = [sheet(2, 2), sheet(2, 2)];
  let l: Lamp | null = null;
  void fetchFrost().then((im) => (l = lamp(ICE, rw, rh, K, im)));

  let hit: Spot = { x: book.x + book.w * (small ? 0.5 : 0.7), y: book.y + book.h * 0.46 };
  let plates: Plate[] = [];
  const edge = [book.x - 5, book.y - 13, book.x + book.w + 5, book.y + book.h + 5];
  /** It goes in a star from wherever it was hit, and in rings across the star, and the further out you go the bigger the bits. */
  const crack = () => {
    const seed = Math.floor(hit.x * 7 + hit.y * 13);
    const N = 11;
    const rays = Array.from({ length: N }, (_, i) => ((i + (hash(i, seed) - 0.5) * 0.74) / N) * TAU + 0.3);
    const rings = [0, 17, 46, 98, 176, 300, 1000];
    const spot = (i: number, j: number): Spot => {
      const n = ((i % N) + N) % N;
      const far = rings[j] * (j && j < 6 ? 0.74 + hash(n * 3 + j, seed + 5) * 0.52 : 1);
      const a = rays[n] + (j > 1 && j < 6 ? (hash(n + j * 17, seed) - 0.5) * 0.13 : 0);
      return { x: hit.x + Math.cos(a) * far, y: hit.y + Math.sin(a) * far };
    };
    plates = [];
    const add = (poly: Spot[], n: number) => {
      const within = (q: Spot[], [x, y, X, Y]: number[]) => ([[1, 0, x], [-1, 0, -X], [0, 1, y], [0, -1, -Y]] as const).reduce((o, [a, b, d]) => trim(o, a, b, d), q);
      // What it's a picture of has got all the fluff and the icicles in. What it's made of stops where the ice does.
      const skin = within(poly, [x0 + 2, y0 + 2, x0 + rw - 2, y0 + rh - 2]);
      const p = within(poly, edge);
      if (p.length < 3) return;
      const mid = p.reduce((s, q) => ({ x: s.x + q.x / p.length, y: s.y + q.y / p.length }), { x: 0, y: 0 });
      const d = Math.hypot(mid.x - hit.x, mid.y - hit.y);
      const way = [(mid.x - hit.x) / (d || 1), (mid.y - hit.y) / (d || 1)];
      const hard = Math.exp(-d / 150);
      const rim = (q: Spot) => q.x < edge[0] + 1 || q.y < edge[1] + 1 || q.x > edge[2] - 1 || q.y > edge[3] - 1;
      const rad = Math.max(...p.map((q) => Math.hypot(q.x - mid.x, q.y - mid.y)));
      const s = 2.2 + hard * 6 + hash(n, 4) * 3;
      const go = 40 + 250 * hard + hash(n, 1) * 70;
      plates.push({
        p: p.map((q) => [q.x - mid.x, q.y - mid.y]),
        skin: skin.map((q) => [q.x - mid.x, q.y - mid.y]),
        lag: hash(n, 11) * 0.7,
        open: p.map((q, i) => !(rim(q) && rim(p[(i + 1) % p.length]))),
        mid,
        rad: Math.max(7, rad * 0.8),
        at: [mid.x, mid.y, 0],
        v: [way[0] * go + (hash(n, 2) - 0.5) * 70, way[1] * go * 0.8 + (hash(n, 3) - 0.5) * 60, 150 + 330 * hard + hash(n, 5) * 130],
        // The near edge is what got kicked, so that's what comes up.
        w: [(-way[1] * s + (hash(n, 6) - 0.5) * 2) * Math.min(1, 60 / rad + 0.35), (way[0] * s + (hash(n, 7) - 0.5) * 2) * Math.min(1, 60 / rad + 0.35), (hash(n, 8) - 0.5) * 3],
        r: [1, 0, 0, 0, 1, 0, 0, 0, 1],
        wait: d / 1500 + hash(n, 9) * 0.03,
        flat: 0,
        stays: d > 215 && hash(n, 10) < 0.42,
      });
    };
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < N; i++) {
        const q = [spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)];
        const n = j * N + i + seed;
        if (j === 0) add([q[0], q[2], q[3]], n);
        // Some of them break again, corner to corner.
        else if (hash(n, 12) < 0.42) (add([q[0], q[1], q[2]], n), add([q[0], q[2], q[3]], n + 400));
        else add(q, n);
      }
  };
  crack();

  type Chip = { x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; a: number; w: number; long: number };
  const chips: Chip[] = [];
  const spray = (n: number, power: number) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const v = (40 + Math.random() ** 2 * 420) * power;
      chips.push({ x: hit.x + Math.cos(a) * 14, y: hit.y + Math.sin(a) * 10, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, vz: (130 + Math.random() * 480) * power, s: 0.7 + Math.random() ** 3 * 3.6, a: Math.random() * TAU, w: (Math.random() - 0.5) * 22, long: 1.1 + Math.random() * 1.6 });
    }
  };

  const KNOCK = [3.0, 3.42, 3.84];
  let GO = KNOCK[2];
  let knocked = 0;
  let broke = false;
  const thump = (n: number) => {
    ping(82 + n * 14, 0.09, 0.4, "triangle");
    hush(420, 0.12, 0.12);
    hush(4600, 0.06 + n * 0.03, 0.14, 0.01);
    spray(5 + n * 6, 0.35 + n * 0.12);
  };
  // Or you can do it.
  const poke = (e: PointerEvent) => {
    if (broke || clock < 1.1 || clock > GO) return;
    e.preventDefault();
    e.stopPropagation();
    hit = { x: e.clientX - c.canvas.getBoundingClientRect().x, y: e.clientY - c.canvas.getBoundingClientRect().y };
    crack();
    GO = clock + 0.02;
    knocked = 3;
  };
  let clock = 0;
  whole.addEventListener("pointerdown", poke, true);
  letGo = () => whole.removeEventListener("pointerdown", poke, true);
  for (let i = 0; i < 11; i++) window.setTimeout(() => ping(1700 + hash(i, 1) * 2100, 0.009, 0.6), i * 170);
  hush(5200, 0.03, 2);

  const path = (b: Plate, ctx = c, p = b.p) => {
    ctx.beginPath();
    p.forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](q[0], q[1]));
    ctx.closePath();
  };
  /** Which corner's where, on the screen. `down` is how far through the plate. */
  const seen = (b: Plate, q: number[], down: number): [number, number] => {
    const k = 1 + b.at[2] / 1500;
    const X = b.at[0] + (b.r[0] * q[0] + b.r[1] * q[1] - b.r[2] * down) * k;
    const Y = b.at[1] + (b.r[3] * q[0] + b.r[4] * q[1] - b.r[5] * down) * k;
    const Z = b.at[2] + (b.r[6] * q[0] + b.r[7] * q[1] - b.r[8] * down) * k;
    return [X, Y - Z * RISE];
  };
  /** The same shape with its corners going. `k` is how far they've gone: at one there aren't any. */
  const round = (p: number[][], k: number) => {
    const e = 0.5 * k;
    c.beginPath();
    p.forEach((q, i) => {
      const [n, z] = [p[(i + 1) % p.length], p[(i + 2) % p.length]];
      if (!i) c.moveTo(mix(q[0], n[0], e), mix(q[1], n[1], e));
      c.lineTo(mix(n[0], q[0], e), mix(n[1], q[1], e));
      c.quadraticCurveTo(n[0], n[1], mix(n[0], z[0], e), mix(n[1], z[1], e));
    });
    c.closePath();
  };
  const shade = sheet(2, 2);
  const s = shade.getContext("2d")!;
  const D = 0.5;
  const lines = (b: Plate, far: number) => {
    const p = new Path2D();
    b.p.forEach((q, i) => {
      const n = b.p[(i + 1) % b.p.length];
      if (!b.open[i]) return;
      const [a, d] = [{ x: b.mid.x + q[0], y: b.mid.y + q[1] }, { x: b.mid.x + n[0], y: b.mid.y + n[1] }];
      const [ra, rd] = [Math.hypot(a.x - hit.x, a.y - hit.y), Math.hypot(d.x - hit.x, d.y - hit.y)];
      // Not all of it shows. Some of it only finds out when it goes.
      if (Math.min(ra, rd) > far || (Math.abs(ra - rd) < 20 && hash(Math.round(a.x + d.x), Math.round(a.y + d.y)) < 0.5)) return;
      // They stop part way.
      const [from, to] = ra < rd ? [a, d] : [d, a];
      const u = Math.max(ra, rd) > far ? (far - Math.min(ra, rd)) / (Math.abs(ra - rd) + 0.01) : 1;
      const bend = (hash(Math.round(from.x + to.x), Math.round(from.y + to.y)) - 0.5) * 7;
      const [tx, ty] = [mix(from.x, to.x, sat(u)), mix(from.y, to.y, sat(u))];
      p.moveTo(from.x, from.y);
      p.lineTo((from.x + tx) / 2 + bend * u * 0.4, (from.y + ty) / 2 - bend * u * 0.4);
      p.lineTo(tx, ty);
    });
    return p;
  };

  return (t, dt) => {
    clock = t;
    const F = ease(sat(t / 2.5)) * 1.32;
    const u = t - GO;
    const melt = u < 0.7 ? 0 : sat((u - 0.7) / 2.3) * 1.25;
    while (knocked < 2 && t >= KNOCK[knocked]) thump(knocked++);
    // The room goes cold.
    const cold = sat(t * 1.2) * sat((GO + 1.2 - t) * 1.1);
    c.globalCompositeOperation = "lighter";
    glow(c, book.x + book.w / 2, book.y + book.h / 2, 560, "90 150 230", 0.09 * cold);
    c.globalCompositeOperation = "source-over";

    if (!broke && u >= 0) {
      broke = true;
      thump(3);
      spray(80, 1);
      hush(3300, 0.2, 0.5);
      for (let i = 0; i < 12; i++) window.setTimeout(() => ping(1900 + hash(i, 9) * 3400, 0.018, 0.4), 20 + i * 48 + hash(i, 3) * 60);
      for (let i = 0; i < 9; i++) window.setTimeout(() => ping(2600 + hash(i, 5) * 2400, 0.012, 0.22), 480 + i * 70);
      // What's flying about is a picture of what was there, and the same picture with the light on it, and off it.
      l?.draw(g, 0, 0, ice.width, ice.height, { t, F, melt: 0, sway: 0, cut: small ? 1 : 0, B, at: [x0, y0], m0: M.slice(0, 3), m1: M.slice(3, 6), m2: M.slice(6) });
      for (const [el, tint] of [[bright, "#fff"], [dull, "#1e3a68"]] as const) {
        [el.width, el.height] = [ice.width, ice.height];
        const q = el.getContext("2d")!;
        q.drawImage(ice, 0, 0);
        q.globalCompositeOperation = "source-atop";
        q.fillStyle = tint;
        q.fillRect(0, 0, el.width, el.height);
      }
    }
    // What's still stuck down.
    if (l && (!broke || melt < 1.24)) {
      const on = broke ? shade2 : ice;
      const q = broke ? s2 : g;
      if (broke && on.width !== ice.width) [on.width, on.height] = [ice.width, ice.height];
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.globalCompositeOperation = "source-over";
      q.clearRect(0, 0, on.width, on.height);
      l.draw(q, 0, 0, on.width, on.height, { t, F, melt, sway: Math.sin(t * 0.8), cut: small ? 1 : 0, B, at: [x0, y0], m0: M.slice(0, 3), m1: M.slice(3, 6), m2: M.slice(6) });
      if (broke) {
        q.globalCompositeOperation = "destination-out";
        for (const b of plates) {
          if (b.stays || u < b.wait) continue;
          q.setTransform(K, 0, 0, K, (b.mid.x - x0) * K, (b.mid.y - y0) * K);
          path(b, q, b.skin);
          q.fill();
        }
      }
      // It jumps, a bit, when it's knocked.
      const jolt = knocked && !broke ? Math.exp(-(t - KNOCK[knocked - 1]) * 16) * 2.4 : 0;
      c.drawImage(on, x0, y0 - jolt, rw, rh);
    }
    // Cracks: a dark line, and a bright one beside it where the edge catches.
    if (knocked && u < 0.05) {
      const since = t - KNOCK[knocked - 1];
      const far = [0, 58, 150][Math.min(2, knocked)] * (1 - Math.exp(-since * 34)) + (knocked > 1 ? 58 * Math.exp(-since * 34) : 0);
      const w = new Path2D();
      for (const b of plates) w.addPath(lines(b, far));
      c.lineJoin = "round";
      c.strokeStyle = "rgb(240 248 255 / 0.16)";
      c.lineWidth = 6;
      c.stroke(w);
      c.strokeStyle = "rgb(24 48 88 / 0.62)";
      c.lineWidth = 1;
      c.stroke(w);
      c.save();
      c.translate(-0.7, -0.8);
      c.strokeStyle = "rgb(255 255 255 / 0.95)";
      c.lineWidth = 0.65;
      c.stroke(w);
      c.restore();
    }
    // And where the rest of it's come away from what's still stuck.
    if (broke && melt < 0.5) {
      c.strokeStyle = `rgb(255 255 255 / ${0.8 * (1 - melt * 2)})`;
      c.lineWidth = 0.9;
      for (const b of plates) if (b.stays) c.stroke(lines(b, 9999));
    }
    // The cold coming off it. It's heavier than air, so it goes over the edge.
    for (let i = 0; i < 12; i++) {
      const e = (t * 0.26 + i / 12) % 1;
      glow(c, book.x + book.w * ((i * 0.381 + 0.1) % 1) + Math.sin(t + i) * 14, book.y + book.h - 14 + e * 96, 62 + e * 74, "196 220 246", 0.13 * cold * Math.sin(Math.PI * e));
    }
    if (u > 0) {
      const steps = 3;
      for (const b of plates) {
        if (b.stays || u < b.wait) continue;
        for (let i = 0; i < steps; i++) fly(b, dt / steps);
        // One that's landed on its edge doesn't get to be last.
        if (u > 2.4) b.flat = Math.max(b.flat, u - 2.2);
      }
      const loose = plates.filter((b) => !b.stays && u > b.wait);
      // A puff of the very fine stuff, first.
      for (let i = 0; i < 7; i++) glow(c, hit.x + Math.cos(i * 0.9) * u * 130, hit.y + Math.sin(i * 0.9) * u * 80 - u * 46, 50 + u * 190, "222 236 252", 0.34 * Math.exp(-u * 3.4));
      // Where each one's lain, it's wet.
      for (const b of loose) {
        const wet = sat((b.flat - b.lag - 0.3) / 0.7) * sat((3 - b.flat) / 1.1);
        if (!wet) continue;
        round(b.p.map((q) => seen(b, [q[0] * 0.8, q[1] * 0.8], 0)), 1);
        c.fillStyle = `rgb(74 52 26 / ${0.1 * wet})`;
        c.fill();
      }
      // All their shadows at once, so it's only blurred the once.
      if (shade.width !== Math.round(rw * 1.7 * D)) [shade.width, shade.height] = [Math.round(rw * 1.7 * D), Math.round(rh * 1.7 * D)];
      s.setTransform(1, 0, 0, 1, 0, 0);
      s.clearRect(0, 0, shade.width, shade.height);
      const [ox, oy] = [x0 - rw * 0.35, y0 - rh * 0.35];
      let any = false;
      for (const b of loose) {
        const a = sat(1 - (b.flat - b.lag - 0.2) / 0.8);
        if (!a) continue;
        any = true;
        s.globalAlpha = a * mix(0.85, 0.35, sat(b.at[2] / 200));
        s.setTransform(b.r[0] * D, b.r[3] * D, b.r[1] * D, b.r[4] * D, (b.at[0] - ox + b.at[2] * 0.34 + 2) * D, (b.at[1] - oy + b.at[2] * 0.12 + 4) * D);
        path(b, s);
        s.fillStyle = "#000";
        s.fill();
      }
      s.globalAlpha = 1;
      if (any) {
        c.save();
        c.shadowColor = "rgb(24 16 10 / 0.62)";
        c.shadowBlur = 7 * K;
        c.shadowOffsetX = 9000 * K;
        c.drawImage(shade, ox - 9000, oy, rw * 1.7, rh * 1.7);
        c.restore();
      }
      loose.sort((a, b) => a.at[2] - b.at[2] || a.at[1] - b.at[1]);
      for (const b of loose) {
        const gone = sat((b.flat - b.lag - 0.25) / 1.5);
        if (gone >= 1 || b.at[1] > h + 80) continue;
        const face = b.r[8] >= 0;
        // It goes from the outside in, and its corners go first.
        const small = 1 - ease(gone) * 0.72;
        c.globalAlpha = 1 - ease(sat((gone - 0.45) / 0.55));
        const th = THICK * (1 - gone);
        // Its sides. Ice is greener the further you look into it.
        b.p.forEach((q, i) => {
          if (!b.open[i] || gone) return;
          const n = b.p[(i + 1) % b.p.length];
          const [a1, a2, b1, b2] = [seen(b, q, 0), seen(b, n, 0), seen(b, q, th), seen(b, n, th)];
          const turned = (a2[0] - a1[0]) * (b1[1] - a1[1]) - (a2[1] - a1[1]) * (b1[0] - a1[0]);
          if (turned > 0 !== face) return;
          const slope = Math.abs(Math.atan2(a2[1] - a1[1], a2[0] - a1[0]));
          c.fillStyle = slope < 0.7 || slope > 2.4 ? "rgb(108 158 202)" : "rgb(168 206 234)";
          c.beginPath();
          for (const p of [a1, a2, b2, b1]) c.lineTo(p[0], p[1]);
          c.closePath();
          c.fill();
        });
        const k = 1 + b.at[2] / 1500;
        const [m0, m1] = [seen(b, [0, 0], face ? 0 : th), 0];
        c.save();
        c.transform(b.r[0] * k, (b.r[3] - b.r[6] * RISE) * k, b.r[1] * k, (b.r[4] - b.r[7] * RISE) * k, m0[0], m0[1] + m1);
        if (gone) round(b.p.map((q, i) => [q[0] * small * (1 - gone * 0.4 * hash(i, b.p.length)), q[1] * small * (1 - gone * 0.4 * hash(i, b.p.length))]), ease(sat(gone * 2.4)));
        else path(b, c, b.skin);
        if (gone) {
          c.strokeStyle = `rgb(255 255 255 / ${0.6 * sat(gone * 3)})`;
          c.lineWidth = 1.6;
          c.stroke();
        }
        c.clip();
        c.drawImage(ice, x0 - b.mid.x, y0 - b.mid.y, rw, rh);
        // Which way it's facing, and every so often that's straight at you.
        const nl = Math.abs(b.r[2] * -0.42 + b.r[5] * -0.5 + b.r[8] * 0.76);
        const flash = nl > 0.955 && Math.abs(b.r[8]) < 0.97 ? (nl - 0.955) / 0.045 : 0;
        const [im, much] = flash ? [bright, 0.8 * flash] : nl < 0.7 ? [dull, (0.7 - nl) * 0.75] : [bright, face ? 0 : 0.35];
        if (much > 0.01) {
          c.globalAlpha *= much;
          c.drawImage(im, x0 - b.mid.x, y0 - b.mid.y, rw, rh);
        }
        c.restore();
        if (gone) {
          c.globalAlpha = 1;
          continue;
        }
        // The edge that's broken's always the brightest.
        c.beginPath();
        b.p.forEach((q, i) => {
          if (!b.open[i]) return;
          const [a, d] = [seen(b, q, face ? 0 : th), seen(b, b.p[(i + 1) % b.p.length], face ? 0 : th)];
          c.moveTo(a[0], a[1]);
          c.lineTo(d[0], d[1]);
        });
        c.strokeStyle = "rgb(255 255 255 / 0.9)";
        c.lineWidth = 0.9;
        c.stroke();
        c.globalAlpha = 1;
      }
    }
    for (let i = chips.length; i--; ) {
      const q = chips[i];
      q.long -= dt;
      if (q.long < 0) {
        chips.splice(i, 1);
        continue;
      }
      q.vz -= 1500 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.z += q.vz * dt;
      q.a += q.w * dt;
      if (q.z < 0) {
        q.z = 0;
        q.vz *= q.vz < -70 ? -0.38 : 0;
        q.vx *= 0.62;
        q.vy *= 0.62;
        q.w *= 0.5;
      }
      const a = sat(q.long * 2.4);
      const [ca, sa] = [Math.cos(q.a) * q.s, Math.sin(q.a) * q.s];
      if (q.s > 1.6) {
        c.fillStyle = `rgb(20 14 10 / ${0.3 * a})`;
        c.fillRect(q.x + q.z * 0.34 - q.s * 0.5, q.y + q.z * 0.12 + 1, q.s, q.s * 0.7);
      }
      const Y = q.y - q.z * RISE;
      c.fillStyle = `rgb(${Math.sin(q.a * 2) > 0.5 ? "255 255 255" : "176 208 238"} / ${a})`;
      c.beginPath();
      c.moveTo(q.x + ca, Y + sa * 0.7);
      c.lineTo(q.x - sa * 0.7, Y + ca * 0.6);
      c.lineTo(q.x - ca * 0.9, Y - sa * 0.5);
      c.closePath();
      c.fill();
    }
    if (u < 4.7) return true;
    l?.done();
    return false;
  };
};
let letGo = () => {};
/** However it ended. */
export const thaw = () => letGo();
const shade2 = sheet(2, 2);
const s2 = shade2.getContext("2d")!;
/** Read in ahead of time. See gl.ts. */
export const warmFrost = () => {
  warm(ICE);
  void fetchFrost();
};
