import type { ReactNode } from "react";
import { cn } from "@/lib/ui";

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
