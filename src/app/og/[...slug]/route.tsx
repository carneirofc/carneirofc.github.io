import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getAbout } from "@/lib/posts";
import { getDictionary } from "@/lib/i18n";
import { OG_SIZE, allOgCards, findOgCard, ogCardUrl, ogSlug, type OgCard } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { slug: string[] };

export function generateStaticParams(): Params[] {
  return allOgCards().map((card) => ({ slug: ogSlug(card) }));
}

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

const NIGHT = {
  page: "#0a0c13",
  face: "#04060d",
  text: "#eef1ff",
  muted: "#a9b2d8",
  cyan: "#24d7ff",
  lavender: "#b09aff",
  pink: "#ff59dd",
};
const FRAME = `linear-gradient(100deg, ${NIGHT.cyan}, ${NIGHT.lavender} 50%, ${NIGHT.pink})`;

const clamp = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;

const TEXT_PANEL = {
  frame: "polygon(30px 30px, 806px 30px, 706px 600px, 30px 600px)",
  face: "polygon(35px 35px, 800px 35px, 702px 595px, 35px 595px)",
};
const ART_PANEL = {
  frame: "polygon(824px 30px, 1170px 30px, 1170px 600px, 724px 600px)",
  face: "polygon(828px 35px, 1165px 35px, 1165px 595px, 730px 595px)",
};

const layer = { position: "absolute", top: 0, left: 0, width: 1200, height: 630 } as const;

function Card({ card, artSrc }: { card: OgCard; artSrc: string }) {
  const about = getAbout(card.locale);
  const tagline = getDictionary(card.locale).site.tagline;
  const fitsBlackletter = card.title.length <= 30;

  return (
    <div style={{ ...layer, display: "flex", backgroundColor: NIGHT.page, fontFamily: "Zen" }}>
      <div
        style={{
          ...layer,
          backgroundImage: FRAME,
          clipPath: TEXT_PANEL.frame,
        }}
      />
      <div
        style={{
          ...layer,
          backgroundColor: NIGHT.face,
          clipPath: TEXT_PANEL.face,
        }}
      />
      <div
        style={{
          ...layer,
          backgroundImage: FRAME,
          clipPath: ART_PANEL.frame,
        }}
      />
      <div
        style={{
          ...layer,
          display: "flex",
          clipPath: ART_PANEL.face,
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
          color: NIGHT.text,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontFamily: fitsBlackletter ? "Grenze" : "Zen",
              fontWeight: fitsBlackletter ? 500 : 700,
              fontSize: fitsBlackletter ? 84 : 48,
              lineHeight: fitsBlackletter ? 0.95 : 1.15,
            }}
          >
            {clamp(card.title, 90)}
          </div>
          {card.description && (
            <div style={{ fontSize: 26, lineHeight: 1.45, color: NIGHT.muted, maxWidth: 570 }}>
              {clamp(card.description, fitsBlackletter ? 180 : 120)}
            </div>
          )}
          {card.meta && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 20,
                fontSize: 22,
                color: NIGHT.cyan,
              }}
            >
              {card.meta.map((item) => (
                <div key={item}>{item}</div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 26 }}>{about.name}</div>
          <div style={{ color: NIGHT.muted }}>{tagline}</div>
          <div style={{ color: NIGHT.lavender }}>{clamp(ogCardUrl(card), 48)}</div>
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
