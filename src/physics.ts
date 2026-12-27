import { stageInfo, weather, thornPosition } from "./campaign.ts";
import { districts, terrain, lesson } from "./story.ts";
import {
  candidate,
  randomStream,
  type Layout,
  type Point,
  type Stroke,
} from "./routes.ts";
export type { Point, Stroke };
export type Body = Point & {
  vx: number;
  vy: number;
  time: number;
  hits: number;
  miss: number;
  energy: number;
  fed: boolean;
  soaked: boolean;
};
export const levels: Layout[] = [];
export function spawn(i: number): Body {
  return {
    x: 133,
    y: levels[i].floor[0][2] - 16,
    vx: 190,
    vy: 0,
    time: 0,
    hits: 0,
    miss: -1,
    energy: 100,
    fed: false,
    soaked: false,
  };
}
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export function length(s: Stroke) {
  return s.p.reduce((n, b, i) => (i ? n + distance(b, s.p[i - 1]) : 0), 0);
}
export function closest(body: Point, a: Point, b: Point) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = Math.min(
    1,
    Math.max(
      0,
      ((body.x - a.x) * x + (body.y - a.y) * y) / (x * x + y * y || 1),
    ),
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
export function step(i: number, body: Body, lines: Stroke[]) {
  const { floor, showers, stars, hazards, radius } = levels[i];
  let nearest = 62,
    wind: Point | undefined,
    heat = false;
  for (const { k, p } of lines)
    if (k === 1 || k === 2)
      for (let j = 1; j < p.length; j++) {
        const a = p[j - 1],
          b = p[j],
          c = closest(body, a, b),
          d = distance(c, body);
        if (k === 1 && d < 46) heat = true;
        if (
          k === 2 &&
          d < nearest &&
          (b.x <= a.x || (body.x >= a.x - 2 && body.x <= b.x + 2))
        ) {
          nearest = d;
          const l = distance(a, b) || 1;
          wind = {
            x: (260 * (b.x - a.x)) / l + (c.x - body.x) * 2,
            y: (260 * (b.y - a.y)) / l + (c.y - body.y) * 9,
          };
        }
      }
  if (wind) {
    body.vx = wind.x;
    body.vy = wind.y;
  } else {
    body.vx += (190 - body.vx) * dt * 6;
    body.vy = heat ? -412 : body.vy + 550 * dt;
  }
  const { gust, swing, limit } = levels[i];
  if (limit && body.time > limit)
    return "The bell rang before Flicker arrived. Smooth the bends and keep the route short.";
  const push = gust && body.x > gust.x && body.x < gust.end ? gust.force : 0;
  body.x += (body.vx + push) * dt;
  body.y += body.vy * dt;
  body.time += dt;
  // Resolve the circle against the upper side of each solid segment.
  function collide(a: Point, b: Point) {
    const c = closest(body, a, b),
      d = distance(body, c);
    if (d >= 16 || body.y > c.y + 1 || d < 0.001) return;
    const nx = (body.x - c.x) / d,
      ny = (body.y - c.y) / d;
    if (ny > -0.28) return;
    body.x += nx * (16 - d);
    body.y += ny * (16 - d);
    const v = Math.min(0, nx * body.vx + ny * body.vy);
    body.vx -= nx * v;
    body.vy -= ny * v;
  }
  for (const [x, end, y] of floor) collide({ x, y }, { x: end, y });
  for (const { k, p } of lines)
    if (!k) for (let j = 1; j < p.length; j++) collide(p[j - 1], p[j]);
  const wet =
    showers.some(([left, right]) => body.x > left && body.x < right) &&
    roof(body.x, lines) > body.y - 16;
  const { bowl, curtains, drain } = levels[i];
  if (drain) {
    body.energy -=
      dt * (drain * Math.abs(body.vx + push) + 4 + (wet ? 142 : 0));
    body.soaked ||= wet;
    for (const stroke of lines) {
      if (
        stroke.k !== 4 ||
        !bowl ||
        body.fed ||
        !stroke.p.some((pt) => distance(pt, bowl) < 34)
      )
        continue;
      if (
        stroke.p.some(
          (b, j, p) => j > 0 && distance(body, closest(body, p[j - 1], b)) < 32,
        )
      ) {
        body.energy = Math.min(100, body.energy + 64);
        body.fed = true;
      }
    }
    if (body.energy <= 0)
      return body.soaked
        ? "Rain drained the flame. Cover the full width of the rain with white."
        : bowl && !body.fed
          ? "Flicker faded. Connect the green bowl to your route with a vine."
          : "Flicker ran out of light. Try a shorter route.";
    for (const x of curtains ?? []) {
      if (Math.abs(body.x - x) > 6) continue;
      const open = lines.some(
        (s) =>
          s.k === 5 &&
          s.p.some((b, j, p) => {
            if (!j) return false;
            const a = p[j - 1];
            return (
              (a.x - x) * (b.x - x) <= 0 &&
              Math.abs(
                a.y + ((x - a.x) * (b.y - a.y)) / (b.x - a.x || 1) - body.y,
              ) < 48
            );
          }),
      );
      if (!open)
        return "The shadow closed. Draw violet across the curtain at the height of your flight.";
    }
  } else if (wet)
    return "Rain reached Flicker. Draw a white roof above the shower.";
  for (const obstacle of hazards)
    if (distance(thornPosition(obstacle, swing ?? 0, body.time), body) < 36)
      return "A thorn caught Flicker. Bend your path around the pink spikes.";
  const next = stars[body.hits];
  if (next) {
    if (distance(next, body) <= radius) body.hits++;
    else if (body.x > next.x + radius) {
      body.miss = body.hits;
      return (
        "You missed gold spark " +
        (body.hits + 1) +
        ". Follow your faint trail and adjust the curve."
      );
    }
  }
  if (
    body.hits === stars.length &&
    Math.hypot(body.x - 1135, body.y - floor.at(-1)![2] + 22) < 53
  )
    return "lit";
  if (body.y > 615 || body.x > 1270 || body.x < 0 || body.time > 14)
    return "Flicker missed the diya. Adjust your path and try again.";
  return "";
}

export function simulate(index: number, strokes: Stroke[]) {
  const body = spawn(index),
    trace: Point[] = [];
  let result = "";
  while (!result) {
    result = step(index, body, strokes);
    trace.push({ x: body.x, y: body.y });
  }
  return { trace, result };
}
// Browser pointer events subdivide strokes and may round them to whole pixels.
export function sampledPath(strokes: Stroke[]) {
  return strokes.map(({ k, p }) => ({
    k,
    p: p.flatMap((b, m) => {
      if (!m) return [b];
      const a = p[m - 1];
      return Array.from({ length: 4 }, (_, z) => ({
        x: Math.round(a.x + ((b.x - a.x) * (z + 1)) / 4),
        y: Math.round(a.y + ((b.y - a.y) * (z + 1)) / 4),
      }));
    }),
  }));
}
// Keep a layout only if the same fixed-step solver used in play can finish it.
export function generate(
  index: number,
  seed: number,
  difficulty: number,
  leg = 0,
) {
  const rng = randomStream(seed);
  const [title, shape, flags] = stageInfo(index, leg) ?? ["Practice", 0, ""];
  const mirrored = leg > 0 && rng() < 0.55;
  for (let attempt = 0; attempt < 128; attempt++) {
    const map = candidate(districts[shape].shape, seed, difficulty, rng);
    const roll = (a: number, b: number) => Math.round(a + rng() * (b - a));
    if (index >= 6) return (levels[index] = lesson(index, map));
    terrain(map, shape, roll);
    map.name = leg === 0 ? districts[index].name : title;
    map.mirrored = mirrored;
    weather(map, flags, roll);
    if (leg === 3 && difficulty > 0) map.radius -= 4;
    levels[index] = map;
    const { trace, result } = simulate(index, map.guide);
    if (result !== "lit" || trace.some((p) => p.y < 146 || p.y > 565)) continue;
    const at = (x: number) => trace.find((p) => p.x >= x)!;
    if (flags.includes("vine")) {
      const anchor = at(
        shape === 1
          ? roll(548, 590)
          : shape === 3
            ? roll(523, 645)
            : roll(482, 609),
      );
      map.bowl = {
        x: anchor.x + roll(-55, 55),
        y: anchor.y > 348 ? anchor.y - 135 : anchor.y + 137,
      };
      map.guide.push({ k: 4, p: [map.bowl, anchor] });
    }
    map.drain = map.bowl ? 0.111 : 0.065;
    if (flags.includes("time") && difficulty > 0)
      map.limit =
        Math.ceil(trace.length * dt * (difficulty === 1 ? 1.19 : 1.1) * 10) /
        10;
    map.curtains =
      shape === 4
        ? [roll(350, 425), roll(764, 837)]
        : flags.includes("gate")
          ? [shape === 5 ? (map.reverse ? 414 : 801) : roll(438, 708)]
          : [];
    for (const x of map.curtains) {
      const { y } = at(x);
      map.guide.push({
        k: 5,
        p: [
          { x: x - 36, y },
          { x: x + 36, y },
        ],
      });
    }
    map.stock = Array.from({ length: 6 }, (_, k) =>
      Math.ceil(
        map.guide.filter((s) => s.k === k).reduce((n, s) => n + length(s), 0) *
          [1.56, 1.27, 1.14][difficulty],
      ),
    );
    for (const { k, p } of map.guide) {
      if (k === 0) map.stars.push(at(p[1].x));
      if (k === 1) map.stars.push(at(p[0].x + (shape === 5 ? 42 : 86)));
      if (k === 2) for (const pt of p.slice(1, -1)) map.stars.push(at(pt.x));
    }
    map.stars.sort((a, b) => a.x - b.x);
    if (difficulty > 0) {
      for (const star of map.stars) {
        if (index === 0 && leg === 0 && difficulty === 1 && map.hazards.length)
          break;
        const sign = star.y < 340 ? 1 : -1;
        const h = {
          x: star.x,
          y: star.y + sign * (difficulty === 1 ? 94 : 77),
        };
        if (
          trace.every((p) => distance(h, p) > 51 + (map.swing ?? 0) * 0.45) &&
          map.floor.every(([x, end, y]) => h.x < x || h.x > end || h.y < y - 25)
        )
          map.hazards.push(h);
      }
    }
    if (
      map.bowl &&
      [...map.stars, ...map.hazards].some((p) => distance(p, map.bowl!) < 62)
    )
      continue;
    if (map.swing && !map.hazards.length) {
      const center = at(610);
      map.hazards.push({
        x: 610,
        y: center.y > 340 ? center.y - 122 : center.y + 122,
      });
    }
    if (
      simulate(index, map.guide).result === "lit" &&
      simulate(index, sampledPath(map.guide)).result === "lit"
    )
      return map;
  }
  throw Error("No playable layout");
}
