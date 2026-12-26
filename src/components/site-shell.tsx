import { display, mono, text } from "@/app/fonts";
import { getDictionary, htmlLang, type Locale } from "@/lib/i18n";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HERO_CROPS, HERO_FILES, HERO_PLATE } from "@/lib/hero-art";
import { PICTURES_TURN } from "@/lib/art";
import { LiveCards } from "@/components/live-cards";
import { PicturesTurner } from "@/components/pictures-turner";
import {
  PICTURES_COOKIE,
  THEME_COOKIE,
  THEME_COOKIE_ATTRIBUTES,
  THEME_COOKIE_PATTERN,
} from "@/lib/theme";
import "@/app/globals.css";

const themeInitScript = `
(() => {
  try {
    const match = document.cookie.match(new RegExp(${JSON.stringify(THEME_COOKIE_PATTERN)}));
    const stored = match ? match[1] : null;
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const resolved = stored || preferred;
    document.documentElement.setAttribute("data-theme", resolved);
    document.addEventListener("change", ({ target }) => {
      if (!target.closest(".edition-picker:not([data-live])")) return;
      document.documentElement.dataset.theme = target.value;
      document.cookie = "${THEME_COOKIE}=" + target.value + "${THEME_COOKIE_ATTRIBUTES}";
    });
    const { dataset } = document.documentElement;
    if (/(?:^|; )${PICTURES_COOKIE}=paused(?:;|$)/.test(document.cookie)) dataset.pictures = "paused";
    document.addEventListener("click", ({ target }) => {
      if (!target.closest(".pictures-switch")) return;
      dataset.pictures = dataset.pictures === "paused" ? "turning" : "paused";
      document.cookie = "${PICTURES_COOKIE}=" + dataset.pictures + "${THEME_COOKIE_ATTRIBUTES}";
    });
    if (/^\\/(pt-br\\/)?$/.test(location.pathname)) {
      const crop = ${JSON.stringify(HERO_CROPS)}.find(([query]) => matchMedia(query).matches);
      const plate = new Image();
      const show = () => document.documentElement.classList.remove("hero-loading");
      document.documentElement.classList.add("hero-loading");
      plate.fetchPriority = "high";
      plate.src = "${HERO_PLATE}" + ${JSON.stringify(HERO_FILES)}[resolved].join(crop ? crop[1] : "");
      plate.decode().then(show, show);
    }
  } catch {}
})();
`;

export function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={htmlLang[locale]} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${display.variable} ${text.variable} ${mono.variable}`}>
        <a href="#main" className="skip-link">
          {getDictionary(locale).nav.skipToContent}
        </a>
        <SiteHeader locale={locale} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter locale={locale} />
        <LiveCards />
        {PICTURES_TURN && <PicturesTurner label={getDictionary(locale).nav.turnPicture} />}
      </body>
    </html>
  );
}
