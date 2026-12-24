"use client";

import { useEffect, useRef } from "react";
import { LuBlend, LuMoon, LuNewspaper } from "react-icons/lu";
import { heroFiles } from "@/lib/hero-art";
import { changePlates } from "@/lib/press";
import { THEME_COOKIE, THEME_COOKIE_ATTRIBUTES, themeSchema, type Edition } from "@/lib/theme";

const LOOK = {
  light: { icon: LuNewspaper, plate: ".edition-print img" },
  dark: { icon: LuMoon, plate: ".edition-night img" },
  comic: { icon: LuBlend, plate: ".edition-comic img" },
} as const;

/** A choice is likely: start loading that edition's art for this screen. */
function warmUp(edition: Edition) {
  for (const plate of document.querySelectorAll(".plate")) {
    const box = plate.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) continue;
    const img = plate.querySelector<HTMLImageElement>(LOOK[edition].plate);
    if (img) img.loading = "eager"; // a hidden lazy image never loads
  }
  if (document.querySelector(".hero")) {
    for (const src of heroFiles(edition)) new Image().src = src;
  }
}

function choose(edition: Edition, option: HTMLElement) {
  const box = option.getBoundingClientRect();
  const from = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  changePlates(edition, from, () => {
    document.documentElement.dataset.theme = edition;
  });
  document.cookie = THEME_COOKIE + "=" + edition + THEME_COOKIE_ATTRIBUTES;
}

/**
 * Print, night or comic. The state is drawn from `html[data-theme]`, which is
 * set before first paint; `checked` is set by a script next to this group
 * (site-header.tsx), so React must not render it. Until `data-live` is set the
 * head script (site-shell.tsx) answers the choice.
 */
export function EditionPicker({
  label,
  options,
}: {
  label: string;
  options: Record<Edition, { name: string; label: string }>;
}) {
  const group = useRef<HTMLDivElement>(null);
  useEffect(() => group.current?.setAttribute("data-live", ""), []);

  return (
    <div ref={group} role="radiogroup" aria-label={label} className="edition-picker">
      {themeSchema.options.map((edition) => {
        const Icon = LOOK[edition].icon;
        return (
          <label key={edition} className={`panel edition-option pick-${edition}`}>
            <input
              type="radio"
              name="edition"
              value={edition}
              aria-label={options[edition].label}
              autoComplete="off" // or a reload restores the old choice
              onChange={(event) => choose(edition, event.currentTarget)}
              onKeyDown={(event) => {
                // A held arrow key would flash the page several times a second.
                if (event.repeat && event.key.startsWith("Arrow")) event.preventDefault();
                // Radios ignore Enter; needed where Ctrl+arrow moves focus without choosing.
                if (event.key === "Enter") event.currentTarget.click();
              }}
              onPointerEnter={() => warmUp(edition)}
              onFocus={() => warmUp(edition)}
            />
            <Icon aria-hidden />
            <span className="edition-label">{options[edition].name}</span>
          </label>
        );
      })}
    </div>
  );
}
