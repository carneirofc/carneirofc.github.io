"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Turns the pictures of each page. The code comes after the page has loaded. */
export function PicturesTurner() {
  const pathname = usePathname();
  useEffect(() => {
    let isGone = false;
    let stop = () => {};
    void import("@/lib/pictures").then(({ turnPictures }) => {
      if (!isGone) stop = turnPictures();
    });
    return () => {
      isGone = true;
      stop();
    };
  }, [pathname]);
  return null;
}
