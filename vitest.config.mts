import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const resolvePath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": resolvePath("./src"),
      "server-only": resolvePath("./tests/stubs/serverOnly.ts"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    env: { DATABASE_URL: "", PGLITE_DATA_DIR: "memory://" },
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
