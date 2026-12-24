import { LuGithub, LuLinkedin, LuMail } from "react-icons/lu";
import { getAbout } from "@/lib/posts";
import type { Locale } from "@/lib/i18n";

/** Email, GitHub and LinkedIn, in the order the contact page recommends. */
export function ProfileLinks({ locale }: { locale: Locale }) {
  const { email, links } = getAbout(locale);
  return (
    <ul className="profile-links">
      <li>
        <a href={`mailto:${email}`} className="link">
          <LuMail aria-hidden />
          {email}
        </a>
      </li>
      <li>
        <a href={links.github} target="_blank" rel="noopener noreferrer" className="link">
          <LuGithub aria-hidden />
          GitHub
        </a>
      </li>
      <li>
        <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="link">
          <LuLinkedin aria-hidden />
          LinkedIn
        </a>
      </li>
    </ul>
  );
}
