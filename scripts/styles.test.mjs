import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "postcss";
import { PLACES } from "../src/lib/art.ts";

const REM = 16;
const TOUCH_TARGET = 44;
const READABLE_CONTRAST = 4.5;

const sheet = (name) =>
  parse(readFileSync(new URL(`../src/app/${name}.css`, import.meta.url), "utf8"));
const [globals, press, interactions, picker] = [
  "globals",
  "press",
  "interactions",
  "edition-picker",
].map(sheet);

function conditions(node) {
  const { parent } = node;
  if (!parent || parent.type === "root") return "";
  return `${conditions(parent)} ${parent.type === "atrule" ? parent.params : ""}`;
}

function valueOf(root, selector, property, condition = "") {
  const values = [];
  root.walkDecls(property, (declaration) => {
    const { parent } = declaration;
    if (parent.selectors?.includes(selector) && conditions(parent).includes(condition))
      values.push(declaration.value);
  });
  assert.ok(values.length > 0, `${selector} has no ${property}`);
  return values[0];
}

const lengths = (value) =>
  [...value.matchAll(/(-?[\d.]+)(px|rem)\b/g)].map(
    ([, number, unit]) => Number(number) * (unit === "rem" ? REM : 1),
  );
const channels = (hex) => hex.match(/[\da-f]{2}/gi).map((pair) => parseInt(pair, 16));

function luminance(hex) {
  const [red, green, blue] = channels(hex)
    .map((channel) => channel / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(...colours) {
  const [darker, lighter] = colours.map(luminance).sort((a, b) => a - b);
  return (lighter + 0.05) / (darker + 0.05);
}

test("the eyes strip is clipped without becoming the scroller of its own view timeline", () => {
  assert.equal(valueOf(globals, ".eyes", "overflow"), "clip");
});

test("the two lights of the night press add up to the picture", () => {
  const [shade, lights] = [1, 2].map((plate) =>
    channels(valueOf(press, `.to-dark i:nth-child(${plate})`, "--ink")),
  );
  assert.deepEqual(
    shade.map((channel, index) => channel + lights[index]),
    [255, 255, 255],
  );
});

for (const edition of [":root", '[data-theme="dark"]', '[data-theme="comic"]']) {
  test(`pink words stay readable on the link marker in ${edition}`, () => {
    const marker = valueOf(interactions, edition, "--marker");
    const pink = valueOf(globals, edition, "--pink");
    assert.ok(contrast(marker, pink) >= READABLE_CONTRAST);
  });
}

test("a link's marker starts after its icon and gap", () => {
  const icon = 1;
  const gap = parseFloat(valueOf(globals, ".link", "gap"));
  const inset = `${icon + gap}em`;
  const words = valueOf(interactions, ".link:has(> svg)", "--words");
  assert.equal(words, `calc(100% - ${inset})`);
  assert.equal(
    valueOf(interactions, ".link:has(> svg:not(.leads-on, .leads-out))", "--from-x"),
    inset,
  );
});

test("a lifted or pressed button still takes clicks where it rested", () => {
  const [border] = lengths(valueOf(globals, ".button", "border"));
  const [lift] = lengths(valueOf(interactions, ".button:hover", "translate"));
  const [drop] = lengths(valueOf(interactions, ".button:active", "translate"));
  const reach = (root, state) => Math.min(...lengths(valueOf(root, `${state}::before`, "inset")));

  assert.equal(reach(interactions, ".button:hover"), lift - border);
  assert.equal(reach(globals, ".button:active"), -(drop + border));
  assert.equal(reach(interactions, ".button:active"), -(drop - lift + border));
});

test("the last panel's art never outgrows its plate", () => {
  const wide = "(min-width: 720px)";
  const column = Math.max(
    ...lengths(valueOf(globals, ".next-page", "grid-template-columns", wide)),
  );
  const [slant] = lengths(valueOf(globals, ".next-page", "--s", wide));
  const [frame] = lengths(valueOf(globals, ":root", "--frame"));
  const visible = column + slant - 2 * frame;
  for (const place of [PLACES.nextblog, PLACES.nextcontact])
    assert.ok(visible <= place.wide[0], `${visible}px of a ${place.wide[0]}px plate`);
});

test("an edition's icon is a full touch target at every height of its slant", () => {
  const option = ".edition-picker .edition-option";
  const [width] = lengths(valueOf(picker, `${option}.edition-option`, "width", "max-width: 767px"));
  const [lean] = lengths(valueOf(picker, option, "--lean"));
  const [gutter] = lengths(valueOf(picker, `${option}:not(:first-child)`, "margin-left"));
  assert.ok(width - lean + gutter >= TOUCH_TARGET);
});
