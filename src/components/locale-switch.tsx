"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuLanguages } from "react-icons/lu";
import { alternatePath, htmlLang } from "@/lib/locale";

export function LocaleSwitch({ label, ariaLabel }: { label: string; ariaLabel: string }) {
  const pathname = usePathname() ?? "/";
  const target = alternatePath(pathname);
  const nameStartingWithVisibleLabel = `${label}: ${ariaLabel}`;

  return (
    <Link
      href={target.path}
      className="nav-link"
      aria-label={nameStartingWithVisibleLabel}
      lang={htmlLang[target.locale]}
      hrefLang={htmlLang[target.locale]}
    >
      <LuLanguages aria-hidden />
      {label}
    </Link>
  );
}
