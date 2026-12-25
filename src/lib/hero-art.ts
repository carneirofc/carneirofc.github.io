import type { Edition } from "@/lib/theme";

export const HERO_CROPS = [
  ["(max-width: 719px)", "-sm"],
  ["(min-width: 1489px)", "-wide"],
] as const;

export const HERO_PLATE = "/art/vanguard";
const HERO_CUTOUT = "/art/vanguard-cut";

export const HERO_FILES = {
  light: ["-print", ".webp"],
  dark: ["-night", ".avif"],
  comic: ["-comic", ".webp"],
} as const satisfies Record<Edition, unknown>;

export function heroFiles(edition: Edition): string[] {
  const crop = HERO_CROPS.find(([query]) => window.matchMedia(query).matches)?.[1] ?? "";
  const end = HERO_FILES[edition].join(crop);
  return [HERO_PLATE + end, HERO_CUTOUT + end];
}
