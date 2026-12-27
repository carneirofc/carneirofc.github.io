import { NextPage } from "@/components/next-page";
import { Opener } from "@/components/opener";
import { FeaturedProjects, ProjectLinks } from "@/components/project-panel";
import { Screenshot } from "@/components/screenshot";
import { ART } from "@/lib/art";
import { getDictionary, type Locale } from "@/lib/i18n";

export function ProjectsPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const rest = t.projects.entries.filter((project) => !(project.name in ART.projects));

  return (
    <>
      <Opener place={ART.pages.projects} title={t.projects.title}>
        <p>{t.projects.description}</p>
      </Opener>

      <section className="page section" aria-label={t.projects.featured}>
        <FeaturedProjects locale={locale} heading="h2" />
      </section>

      <section className="page section">
        <h2 className="title-lg">{t.projects.more}</h2>
        <ul className="project-index">
          {rest.map((project) => (
            <li key={project.name} className="live">
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <ProjectLinks project={project} locale={locale} />
              <Screenshot of={project} />
            </li>
          ))}
        </ul>
      </section>
      <NextPage locale={locale} to="about" />
    </>
  );
}
