import { defineConfig } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: `http://localhost:${port}` },
  // 빌드 결과는 Notion 데이터로 미리 렌더링되므로, 고정 데이터는 개발 서버에서 주입한다
  webServer: {
    command: `npm run dev -- --port ${port}`,
    url: `http://localhost:${port}/tools`,
    env: { TOOLS_FIXTURE: "1" },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
