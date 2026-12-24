import Link from "next/link";
import { Opener } from "@/components/opener";
import { ART } from "@/lib/art";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

export function NotFoundPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <Opener place={ART.pages.notFound} title={t.notFound.title}>
      <p>{t.notFound.description}</p>
      <div className="actions">
        <Link href={localePath(locale, "/")} className="button button-pink">
          {t.notFound.home}
        </Link>
        <Link href={localePath(locale, "/projects/")} className="button button-cyan">
          {t.home.seeProjects}
        </Link>
      </div>
    </Opener>
  );
}
