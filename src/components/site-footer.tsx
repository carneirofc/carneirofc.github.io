import { LuGithub, LuLinkedin, LuMail, LuRss } from "react-icons/lu";
import { feedPath } from "@/lib/feed";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getAbout } from "@/lib/posts";

const SITE_SOURCE = "https://github.com/carneirofc/carneirofc.github.io";

export function SiteFooter({ locale }: { locale: Locale }) {
  const about = getAbout(locale);
  const t = getDictionary(locale);

  return (
    <footer className="site-footer page">
      <ul className="footer-links">
        <li>
          <a href={`mailto:${about.email}`} className="link">
            <LuMail aria-hidden />
            {about.email}
          </a>
        </li>
        <li>
          <a href={about.links.github} target="_blank" rel="noopener noreferrer" className="link">
            <LuGithub aria-hidden />
            GitHub
          </a>
        </li>
        <li>
          <a href={about.links.linkedin} target="_blank" rel="noopener noreferrer" className="link">
            <LuLinkedin aria-hidden />
            LinkedIn
          </a>
        </li>
        <li>
          <a href={feedPath(locale)} className="link">
            <LuRss aria-hidden />
            {t.footer.rss}
          </a>
        </li>
        <li>
          <a href={SITE_SOURCE} target="_blank" rel="noopener noreferrer" className="link">
            {t.footer.source}
          </a>
        </li>
      </ul>
      <p className="muted">
        © {new Date().getFullYear()} {about.name}. {t.footer.rightsReserved} {t.footer.artCredit}
      </p>
    </footer>
  );
}
