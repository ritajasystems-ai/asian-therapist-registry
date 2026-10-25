import { readFileSync } from "node:fs";

const html = readFileSync(process.argv[2] ?? "tmp-search.html", "utf8");
const matches = [...html.matchAll(/https:\/\/[^"'\\]+clinician-photos[^"'\\]*/g)];
const uniq = [...new Set(matches.map((m) => m[0]))];
console.log(uniq.join("\n") || "(none)");
