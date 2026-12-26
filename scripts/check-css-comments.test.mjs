import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./check-css-comments.mjs", import.meta.url));

function run(t, css) {
  const dir = mkdtempSync(path.join(tmpdir(), "css-comments-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = path.join(dir, "page.css");
  writeFileSync(file, css);
  return spawnSync(process.execPath, [SCRIPT, file], { encoding: "utf8" });
}

test("fails on a comment, naming its place", (t) => {
  const { status, stderr } = run(t, ".a {\n  color: red; /* why */\n}\n");
  assert.equal(status, 1);
  assert.match(stderr, /page\.css:2:15$/m);
});

test("finds comments inside values, selectors and at-rules", (t) => {
  const css = ".a /* 1 */ .b { margin: calc(1px /* 2 */ + 2px); }\n@media /* 3 */ print {}\n";
  assert.equal(run(t, css).stderr.match(/page\.css:/g)?.length, 3);
});

test("accepts comment marks inside strings and urls", (t) => {
  const css = '@source "../**/*.{ts,tsx}";\n.a { background: url(/a/*b*/c.png); }\n';
  assert.equal(run(t, css).status, 0);
});

test("accepts tool directives and licences", (t) => {
  const css = "/*! @license MIT */\n/* prettier-ignore */\n.a { color: red; }\n";
  assert.equal(run(t, css).status, 0);
});
