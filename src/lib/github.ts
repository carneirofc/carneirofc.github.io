import { z } from "zod";

export const GITHUB_USER = "carneirofc";

// The subset of GET /users/{user}/repos the project cards read. Zod strips the
// rest of the (large) payload.
export const githubRepoSchema = z.object({
  name: z.string(),
  full_name: z.string(),
  stargazers_count: z.number().int().nonnegative(),
  language: z.string().nullable(),
  pushed_at: z.iso.datetime(),
  archived: z.boolean(),
  fork: z.boolean(),
  private: z.boolean(),
});
export type GitHubRepo = z.infer<typeof githubRepoSchema>;

export const githubReposSchema = z.array(githubRepoSchema);

const REPO_HREF = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/;

/** Repo name for a plain `github.com/{owner}/{repo}` link; null for anything else. */
export function repoFromHref(href: string): string | null {
  const match = REPO_HREF.exec(href);
  return match && match[1] === GITHUB_USER ? (match[2] ?? null) : null;
}

const API_ORIGIN = "https://api.github.com";
const NEXT_LINK = /<([^>]+)>;\s*rel="next"/;
// The account has more than 100 public repos; cap the walk so a runaway Link
// header can't burn the rate limit.
const MAX_PAGES = 5;
// For the whole walk. Next kills a page that takes over 60 s to prerender.
const TIMEOUT_MS = 10_000;

// Set in CI only, to lift the 60 requests/hour limit that shared runner IPs
// exhaust. Never use a NEXT_PUBLIC_ name here: Next inlines those into the
// client bundle. scripts/check-output-secrets.mjs checks out/ for the value.
const tokenSchema = z.string().min(1).optional().catch(undefined);

/** One attempt at the user's public repos. Throws on any failure. */
export async function fetchPublicRepos(user: string = GITHUB_USER): Promise<GitHubRepo[]> {
  const token = tokenSchema.parse(process.env.GITHUB_TOKEN);
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const headers = {
    Accept: "application/vnd.github+json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const repos: GitHubRepo[] = [];
  let url: string | undefined =
    `${API_ORIGIN}/users/${encodeURIComponent(user)}/repos?per_page=100&type=public`;
  for (let page = 0; url && page < MAX_PAGES; page++) {
    // The next page's URL comes from a response header, and the token goes with it.
    if (new URL(url).origin !== API_ORIGIN) throw new Error("GitHub API paginated off-origin");
    const res: Response = await fetch(url, { headers, signal });
    if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);
    repos.push(...githubReposSchema.parse(await res.json()));
    url = NEXT_LINK.exec(res.headers.get("link") ?? "")?.[1];
  }
  // `type=public` already excludes them; filter anyway so that a token with
  // more access can never surface a private repo.
  return repos.filter((repo) => !repo.private);
}

let repos: Promise<GitHubRepo[] | null> | undefined;

/**
 * The user's public repos, or null when GitHub can't be reached or answers with
 * something unexpected: stats are optional and must not fail the build. Memoized,
 * so all the cards a build worker renders share one fetch.
 */
export function getPublicRepos(): Promise<GitHubRepo[] | null> {
  repos ??= fetchPublicRepos().catch((error: unknown) => {
    const reason = error instanceof Error ? error.message : "unknown error";
    console.warn(`GitHub stats left out of this build: ${reason}`);
    return null;
  });
  return repos;
}
