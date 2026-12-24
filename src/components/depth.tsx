"use client";

import { useEffect, useRef } from "react";
import type { DepthScene } from "@/lib/depth-art";
import { playDepth } from "@/lib/depth";

/**
 * A still picture's layers, moving over it (ADR 0019). Goes among a Panel's
 * children, above its `art`. Empty until the layers have loaded; the still
 * picture underneath is the whole effect without script or with reduced motion.
 */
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
