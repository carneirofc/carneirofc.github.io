import "server-only";

import { LuCode, LuHistory, LuStar } from "react-icons/lu";
import { getPublicRepos } from "@/lib/github";
import { htmlLang, type Locale } from "@/lib/locale";

const ICON = "h-3.5 w-3.5 shrink-0";

// An absolute month: "3 days ago" would be wrong soon after the build.
function monthAndYear(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(htmlLang[locale], {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/**
 * Stars, language and last push for one repo, as of the build (ADR 0013).
 * Renders nothing when GitHub was unreachable or doesn't list the repo.
 */
export async function RepoStats({
  repo,
  locale,
  labels,
}: {
  repo: string;
  locale: Locale;
  labels: { stars: string; updated: string };
}) {
  const data = (await getPublicRepos())?.find((r) => r.name === repo);
  if (!data) return null;

  return (
    <div className="cyber-muted flex min-h-5 flex-wrap items-center gap-x-4 gap-y-1 text-ui-xs">
      <span className="inline-flex items-center gap-1">
        <LuStar aria-hidden className={ICON} />
        {data.stargazers_count}
        <span className="sr-only">{labels.stars}</span>
      </span>
      {data.language && (
        <span className="inline-flex items-center gap-1">
          <LuCode aria-hidden className={ICON} />
          {data.language}
        </span>
      )}
      <span className="inline-flex items-center gap-1">
        <LuHistory aria-hidden className={ICON} />
        {labels.updated}{" "}
        <time dateTime={data.pushed_at.slice(0, 7)}>{monthAndYear(data.pushed_at, locale)}</time>
      </span>
    </div>
  );
}
