import type { ReactNode } from "react";
import { z } from "zod";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { ART } from "@/lib/art";
import { cn } from "@/lib/ui";

// Components used by content/about*.mdx. MDX hands them untyped props, so each
// one parses what it needs.
const chapterProps = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  children: z.custom<ReactNode>(),
});
const careerProps = z.object({ children: z.custom<ReactNode>() });

/** The career as a run of chapters, oldest first, under one establishing shot. */
export function Career(props: Record<string, unknown>) {
  const { children } = careerProps.parse(props);
  return (
    <div className="career not-prose">
      <Panel className="career-art" art={<Plate place={ART.career} />} />
      <ol className="chapters">{children}</ol>
    </div>
  );
}

/** One chapter. The numeral is a CSS counter: the order is the information. */
export function Chapter(props: Record<string, unknown>) {
  const { id, title, children } = chapterProps.parse(props);
  const place = ART.chapters[id];
  if (place === undefined) throw new Error(`no entry for chapter "${id}" in art.ts`);
  return (
    <li className="chapter">
      <Panel
        live
        className={cn(place && "chapter-with-art")}
        art={place && <Plate place={place} />}
      >
        <section className="panel-text">
          <h3 className="title-md">{title}</h3>
          <div className="chapter-text">{children}</div>
        </section>
      </Panel>
    </li>
  );
}
