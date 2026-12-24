#!/usr/bin/env node
/**
 * Build gate: the build's GITHUB_TOKEN (src/lib/github.ts) must not appear in
 * out/, which is published as is. Does nothing when no token is set.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const token = z.string().min(1).optional().catch(undefined).parse(process.env.GITHUB_TOKEN);
if (!token) {
  console.log("check-output-secrets: no GITHUB_TOKEN set, nothing to check.");
  process.exit(0);
}

const outDir = path.resolve(process.argv[2] ?? fileURLToPath(new URL("../out", import.meta.url)));
const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.join(entry.parentPath, entry.name));
if (files.length === 0) {
  console.error(`check-output-secrets: ${outDir} is empty — run \`next build\` first.`);
  process.exit(1);
}

const leaks = files.filter((file) => readFileSync(file).includes(token));
if (leaks.length > 0) {
  console.error("check-output-secrets: GITHUB_TOKEN found in the published output:\n");
  for (const file of leaks) console.error(`  ${path.relative(outDir, file)}`);
  process.exit(1);
}

console.log(`check-output-secrets: ${files.length} file(s) clean.`);
