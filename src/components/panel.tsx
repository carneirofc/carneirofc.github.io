import type { ReactNode } from "react";
import { cn } from "@/lib/ui";

/**
 * A page panel: a frame and a face drawn as two clipped layers (globals.css),
 * so the slanted edges keep their full border. Corners are moved with
 * `.panel`'s `--tl-x`-style variables, set by layout classes. `art` is clipped
 * to the face; children are not, so text and focus rings are never cut. A `live`
 * panel answers the pointer as a whole (cards.css).
 */
export function Panel({
  art,
  children,
  className,
  live = false,
}: {
  art?: ReactNode;
  children?: ReactNode;
  className?: string;
  live?: boolean;
}) {
  return (
    <div className={cn("panel", live && "live", className)}>
      {art && <div className="panel-art">{art}</div>}
      {children}
    </div>
  );
}
