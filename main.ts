// Validator for the Boost X entry (boost-x-daily-20261216-2000).
// POSTS.json sits next to this file; resolving it from import.meta.url
// keeps behaviour identical whatever directory node is launched from.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = dirname(fileURLToPath(import.meta.url));
const text = readFileSync(join(folder, "POSTS.json"), "utf8");
const parsed = JSON.parse(text) as { posts?: unknown };

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json needs a posts array");
}
const list = parsed.posts;
if (list.length < 1 || list.length > 4) {
  throw new Error(`Expected 1 to 4 posts, got ${list.length}`);
}
const seen = new Set<string>();
for (const item of list) {
  if (typeof item !== "string") throw new Error("Every post must be a string");
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(item)) {
    throw new Error(`Bad X status URL: ${item}`);
  }
  if (seen.has(item)) throw new Error(`Duplicate post: ${item}`);
  seen.add(item);
}
console.log(`OK: ${list.length} unique post URLs validated.`);

const target = process.env.MAKEFUN_OUTPUT_DIR;
if (target) {
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, "POSTS.json"), text);
}
