import { z } from "zod";

const boxSchema = z.tuple([z.number(), z.number(), z.number().positive(), z.number().positive()]);

const depthSceneSchema = z
  .object({
    name: z.string(),
    layers: z.array(
      z.object({ name: z.string(), depth: z.number(), front: z.boolean().optional() }),
    ),
    crops: z.array(
      z.object({
        media: z.string(),
        suffix: z.string(),
        travel: z.number(),
        boxes: z.array(boxSchema).optional(),
      }),
    ),
  })
  .refine(({ layers, crops }) =>
    crops.every(({ boxes }) => !boxes || boxes.length === layers.length),
  );
export type DepthScene = z.infer<typeof depthSceneSchema>;

export const DEPTH = z.object({ vanguard: depthSceneSchema }).parse({
  vanguard: {
    name: "vanguard",
    layers: [
      {
        name: "sky",
        depth: -1,
      },
      {
        name: "castle",
        depth: -0.5,
      },
      {
        name: "camp",
        depth: -0.22,
      },
      {
        name: "knight",
        depth: 0.6,
        front: true,
      },
    ],
    crops: [
      {
        media: "(min-width: 720px) and (max-width: 1199px) and (max-height: 500px)",
        suffix: "",
        travel: 0,
      },
      {
        media: "(max-width: 719px)",
        suffix: "-sm",
        travel: 10,
        boxes: [
          [-24, 0, 768, 328],
          [312, 0, 432, 328],
          [260, 168, 484, 160],
          [-24, 0, 368, 328],
        ],
      },
      {
        media: "(min-width: 1489px)",
        suffix: "-wide",
        travel: 18,
        boxes: [
          [-24, 0, 2316, 600],
          [1176, 0, 1002, 600],
          [1152, 216, 1140, 384],
          [384, 6, 852, 594],
        ],
      },
      {
        media: "all",
        suffix: "",
        travel: 16,
        boxes: [
          [-36, 0, 1500, 600],
          [762, 0, 702, 600],
          [738, 504, 726, 96],
          [-30, 6, 852, 594],
        ],
      },
    ],
  },
});
