import { EYES } from "@/lib/art";

const LAST = EYES.plates.length - 1;
const FRAMES = 16;
const RATIOS = [
  [1.02, 1.18, 0.58],
  [1.18, 1.35, 0.66],
  [1.35, 1.55, 0.79],
  [1.55, 1.77, 0.92],
] as const;

const upTo = (plate: number, times = 1) =>
  `(max-width: ${Math.floor(plate / times) - EYES.overhang - FRAMES}px)`;

const media = {
  comic: (plate: number) => upTo(plate),
  print: (plate: number) =>
    [
      `(max-resolution: 1.02dppx) and ${upTo(plate)}`,
      ...RATIOS.map(
        ([above, to, times]) =>
          `(min-resolution: ${above}dppx) and (max-resolution: ${to}dppx) and ${upTo(plate, times)}`,
      ),
      `(min-resolution: 1.77dppx) and ${upTo(plate)}`,
    ].join(", "),
};

export function EyesPlate() {
  const file = (edition: string, width: number, ext: string) =>
    `/art/eyes-${edition}-${width}.${ext}`;
  const night = (ext: string) =>
    EYES.night.map(([width]) => `${file("night", width, ext)} ${width}w`).join(", ");
  const sizes = `calc(100vw + ${EYES.overhang + FRAMES}px)`;
  const img = { loading: "lazy", decoding: "async" } as const;
  const [width, height] = EYES.plates[LAST] ?? [];

  return (
    <div className="plate">
      <picture className="edition-night">
        <source type="image/avif" srcSet={night("avif")} sizes={sizes} />
        <img alt="" {...img} width={width} height={height} sizes={sizes} srcSet={night("webp")} />
      </picture>
      {(["print", "comic"] as const).map((edition) => (
        <picture key={edition} className={`edition-${edition}`}>
          {EYES.plates.slice(0, LAST).map(([w, h]) => (
            <source
              key={w}
              media={media[edition](w)}
              width={w}
              height={h}
              srcSet={file(edition, w, "webp")}
            />
          ))}
          <img
            alt=""
            {...img}
            width={width}
            height={height}
            src={file(edition, width ?? 0, "webp")}
          />
        </picture>
      ))}
    </div>
  );
}
