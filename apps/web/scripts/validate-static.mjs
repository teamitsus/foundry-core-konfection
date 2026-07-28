import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const outputPath = resolve(process.cwd(), "out", "index.html");
const html = await readFile(outputPath, "utf8");

const requiredText = [
  "core",
  "an understatement.",
  "Stil içeriden başlar.",
  "İlk koleksiyon hazırlanıyor",
  "pıt pıt kapalı",
  "Core Fabric Index",
  "Fit Lab",
  "Second Line System",
];

for (const text of requiredText) {
  if (!html.includes(text)) {
    throw new Error(`Static export is missing required text: ${text}`);
  }
}

const forbiddenPatterns = [
  { label: "email input", pattern: /type=["']email["']/i },
  { label: "payment form", pattern: /<form\b/i },
  {
    label: "external analytics script",
    pattern: /googletagmanager|google-analytics|segment\.com/i,
  },
];

for (const { label, pattern } of forbiddenPatterns) {
  if (pattern.test(html)) {
    throw new Error(`Static export unexpectedly contains ${label}`);
  }
}

console.log("Static preview validation passed");
