"use client";

import { useEffect } from "react";
import { followPointer } from "@/lib/live";

export function LiveCards() {
  useEffect(followPointer, []);
  return null;
}
