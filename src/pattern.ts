import { randomStream, type Stroke } from "./routes.ts";
// The same winning strokes and sampled flights always reproduce the same textile.
export function pattern(book: Stroke[][]) {
  let mark = 2166136261;
  for (const lines of book)
    for (const { k, p } of lines) {
      mark = Math.imul(mark ^ k, 16777619);
      for (const pt of p)
        mark = Math.imul(
          mark ^ (Math.round(pt.x) * 1024 + Math.round(pt.y)),
          16777619,
        );
    }
  const random = randomStream(mark);
  const petals = 6 + 2 * Math.floor(random() * 5);
  const style = Math.floor(random() * 4);
  const [base, accent, light] = [
    ["#92244c", "#ff9656", "#ffe49c"],
    ["#006066", "#53ead5", "#ffef9b"],
    ["#583297", "#da93ff", "#ffd059"],
    ["#a13c14", "#ffcf45", "#fffad0"],
    ["#163d86", "#62cfff", "#ff9eb4"],
  ][Math.floor(random() * 5)];
  return {
    petals,
    style,
    base,
    accent,
    light,
    bend: random() * 0.38 + 0.3,
    waves: 1 + Math.floor(random() * 3),
    mark: mark >>> 0,
  };
}
