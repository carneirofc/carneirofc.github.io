import localFont from "next/font/local";

// Self-hosted latin subsets, vendored with their OFL licences in assets/fonts/.

/** Blackletter, for the name and short titles only. */
export const display = localFont({
  src: "../../assets/fonts/grenze-gotisch-latin-500-normal.woff2",
  weight: "500",
  variable: "--font-grenze",
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
});

/** Everything that is read or clicked. */
export const text = localFont({
  src: [
    { path: "../../assets/fonts/zen-kaku-gothic-new-latin-400-normal.woff2", weight: "400" },
    { path: "../../assets/fonts/zen-kaku-gothic-new-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-zen",
  fallback: ["system-ui", "sans-serif"],
});

/** Code only, so it is not preloaded: most pages have none. */
export const mono = localFont({
  src: "../../assets/fonts/ibm-plex-mono-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-plex",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});
