"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Header links; the current section is marked with `aria-current`. */
export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname() ?? "/";
  return items.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      className="nav-link"
      aria-current={pathname === href ? "page" : pathname.startsWith(href) ? "true" : undefined}
    >
      {label}
    </Link>
  ));
}
