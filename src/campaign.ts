import type { Layout, Point } from "./routes.ts";
// Each district alternates different topologies. Modifiers combine across the journey.
export const stages = [
  ["First light", 0, ""],
  ["Broken tiles", 1, "wind"],
  ["Twin chimneys", 3, "moving"],
  ["The bell tower", 0, "time wind"],
  ["Empty stalls", 1, "vine"],
  ["The kite market", 0, "vine moving"],
  ["Silk and spice", 3, "vine wind"],
  ["Closing time", 1, "vine time moving"],
  ["Rain on the roofs", 2, "rain"],
  ["The flooded arcade", 1, "rain wind"],
  ["A torn awning", 5, "rain moving"],
  ["Cloudburst", 2, "rain time vine wind"],
  ["The banyan roots", 3, "vine"],
  ["The spillway", 2, "vine moving wind"],
  ["The deep descent", 5, "vine time"],
  ["The rising well", 3, "rain vine wind moving"],
  ["A violet door", 4, "gate"],
  ["A fractured mirror", 0, "gate moving wind"],
  ["Hall of echoes", 1, "gate vine time"],
  ["The eclipse", 4, "gate rain wind moving"],
  ["The river gate", 5, "gate rain vine"],
  ["Floating lanterns", 2, "gate vine time moving"],
  ["The last ascent", 3, "gate vine rain time wind"],
  ["The ceremonial diya", 5, "gate rain vine time wind moving"],
] as const;
export const perDistrict = 4;
export const total = stages.length;
export const stageInfo = (district: number, leg: number) =>
  stages[district * perDistrict + leg];
export function weather(
  map: Layout,
  flags: string,
  roll: (a: number, b: number) => number,
) {
  if (!flags.includes("rain")) {
    map.showers = [];
    map.guide = map.guide.filter((s) => s.k !== 3);
  } else if (!map.showers.length) {
    const left = roll(292, 392),
      right = roll(686, 804);
    for (const start of [left, right]) {
      const end = start + roll(104, 141);
      map.showers.push([start, end]);
      map.guide.push({
        k: 3,
        p: [
          { x: start - 18, y: 138 },
          { x: end + 18, y: 141 },
        ],
      });
    }
  }
  if (flags.includes("wind")) {
    const x = roll(300, 710);
    map.gust = {
      x,
      end: x + roll(170, 260),
      force: (roll(0, 1) ? 1 : -1) * [22, 46, 72][map.difficulty],
    };
  }
  map.swing = flags.includes("moving") ? [0, 27, 39][map.difficulty] : 0;
}
export function thornPosition(obstacle: Point, amp: number, time: number) {
  return {
    x: obstacle.x,
    y: obstacle.y + amp * Math.sin(time * 2.8 + obstacle.x),
  };
}
export function puzzleHint(map: Layout) {
  const parts = [];
  if (map.gust) parts.push(map.gust.force < 0 ? "Headwind" : "Tailwind");
  if (map.swing) parts.push("Moving thorns");
  if (map.limit) parts.push("Timed flight");
  if (map.bowl) parts.push("Feed the vine");
  if (map.curtains?.length) parts.push("Open violet gates");
  if (map.showers.length) parts.push("Shelter the rain");
  return parts.join("  ·  ");
}
