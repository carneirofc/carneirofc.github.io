import { LuGithub, LuLinkedin } from "react-icons/lu";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { ART } from "@/lib/art";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getAbout } from "@/lib/posts";

export function ContactPage({ locale }: { locale: Locale }) {
  const { email, links } = getAbout(locale);
  const t = getDictionary(locale);

  return (
    <div className="contact page">
      <Panel className="contact-text">
        <div className="panel-text">
          <h1 className="title-lg">{t.contact.title}</h1>
          <p>{t.contact.description}</p>
          <a href={`mailto:${email}`} className="link contact-email">
            {email}
          </a>
          <div className="actions">
            <a
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-cyan"
            >
              <LuGithub aria-hidden />
              GitHub
            </a>
            <a
              href={links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-cyan"
            >
              <LuLinkedin aria-hidden />
              LinkedIn
            </a>
          </div>
        </div>
      </Panel>
      <Panel className="contact-art" art={<Plate place={ART.pages.contact} eager />} />
    </div>
  );
}
