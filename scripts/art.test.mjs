import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { EYES } from "../src/lib/art.ts";
import { HERO_CROPS, HERO_FILES } from "../src/lib/hero-art.ts";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const isInPublic = (file) => existsSync(new URL(`../public${file}`, import.meta.url));

test("the eyes are as wide in the CSS as the sources in EYES assume", () => {
  const [, width] = /\.eyes-panel \.plate img \{\s*width: calc\(100% \+ (\d+)px\)/.exec(css) ?? [];
  assert.equal(Number(width), EYES.overhang);
});

test("the hero files that scripts load are the ones the CSS shows", () => {
  const crops = ["", ...HERO_CROPS.map(([, suffix]) => suffix)];
  const files = ["/art/vanguard", "/art/vanguard-cut"].flatMap((plate) =>
    Object.values(HERO_FILES).flatMap((parts) => crops.map((crop) => plate + parts.join(crop))),
  );
  assert.deepEqual(
    files.filter((file) => !css.includes(`url("${file}")`)),
    [],
  );
  assert.deepEqual(
    files.filter((file) => !isInPublic(file)),
    [],
  );
});
