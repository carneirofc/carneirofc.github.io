import { z } from "zod";

// Which picture goes where. A place shows its first picture and a slice of
// its second one, if it has one (src/lib/pictures.ts). To add one, put its files in
// public/art/ and its name in PLACES; to drop one, take the name out.

const sizeSchema = z.tuple([z.number().int(), z.number().int()]);
const placeSchema = z.object({
  wide: sizeSchema,
  /** `-sm`: a tighter crop for phones. */
  small: sizeSchema.optional(),
  /** File names in public/art/, before `-print`, `-night` and `-comic`. */
  pictures: z
    .array(z.string().regex(/^[a-z0-9-]+$/))
    .min(1)
    .max(2) // one gutter per panel
    .refine((names) => new Set(names).size === names.length, "a picture is listed twice"),
});

const placeNameSchema = z.enum([
  "projects",
  "about",
  "blog",
  "contact",
  "notfound",
  "nextblog",
  "nextcontact",
  "deedlit",
  "bookorbit",
  "saveroom",
  "devops",
  "seanime",
  "linux",
  "career",
  "sirius",
  "energisa",
  "current",
  "intro",
]);
export type PlaceName = z.infer<typeof placeNameSchema>;

const OPENER = { wide: [1440, 420], small: [720, 310] };
const PANEL = { wide: [874, 305], small: [720, 302] };

/**
 * Every place's size in CSS px and its pictures. The print and comic files are dot
 * screens at exactly twice this size: shown at any other size the dots turn to
 * moiré, so plates are cropped by their panel and never scaled (docs/adr/0016). The
 * one that is, EYES, is below. A plate must be at least as large as the largest
 * panel that shows it: 1440x420 for a page opener, 871x300 for a project, 892x230
 * for the last panel, 626x200 for a career chapter.
 */
// prettier-ignore
export const PLACES = z.record(placeNameSchema, placeSchema).parse({
  // Page openers
  projects:    { ...OPENER, pictures: ["golem", "dragon"] },
  about:       { ...OPENER, pictures: ["claycrew"] },
  blog:        { wide: [480, 600], small: [726, 300], pictures: ["treelibrary"] },
  contact:     { wide: [1440, 540], small: [720, 310], pictures: ["beacon", "letterraven"] },
  notfound:    { ...OPENER, pictures: ["roadsend", "lostcastle"] },
  // The last panel of a page
  nextblog:    { ...PANEL, pictures: ["firstline"] },
  nextcontact: { wide: [874, 305], small: [719, 302], pictures: ["ravenqueue"] },
  // Projects: a panel shows up to 871x300 of a plate, 695x270 of a small one
  deedlit:     { ...PANEL, pictures: ["doors", "keydesk"] },
  bookorbit:   { ...PANEL, pictures: ["catcher", "orrery"] },
  saveroom:    { ...PANEL, pictures: ["chapel"] },
  devops:      { ...PANEL, pictures: ["toolbox", "toolrack"] },
  seanime:     { ...PANEL, pictures: ["snowfilm", "sailfilm"] },
  linux:       { ...PANEL, pictures: ["fever"] },
  // Career on About
  career:      { wide: [1440, 364], small: [720, 260], pictures: ["rider"] },
  sirius:      { ...PANEL, pictures: ["ringnight"] },
  energisa:    { ...PANEL, pictures: ["icegate", "inspection"] },
  current:     { ...PANEL, pictures: ["helm"] },
  // Home
  intro:       { wide: [722, 331], pictures: ["stormkeep"] },
});

/** Whether any place has more than one picture: without, there is nothing to pause. */
export const PICTURES_TURN = Object.values(PLACES).some(({ pictures }) => pictures.length > 1);

/**
 * The eyes on Home: one framing at every width, so this art scales with the
 * window (docs/adr/0020). Every file is the same crop, centred on the pair of
 * eyes; the shorter ones only have less above and below.
 */
export const EYES = z
  .object({
    /** The picture is this much wider than the window: `.eyes` in globals.css. */
    overhang: z.number().int(),
    /** Dot screens, `-<width>`, in CSS px like the plates. Shown at 3/4 to full size at 1x. */
    plates: z.array(sizeSchema).min(1),
    /** The night edition, `-<width>`, in file px. */
    night: z.array(sizeSchema).min(1),
  })
  .parse({
    overhang: 128,
    plates: [
      [570, 117],
      [760, 152],
      [980, 196],
      [1250, 239],
      [1600, 293],
      [2080, 367],
      [2720, 464],
      [3600, 601],
      [4096, 669],
    ],
    night: [
      [960, 197],
      [1280, 262],
      [1760, 361],
      [2240, 459],
      [3200, 593],
      [4100, 700],
    ],
  });

/** Home's hero is not here: it is a CSS background (globals.css, `.hero`). */
export const ART = z
  .object({
    home: z.object({ intro: placeNameSchema }),
    pages: z.object({
      projects: placeNameSchema,
      about: placeNameSchema,
      blog: placeNameSchema,
      contact: placeNameSchema,
      notFound: placeNameSchema,
    }),
    /** The last panel of a page, by the page it leads to. */
    next: z.object({
      about: placeNameSchema,
      blog: placeNameSchema,
      contact: placeNameSchema,
    }),
    /** Featured projects in page order, by their name in i18n.ts. */
    projects: z.record(z.string(), placeNameSchema),
    career: placeNameSchema,
    /** By the `id` of each <Chapter> in content/about*.mdx; null is text only. */
    chapters: z.record(z.string(), placeNameSchema.nullable()),
  })
  .parse({
    home: { intro: "intro" },
    pages: {
      projects: "projects",
      about: "about",
      blog: "blog",
      contact: "contact",
      notFound: "notfound",
    },
    next: { about: "about", blog: "nextblog", contact: "nextcontact" },
    projects: {
      "deedlit.dev": "deedlit",
      "BookOrbit (fork)": "bookorbit",
      "Saveroom (Baserow fork)": "saveroom",
      "devops-utils": "devops",
      Seanime: "seanime",
      "linux-diagnostics": "linux",
    },
    career: "career",
    chapters: { sirius: "sirius", energisa: "energisa", current: "current" },
  });
