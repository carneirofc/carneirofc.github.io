import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { Depth } from "@/components/depth";
import { EyesPlate } from "@/components/eyes-plate";
import { JsonLd } from "@/components/json-ld";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { FeaturedProjects } from "@/components/project-panel";
import { ART } from "@/lib/art";
import { DEPTH } from "@/lib/depth-art";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { formatDate, getAllPosts } from "@/lib/posts";
import { homeJsonLd } from "@/lib/structured-data";

export function HomePage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const [latest] = getAllPosts(locale);

  return (
    <>
      <JsonLd data={homeJsonLd(locale)} />

      {/* The splash: art only. The plate is a CSS background, not an <img>: it is
          the LCP image, so it can't be lazy, and an eager hidden <img> would load
          every edition. */}
      <div aria-hidden className="hero page">
        <Panel className="hero-panel" art={<div className="hero-plate" />}>
          <Depth scene={DEPTH.vanguard} />
        </Panel>
        {/* Her horns, blade and grip again, unclipped, over the frame. */}
        <div className="hero-breakout" />
      </div>

      <div className="tier-intro page">
        <Panel className="intro">
          <section className="panel-text">
            <h1 className="intro-headline">{t.home.headline}</h1>
            <p>{t.home.intro}</p>
            <div className="actions">
              <Link href={localePath(locale, "/projects/")} className="button button-pink">
                {t.home.seeProjects}
              </Link>
              <Link href={localePath(locale, "/contact/")} className="button button-cyan">
                {t.home.contactMe}
              </Link>
            </div>
          </section>
        </Panel>
        <Panel className="intro-art" art={<Plate place={ART.home.intro} />} />
        {latest && (
          <Panel live className="intro-post">
            <section className="panel-text">
              <h2 className="title-md">{t.home.latestPosts}</h2>
              <p>
                <Link href={latest.permalink} className="post-link card-link">
                  {latest.title}
                </Link>
                <time dateTime={latest.date} className="muted">
                  {formatDate(latest.date, locale)}
                </time>
              </p>
              <Link href={localePath(locale, "/blog/")} className="link">
                {t.home.allPosts}
                <LuArrowRight aria-hidden className="leads-on" />
              </Link>
            </section>
          </Panel>
        )}
      </div>

      <div className="eyes">
        <Panel className="eyes-panel" art={<EyesPlate />} />
      </div>

      <section className="page home-projects">
        <div className="section-head">
          <h2 className="title-lg">{t.home.featuredProjects}</h2>
          <Link href={localePath(locale, "/projects/")} className="link">
            {t.home.allProjects}
            <LuArrowRight aria-hidden className="leads-on" />
          </Link>
        </div>
        <FeaturedProjects locale={locale} heading="h3" limit={3} />
      </section>
    </>
  );
}
