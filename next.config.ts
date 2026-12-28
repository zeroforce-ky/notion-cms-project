import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite는 WASM 파일을 직접 읽으므로 번들에서 제외한다
  serverExternalPackages: ["@electric-sql/pglite"],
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
