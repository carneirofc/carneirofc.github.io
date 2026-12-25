import Link from "next/link";
import { LocaleSwitch } from "@/components/locale-switch";
import { NavLinks } from "@/components/nav-links";
import { PicturesSwitch } from "@/components/pictures-switch";
import { EditionPicker } from "@/components/edition-picker";
import { PICTURES_TURN } from "@/lib/art";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

const CHECK_EDITION =
  "document.querySelector(`.edition-picker [value=${document.documentElement.dataset.theme}]`).checked = true";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const switchTo = getDictionary(locale === "en" ? "pt-br" : "en").switchToThisLocale;
  const pagesBesidesHome = [
    { href: localePath(locale, "/projects/"), label: t.nav.projects },
    { href: localePath(locale, "/about/"), label: t.nav.about },
    { href: localePath(locale, "/blog/"), label: t.nav.blog },
    { href: localePath(locale, "/contact/"), label: t.nav.contact },
  ];

  return (
    <header className="site-header page">
      <Link
        href={localePath(locale, "/")}
        className="wordmark"
        aria-label={`carneirofc, ${t.nav.home}`}
      >
        carneirofc
      </Link>
      <nav aria-label={t.nav.ariaLabel} className="site-nav">
        <NavLinks items={pagesBesidesHome} />
      </nav>
      <div className="site-tools">
        <LocaleSwitch label={switchTo.label} ariaLabel={switchTo.ariaLabel} />
        {PICTURES_TURN && <PicturesSwitch {...t.nav.pictures} />}
        <EditionPicker {...t.nav.edition} />
        <script dangerouslySetInnerHTML={{ __html: CHECK_EDITION }} />
      </div>
    </header>
  );
}
