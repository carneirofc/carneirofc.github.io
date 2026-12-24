import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getAbout } from "@/lib/posts";
import { getDictionary } from "@/lib/i18n";
import { OG_SIZE, allOgCards, findOgCard, ogCardUrl, ogSlug, type OgCard } from "@/lib/og";

// One social card per page, written to out/og/<locale>/<path>/card.png by the
// static export. See src/lib/og.ts for the registry.

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { slug: string[] };

export function generateStaticParams(): Params[] {
  return allOgCards().map((card) => ({ slug: ogSlug(card) }));
}

// Satori reads TTF/OTF/WOFF (not WOFF2) and JPEG/PNG (not WebP/AVIF). Fonts are
// static latin instances of the site's families, vendored with their licences.
const ASSETS = join(process.cwd(), "assets");
const asset = (path: string) => readFile(join(ASSETS, path));

const fonts = Promise.all([
  asset("fonts/grenze-gotisch-latin-500-normal.woff"),
  asset("fonts/zen-kaku-gothic-new-latin-400-normal.woff"),
  asset("fonts/zen-kaku-gothic-new-latin-700-normal.woff"),
]).then(([grenze, zen400, zen700]) => [
  { name: "Grenze", data: grenze, weight: 500 as const, style: "normal" as const },
  { name: "Zen", data: zen400, weight: 400 as const, style: "normal" as const },
  { name: "Zen", data: zen700, weight: 700 as const, style: "normal" as const },
]);
const art = asset("og/stormkeep.jpg").then(
  (file) => `data:image/jpeg;base64,${file.toString("base64")}`,
);

// The night edition's palette (globals.css), resolved for Satori.
const C = {
  page: "#0a0c13",
  face: "#04060d",
  text: "#eef1ff",
  muted: "#a9b2d8",
  cyan: "#24d7ff",
  lavender: "#b09aff",
  pink: "#ff59dd",
};
const FRAME = `linear-gradient(100deg, ${C.cyan}, ${C.lavender} 50%, ${C.pink})`;

const clamp = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;

const layer = { position: "absolute", top: 0, left: 0, width: 1200, height: 630 } as const;

function Card({ card, artSrc }: { card: OgCard; artSrc: string }) {
  const about = getAbout(card.locale);
  const tagline = getDictionary(card.locale).site.tagline;
  // Same rule as the site: blackletter for short titles only.
  const short = card.title.length <= 30;

  return (
    <div style={{ ...layer, display: "flex", backgroundColor: C.page, fontFamily: "Zen" }}>
      {/* Two panels with a slanted gutter: frame layer, then face layer. */}
      <div
        style={{
          ...layer,
          backgroundImage: FRAME,
          clipPath: "polygon(30px 30px, 806px 30px, 706px 600px, 30px 600px)",
        }}
      />
      <div
        style={{
          ...layer,
          backgroundColor: C.face,
          clipPath: "polygon(35px 35px, 800px 35px, 702px 595px, 35px 595px)",
        }}
      />
      <div
        style={{
          ...layer,
          backgroundImage: FRAME,
          clipPath: "polygon(824px 30px, 1170px 30px, 1170px 600px, 724px 600px)",
        }}
      />
      <div
        style={{
          ...layer,
          display: "flex",
          clipPath: "polygon(828px 35px, 1165px 35px, 1165px 595px, 730px 595px)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori markup, not a page */}
        <img alt="" src={artSrc} width={560} height={630} style={{ marginLeft: 660 }} />
      </div>

      <div
        style={{
          ...layer,
          width: 700,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 20px 64px 74px",
          color: C.text,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontFamily: short ? "Grenze" : "Zen",
              fontWeight: short ? 500 : 700,
              fontSize: short ? 84 : 48,
              lineHeight: short ? 0.95 : 1.15,
            }}
          >
            {clamp(card.title, 90)}
          </div>
          {card.description && (
            <div style={{ fontSize: 26, lineHeight: 1.45, color: C.muted, maxWidth: 570 }}>
              {clamp(card.description, short ? 180 : 120)}
            </div>
          )}
          {card.meta && (
            <div
              style={{ display: "flex", flexWrap: "wrap", gap: 20, fontSize: 22, color: C.cyan }}
            >
              {card.meta.map((item) => (
                <div key={item}>{item}</div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 26 }}>{about.name}</div>
          <div style={{ color: C.muted }}>{tagline}</div>
          <div style={{ color: C.lavender }}>{clamp(ogCardUrl(card), 48)}</div>
        </div>
      </div>
    </div>
  );
}

export async function GET(_request: Request, { params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const card = findOgCard(slug);
  if (!card) return new Response("Not found", { status: 404 });
  return new ImageResponse(<Card card={card} artSrc={await art} />, {
    ...OG_SIZE,
    fonts: await fonts,
  });
}
