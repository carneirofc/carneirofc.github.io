import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { fetchPublicRepos, repoFromHref } from "../src/lib/github.ts";

const { Response } = globalThis;

const repo = (name, extra = {}) => ({
  name,
  full_name: `carneirofc/${name}`,
  stargazers_count: 3,
  language: "Rust",
  pushed_at: "2026-03-04T05:06:07Z",
  archived: false,
  fork: false,
  private: false,
  ...extra,
});

/** Replace fetch with canned responses and record the calls. */
function mockFetch(t, ...responses) {
  return t.mock.method(globalThis, "fetch", async () => responses.shift()).mock;
}

let savedToken;
beforeEach(() => {
  savedToken = process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_TOKEN;
});
afterEach(() => {
  if (savedToken === undefined) delete process.env.GITHUB_TOKEN;
  else process.env.GITHUB_TOKEN = savedToken;
});

test("follows pagination and drops private repos", async (t) => {
  const link = '<https://api.github.com/user/1/repos?page=2>; rel="next"';
  const fetched = mockFetch(
    t,
    Response.json([repo("a"), repo("hidden", { private: true })], { headers: { link } }),
    Response.json([repo("b")]),
  );
  const names = (await fetchPublicRepos()).map((r) => r.name);
  assert.deepEqual(names, ["a", "b"]);
  assert.equal(fetched.callCount(), 2);
  assert.equal(fetched.calls[0].arguments[1].headers.Authorization, undefined);
  assert.ok(fetched.calls[0].arguments[1].signal, "the request has a timeout");
});

test("never sends the token to another origin", async (t) => {
  process.env.GITHUB_TOKEN = "test-token";
  const link = '<https://api.github.com.example.com/steal>; rel="next"';
  const fetched = mockFetch(t, Response.json([repo("a")], { headers: { link } }));
  await assert.rejects(fetchPublicRepos(), /off-origin/);
  assert.equal(fetched.callCount(), 1);
  assert.equal(fetched.calls[0].arguments[1].headers.Authorization, "Bearer test-token");
});

test("rejects error statuses and unexpected shapes", async (t) => {
  mockFetch(t, new Response("", { status: 403 }), Response.json([{ name: "a" }]));
  await assert.rejects(fetchPublicRepos(), /responded 403/);
  await assert.rejects(fetchPublicRepos(), { name: "ZodError" });
});

test("repoFromHref accepts only this user's repos", () => {
  assert.equal(repoFromHref("https://github.com/carneirofc/x"), "x");
  assert.equal(repoFromHref("https://github.com/other/x"), null);
  assert.equal(repoFromHref("https://github.com/carneirofc/x/tree/main"), null);
});
