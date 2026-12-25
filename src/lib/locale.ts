import { z } from "zod";

export const locales = ["en", "pt-br"] as const;
export const localeSchema = z.enum(locales);
export type Locale = z.infer<typeof localeSchema>;

export const defaultLocale: Locale = "en";

export const htmlLang: Record<Locale, string> = {
  en: "en",
  "pt-br": "pt-BR",
};

export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  "pt-br": "pt_BR",
};

export function localePath(locale: Locale, path: string): string {
  return locale === "en" ? path : `/pt-br${path}`;
}

export const localizedPathSchema = z.object({ locale: localeSchema, path: z.string() });
export type LocalizedPath = z.infer<typeof localizedPathSchema>;

export function alternatePath(pathname: string): LocalizedPath {
  const isNotFoundPage = pathname.startsWith("/_not-found");
  if (isNotFoundPage) return { locale: "pt-br", path: "/pt-br/" };
  if (pathname === "/pt-br" || pathname.startsWith("/pt-br/")) {
    return { locale: "en", path: pathname.replace(/^\/pt-br/, "") || "/" };
  }
  return { locale: "pt-br", path: pathname === "/" ? "/pt-br/" : `/pt-br${pathname}` };
}
