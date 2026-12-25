"use client";

import { useEffect, useRef } from "react";
import type { DepthScene } from "@/lib/depth-art";
import { playDepth } from "@/lib/depth";

export function Depth({ scene }: { scene: DepthScene }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? playDepth(root.current, scene) : undefined), [scene]);
  return (
    <div ref={root} aria-hidden className="depth">
      <div className="depth-in" />
      <div className="depth-out" />
      <div className="depth-in" />
    </div>
  );
}
