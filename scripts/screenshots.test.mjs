import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { screenshotFiles, screenshotNameSchema } from "../src/lib/screenshots.ts";

test("every screenshot has its full picture and its thumbnail", () => {
  const files = screenshotNameSchema.options.flatMap((name) =>
    Object.values(screenshotFiles(name)),
  );
  assert.deepEqual(
    files.filter((file) => !existsSync(new URL(`../public${file}`, import.meta.url))),
    [],
  );
});
