import { defineConfig } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: `http://localhost:${port}` },
  // `npm run build` 후 실행한다. 개발용 데이터와 섞이지 않도록 메모리 DB를 쓴다
  webServer: {
    command: `npm run start -- --port ${port}`,
    url: `http://localhost:${port}`,
    env: { DATABASE_URL: "", PGLITE_DATA_DIR: "memory://" },
    reuseExistingServer: false,
  },
});
