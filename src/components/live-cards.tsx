"use client";

import { useEffect } from "react";
import { followPointer } from "@/lib/live";

/** Lets the cards of every page lean towards the pointer (docs/adr/0023). */
export function LiveCards() {
  useEffect(followPointer, []);
  return null;
}
