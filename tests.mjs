import { sampledPath } from "./src/physics.ts";
import assert from "node:assert/strict";
import { generate, simulate, length } from "./src/physics.ts";
import { randomStream } from "./src/routes.ts";
import { pattern } from "./src/pattern.ts";
const rng = randomStream(872348),
  petals = new Set(),
  styles = new Set();
for (let difficulty = 0; difficulty < 3; difficulty++) {
  for (let chapter = 0; chapter < 6; chapter++) {
    let reversed = 0,
      freehand = 0,
      trivial = 0;
    for (let seed = 0; seed < 240; seed++) {
      const id = Math.floor(rng() * 4294967296);
      const map = generate(chapter, id, difficulty, seed % 4);
      assert.deepEqual(generate(chapter, id, difficulty, seed % 4), map);
      reversed += Number(map.reverse);
      const solution = simulate(chapter, map.guide);
      assert.equal(solution.result, "lit");
      assert.notEqual(simulate(chapter, []).result, "lit");
      for (let k = 0; k < 6; k++) {
        const used = map.guide
          .filter((s) => s.k === k)
          .reduce((sum, s) => sum + length(s), 0);
        assert(used <= map.stock[k]);
        if (
          used &&
          simulate(
            chapter,
            map.guide.filter((s) => s.k !== k),
          ).result === "lit"
        )
          trivial++;
      }
      const jitter = () => rng() * 16 - 8;
      const wobbly = map.guide.map(({ k, p }) => {
        const pts = p.map(({ x, y }) => ({ x: x + jitter(), y: y + jitter() }));
        const samples = [pts[0]];
        for (let n = 1; n < pts.length; n++) {
          const a = pts[n - 1],
            b = pts[n];
          for (let j = 1; j <= 12; j++) {
            const wave = 3 * Math.sin((j * Math.PI) / 6);
            samples.push({
              x: a.x + ((b.x - a.x) * j) / 12,
              y: a.y + ((b.y - a.y) * j) / 12 + wave,
            });
          }
        }
        return { k, p: samples };
      });
      freehand += Number(simulate(chapter, wobbly).result === "lit");
      const record = [[...map.guide, { k: 6, p: solution.trace }]];
      const motif = pattern(record);
      assert.deepEqual(pattern(record), motif);
      petals.add(motif.petals);
      styles.add(motif.style);
    }
    console.log({ difficulty, chapter, reversed, freehand, trivial });

    assert(freehand >= 190);
    assert.equal(trivial, 0);
    assert(reversed > 40 && reversed < 195);
  }
}
assert.equal(petals.size, 5);
assert.equal(styles.size, 4);

for (let i = 6; i < 9; i++)
  assert.equal(simulate(i, generate(i, 0, 0).guide).result, "lit");
const lesson = generate(8, 0, 0);
assert.equal(simulate(8, sampledPath(lesson.guide)).result, "lit");
for (let k = 0; k < 6; k++)
  assert.notEqual(simulate(8, lesson.guide.filter(s => s.k !== k)).result, "lit");

// Former Expert failure caused by rounding a thermal near a stepwell ledge.
const regression = generate(3, 150923527, 2, 3);
assert.equal(simulate(3, sampledPath(regression.guide)).result, "lit");
