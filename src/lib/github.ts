import { z } from "zod";

export const GITHUB_USER = "carneirofc";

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

export function repoFromHref(href: string): string | null {
  const match = REPO_HREF.exec(href);
  return match && match[1] === GITHUB_USER ? (match[2] ?? null) : null;
}

const API_ORIGIN = "https://api.github.com";
const NEXT_LINK = /<([^>]+)>;\s*rel="next"/;
const MAX_PAGES = 5;
const WHOLE_WALK_TIMEOUT_MS = 10_000;

const tokenSchema = z.string().min(1).optional().catch(undefined);

export async function fetchPublicRepos(user: string = GITHUB_USER): Promise<GitHubRepo[]> {
  const token = tokenSchema.parse(process.env.GITHUB_TOKEN);
  const signal = AbortSignal.timeout(WHOLE_WALK_TIMEOUT_MS);
  const headers = {
    Accept: "application/vnd.github+json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const repos: GitHubRepo[] = [];
  let url: string | undefined =
    `${API_ORIGIN}/users/${encodeURIComponent(user)}/repos?per_page=100&type=public`;
  for (let page = 0; url && page < MAX_PAGES; page++) {
    if (new URL(url).origin !== API_ORIGIN) throw new Error("GitHub API paginated off-origin");
    const res: Response = await fetch(url, { headers, signal });
    if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);
    repos.push(...githubReposSchema.parse(await res.json()));
    url = NEXT_LINK.exec(res.headers.get("link") ?? "")?.[1];
  }
  return repos.filter((repo) => !repo.private);
}

let repos: Promise<GitHubRepo[] | null> | undefined;

export function getPublicRepos(): Promise<GitHubRepo[] | null> {
  repos ??= fetchPublicRepos().catch((error: unknown) => {
    const reason = error instanceof Error ? error.message : "unknown error";
    console.warn(`GitHub stats left out of this build: ${reason}`);
    return null;
  });
  return repos;
}
