export type Point = { x: number; y: number };
export type Stroke = { k: number; p: Point[] };
export type Layout = {
  gust?: { x: number; end: number; force: number };
  swing?: number;
  limit?: number;
  mirrored?: boolean;
  bowl?: Point;
  curtains?: number[];
  drain?: number;
  name: string;
  floor: number[][];
  showers: number[][];
  stock: number[];
  guide: Stroke[];
  stars: Point[];
  hazards: Point[];
  radius: number;
  seed: number;
  difficulty: number;
  reverse: boolean;
};
export const modes = ["Relaxed", "Adventure", "Expert"];
export function randomStream(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function candidate(
  chapter: number,
  seed: number,
  difficulty: number,
  random: () => number,
): Layout {
  const roll = (a: number, b: number) => Math.round(a + random() * (b - a));
  const reverse = random() < 0.5;
  const floor: number[][] = [],
    showers: number[][] = [],
    guide: Stroke[] = [];
  const path = (k: number, ...pairs: number[]) => {
    const p: Point[] = [];
    for (let j = 0; j < pairs.length; j += 2)
      p.push({ x: pairs[j], y: pairs[j + 1] });
    guide.push({ k, p });
  };
  function shield(x: number, width: number) {
    showers.push([x, x + width]);
    const y = roll(147, 183);
    path(3, x - 20, y, x + width + 20, y + roll(-12, 12));
  }
  function bridge(x: number, y: number, end: number, h: number) {
    const mid = roll(x + 90, end - 90);
    const bend = (random() < 0.5 ? -1 : 1) * roll(28, 55);
    path(0, x - 18, y, mid, (y + h) / 2 + bend, end + 18, h);
  }
  function thermal(x: number, y: number) {
    path(1, x, y - 3, x + roll(-7, 7), y - roll(64, 88));
  }
  if (chapter === 0) {
    const start = roll(425, 520),
      lift = roll(105, 155);
    if (reverse) {
      const edge = roll(235, 300),
        landing = roll(620, 710),
        end = roll(936, 1005),
        height = start - lift,
        goal = height + roll(-54, 85);
      floor.push(
        [0, edge, start],
        [edge + 150, landing, height],
        [end, 1280, goal],
      );
      thermal(edge - 29, start);
      bridge(landing, height, end, goal);
    } else {
      const edge = roll(220, 292),
        land = roll(555, 640),
        launch = land + roll(145, 195),
        height = start + roll(-55, 18);
      floor.push(
        [0, edge, start],
        [land, launch, height],
        [launch + 145, 1280, height - lift],
      );
      bridge(edge, start, land, height);
      thermal(launch - 35, height);
    }
  } else if (chapter === 1) {
    const edge = roll(210, 285),
      end = roll(960, 1015),
      start = roll(335, 515),
      goal = roll(300, 490);
    floor.push([0, edge, start], [end, 1280, goal]);
    const count = difficulty + 2,
      pts = [edge - 15, start - 16];
    for (let j = 1; j <= count; j++) {
      const high = (j % 2 === 1) !== reverse;
      pts.push(
        Math.round(edge + ((end - edge) * j) / (count + 1)) + roll(-22, 22),
        high ? roll(236, 307) : roll(408, 514),
      );
    }
    path(2, ...pts, end + 22, goal - 22);
    shield(roll(300, 382), roll(118, 205));
    shield(roll(648, 735), roll(114, 196));
  } else {
    const start = roll(465, 520),
      edge = roll(200, 245);
    if (!reverse) {
      const land = roll(440, 507),
        launch = land + roll(115, 153),
        h = start + roll(-35, 12),
        goal = roll(300, 459);
      floor.push([0, edge, start], [land, launch, h], [1010, 1280, goal]);
      bridge(edge, start, land, h);
      thermal(launch - 28, h);
      path(
        2,
        launch + 25,
        h - 185,
        launch + 135,
        roll(235, 298),
        887,
        roll(410, 495),
        1033,
        goal - 24,
      );
      shield(launch + 48, roll(98, 128));
      shield(870, 102);
    } else {
      const landing = roll(642, 696),
        end = landing + 122,
        h = roll(362, 445),
        goal = h + roll(-86, 54);
      floor.push([0, edge, start], [landing, end, h], [1020, 1280, goal]);
      thermal(edge - 28, start);
      path(
        2,
        edge + 24,
        start - 185,
        370,
        roll(395, 475),
        510,
        roll(239, 279),
        landing + 18,
        h - 22,
      );
      shield(300, roll(92, 130));
      shield(501, roll(85, 130));
      bridge(end, h, 1020, goal);
    }
  }
  const stock = [0, 0, 0, 0];
  for (const s of guide)
    for (let j = 1; j < s.p.length; j++)
      stock[s.k] += Math.hypot(
        s.p[j].x - s.p[j - 1].x,
        s.p[j].y - s.p[j - 1].y,
      );
  return {
    name: ["The Forgotten Courtyard", "The Monsoon Alley", "The Last Rangoli"][
      chapter
    ],
    floor,
    showers,
    stock: stock.map((n) => Math.ceil(n * [1.5, 1.23, 1.11][difficulty])),
    guide,
    stars: [],
    hazards: [],
    radius: [57, 43, 31][difficulty],
    seed,
    difficulty,
    reverse,
  };
}
