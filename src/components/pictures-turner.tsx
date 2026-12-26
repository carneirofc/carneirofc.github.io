"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function PicturesTurner({ label }: { label: string }) {
  const pathname = usePathname();
  useEffect(() => {
    let isGone = false;
    let stop = () => {};
    void import("@/lib/pictures").then(({ turnPictures }) => {
      if (!isGone) stop = turnPictures(label);
    });
    return () => {
      isGone = true;
      stop();
    };
  }, [pathname, label]);
  return null;
}
