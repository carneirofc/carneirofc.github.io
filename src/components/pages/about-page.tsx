import { Career, Chapter } from "@/components/career";
import { JsonLd } from "@/components/json-ld";
import { MDXContent } from "@/components/mdx-content";
import { NextPage } from "@/components/next-page";
import { Opener } from "@/components/opener";
import { ProfileLinks } from "@/components/profile-links";
import { ART } from "@/lib/art";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getAbout } from "@/lib/posts";
import { aboutJsonLd } from "@/lib/structured-data";

const SKILL_GROUPS = ["languages", "web", "platform", "devsecops", "cloud", "data_ai"] as const;

export function AboutPage({ locale }: { locale: Locale }) {
  const about = getAbout(locale);
  const t = getDictionary(locale);

  return (
    <>
      <JsonLd data={aboutJsonLd(locale)} />
      <Opener place={ART.pages.about} title={about.name}>
        <p>{about.headline}</p>
        <ProfileLinks locale={locale} />
      </Opener>

      <div className="page section">
        <article className="prose sidehead">
          <MDXContent code={about.content} components={{ Career, Chapter }} />
          <h2 id="skills">{t.about.skillsTitle}</h2>
          <dl className="skills not-prose">
            {SKILL_GROUPS.map((key) => (
              <div key={key}>
                <dt>{t.about.skills[key]}</dt>
                <dd>{about.skills[key].join(", ")}</dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
      <NextPage locale={locale} to="blog" />
    </>
  );
}
