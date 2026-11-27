import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The improvise sandbox has an opaque origin ("null"), so its module
  // script needs CORS to load the runtime. These files are public anyway.
  async headers() {
    return [{ source: "/improvise/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }]
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
