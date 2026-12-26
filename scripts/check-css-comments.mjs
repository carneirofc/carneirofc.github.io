#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { Input } from "postcss";
import tokenizer from "postcss/lib/tokenize";
import { DIRECTIVE } from "../eslint-rules/no-comments.mjs";

function* comments(input) {
  const tokens = tokenizer(input);
  while (!tokens.endOfFile()) {
    const [type, text, offset] = tokens.nextToken();
    if (type === "comment") yield { body: text.slice(2, -2), offset };
  }
}

function violations(file) {
  const input = new Input(readFileSync(file, "utf8"), { from: file });
  return [...comments(input)]
    .filter(({ body }) => !DIRECTIVE.test(body))
    .map(({ offset }) => {
      const { line, col } = input.fromOffset(offset);
      return `${file}:${line}:${col}`;
    });
}

const cssInRepository = () =>
  execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "*.css"],
    { encoding: "utf8" },
  )
    .split("\0")
    .filter((file) => file && existsSync(file));

const named = process.argv.slice(2);
const files = named.length > 0 ? named : cssInRepository();
if (files.length === 0) {
  console.error("check-css-comments: no CSS files found.");
  process.exit(1);
}

const found = files.flatMap(violations);
if (found.length > 0) {
  console.error("check-css-comments: no comments, let names, tests and CONTEXT.md explain:\n");
  for (const place of found) console.error(`  ${place}`);
  process.exit(1);
}

console.log(`check-css-comments: ${files.length} file(s) clean.`);
