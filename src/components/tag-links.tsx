import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/ui";

/** Links to each tag's /blog/tags/[tag]/ page; renders nothing for no tags. */
export function TagLinks({
  locale,
  tags,
  className,
}: {
  locale: Locale;
  tags: { tag: string; count?: number }[];
  className?: string;
}) {
  if (tags.length === 0) return null;
  return (
    <ul className={cn("tag-links", className)}>
      {tags.map(({ tag, count }) => (
        <li key={tag}>
          <Link href={localePath(locale, `/blog/tags/${tag}/`)} className="link">
            #{tag}
            {count !== undefined && ` (${count})`}
          </Link>
        </li>
      ))}
    </ul>
  );
}
