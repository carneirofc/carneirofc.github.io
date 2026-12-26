import { z } from "zod";

const sizeSchema = z.tuple([z.number().int(), z.number().int()]);
const placeSchema = z.object({
  wide: sizeSchema,
  small: sizeSchema.optional(),
  pictures: z
    .array(z.string().regex(/^[a-z0-9-]+$/))
    .min(1)
    .max(2)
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

// prettier-ignore
export const PLACES = z.record(placeNameSchema, placeSchema).parse({
  projects:    { ...OPENER, pictures: ["golem", "dragon"] },
  about:       { ...OPENER, pictures: ["claycrew"] },
  blog:        { wide: [480, 600], small: [726, 300], pictures: ["treelibrary"] },
  contact:     { wide: [1440, 540], small: [720, 310], pictures: ["beacon", "letterraven"] },
  notfound:    { ...OPENER, pictures: ["roadsend", "lostcastle"] },
  nextblog:    { ...PANEL, pictures: ["firstline"] },
  nextcontact: { wide: [874, 305], small: [719, 302], pictures: ["ravenqueue"] },
  deedlit:     { ...PANEL, pictures: ["doors", "keydesk"] },
  bookorbit:   { ...PANEL, pictures: ["catcher", "orrery"] },
  saveroom:    { ...PANEL, pictures: ["chapel"] },
  devops:      { ...PANEL, pictures: ["toolbox", "toolrack"] },
  seanime:     { ...PANEL, pictures: ["snowfilm", "sailfilm"] },
  linux:       { ...PANEL, pictures: ["fever"] },
  career:      { wide: [1440, 364], small: [720, 260], pictures: ["rider"] },
  sirius:      { ...PANEL, pictures: ["ringnight"] },
  energisa:    { ...PANEL, pictures: ["icegate", "inspection"] },
  current:     { ...PANEL, pictures: ["helm"] },
  intro:       { wide: [722, 331], pictures: ["stormkeep"] },
});

export const PICTURES_TURN = Object.values(PLACES).some(({ pictures }) => pictures.length > 1);

export const EYES = z
  .object({
    overhang: z.number().int(),
    platesInCssPx: z.array(sizeSchema).min(1),
    nightInFilePx: z.array(sizeSchema).min(1),
  })
  .parse({
    overhang: 128,
    platesInCssPx: [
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
    nightInFilePx: [
      [960, 197],
      [1280, 262],
      [1760, 361],
      [2240, 459],
      [3200, 593],
      [4100, 700],
    ],
  });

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
    next: z.object({
      about: placeNameSchema,
      blog: placeNameSchema,
      contact: placeNameSchema,
    }),
    projects: z.record(z.string(), placeNameSchema),
    career: placeNameSchema,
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
