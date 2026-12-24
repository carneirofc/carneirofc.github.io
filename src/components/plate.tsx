import { PLACES, type PlaceName } from "@/lib/art";
import { cn } from "@/lib/ui";

const PHONE = "(max-width: 719px)";

/**
 * A place's first picture in all three editions. The inactive ones are
 * `display: none` and lazy, so the browser only downloads the one on screen.
 * `data-pictures` lists what the place turns through (src/lib/pictures.ts).
 * Decorative: empty alt.
 */
export function Plate({
  place,
  eager = false,
  className,
}: {
  place: PlaceName;
  eager?: boolean;
  className?: string;
}) {
  const { wide, small, pictures } = PLACES[place];
  const file = (edition: "print" | "night" | "comic", ext: string, size = "") =>
    `/art/${pictures[0]}-${edition}${size}.${ext}`;
  const img = {
    width: wide[0],
    height: wide[1],
    loading: "lazy",
    decoding: "async",
    fetchPriority: eager ? "high" : undefined,
  } as const;
  const crop = small && { media: PHONE, width: small[0], height: small[1] };

  return (
    <div
      className={cn("plate", className)}
      data-pictures={pictures.length > 1 ? pictures.join(" ") : undefined}
    >
      <picture className="edition-night">
        {crop && (
          <>
            <source {...crop} type="image/avif" srcSet={file("night", "avif", "-sm")} />
            <source {...crop} type="image/webp" srcSet={file("night", "webp", "-sm")} />
          </>
        )}
        <source type="image/avif" srcSet={file("night", "avif")} />
        <img alt="" {...img} src={file("night", "webp")} />
      </picture>
      {(["print", "comic"] as const).map((edition) => (
        <picture key={edition} className={`edition-${edition}`}>
          {crop && <source {...crop} srcSet={file(edition, "webp", "-sm")} />}
          <img alt="" {...img} src={file(edition, "webp")} />
        </picture>
      ))}
    </div>
  );
}
