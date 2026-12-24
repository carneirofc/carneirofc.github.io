"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuLanguages } from "react-icons/lu";
import { alternatePath, htmlLang } from "@/lib/locale";

/**
 * Links to the same page in the other locale. Every route exists in both
 * locales, so the mapping is a pure path transformation. The labels come from
 * the server so the dictionaries stay out of the client bundle.
 */
export function LocaleSwitch({ label, ariaLabel }: { label: string; ariaLabel: string }) {
  const pathname = usePathname() ?? "/";
  const target = alternatePath(pathname);

  return (
    <Link
      href={target.path}
      className="nav-link"
      // The accessible name starts with the visible label (WCAG 2.5.3, label
      // in name) so voice users can say "click PT-BR".
      aria-label={`${label}: ${ariaLabel}`}
      lang={htmlLang[target.locale]}
      hrefLang={htmlLang[target.locale]}
    >
      <LuLanguages aria-hidden />
      {label}
    </Link>
  );
}
