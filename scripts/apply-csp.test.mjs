import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { applyCsp, applyToDirectory } from "./apply-csp.mjs";

const page = (head, body = "") =>
  `<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>`;
const sha256 = (text) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;
const policyOf = (html) => /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1];
const directive = (html, name) =>
  policyOf(html)
    .split("; ")
    .find((part) => part.startsWith(`${name} `))
    .slice(name.length + 1)
    .split(" ");

test("hashes every executable inline script, once", () => {
  const html = applyCsp(
    page(
      "<script>a()</script>",
      '<script>b("é")</script><script>a()</script><script src="/x.js"></script>',
    ),
  );
  assert.deepEqual(directive(html, "script-src"), ["'self'", sha256("a()"), sha256('b("é")')]);
});

test("leaves data blocks out and keeps modules and import maps in", () => {
  const html = applyCsp(
    page(
      '<script type="application/ld+json">{"a":1}</script>' +
        '<script type="module">m()</script><script type="importmap">{}</script>' +
        '<script type="Text/JavaScript">t()</script>',
    ),
  );
  assert.deepEqual(directive(html, "script-src"), ["'self'", ...["m()", "{}", "t()"].map(sha256)]);
});

test("hashes the text the browser sees, with newlines normalised", () => {
  const html = applyCsp(page("<script>a()\r\nb()</script>"));
  assert.ok(directive(html, "script-src").includes(sha256("a()\nb()")));
});

test("the policy is strict", () => {
  const html = applyCsp(page("<script>a()</script>"));
  assert.deepEqual(directive(html, "default-src"), ["'none'"]);
  assert.deepEqual(directive(html, "base-uri"), ["'none'"]);
  assert.deepEqual(directive(html, "form-action"), ["'none'"]);
  assert.ok(!directive(html, "script-src").some((source) => source.startsWith("'unsafe")));
  assert.match(html, /<meta name="referrer" content="strict-origin-when-cross-origin"\/>/);
});

test("lets Next fetch the RSC payloads of linked pages", () => {
  assert.deepEqual(directive(applyCsp(page("")), "connect-src"), ["'self'"]);
});

test("allows inline style attributes, but no Google Fonts files or stylesheet", () => {
  const html = applyCsp(page(""));
  assert.deepEqual(directive(html, "font-src"), ["'self'"]);
  assert.deepEqual(directive(html, "style-src"), ["'self'", "'unsafe-inline'"]);
});

test("goes after a leading charset, otherwise first in <head>", () => {
  assert.match(
    applyCsp(page('<meta charSet="utf-8"/><script>a()</script>')),
    /<head><meta charSet="utf-8"\/><meta http-equiv="Content-Security-Policy"/,
  );
  assert.match(
    applyCsp(page('<script>a()</script><meta charset="utf-8">')),
    /<head><meta http-equiv="Content-Security-Policy"/,
  );
});

test("rejects what the policy would block", () => {
  assert.throws(() => applyCsp(page("", '<a onclick="a()">x</a>')), /event handler onclick/);
  assert.throws(() => applyCsp(page("", '<a href=" javascript:a()">x</a>')), /javascript: URL/);
  assert.throws(
    () => applyCsp(page('<script src="https://example.com/x.js"></script>')),
    /another origin/,
  );
  assert.throws(
    () => applyCsp(page('<script src="//example.com/x.js"></script>')),
    /another origin/,
  );
});

test("rejects pages it cannot cover", () => {
  assert.throws(() => applyCsp("<p>no head</p>"), /no <head> tag/);
  assert.throws(() => applyCsp("<script>a()</script><head></head>"), /no <head> tag/);
  assert.throws(() => applyCsp(applyCsp(page(""))), /already has a policy/);
});

test("covers nested pages, and fails naming the bad one or on an empty directory", (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), "csp-"));
  t.after(() => rmSync(dir, { recursive: true }));
  assert.throws(() => applyToDirectory(dir), /no HTML files/);

  mkdirSync(path.join(dir, "blog"));
  writeFileSync(path.join(dir, "index.html"), page(""));
  writeFileSync(path.join(dir, "blog", "index.html"), page("<script>a()</script>"));
  assert.equal(applyToDirectory(dir), 2);
  assert.ok(policyOf(readFileSync(path.join(dir, "blog", "index.html"), "utf8")));

  writeFileSync(path.join(dir, "blog", "bad.html"), "<p>bad</p>");
  writeFileSync(path.join(dir, "index.html"), page(""));
  writeFileSync(path.join(dir, "blog", "index.html"), page(""));
  assert.throws(() => applyToDirectory(dir), /blog.bad\.html: no <head> tag/);
});
