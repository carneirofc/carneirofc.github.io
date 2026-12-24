import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  turbopack: { root: __dirname },
  experimental: {
    // Two root layouts ((en) and pt-br) leave no single layout for a
    // not-found.js to render in; global-not-found.tsx is the app-wide 404.
    globalNotFound: true,
  },
};

export default nextConfig;
