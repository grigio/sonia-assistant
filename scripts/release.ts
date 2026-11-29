#!/usr/bin/env bun
/**
 * `bun run release <version>` — bump the version in package.json, the only file that
 * carries it by hand (the harness UI stamps it into the page at startup).
 *
 * The tag and the release itself are still the maintainer's job — this only edits the
 * file, and `tests/unit/version.test.ts` guards the version's shape on CI.
 *
 *   bun run release 0.3.0
 */

import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../src/config";

const raw = (process.argv[2] ?? "").replace(/^v/, "");
if (!/^\d+\.\d+\.\d+$/.test(raw)) {
  console.error(`usage: bun run release <major.minor.patch>   (got ${JSON.stringify(raw)})`);
  process.exit(1);
}

/** Replace the first match of `re` in `file`, returning what stood there before. */
function bump(file: string, re: RegExp, replacer: (before: string) => string): string {
  const abs = path.join(ROOT, file);
  const text = fs.readFileSync(abs, "utf-8");
  const m = re.exec(text);
  if (!m) throw new Error(`${file}: no match for ${re}`);
  const before = m[1] ?? m[0];
  fs.writeFileSync(abs, text.replace(re, replacer(before)));
  return before;
}

const jsonVer = /"version"\s*:\s*"([^"]+)"/;

const changes: [string, string, string][] = [
  ["package.json", bump("package.json", jsonVer, () => `"version": "${raw}"`), raw],
];

for (const [file, before, after] of changes) {
  console.log(`${file}: ${before} → ${after}`);
}
console.log(`\nNext: git commit -am "release: v${raw}" && git tag v${raw}`);
