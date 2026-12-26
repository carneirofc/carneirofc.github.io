#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";

const REFERRER_POLICY = "strict-origin-when-cross-origin";

const JAVASCRIPT_TYPE =
  /^(?:(?:application|text)\/(?:x-)?(?:java|ecma)script|text\/(?:javascript1\.[0-5]|jscript|livescript))$/;
const EXECUTABLE_TYPES = new Set(["", "module", "importmap", "speculationrules"]);

const URL_ATTRIBUTES = new Set(["href", "src", "action", "formaction", "xlink:href"]);

const attribute = (element, name) => element.attrs.find((attr) => attr.name === name)?.value;

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

function isExecutable(script) {
  const type = (attribute(script, "type") ?? "").trim().toLowerCase();
  return EXECUTABLE_TYPES.has(type) || JAVASCRIPT_TYPE.test(type);
}

function hashOf(script) {
  const text = script.childNodes.map((child) => child.value).join("");
  return `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
}

const isPolicy = (element) =>
  element.tagName === "meta" &&
  attribute(element, "http-equiv")?.toLowerCase() === "content-security-policy";

function blockedBy(element) {
  const problems = [];
  for (const { name, value } of element.attrs) {
    if (name.startsWith("on"))
      problems.push(`inline event handler ${name} on <${element.tagName}>`);
    if (URL_ATTRIBUTES.has(name) && /^\s*javascript:/i.test(value)) {
      problems.push(`javascript: URL on <${element.tagName}>`);
    }
  }
  const src = element.tagName === "script" ? attribute(element, "src") : undefined;
  if (src !== undefined && !/^\/(?!\/)/.test(src))
    problems.push(`script from another origin: ${src}`);
  return problems;
}

export function buildPolicy(scriptHashes) {
  return [
    "default-src 'none'",
    ["script-src 'self'", ...scriptHashes].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
}

export function applyCsp(html) {
  const document = parse(html, { sourceCodeLocationInfo: true });
  const all = [...elements(document)];
  if (all.some(isPolicy)) throw new Error("already has a policy; run on a fresh `next build`");

  const problems = all.flatMap(blockedBy);
  if (problems.length > 0) throw new Error(`the policy would block: ${problems.join("; ")}`);

  const head = all.find((element) => element.tagName === "head");
  if (!head?.sourceCodeLocation?.startTag) throw new Error("no <head> tag");

  const inline = all.filter(
    (element) =>
      element.tagName === "script" &&
      attribute(element, "src") === undefined &&
      isExecutable(element),
  );
  const policy = buildPolicy(new Set(inline.map(hashOf)));

  const first = head.childNodes.find((node) => node.tagName);
  const charset = first?.tagName === "meta" && attribute(first, "charset") !== undefined;
  const offset = charset
    ? first.sourceCodeLocation.endOffset
    : head.sourceCodeLocation.startTag.endOffset;

  const tags =
    `<meta http-equiv="Content-Security-Policy" content="${policy}"/>` +
    `<meta name="referrer" content="${REFERRER_POLICY}"/>`;
  const result = html.slice(0, offset) + tags + html.slice(offset);
  verify(result, policy);
  return result;
}

function verify(html, policy) {
  const all = [...elements(parse(html))];
  const index = all.findIndex(isPolicy);
  const element = all[index];
  if (!element || element.parentNode.tagName !== "head") throw new Error("no policy in <head>");
  if (attribute(element, "content") !== policy) throw new Error("the policy was altered");
  if (all.slice(0, index).some((other) => other.tagName === "script")) {
    throw new Error("a script comes before the policy");
  }
}

export function applyToDirectory(outDir) {
  const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.html?$/i.test(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name));
  if (files.length === 0) throw new Error(`no HTML files in ${outDir}`);

  for (const file of files) {
    try {
      writeFileSync(file, applyCsp(readFileSync(file, "utf8")));
    } catch (error) {
      throw new Error(`${path.relative(outDir, file)}: ${error.message}`, { cause: error });
    }
  }
  return files.length;
}

const isImported = import.meta.main === false;
if (!isImported) {
  const outDir = path.resolve(process.argv[2] ?? fileURLToPath(new URL("../out", import.meta.url)));
  try {
    console.log(`apply-csp: ${applyToDirectory(outDir)} page(s) carry a policy.`);
  } catch (error) {
    console.error(`apply-csp: ${error.message}`);
    process.exit(1);
  }
}
