import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { ART } from "@/lib/art";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

/** The last panel of a page: a glimpse of the next one, and the way there. */
export function NextPage({ locale, to }: { locale: Locale; to: keyof typeof ART.next }) {
  const t = getDictionary(locale);
  return (
    <nav className="next-page page live" aria-label={t.nav.nextPage}>
      <Panel className="next-page-text">
        <div className="panel-text">
          <Link href={localePath(locale, `/${to}/`)} className="next-page-link title-lg">
            {t[to].title}
            <LuArrowRight aria-hidden className="leads-on" />
          </Link>
        </div>
      </Panel>
      <Panel className="next-page-art" art={<Plate place={ART.next[to]} />} />
    </nav>
  );
}
