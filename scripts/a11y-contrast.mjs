/**
 * Quick WCAG contrast check for design tokens in globals.css (light + dark).
 * Run: npm run a11y:contrast
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");

function parseHexPairs() {
  const light = {};
  const dark = {};
  let mode = "light";
  let darkMediaDepth = 0;
  for (const line of css.split("\n")) {
    if (line.includes("@media (prefers-color-scheme: dark)")) {
      mode = "dark";
      darkMediaDepth = 0;
      continue;
    }
    if (mode === "dark") {
      darkMediaDepth += (line.match(/\{/g) ?? []).length;
      darkMediaDepth -= (line.match(/\}/g) ?? []).length;
      if (darkMediaDepth < 0) {
        mode = "light";
        darkMediaDepth = 0;
        continue;
      }
    }
    if (line.includes(".dark") || line.includes('[data-theme="dark"]')) mode = "dark";
    const m = line.match(/^\s*(--[\w-]+):\s*(#[0-9A-Fa-f]{3,8})\s*;/);
    if (!m) continue;
    const [, key, hex] = m;
    if (mode === "dark") dark[key] = hex;
    else light[key] = hex;
  }
  return { light, dark };
}

function hexToRgb(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance([r, g, b]) {
  const f = (c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(fg, bg) {
  const L1 = relLuminance(hexToRgb(fg));
  const L2 = relLuminance(hexToRgb(bg));
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

const PAIRS = [
  ["text on ground", "--text-primary", "--ground"],
  ["secondary on ground", "--text-secondary", "--ground"],
  ["muted on ground", "--text-muted", "--ground"],
  ["primary on surface", "--text-primary", "--surface"],
  ["link on surface", "--link", "--surface"],
  ["on-accent-soft on teal-50", "--on-accent-soft", "--teal-50"],
  ["accent-fg on teal-50 (filter header)", "--accent-fg", "--teal-50"],
  ["active tab label", "--teal-800", "--surface"],
  ["teal button text", "#ffffff", "--teal-700"],
  ["verified badge", "--badge-verified-fg", "--badge-verified-bg"],
];

const { light, dark } = parseHexPairs();
let failed = 0;

function check(label, tokens, theme) {
  console.log(`\n${theme.toUpperCase()}`);
  for (const [name, fgKey, bgKey] of PAIRS) {
    const fg = fgKey.startsWith("#") ? fgKey : tokens[fgKey];
    const bg = bgKey.startsWith("#") ? bgKey : tokens[bgKey];
    if (!fg || !bg) {
      console.log(`  skip ${name}: missing ${fgKey} or ${bgKey}`);
      continue;
    }
    const ratio = contrast(fg, bg);
    const aa = ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA-large" : "FAIL";
    const ok = aa !== "FAIL";
    if (!ok) failed++;
    console.log(`  ${ok ? "✓" : "✗"} ${name}: ${ratio.toFixed(2)} (${aa})`);
  }
}

check("tokens", light, "light");
check("tokens", { ...light, ...dark }, "dark (prefers-color-scheme)");

if (failed) {
  console.error(`\n${failed} pair(s) below WCAG AA for normal text.`);
  process.exit(1);
}
console.log("\nAll checked pairs pass WCAG AA (or AA-large where noted).");
