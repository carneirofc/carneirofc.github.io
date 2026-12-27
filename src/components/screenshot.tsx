import type { ProjectEntry } from "@/lib/i18n";
import { screenshotFiles, THUMBNAIL } from "@/lib/screenshots";

export function Screenshot({ of: { screenshot } }: { of: ProjectEntry }) {
  if (!screenshot) return null;
  const { full, thumbnail } = screenshotFiles(screenshot.name);
  return (
    <figure className="screenshot">
      <a href={full} target="_blank" rel="noopener">
        <picture>
          <img
            src={thumbnail}
            alt={screenshot.alt}
            {...THUMBNAIL}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </a>
    </figure>
  );
}
