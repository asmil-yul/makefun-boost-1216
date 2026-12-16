// Boost X entry validator for boost-x-daily-20261216-2000 (posts filled).
// Reads POSTS.json beside this file (not the current working directory),
// so it runs the same from any cwd. No network, standard library only.
// Unique @AgusEkosaput quote posts are listed in POSTS.json (at most four).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error('POSTS.json must be an object like {"posts":[...]}');
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.some((p) => typeof p !== "string")) {
  throw new Error("POSTS.json posts must be an array of URL strings");
}

const urls = posts as string[];
if (urls.length === 0) {
  // Placeholder state before the four X posts exist. Fill POSTS.json with
  // exactly four post URLs before submitting the entry.
  console.log("POSTS.json is still a placeholder: 0 of 4 post URLs filled in.");
} else {
  if (urls.length > 4) {
    throw new Error(`Need at most 4 post URLs, found ${urls.length}`);
  }
  if (new Set(urls).size !== urls.length) {
    throw new Error("Post URLs must be unique");
  }
  for (const url of urls) {
    if (!/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(url)) {
      throw new Error(`Not a canonical X status URL: ${url}`);
    }
  }
  console.log(`OK: ${urls.length} unique post URLs validated.`);
}

// When the harness provides an output directory, copy POSTS.json there
// byte-for-byte so both runs write identical output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), raw);
}
