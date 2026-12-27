export type Point = { x: number; y: number };
export type Stroke = { k: number; p: Point[] };
export type Body = Point & { vx: number; vy: number; time: number };
export const levels = [
  {
    name: "The Forgotten Courtyard",
    floor: [
      [0, 260, 485],
      [570, 755, 485],
      [865, 1280, 355],
    ],
    rain: [0, 0],
    stock: [395, 165, 0, 0],
    guide: [
      [0, 245, 485, 585, 485],
      [1, 710, 485, 710, 402],
    ],
  },
  {
    name: "The Monsoon Alley",
    floor: [
      [0, 305, 480],
      [925, 1280, 360],
    ],
    rain: [460, 810],
    stock: [0, 0, 775, 440],
    guide: [
      [2, 277, 462, 956, 333],
      [3, 430, 215, 840, 215],
    ],
  },
  {
    name: "The Last Rangoli",
    floor: [
      [0, 215, 510],
      [480, 635, 510],
      [995, 1280, 330],
    ],
    rain: [695, 940],
    stock: [330, 120, 445, 305],
    guide: [
      [0, 200, 510, 495, 510],
      [1, 595, 505, 595, 439],
      [2, 653, 317, 1020, 301],
      [3, 670, 183, 965, 183],
    ],
  },
];
export function spawn(i: number): Body {
  return { x: 133, y: levels[i].floor[0][2] - 16, vx: 190, vy: 0, time: 0 };
}
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export function length(s: Stroke) {
  return s.p.reduce((n, b, i) => (i ? n + distance(b, s.p[i - 1]) : 0), 0);
}
export function closest(q: Point, a: Point, b: Point) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = Math.min(
    1,
    Math.max(0, ((q.x - a.x) * x + (q.y - a.y) * y) / (x * x + y * y || 1)),
  );
  return { x: a.x + t * x, y: a.y + t * y };
}
export function roof(x: number, lines: Stroke[]) {
  let top = 720;
  for (const { k, p } of lines)
    if (k === 3)
      for (let j = 1; j < p.length; j++) {
        const a = p[j - 1],
          b = p[j];
        if ((x - a.x) * (x - b.x) <= 0)
          top = Math.min(
            top,
            a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1),
          );
      }
  return top;
}
export const dt = 1 / 120;
export function step(i: number, q: Body, lines: Stroke[]) {
  const { floor, rain } = levels[i];
  let nearest = 62,
    wind: Point | undefined,
    heat = false;
  for (const { k, p } of lines)
    if (k === 1 || k === 2)
      for (let j = 1; j < p.length; j++) {
        const a = p[j - 1],
          b = p[j],
          c = closest(q, a, b),
          d = distance(c, q);
        if (k === 1 && d < 46) heat = true;
        if (k === 2 && d < nearest) {
          nearest = d;
          const l = distance(a, b) || 1;
          wind = {
            x: (260 * (b.x - a.x)) / l + (c.x - q.x) * 2,
            y: (260 * (b.y - a.y)) / l + (c.y - q.y) * 2,
          };
        }
      }
  if (wind) {
    q.vx = wind.x;
    q.vy = wind.y;
  } else {
    q.vx += (190 - q.vx) * dt * 6;
    q.vy = heat ? -412 : q.vy + 550 * dt;
  }
  q.x += q.vx * dt;
  q.y += q.vy * dt;
  q.time += dt;
  // Resolve the circle against the upper side of each solid segment.
  function collide(a: Point, b: Point) {
    const c = closest(q, a, b),
      d = distance(q, c);
    if (d >= 16 || q.y > c.y + 1 || d < 0.001) return;
    const nx = (q.x - c.x) / d,
      ny = (q.y - c.y) / d;
    if (ny > -0.28) return;
    q.x += nx * (16 - d);
    q.y += ny * (16 - d);
    const v = Math.min(0, nx * q.vx + ny * q.vy);
    q.vx -= nx * v;
    q.vy -= ny * v;
  }
  for (const [x, end, y] of floor) collide({ x, y }, { x: end, y });
  for (const { k, p } of lines)
    if (!k) for (let j = 1; j < p.length; j++) collide(p[j - 1], p[j]);
  if (q.x > rain[0] && q.x < rain[1] && roof(q.x, lines) > q.y - 16)
    return "Rain reached Flicker. Cover the entire shower with white.";
  if (Math.hypot(q.x - 1135, q.y - floor.at(-1)![2] + 22) < 53) return "lit";
  if (q.y > 615 || q.x > 1270 || q.x < 0 || q.time > 14)
    return "Flicker missed the diya. Adjust your path and try again.";
  return "";
}
