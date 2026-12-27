import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Use the exact Vite output, including the versioned JS, styles and fonts.
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => (entry.parentPath + "/" + entry.name).replaceAll("\\", "/").slice(5))
  .filter(path => path !== "sw.js")
  .sort();
const hash = createHash("sha256");
const worker = readFileSync("worker.js", "utf8");
hash.update(worker);
for (const file of files) hash.update(file).update(readFileSync("dist/" + file));
const version = hash.digest("hex").slice(0, 12);
writeFileSync("dist/sw.js",
  `const version = "${version}";\nconst files = ${JSON.stringify(files)};\n` + worker);
