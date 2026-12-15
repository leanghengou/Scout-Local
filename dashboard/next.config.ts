import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Leaflet (react-leaflet 5) breaks when React Strict Mode mounts the map twice in dev.
  reactStrictMode: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
