import type { Edition } from "@/lib/theme";

// Home's hero is a CSS background (globals.css, `.hero`), so scripts that have
// to wait for it need its file names. Keep both in step.

/** File-name suffix per media query; no match is the plain file. */
export const HERO_CROPS = [
  ["(max-width: 719px)", "-sm"],
  ["(min-width: 1489px)", "-wide"],
] as const;

export const HERO_PLATE = "/art/vanguard";
const HERO_CUTOUT = "/art/vanguard-cut";

/** What goes before and after the crop's suffix in a file name. */
export const HERO_FILES = {
  light: ["-print", ".webp"],
  dark: ["-night", ".avif"],
  comic: ["-comic", ".webp"],
} as const satisfies Record<Edition, unknown>;

/** The hero's two files in one edition, for the current screen. */
export function heroFiles(edition: Edition): string[] {
  const crop = HERO_CROPS.find(([query]) => window.matchMedia(query).matches)?.[1] ?? "";
  const end = HERO_FILES[edition].join(crop);
  return [HERO_PLATE + end, HERO_CUTOUT + end];
}
