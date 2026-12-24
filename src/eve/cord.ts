/** Two strands wound round each other, lit from above. Everything on this page that hangs off a wire hangs off this. */
export type Point = { x: number; y: number };
/** In the shade, itself, and where the light gets it. */
export type Yarn = readonly [string, string, string];

export function cord(c: CanvasRenderingContext2D, line: readonly Point[], r: number, pitch: number, strands: readonly [Yarn, Yarn], from = 0) {
  if (line.length < 2) return;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  line.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.strokeStyle = "#0a0807";
  c.lineWidth = r * 2 + 0.9;
  c.stroke();
  const paths = strands.map(() => [new Path2D(), new Path2D()] as const);
  const half = pitch / 2;
  const long = half * 0.78;
  const out = r * 0.7;
  let along = -half * 0.4;
  let n = from;
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (!d) continue;
    const [tx, ty] = [(q.x - p.x) / d, (q.y - p.y) / d];
    while (along + half <= d) {
      along += half;
      const [x, y] = [p.x + tx * along, p.y + ty * along];
      const [body, shine] = paths[n++ % 2];
      // From the top of the wire round to the bottom of it.
      const [ax, ay, bx, by] = [x - tx * long + ty * out, y - ty * long - tx * out, x + tx * long - ty * out, y + ty * long + tx * out];
      body.moveTo(ax, ay);
      body.bezierCurveTo(ax + tx * long * 0.95, ay + ty * long * 0.95, bx - tx * long * 0.95, by - ty * long * 0.95, bx, by);
      const [ux, uy] = [ty * r * 0.3, -tx * r * 0.3];
      shine.moveTo(x - tx * long * 0.55 + ty * out * 0.6 + ux, y - ty * long * 0.55 - tx * out * 0.6 + uy);
      shine.lineTo(x + tx * long * 0.18 - ty * out * 0.12 + ux, y + ty * long * 0.18 + tx * out * 0.12 + uy);
    }
    along -= d;
  }
  strands.forEach(([dark, mid, lit], i) => {
    const [body, shine] = paths[i];
    for (const [colour, width] of [[dark, r * 1.62], [mid, r * 1.06]] as const) {
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.stroke(body);
    }
    c.strokeStyle = lit;
    c.lineWidth = r * 0.42;
    c.stroke(shine);
  });
  return n;
}
