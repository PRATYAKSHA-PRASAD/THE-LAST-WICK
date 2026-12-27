import { levels, step, spawn, length } from "./src/physics.ts";
import assert from "node:assert/strict";
for (const [i, l] of levels.entries()) {
  const lines = l.guide.map(([k, x, y, u, v]) => ({
    k,
    p: [
      { x, y },
      { x: u, y: v },
    ],
  }));
  function run(strokes) {
    let q = spawn(i),
      result = "";
    while (!result) result = step(i, q, strokes);
    console.log(i + 1, result, Math.round(q.x), Math.round(q.y));
    return result;
  }
  assert.equal(run(lines), "lit");
  for (const s of lines) {
    assert(length(s) <= l.stock[s.k]);
    assert.notEqual(run(lines.filter((t) => t !== s)), "lit");
  }
}
