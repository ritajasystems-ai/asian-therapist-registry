import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const dir = ".next/server/app/blog";
const src = readFileSync("src/app/(main)/blog/posts.ts", "utf8");

// Split on top-level post objects: each starts with `    slug: "`
const blocks = src.split(/\n  \{\n/).slice(1);

const posts = [];
for (const b of blocks) {
  const slug = b.match(/^\s*slug:\s*"([^"]+)"/)?.[1];
  const order = b.match(/^\s*seriesOrder:\s*(\d+),/m)?.[1];
  if (slug && order !== undefined) posts.push({ slug, order: Number(order) });
}
posts.sort((a, b) => a.order - b.order);

const total = posts.length - 1;
console.log(`Series posts: ${posts.length} (pillar + ${total} parts)\n`);

let ok = 0;
for (const p of posts) {
  const file = join(dir, `${p.slug}.html`);
  if (!existsSync(file)) { console.log(`MISSING  ${p.slug}`); continue; }
  const h = readFileSync(file, "utf8");
  const label = p.order === 0 ? "Series guide" : `Part ${p.order} of ${total}`;
  const checks = {
    label: h.includes(label),
    faqSchema: h.includes("FAQPage"),
    seriesSchema: h.includes("CreativeWorkSeries"),
    canonical: h.includes(`rel="canonical" href="https://www.asiantherapist.app/blog/${p.slug}"`),
    clinicianCta: h.includes("Create your free listing"),
    faqSection: h.includes("Common questions"),
  };
  const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
  if (!failed.length) { ok++; console.log(`OK       ${p.order === 0 ? "pillar" : `part ${p.order}`}  ${p.slug}`); }
  else console.log(`FAIL     ${p.slug} -> ${failed.join(", ")} (expected "${label}")`);
}

// Pillar must link every part
const pillarHtml = readFileSync(join(dir, "building-private-practice-asian-psychologist.html"), "utf8");
const missingLinks = posts.filter((p) => p.order !== 0 && !pillarHtml.includes(p.slug));
console.log(`\nPillar links to all parts: ${missingLinks.length === 0 ? "yes" : "NO -> " + missingLinks.map((p) => p.slug).join(", ")}`);
console.log(`${ok}/${posts.length} pages passed`);
