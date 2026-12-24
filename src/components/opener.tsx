import type { ReactNode } from "react";
import { Panel } from "@/components/panel";
import { Plate } from "@/components/plate";
import { PLACES, type PlaceName } from "@/lib/art";
import { cn } from "@/lib/ui";

/** A chapter opening: a wide establishing shot with the title inset over it. */
export function Opener({
  place,
  title,
  children,
}: {
  place: PlaceName;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className={cn("opener page", PLACES[place].wide[1] >= 560 && "opener-tall")}>
      <Panel className="opener-art" art={<Plate place={place} eager />} />
      <Panel className="opener-title">
        <div className="panel-text">
          <h1 className="title-lg">{title}</h1>
          {children}
        </div>
      </Panel>
    </header>
  );
}
