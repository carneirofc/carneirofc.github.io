import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./check-output-secrets.mjs", import.meta.url));

function run(t, content) {
  const dir = mkdtempSync(path.join(tmpdir(), "secrets-"));
  t.after(() => rmSync(dir, { recursive: true }));
  mkdirSync(path.join(dir, "nested"));
  writeFileSync(path.join(dir, "nested", "page.txt"), content);
  const env = { ...process.env, GITHUB_TOKEN: "test-token-value" };
  return spawnSync(process.execPath, [SCRIPT, dir], { env, encoding: "utf8" });
}

test("passes when the token is absent", (t) => {
  assert.equal(run(t, "nothing here").status, 0);
});

test("fails on a leak, naming the file but not the token", (t) => {
  const { status, stderr } = run(t, "x test-token-value y");
  assert.equal(status, 1);
  assert.match(stderr, /page\.txt/);
  assert.doesNotMatch(stderr, /test-token-value/);
});
