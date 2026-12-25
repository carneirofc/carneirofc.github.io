import { EYES } from "@/lib/art";

const LAST = EYES.platesInCssPx.length - 1;
const PANEL_BLEED = 16;
const FRACTIONAL_PIXEL_RATIOS = [
  { above: 1.02, to: 1.18, platePxPerCssPx: 0.58 },
  { above: 1.18, to: 1.35, platePxPerCssPx: 0.66 },
  { above: 1.35, to: 1.55, platePxPerCssPx: 0.79 },
  { above: 1.55, to: 1.77, platePxPerCssPx: 0.92 },
] as const;

const windowsUpTo = (plate: number, platePxPerCssPx = 1) =>
  `(max-width: ${Math.floor(plate / platePxPerCssPx) - EYES.overhang - PANEL_BLEED}px)`;

const media = {
  comic: (plate: number) => windowsUpTo(plate),
  print: (plate: number) =>
    [
      `(max-resolution: 1.02dppx) and ${windowsUpTo(plate)}`,
      ...FRACTIONAL_PIXEL_RATIOS.map(
        ({ above, to, platePxPerCssPx }) =>
          `(min-resolution: ${above}dppx) and (max-resolution: ${to}dppx) and ${windowsUpTo(plate, platePxPerCssPx)}`,
      ),
      `(min-resolution: 1.77dppx) and ${windowsUpTo(plate)}`,
    ].join(", "),
};

export function EyesPlate() {
  const file = (edition: string, width: number, ext: string) =>
    `/art/eyes-${edition}-${width}.${ext}`;
  const night = (ext: string) =>
    EYES.nightInFilePx.map(([width]) => `${file("night", width, ext)} ${width}w`).join(", ");
  const sizes = `calc(100vw + ${EYES.overhang + PANEL_BLEED}px)`;
  const img = { loading: "lazy", decoding: "async" } as const;
  const [width, height] = EYES.platesInCssPx[LAST] ?? [];

  return (
    <div className="plate">
      <picture className="edition-night">
        <source type="image/avif" srcSet={night("avif")} sizes={sizes} />
        <img alt="" {...img} width={width} height={height} sizes={sizes} srcSet={night("webp")} />
      </picture>
      {(["print", "comic"] as const).map((edition) => (
        <picture key={edition} className={`edition-${edition}`}>
          {EYES.platesInCssPx.slice(0, LAST).map(([w, h]) => (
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
