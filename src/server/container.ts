import "server-only";
import { createNotionClient } from "@/server/notion/client";
import { readNotionEnv } from "@/server/notion/env";
import { fixtureToolRepository } from "@/server/repositories/fixtureToolRepository";
import { createNotionToolRepository } from "@/server/repositories/notionToolRepository";
import type { ToolRepository } from "@/server/repositories/toolRepository";
import { createToolService } from "@/server/services/toolService";

function createToolRepository(): ToolRepository {
  // 배포 환경에서는 테스트 데이터를 쓰지 않는다
  if (process.env.TOOLS_FIXTURE === "1" && !process.env.VERCEL) {
    return fixtureToolRepository;
  }
  const { token, dataSourceId } = readNotionEnv();
  return createNotionToolRepository(createNotionClient(token), dataSourceId);
}

export function getToolService() {
  return createToolService({ repository: createToolRepository() });
}
