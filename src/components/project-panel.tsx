import { LuArrowUpRight, LuBookOpen } from "react-icons/lu";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { RepoStats } from "@/components/repo-stats";
import { ART } from "@/lib/art";
import { repoFromHref } from "@/lib/github";
import { getDictionary, type Locale, type ProjectEntry } from "@/lib/i18n";

/** Source and docs links, plus GitHub stats when the entry is one repo. */
export function ProjectLinks({ project, locale }: { project: ProjectEntry; locale: Locale }) {
  const repo = repoFromHref(project.href);
  return (
    <div className="project-links">
      <a href={project.href} target="_blank" rel="noopener noreferrer" className="link card-link">
        {project.linkLabel}
        <span className="sr-only">: {project.name}</span>
        <LuArrowUpRight aria-hidden className="leads-out" />
      </a>
      {project.docsHref && (
        <a href={project.docsHref} target="_blank" rel="noopener noreferrer" className="link">
          <LuBookOpen aria-hidden />
          {project.docsLabel}
          <span className="sr-only">: {project.name}</span>
        </a>
      )}
      {repo && (
        <RepoStats repo={repo} locale={locale} labels={getDictionary(locale).projects.stats} />
      )}
    </div>
  );
}

/**
 * The featured projects in tiers of three: a full-width band, then two unequal
 * panels (globals.css, `.featured`). A `limit` that is a multiple of three
 * keeps the last tier full.
 */
export function FeaturedProjects({
  locale,
  heading,
  limit,
}: {
  locale: Locale;
  heading: "h2" | "h3";
  limit?: number;
}) {
  const Heading = heading;
  const { entries } = getDictionary(locale).projects;
  const featured = Object.entries(ART.projects)
    .slice(0, limit)
    .map(([name, place]) => {
      const project = entries.find((entry) => entry.name === name);
      if (!project) throw new Error(`art.ts features "${name}", which i18n.ts does not list`);
      return { project, place };
    });
  return (
    <div className="featured">
      {featured.map(({ project, place }) => (
        <Panel key={project.name} live className="project-panel" art={<Plate place={place} />}>
          <article className="project-label">
            <Heading className="title-md">{project.name}</Heading>
            <p>{project.description}</p>
            <ProjectLinks project={project} locale={locale} />
          </article>
        </Panel>
      ))}
    </div>
  );
}
