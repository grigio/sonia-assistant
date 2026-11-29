/**
 * package.json is the one file that carries the version by hand — `bun run release`
 * is its only writer. This guards against an empty or malformed read (a broken file
 * would otherwise only show up when the harness stamps the version into the page).
 */
import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../../src/config";

describe("version", () => {
  test("package.json carries a semver version", () => {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8")) as {
      version?: unknown;
    };
    expect(String(data.version ?? "")).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
